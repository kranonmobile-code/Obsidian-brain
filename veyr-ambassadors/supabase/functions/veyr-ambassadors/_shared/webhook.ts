// Shopify webhook receiver (POST …/veyr-ambassadors/webhook) for orders/paid,
// refunds/create and orders/cancelled, plus the order sync that repairs missed webhooks.

import {
  addDays, berekenCommissie, berekenTeambonus, type Config, json, orderCodes, orderEmail, type OrderPayload, refundedQuantities,
  round2, sha256Hex, sponsorKeten, TEAM_LEVELS, teambonusPct, verifyShopifyHmac,
} from './core.ts';
import { enc, type Row, type Store } from './db.ts';
import { loadConfig } from './program.ts';
import { syncPortal } from './portal.ts';
import { gidToId } from './shopify.ts';
import type { Ctx } from './context.ts';

/** Short, so a cost that is corrected in Shopify counts for new orders within a day. */
const COST_CACHE_DAYS = 1;
/** A webhook without a result after this long is taken over by Shopify's next attempt. */
const WEBHOOK_BUSY_MS = 60_000;
/** The sale brought in money but no margin. Often a cost typed wrong, so this one can be computed again. */
export const GEEN_MARGE = 'geen marge op deze order; klopt de kostprijs niet, pas hem aan in Shopify en klik op Herbereken';

type Snapshot = {
  taxes_included: boolean;
  line_items: OrderPayload['line_items'];
  kosten: Record<string, number | null>;
  /** Refunds already counted in `terugbetalingen`; a repeated webhook adds nothing. */
  refund_ids?: number[];
  /** Hash of the buyer's customer id, to recognise a sponsor who buys with his own team's code. */
  klant_id_hash?: string | null;
  /** Who could earn a team bonus when the sale was recorded: [sponsor, his sponsor]. Null where
   *  nobody stood on that level or he was not active. Never changes afterwards. */
  team?: Array<string | null>;
};

const klantIdHash = (id: number) => sha256Hex(`customer:${id}`);

export async function handleWebhook(req: Request, ctx: Ctx): Promise<Response> {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const raw = await req.text();
  // Shopify signs every webhook with the app's client secret. An app made in the admin
  // before that route closed calls the same value "API secret key"; either is accepted.
  const secrets = [await ctx.secrets.get('shopify_client_secret'), await ctx.secrets.get('shopify_webhook_secret')].filter(Boolean);
  if (!secrets.length) return new Response('webhook secret is not configured', { status: 500 });
  const signature = req.headers.get('x-shopify-hmac-sha256');
  let signed = false;
  for (const secret of secrets) signed = (await verifyShopifyHmac(secret, raw, signature)) || signed;
  if (!signed) return new Response('invalid hmac', { status: 401 });

  const topic = req.headers.get('x-shopify-topic') ?? '';
  const webhookId = req.headers.get('x-shopify-webhook-id') ?? `${topic}:${ctx.now().getTime()}`;
  let payload: Row;
  try {
    payload = JSON.parse(raw) as Row;
  } catch {
    return new Response('invalid json', { status: 400 });
  }

  const orderId = Number(topic.startsWith('refunds/') ? payload.order_id : payload.id) || null;
  const where = `webhook_id=eq.${enc(webhookId)}`;
  try {
    await ctx.store.insert('amb_webhook_events', { webhook_id: webhookId, topic, order_id: orderId, verwerkt: false });
  } catch (e) {
    if ((e as { code?: string }).code !== '23505') throw e;
    // Shopify repeats a webhook under the same id until it gets a 200. Only one that was
    // handled is a duplicate; one that failed before is processed again, or the order is lost.
    const seen = (await ctx.store.select('amb_webhook_events', `${where}&select=verwerkt,fout,received_at`))[0];
    if (!seen || seen.verwerkt) return json({ ok: true, result: 'duplicate' });
    const age = ctx.now().getTime() - new Date(String(seen.received_at)).getTime();
    if (!seen.fout && age < WEBHOOK_BUSY_MS) return new Response('still processing', { status: 409 });
  }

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
    await ctx.store.update('amb_webhook_events', where, { verwerkt: true, resultaat: result, fout: null });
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
  // With several ambassador codes on one order the first one the customer entered counts.
  const byCode = new Map(ambassadors.map((a) => [String(a.code).toUpperCase(), a]));
  return { amb: codes.map((c) => byCode.get(c)).find(Boolean) ?? null, codes };
}

/**
 * The people above the seller at this moment, nearest first. Stored with the sale, so a sponsor who
 * is linked, or switched on again, after it never earns on that order, however often it is recomputed.
 */
async function teamBijVerkoop(sellerId: string, store: Store): Promise<Array<string | null>> {
  const people = new Map<string, Row>();
  let cur: string | null = sellerId;
  for (let i = 0; i <= TEAM_LEVELS && cur && !people.has(cur); i++) {
    const r: Row | undefined = (await store.select('amb_ambassadors', `id=eq.${enc(cur)}&select=id,sponsor_id,status`))[0];
    if (!r) break;
    people.set(cur, r);
    cur = r.sponsor_id ? String(r.sponsor_id) : null;
  }
  const keten = sponsorKeten(sellerId, (id) => {
    const s = people.get(id)?.sponsor_id;
    return s ? String(s) : null;
  });
  return keten.map((id) => (people.get(id)?.status === 'actief' ? id : null));
}

/** Records (or refreshes) the commission for a paid order. Shared by the webhook and the order sync. */
export async function onOrderPaid(order: OrderPayload, ctx: Ctx, opts: { refunded?: Record<string, number>; refundIds?: number[]; cancelled?: boolean } = {}): Promise<string> {
  const { amb, codes } = await findAmbassadorForOrder(order, ctx.store);
  if (!codes.length) return 'geen kortingscode';
  if (!amb) return 'geen ambassadorcode';

  const existing = await ctx.store.select('amb_commissions', `order_id=eq.${order.id}&niveau=eq.0&select=id,status,payout_id,terugbetalingen,reden,snapshot`);
  if (existing.length && existing[0].status === 'uitbetaald') return 'al uitbetaald, ongewijzigd';

  const cfg = await loadConfig(ctx.store);
  const email = orderEmail(order);
  // Shopify may leave the e-mail out for a custom app on the Basic plan; the customer record
  // the ambassador got at approval identifies him as well.
  const klantId = Number(order.customer?.id) || null;
  const eigenAankoop = (!!email && email === String(amb.email).toLowerCase())
    || (!!klantId && klantId === gidToId(amb.shopify_customer_id as string | null));
  const variantIds = (order.line_items ?? []).filter((l) => !l.gift_card).map((l) => Number(l.variant_id)).filter((n) => n > 0);
  const costs = cfg.commissie_basis === 'marge' ? await resolveCosts(variantIds, ctx) : new Map<number, number | null>();
  const refundedMap = new Map<number, number>();
  const terug = opts.refunded ?? ((existing[0]?.terugbetalingen as Record<string, number>) ?? {});
  for (const [k, v] of Object.entries(terug)) refundedMap.set(Number(k), Number(v));
  const calc = berekenCommissie(order, costs, cfg, refundedMap);
  const orderCreated = order.created_at ?? ctx.now().toISOString();
  const releaseAt = addDays(orderCreated, cfg.wachttijd_dagen);
  // What counts is whether the code was live at the sale: pausing somebody later never takes
  // back a commission that was already recorded. Refusing somebody (geweigerd) does.
  const verdiendVoorPauze = existing.length > 0 && amb.status === 'gepauzeerd' && !/^ambassador is /.test(String(existing[0].reden ?? ''));
  const inactive = amb.status !== 'actief' && !verdiendVoorPauze;
  let status = inactive ? 'geannuleerd' : statusFor(calc, eigenAankoop, releaseAt, ctx.now());
  let reden = inactive ? `ambassador is ${amb.status}` : eigenAankoop ? 'eigen aankoop' : calc.kost_ontbreekt ? 'kostprijs ontbreekt in Shopify voor minstens één regel'
    : calc.bedrag <= 0 && calc.netto_omzet > 0 ? GEEN_MARGE : null;
  if (opts.cancelled) {
    status = 'geannuleerd';
    reden = 'order geannuleerd';
  }

  const vorige = (existing[0]?.snapshot as Snapshot | null | undefined) ?? null;
  const snapshot: Snapshot = {
    taxes_included: order.taxes_included !== false,
    line_items: (order.line_items ?? []).map((l) => ({
      id: l.id, variant_id: l.variant_id ?? null, quantity: l.quantity, price: l.price, title: l.title,
      gift_card: l.gift_card, total_discount: l.total_discount, discount_allocations: l.discount_allocations, tax_lines: l.tax_lines,
    })),
    kosten: Object.fromEntries([...costs.entries()].map(([k, v]) => [String(k), v])),
    refund_ids: [...new Set([...(vorige?.refund_ids ?? []), ...(opts.refundIds ?? [])])],
    klant_id_hash: klantId ? await klantIdHash(klantId) : null,
    team: existing.length ? vorige?.team ?? [] : await teamBijVerkoop(String(amb.id), ctx.store),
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
      const r = (await ctx.store.select('amb_ambassadors', `id=eq.${enc(id)}&select=id,status,email,shopify_customer_id`))[0];
      if (r) people.set(id, r);
    }
    return people.get(id) ?? null;
  };
  const team = (seller.snapshot as Snapshot | null)?.team ?? [];
  if (!existing.length && !team.some(Boolean)) return;

  const sellerStatus = String(seller.status);
  // A paid seller keeps his amount and gets the refund noted next to it; the bonus follows
  // what is left of the sale, so it uses the amount after that refund.
  const sellerBedrag = round2(Number(seller.bedrag ?? 0) - (sellerStatus === 'uitbetaald' ? Number(seller.terugbetaald ?? 0) : 0));
  const koper = (seller.snapshot as Snapshot | null)?.klant_id_hash ?? null;
  const isKoper = async (sponsor: Row): Promise<boolean> => {
    if (seller.klant_email_hash && seller.klant_email_hash === (await sha256Hex(String(sponsor.email ?? '').toLowerCase()))) return true;
    const klantId = gidToId(sponsor.shopify_customer_id as string | null);
    return !!koper && !!klantId && koper === (await klantIdHash(klantId));
  };
  const releaseAt = seller.vrijgave_op ? String(seller.vrijgave_op) : null;
  const touched = new Set<string>();
  for (let n = 1; n <= TEAM_LEVELS; n++) {
    const prev = existing.find((r) => Number(r.niveau) === n) ?? null;
    // The team at the moment of the sale, not the one of today (see teamBijVerkoop).
    const beneficiary = prev ? String(prev.ambassador_id) : team[n - 1] ?? null;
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
    } else if (sponsor.status !== 'actief' && sponsor.status !== 'gepauzeerd') {
      // Paused at the sale means he is not in `team`; paused after it he keeps the bonus.
      status = 'geannuleerd';
      reden = `sponsor is ${sponsor.status}`;
    } else if (await isKoper(sponsor)) {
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
  const paid = commission.status === 'uitbetaald';
  // What was paid is settled at the rate it was paid at, also when the settings changed since.
  const rate: Config = paid
    ? { ...cfg, commissie_basis: commission.basis === 'netto_omzet' ? 'netto_omzet' : 'marge', commissie_pct: Number(commission.pct ?? cfg.commissie_pct) }
    : cfg;
  const calc = berekenCommissie(order, costs, rate, refunded);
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
    // `diff` is the total since the payout, not an extra on top of what was noted before.
    const diff = round2(Number(commission.bedrag) - calc.bedrag);
    if (diff > Number(commission.terugbetaald ?? 0)) {
      patch.terugbetaald = diff;
      patch.reden = `refund na uitbetaling: ${diff.toFixed(2)} te verrekenen`;
    }
  } else if (!eigen && (commission.status !== 'geannuleerd' || commission.reden === GEEN_MARGE)) {
    patch.bedrag = calc.bedrag;
    patch.status = statusFor(calc, false, releaseAt, ctx.now());
    patch.reden = calc.kost_ontbreekt ? 'kostprijs ontbreekt in Shopify voor minstens één regel'
      : calc.bedrag <= 0 && calc.netto_omzet > 0 ? GEEN_MARGE : refunded.size ? 'refund verwerkt' : null;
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
  const snap = commission.snapshot as Snapshot | null;
  const refundId = Number(refund.id) || null;
  const alGeteld = !!refundId && !!snap?.refund_ids?.includes(refundId);
  const merged: Record<string, number> = { ...((commission.terugbetalingen as Record<string, number>) ?? {}) };
  if (!alGeteld) for (const [lineId, qty] of add) merged[String(lineId)] = (merged[String(lineId)] ?? 0) + qty;
  const patch: Row = { terugbetalingen: merged };
  if (snap && refundId && !alGeteld) patch.snapshot = { ...snap, refund_ids: [...(snap.refund_ids ?? []), refundId] };
  const cfg = await loadConfig(ctx.store);
  await ctx.store.update('amb_commissions', `id=eq.${enc(String(commission.id))}`, patch);
  // A refund that was counted before is only computed again, for when that run stopped halfway.
  const updated = await recalculate({ ...commission, ...patch }, cfg, ctx);
  return `refund ${alGeteld ? 'was al geteld' : 'verwerkt'}: bedrag ${updated.bedrag} (${updated.status})`;
}

export async function onCancelled(order: Row, ctx: Ctx): Promise<string> {
  const found = await ctx.store.select('amb_commissions', `order_id=eq.${Number(order.id)}&niveau=eq.0&select=*`);
  if (!found.length) return 'geen commissie voor deze order';
  const c = found[0];
  const cfg = await loadConfig(ctx.store);
  if (c.status === 'uitbetaald') {
    await ctx.store.update('amb_commissions', `id=eq.${enc(String(c.id))}`, { terugbetaald: Number(c.bedrag), reden: `order geannuleerd na uitbetaling: ${Number(c.bedrag).toFixed(2)} te verrekenen` });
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
      const r = await onOrderPaid(so.order, ctx, { refunded: so.refunded, refundIds: so.refund_ids, cancelled: so.cancelled });
      if (/aangemaakt|bijgewerkt/.test(r)) res.processed += 1;
      else res.skipped += 1;
    } catch (e) {
      res.errors.push(`${so.order.name ?? so.order.id}: ${String((e as Error).message ?? e).slice(0, 160)}`);
    }
  }
  return res;
}
