// Shopify webhook receiver. Deploy with verify_jwt = false: Shopify sends no JWT;
// every request is authenticated by its HMAC signature inside the handler.
import { buildContext } from '../_shared/context.ts';
import { handleWebhook } from '../_shared/webhook.ts';

const ctx = buildContext(Deno.env.toObject());

Deno.serve((req: Request) => handleWebhook(req, ctx));
