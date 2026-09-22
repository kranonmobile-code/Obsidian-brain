// Shopify Admin GraphQL client for the two things the program needs:
// creating / (de)activating a percentage code, and reading cost per item.

import type { Row } from './db.ts';

export class ShopifyError extends Error {
  kind: 'code_taken' | 'user_error' | 'http' | 'graphql';
  constructor(message: string, kind: ShopifyError['kind']) {
    super(message);
    this.kind = kind;
  }
}

export class ShopifyAdmin {
  private shop: string;
  private token: string;
  private version: string;
  private fetchImpl: typeof fetch;

  constructor(shop: string, token: string, version = '2025-07', fetchImpl: typeof fetch = fetch) {
    this.shop = shop.replace(/^https?:\/\//, '').replace(/\/+$/, '');
    this.token = token;
    this.version = version;
    this.fetchImpl = fetchImpl;
  }

  async gql<T = Row>(query: string, variables: Row = {}): Promise<T> {
    const res = await this.fetchImpl(`https://${this.shop}/admin/api/${this.version}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': this.token },
      body: JSON.stringify({ query, variables }),
    });
    const text = await res.text();
    if (!res.ok) throw new ShopifyError(`Shopify HTTP ${res.status}: ${text.slice(0, 300)}`, 'http');
    const body = JSON.parse(text) as { data?: T; errors?: Array<{ message: string }> };
    if (body.errors?.length) throw new ShopifyError(`Shopify GraphQL: ${body.errors.map((e) => e.message).join('; ')}`, 'graphql');
    return body.data as T;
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
        customerGets: {
          value: { percentage: input.pct },
          items: { all: true },
          appliesOnOneTimePurchase: true,
          appliesOnSubscription: false,
        },
        combinesWith: { orderDiscounts: false, productDiscounts: false, shippingDiscounts: true },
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

  async setDiscountActive(id: string, active: boolean): Promise<void> {
    const name = active ? 'discountCodeActivate' : 'discountCodeDeactivate';
    const query = `mutation AmbToggle($id: ID!) { ${name}(id: $id) { userErrors { message } } }`;
    const data = await this.gql<Record<string, { userErrors: Array<{ message: string }> }>>(query, { id });
    const errs = data[name]?.userErrors ?? [];
    if (errs.length) throw new ShopifyError(errs.map((e) => e.message).join('; '), 'user_error');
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
        const n = Number(node.id.split('/').pop());
        const amount = node.inventoryItem?.unitCost?.amount;
        out.set(n, amount == null ? null : Number(amount));
      }
      for (const n of chunk) if (!out.has(n)) out.set(n, null);
    }
    return out;
  }
}
