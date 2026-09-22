// Shopify webhook receiver: orders/paid, refunds/create, orders/cancelled.
// Webhooks are created by hand in Shopify admin (Settings → Notifications → Webhooks);
// the signing secret shown on that page is SHOPIFY_WEBHOOK_SECRET.

import {
  addDays, berekenCommissie, type Config, json, orderCodes, orderEmail, type OrderPayload, refundedQuantities, round2,
  sha256Hex, verifyShopifyHmac,
} from './core.ts';
import { enc, type Row, type Store } from './db.ts';
import { loadConfig } from './program.ts';
import type { Ctx } from './context.ts';

const COST_CACHE_DAYS = 30;

type Snapshot = {
  taxes_included: boolean;
  line_items: OrderPayload['line_items'];
  kosten: Record<string, number | null>;
};

export async function handleWebhook(req: Request, ctx: Ctx): Promise<Response> {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const raw = await req.text();
  const secret = ctx.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return new Response('SHOPIFY_WEBHOOK_SECRET is not configured', { status: 500 });
  if (!(await verifyShopifyHmac(secret, raw, req.headers.get('x-shopify-hmac-sha256')))) {
    return new Response('invalid hmac', { status: 401 });
  }

  const topic = req.headers.get('x-shopify-topic') ?? '';
  const webhookId = req.headers.get('x-shopify-webhook-id') ?? `${topic}:${ctx.now().getTime()}`;
  let payload: Row;
  try {
    payload = JSON.parse(raw) as Row;
  } catch {
    return new Response('invalid json', { status: 400 });
  }

  const orderId = Number(topic.startsWith('refunds/') ? payload.order_id : payload.id) || null;
  try {
    await ctx.store.insert('amb_webhook_events', { webhook_id: webhookId, topic, order_id: orderId, verwerkt: false });
  } catch (e) {
    if ((e as { code?: string }).code === '23505') return json({ ok: true, result: 'duplicate' });
    throw e;
  }

  const where = `webhook_id=eq.${enc(webhookId)}`;
  try {
    let result: string;
    switch (topic) {
      case 'orders/paid':
        result = await onOrderPaid(payload as unknown as OrderPayload, ctx);
        break;
      case 'refunds/create':
        result = await onRefund(payload, ctx);
        break;
      case 'orders/cancelled':
        result = await onCancelled(payload, ctx);
        break;
      default:
        result = `ignored ${topic || 'unknown topic'}`;
    }
    await ctx.store.update('amb_webhook_events', where, { verwerkt: true, resultaat: result });
    return json({ ok: true, result });
  } catch (e) {
    console.error('webhook failed', topic, webhookId, e);
    await ctx.store.update('amb_webhook_events', where, { fout: String((e as Error).message ?? e).slice(0, 500) });
    return new Response('processing failed', { status: 500 }); // Shopify retries
  }
}

/** Cost per item, from the cache when fresh, otherwise from Shopify (when a token is configured). */
export async function resolveCosts(variantIds: number[], ctx: Ctx): Promise<Map<number, number | null>> {
  const ids = [...new Set(variantIds.filter((n) => Number.isFinite(n) && n > 0))];
  const out = new Map<number, number | null>();
  if (!ids.length) return out;
  const cached = await ctx.store.select('amb_variant_costs', `variant_id=in.(${ids.join(',')})&select=variant_id,unit_cost,fetched_at`);
  const fresh = ctx.now().getTime() - COST_CACHE_DAYS * 86400_000;
  const missing: number[] = [];
  for (const id of ids) {
    const hit = cached.find((c) => Number(c.variant_id) === id);
    if (hit && hit.unit_cost != null && new Date(String(hit.fetched_at)).getTime() >= fresh) out.set(id, Number(hit.unit_cost));
    else missing.push(id);
  }
  if (missing.length && ctx.shopify) {
    const live = await ctx.shopify.variantUnitCosts(missing);
    const rows: Row[] = [];
    for (const id of missing) {
      const cost = live.get(id) ?? null;
      out.set(id, cost);
      rows.push({ variant_id: id, unit_cost: cost, currency: 'EUR', fetched_at: ctx.now().toISOString() });
    }
    await ctx.store.upsert('amb_variant_costs', rows, 'variant_id');
  } else {
    for (const id of missing) if (!out.has(id)) out.set(id, null);
  }
  return out;
}

function statusFor(calc: { bedrag: number; kost_ontbreekt: boolean }, eigenAankoop: boolean, releaseAt: string, now: Date): string {
  if (eigenAankoop) return 'geannuleerd';
  if (calc.kost_ontbreekt) return 'nazien';
  if (calc.bedrag <= 0) return 'geannuleerd';
  return new Date(releaseAt).getTime() <= now.getTime() ? 'uitbetaalbaar' : 'in_wacht';
}

export async function onOrderPaid(order: OrderPayload, ctx: Ctx): Promise<string> {
  const codes = orderCodes(order);
  if (!codes.length) return 'geen kortingscode';
  const list = codes.map((c) => `"${c.replace(/"/g, '')}"`).join(',');
  const ambassadors = await ctx.store.select('amb_ambassadors', `code=in.(${enc(list)})&select=*`);
  if (!ambassadors.length) return 'geen ambassadorcode';
  const amb = ambassadors[0];

  const existing = await ctx.store.select('amb_commissions', `order_id=eq.${order.id}&select=id,status,payout_id`);
  if (existing.length && existing[0].status === 'uitbetaald') return 'al uitbetaald, ongewijzigd';

  const cfg = await loadConfig(ctx.store);
  const email = orderEmail(order);
  const eigenAankoop = !!email && email === String(amb.email).toLowerCase();
  const variantIds = (order.line_items ?? []).filter((l) => !l.gift_card).map((l) => Number(l.variant_id)).filter((n) => n > 0);
  const costs = cfg.commissie_basis === 'marge' ? await resolveCosts(variantIds, ctx) : new Map<number, number | null>();
  const calc = berekenCommissie(order, costs, cfg);
  const orderCreated = order.created_at ?? ctx.now().toISOString();
  const releaseAt = addDays(orderCreated, cfg.wachttijd_dagen);
  const status = amb.status !== 'actief' ? 'geannuleerd' : statusFor(calc, eigenAankoop, releaseAt, ctx.now());
  const reden = amb.status !== 'actief' ? `ambassador is ${amb.status}` : eigenAankoop ? 'eigen aankoop' : calc.kost_ontbreekt ? 'kostprijs ontbreekt in Shopify voor minstens één regel' : null;

  const snapshot: Snapshot = {
    taxes_included: order.taxes_included !== false,
    line_items: (order.line_items ?? []).map((l) => ({
      id: l.id, variant_id: l.variant_id ?? null, quantity: l.quantity, price: l.price, title: l.title,
      gift_card: l.gift_card, total_discount: l.total_discount, discount_allocations: l.discount_allocations, tax_lines: l.tax_lines,
    })),
    kosten: Object.fromEntries([...costs.entries()].map(([k, v]) => [String(k), v])),
  };
  const row: Row = {
    ambassador_id: amb.id,
    order_id: order.id,
    order_name: order.name ?? String(order.id),
    order_created_at: orderCreated,
    code: codes.find((c) => c === String(amb.code).toUpperCase()) ?? codes[0],
    klant_email_hash: email ? await sha256Hex(email) : null,
    eigen_aankoop: eigenAankoop,
    basis: cfg.commissie_basis,
    pct: cfg.commissie_pct,
    netto_omzet: calc.netto_omzet,
    kostprijs: calc.kostprijs,
    marge: calc.marge,
    bedrag: eigenAankoop || amb.status !== 'actief' ? 0 : calc.bedrag,
    oorspronkelijk_bedrag: calc.bedrag,
    kost_ontbreekt: calc.kost_ontbreekt,
    status,
    reden,
    vrijgave_op: releaseAt,
    regels: calc.regels,
    snapshot,
  };
  if (existing.length) {
    await ctx.store.update('amb_commissions', `id=eq.${enc(String(existing[0].id))}`, row);
    return `commissie bijgewerkt: ${row.bedrag} (${status})`;
  }
  await ctx.store.insert('amb_commissions', row);
  return `commissie aangemaakt: ${row.bedrag} (${status})`;
}

/** Recomputes a stored commission from its snapshot; used after refunds and from the admin "herbereken". */
export async function recalculate(commission: Row, cfg: Config, ctx: Ctx, opts: { refreshCosts?: boolean } = {}): Promise<Row> {
  const snap = commission.snapshot as Snapshot | null;
  if (!snap) return commission;
  const refunded = new Map<number, number>();
  for (const [k, v] of Object.entries((commission.terugbetalingen as Record<string, number>) ?? {})) refunded.set(Number(k), Number(v));
  let costs = new Map<number, number | null>(Object.entries(snap.kosten ?? {}).map(([k, v]) => [Number(k), v]));
  if (opts.refreshCosts && cfg.commissie_basis === 'marge') {
    const ids = snap.line_items.filter((l) => !l.gift_card).map((l) => Number(l.variant_id)).filter((n) => n > 0);
    // Force a live read: drop cached nulls first so resolveCosts asks Shopify again.
    costs = await resolveCosts(ids, { ...ctx, store: new NoNullCache(ctx.store) });
    snap.kosten = Object.fromEntries([...costs.entries()].map(([k, v]) => [String(k), v]));
  }
  const order: OrderPayload = { id: Number(commission.order_id), taxes_included: snap.taxes_included, line_items: snap.line_items };
  const calc = berekenCommissie(order, costs, cfg, refunded);
  const paid = commission.status === 'uitbetaald';
  const eigen = !!commission.eigen_aankoop;
  const releaseAt = String(commission.vrijgave_op ?? addDays(String(commission.order_created_at ?? ctx.now().toISOString()), cfg.wachttijd_dagen));
  const patch: Row = {
    netto_omzet: calc.netto_omzet,
    kostprijs: calc.kostprijs,
    marge: calc.marge,
    kost_ontbreekt: calc.kost_ontbreekt,
    regels: calc.regels,
    snapshot: snap,
  };
  if (paid) {
    const diff = round2(Number(commission.bedrag) - calc.bedrag);
    if (diff > 0) {
      patch.terugbetaald = round2(Number(commission.terugbetaald ?? 0) + diff);
      patch.reden = `refund na uitbetaling: ${diff.toFixed(2)} te verrekenen`;
    }
  } else if (!eigen && commission.status !== 'geannuleerd') {
    patch.bedrag = calc.bedrag;
    patch.status = statusFor(calc, false, releaseAt, ctx.now());
    patch.reden = calc.kost_ontbreekt ? 'kostprijs ontbreekt in Shopify voor minstens één regel' : refunded.size ? 'refund verwerkt' : null;
  }
  const rows = await ctx.store.update('amb_commissions', `id=eq.${enc(String(commission.id))}`, patch);
  return rows[0] ?? { ...commission, ...patch };
}

/** Store wrapper that hides cached rows so a recalculation re-reads costs from Shopify. */
class NoNullCache implements Store {
  private inner: Store;
  constructor(inner: Store) {
    this.inner = inner;
  }
  select(table: string, query: string) {
    return table === 'amb_variant_costs' ? Promise.resolve([] as Row[]) : this.inner.select(table, query);
  }
  insert(t: string, r: Row) { return this.inner.insert(t, r); }
  update(t: string, q: string, p: Row) { return this.inner.update(t, q, p); }
  upsert(t: string, r: Row[], c: string) { return this.inner.upsert(t, r, c); }
  rpc(f: string, a?: Row) { return this.inner.rpc(f, a); }
}

export async function onRefund(refund: Row, ctx: Ctx): Promise<string> {
  const orderId = Number(refund.order_id);
  const found = await ctx.store.select('amb_commissions', `order_id=eq.${orderId}&select=*`);
  if (!found.length) return 'geen commissie voor deze order';
  const commission = found[0];
  const add = refundedQuantities([refund as { refund_line_items?: Array<{ line_item_id: number; quantity: number }> }]);
  if (!add.size) return 'refund zonder productregels (bv. alleen verzending): ongewijzigd';
  const merged: Record<string, number> = { ...((commission.terugbetalingen as Record<string, number>) ?? {}) };
  for (const [lineId, qty] of add) merged[String(lineId)] = (merged[String(lineId)] ?? 0) + qty;
  const cfg = await loadConfig(ctx.store);
  const updated = await recalculate({ ...commission, terugbetalingen: merged }, cfg, ctx);
  await ctx.store.update('amb_commissions', `id=eq.${enc(String(commission.id))}`, { terugbetalingen: merged });
  return `refund verwerkt: bedrag ${updated.bedrag} (${updated.status})`;
}

export async function onCancelled(order: Row, ctx: Ctx): Promise<string> {
  const found = await ctx.store.select('amb_commissions', `order_id=eq.${Number(order.id)}&select=id,status,bedrag`);
  if (!found.length) return 'geen commissie voor deze order';
  const c = found[0];
  if (c.status === 'uitbetaald') {
    await ctx.store.update('amb_commissions', `id=eq.${enc(String(c.id))}`, { reden: 'order geannuleerd na uitbetaling: verrekenen' });
    return 'order geannuleerd na uitbetaling';
  }
  await ctx.store.update('amb_commissions', `id=eq.${enc(String(c.id))}`, { status: 'geannuleerd', bedrag: 0, reden: 'order geannuleerd' });
  return 'commissie geannuleerd';
}
