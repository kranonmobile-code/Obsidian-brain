// Program operations shared by the sign-up, webhook and admin handlers.

import { type Config, parseConfig } from './core.ts';
import { enc, type Row, type Store } from './db.ts';
import { ShopifyError } from './shopify.ts';
import { texts } from './mail.ts';
import { syncPortal } from './portal.ts';
import type { Ctx } from './context.ts';

export async function loadConfig(store: Store): Promise<Config> {
  const rows = (await store.select('amb_config', 'select=key,value')) as Array<{ key: string; value: string }>;
  return parseConfig(rows);
}

export async function getConfigValue(store: Store, key: string): Promise<string> {
  const rows = await store.select('amb_config', `key=eq.${enc(key)}&select=value`);
  return rows.length ? String(rows[0].value ?? '') : '';
}

export async function setConfigValue(store: Store, key: string, value: string, now: Date): Promise<void> {
  await store.upsert('amb_config', [{ key, value, updated_at: now.toISOString() }], 'key');
}

export function dashboardUrl(ctx: Ctx): string {
  return `${ctx.env.SITE_URL}/pages/ambassador-dashboard`;
}

/** Creates the Shopify code for an ambassador, flips the row to `actief`, links the customer and fills the portal. */
export async function activateAmbassador(row: Row, cfg: Config, ctx: Ctx): Promise<{ ok: boolean; reason?: string }> {
  const id = String(row.id);
  const code = String(row.code);
  const where = `id=eq.${enc(id)}`;
  const shopify = await ctx.shopify();
  if (!shopify) {
    await ctx.store.update('amb_ambassadors', where, { code_status: 'fout', code_fout: 'Geen Shopify-token: stel het in bij Koppeling' });
    return { ok: false, reason: 'geen shopify-token' };
  }
  if (row.code_status !== 'aangemaakt' || !row.shopify_discount_id) {
    try {
      const { id: discountId } = await shopify.createDiscountCode({
        code,
        title: `Ambassador ${row.voornaam} ${row.achternaam} (${code})`,
        pct: cfg.korting_pct / 100,
        oncePerCustomer: cfg.code_eenmalig_per_klant,
        startsAt: ctx.now().toISOString(),
      });
      await ctx.store.update('amb_ambassadors', where, {
        status: 'actief',
        approved_at: ctx.now().toISOString(),
        shopify_discount_id: discountId,
        code_status: 'aangemaakt',
        code_fout: null,
      });
    } catch (e) {
      const err = e as ShopifyError;
      await ctx.store.update('amb_ambassadors', where, {
        code_status: err.kind === 'code_taken' ? 'conflict' : 'fout',
        code_fout: String(err.message ?? e).slice(0, 500),
      });
      return { ok: false, reason: err.kind ?? 'shopify' };
    }
  } else if (row.status !== 'actief') {
    await ctx.store.update('amb_ambassadors', where, { status: 'actief', approved_at: row.approved_at ?? ctx.now().toISOString() });
  }
  await syncPortal(id, cfg, ctx);
  const mailer = await ctx.mailer();
  if (mailer) {
    const m = texts.approved(String(row.voornaam), code, cfg.korting_pct, ctx.env.SITE_URL, dashboardUrl(ctx));
    try {
      await mailer.send(String(row.email), m.subject, m.text);
    } catch (e) {
      console.error('mail approved failed', e);
    }
  }
  return { ok: true };
}

export async function setAmbassadorStatus(row: Row, status: 'gepauzeerd' | 'actief' | 'geweigerd', cfg: Config, ctx: Ctx): Promise<void> {
  const patch: Row = { status };
  const shopify = await ctx.shopify();
  if (shopify && row.shopify_discount_id && (status === 'gepauzeerd' || status === 'actief')) {
    try {
      await shopify.setDiscountActive(String(row.shopify_discount_id), status === 'actief');
    } catch (e) {
      patch.code_fout = `Code ${status === 'actief' ? 'activeren' : 'deactiveren'} mislukt: ${String((e as Error).message).slice(0, 300)}`;
    }
  }
  await ctx.store.update('amb_ambassadors', `id=eq.${enc(String(row.id))}`, patch);
  if (row.shopify_customer_id) await syncPortal(String(row.id), cfg, ctx);
}
