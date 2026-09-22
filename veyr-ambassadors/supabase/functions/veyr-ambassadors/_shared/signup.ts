// Public sign-up endpoint used by the storefront form (POST …/veyr-ambassadors/signup).

import {
  buildCode, clientIp, corsHeaders, ibanCountry, isValidCodeWord, isValidEmail, isValidIban, json,
  normalizeEmail, normalizeIban, sanitizeCodeWord, sha256Hex,
} from './core.ts';
import { enc } from './db.ts';
import { texts } from './mail.ts';
import { activateAmbassador, getConfigValue, loadConfig } from './program.ts';
import type { Ctx } from './context.ts';

const RATE_LIMIT_PER_HOUR = 5;

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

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

  // Honeypot: real people never fill the hidden "website" field.
  if (str(body.website, 200)) return json({ ok: true, status: 'aangevraagd' }, 200, cors);

  const cfg = await loadConfig(ctx.store);
  const errors: Record<string, string> = {};

  const voornaam = str(body.first_name, 60);
  if (voornaam.length < 2) errors.first_name = 'Please enter your first name.';
  const achternaam = str(body.last_name, 80);
  if (achternaam.length < 2) errors.last_name = 'Please enter your last name.';
  const email = normalizeEmail(str(body.email, 254));
  if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
  const instagram = str(body.handle, 60).replace(/^@+/, '');
  const codeWord = sanitizeCodeWord(str(body.code_word, 24) || voornaam);
  if (!isValidCodeWord(codeWord)) errors.code_word = 'Use 3 to 12 letters or digits.';
  const iban = normalizeIban(str(body.iban, 40));
  if (!isValidIban(iban)) errors.iban = 'That IBAN does not check out. Please copy it from your banking app.';
  else if (!cfg.iban_landen.includes(ibanCountry(iban))) errors.iban = `Right now we can only pay out to a ${cfg.iban_landen.join(' / ')} bank account.`;
  const consent = body.consent === true || body.consent === 'true' || body.consent === 'on' || body.consent === 1;
  if (!consent) errors.consent = 'Please confirm you are 18 or older and agree to the program terms.';
  if (Object.keys(errors).length) return json({ ok: false, errors }, 400, cors);

  // Rate limit per IP: five attempts an hour.
  const ipHash = await sha256Hex('ip:' + clientIp(req));
  const since = new Date(ctx.now().getTime() - 3600_000).toISOString();
  const attempts = await ctx.store.select('amb_signup_attempts', `ip_hash=eq.${ipHash}&created_at=gte.${enc(since)}&select=id`);
  if (attempts.length >= RATE_LIMIT_PER_HOUR) {
    return json({ ok: false, error: 'rate_limited', message: 'Too many attempts from this connection. Please try again in an hour.' }, 429, cors);
  }
  await ctx.store.insert('amb_signup_attempts', { ip_hash: ipHash });

  const existing = await ctx.store.select('amb_ambassadors', `email=eq.${enc(email)}&select=id,status`);
  if (existing.length) {
    return json({ ok: false, error: 'email_exists', message: 'This email address is already registered. Email us if you lost your code.' }, 409, cors);
  }
  const code = buildCode(codeWord, cfg.korting_pct);
  const taken = await ctx.store.select('amb_ambassadors', `code=eq.${enc(code)}&select=id`);
  if (taken.length) return json({ ok: false, errors: { code_word: `${code} is taken. Pick another word.` } }, 409, cors);

  let row;
  try {
    row = await ctx.store.insert('amb_ambassadors', {
      voornaam,
      achternaam,
      email,
      instagram: instagram || null,
      code_word: codeWord,
      code,
      iban,
      iban_land: ibanCountry(iban),
      status: 'aangevraagd',
      code_status: 'geen',
      consent_at: ctx.now().toISOString(),
      ip_hash: ipHash,
    });
  } catch (e) {
    const err = e as { code?: string };
    if (err.code === '23505') return json({ ok: false, error: 'email_exists', message: 'This email address or code is already registered.' }, 409, cors);
    throw e;
  }

  const mailer = await ctx.mailer();
  const notifyEmail = await getConfigValue(ctx.store, 'notify_email');
  if (mailer && notifyEmail) {
    const m = texts.notifyOwner(voornaam, achternaam, email, instagram, code, `${ctx.functionUrl}/admin`);
    mailer.send(notifyEmail, m.subject, m.text).catch((e) => console.error('notify failed', e));
  }

  if (cfg.auto_goedkeuren) {
    const res = await activateAmbassador(row, cfg, ctx);
    if (res.ok) return json({ ok: true, status: 'actief', code }, 200, cors);
    // Shopify refused or is not configured: the application is kept and Serhat sees the error in the admin.
  }

  if (mailer) {
    const m = texts.applied(voornaam);
    mailer.send(email, m.subject, m.text).catch((e) => console.error('mail applied failed', e));
  }
  return json({ ok: true, status: 'aangevraagd' }, 200, cors);
}
