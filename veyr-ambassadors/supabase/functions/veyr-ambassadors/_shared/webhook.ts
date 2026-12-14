// Shopify webhook receiver (POST …/veyr-ambassadors/webhook) for orders/paid,
// refunds/create and orders/cancelled, plus the order sync that repairs missed webhooks.

import {
  addDays, berekenCommissie, berekenTeambonus, type Config, json, orderCodes, orderEmail, type OrderPayload, refundedQuantities,
  round2, sha256Hex, sponsorKeten, TEAM_LEVELS, teambonusPct, verifyShopifyHmac,
} from './core.ts';
import { enc, type Row, type Store } from './db.ts';
import { loadConfig } from './program.ts';
import { syncPortal } from './portal.ts';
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
  // Shopify signs every webhook with the app's client secret. An app made in the admin
  // before that route closed calls the same value "API secret key"; either is accepted.
  const secret = (await ctx.secrets.get('shopify_client_secret')) || (await ctx.secrets.get('shopify_webhook_secret'));
  if (!secret) return new Response('webhook secret is not configured', { status: 500 });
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
export async function resolveCosts(variantIds: number[], ctx: Ctx, opts: { ignoreCache?: boolean } = {}): Promise<Map<number, number | null>> {
  const ids = [...new Set(variantIds.filter((n) => Number.isFinite(n) && n > 0))];
  const out = new Map<number, number | null>();
  if (!ids.length) return out;
  const cached = opts.ignoreCache ? [] : await ctx.store.select('amb_variant_costs', `variant_id=in.(${ids.join(',')})&select=variant_id,unit_cost,fetched_at`);
  const fresh = ctx.now().getTime() - COST_CACHE_DAYS * 86400_000;
  const missing: number[] = [];
  for (const id of ids) {
    const hit = cached.find((c) => Number(c.variant_id) === id);
    if (hit && hit.unit_cost != null && new Date(String(hit.fetched_at)).getTime() >= fresh) out.set(id, Number(hit.unit_cost));
    else missing.push(id);
  }
  const shopify = missing.length ? await ctx.shopify() : null;
  if (missing.length && shopify) {
    const live = await shopify.variantUnitCosts(missing);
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

async function findAmbassadorForOrder(order: OrderPayload, store: Store): Promise<{ amb: Row | null; codes: string[] }> {
  const codes = orderCodes(order);
  if (!codes.length) return { amb: null, codes };
  const list = codes.map((c) => `"${c.replace(/"/g, '')}"`).join(',');
  const ambassadors = await store.select('amb_ambassadors', `code=in.(${enc(list)})&select=*`);
  return { amb: ambassadors[0] ?? null, codes };
}

/** Records (or refreshes) the commission for a paid order. Shared by the webhook and the order sync. */
export async function onOrderPaid(order: OrderPayload, ctx: Ctx, opts: { refunded?: Record<string, number>; cancelled?: boolean } = {}): Promise<string> {
  const { amb, codes } = await findAmbassadorForOrder(order, ctx.store);
  if (!codes.length) return 'geen kortingscode';
  if (!amb) return 'geen ambassadorcode';

  const existing = await ctx.store.select('amb_commissions', `order_id=eq.${order.id}&niveau=eq.0&select=id,status,payout_id,terugbetalingen`);
  if (existing.length && existing[0].status === 'uitbetaald') return 'al uitbetaald, ongewijzigd';

  const cfg = await loadConfig(ctx.store);
  const email = orderEmail(order);
  const eigenAankoop = !!email && email === String(amb.email).toLowerCase();
  const variantIds = (order.line_items ?? []).filter((l) => !l.gift_card).map((l) => Number(l.variant_id)).filter((n) => n > 0);
  const costs = cfg.commissie_basis === 'marge' ? await resolveCosts(variantIds, ctx) : new Map<number, number | null>();
  const refundedMap = new Map<number, number>();
  const terug = opts.refunded ?? ((existing[0]?.terugbetalingen as Record<string, number>) ?? {});
  for (const [k, v] of Object.entries(terug)) refundedMap.set(Number(k), Number(v));
  const calc = berekenCommissie(order, costs, cfg, refundedMap);
  const orderCreated = order.created_at ?? ctx.now().toISOString();
  const releaseAt = addDays(orderCreated, cfg.wachttijd_dagen);
  const inactive = amb.status !== 'actief';
  let status = inactive ? 'geannuleerd' : statusFor(calc, eigenAankoop, releaseAt, ctx.now());
  let reden = inactive ? `ambassador is ${amb.status}` : eigenAankoop ? 'eigen aankoop' : calc.kost_ontbreekt ? 'kostprijs ontbreekt in Shopify voor minstens één regel' : null;
  if (opts.cancelled) {
    status = 'geannuleerd';
    reden = 'order geannuleerd';
  }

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
    bedrag: status === 'geannuleerd' ? 0 : calc.bedrag,
    oorspronkelijk_bedrag: calc.bedrag,
    kost_ontbreekt: calc.kost_ontbreekt,
    status,
    reden,
    vrijgave_op: releaseAt,
    regels: calc.regels,
    snapshot,
    terugbetalingen: terug,
    niveau: 0,
  };
  let result: string;
  let stored: Row;
  if (existing.length) {
    const rows = await ctx.store.update('amb_commissions', `id=eq.${enc(String(existing[0].id))}`, row);
    stored = rows[0] ?? { ...existing[0], ...row };
    result = `commissie bijgewerkt: ${row.bedrag} (${status})`;
  } else {
    stored = await ctx.store.insert('amb_commissions', row);
    result = `commissie aangemaakt: ${row.bedrag} (${status})`;
  }
  await syncPortal(String(amb.id), cfg, ctx);
  await syncTeamBonus(stored, cfg, ctx);
  return result;
}

/**
 * Writes the team bonus for one seller commission: niveau 1 for the seller's sponsor,
 * niveau 2 for that sponsor's sponsor, each a fixed share of what the seller earns.
 * Idempotent: every change to the seller's row (paid, refund, cancel, recalculation) runs
 * it again, and the bonus follows the seller's status and release date. Signing someone up
 * earns nothing; only this, on a real paid order.
 */
export async function syncTeamBonus(seller: Row, cfg: Config, ctx: Ctx, opts: { cancelReason?: string } = {}): Promise<void> {
  if (Number(seller.niveau ?? 0) !== 0) return;
  const orderId = Number(seller.order_id);
  const existing = await ctx.store.select('amb_commissions', `order_id=eq.${orderId}&niveau=gt.0&select=*`);
  const people = new Map<string, Row>();
  const load = async (id: string): Promise<Row | null> => {
    if (!people.has(id)) {
      const r = (await ctx.store.select('amb_ambassadors', `id=eq.${enc(id)}&select=id,sponsor_id,status,email`))[0];
      if (r) people.set(id, r);
    }
    return people.get(id) ?? null;
  };
  let cur: string | null = String(seller.ambassador_id);
  for (let i = 0; i <= TEAM_LEVELS && cur; i++) {
    const r = await load(cur);
    cur = r?.sponsor_id ? String(r.sponsor_id) : null;
  }
  const chain = sponsorKeten(String(seller.ambassador_id), (id) => {
    const r = people.get(id);
    return r?.sponsor_id ? String(r.sponsor_id) : null;
  });
  if (!existing.length && !chain.length) return;

  const sellerBedrag = Number(seller.bedrag ?? 0);
  const sellerStatus = String(seller.status);
  const releaseAt = seller.vrijgave_op ? String(seller.vrijgave_op) : null;
  const touched = new Set<string>();
  for (let n = 1; n <= TEAM_LEVELS; n++) {
    const prev = existing.find((r) => Number(r.niveau) === n) ?? null;
    // The team at the moment of the sale: once a bonus row exists its beneficiary stays,
    // even if the sponsor link changes later.
    const beneficiary = prev ? String(prev.ambassador_id) : chain[n - 1] ?? null;
    const sponsor = beneficiary ? await load(beneficiary) : null;
    const pct = teambonusPct(cfg, n);
    const berekend = berekenTeambonus(sellerBedrag, cfg, n);
    let status: string;
    let reden: string | null = null;
    if (opts.cancelReason) {
      status = 'geannuleerd';
      reden = opts.cancelReason;
    } else if (!sponsor) {
      status = 'geannuleerd';
      reden = 'geen sponsor op dit niveau';
    } else if (pct <= 0) {
      status = 'geannuleerd';
      reden = 'teambonus staat uit';
    } else if (sponsor.status !== 'actief') {
      status = 'geannuleerd';
      reden = `sponsor is ${sponsor.status}`;
    } else if (seller.klant_email_hash && seller.klant_email_hash === (await sha256Hex(String(sponsor.email ?? '').toLowerCase()))) {
      status = 'geannuleerd';
      reden = 'eigen aankoop van de sponsor';
    } else if (sellerStatus === 'nazien') {
      // The seller's amount is not known yet (a cost is missing): hold the bonus with it.
      status = 'nazien';
      reden = 'wacht op de commissie van de verkoper';
    } else if (sellerStatus === 'geannuleerd' || berekend <= 0) {
      status = 'geannuleerd';
      reden = 'de commissie van de verkoper vervalt';
    } else {
      status = releaseAt && new Date(releaseAt).getTime() <= ctx.now().getTime() ? 'uitbetaalbaar' : 'in_wacht';
    }
    const bedrag = status === 'geannuleerd' ? 0 : berekend;

    if (prev && prev.status === 'uitbetaald') {
      // Already paid: never rewrite, only record what has to be settled, as for a refund.
      const teVeel = round2(Number(prev.bedrag) - bedrag);
      if (teVeel > Number(prev.terugbetaald ?? 0)) {
        await ctx.store.update('amb_commissions', `id=eq.${enc(String(prev.id))}`, { terugbetaald: teVeel, reden: `na uitbetaling: ${teVeel.toFixed(2)} te verrekenen` });
        touched.add(String(prev.ambassador_id));
      }
      continue;
    }
    if (!prev && (!sponsor || status === 'geannuleerd')) continue;

    const row: Row = {
      ambassador_id: prev ? prev.ambassador_id : sponsor!.id,
      order_id: orderId,
      order_name: seller.order_name,
      order_created_at: seller.order_created_at,
      code: seller.code,
      klant_email_hash: null,
      eigen_aankoop: false,
      basis: 'teambonus',
      pct,
      netto_omzet: 0,
      kostprijs: null,
      marge: null,
      bedrag,
      oorspronkelijk_bedrag: berekend,
      kost_ontbreekt: false,
      status,
      reden,
      vrijgave_op: releaseAt,
      regels: null,
      snapshot: null,
      terugbetalingen: {},
      niveau: n,
      bron_commissie_id: seller.id ?? null,
    };
    if (prev) {
      await ctx.store.update('amb_commissions', `id=eq.${enc(String(prev.id))}`, row);
      touched.add(String(prev.ambassador_id));
    } else {
      await ctx.store.insert('amb_commissions', row);
    }
    touched.add(String(row.ambassador_id));
  }
  for (const id of touched) await syncPortal(id, cfg, ctx);
}

/** Recomputes a stored commission from its snapshot; used after refunds and from the admin "Herbereken". */
export async function recalculate(commission: Row, cfg: Config, ctx: Ctx, opts: { refreshCosts?: boolean } = {}): Promise<Row> {
  if (Number(commission.niveau ?? 0) > 0) {
    // A team bonus has no basis of its own: recompute the seller's row, which rewrites this one.
    const seller = (await ctx.store.select('amb_commissions', `order_id=eq.${Number(commission.order_id)}&niveau=eq.0&select=*`))[0];
    if (seller) await recalculate(seller, cfg, ctx, opts);
    return (await ctx.store.select('amb_commissions', `id=eq.${enc(String(commission.id))}&select=*`))[0] ?? commission;
  }
  const snap = commission.snapshot as Snapshot | null;
  if (!snap) return commission;
  const refunded = new Map<number, number>();
  for (const [k, v] of Object.entries((commission.terugbetalingen as Record<string, number>) ?? {})) refunded.set(Number(k), Number(v));
  let costs = new Map<number, number | null>(Object.entries(snap.kosten ?? {}).map(([k, v]) => [Number(k), v]));
  if (opts.refreshCosts && cfg.commissie_basis === 'marge') {
    const ids = snap.line_items.filter((l) => !l.gift_card).map((l) => Number(l.variant_id)).filter((n) => n > 0);
    costs = await resolveCosts(ids, ctx, { ignoreCache: true });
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
  await syncPortal(String(commission.ambassador_id), cfg, ctx);
  const stored = rows[0] ?? { ...commission, ...patch };
  await syncTeamBonus(stored, cfg, ctx);
  return stored;
}

export async function onRefund(refund: Row, ctx: Ctx): Promise<string> {
  const orderId = Number(refund.order_id);
  const found = await ctx.store.select('amb_commissions', `order_id=eq.${orderId}&niveau=eq.0&select=*`);
  if (!found.length) return 'geen commissie voor deze order';
  const commission = found[0];
  const add = refundedQuantities([refund as { refund_line_items?: Array<{ line_item_id: number; quantity: number }> }]);
  if (!add.size) return 'refund zonder productregels (bv. alleen verzending): ongewijzigd';
  const merged: Record<string, number> = { ...((commission.terugbetalingen as Record<string, number>) ?? {}) };
  for (const [lineId, qty] of add) merged[String(lineId)] = (merged[String(lineId)] ?? 0) + qty;
  const cfg = await loadConfig(ctx.store);
  await ctx.store.update('amb_commissions', `id=eq.${enc(String(commission.id))}`, { terugbetalingen: merged });
  const updated = await recalculate({ ...commission, terugbetalingen: merged }, cfg, ctx);
  return `refund verwerkt: bedrag ${updated.bedrag} (${updated.status})`;
}

export async function onCancelled(order: Row, ctx: Ctx): Promise<string> {
  const found = await ctx.store.select('amb_commissions', `order_id=eq.${Number(order.id)}&niveau=eq.0&select=*`);
  if (!found.length) return 'geen commissie voor deze order';
  const c = found[0];
  const cfg = await loadConfig(ctx.store);
  if (c.status === 'uitbetaald') {
    await ctx.store.update('amb_commissions', `id=eq.${enc(String(c.id))}`, { reden: 'order geannuleerd na uitbetaling: verrekenen' });
    await syncTeamBonus(c, cfg, ctx, { cancelReason: 'order geannuleerd' });
    return 'order geannuleerd na uitbetaling';
  }
  const rows = await ctx.store.update('amb_commissions', `id=eq.${enc(String(c.id))}`, { status: 'geannuleerd', bedrag: 0, reden: 'order geannuleerd' });
  await syncPortal(String(c.ambassador_id), cfg, ctx);
  await syncTeamBonus(rows[0] ?? { ...c, status: 'geannuleerd', bedrag: 0 }, cfg, ctx, { cancelReason: 'order geannuleerd' });
  return 'commissie geannuleerd';
}

const PAID_STATUSES = new Set(['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED', 'PARTIALLY_PAID']);

/** Replays orders from Shopify so a paused project or a dropped webhook never loses a commission. */
export async function syncOrders(ctx: Ctx, sinceIso: string): Promise<{ scanned: number; withCode: number; processed: number; skipped: number; errors: string[] }> {
  const shopify = await ctx.shopify();
  if (!shopify) throw new Error('Geen Shopify-token');
  const orders = await shopify.ordersSince(sinceIso);
  const res = { scanned: orders.length, withCode: 0, processed: 0, skipped: 0, errors: [] as string[] };
  for (const so of orders) {
    if (!orderCodes(so.order).length) continue;
    res.withCode += 1;
    if (!PAID_STATUSES.has(so.financial_status) && !so.cancelled) {
      res.skipped += 1;
      continue;
    }
    try {
      const r = await onOrderPaid(so.order, ctx, { refunded: so.refunded, cancelled: so.cancelled });
      if (/aangemaakt|bijgewerkt/.test(r)) res.processed += 1;
      else res.skipped += 1;
    } catch (e) {
      res.errors.push(`${so.order.name ?? so.order.id}: ${String((e as Error).message ?? e).slice(0, 160)}`);
    }
  }
  return res;
}
