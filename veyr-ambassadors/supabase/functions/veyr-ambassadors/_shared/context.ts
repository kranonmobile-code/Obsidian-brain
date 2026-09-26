// Runtime context: store, secrets, lazily built Shopify client and mailer.

import { RestStore, type Store } from './db.ts';
import { type Env, readEnv } from './env.ts';
import { Secrets } from './secrets.ts';
import { clearTokenCache, ShopifyAdmin } from './shopify.ts';
import { type Mailer, ResendMailer } from './mail.ts';

export type Ctx = {
  env: Env;
  store: Store;
  secrets: Secrets;
  /** Admin API client, or null while no token is configured. */
  shopify: () => Promise<ShopifyAdmin | null>;
  /** Transactional mailer, or null while no Resend key is configured. */
  mailer: () => Promise<Mailer | null>;
  now: () => Date;
  functionUrl: string;
  /** fetch used for outbound calls (tests inject a fake). */
  fetchImpl?: typeof fetch;
};

export function buildContext(raw: Record<string, string | undefined>, fetchImpl: typeof fetch = fetch): Ctx {
  const env = readEnv(raw);
  const store = new RestStore(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, fetchImpl);
  const secrets = new Secrets(store, env);
  let shopifyCache: { key: string; client: ShopifyAdmin } | null = null;
  return {
    env,
    store,
    secrets,
    now: () => new Date(),
    functionUrl: env.FUNCTION_URL,
    fetchImpl,
    shopify: async () => {
      // An app from the Dev Dashboard has no fixed token: it trades its client id and
      // secret for a 24 h one. Apps made in the admin before that route closed still
      // have a shpat_ token, so both are accepted.
      const clientId = await secrets.get('shopify_client_id');
      const clientSecret = await secrets.get('shopify_client_secret');
      const token = clientId && clientSecret ? '' : await secrets.get('shopify_admin_token');
      const key = clientId && clientSecret ? `cc:${clientId}:${clientSecret}` : token ? `tok:${token}` : '';
      if (!key) return null;
      if (!shopifyCache || shopifyCache.key !== key) {
        clearTokenCache();
        shopifyCache = {
          key,
          client: clientId && clientSecret
            ? ShopifyAdmin.fromCredentials(env.SHOPIFY_SHOP, { clientId, clientSecret }, env.SHOPIFY_API_VERSION, fetchImpl)
            : new ShopifyAdmin(env.SHOPIFY_SHOP, token, env.SHOPIFY_API_VERSION, fetchImpl),
        };
      }
      return shopifyCache.client;
    },
    mailer: async () => {
      const key = await secrets.get('resend_api_key');
      return key ? new ResendMailer(key, env.MAIL_FROM, fetchImpl) : null;
    },
  };
}
