// Serhat's dashboard. Deploy with verify_jwt = false: access is guarded by ADMIN_KEY
// (login form → HttpOnly cookie) inside the handler.
import { buildContext } from '../_shared/context.ts';
import { handleAdmin } from '../_shared/admin.ts';

const ctx = buildContext(Deno.env.toObject());

Deno.serve((req: Request) => handleAdmin(req, ctx));
