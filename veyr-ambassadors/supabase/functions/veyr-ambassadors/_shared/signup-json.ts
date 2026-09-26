// The JSON sign-up door for the storefront theme section, plus the follow-up the main
// function does after a row is stored: notify Serhat, auto-approve when configured and
// confirm to the applicant. Split from signup.ts so the public function never pulls in
// the Shopify client or the mailer.

import { corsHeaders, json } from './core.ts';
import { getConfigValue, loadConfig } from './config.ts';
import { texts } from './mail.ts';
import { activateAmbassador } from './program.ts';
import { processSignup, readFields, type SignupHooks } from './signup.ts';
import type { Ctx } from './context.ts';

/**
 * The hook the main function uses: notify Serhat, auto-approve when configured, and
 * confirm to the applicant. Lives here so both doors of the main function share it.
 */
export function mainHooks(ctx: Ctx): SignupHooks {
  return {
    afterCreate: async (row, portal) => {
      const cfg = await loadConfig(ctx.store);
      const mailer = await ctx.mailer();
      const notifyEmail = await getConfigValue(ctx.store, 'notify_email');
      if (mailer && notifyEmail) {
        const m = texts.notifyOwner(String(row.voornaam), String(row.achternaam), String(row.email), String(row.instagram ?? ''), String(row.code), `${ctx.functionUrl}/admin`);
        mailer.send(notifyEmail, m.subject, m.text).catch((e) => console.error('notify failed', e));
      }
      if (cfg.auto_goedkeuren) {
        const res = await activateAmbassador(row, cfg, ctx);
        // Shopify refused or is not configured: the application is kept and Serhat sees the error in the admin.
        if (res.ok) return 'actief';
      }
      if (mailer) {
        const m = texts.applied(String(row.voornaam), portal);
        mailer.send(String(row.email), m.subject, m.text).catch((e) => console.error('mail applied failed', e));
      }
      return 'aangevraagd';
    },
  };
}

/** JSON endpoint for the theme section. Response shapes are unchanged from v1. */
export async function handleSignup(req: Request, ctx: Ctx): Promise<Response> {
  const cors = corsHeaders(req.headers.get('origin'), ctx.env.EXTRA_ORIGINS);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405, cors);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
    if (!body || typeof body !== 'object') throw new Error('not an object');
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400, cors);
  }

  const res = await processSignup(readFields(body), req, ctx, mainHooks(ctx));
  if (res.ok) {
    if (res.status === 'honeypot') return json({ ok: true, status: 'aangevraagd' }, 200, cors);
    return json({ ok: true, status: res.status, code: res.code, dashboard: res.portal }, 200, cors);
  }
  if (res.kind === 'errors') return json({ ok: false, errors: res.errors }, 400, cors);
  if (res.kind === 'rate_limited') return json({ ok: false, error: 'rate_limited', message: res.message }, 429, cors);
  if (res.kind === 'code_taken') return json({ ok: false, errors: { code_word: res.message } }, 409, cors);
  return json({ ok: false, error: 'email_exists', message: res.message }, 409, cors);
}
