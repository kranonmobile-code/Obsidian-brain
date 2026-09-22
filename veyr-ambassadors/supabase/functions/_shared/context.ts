// Builds the runtime context from environment variables. Deno passes
// Deno.env.toObject(); tests pass a plain object plus fakes.

import { RestStore, type Store } from './db.ts';
import { ShopifyAdmin } from './shopify.ts';
import { ResendMailer, type Mailer } from './mail.ts';

export type Env = {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SHOPIFY_SHOP: string;
  SHOPIFY_ADMIN_TOKEN?: string;
  SHOPIFY_API_VERSION?: string;
  SHOPIFY_WEBHOOK_SECRET?: string;
  ADMIN_KEY?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  NOTIFY_EMAIL?: string;
  SITE_URL: string;
  ADMIN_URL?: string;
  EXTRA_ORIGINS: string[];
};

export type Ctx = {
  env: Env;
  store: Store;
  shopify: ShopifyAdmin | null;
  mailer: Mailer | null;
  now: () => Date;
};

export function readEnv(raw: Record<string, string | undefined>): Env {
  return {
    SUPABASE_URL: raw.SUPABASE_URL ?? '',
    SUPABASE_SERVICE_ROLE_KEY: raw.SUPABASE_SERVICE_ROLE_KEY ?? '',
    SHOPIFY_SHOP: raw.SHOPIFY_SHOP ?? 'nbiae0-3d.myshopify.com',
    SHOPIFY_ADMIN_TOKEN: raw.SHOPIFY_ADMIN_TOKEN || undefined,
    SHOPIFY_API_VERSION: raw.SHOPIFY_API_VERSION || '2025-07',
    SHOPIFY_WEBHOOK_SECRET: raw.SHOPIFY_WEBHOOK_SECRET || undefined,
    ADMIN_KEY: raw.ADMIN_KEY || undefined,
    RESEND_API_KEY: raw.RESEND_API_KEY || undefined,
    MAIL_FROM: raw.MAIL_FROM || 'VEYR <ambassadors@veyrjewelry.com>',
    NOTIFY_EMAIL: raw.NOTIFY_EMAIL || undefined,
    SITE_URL: raw.SITE_URL || 'https://veyrjewelry.com',
    ADMIN_URL: raw.ADMIN_URL || undefined,
    EXTRA_ORIGINS: (raw.EXTRA_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  };
}

export function buildContext(raw: Record<string, string | undefined>, fetchImpl: typeof fetch = fetch): Ctx {
  const env = readEnv(raw);
  return {
    env,
    store: new RestStore(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, fetchImpl),
    shopify: env.SHOPIFY_ADMIN_TOKEN ? new ShopifyAdmin(env.SHOPIFY_SHOP, env.SHOPIFY_ADMIN_TOKEN, env.SHOPIFY_API_VERSION, fetchImpl) : null,
    mailer: env.RESEND_API_KEY ? new ResendMailer(env.RESEND_API_KEY, env.MAIL_FROM ?? '', fetchImpl) : null,
    now: () => new Date(),
  };
}
