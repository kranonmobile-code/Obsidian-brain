// Secrets live in Supabase Vault (encrypted at rest) behind two RPCs that only the
// service role may call: amb_get_secrets() and amb_set_secret(name, value).
// Serhat sets them from the admin page; an environment variable, when present, wins.

import type { Store } from './db.ts';
import type { Env } from './env.ts';

export const SECRET_NAMES = [
  'shopify_client_id',
  'shopify_client_secret',
  'shopify_admin_token',
  'shopify_webhook_secret',
  'admin_key_hash',
  'admin_key_salt',
  'resend_api_key',
] as const;

export type SecretName = (typeof SECRET_NAMES)[number];

const ENV_OVERRIDE: Partial<Record<SecretName, keyof Env>> = {
  shopify_admin_token: 'SHOPIFY_ADMIN_TOKEN',
  shopify_webhook_secret: 'SHOPIFY_WEBHOOK_SECRET',
  resend_api_key: 'RESEND_API_KEY',
};

const CACHE_MS = 20_000;

export class Secrets {
  private store: Store;
  private env: Env;
  private cache: Record<string, string> | null = null;
  private cachedAt = 0;

  constructor(store: Store, env: Env) {
    this.store = store;
    this.env = env;
  }

  async all(): Promise<Record<string, string>> {
    const now = Date.now();
    if (this.cache && now - this.cachedAt < CACHE_MS) return this.cache;
    const rows = (await this.store.rpc('amb_get_secrets')) as Array<{ name: string; value: string | null }> | null;
    const map: Record<string, string> = {};
    for (const r of rows ?? []) map[r.name] = r.value ?? '';
    this.cache = map;
    this.cachedAt = now;
    return map;
  }

  async get(name: SecretName): Promise<string> {
    const envKey = ENV_OVERRIDE[name];
    const fromEnv = envKey ? (this.env[envKey] as string | undefined) : undefined;
    if (fromEnv) return fromEnv;
    return (await this.all())[name] ?? '';
  }

  /** Where a value comes from, for the admin "Controle" panel. */
  async source(name: SecretName): Promise<'env' | 'vault' | 'none'> {
    const envKey = ENV_OVERRIDE[name];
    if (envKey && this.env[envKey]) return 'env';
    return (await this.all())[name] ? 'vault' : 'none';
  }

  async set(name: SecretName, value: string): Promise<void> {
    await this.store.rpc('amb_set_secret', { p_name: name, p_value: value });
    this.cache = null;
  }

  invalidate(): void {
    this.cache = null;
  }
}
