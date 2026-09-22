// Public sign-up endpoint for the storefront form. Deploy with verify_jwt = false:
// the browser calls it without a Supabase key; abuse is limited by CORS, a honeypot
// and a per-IP rate limit inside the handler.
import { buildContext } from '../_shared/context.ts';
import { handleSignup } from '../_shared/signup.ts';

const ctx = buildContext(Deno.env.toObject());

Deno.serve((req: Request) => handleSignup(req, ctx));
