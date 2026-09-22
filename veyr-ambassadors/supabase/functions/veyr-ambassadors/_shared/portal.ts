// The ambassador portal: a JSON metafield on the ambassador's Shopify customer
// (namespace veyr, key ambassador) that the theme page /pages/ambassador-dashboard
// renders once the customer has logged in through Shopify's own customer accounts.
// No IBAN, no customer emails, nothing an ambassador should not see.

import { round2, type Config } from './core.ts';
import { enc, type Row } from './db.ts';
import type { Ctx } from './context.ts';

export const PORTAL_NAMESPACE = 'veyr';
export const PORTAL_KEY = 'ambassador';
export const AMBASSADOR_TAG = 'veyr-ambassador';

export type PortalStats = {
  v: number;
  updated_at: string;
  code: string;
  status: string;
  discount_pct: number;
  commission_basis: string;
  commission_pct: number;
  hold_days: number;
  min_payout: number;
  share_url: string;
  totals: { orders: number; in_wacht: number; uitbetaalbaar: number; uitbetaald: number; nazien: number; verdiend: number };
  recent: Array<{ order: string; date: string; amount: number; status: string; release: string | null }>;
  payouts: Array<{ date: string; amount: number; reference: string }>;
};

export function buildPortalStats(amb: Row, commissions: Row[], payouts: Row[], cfg: Config, siteUrl: string, now: Date): PortalStats {
  const totals = { orders: 0, in_wacht: 0, uitbetaalbaar: 0, uitbetaald: 0, nazien: 0, verdiend: 0 };
  for (const c of commissions) {
    const st = String(c.status);
    const bedrag = Number(c.bedrag ?? 0);
    if (st !== 'geannuleerd') totals.orders += 1;
    if (st === 'in_wacht') totals.in_wacht = round2(totals.in_wacht + bedrag);
    if (st === 'uitbetaalbaar') totals.uitbetaalbaar = round2(totals.uitbetaalbaar + bedrag);
    if (st === 'uitbetaald') totals.uitbetaald = round2(totals.uitbetaald + bedrag);
    if (st === 'nazien') totals.nazien = round2(totals.nazien + bedrag);
  }
  totals.verdiend = round2(totals.in_wacht + totals.uitbetaalbaar + totals.uitbetaald + totals.nazien);
  const day = (v: unknown) => (v ? String(v).slice(0, 10) : '');
  const recent = [...commissions]
    .sort((a, b) => String(b.order_created_at ?? b.created_at).localeCompare(String(a.order_created_at ?? a.created_at)))
    .slice(0, 20)
    .map((c) => ({
      order: String(c.order_name ?? ''),
      date: day(c.order_created_at ?? c.created_at),
      amount: Number(c.bedrag ?? 0),
      status: String(c.status),
      release: c.status === 'in_wacht' && c.vrijgave_op ? day(c.vrijgave_op) : null,
    }));
  const pays = [...payouts]
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
    .slice(0, 12)
    .map((p) => ({ date: day(p.created_at), amount: Number(p.bedrag ?? 0), reference: String(p.referentie ?? '') }));
  const code = String(amb.code ?? '');
  return {
    v: 1,
    updated_at: now.toISOString(),
    code,
    status: String(amb.status),
    discount_pct: cfg.korting_pct,
    commission_basis: cfg.commissie_basis,
    commission_pct: cfg.commissie_pct,
    hold_days: cfg.wachttijd_dagen,
    min_payout: cfg.min_uitbetaling_eur,
    share_url: `${siteUrl}/discount/${encodeURIComponent(code)}?redirect=/collections/all`,
    totals,
    recent,
    payouts: pays,
  };
}

/** Pushes the stats to the ambassador's customer metafield. Best effort: errors are recorded, never thrown. */
export async function syncPortal(ambassadorId: string, cfg: Config, ctx: Ctx): Promise<{ ok: boolean; reason?: string }> {
  const where = `id=eq.${enc(ambassadorId)}`;
  const rows = await ctx.store.select('amb_ambassadors', `${where}&select=*`);
  const amb = rows[0];
  if (!amb) return { ok: false, reason: 'ambassador niet gevonden' };
  const shopify = await ctx.shopify();
  if (!shopify) {
    await ctx.store.update('amb_ambassadors', where, { portal_fout: 'geen Shopify-token' });
    return { ok: false, reason: 'geen shopify-token' };
  }
  try {
    let customerId = amb.shopify_customer_id ? String(amb.shopify_customer_id) : '';
    if (!customerId) {
      const c = await shopify.findOrCreateCustomer({
        email: String(amb.email),
        firstName: String(amb.voornaam),
        lastName: String(amb.achternaam),
        tags: [AMBASSADOR_TAG],
      });
      customerId = c.id;
      await ctx.store.update('amb_ambassadors', where, { shopify_customer_id: customerId });
    }
    const commissions = await ctx.store.select('amb_commissions', `ambassador_id=eq.${enc(ambassadorId)}&select=*`);
    const payouts = await ctx.store.select('amb_payouts', `ambassador_id=eq.${enc(ambassadorId)}&select=*`);
    const stats = buildPortalStats(amb, commissions, payouts, cfg, ctx.env.SITE_URL, ctx.now());
    await shopify.setJsonMetafield(customerId, PORTAL_NAMESPACE, PORTAL_KEY, stats);
    await ctx.store.update('amb_ambassadors', where, { portal_synced_at: ctx.now().toISOString(), portal_fout: null });
    return { ok: true };
  } catch (e) {
    const msg = String((e as Error).message ?? e).slice(0, 400);
    console.error('portal sync failed', ambassadorId, msg);
    await ctx.store.update('amb_ambassadors', where, { portal_fout: msg });
    return { ok: false, reason: msg };
  }
}
