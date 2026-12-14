// The ambassador portal: a JSON metafield on the ambassador's Shopify customer
// (namespace veyr, key ambassador) that the theme page /pages/ambassador-dashboard
// renders once the customer has logged in through Shopify's own customer accounts.
// No IBAN, no customer emails, nothing an ambassador should not see.

import type { Config } from './core.ts';
import { enc } from './db.ts';
import { teamCounts } from './config.ts';
import { buildPortalStats } from './stats.ts';
import type { Ctx } from './context.ts';

export { buildPortalStats } from './stats.ts';
export type { PortalStats } from './stats.ts';

export const PORTAL_NAMESPACE = 'veyr';
export const PORTAL_KEY = 'ambassador';
export const AMBASSADOR_TAG = 'veyr-ambassador';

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
    const team = await teamCounts(ctx.store, ambassadorId);
    const stats = buildPortalStats(amb, commissions, payouts, cfg, ctx.env.SITE_URL, ctx.now(), team);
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
