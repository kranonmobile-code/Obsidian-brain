// VEYR Ambassadors — the small public function. It serves no HTML: Supabase rewrites
// text/html to text/plain with nosniff on *.supabase.co, so a browser would show the
// source instead of the page. Every page lives on veyrjewelry.com as a Shopify page;
// this function only hands it data.
//   GET /me.json?k=<token> — one ambassador's own numbers, as JSON (CORS)
//   GET /me?k=<token>      — 302 to the storefront dashboard, so older links keep working
//   GET /join              — 302 to the storefront apply page
//   GET /health            — keepalive
// Deploy with verify_jwt = false; the token in the link is the credential.
import { RestStore } from './_shared/db.ts';
import { readEnv } from './_shared/env.ts';
import { loadConfig, portalUrl, teamCounts } from './_shared/config.ts';
import { buildPortalStats } from './_shared/stats.ts';

const env = readEnv(Deno.env.toObject());
const store = new RestStore(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const ctx = { env, store, now: () => new Date(), functionUrl: env.PUBLIC_URL };

const enc = encodeURIComponent;

function cors(origin: string | null): Record<string, string> {
  const allowed = [env.SITE_URL, 'https://www.veyrjewelry.com', `https://${env.SHOPIFY_SHOP}`, ...env.EXTRA_ORIGINS];
  const ok = origin && allowed.includes(origin);
  return {
    'access-control-allow-origin': ok ? origin : allowed[0],
    'access-control-allow-methods': 'GET, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    vary: 'Origin',
  };
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors(origin) },
  });
}

export function subPath(url: URL): string {
  return url.pathname.replace(/^\/functions\/v1/, '').replace(/^\/veyr(?!-)/, '').replace(/\/+$/, '') || '/';
}

/** The ambassador's own numbers. The token in `k` is the credential; nothing here is
 *  secret beyond that ambassador's own figures: no IBAN, no customer emails. */
async function meJson(req: Request): Promise<Response> {
  const origin = req.headers.get('origin');
  const token = new URL(req.url).searchParams.get('k') ?? '';
  if (!/^[a-f0-9]{24,64}$/.test(token)) return json({ ok: false, error: 'unknown_link' }, 404, origin);

  const rows = await store.select('amb_ambassadors', `portal_token=eq.${enc(token)}&select=*`);
  const amb = rows[0];
  if (!amb) return json({ ok: false, error: 'unknown_link' }, 404, origin);

  const cfg = await loadConfig(store);
  const id = String(amb.id);
  const commissions = await store.select('amb_commissions', `ambassador_id=eq.${enc(id)}&select=*`);
  const payouts = await store.select('amb_payouts', `ambassador_id=eq.${enc(id)}&select=*`);
  const team = await teamCounts(store, id);
  const stats = buildPortalStats(amb, commissions, payouts, cfg, env.SITE_URL, ctx.now(), team);
  return json({ ok: true, first_name: String(amb.voornaam ?? ''), ...stats }, 200, origin);
}

function seeOther(url: string): Response {
  return new Response(null, { status: 302, headers: { location: url, 'cache-control': 'no-store' } });
}

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  const sub = subPath(url);
  try {
    if (sub === '/me.json') {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req.headers.get('origin')) });
      if (req.method !== 'GET') return json({ ok: false, error: 'method_not_allowed' }, 405, req.headers.get('origin'));
      return await meJson(req);
    }
    if (sub === '/me') {
      const k = url.searchParams.get('k') ?? '';
      return seeOther(k ? portalUrl(ctx, k) : env.JOIN_URL);
    }
    if (sub === '/' || sub === '/join') return seeOther(env.JOIN_URL);
    if (sub === '/health') {
      await store.select('amb_config', 'select=key&limit=1');
      return new Response('ok', { headers: { 'cache-control': 'no-store', 'content-type': 'text/plain' } });
    }
    return new Response('not found', { status: 404 });
  } catch (e) {
    console.error('unhandled', sub, e);
    return new Response('internal error', { status: 500 });
  }
});
