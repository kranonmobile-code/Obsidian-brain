// VEYR Ambassadors — one edge function, see _shared/router.ts for the routes.
// Deploy with verify_jwt = false: the storefront, Shopify and the browser send no
// Supabase JWT; every route authenticates itself (CORS + honeypot + rate limit,
// HMAC, login key).
import { buildContext } from './_shared/context.ts';
import { route } from './_shared/router.ts';

const ctx = buildContext(Deno.env.toObject());

Deno.serve((req: Request) => route(req, ctx));
