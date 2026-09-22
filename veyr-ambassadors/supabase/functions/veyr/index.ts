// VEYR Ambassadors — the public face, kept deliberately small and separate from the
// main function so it can be deployed and reasoned about on its own:
//   GET|POST /join   — apply as an ambassador
//   GET /me?k=<token> — that ambassador's own dashboard
//   GET /health      — keepalive
// It talks to Postgres and nothing else: no Shopify client, no mailer, no admin code.
// Deploy with verify_jwt = false; these pages are meant for the open web.
import { RestStore } from './_shared/db.ts';
import { readEnv } from './_shared/env.ts';
import { handleJoin, handleMe } from './_shared/join.ts';

const env = readEnv(Deno.env.toObject());
const store = new RestStore(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const ctx = { env, store, now: () => new Date(), functionUrl: env.PUBLIC_URL };

export function subPath(url: URL): string {
  return url.pathname.replace(/^\/functions\/v1/, '').replace(/^\/veyr(?!-)/, '').replace(/\/+$/, '') || '/';
}

Deno.serve(async (req: Request) => {
  const sub = subPath(new URL(req.url));
  try {
    if (sub === '/' || sub === '/join') return await handleJoin(req, ctx);
    if (sub === '/me') return await handleMe(req, ctx);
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
