// Environment variables. Supabase injects SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY;
// everything else is optional because the secrets live in the database (see secrets.ts)
// and can be set from the admin page. An env var, when present, always wins.

export type Env = {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SHOPIFY_SHOP: string;
  SHOPIFY_API_VERSION: string;
  SHOPIFY_ADMIN_TOKEN?: string;
  SHOPIFY_WEBHOOK_SECRET?: string;
  ADMIN_KEY?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM: string;
  SITE_URL: string;
  FUNCTION_URL: string;
  /** Public URL of the small `veyr` data function. */
  PUBLIC_URL: string;
  /** Storefront page where candidates apply. Pages live on the shop, not on Supabase. */
  JOIN_URL: string;
  /** Storefront page that renders one ambassador's numbers, with ?k=<token>. */
  PORTAL_URL: string;
  EXTRA_ORIGINS: string[];
};

export const PROJECT_REF = 'wfjajusprumtfeepjzhy';

/** Every Admin API query in shopify.ts was checked against the current schema on 2026-12-27.
 *  Shopify supports a version for a year; 2025-07 had already dropped out of the list. */
export const DEFAULT_API_VERSION = '2026-10';

export function readEnv(raw: Record<string, string | undefined>): Env {
  const supabaseUrl = (raw.SUPABASE_URL ?? `https://${PROJECT_REF}.supabase.co`).replace(/\/+$/, '');
  return {
    SUPABASE_URL: supabaseUrl,
    SUPABASE_SERVICE_ROLE_KEY: raw.SUPABASE_SERVICE_ROLE_KEY ?? '',
    SHOPIFY_SHOP: raw.SHOPIFY_SHOP || 'nbiae0-3d.myshopify.com',
    SHOPIFY_API_VERSION: raw.SHOPIFY_API_VERSION || DEFAULT_API_VERSION,
    SHOPIFY_ADMIN_TOKEN: raw.SHOPIFY_ADMIN_TOKEN || undefined,
    SHOPIFY_WEBHOOK_SECRET: raw.SHOPIFY_WEBHOOK_SECRET || undefined,
    ADMIN_KEY: raw.ADMIN_KEY || undefined,
    RESEND_API_KEY: raw.RESEND_API_KEY || undefined,
    MAIL_FROM: raw.MAIL_FROM || 'VEYR <ambassadors@veyrjewelry.com>',
    SITE_URL: (raw.SITE_URL || 'https://veyrjewelry.com').replace(/\/+$/, ''),
    // The public URL of this function. SUPABASE_URL inside the runtime is the public API URL
    // on hosted projects, but a local stack points at an internal host, hence the override.
    FUNCTION_URL: (raw.FUNCTION_URL || `https://${PROJECT_REF}.supabase.co/functions/v1/veyr-ambassadors`).replace(/\/+$/, ''),
    PUBLIC_URL: (raw.PUBLIC_URL || `https://${PROJECT_REF}.supabase.co/functions/v1/veyr`).replace(/\/+$/, ''),
    // Supabase rewrites text/html to text/plain on *.supabase.co, so every page a person
    // sees is a Shopify page on the shop's own domain; the functions only serve data.
    JOIN_URL: (raw.JOIN_URL || 'https://veyrjewelry.com/pages/ambassadors').replace(/\/+$/, ''),
    PORTAL_URL: (raw.PORTAL_URL || 'https://veyrjewelry.com/pages/ambassador-dashboard').replace(/\/+$/, ''),
    EXTRA_ORIGINS: (raw.EXTRA_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  };
}
