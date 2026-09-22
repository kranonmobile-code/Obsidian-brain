// Config and link helpers that touch nothing but the database, so the public function
// can use them without pulling in the Shopify client or the mailer.

import { type Config, parseConfig } from './core.ts';
import { enc, type Store } from './db.ts';

/** Just enough context for these helpers; the full Ctx satisfies it. */
export type UrlCtx = { functionUrl: string; env: { SITE_URL: string; PUBLIC_URL: string; JOIN_URL: string; PORTAL_URL: string } };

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

/** The theme page, for when Serhat has published it. */
export function dashboardUrl(ctx: UrlCtx): string {
  return `${ctx.env.SITE_URL}/pages/ambassador-dashboard`;
}

/** The ambassador's personal dashboard: a Shopify page, with the token in the link. */
export function portalUrl(ctx: UrlCtx, token: string): string {
  return `${ctx.env.PORTAL_URL}?k=${encodeURIComponent(token)}`;
}

/** Where candidates apply: a Shopify page. */
export function joinUrl(ctx: UrlCtx): string {
  return ctx.env.JOIN_URL;
}
