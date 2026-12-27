// Shopify Admin GraphQL client: discount codes, customers + metafields (the ambassador
// portal), webhook subscriptions, cost per item and an order sync for missed webhooks.

import type { Row } from './db.ts';
import type { OrderPayload } from './core.ts';
import { DEFAULT_API_VERSION } from './env.ts';

export class ShopifyError extends Error {
  kind: 'code_taken' | 'user_error' | 'http' | 'graphql' | 'auth';
  constructor(message: string, kind: ShopifyError['kind']) {
    super(message);
    this.kind = kind;
  }
}

/** An ambassador code is accepted next to every other discount in the shop: the free chain
 *  (product), the automatic 10 % from EUR 60 (order) and free shipping (Serhat, 2026-12-27).
 *  Shopify refuses a code as soon as one of the two sides does not allow the combination. */
export const CODE_COMBINES_WITH = { orderDiscounts: true, productDiscounts: true, shippingDiscounts: true } as const;

export const WEBHOOK_TOPICS = ['ORDERS_PAID', 'REFUNDS_CREATE', 'ORDERS_CANCELLED'] as const;

export function gidToId(gid: string | null | undefined): number | null {
  if (!gid) return null;
  const n = Number(String(gid).split('/').pop()?.split('?')[0]);
  return Number.isFinite(n) ? n : null;
}

export type Credentials = { clientId: string; clientSecret: string };

/** Access tokens from the client credentials grant live 24 h, so they are cached per
 *  (shop, client id) and refreshed five minutes before they run out. A cold start pays
 *  for one extra request; a warm instance pays for none. */
const tokenCache = new Map<string, { token: string; expiresAt: number }>();

export async function clientCredentialsToken(shop: string, cred: Credentials, fetchImpl: typeof fetch = fetch, now: () => number = Date.now): Promise<string> {
  const key = `${shop}:${cred.clientId}`;
  const hit = tokenCache.get(key);
  if (hit && hit.expiresAt - now() > 300_000) return hit.token;
  const res = await fetchImpl(`https://${shop}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ client_id: cred.clientId, client_secret: cred.clientSecret, grant_type: 'client_credentials' }),
  });
  const text = await res.text();
  if (!res.ok) {
    // The one error worth spelling out: the grant only works inside one organisation.
    const hint = /shop_not_permitted/.test(text)
      ? `De app en de winkel (${shop}) horen niet bij dezelfde Shopify-organisatie. Open het Dev Dashboard en controleer dat deze winkel daar onder dezelfde organisatie staat als de app.`
      : text.slice(0, 200);
    throw new ShopifyError(`Token ophalen mislukt (HTTP ${res.status}): ${hint}`, res.status === 401 || res.status === 403 ? 'auth' : 'http');
  }
  let body: { access_token?: string; expires_in?: number };
  try {
    body = JSON.parse(text) as { access_token?: string; expires_in?: number };
  } catch {
    throw new ShopifyError('Shopify gaf geen leesbaar antwoord op het tokenverzoek', 'http');
  }
  if (!body.access_token) throw new ShopifyError('Shopify gaf geen access_token terug', 'auth');
  tokenCache.set(key, { token: body.access_token, expiresAt: now() + (body.expires_in ?? 86399) * 1000 });
  return body.access_token;
}

/** Forgets cached tokens; used when the credentials change. */
export function clearTokenCache(): void {
  tokenCache.clear();
}

export type SyncedOrder = {
  order: OrderPayload;
  financial_status: string;
  cancelled: boolean;
  refunded: Record<string, number>;
  /** Refunds already counted in `refunded`, so a late webhook for one of them adds nothing. */
  refund_ids?: number[];
};

export class ShopifyAdmin {
  private shop: string;
  /** A fixed token (an older admin-created app) or a getter that fetches and caches one. */
  private token: string | (() => Promise<string>);
  private version: string;
  private fetchImpl: typeof fetch;

  constructor(shop: string, token: string | (() => Promise<string>), version = DEFAULT_API_VERSION, fetchImpl: typeof fetch = fetch) {
    this.shop = shop.replace(/^https?:\/\//, '').replace(/\/+$/, '');
    this.token = token;
    this.version = version;
    this.fetchImpl = fetchImpl;
  }

  /** Builds a client for an app in the Dev Dashboard, which has no fixed token. */
  static fromCredentials(shop: string, cred: Credentials, version = DEFAULT_API_VERSION, fetchImpl: typeof fetch = fetch): ShopifyAdmin {
    return new ShopifyAdmin(shop, () => clientCredentialsToken(shop, cred, fetchImpl), version, fetchImpl);
  }

  private async accessToken(): Promise<string> {
    return typeof this.token === 'function' ? await this.token() : this.token;
  }

  async gql<T = Row>(query: string, variables: Row = {}): Promise<T> {
    const res = await this.fetchImpl(`https://${this.shop}/admin/api/${this.version}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': await this.accessToken() },
      body: JSON.stringify({ query, variables }),
    });
    const text = await res.text();
    if (res.status === 401 || res.status === 403) throw new ShopifyError(`Shopify weigert het token (HTTP ${res.status})`, 'auth');
    if (!res.ok) throw new ShopifyError(`Shopify HTTP ${res.status}: ${text.slice(0, 300)}`, 'http');
    const body = JSON.parse(text) as { data?: T; errors?: Array<{ message: string; extensions?: { code?: string } }> };
    if (body.errors?.length) {
      const denied = body.errors.some((e) => /access denied|scope/i.test(e.message) || e.extensions?.code === 'ACCESS_DENIED');
      throw new ShopifyError(`Shopify GraphQL: ${body.errors.map((e) => e.message).join('; ')}`, denied ? 'auth' : 'graphql');
    }
    return body.data as T;
  }

  async shopInfo(): Promise<{ name: string; myshopifyDomain: string }> {
    const d = await this.gql<{ shop: { name: string; myshopifyDomain: string } }>('query AmbShop { shop { name myshopifyDomain } }');
    return d.shop;
  }

  /** Creates a percentage-off code for all products and all buyers. */
  async createDiscountCode(input: { code: string; title: string; pct: number; oncePerCustomer: boolean; startsAt: string }): Promise<{ id: string }> {
    const query = `mutation AmbCode($basicCodeDiscount: DiscountCodeBasicInput!) {
      discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
        codeDiscountNode { id }
        userErrors { field code message }
      }
    }`;
    const variables = {
      basicCodeDiscount: {
        title: input.title,
        code: input.code,
        startsAt: input.startsAt,
        endsAt: null,
        usageLimit: null,
        appliesOncePerCustomer: input.oncePerCustomer,
        context: { all: 'ALL' },
        // appliesOnOneTimePurchase / appliesOnSubscription are rejected outright on a shop
        // without subscriptions ("field is not permitted without the shop using
        // subscriptions"). Omitted, Shopify applies the code to one-time purchases, which
        // is exactly what an ambassador code needs.
        customerGets: {
          value: { percentage: input.pct },
          items: { all: true },
        },
        combinesWith: CODE_COMBINES_WITH,
      },
    };
    type R = { discountCodeBasicCreate: { codeDiscountNode: { id: string } | null; userErrors: Array<{ field?: string[]; code?: string; message: string }> } };
    const data = await this.gql<R>(query, variables);
    const errs = data.discountCodeBasicCreate.userErrors ?? [];
    if (errs.length) {
      const msg = errs.map((e) => e.message).join('; ');
      const taken = errs.some((e) => /taken|already|exist|unique|duplicate/i.test(e.message) || e.code === 'TAKEN');
      throw new ShopifyError(msg, taken ? 'code_taken' : 'user_error');
    }
    const id = data.discountCodeBasicCreate.codeDiscountNode?.id;
    if (!id) throw new ShopifyError('Shopify returned no discount id', 'graphql');
    return { id };
  }

  /** Pausing and activating leave `combinesWith` alone. Activating also sets it again, so a
   *  code made before the combination rule changed is repaired the moment it goes live. */
  async setDiscountActive(id: string, active: boolean): Promise<void> {
    const name = active ? 'discountCodeActivate' : 'discountCodeDeactivate';
    const query = `mutation AmbToggle($id: ID!) { ${name}(id: $id) { userErrors { message } } }`;
    const data = await this.gql<Record<string, { userErrors: Array<{ message: string }> }>>(query, { id });
    const errs = data[name]?.userErrors ?? [];
    if (errs.length) throw new ShopifyError(errs.map((e) => e.message).join('; '), 'user_error');
    if (active) await this.setDiscountCombines(id);
  }

  /** Lets an existing code combine with product, order and shipping discounts; changes nothing else. */
  async setDiscountCombines(id: string): Promise<void> {
    type R = { discountCodeBasicUpdate: { userErrors: Array<{ message: string }> } };
    const data = await this.gql<R>(
      `mutation AmbCombine($id: ID!, $basicCodeDiscount: DiscountCodeBasicInput!) {
        discountCodeBasicUpdate(id: $id, basicCodeDiscount: $basicCodeDiscount) { userErrors { field message } }
      }`,
      { id, basicCodeDiscount: { combinesWith: CODE_COMBINES_WITH } },
    );
    const errs = data.discountCodeBasicUpdate?.userErrors ?? [];
    if (errs.length) throw new ShopifyError(`combineren met andere kortingen: ${errs.map((e) => e.message).join('; ')}`, 'user_error');
  }

  /** Cost per item (inventoryItem.unitCost) for a list of numeric variant ids. Missing → null. */
  async variantUnitCosts(variantIds: number[]): Promise<Map<number, number | null>> {
    const out = new Map<number, number | null>();
    const ids = [...new Set(variantIds)].filter((n) => Number.isFinite(n));
    for (let i = 0; i < ids.length; i += 50) {
      const chunk = ids.slice(i, i + 50);
      const query = `query AmbCosts($ids: [ID!]!) {
        nodes(ids: $ids) { ... on ProductVariant { id inventoryItem { unitCost { amount } } } }
      }`;
      type R = { nodes: Array<{ id?: string; inventoryItem?: { unitCost?: { amount: string } | null } } | null> };
      const data = await this.gql<R>(query, { ids: chunk.map((n) => `gid://shopify/ProductVariant/${n}`) });
      for (const node of data.nodes ?? []) {
        if (!node?.id) continue;
        const n = gidToId(node.id);
        if (n == null) continue;
        const amount = node.inventoryItem?.unitCost?.amount;
        out.set(n, amount == null ? null : Number(amount));
      }
      for (const n of chunk) if (!out.has(n)) out.set(n, null);
    }
    return out;
  }

  // ---------------------------------------------------------------- customers (portal)

  /** The customer record an ambassador logs in with. Existing customers are reused. */
  async findOrCreateCustomer(input: { email: string; firstName: string; lastName: string; tags: string[] }): Promise<{ id: string; created: boolean }> {
    type F = { customers: { nodes: Array<{ id: string; tags: string[] }> } };
    const found = await this.gql<F>('query AmbFindCustomer($q: String!) { customers(first: 1, query: $q) { nodes { id tags } } }', {
      q: `email:"${input.email.replace(/"/g, '')}"`,
    });
    const hit = found.customers?.nodes?.[0];
    if (hit) {
      const missing = input.tags.filter((t) => !hit.tags.includes(t));
      if (missing.length) {
        const r = await this.gql<{ tagsAdd: { userErrors: Array<{ message: string }> } }>(
          'mutation AmbTag($id: ID!, $tags: [String!]!) { tagsAdd(id: $id, tags: $tags) { userErrors { message } } }',
          { id: hit.id, tags: missing },
        );
        const errs = r.tagsAdd?.userErrors ?? [];
        if (errs.length) throw new ShopifyError(errs.map((e) => e.message).join('; '), 'user_error');
      }
      return { id: hit.id, created: false };
    }
    type C = { customerCreate: { customer: { id: string } | null; userErrors: Array<{ message: string }> } };
    const r = await this.gql<C>(
      'mutation AmbCreateCustomer($input: CustomerInput!) { customerCreate(input: $input) { customer { id } userErrors { field message } } }',
      { input: { email: input.email, firstName: input.firstName, lastName: input.lastName, tags: input.tags } },
    );
    const errs = r.customerCreate?.userErrors ?? [];
    if (errs.length) throw new ShopifyError(errs.map((e) => e.message).join('; '), 'user_error');
    const id = r.customerCreate?.customer?.id;
    if (!id) throw new ShopifyError('customerCreate returned no id', 'graphql');
    return { id, created: true };
  }

  async setJsonMetafield(ownerId: string, namespace: string, key: string, value: unknown): Promise<void> {
    type R = { metafieldsSet: { userErrors: Array<{ field?: string[]; message: string }> } };
    const r = await this.gql<R>(
      'mutation AmbMeta($metafields: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $metafields) { userErrors { field message } } }',
      { metafields: [{ ownerId, namespace, key, type: 'json', value: JSON.stringify(value) }] },
    );
    const errs = r.metafieldsSet?.userErrors ?? [];
    if (errs.length) throw new ShopifyError(errs.map((e) => e.message).join('; '), 'user_error');
  }

  // ---------------------------------------------------------------- webhooks

  async listWebhooks(): Promise<Array<{ id: string; topic: string; callbackUrl: string }>> {
    type R = { webhookSubscriptions: { nodes: Array<{ id: string; topic: string; uri: string | null }> } };
    const d = await this.gql<R>('query AmbHooks { webhookSubscriptions(first: 100) { nodes { id topic uri } } }');
    return (d.webhookSubscriptions?.nodes ?? []).map((n) => ({ id: n.id, topic: n.topic, callbackUrl: n.uri ?? '' }));
  }

  async createWebhook(topic: string, callbackUrl: string): Promise<string> {
    type R = { webhookSubscriptionCreate: { webhookSubscription: { id: string } | null; userErrors: Array<{ message: string }> } };
    const r = await this.gql<R>(
      `mutation AmbHook($topic: WebhookSubscriptionTopic!, $sub: WebhookSubscriptionInput!) {
        webhookSubscriptionCreate(topic: $topic, webhookSubscription: $sub) { webhookSubscription { id } userErrors { field message } }
      }`,
      { topic, sub: { uri: callbackUrl, format: 'JSON' } },
    );
    const errs = r.webhookSubscriptionCreate?.userErrors ?? [];
    if (errs.length) throw new ShopifyError(errs.map((e) => e.message).join('; '), 'user_error');
    return r.webhookSubscriptionCreate?.webhookSubscription?.id ?? '';
  }

  // ---------------------------------------------------------------- orders (sync of missed webhooks)

  /**
   * Orders created since `sinceIso`, converted to the webhook payload shape. Needs read_orders.
   * A shop on the Basic plan may refuse the buyer's e-mail to a custom app (protected customer
   * data). The orders matter more than the address, so the sync then repeats without it; the
   * customer id still recognises an ambassador's own purchase.
   */
  async ordersSince(sinceIso: string, limit = 500): Promise<SyncedOrder[]> {
    try {
      return await this.readOrders(sinceIso, limit, true);
    } catch (e) {
      const err = e as ShopifyError;
      if (!(err instanceof ShopifyError) || err.kind === 'http' || !/not approved|protected customer data|access denied/i.test(err.message)) throw e;
      return await this.readOrders(sinceIso, limit, false);
    }
  }

  private async readOrders(sinceIso: string, limit: number, withEmail: boolean): Promise<SyncedOrder[]> {
    const out: SyncedOrder[] = [];
    let after: string | null = null;
    const query = `query AmbOrders($q: String!, $after: String) {
      orders(first: 50, after: $after, query: $q, sortKey: CREATED_AT) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id name createdAt cancelledAt displayFinancialStatus taxesIncluded discountCodes
          ${withEmail ? 'email customer { id defaultEmailAddress { emailAddress } }' : 'customer { id }'}
          lineItems(first: 50) { nodes { id title quantity isGiftCard variant { id }
            originalUnitPriceSet { shopMoney { amount } }
            discountAllocations { allocatedAmountSet { shopMoney { amount } } }
            taxLines { priceSet { shopMoney { amount } } } } }
          refunds { id refundLineItems(first: 50) { nodes { lineItem { id } quantity } } }
        }
      }
    }`;
    type Node = {
      id: string; name: string; createdAt: string; cancelledAt: string | null; displayFinancialStatus: string; email?: string | null;
      taxesIncluded: boolean; discountCodes: string[]; customer: { id: string; defaultEmailAddress?: { emailAddress: string | null } | null } | null;
      lineItems: { nodes: Array<{ id: string; title: string; quantity: number; isGiftCard: boolean; variant: { id: string } | null;
        originalUnitPriceSet: { shopMoney: { amount: string } }; discountAllocations: Array<{ allocatedAmountSet: { shopMoney: { amount: string } } }>;
        taxLines: Array<{ priceSet: { shopMoney: { amount: string } } }> }> };
      refunds: Array<{ id: string; refundLineItems: { nodes: Array<{ lineItem: { id: string } | null; quantity: number }> } }>;
    };
    type R = { orders: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: Node[] } };
    while (out.length < limit) {
      const d: R = await this.gql<R>(query, { q: `created_at:>='${sinceIso}'`, after });
      for (const n of d.orders?.nodes ?? []) {
        const orderId = gidToId(n.id);
        if (orderId == null) continue;
        const refunded: Record<string, number> = {};
        const refund_ids: number[] = [];
        for (const rf of n.refunds ?? []) {
          const rid = gidToId(rf.id);
          if (rid) refund_ids.push(rid);
          for (const li of rf.refundLineItems?.nodes ?? []) {
            const lid = gidToId(li.lineItem?.id);
            if (lid == null) continue;
            refunded[String(lid)] = (refunded[String(lid)] ?? 0) + Number(li.quantity || 0);
          }
        }
        const order: OrderPayload = {
          id: orderId,
          name: n.name,
          created_at: n.createdAt,
          email: n.email ?? null,
          customer: n.customer ? { id: gidToId(n.customer.id), email: n.customer.defaultEmailAddress?.emailAddress ?? null } : null,
          discount_codes: (n.discountCodes ?? []).map((code) => ({ code })),
          taxes_included: n.taxesIncluded !== false,
          line_items: (n.lineItems?.nodes ?? []).map((l) => ({
            id: gidToId(l.id) ?? 0,
            variant_id: gidToId(l.variant?.id),
            title: l.title,
            quantity: l.quantity,
            gift_card: !!l.isGiftCard,
            price: l.originalUnitPriceSet?.shopMoney?.amount ?? '0',
            discount_allocations: (l.discountAllocations ?? []).map((a) => ({ amount: a.allocatedAmountSet?.shopMoney?.amount ?? '0' })),
            tax_lines: (l.taxLines ?? []).map((t) => ({ price: t.priceSet?.shopMoney?.amount ?? '0' })),
          })),
        };
        out.push({ order, financial_status: n.displayFinancialStatus ?? '', cancelled: !!n.cancelledAt, refunded, refund_ids });
      }
      if (!d.orders?.pageInfo?.hasNextPage) break;
      after = d.orders.pageInfo.endCursor;
    }
    return out;
  }
}
