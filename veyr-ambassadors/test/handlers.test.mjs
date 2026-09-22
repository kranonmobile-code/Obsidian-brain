import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { MemoryStore, RestStore } from '../supabase/functions/_shared/db.ts';
import { readEnv } from '../supabase/functions/_shared/context.ts';
import { handleSignup } from '../supabase/functions/_shared/signup.ts';
import { handleWebhook } from '../supabase/functions/_shared/webhook.ts';
import { handleAdmin } from '../supabase/functions/_shared/admin.ts';
import { ORDER } from './fixtures.mjs';

const SECRET = 'webhook-secret';
const ADMIN_KEY = 'super-geheime-sleutel';

function fakeShopify(opts = {}) {
  const calls = { created: [], toggled: [] };
  return {
    calls,
    async createDiscountCode(input) {
      calls.created.push(input);
      if (opts.taken?.includes(input.code)) {
        const e = new Error('Discount code is already taken');
        e.kind = 'code_taken';
        throw e;
      }
      return { id: `gid://shopify/DiscountCodeNode/${calls.created.length}` };
    },
    async setDiscountActive(id, active) {
      calls.toggled.push([id, active]);
    },
    async variantUnitCosts(ids) {
      return new Map(ids.map((id) => [id, opts.costs?.[id] ?? null]));
    },
  };
}

function fakeMailer() {
  const sent = [];
  return { sent, async send(to, subject, text) { sent.push({ to, subject, text }); } };
}

function makeCtx({ config = {}, shopify = null, mailer = null, env = {} } = {}) {
  const store = new MemoryStore({ amb_config: Object.entries(config).map(([key, value]) => ({ key, value })) });
  store.rpcs.amb_release = (_, s) => {
    const now = Date.now();
    let n = 0;
    for (const c of s.tables.amb_commissions ?? []) {
      if (c.status === 'in_wacht' && c.vrijgave_op && new Date(c.vrijgave_op).getTime() <= now && Number(c.bedrag) > 0) {
        c.status = 'uitbetaalbaar';
        n++;
      }
    }
    return n;
  };
  return {
    env: readEnv({ SUPABASE_URL: 'http://x', SUPABASE_SERVICE_ROLE_KEY: 'k', SHOPIFY_WEBHOOK_SECRET: SECRET, ADMIN_KEY, ...env }),
    store,
    shopify,
    mailer,
    now: () => new Date('2026-09-21T12:00:00Z'),
  };
}

const SIGNUP = {
  first_name: 'Sarah',
  last_name: 'Peeters',
  email: 'Sarah@Example.com',
  handle: '@sarah.p',
  code_word: 'sarah',
  iban: 'BE68 5390 0754 7034',
  consent: true,
};

function post(body, headers = {}) {
  return new Request('https://x/ambassador-signup', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://veyrjewelry.com', 'x-forwarded-for': '203.0.113.5', ...headers },
    body: JSON.stringify(body),
  });
}

test('signup: manual approval stores an application and answers aangevraagd', async () => {
  const mailer = fakeMailer();
  const ctx = makeCtx({ mailer, env: { NOTIFY_EMAIL: 'serhat@example.com' } });
  const res = await handleSignup(post(SIGNUP), ctx);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, { ok: true, status: 'aangevraagd' });
  const [row] = ctx.store.tables.amb_ambassadors;
  assert.equal(row.email, 'sarah@example.com');
  assert.equal(row.code, 'SARAH10');
  assert.equal(row.instagram, 'sarah.p');
  assert.equal(row.iban, 'BE68539007547034');
  assert.equal(row.status, 'aangevraagd');
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://veyrjewelry.com');
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(mailer.sent.length, 2, 'owner notification + applicant confirmation');
  assert.equal(mailer.sent[0].to, 'serhat@example.com');
  assert.equal(mailer.sent[1].to, 'sarah@example.com');
});

test('signup: auto approval creates the Shopify code and returns it', async () => {
  const shopify = fakeShopify();
  const mailer = fakeMailer();
  const ctx = makeCtx({ config: { auto_goedkeuren: 'true' }, shopify, mailer });
  const res = await handleSignup(post(SIGNUP), ctx);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, status: 'actief', code: 'SARAH10' });
  const [row] = ctx.store.tables.amb_ambassadors;
  assert.equal(row.status, 'actief');
  assert.equal(row.code_status, 'aangemaakt');
  assert.match(row.shopify_discount_id, /DiscountCodeNode/);
  assert.equal(shopify.calls.created[0].pct, 0.1);
  assert.equal(shopify.calls.created[0].oncePerCustomer, false);
  assert.equal(mailer.sent.some((m) => m.subject.includes('SARAH10')), true);
});

test('signup: auto approval without a Shopify token keeps the application and records the error', async () => {
  const ctx = makeCtx({ config: { auto_goedkeuren: 'true' } });
  const res = await handleSignup(post(SIGNUP), ctx);
  assert.deepEqual(await res.json(), { ok: true, status: 'aangevraagd' });
  const [row] = ctx.store.tables.amb_ambassadors;
  assert.equal(row.status, 'aangevraagd');
  assert.equal(row.code_status, 'fout');
  assert.match(row.code_fout, /SHOPIFY_ADMIN_TOKEN/);
});

test('signup: validation errors are reported per field', async () => {
  const ctx = makeCtx();
  const res = await handleSignup(post({ ...SIGNUP, first_name: 'S', iban: 'BE68 5390 0754 7035', consent: false, email: 'nope' }), ctx);
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.deepEqual(Object.keys(body.errors).sort(), ['consent', 'email', 'first_name', 'iban']);
  assert.equal(ctx.store.tables.amb_ambassadors, undefined);
});

test('signup: a non-Belgian IBAN is refused with the default country list', async () => {
  const ctx = makeCtx();
  const res = await handleSignup(post({ ...SIGNUP, iban: 'NL02ABNA0123456789' }), ctx);
  assert.equal(res.status, 400);
  assert.match((await res.json()).errors.iban, /BE/);
});

test('signup: honeypot swallows bots silently', async () => {
  const ctx = makeCtx();
  const res = await handleSignup(post({ ...SIGNUP, website: 'http://spam' }), ctx);
  assert.equal(res.status, 200);
  assert.equal(ctx.store.tables.amb_ambassadors, undefined);
});

test('signup: duplicate email and duplicate code are refused', async () => {
  const ctx = makeCtx();
  await handleSignup(post(SIGNUP), ctx);
  const dup = await handleSignup(post({ ...SIGNUP, code_word: 'other' }), ctx);
  assert.equal(dup.status, 409);
  assert.equal((await dup.json()).error, 'email_exists');
  const clash = await handleSignup(post({ ...SIGNUP, email: 'else@example.com' }), ctx);
  assert.equal(clash.status, 409);
  assert.match((await clash.json()).errors.code_word, /SARAH10/);
});

test('signup: rate limit after five attempts from one address', async () => {
  const ctx = makeCtx();
  for (let i = 0; i < 5; i++) {
    const r = await handleSignup(post({ ...SIGNUP, email: `p${i}@example.com`, code_word: `word${i}` }), ctx);
    assert.equal(r.status, 200, `attempt ${i}`);
  }
  const r = await handleSignup(post({ ...SIGNUP, email: 'p9@example.com', code_word: 'word9' }), ctx);
  assert.equal(r.status, 429);
  const other = await handleSignup(post({ ...SIGNUP, email: 'p8@example.com', code_word: 'word8' }, { 'x-forwarded-for': '198.51.100.9' }), ctx);
  assert.equal(other.status, 200);
});

test('signup: CORS preflight and wrong method', async () => {
  const ctx = makeCtx();
  const pre = await handleSignup(new Request('https://x/f', { method: 'OPTIONS', headers: { origin: 'https://www.veyrjewelry.com' } }), ctx);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), 'https://www.veyrjewelry.com');
  const get = await handleSignup(new Request('https://x/f', { method: 'GET' }), ctx);
  assert.equal(get.status, 405);
});

// ---------------------------------------------------------------------------

function webhook(topic, payload, { secret = SECRET, id = `wh-${Math.random()}` } = {}) {
  const body = JSON.stringify(payload);
  const hmac = createHmac('sha256', secret).update(body).digest('base64');
  return new Request('https://x/shopify-webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-shopify-topic': topic, 'x-shopify-hmac-sha256': hmac, 'x-shopify-webhook-id': id },
    body,
  });
}

async function seedActive(ctx, extra = {}) {
  return ctx.store.insert('amb_ambassadors', {
    voornaam: 'Sarah', achternaam: 'Peeters', email: 'sarah@example.com', code_word: 'SARAH', code: 'SARAH10',
    iban: 'BE68539007547034', status: 'actief', code_status: 'aangemaakt', shopify_discount_id: 'gid://x/1', ...extra,
  });
}

test('webhook: missing secret → 500, bad signature → 401', async () => {
  const noSecret = makeCtx({ env: { SHOPIFY_WEBHOOK_SECRET: '' } });
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER), noSecret)).status, 500);
  const ctx = makeCtx();
  assert.equal((await handleWebhook(webhook('orders/paid', ORDER, { secret: 'wrong' }), ctx)).status, 401);
  assert.equal(ctx.store.tables.amb_webhook_events, undefined);
});

test('webhook: orders/paid creates a commission (costs from Shopify, waiting period respected)', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ shopify });
  await seedActive(ctx);
  const res = await handleWebhook(webhook('orders/paid', ORDER, { id: 'wh-1' }), ctx);
  assert.equal(res.status, 200);
  const [c] = ctx.store.tables.amb_commissions;
  assert.equal(c.order_id, 5001);
  assert.equal(c.code, 'SARAH10');
  assert.equal(c.status, 'in_wacht');
  assert.equal(c.bedrag, 3);
  assert.equal(c.vrijgave_op, '2026-10-04T10:00:00.000Z');
  assert.equal(c.eigen_aankoop, false);
  assert.equal(ctx.store.tables.amb_variant_costs.length, 2, 'costs cached');
  const dup = await handleWebhook(webhook('orders/paid', ORDER, { id: 'wh-1' }), ctx);
  assert.equal((await dup.json()).result, 'duplicate');
  assert.equal(ctx.store.tables.amb_commissions.length, 1);
});

test('webhook: missing cost → nazien; self purchase → geannuleerd; unknown code → ignored', async () => {
  const ctx = makeCtx();
  await seedActive(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  assert.equal(ctx.store.tables.amb_commissions[0].status, 'nazien');
  assert.equal(ctx.store.tables.amb_commissions[0].kost_ontbreekt, true);

  const self = await handleWebhook(webhook('orders/paid', { ...ORDER, id: 5002, email: 'SARAH@example.com' }), ctx);
  assert.match((await self.json()).result, /geannuleerd/);
  const own = ctx.store.tables.amb_commissions.find((c) => c.order_id === 5002);
  assert.equal(own.eigen_aankoop, true);
  assert.equal(own.bedrag, 0);

  const none = await handleWebhook(webhook('orders/paid', { ...ORDER, id: 5003, discount_codes: [{ code: 'WELCOME' }] }), ctx);
  assert.equal((await none.json()).result, 'geen ambassadorcode');
  assert.equal(ctx.store.tables.amb_commissions.length, 2);
});

test('webhook: refunds reduce the amount, cancellation zeroes it, a paid commission is only annotated', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ shopify });
  await seedActive(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  const r1 = await handleWebhook(webhook('refunds/create', { id: 9, order_id: 5001, refund_line_items: [{ line_item_id: 1, quantity: 1 }] }), ctx);
  assert.match((await r1.json()).result, /refund verwerkt/);
  let [c] = ctx.store.tables.amb_commissions;
  assert.ok(c.bedrag > 1.9 && c.bedrag < 2.0, `half refund → ${c.bedrag}`);
  assert.deepEqual(c.terugbetalingen, { 1: 1 });

  const r2 = await handleWebhook(webhook('refunds/create', { id: 10, order_id: 5001, refund_line_items: [] }), ctx);
  assert.match((await r2.json()).result, /ongewijzigd/);

  await handleWebhook(webhook('orders/cancelled', { id: 5001 }), ctx);
  [c] = ctx.store.tables.amb_commissions;
  assert.equal(c.status, 'geannuleerd');
  assert.equal(c.bedrag, 0);

  // paid commission: refund after payout only annotates
  await ctx.store.update('amb_commissions', 'order_id=eq.5001', { status: 'uitbetaald', bedrag: 3, terugbetalingen: {} });
  await handleWebhook(webhook('refunds/create', { id: 11, order_id: 5001, refund_line_items: [{ line_item_id: 2, quantity: 1 }] }), ctx);
  [c] = ctx.store.tables.amb_commissions;
  assert.equal(c.status, 'uitbetaald');
  assert.equal(c.bedrag, 3);
  assert.ok(c.terugbetaald > 0.8 && c.terugbetaald < 0.9, `annotated ${c.terugbetaald}`);
  assert.match(c.reden, /na uitbetaling/);
});

// ---------------------------------------------------------------------------

function form(fields, cookie = '') {
  const body = new URLSearchParams(fields).toString();
  return new Request('https://x/functions/v1/ambassador-admin', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...(cookie ? { cookie } : {}) },
    body,
  });
}

async function login(ctx) {
  const res = await handleAdmin(form({ action: 'login', key: ADMIN_KEY }), ctx);
  assert.equal(res.status, 303);
  const sc = res.headers.get('set-cookie');
  assert.match(sc, /HttpOnly; Secure; SameSite=Strict/);
  return sc.split(';')[0];
}

test('admin: login required, wrong key refused, ping open, missing ADMIN_KEY explained', async () => {
  const ctx = makeCtx();
  const anon = await handleAdmin(new Request('https://x/functions/v1/ambassador-admin'), ctx);
  assert.equal(anon.status, 401);
  assert.match(await anon.text(), /Beheersleutel/);
  const bad = await handleAdmin(form({ action: 'login', key: 'nope' }), ctx);
  assert.equal(bad.status, 401);
  const forged = await handleAdmin(form({ action: 'config', commissie_pct: '99' }, 'amb_admin=deadbeef'), ctx);
  assert.equal(forged.status, 401);
  const ping = await handleAdmin(new Request('https://x/functions/v1/ambassador-admin?ping=1'), ctx);
  assert.equal(await ping.text(), 'ok');
  const noKey = await handleAdmin(new Request('https://x/f'), makeCtx({ env: { ADMIN_KEY: '' } }));
  assert.equal(noKey.status, 503);
});

test('admin: approve → Shopify code, mark paid → payout, CSV export, config save', async () => {
  const shopify = fakeShopify({ costs: { 111: 8, 222: 6 } });
  const ctx = makeCtx({ shopify });
  await handleSignup(post(SIGNUP), ctx);
  const cookie = await login(ctx);

  const dash = await handleAdmin(new Request('https://x/functions/v1/ambassador-admin', { headers: { cookie } }), ctx);
  assert.equal(dash.status, 200);
  const htmlBefore = await dash.text();
  assert.match(htmlBefore, /Sarah Peeters/);
  assert.match(htmlBefore, /Goedkeuren \+ code maken/);
  assert.doesNotMatch(htmlBefore, /BE68539007547034/, 'full IBAN never shown in the overview');

  const [amb] = ctx.store.tables.amb_ambassadors;
  const ok = await handleAdmin(form({ action: 'approve', id: amb.id }, cookie), ctx);
  assert.equal(ok.status, 303);
  assert.match(decodeURIComponent(ok.headers.get('location')), /SARAH10 aangemaakt/);
  assert.equal(ctx.store.tables.amb_ambassadors[0].status, 'actief');

  // an order that is already past the waiting period becomes payable
  await handleWebhook(webhook('orders/paid', { ...ORDER, created_at: '2026-08-01T10:00:00Z' }), ctx);
  await handleWebhook(webhook('orders/paid', { ...ORDER, id: 5005, name: '#1005', created_at: '2026-08-02T10:00:00Z' }), ctx);
  ctx.now = () => new Date('2026-09-21T12:00:00Z');
  const dash2 = await handleAdmin(new Request('https://x/functions/v1/ambassador-admin', { headers: { cookie } }), ctx);
  const html2 = await dash2.text();
  assert.ok(ctx.store.tables.amb_commissions.every((c) => c.status === 'uitbetaalbaar'), 'released');
  assert.doesNotMatch(html2, /Markeer/, 'below the €10 minimum: no payout button');

  await handleAdmin(form({ action: 'config', min_uitbetaling_eur: '5', commissie_basis: 'netto_omzet' }, cookie), ctx);
  const csv = await handleAdmin(new Request('https://x/functions/v1/ambassador-admin?export=uitbetaling', { headers: { cookie } }), ctx);
  assert.equal(csv.headers.get('content-type'), 'text/csv; charset=utf-8');
  const text = await csv.text();
  assert.match(text, /BE68 5390 0754 7034/);
  assert.match(text, /6,00/);

  const paid = await handleAdmin(form({ action: 'mark_paid', id: amb.id }, cookie), ctx);
  assert.match(decodeURIComponent(paid.headers.get('location')), /6,00 gemarkeerd/);
  assert.equal(ctx.store.tables.amb_payouts.length, 1);
  assert.equal(ctx.store.tables.amb_payouts[0].bedrag, 6);
  assert.ok(ctx.store.tables.amb_commissions.every((c) => c.status === 'uitbetaald' && c.payout_id));

  const pause = await handleAdmin(form({ action: 'pause', id: amb.id }, cookie), ctx);
  assert.equal(pause.status, 303);
  assert.deepEqual(shopify.calls.toggled, [['gid://shopify/DiscountCodeNode/1', false]]);
  assert.equal(ctx.store.tables.amb_ambassadors[0].status, 'gepauzeerd');

  const logout = await handleAdmin(form({ action: 'logout' }, cookie), ctx);
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
});

test('admin: a taken code can be replaced with a new word', async () => {
  const shopify = fakeShopify({ taken: ['SARAH10'] });
  const ctx = makeCtx({ shopify });
  await handleSignup(post(SIGNUP), ctx);
  const cookie = await login(ctx);
  const [amb] = ctx.store.tables.amb_ambassadors;
  await handleAdmin(form({ action: 'approve', id: amb.id }, cookie), ctx);
  assert.equal(ctx.store.tables.amb_ambassadors[0].code_status, 'conflict');
  const retry = await handleAdmin(form({ action: 'approve', id: amb.id, code_word: 'sarahp' }, cookie), ctx);
  assert.match(decodeURIComponent(retry.headers.get('location')), /SARAHP10 aangemaakt/);
  assert.equal(ctx.store.tables.amb_ambassadors[0].status, 'actief');
});

test('admin: recalculation picks up a cost that was filled in later', async () => {
  const shopify = fakeShopify({ costs: { 111: 8 } });
  const ctx = makeCtx({ shopify });
  await seedActive(ctx);
  await handleWebhook(webhook('orders/paid', ORDER), ctx);
  assert.equal(ctx.store.tables.amb_commissions[0].status, 'nazien');
  shopify.variantUnitCosts = async (ids) => new Map(ids.map((id) => [id, { 111: 8, 222: 6 }[id] ?? null]));
  const cookie = await login(ctx);
  const res = await handleAdmin(form({ action: 'recalc', id: ctx.store.tables.amb_commissions[0].id }, cookie), ctx);
  assert.match(decodeURIComponent(res.headers.get('location')), /3,00 \(in_wacht\)/);
  assert.equal(ctx.store.tables.amb_commissions[0].status, 'in_wacht');
});

test('RestStore builds PostgREST requests with service-role headers', async () => {
  const seen = [];
  const fetchImpl = async (url, init) => {
    seen.push({ url, init });
    return new Response(JSON.stringify([{ id: 1 }]), { status: 200 });
  };
  const store = new RestStore('https://proj.supabase.co/', 'service-key', fetchImpl);
  await store.select('amb_ambassadors', 'email=eq.a%40b.be&select=id');
  await store.insert('amb_signup_attempts', { ip_hash: 'x' });
  await store.upsert('amb_config', [{ key: 'k', value: 'v' }], 'key');
  assert.equal(seen[0].url, 'https://proj.supabase.co/rest/v1/amb_ambassadors?email=eq.a%40b.be&select=id');
  assert.equal(seen[0].init.headers.Authorization, 'Bearer service-key');
  assert.equal(seen[1].init.headers.Prefer, 'return=representation');
  assert.match(seen[2].init.headers.Prefer, /merge-duplicates/);
  assert.equal(seen[2].url, 'https://proj.supabase.co/rest/v1/amb_config?on_conflict=key');
  const failing = new RestStore('https://p.supabase.co', 'k', async () => new Response('{"code":"23505","message":"dup"}', { status: 409 }));
  await assert.rejects(() => failing.insert('amb_ambassadors', {}), (e) => e.code === '23505' && e.status === 409);
});
