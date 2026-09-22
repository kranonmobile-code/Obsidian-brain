// One edge function, three doors:
//   POST /signup   — the storefront form
//   POST /webhook  — Shopify webhooks (HMAC)
//   GET|POST /admin — Serhat's dashboard (login key)
//   GET /health    — keepalive / uptime probe

import { handleSignup } from './signup.ts';
import { handleWebhook } from './webhook.ts';
import { handleAdmin } from './admin.ts';
import type { Ctx } from './context.ts';

export function subPath(url: URL): string {
  return url.pathname.replace(/^\/functions\/v1/, '').replace(/^\/veyr-ambassadors/, '').replace(/\/+$/, '') || '/';
}

export async function route(req: Request, ctx: Ctx): Promise<Response> {
  const url = new URL(req.url);
  const sub = subPath(url);
  try {
    if (sub === '/signup') return await handleSignup(req, ctx);
    if (sub === '/webhook') return await handleWebhook(req, ctx);
    if (sub === '/admin' || sub.startsWith('/admin/')) return await handleAdmin(req, ctx);
    if (sub === '/health' || sub === '/') {
      await ctx.store.select('amb_config', 'select=key&limit=1');
      return new Response('ok', { headers: { 'cache-control': 'no-store', 'content-type': 'text/plain' } });
    }
    return new Response('not found', { status: 404 });
  } catch (e) {
    console.error('unhandled', sub, e);
    return new Response('internal error', { status: 500 });
  }
}
