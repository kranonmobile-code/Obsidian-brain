import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { RestStore } from '../supabase/functions/veyr-ambassadors/_shared/db.ts';
import { MemoryStore, memoryRpcs } from './memory-store.ts';
import { readEnv } from '../supabase/functions/veyr-ambassadors/_shared/env.ts';
import { Secrets } from '../supabase/functions/veyr-ambassadors/_shared/secrets.ts';
import { handleSignup } from '../supabase/functions/veyr-ambassadors/_shared/signup-json.ts';
import { handleWebhook, syncOrders } from '../supabase/functions/veyr-ambassadors/_shared/webhook.ts';
import { handleAdmin } from '../supabase/functions/veyr-ambassadors/_shared/admin.ts';
import { route, subPath } from '../supabase/functions/veyr-ambassadors/_shared/router.ts';
import { portalUrl } from '../supabase/functions/veyr-ambassadors/_shared/config.ts';
import { berekenTeambonus, sha256Hex, sponsorKeten } from '../supabase/functions/veyr-ambassadors/_shared/core.ts';
import { buildPortalStats } from '../supabase/functions/veyr-ambassadors/_shared/portal.ts';
import { clearTokenCache, clientCredentialsToken, ShopifyAdmin, gidToId } from '../supabase/functions/veyr-ambassadors/_shared/shopify.ts';
import { ORDER } from './fixtures.mjs';

const SECRET = 'webhook-secret';
const ADMIN_KEY = 'super-geheime-sleutel';
const SHOP = 'nbiae0-3d.myshopify.com';
const FN = 'https://wfjajusprumtfeepjzhy.supabase.co/functions/v1/veyr-ambassadors';

function fakeShopify(opts = {}) {
  const calls = { created: [], toggled: [], customers: [], metafields: [], webhooks: [] };
  let nextCustomer = 100;
  return {
    calls,
    async shopInfo() { return { name: 'VEYR', myshopifyDomain: SHOP }; },
    async createDiscountCode(input) {
      calls.created.push(input);
      if (opts.taken?.includes(input.code)) { const e = new Error('Discount code is already taken'); e.kind = 'code_taken'; throw e; }
      return { id: `gid://shopify/DiscountCodeNode/${calls.created.length}` };
    },
    async setDiscountActive(id, active) { calls.toggled.push([id, active]); },
    async variantUnitCosts(ids) { return new Map(ids.map((id) => [id, opts.costs?.[id] ?? null])); },
    async findOrCreateCustomer(input) {
      calls.customers.push(input);
      if (opts.customerFails) throw new Error('customerCreate failed: ' + opts.customerFails);
      return { id: `gid://shopify/Customer/${nextCustomer++}`, created: true };
    },
    async setJsonMetafield(ownerId, namespace, key, value) { calls.metafields.push({ ownerId, namespace, key, value }); },
    async listWebhooks() { return calls.webhooks.map((w, i) => ({ id: `gid://shopify/WebhookSubscription/${i + 1}`, topic: w.topic, callbackUrl: w.callbackUrl })); },
    async createWebhook(topic, callbackUrl) { calls.webhooks.push({ topic, callbackUrl }); return `gid://shopify/WebhookSubscription/${calls.webhooks.length}`; },
    async ordersSince() { return opts.orders ?? []; },
  };
}

function fakeMailer() {
  const sent = [];
  return { sent, async send(to, subject, text) { sent.push({ to, subject, text }); } };
}

const GOOD_ID = 'goede-klant-id';
const GOOD_SECRET = 'goed-geheim';

/**
 * fetch that plays Shopify: the client credentials grant hands out a 24 h token for the
 * right client id and secret, and only that token is accepted on the Admin API. An app
 * from another organisation gets the real shop_not_permitted error back.
 */
function fakeFetch() {
  return async (url, init) => {
    const u = String(url);
    if (u.includes('/admin/oauth/access_token')) {
      const body = JSON.parse(init?.body ?? '{}');
      if (body.grant_type !== 'client_credentials') return new Response('{"error":"unsupported_grant_type"}', { status: 400 });
      if (body.client_id === 'andere-organisatie') {
        return new Response('{"error":"shop_not_permitted","error_description":"Oauth error shop_not_permitted: Client credentials cannot be performed on this shop."}', { status: 403 });
      }
      if (body.client_id !== GOOD_ID || body.client_secret !== GOOD_SECRET) {
        return new Response('{"error":"invalid_client"}', { status: 401 });
      }
      return new Response(JSON.stringify({ access_token: 'shpat_uit_de_grant', scope: 'read_orders', expires_in: 86399 }), { status: 200 });
    }
    if (u.includes('/admin/api/')) {
      const token = init?.headers?.['X-Shopify-Access-Token'];
      if (token !== 'good-token' && token !== 'shpat_uit_de_grant') {
        return new Response('{"errors":"[API] Invalid API key or access token"}', { status: 401 });
      }
      return new Response(JSON.stringify({ data: { shop: { name: 'VEYR', myshopifyDomain: SHOP } } }), { status: 200 });
    }
    return new Response('not mocked', { status: 500 });
  };
}

function makeCtx({ config = {}, shopify = null, mailer = null, env = {}, secrets = {} } = {}) {
  const store = new MemoryStore({
    amb_config: Object.entries(config).map(([key, value]) => ({ key, value })),
    __secrets: Object.entries(secrets).map(([name, value]) => ({ name, value })),
  });
  const now = () => new Date('2026-09-22T12:00:00Z');
  memoryRpcs(store, now);
  const envObj = readEnv({ SUPABASE_URL: 'https://proj.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'k', ...env });
  return {
    env: envObj,
    store,
    secrets: new Secrets(store, envObj),
    shopify: async () => shopify,
    mailer: async () => mailer,
    now,
    functionUrl: envObj.FUNCTION_URL,
    fetchImpl: fakeFetch(),
  };
}

const SIGNUP = { first_name: 'Sarah', last_name: 'Peeters', email: 'Sarah@Example.com', handle: '@sarah.p', code_word: 'sarah', iban: 'BE68 5390 0754 7034', consent: true };

function post(body, headers = {}) {
  return new Request(`${FN}/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://veyrjewelry.com', 'x-forwarded-for': '203.0.113.5', ...headers },
    body: JSON.stringify(body),
  });
}

// ---------------------------------------------------------------- signup

test('signup: manual approval stores an application, notifies the owner and confirms the applicant', async () => {
  const mailer = fakeMailer();
  const ctx = makeCtx({ mailer, config: { notify_email: 'serhat@example.com' } });
  const res = await handleSignup(post(SIGNUP), ctx);
  assert.equal(res.status, 200);
  const bodyManual = await res.json();
  assert.equal(bodyManual.ok, true);
  assert.equal(bodyManual.status, 'aangevraagd');
  assert.equal(bodyManual.code, 'SARAH10');
  assert.match(bodyManual.dashboard, /\/pages\/ambassador-dashboard\?k=[a-f0-9]{32}$/);
  const [row] = ctx.store.tables.amb_ambassadors;
  assert.equal(row.email, 'sarah@example.com');
  assert.equal(row.code, 'SARAH10');
  assert.equal(row.iban, 'BE68539007547034');
  assert.equal(row.status, 'aangevraagd');
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://veyrjewelry.com');
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(mailer.sent.length, 2);
  assert.equal(mailer.sent[0].to, 'serhat@example.com');
  assert.match(mailer.sent[0].text, /veyr-ambassadors\/admin/);
  assert.equal(mailer.sent[1].to, 'sarah@example.com');
});

test('signup: auto approval creates the code, the customer and the portal metafield', async () => {
  const shopify = fakeShopify();
  const mailer = fakeMailer();
  const ctx = makeCtx({ config: { auto_goedkeuren: 'true' }, shopify, mailer });
  const res = await handleSignup(post(SIGNUP), ctx);
  const bodyAuto = await res.json();
  assert.equal(bodyAuto.ok, true);
  assert.equal(bodyAuto.status, 'actief');
  assert.equal(bodyAuto.code, 'SARAH10');
  assert.match(bodyAuto.dashboard, /\/pages\/ambassador-dashboard\?k=[a-f0-9]{32}$/);
  const [row] = ctx.store.tables.amb_ambassadors;
  assert.equal(row.status, 'actief');
  assert.equal(row.code_status, 'aangemaakt');
  assert.equal(row.shopify_customer_id, 'gid://shopify/Customer/100');
  assert.ok(row.portal_synced_at);
  assert.equal(shopify.calls.customers[0].tags[0], 'veyr-ambassador');
  const mf = shopify.calls.metafields[0];
  assert.equal(mf.namespace, 'veyr');
  assert.equal(mf.key, 'ambassador');
  assert.equal(mf.value.code, 'SARAH10');
  assert.equal(mf.value.totals.orders, 0);
  assert.match(mf.value.share_url, /\/discount\/SARAH10/);
  assert.equal(JSON.stringify(mf.value).includes('BE68'), false, 'no IBAN in the portal');
  assert.match(mailer.sent.find((m) => m.subject.includes('SARAH10')).text, /\/pages\/ambassador-dashboard\?k=[a-f0-9]{32}/);
});

test('signup: auto approval without app credentials keeps the application and records the error', async () => {
  const ctx = makeCtx({ config: { auto_goedkeuren: 'true' } });
  const res = await handleSignup(post(SIGNUP), ctx);
  const bodyManual = await res.json();
  assert.equal(bodyManual.ok, true);
  assert.equal(bodyManual.status, 'aangevraagd');
  assert.equal(bodyManual.code, 'SARAH10');
  assert.match(bodyManual.dashboard, /\/pages\/ambassador-dashboard\?k=[a-f0-9]{32}$/);
  const [row] = ctx.store.tables.amb_ambassadors;
  assert.equal(row.status, 'aangevraagd');
  assert.equal(row.code_status, 'fout');
  assert.match(row.code_fout, /app-gegevens/);
});

test('signup: validation, foreign IBAN, honeypot, duplicates, rate limit, CORS', async () => {
  const ctx = makeCtx();
  const bad = await handleSignup(post({ ...SIGNUP, first_name: 'S', iban: 'BE68 5390 0754 7035', consent: false, email: 'nope' }), ctx);
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys((await bad.json()).errors).sort(), ['consent', 'email', 'first_name', 'iban']);
  const nl = await handleSignup(post({ ...SIGNUP, iban: 'NL02ABNA0123456789' }), ctx);
  assert.match((await nl.json()).errors.iban, /BE/);
  const bot = await handleSignup(post({ ...SIGNUP, website: 'http://spam' }), ctx);
  assert.equal(bot.status, 200);
  assert.equal(ctx.store.tables.amb_ambassadors, undefined);
  await handleSignup(post(SIGNUP), ctx);
  assert.equal((await handleSignup(post({ ...SIGNUP, code_word: 'other' }), ctx)).status, 409);
  const clash = await handleSignup(post({ ...SIGNUP, email: 'else@example.com' }), ctx);
  assert.match((await clash.json()).errors.code_word, /SARAH10/);
  for (let i = 0; i < 3; i++) await handleSignup(post({ ...SIGNUP, email: `p${i}@example.com`, code_word: `word${i}` }), ctx);
  const limited = await handleSignup(post({ ...SIGNUP, email: 'p9@example.com', code_word: 'word9' }), ctx);
  assert.equal(limited.status, 429);
  const pre = await handleSignup(new Request(`${FN}/signup`, { method: 'OPTIONS', headers: { origin: 'https://www.veyrjewelry.com' } }), ctx);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), 'https://www.veyrjewelry.com');
});

// ---------------------------------------------------------------- webhook

function webhook(topic, payload, { secret = SECRET, id = `wh-${Math.random()}` } = {}) {
  const body = JSON.stringify(payload);
  const hmac = createHmac('sha256', secret).update(body).digest('base64');
  return new Request(`${FN}/webhook`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-shopify-topic': topic, 'x-shopify-hmac-sha256': hmac, 'x-shopify-webhook-id': id },
    body,
  });
}

async function seedActive(ctx, extra = {}) {
  return ctx.store.insert('amb_ambassadors', {
    voornaam: 'Sarah', achternaam: 'Peeters', email: 'sarah@example.com', code_word: 'SARAH', code: 'SARAH10',
    iban: 'BE68539007547034', status: 'actief', code_status: 'aangemaakt', shopify_discount_id: 'gid://x/1', shopify_customer_id: 'gid://shopify/Customer/7', ...extra,
  });
}

test('webhook: the signing secret comes from the vault; missing → 500, wrong → 401, env overrides vault', async () => {
  const none = makeCtx();
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER), none)).status, 500);
  const vault = makeCtx({ secrets: { shopify_webhook_secret: SECRET } });
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER, { secret: 'wrong' }), vault)).status, 401);
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER), vault)).status, 200);
  const env = makeCtx({ secrets: { shopify_webhook_secret: 'vault-value' }, env: { SHOPIFY_WEBHOOK_SECRET: 'env-value' } });
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER, { secret: 'env-value' }), env)).status, 200);
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER, { secret: 'vault-value' }), env)).status, 401);
});

test('webhook: orders/paid creates a commission, caches costs, refreshes the portal, ignores duplicates', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ shopify, secrets: { shopify_webhook_secret: SECRET } });
  await seedActive(ctx);
  const res = await handleWebhook(webhook('orders/paid', ORDER, { id: 'wh-1' }), ctx);
  assert.equal(res.status, 200);
  const [c] = ctx.store.tables.amb_commissions;
  assert.equal(c.order_id, 5001);
  assert.equal(c.status, 'in_wacht');
  assert.equal(c.bedrag, 3);
  assert.equal(c.vrijgave_op, '2026-10-04T10:00:00.000Z');
  assert.equal(ctx.store.tables.amb_variant_costs.length, 2);
  const mf = shopify.calls.metafields.at(-1).value;
  assert.equal(mf.totals.in_wacht, 3);
  assert.equal(mf.recent[0].order, '#1001');
  assert.equal(mf.recent[0].release, '2026-10-04');
  assert.equal((await (await handleWebhook(webhook('orders/paid', ORDER, { id: 'wh-1' }), ctx)).json()).result, 'duplicate');
  assert.equal(ctx.store.tables.amb_commissions.length, 1);
});

test('webhook: missing cost → nazien; self purchase → geannuleerd; unknown code → ignored', async () => {
  const ctx = makeCtx({ secrets: { shopify_webhook_secret: SECRET } });
  await seedActive(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  assert.equal(ctx.store.tables.amb_commissions[0].status, 'nazien');
  const self = await handleWebhook(webhook('orders/paid', { ...ORDER, id: 5002, email: 'SARAH@example.com' }), ctx);
  assert.match((await self.json()).result, /geannuleerd/);
  const none = await handleWebhook(webhook('orders/paid', { ...ORDER, id: 5003, discount_codes: [{ code: 'WELCOME' }] }), ctx);
  assert.equal((await none.json()).result, 'geen ambassadorcode');
});

test('webhook: refunds reduce, cancellation zeroes, a paid commission is only annotated', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ shopify, secrets: { shopify_webhook_secret: SECRET } });
  await seedActive(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  await handleWebhook(webhook('refunds/create', { id: 9, order_id: 5001, refund_line_items: [{ line_item_id: 1, quantity: 1 }] }), ctx);
  let [c] = ctx.store.tables.amb_commissions;
  assert.ok(c.bedrag > 1.9 && c.bedrag < 2.0, `half refund → ${c.bedrag}`);
  assert.deepEqual(c.terugbetalingen, { 1: 1 });
  await handleWebhook(webhook('orders/cancelled', { id: 5001 }), ctx);
  [c] = ctx.store.tables.amb_commissions;
  assert.equal(c.status, 'geannuleerd');
  assert.equal(c.bedrag, 0);
  await ctx.store.update('amb_commissions', 'order_id=eq.5001', { status: 'uitbetaald', bedrag: 3, terugbetalingen: {} });
  await handleWebhook(webhook('refunds/create', { id: 11, order_id: 5001, refund_line_items: [{ line_item_id: 2, quantity: 1 }] }), ctx);
  [c] = ctx.store.tables.amb_commissions;
  assert.equal(c.status, 'uitbetaald');
  assert.ok(c.terugbetaald > 0.8 && c.terugbetaald < 0.9);
});

test('order sync replays missed orders with refunds and cancellations, skips unpaid ones', async () => {
  const orders = [
    { order: { ...ORDER, id: 7001, name: '#7001' }, financial_status: 'PAID', cancelled: false, refunded: {} },
    { order: { ...ORDER, id: 7002, name: '#7002' }, financial_status: 'PARTIALLY_REFUNDED', cancelled: false, refunded: { 1: 1 } },
    { order: { ...ORDER, id: 7003, name: '#7003' }, financial_status: 'PAID', cancelled: true, refunded: {} },
    { order: { ...ORDER, id: 7004, name: '#7004' }, financial_status: 'PENDING', cancelled: false, refunded: {} },
    { order: { ...ORDER, id: 7005, name: '#7005', discount_codes: [] }, financial_status: 'PAID', cancelled: false, refunded: {} },
  ];
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 }, orders });
  const ctx = makeCtx({ shopify, secrets: { shopify_webhook_secret: SECRET } });
  await seedActive(ctx);
  const r = await syncOrders(ctx, '2026-08-01T00:00:00Z');
  assert.deepEqual({ scanned: r.scanned, withCode: r.withCode, processed: r.processed, skipped: r.skipped, errors: r.errors }, { scanned: 5, withCode: 4, processed: 3, skipped: 1, errors: [] });
  const by = Object.fromEntries(ctx.store.tables.amb_commissions.map((c) => [c.order_id, c]));
  assert.equal(by[7001].bedrag, 3);
  assert.ok(by[7002].bedrag > 1.9 && by[7002].bedrag < 2.0);
  assert.equal(by[7003].status, 'geannuleerd');
  assert.equal(by[7004], undefined);
  // running it again changes nothing and never touches a paid commission
  await ctx.store.update('amb_commissions', 'order_id=eq.7001', { status: 'uitbetaald' });
  const r2 = await syncOrders(ctx, '2026-08-01T00:00:00Z');
  assert.equal(r2.processed, 2);
  assert.equal(by[7001].status, 'uitbetaald');
});

// ---------------------------------------------------------------- admin

function form(fields, cookie = '') {
  return new Request(`${FN}/admin`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...(cookie ? { cookie } : {}) },
    body: new URLSearchParams(fields).toString(),
  });
}

const get = (cookie = '', qs = '') => new Request(`${FN}/admin${qs}`, { headers: cookie ? { cookie } : {} });

async function login(ctx, key = ADMIN_KEY) {
  const res = await handleAdmin(form({ action: 'login', key }), ctx);
  assert.equal(res.status, 303);
  const sc = res.headers.get('set-cookie');
  assert.match(sc, /HttpOnly; Secure; SameSite=Strict/);
  return sc.split(';')[0];
}

test('admin: first run demands setup; wrong credentials are refused; the right ones set the key and log in', async () => {
  const ctx = makeCtx();
  const first = await handleAdmin(get(), ctx);
  assert.equal(first.status, 200);
  assert.match(await first.text(), /eerste installatie/);
  const noLogin = await handleAdmin(form({ action: 'login', key: 'anything' }), ctx);
  assert.equal(noLogin.status, 401);
  const short = await handleAdmin(form({ action: 'setup', client_id: GOOD_ID, client_secret: GOOD_SECRET, key: 'short', key2: 'short' }), ctx);
  assert.equal(short.status, 400);
  const badToken = await handleAdmin(form({ action: 'setup', client_id: GOOD_ID, client_secret: 'fout-geheim', key: 'een-lange-sleutel-123', key2: 'een-lange-sleutel-123' }), ctx);
  assert.equal(badToken.status, 401);
  assert.match(await badToken.text(), /Token ophalen mislukt/);
  assert.equal(ctx.store.tables.__secrets.length, 0, 'nothing stored on failure');
  const ok = await handleAdmin(form({ action: 'setup', client_id: GOOD_ID, client_secret: GOOD_SECRET, key: 'een-lange-sleutel-123', key2: 'een-lange-sleutel-123' }), ctx);
  assert.equal(ok.status, 303);
  const cookie = ok.headers.get('set-cookie').split(';')[0];
  const names = ctx.store.tables.__secrets.map((s) => s.name).sort();
  assert.deepEqual(names, ['admin_key_hash', 'admin_key_salt', 'shopify_client_id', 'shopify_client_secret']);
  assert.equal(ctx.store.tables.__secrets.find((s) => s.name === 'shopify_client_secret').value, GOOD_SECRET);
  assert.equal(ctx.store.tables.__secrets.some((s) => s.value === 'een-lange-sleutel-123'), false, 'key stored as hash only');
  const again = await handleAdmin(form({ action: 'setup', client_id: GOOD_ID, client_secret: GOOD_SECRET, key: 'x'.repeat(12), key2: 'x'.repeat(12) }), ctx);
  assert.equal(again.status, 403, 'setup cannot run twice');
  const dash = await handleAdmin(get(cookie), ctx);
  assert.equal(dash.status, 200);
  assert.match(await dash.text(), /Nog geen app-gegevens ingesteld|Verbinding werkt/);
  const wrong = await handleAdmin(form({ action: 'login', key: 'nope' }), ctx);
  assert.equal(wrong.status, 401);
  const right = await handleAdmin(form({ action: 'login', key: 'een-lange-sleutel-123' }), ctx);
  assert.equal(right.status, 303);
  // change key: old cookie stops working
  const changed = await handleAdmin(form({ action: 'admin_key', current: 'een-lange-sleutel-123', key: 'nog-een-lange-sleutel', key2: 'nog-een-lange-sleutel' }, cookie), ctx);
  assert.match(decodeURIComponent(changed.headers.get('location')), /gewijzigd/);
  assert.equal((await handleAdmin(get(cookie), ctx)).status, 401);
  const c2 = await login(ctx, 'nog-een-lange-sleutel');
  assert.equal((await handleAdmin(get(c2), ctx)).status, 200);
});

test('admin: env ADMIN_KEY skips setup; ping is open; forged cookie refused', async () => {
  const ctx = makeCtx({ env: { ADMIN_KEY } });
  assert.equal((await handleAdmin(get(), ctx)).status, 401);
  assert.equal((await handleAdmin(form({ action: 'config' }, 'amb_admin=deadbeef'), ctx)).status, 401);
  assert.equal(await (await handleAdmin(get('', '?ping=1'), ctx)).text(), 'ok');
  const cookie = await login(ctx);
  assert.equal((await handleAdmin(get(cookie), ctx)).status, 200);
});

test('admin: approve → code + customer + portal, webhooks registered, mark paid → payout, CSV, config, pause', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ shopify, env: { ADMIN_KEY }, secrets: { shopify_webhook_secret: SECRET } });
  await handleSignup(post(SIGNUP), ctx);
  const cookie = await login(ctx);
  const html = await (await handleAdmin(get(cookie), ctx)).text();
  assert.match(html, /Sarah Peeters/);
  assert.match(html, /Goedkeuren \+ code maken/);
  assert.match(html, /Verbinding werkt: VEYR/);
  assert.match(html, /orders_paid ✗/);
  assert.doesNotMatch(html, /BE68539007547034/);

  const [amb] = ctx.store.tables.amb_ambassadors;
  const ok = await handleAdmin(form({ action: 'approve', id: amb.id }, cookie), ctx);
  assert.match(decodeURIComponent(ok.headers.get('location')), /SARAH10 staat in Shopify/);
  assert.equal(ctx.store.tables.amb_ambassadors[0].status, 'actief');
  assert.equal(shopify.calls.customers.length, 1);
  assert.equal(shopify.calls.metafields.length, 1);

  const hooks = await handleAdmin(form({ action: 'webhooks' }, cookie), ctx);
  assert.match(decodeURIComponent(hooks.headers.get('location')), /orders_paid, refunds_create, orders_cancelled/);
  assert.equal(shopify.calls.webhooks.length, 3);
  assert.equal(shopify.calls.webhooks[0].callbackUrl, `${FN}/webhook`);
  const hooks2 = await handleAdmin(form({ action: 'webhooks' }, cookie), ctx);
  assert.match(decodeURIComponent(hooks2.headers.get('location')), /stonden al goed/);
  assert.match(await (await handleAdmin(get(cookie), ctx)).text(), /orders_paid ✓/);

  await handleWebhook(webhook('orders/paid', { ...ORDER, created_at: '2026-08-01T10:00:00Z' }), ctx);
  await handleWebhook(webhook('orders/paid', { ...ORDER, id: 5005, name: '#1005', created_at: '2026-08-02T10:00:00Z' }), ctx);
  await handleAdmin(get(cookie), ctx); // runs amb_release
  assert.ok(ctx.store.tables.amb_commissions.every((c) => c.status === 'uitbetaalbaar'));
  await handleAdmin(form({ action: 'config', min_uitbetaling_eur: '5', commissie_basis: 'netto_omzet' }, cookie), ctx);
  const csv = await (await handleAdmin(get(cookie, '?export=uitbetaling'), ctx)).text();
  assert.match(csv, /BE68 5390 0754 7034/);
  assert.match(csv, /6,00/);
  const paid = await handleAdmin(form({ action: 'mark_paid', id: amb.id }, cookie), ctx);
  assert.match(decodeURIComponent(paid.headers.get('location')), /6,00 gemarkeerd/);
  assert.equal(ctx.store.tables.amb_payouts.length, 1);
  const portal = shopify.calls.metafields.at(-1).value;
  assert.equal(portal.totals.uitbetaald, 6);
  assert.equal(portal.payouts.length, 1);
  assert.match(portal.payouts[0].reference, /VEYR AMB SARAH10/);

  await handleAdmin(form({ action: 'pause', id: amb.id }, cookie), ctx);
  assert.deepEqual(shopify.calls.toggled, [['gid://shopify/DiscountCodeNode/1', false]]);
  assert.equal(shopify.calls.metafields.at(-1).value.status, 'gepauzeerd');

  const link = await handleAdmin(form({ action: 'koppeling', client_id: 'andere-organisatie', client_secret: 'x', notify_email: 'me@example.com' }, cookie), ctx);
  assert.match(decodeURIComponent(link.headers.get('location')), /Token ophalen mislukt/);
  const link2 = await handleAdmin(form({ action: 'koppeling', client_id: GOOD_ID, client_secret: GOOD_SECRET, resend_key: 're_x', notify_email: 'me@example.com' }, cookie), ctx);
  assert.match(decodeURIComponent(link2.headers.get('location')), /Verbinding gecontroleerd: VEYR/);
  assert.equal(ctx.store.tables.__secrets.find((s) => s.name === 'shopify_client_secret').value, GOOD_SECRET);
  assert.equal(ctx.store.tables.amb_config.find((c) => c.key === 'notify_email').value, 'me@example.com');

  const sync = await handleAdmin(form({ action: 'sync' }, cookie), ctx);
  assert.match(decodeURIComponent(sync.headers.get('location')), /0 bekeken/);
  assert.ok(ctx.store.tables.amb_config.find((c) => c.key === 'last_sync_at').value);
});

test('admin: a taken code can be replaced with a new word; portal errors are recorded, never fatal', async () => {
  const shopify = fakeShopify({ taken: ['SARAH10'], customerFails: 'boom' });
  const ctx = makeCtx({ shopify, env: { ADMIN_KEY } });
  await handleSignup(post(SIGNUP), ctx);
  const cookie = await login(ctx);
  const [amb] = ctx.store.tables.amb_ambassadors;
  await handleAdmin(form({ action: 'approve', id: amb.id }, cookie), ctx);
  assert.equal(ctx.store.tables.amb_ambassadors[0].code_status, 'conflict');
  const retry = await handleAdmin(form({ action: 'approve', id: amb.id, code_word: 'sarahp' }, cookie), ctx);
  assert.match(decodeURIComponent(retry.headers.get('location')), /SARAHP10 staat in Shopify/);
  const row = ctx.store.tables.amb_ambassadors[0];
  assert.equal(row.status, 'actief');
  assert.match(row.portal_fout, /boom/);
  const html = await (await handleAdmin(get(cookie), ctx)).text();
  assert.match(html, /metafield: customerCreate failed: boom/);
});

test('admin: recalculation picks up a cost filled in later', async () => {
  const shopify = fakeShopify({ costs: { 111: 8 } });
  const ctx = makeCtx({ shopify, env: { ADMIN_KEY }, secrets: { shopify_webhook_secret: SECRET } });
  await seedActive(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  assert.equal(ctx.store.tables.amb_commissions[0].status, 'nazien');
  shopify.variantUnitCosts = async (ids) => new Map(ids.map((id) => [id, { 111: 8, 222: 6 }[id] ?? null]));
  const cookie = await login(ctx);
  const res = await handleAdmin(form({ action: 'recalc', id: ctx.store.tables.amb_commissions[0].id }, cookie), ctx);
  assert.match(decodeURIComponent(res.headers.get('location')), /3,00 \(in_wacht\)/);
});

// ---------------------------------------------------------------- portal, router, clients

test('portal stats: totals, recent orders and payouts, nothing private', () => {
  const amb = { code: 'SARAH10', status: 'actief', iban: 'BE68539007547034', email: 'sarah@example.com' };
  const commissions = [
    { order_name: '#1', order_created_at: '2026-09-01T10:00:00Z', bedrag: 3, status: 'uitbetaald' },
    { order_name: '#2', order_created_at: '2026-09-10T10:00:00Z', bedrag: 2.5, status: 'uitbetaalbaar' },
    { order_name: '#3', order_created_at: '2026-09-20T10:00:00Z', bedrag: 1, status: 'in_wacht', vrijgave_op: '2026-10-04T10:00:00Z' },
    { order_name: '#4', order_created_at: '2026-09-21T10:00:00Z', bedrag: 0, status: 'geannuleerd' },
  ];
  const payouts = [{ created_at: '2026-09-05T00:00:00Z', bedrag: 3, referentie: 'VEYR AMB SARAH10 2026-09', iban: 'BE68539007547034' }];
  const cfg = { commissie_basis: 'marge', commissie_pct: 10, korting_pct: 10, wachttijd_dagen: 14, min_uitbetaling_eur: 10 };
  const s = buildPortalStats(amb, commissions, payouts, cfg, 'https://veyrjewelry.com', new Date('2026-09-22T12:00:00Z'));
  assert.deepEqual(s.totals, { orders: 3, in_wacht: 1, uitbetaalbaar: 2.5, uitbetaald: 3, nazien: 0, verdiend: 6.5, eigen: 6.5, teambonus: 0 });
  assert.equal(s.recent[0].order, '#4');
  assert.equal(s.recent[1].release, '2026-10-04');
  assert.equal(s.payouts[0].amount, 3);
  const text = JSON.stringify(s);
  assert.equal(text.includes('BE68'), false);
  assert.equal(text.includes('sarah@'), false);
});

test('router: sub paths with and without the /functions/v1 prefix; health touches the database', async () => {
  assert.equal(subPath(new URL(`${FN}/signup`)), '/signup');
  assert.equal(subPath(new URL('https://x/veyr-ambassadors/admin/')), '/admin');
  assert.equal(subPath(new URL('https://x/veyr-ambassadors')), '/');
  const ctx = makeCtx({ env: { ADMIN_KEY } });
  assert.equal(await (await route(new Request(`${FN}/health`), ctx)).text(), 'ok');
  assert.equal((await route(new Request(`${FN}/nope`), ctx)).status, 404);
  assert.equal((await route(new Request(`${FN}/signup`, { method: 'OPTIONS', headers: { origin: 'https://veyrjewelry.com' } }), ctx)).status, 204);
  assert.equal((await route(new Request(`${FN}/admin`), ctx)).status, 401);
  const broken = { ...ctx, store: { select: async () => { throw new Error('db down'); } } };
  assert.equal((await route(new Request(`${FN}/health`), broken)).status, 500);
});

test('ShopifyAdmin: order sync converts GraphQL orders to the webhook shape', async () => {
  const fetchImpl = async (_url, init) => {
    const q = JSON.parse(init.body).query;
    if (q.includes('AmbOrders')) {
      return new Response(JSON.stringify({ data: { orders: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [{
        id: 'gid://shopify/Order/9001', name: '#9001', createdAt: '2026-09-15T10:00:00Z', cancelledAt: null, displayFinancialStatus: 'PAID', email: 'k@example.com',
        taxesIncluded: true, discountCodes: ['SARAH10'], customer: { id: 'gid://shopify/Customer/3', defaultEmailAddress: { emailAddress: 'k@example.com' } },
        lineItems: { nodes: [{ id: 'gid://shopify/LineItem/1', title: 'Chain', quantity: 2, isGiftCard: false, variant: { id: 'gid://shopify/ProductVariant/111' },
          originalUnitPriceSet: { shopMoney: { amount: '24.99' } }, discountAllocations: [{ allocatedAmountSet: { shopMoney: { amount: '5.00' } } }], taxLines: [{ priceSet: { shopMoney: { amount: '7.81' } } }] }] },
        refunds: [{ id: 'gid://shopify/Refund/8', refundLineItems: { nodes: [{ lineItem: { id: 'gid://shopify/LineItem/1' }, quantity: 1 }] } }],
      }] } } }), { status: 200 });
    }
    return new Response('{}', { status: 200 });
  };
  const s = new ShopifyAdmin(SHOP, 't', '2025-07', fetchImpl);
  const [o] = await s.ordersSince('2026-09-01T00:00:00Z');
  assert.equal(o.order.id, 9001);
  assert.deepEqual(o.order.discount_codes, [{ code: 'SARAH10' }]);
  assert.equal(o.order.line_items[0].variant_id, 111);
  assert.equal(o.order.line_items[0].price, '24.99');
  assert.deepEqual(o.refunded, { 1: 1 });
  assert.equal(gidToId('gid://shopify/Customer/12?x=1'), 12);
  assert.equal(gidToId(null), null);
});

test('RestStore builds PostgREST requests with service-role headers', async () => {
  const seen = [];
  const store = new RestStore('https://proj.supabase.co/', 'service-key', async (url, init) => { seen.push({ url, init }); return new Response('[{"id":1}]', { status: 200 }); });
  await store.select('amb_ambassadors', 'email=eq.a%40b.be&select=id');
  await store.rpc('amb_get_secrets');
  assert.equal(seen[0].url, 'https://proj.supabase.co/rest/v1/amb_ambassadors?email=eq.a%40b.be&select=id');
  assert.equal(seen[0].init.headers.Authorization, 'Bearer service-key');
  assert.equal(seen[1].url, 'https://proj.supabase.co/rest/v1/rpc/amb_get_secrets');
});

// The public pages moved to Shopify pages on veyrjewelry.com: Supabase rewrites
// text/html to text/plain on its own domain, so a browser shows the source instead of
// the page. The `veyr` function now only serves /me.json; it is measured live.

// ---------------------------------------------------------------- admin over CORS

test('admin: the storefront page may fetch it with a key header instead of a cookie', async () => {
  const ctx = makeCtx({ secrets: {} });
  const ORIGIN = 'https://veyrjewelry.com';
  // Set a key up first, the way the setup form does.
  const setup = new FormData();
  setup.set('action', 'setup'); setup.set('client_id', GOOD_ID); setup.set('client_secret', GOOD_SECRET);
  setup.set('key', ADMIN_KEY); setup.set('key2', ADMIN_KEY);
  await handleAdmin(new Request(`${FN}/admin`, { method: 'POST', body: setup }), ctx);

  const pre = await handleAdmin(new Request(`${FN}/admin`, { method: 'OPTIONS', headers: { origin: ORIGIN, 'access-control-request-headers': 'x-amb-key' } }), ctx);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), ORIGIN);
  assert.match(pre.headers.get('access-control-allow-headers'), /x-amb-key/);

  const ok = await handleAdmin(new Request(`${FN}/admin`, { headers: { origin: ORIGIN, 'x-amb-key': ADMIN_KEY } }), ctx);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('access-control-allow-origin'), ORIGIN);
  assert.match(await ok.text(), /VEYR Ambassadors/);

  const bad = await handleAdmin(new Request(`${FN}/admin`, { headers: { origin: ORIGIN, 'x-amb-key': 'niet-de-sleutel' } }), ctx);
  assert.equal(bad.status, 401);
  assert.match(await bad.text(), /Beheersleutel/);

  const other = await handleAdmin(new Request(`${FN}/admin`, { headers: { origin: 'https://evil.example', 'x-amb-key': ADMIN_KEY } }), ctx);
  assert.equal(other.headers.get('access-control-allow-origin'), null, 'een vreemde origin krijgt geen CORS-toestemming');
});

test('admin: an action sent with the key header answers with the refreshed dashboard, not a redirect', async () => {
  const ctx = makeCtx({ secrets: { admin_key_salt: 'zout', admin_key_hash: await sha256Hex(`amb-admin-key:zout:${ADMIN_KEY}`) } });
  const form = new FormData();
  form.set('action', 'config'); form.set('commissie_pct', '7');
  const res = await handleAdmin(new Request(`${FN}/admin`, {
    method: 'POST', headers: { origin: 'https://veyrjewelry.com', 'x-amb-key': ADMIN_KEY }, body: form,
  }), ctx);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Instellingen bewaard/);
  assert.match(html, /value="7"/);
});

// ---------------------------------------------------------------- client credentials

test('client credentials: one token is fetched, cached and reused until it nears expiry', async () => {
  let calls = 0;
  const fetchImpl = async (url, init) => {
    if (!String(url).includes('/admin/oauth/access_token')) return new Response('nope', { status: 500 });
    calls += 1;
    const body = JSON.parse(init.body);
    assert.equal(body.grant_type, 'client_credentials');
    return new Response(JSON.stringify({ access_token: 'shpat_x' + calls, expires_in: 86399 }), { status: 200 });
  };
  clearTokenCache();
  let now = 1_000_000;
  const clock = () => now;
  const cred = { clientId: 'id-1', clientSecret: 'geheim' };
  assert.equal(await clientCredentialsToken(SHOP, cred, fetchImpl, clock), 'shpat_x1');
  assert.equal(await clientCredentialsToken(SHOP, cred, fetchImpl, clock), 'shpat_x1', 'tweede keer uit de cache');
  assert.equal(calls, 1);
  now += 86_250_000; // nog 149 s te gaan, dus binnen de marge van vijf minuten
  assert.equal(await clientCredentialsToken(SHOP, cred, fetchImpl, clock), 'shpat_x2', 'vlak voor het verlopen opnieuw opgehaald');
  assert.equal(calls, 2);
  clearTokenCache();
});

test('client credentials: a store outside the app organisation gets the error explained', async () => {
  const fetchImpl = async () => new Response(
    '{"error":"shop_not_permitted","error_description":"Oauth error shop_not_permitted: Client credentials cannot be performed on this shop."}',
    { status: 403 },
  );
  clearTokenCache();
  await assert.rejects(
    () => clientCredentialsToken(SHOP, { clientId: 'id', clientSecret: 'geheim' }, fetchImpl),
    (e) => {
      assert.match(e.message, /dezelfde Shopify-organisatie/);
      assert.match(e.message, new RegExp(SHOP));
      assert.equal(e.kind, 'auth');
      return true;
    },
  );
  clearTokenCache();
});

test('client credentials: a refused grant stops before the Admin API is called', async () => {
  let adminCalls = 0;
  const fetchImpl = async (url) => {
    if (String(url).includes('/admin/api/')) { adminCalls += 1; return new Response('{}', { status: 200 }); }
    return new Response('{"error":"invalid_client"}', { status: 401 });
  };
  clearTokenCache();
  const shopify = ShopifyAdmin.fromCredentials(SHOP, { clientId: 'fout', clientSecret: 'ook-fout' }, '2025-07', fetchImpl);
  await assert.rejects(() => shopify.shopInfo(), /Token ophalen mislukt/);
  assert.equal(adminCalls, 0, 'zonder token wordt de Admin API niet aangeroepen');
  clearTokenCache();
});

test('ShopifyAdmin: de kortingscode stuurt geen abonnementsvelden mee', async () => {
  // Een winkel zonder abonnementen weigert appliesOnOneTimePurchase en
  // appliesOnSubscription met "field is not permitted without the shop using
  // subscriptions"; weggelaten past Shopify de code toe op gewone aankopen.
  let gezien = null;
  const fetchImpl = async (_url, init) => {
    const body = JSON.parse(init.body);
    gezien = body.variables.basicCodeDiscount;
    return new Response(JSON.stringify({ data: { discountCodeBasicCreate: {
      codeDiscountNode: { id: 'gid://shopify/DiscountCodeNode/55' }, userErrors: [],
    } } }), { status: 200 });
  };
  const s = new ShopifyAdmin(SHOP, 't', '2025-07', fetchImpl);
  const res = await s.createDiscountCode({ code: 'SERHAT10', title: 'Ambassador SERHAT10', pct: 0.1, oncePerCustomer: false, startsAt: '2026-09-25T00:00:00Z' });
  assert.equal(res.id, 'gid://shopify/DiscountCodeNode/55');
  assert.deepEqual(Object.keys(gezien.customerGets).sort(), ['items', 'value']);
  assert.equal(gezien.customerGets.value.percentage, 0.1);
  assert.equal(gezien.customerGets.items.all, true);
});

// ---------------------------------------------------------------- team bonus (14-12)

const TEAM_CFG = { commissie_basis: 'marge', commissie_pct: '13', teambonus_1_pct: '30', teambonus_2_pct: '10' };

/** Anna sponsors Bram, Bram sponsors Sarah. Sarah sells. */
async function seedTeam(ctx) {
  const anna = await ctx.store.insert('amb_ambassadors', {
    voornaam: 'Anna', achternaam: 'A', email: 'anna@example.com', code_word: 'ANNA', code: 'ANNA10',
    iban: 'BE68539007547034', status: 'actief', code_status: 'aangemaakt', shopify_customer_id: 'gid://shopify/Customer/1',
  });
  const bram = await ctx.store.insert('amb_ambassadors', {
    voornaam: 'Bram', achternaam: 'B', email: 'bram@example.com', code_word: 'BRAM', code: 'BRAM10', sponsor_id: anna.id,
    iban: 'BE68539007547034', status: 'actief', code_status: 'aangemaakt', shopify_customer_id: 'gid://shopify/Customer/2',
  });
  const sarah = await seedActive(ctx, { sponsor_id: bram.id });
  return { anna, bram, sarah };
}

const byLevel = (ctx, orderId = 5001) =>
  Object.fromEntries(ctx.store.tables.amb_commissions.filter((c) => c.order_id === orderId).map((c) => [c.niveau, c]));

test('team bonus: 13 % for the seller, 30 % and 10 % of that for the two sponsors, never deeper', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ config: TEAM_CFG, shopify, secrets: { shopify_webhook_secret: SECRET } });
  const { anna, bram, sarah } = await seedTeam(ctx);
  // A fourth person above Anna must earn nothing on Sarah's sale.
  const top = await ctx.store.insert('amb_ambassadors', { voornaam: 'Top', achternaam: 'T', email: 'top@example.com', code: 'TOP10', status: 'actief', iban: 'BE68539007547034' });
  await ctx.store.update('amb_ambassadors', `id=eq.${anna.id}`, { sponsor_id: top.id });

  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  const rows = byLevel(ctx);
  assert.equal(Object.keys(rows).length, 3, 'seller + two levels, nothing for a third');
  assert.equal(rows[0].ambassador_id, sarah.id);
  assert.equal(rows[1].ambassador_id, bram.id);
  assert.equal(rows[2].ambassador_id, anna.id);
  const seller = rows[0].bedrag;
  assert.equal(rows[0].pct, 13);
  assert.equal(rows[1].bedrag, Math.round(seller * 0.30 * 100) / 100);
  assert.equal(rows[2].bedrag, Math.round(seller * 0.10 * 100) / 100);
  assert.equal(rows[1].status, 'in_wacht');
  assert.equal(rows[1].vrijgave_op, rows[0].vrijgave_op, 'same hold period as the sale');
  assert.equal(rows[1].bron_commissie_id, rows[0].id);
  assert.equal(rows[1].basis, 'teambonus');
  // The whole order never costs more than seller × 1.4.
  const total = rows[0].bedrag + rows[1].bedrag + rows[2].bedrag;
  assert.ok(total <= seller * 1.4 + 0.02, `cap: ${total} vs ${seller}`);
  // Bram's dashboard shows a team bonus, a team of one, and no one's name or email.
  const mf = shopify.calls.metafields.filter((m) => m.ownerId === 'gid://shopify/Customer/2').at(-1).value;
  assert.equal(mf.totals.teambonus, rows[1].bedrag);
  assert.equal(mf.totals.orders, 0, 'a team bonus is not his own sale');
  assert.deepEqual(mf.team, { direct: 1, second: 0, pct_direct: 30, pct_second: 10 });
  assert.equal(mf.recent[0].kind, 'team');
  assert.match(mf.invite_url, /\/pages\/ambassadors\?ref=BRAM10$/);
  const text = JSON.stringify(mf);
  assert.equal(text.includes('sarah'), false);
  assert.equal(text.includes('klant@'), false);
  const annaMf = shopify.calls.metafields.filter((m) => m.ownerId === 'gid://shopify/Customer/1').at(-1).value;
  assert.deepEqual([annaMf.team.direct, annaMf.team.second], [1, 1]);
});

test('team bonus follows the sale: refund lowers it, cancellation zeroes it, a paid bonus is only annotated', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ config: TEAM_CFG, shopify, secrets: { shopify_webhook_secret: SECRET } });
  await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  const before = byLevel(ctx)[1].bedrag;
  await handleWebhook(webhook('refunds/create', { id: 9, order_id: 5001, refund_line_items: [{ line_item_id: 1, quantity: 1 }] }), ctx);
  let rows = byLevel(ctx);
  assert.ok(rows[1].bedrag < before, `refund lowers the bonus: ${rows[1].bedrag} < ${before}`);
  assert.equal(rows[1].bedrag, Math.round(rows[0].bedrag * 0.30 * 100) / 100);
  // Bram has already been paid his bonus; then the order is cancelled.
  await ctx.store.update('amb_commissions', `id=eq.${rows[1].id}`, { status: 'uitbetaald' });
  await handleWebhook(webhook('orders/cancelled', { id: 5001 }), ctx);
  rows = byLevel(ctx);
  assert.equal(rows[0].status, 'geannuleerd');
  assert.equal(rows[2].status, 'geannuleerd');
  assert.equal(rows[2].bedrag, 0);
  assert.equal(rows[1].status, 'uitbetaald', 'a paid row is never rewritten');
  assert.equal(rows[1].terugbetaald, rows[1].bedrag, 'the whole paid bonus is marked to settle');
});

test('team bonus: no sponsor, a paused sponsor, the sponsor buying himself, or the bonus switched off pay nothing', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ config: TEAM_CFG, shopify, secrets: { shopify_webhook_secret: SECRET } });
  const { anna, bram } = await seedTeam(ctx);
  await ctx.store.update('amb_ambassadors', `id=eq.${anna.id}`, { status: 'gepauzeerd' });
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  let rows = byLevel(ctx);
  assert.equal(rows[1].status, 'in_wacht');
  assert.equal(rows[2], undefined, 'a paused sponsor gets no row');
  // Bram buys with Sarah's code: Sarah earns, Bram does not earn on his own purchase.
  await handleWebhook(webhook('orders/paid', { ...ORDER, id: 5002, email: 'BRAM@example.com' }), ctx);
  rows = byLevel(ctx, 5002);
  assert.equal(rows[0].status, 'in_wacht');
  assert.equal(rows[1], undefined);
  // Without a sponsor: one row, as before.
  const solo = makeCtx({ config: TEAM_CFG, shopify, secrets: { shopify_webhook_secret: SECRET } });
  await seedActive(solo);
  await handleWebhook(webhook('orders/paid', ORDER), solo);
  assert.equal(solo.store.tables.amb_commissions.length, 1);
  // Switched off (the default until Serhat turns it on): no bonus rows at all.
  const off = makeCtx({ config: { commissie_basis: 'marge', commissie_pct: '13' }, shopify, secrets: { shopify_webhook_secret: SECRET } });
  await seedTeam(off);
  await handleWebhook(webhook('orders/paid', ORDER), off);
  assert.equal(off.store.tables.amb_commissions.length, 1);
});

test('team bonus: a missing cost holds the bonus too, and filling the cost in later releases both', async () => {
  const costs = {};
  const shopify = fakeShopify({ costs });
  const ctx = makeCtx({ config: TEAM_CFG, shopify, env: { ADMIN_KEY }, secrets: { shopify_webhook_secret: SECRET } });
  await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  let rows = byLevel(ctx);
  assert.equal(rows[0].status, 'nazien');
  assert.equal(rows[1].status, 'nazien');
  costs[111] = 8; costs[222] = 6;
  // Herbereken on the bonus row recomputes the seller's row, which rewrites the bonus.
  const cookie = await login(ctx);
  const res = await handleAdmin(form({ action: 'recalc', id: rows[1].id }, cookie), ctx);
  assert.ok(res.status < 500);
  rows = byLevel(ctx);
  assert.equal(rows[0].status, 'in_wacht');
  assert.equal(rows[1].status, 'in_wacht');
  assert.ok(rows[1].bedrag > 0);
});

test('signup: an invite code links the sponsor; an unknown or inactive code is refused', async () => {
  const ctx = makeCtx({ config: { auto_goedkeuren: 'false' } });
  const bram = await seedActive(ctx, { email: 'bram@example.com', code: 'BRAM10', code_word: 'BRAM', voornaam: 'Bram' });
  let res = await handleSignup(post({ ...SIGNUP, email: 'nieuw@example.com', code_word: 'nieuw', sponsor_code: 'bram10' }), ctx);
  assert.equal(res.status, 200, await res.clone().text());
  const nieuw = ctx.store.tables.amb_ambassadors.find((a) => a.email === 'nieuw@example.com');
  assert.equal(nieuw.sponsor_id, bram.id);
  res = await handleSignup(post({ ...SIGNUP, email: 'ander@example.com', code_word: 'ander', ref: 'NIEMAND10' }), ctx);
  assert.equal(res.status, 400);
  assert.match(JSON.stringify(await res.json()), /sponsor_code/);
  await ctx.store.update('amb_ambassadors', `id=eq.${bram.id}`, { status: 'gepauzeerd' });
  res = await handleSignup(post({ ...SIGNUP, email: 'derde@example.com', code_word: 'derde', sponsor_code: 'BRAM10' }), ctx);
  assert.equal(res.status, 400);
});

test('core: the sponsor chain stops after two levels and never loops back to the seller', () => {
  const up = { s: 'b', b: 'a', a: 's' };
  assert.deepEqual(sponsorKeten('s', (id) => up[id]), ['b', 'a']);
  const loop = { s: 'b', b: 's' };
  assert.deepEqual(sponsorKeten('s', (id) => loop[id]), ['b']);
  assert.deepEqual(sponsorKeten('s', () => null), []);
  const cfg = { teambonus_1_pct: 30, teambonus_2_pct: 10 };
  assert.equal(berekenTeambonus(1.64, cfg, 1), 0.49);
  assert.equal(berekenTeambonus(1.64, cfg, 2), 0.16);
  assert.equal(berekenTeambonus(1.64, cfg, 3), 0);
  assert.equal(berekenTeambonus(-2, cfg, 1), 0);
});

test('admin: set a sponsor by code, refuse a loop, clear it again; settings save both bonus rates', async () => {
  const ctx = makeCtx({ env: { ADMIN_KEY } });
  const { anna, bram, sarah } = await seedTeam(ctx);
  const cookie = await login(ctx);
  const say = async (fields) => decodeURIComponent((await handleAdmin(form(fields, cookie), ctx)).headers.get('location') ?? '');
  assert.match(await say({ action: 'set_sponsor', id: anna.id, sponsor_code: 'sarah10' }), /kring/);
  assert.equal(ctx.store.tables.amb_ambassadors.find((a) => a.id === anna.id).sponsor_id ?? null, null);
  assert.match(await say({ action: 'set_sponsor', id: sarah.id, sponsor_code: '' }), /geen sponsor meer/);
  assert.equal(ctx.store.tables.amb_ambassadors.find((a) => a.id === sarah.id).sponsor_id, null);
  assert.match(await say({ action: 'set_sponsor', id: sarah.id, sponsor_code: 'ANNA10' }), /valt nu onder Anna/);
  assert.equal(ctx.store.tables.amb_ambassadors.find((a) => a.id === sarah.id).sponsor_id, anna.id);
  assert.equal(ctx.store.tables.amb_ambassadors.find((a) => a.id === bram.id).sponsor_id, anna.id);
  await say({ action: 'config', commissie_basis: 'marge', commissie_pct: '13', teambonus_1_pct: '30', teambonus_2_pct: '10' });
  const cfg = Object.fromEntries(ctx.store.tables.amb_config.map((r) => [r.key, r.value]));
  assert.deepEqual([cfg.commissie_pct, cfg.teambonus_1_pct, cfg.teambonus_2_pct], ['13', '30', '10']);
});

// ---------------------------------------------------------------- klaar voor uitrol (27-12)

/** The real shop on 2026-12-27: pendant 49.99 + chain 24.99 that is free with it + ring 24.99.
 *  Subtotal after the free chain 74.98, so the automatic 10 % applies; the ambassador code
 *  takes another 10 %. Belgian prices, 21 % VAT included. Every amount is what the customer
 *  really paid per line, the way Shopify writes it in `discount_allocations`. */
const STAPEL = {
  id: 6100, name: '#6100', created_at: '2026-09-20T10:00:00Z', email: 'koper@example.com', customer: { id: 900 }, taxes_included: true,
  discount_codes: [{ code: 'SARAH10', amount: '7.50', type: 'percentage' }],
  line_items: [
    // 49.99 − 5.00 automatic − 5.00 code = 39.99 paid, VAT 6.94 → 33.05 net
    { id: 61, variant_id: 111, title: 'Pendant', quantity: 1, price: '49.99', total_discount: '0.00', discount_allocations: [{ amount: '5.00' }, { amount: '5.00' }], tax_lines: [{ price: '6.94' }] },
    // free chain: nothing paid
    { id: 62, variant_id: 222, title: 'Chain', quantity: 1, price: '24.99', total_discount: '24.99', discount_allocations: [{ amount: '24.99' }], tax_lines: [{ price: '0.00' }] },
    // 24.99 − 2.50 − 2.50 = 19.99 paid, VAT 3.47 → 16.52 net
    { id: 63, variant_id: 444, title: 'Ring', quantity: 1, price: '24.99', total_discount: '0.00', discount_allocations: [{ amount: '2.50' }, { amount: '2.50' }], tax_lines: [{ price: '3.47' }] },
  ],
};
const STAPEL_KOSTEN = { 111: 8, 222: 6, 444: 5 };
const teamCtx = (extra = {}) => makeCtx({ config: TEAM_CFG, secrets: { shopify_webhook_secret: SECRET }, ...extra });
const kort = (rows) => Object.fromEntries(Object.entries(rows).map(([n, r]) => [n, [r.bedrag, r.status]]));

test('discount code: combines with product, order and shipping discounts; activating repairs an older code, pausing does not touch it', async () => {
  const calls = [];
  const fetchImpl = async (_url, init) => {
    const body = JSON.parse(init.body);
    calls.push(body);
    const name = ['discountCodeBasicCreate', 'discountCodeBasicUpdate', 'discountCodeActivate', 'discountCodeDeactivate'].find((n) => body.query.includes(`${n}(`));
    return new Response(JSON.stringify({ data: { [name]: { codeDiscountNode: { id: 'gid://shopify/DiscountCodeNode/55' }, userErrors: [] } } }), { status: 200 });
  };
  const s = new ShopifyAdmin(SHOP, 't', undefined, fetchImpl);
  const alles = { orderDiscounts: true, productDiscounts: true, shippingDiscounts: true };
  await s.createDiscountCode({ code: 'SARAH10', title: 'x', pct: 0.1, oncePerCustomer: false, startsAt: '2026-12-27T00:00:00Z' });
  assert.deepEqual(calls[0].variables.basicCodeDiscount.combinesWith, alles);
  calls.length = 0;
  await s.setDiscountActive('gid://shopify/DiscountCodeNode/55', true);
  assert.equal(calls.length, 2);
  assert.match(calls[0].query, /discountCodeActivate/);
  assert.match(calls[1].query, /discountCodeBasicUpdate/);
  assert.deepEqual(calls[1].variables, { id: 'gid://shopify/DiscountCodeNode/55', basicCodeDiscount: { combinesWith: alles } }, 'only combinesWith is sent, the rest of the code stays');
  calls.length = 0;
  await s.setDiscountActive('gid://shopify/DiscountCodeNode/55', false);
  assert.equal(calls.length, 1);
  assert.match(calls[0].query, /discountCodeDeactivate/);
});

test('approve makes a code that combines, through the real client; a refused repair is written down', async () => {
  const seen = [];
  let weiger = false;
  const ctx = makeCtx({ env: { ADMIN_KEY } });
  const client = new ShopifyAdmin(SHOP, 't', undefined, async (_u, init) => {
    const { query, variables } = JSON.parse(init.body);
    seen.push(variables);
    if (query.includes('discountCodeBasicUpdate')) return new Response(JSON.stringify({ data: { discountCodeBasicUpdate: { userErrors: weiger ? [{ message: 'nope' }] : [] } } }));
    if (query.includes('discountCodeBasicCreate')) return new Response(JSON.stringify({ data: { discountCodeBasicCreate: { codeDiscountNode: { id: 'gid://shopify/DiscountCodeNode/1' }, userErrors: [] } } }));
    if (query.includes('customers(')) return new Response(JSON.stringify({ data: { customers: { nodes: [{ id: 'gid://shopify/Customer/5', tags: ['veyr-ambassador'] }] } } }));
    return new Response(JSON.stringify({ data: {} }));
  });
  ctx.shopify = async () => client;
  await handleSignup(post(SIGNUP), ctx);
  const cookie = await login(ctx);
  const [amb] = ctx.store.tables.amb_ambassadors;
  await handleAdmin(form({ action: 'approve', id: amb.id }, cookie), ctx);
  assert.equal(ctx.store.tables.amb_ambassadors[0].status, 'actief');
  const code = seen.find((v) => v.basicCodeDiscount);
  assert.deepEqual(code.basicCodeDiscount.combinesWith, { orderDiscounts: true, productDiscounts: true, shippingDiscounts: true });
  weiger = true;
  await handleAdmin(form({ action: 'pause', id: amb.id }, cookie), ctx);
  await handleAdmin(form({ action: 'resume', id: amb.id }, cookie), ctx);
  assert.match(ctx.store.tables.amb_ambassadors[0].code_fout, /combineren met andere kortingen: nope/);
});

test('13 / 30 / 10 to the cent: free chain + automatic 10 % + code count only what was really paid per line', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  const { anna, bram, sarah } = await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  const r = byLevel(ctx, 6100);
  // Net 33.05 + 0 + 16.52 = 49.57. Margin 25.05 + 11.52 = 36.57; the free chain does not lower it.
  assert.equal(r[0].netto_omzet, 49.57);
  assert.deepEqual(r[0].regels.map((x) => [x.netto, x.marge]), [[33.05, 25.05], [0, -6], [16.52, 11.52]]);
  assert.equal(r[0].bedrag, 4.75, '36.57 × 13 % = 4.7541');
  assert.equal(r[1].bedrag, 1.43, '4.75 × 30 % = 1.425, half a cent rounds up');
  assert.equal(r[2].bedrag, 0.48, '4.75 × 10 % = 0.475');
  assert.deepEqual([r[0].ambassador_id, r[1].ambassador_id, r[2].ambassador_id], [sarah.id, bram.id, anna.id]);
  assert.deepEqual([r[0].pct, r[1].pct, r[2].pct], [13, 30, 10]);
  assert.equal(ctx.store.tables.amb_commissions.length, 3);
});

test('two levels, never a third: with five people in a line only the seller and the two above him earn', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  const ids = [];
  for (const n of ['A', 'B', 'C', 'D', 'E']) {
    const row = await seedActive(ctx, { email: `${n}@example.com`, code: n === 'E' ? 'SARAH10' : `LIJN${n}10`, shopify_customer_id: null, sponsor_id: ids.at(-1) ?? null });
    ids.push(row.id);
  }
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  const rows = ctx.store.tables.amb_commissions;
  assert.deepEqual(rows.map((r) => r.ambassador_id), [ids[4], ids[3], ids[2]]);
});

test('refund and cancellation move all three rows, to the cent, and a repeated refund webhook counts once', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  const ring = { id: 77, order_id: 6100, refund_line_items: [{ line_item_id: 63, quantity: 1 }] };
  await handleWebhook(webhook('refunds/create', ring), ctx);
  // Only the pendant is left: 25.05 × 13 % = 3.2565.
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [3.26, 'in_wacht'], 1: [0.98, 'in_wacht'], 2: [0.33, 'in_wacht'] });
  const again = await handleWebhook(webhook('refunds/create', ring), ctx);
  assert.match((await again.json()).result, /was al geteld/);
  assert.deepEqual(byLevel(ctx, 6100)[0].terugbetalingen, { 63: 1 });
  assert.equal(byLevel(ctx, 6100)[0].bedrag, 3.26);
  await handleWebhook(webhook('orders/cancelled', { id: 6100 }), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [0, 'geannuleerd'], 1: [0, 'geannuleerd'], 2: [0, 'geannuleerd'] });
});

test('refund already seen by the order sync is not counted again when its webhook arrives later', async () => {
  const orders = [{ order: STAPEL, financial_status: 'PARTIALLY_REFUNDED', cancelled: false, refunded: { 63: 1 }, refund_ids: [77] }];
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN, orders }) });
  await seedTeam(ctx);
  await syncOrders(ctx, '2026-08-01T00:00:00Z');
  assert.equal(byLevel(ctx, 6100)[0].bedrag, 3.26);
  await handleWebhook(webhook('refunds/create', { id: 77, order_id: 6100, refund_line_items: [{ line_item_id: 63, quantity: 1 }] }), ctx);
  assert.deepEqual(byLevel(ctx, 6100)[0].terugbetalingen, { 63: 1 });
});

test('after payout: two refunds add up once, the open bonus follows, a cancellation settles the whole amount', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  const seller = byLevel(ctx, 6100)[0];
  await ctx.store.update('amb_commissions', `id=eq.${seller.id}`, { status: 'uitbetaald' });
  // The rate in the settings changes after the payout; what was paid stays settled at 13 %.
  await ctx.store.upsert('amb_config', [{ key: 'commissie_pct', value: '5' }], 'key');
  await handleWebhook(webhook('refunds/create', { id: 1, order_id: 6100, refund_line_items: [{ line_item_id: 63, quantity: 1 }] }), ctx);
  let r = byLevel(ctx, 6100);
  assert.deepEqual([r[0].status, r[0].bedrag, r[0].terugbetaald], ['uitbetaald', 4.75, 1.49]);
  assert.equal(r[1].bedrag, 0.98, 'the sponsor, not paid yet, gets 30 % of what is left (3.26)');
  await handleWebhook(webhook('refunds/create', { id: 2, order_id: 6100, refund_line_items: [{ line_item_id: 61, quantity: 1 }] }), ctx);
  r = byLevel(ctx, 6100);
  assert.equal(r[0].terugbetaald, 4.75, 'never more than what was paid');
  assert.deepEqual([r[1].status, r[1].bedrag], ['geannuleerd', 0]);
  await handleWebhook(webhook('orders/paid', { ...STAPEL, id: 6101 }), ctx);
  await ctx.store.update('amb_commissions', 'order_id=eq.6101&niveau=eq.0', { status: 'uitbetaald' });
  await handleWebhook(webhook('orders/cancelled', { id: 6101 }), ctx);
  const c = byLevel(ctx, 6101)[0];
  assert.equal(c.terugbetaald, c.bedrag);
});

test('a sponsor paused before the sale earns nothing; paused after it he keeps that bonus, and so does the seller', async () => {
  const orders = [{ order: STAPEL, financial_status: 'PAID', cancelled: false, refunded: {}, refund_ids: [] }];
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN, orders }) });
  const { bram, sarah } = await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  for (const p of [bram, sarah]) await ctx.store.update('amb_ambassadors', `id=eq.${p.id}`, { status: 'gepauzeerd' });
  await syncOrders(ctx, '2026-08-01T00:00:00Z');
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [4.75, 'in_wacht'], 1: [1.43, 'in_wacht'], 2: [0.48, 'in_wacht'] });
  await ctx.store.update('amb_ambassadors', `id=eq.${sarah.id}`, { status: 'actief' });
  await handleWebhook(webhook('orders/paid', { ...STAPEL, id: 6102 }), ctx);
  const r = byLevel(ctx, 6102);
  assert.equal(r[0].bedrag, 4.75);
  assert.equal(r[1], undefined, 'paused at the sale: no row');
  assert.equal(r[2].bedrag, 0.48, 'the level above him does not move up and does not lose anything');
  await ctx.store.update('amb_ambassadors', `id=eq.${sarah.id}`, { status: 'gepauzeerd' });
  await handleWebhook(webhook('orders/paid', { ...STAPEL, id: 6103 }), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6103)), { 0: [0, 'geannuleerd'] });
});

test('own purchase is recognised by the customer record too, when Shopify leaves the e-mail out', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  await seedTeam(ctx); // Anna = customer 1, Bram = 2, Sarah = 7
  const zonderMail = { ...STAPEL, email: null };
  await handleWebhook(webhook('orders/paid', { ...zonderMail, id: 6110, customer: { id: 7 } }), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6110)), { 0: [0, 'geannuleerd'] }, 'Sarah with her own code: nothing, for nobody');
  assert.equal(byLevel(ctx, 6110)[0].reden, 'eigen aankoop');
  await handleWebhook(webhook('orders/paid', { ...zonderMail, id: 6111, customer: { id: 2 } }), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6111)), { 0: [4.75, 'in_wacht'], 2: [0.48, 'in_wacht'] }, 'Bram buys with the code of his team: no bonus for Bram');
  await handleWebhook(webhook('orders/paid', { ...zonderMail, id: 6112, customer: null }), ctx);
  assert.equal(byLevel(ctx, 6112)[0].status, 'in_wacht', 'a guest without e-mail is an ordinary customer');
  assert.equal(JSON.stringify(ctx.store.tables.amb_commissions).includes('koper@example.com'), false);
});

test('no cost price anywhere (the shop today): three rows on nazien for 0.00, nothing payable; Herbereken fixes all three', async () => {
  const costs = {};
  const ctx = teamCtx({ shopify: fakeShopify({ costs }), env: { ADMIN_KEY } });
  await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', { ...STAPEL, created_at: '2026-08-01T10:00:00Z' }), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [0, 'nazien'], 1: [0, 'nazien'], 2: [0, 'nazien'] });
  assert.match(byLevel(ctx, 6100)[0].reden, /kostprijs ontbreekt/);
  assert.match(byLevel(ctx, 6100)[1].reden, /wacht op de commissie/);
  await ctx.store.rpc('amb_release');
  assert.equal(byLevel(ctx, 6100)[0].status, 'nazien', 'the nightly release leaves it alone, also after 14 days');
  // A cost on two of the three variants is not enough: the free chain needs one as well.
  Object.assign(costs, { 111: 8, 444: 5 });
  const cookie = await login(ctx);
  const herbereken = () => handleAdmin(form({ action: 'recalc', id: byLevel(ctx, 6100)[0].id }, cookie), ctx);
  await herbereken();
  assert.equal(byLevel(ctx, 6100)[0].status, 'nazien');
  costs[222] = 6;
  await herbereken();
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [4.75, 'uitbetaalbaar'], 1: [1.43, 'uitbetaalbaar'], 2: [0.48, 'uitbetaalbaar'] });
});

test('webhook: a failed delivery is processed on the next attempt with the same id; one that is still running is not', async () => {
  const shopify = fakeShopify({ costs: STAPEL_KOSTEN });
  const ctx = teamCtx({ shopify });
  await seedTeam(ctx);
  const goed = shopify.variantUnitCosts;
  shopify.variantUnitCosts = async () => { throw new Error('Shopify HTTP 502'); };
  const eerst = await handleWebhook(webhook('orders/paid', STAPEL, { id: 'wh-x' }), ctx);
  assert.equal(eerst.status, 500);
  assert.equal(ctx.store.tables.amb_commissions?.length ?? 0, 0);
  shopify.variantUnitCosts = goed;
  const opnieuw = await handleWebhook(webhook('orders/paid', STAPEL, { id: 'wh-x' }), ctx);
  assert.equal(opnieuw.status, 200);
  assert.equal(byLevel(ctx, 6100)[0].bedrag, 4.75);
  const [ev] = ctx.store.tables.amb_webhook_events;
  assert.deepEqual([ev.verwerkt, ev.fout], [true, null]);
  assert.equal((await (await handleWebhook(webhook('orders/paid', STAPEL, { id: 'wh-x' }), ctx)).json()).result, 'duplicate');
  await ctx.store.insert('amb_webhook_events', { webhook_id: 'wh-bezig', topic: 'orders/paid', order_id: 6100, verwerkt: false, received_at: '2026-09-22T11:59:50Z' });
  assert.equal((await handleWebhook(webhook('orders/paid', STAPEL, { id: 'wh-bezig' }), ctx)).status, 409);
});

test('webhook: signed with the app secret or the older stored webhook secret, both are accepted', async () => {
  const ctx = makeCtx({ secrets: { shopify_client_secret: 'app-geheim', shopify_webhook_secret: SECRET } });
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER, { secret: 'app-geheim' }), ctx)).status, 200);
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER), ctx)).status, 200);
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER, { secret: 'iets-anders' }), ctx)).status, 401);
});

test('two ambassador codes on one order: the first one entered counts, whatever order the database answers in', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  const { anna, sarah } = await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', { ...STAPEL, discount_codes: [{ code: 'sarah10' }, { code: 'ANNA10' }] }), ctx);
  await handleWebhook(webhook('orders/paid', { ...STAPEL, id: 6120, discount_codes: [{ code: 'ANNA10' }, { code: 'SARAH10' }] }), ctx);
  assert.equal(byLevel(ctx, 6100)[0].ambassador_id, sarah.id);
  assert.equal(byLevel(ctx, 6120)[0].ambassador_id, anna.id);
});

// Adversarial check of 2026-12-27: the promises in the terms that the first version did not keep.

test('a sponsor linked after the sale earns nothing on it: not after Herbereken, a refund or an order sync', async () => {
  const orders = [{ order: STAPEL, financial_status: 'PAID', cancelled: false, refunded: {}, refund_ids: [] }];
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN, orders }), env: { ADMIN_KEY } });
  const { bram, sarah } = await seedTeam(ctx);
  await ctx.store.update('amb_ambassadors', `id=eq.${sarah.id}`, { sponsor_id: null });
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [4.75, 'in_wacht'] });
  const cookie = await login(ctx);
  await handleAdmin(form({ action: 'set_sponsor', id: sarah.id, sponsor_code: 'BRAM10' }, cookie), ctx);
  await handleAdmin(form({ action: 'recalc', id: byLevel(ctx, 6100)[0].id }, cookie), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [4.75, 'in_wacht'] }, 'recalc');
  await handleWebhook(webhook('refunds/create', { id: 77, order_id: 6100, refund_line_items: [{ line_item_id: 63, quantity: 1 }] }), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [3.26, 'in_wacht'] }, 'refund');
  await syncOrders(ctx, '2026-08-01T00:00:00Z');
  assert.equal(ctx.store.tables.amb_commissions.length, 1, 'sync');
});

test('a sponsor paused at the sale and active again later still earns nothing on that order', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }), env: { ADMIN_KEY } });
  const { bram } = await seedTeam(ctx);
  await ctx.store.update('amb_ambassadors', `id=eq.${bram.id}`, { status: 'gepauzeerd' });
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  await ctx.store.update('amb_ambassadors', `id=eq.${bram.id}`, { status: 'actief' });
  const cookie = await login(ctx);
  await handleAdmin(form({ action: 'recalc', id: byLevel(ctx, 6100)[0].id }, cookie), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [4.75, 'in_wacht'], 2: [0.48, 'in_wacht'] });
});

test('a cost typed too high: correcting it and Herbereken restores the seller and both bonuses, also for a sponsor paused since', async () => {
  const costs = { 111: 800, 222: 6, 444: 500 };
  const ctx = teamCtx({ shopify: fakeShopify({ costs }), env: { ADMIN_KEY } });
  const { bram } = await seedTeam(ctx);
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [0, 'geannuleerd'] });
  assert.match(byLevel(ctx, 6100)[0].reden, /geen marge/);
  await ctx.store.update('amb_ambassadors', `id=eq.${bram.id}`, { status: 'gepauzeerd' });
  Object.assign(costs, STAPEL_KOSTEN);
  const cookie = await login(ctx);
  const html = await (await handleAdmin(get(cookie), ctx)).text();
  assert.match(html, /value="recalc"/, 'button');
  await handleAdmin(form({ action: 'recalc', id: byLevel(ctx, 6100)[0].id }, cookie), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [4.75, 'in_wacht'], 1: [1.43, 'in_wacht'], 2: [0.48, 'in_wacht'] });
});

test('a bonus that could not be stored is written by the next attempt of the same webhook', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  await seedTeam(ctx);
  const ins = ctx.store.insert.bind(ctx.store); let boom = true;
  ctx.store.insert = async (t, r) => { if (boom && t === 'amb_commissions' && r.niveau === 1) throw new Error('db weg'); return ins(t, r); };
  assert.equal((await handleWebhook(webhook('orders/paid', STAPEL, { id: 'h' }), ctx)).status, 500);
  boom = false;
  assert.equal((await handleWebhook(webhook('orders/paid', STAPEL, { id: 'h' }), ctx)).status, 200);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [4.75, 'in_wacht'], 1: [1.43, 'in_wacht'], 2: [0.48, 'in_wacht'] });
});

test('signup: the answer never tells who the sponsor is, and a caller cannot set sponsor_id or status himself', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }) });
  const { anna, bram, sarah } = await seedTeam(ctx);
  for (const x of [{ sponsor_code: 'BRAM10' }, { sponsor_code: 'NOBODY1' }, { sponsor_code: 'BRAM10', sponsor_id: anna.id, status: 'actief', code: 'X' }]) {
    const res = await handleSignup(post({ ...SIGNUP, first_name: 'Nora', last_name: 'Nieuw', email: `n${Math.random()}@example.com`, code_word: 'n' + String(Math.random()).slice(2, 8), ...x }), ctx);
    const t = await res.text();
    for (const w of ['Bram', 'Anna', 'bram@', 'BE68', bram.id, anna.id]) assert.equal(t.includes(w), false, t);
  }
  const nieuw = ctx.store.tables.amb_ambassadors.filter((a) => a.voornaam === 'Nora');
  assert.equal(nieuw.length, 2);
  assert.ok(nieuw.every((a) => a.sponsor_id === bram.id && a.status === 'aangevraagd'), 'client cannot set sponsor_id or status');
  assert.equal(ctx.store.tables.amb_ambassadors.find((a) => a.id === sarah.id).sponsor_id, bram.id);
});

test('a refund that empties the order, and an order without a sponsor, offer no Herbereken and no bonus rows', async () => {
  const ctx = teamCtx({ shopify: fakeShopify({ costs: STAPEL_KOSTEN }), env: { ADMIN_KEY } });
  await seedActive(ctx);
  await handleWebhook(webhook('orders/paid', STAPEL), ctx);
  await handleWebhook(webhook('refunds/create', { id: 5, order_id: 6100, refund_line_items: [61, 62, 63].map((n) => ({ line_item_id: n, quantity: 1 })) }), ctx);
  assert.deepEqual(kort(byLevel(ctx, 6100)), { 0: [0, 'geannuleerd'] });
  assert.equal(byLevel(ctx, 6100)[0].reden, 'refund verwerkt');
  const cookie = await login(ctx);
  assert.doesNotMatch(await (await handleAdmin(get(cookie), ctx)).text(), /value="recalc"/);
});

test('ShopifyAdmin: webhooks use uri; the order sync goes on without the e-mail when the plan does not allow it', async () => {
  const seen = [];
  const fetchImpl = async (url, init) => {
    const { query, variables } = JSON.parse(init.body);
    seen.push({ url, query, variables });
    if (query.includes('AmbHooks')) return new Response(JSON.stringify({ data: { webhookSubscriptions: { nodes: [{ id: 'gid://shopify/WebhookSubscription/1', topic: 'ORDERS_PAID', uri: `${FN}/webhook` }] } } }));
    if (query.includes('AmbHook(')) return new Response(JSON.stringify({ data: { webhookSubscriptionCreate: { webhookSubscription: { id: 'gid://shopify/WebhookSubscription/2' }, userErrors: [] } } }));
    if (query.includes('emailAddress')) return new Response(JSON.stringify({ data: null, errors: [{ message: 'This app is not approved to use the email field. See https://shopify.dev/docs/apps/launch/protected-customer-data for more details.', extensions: { code: 'ACCESS_DENIED' } }] }));
    return new Response(JSON.stringify({ data: { orders: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [{
      id: 'gid://shopify/Order/9', name: '#9', createdAt: '2026-12-20T10:00:00Z', cancelledAt: null, displayFinancialStatus: 'PAID', taxesIncluded: true, discountCodes: ['SARAH10'],
      customer: { id: 'gid://shopify/Customer/7' }, lineItems: { nodes: [] }, refunds: [{ id: 'gid://shopify/Refund/77', refundLineItems: { nodes: [] } }],
    }] } } }));
  };
  const s = new ShopifyAdmin(SHOP, 't', undefined, fetchImpl);
  assert.deepEqual(await s.listWebhooks(), [{ id: 'gid://shopify/WebhookSubscription/1', topic: 'ORDERS_PAID', callbackUrl: `${FN}/webhook` }]);
  await s.createWebhook('ORDERS_PAID', `${FN}/webhook`);
  assert.deepEqual(seen.at(-1).variables, { topic: 'ORDERS_PAID', sub: { uri: `${FN}/webhook`, format: 'JSON' } });
  assert.match(seen[0].url, /\/admin\/api\/2026-10\/graphql\.json$/);
  const [o] = await s.ordersSince('2026-12-01T00:00:00Z');
  assert.deepEqual([o.order.email, o.order.customer, o.refund_ids], [null, { id: 7, email: null }, [77]]);
  const kapot = new ShopifyAdmin(SHOP, 't', undefined, async () => new Response('oops', { status: 502 }));
  await assert.rejects(kapot.ordersSince('2026-12-01T00:00:00Z'), /HTTP 502/);
});
