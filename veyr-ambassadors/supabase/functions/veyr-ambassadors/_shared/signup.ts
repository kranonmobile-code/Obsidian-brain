// Sign-up: validation, rate limit, duplicate checks and the insert. Deliberately free of
// Shopify, mail and context, so the small public function can ship it too. The JSON door
// for the theme section lives in signup-json.ts; the HTML door in the veyr function.

import {
  buildCode, clientIp, ibanCountry, isValidCodeWord, isValidEmail, isValidIban,
  normalizeEmail, normalizeIban, randomToken, sanitizeCodeWord, sha256Hex,
} from './core.ts';
import { enc, type Row, type Store } from './db.ts';
import { loadConfig, portalUrl, type UrlCtx } from './config.ts';

/** What processSignup needs: a store and a clock. The full Ctx satisfies it. */
export type SignupCtx = UrlCtx & { store: Store; now: () => Date };

/**
 * Optional follow-up after the row is stored. The main function passes one that mails
 * and, when auto-approval is on, creates the Shopify code; the public function passes
 * none, so it ships without the Shopify client or the mailer.
 */
export type SignupHooks = { afterCreate?: (row: Row, portal: string) => Promise<'actief' | 'aangevraagd'> };


const RATE_LIMIT_PER_HOUR = 5;

export type SignupFields = {
  first_name: string;
  last_name: string;
  email: string;
  handle: string;
  code_word: string;
  iban: string;
  consent: boolean;
  website: string;
  /** The code of the ambassador who invited this person (from ?ref= or typed in). Optional. */
  sponsor_code: string;
};

export type SignupResult =
  | { ok: true; status: 'aangevraagd' | 'actief'; code: string; voornaam: string; portal: string }
  | { ok: true; status: 'honeypot' }
  | { ok: false; kind: 'errors'; errors: Record<string, string> }
  | { ok: false; kind: 'rate_limited' | 'email_exists' | 'code_taken'; message: string; field?: string };

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export function readFields(body: Record<string, unknown>): SignupFields {
  return {
    first_name: str(body.first_name, 60),
    last_name: str(body.last_name, 80),
    email: normalizeEmail(str(body.email, 254)),
    handle: str(body.handle, 60).replace(/^@+/, ''),
    code_word: str(body.code_word, 24),
    iban: normalizeIban(str(body.iban, 40)),
    consent: body.consent === true || body.consent === 'true' || body.consent === 'on' || body.consent === 1,
    website: str(body.website, 200),
    sponsor_code: str(body.sponsor_code ?? body.ref, 24).toUpperCase().replace(/[^A-Z0-9]/g, ''),
  };
}

/** Validation, rate limit, duplicate checks and the insert. Shared by the JSON and HTML doors. */
export async function processSignup(f: SignupFields, req: Request, ctx: SignupCtx, hooks: SignupHooks = {}): Promise<SignupResult> {
  // Honeypot: real people never fill the hidden "website" field.
  if (f.website) return { ok: true, status: 'honeypot' };

  const cfg = await loadConfig(ctx.store);
  const errors: Record<string, string> = {};

  if (f.first_name.length < 2) errors.first_name = 'Please enter your first name.';
  if (f.last_name.length < 2) errors.last_name = 'Please enter your last name.';
  if (!isValidEmail(f.email)) errors.email = 'Please enter a valid email address.';
  const codeWord = sanitizeCodeWord(f.code_word || f.first_name);
  if (!isValidCodeWord(codeWord)) errors.code_word = 'Use 3 to 12 letters or digits.';
  if (!isValidIban(f.iban)) errors.iban = 'That IBAN does not check out. Please copy it from your banking app.';
  else if (!cfg.iban_landen.includes(ibanCountry(f.iban))) {
    errors.iban = `Right now we can only pay out to a ${cfg.iban_landen.join(' / ')} bank account.`;
  }
  if (!f.consent) errors.consent = 'Please confirm you are 18 or older and agree to the program terms.';
  if (Object.keys(errors).length) return { ok: false, kind: 'errors', errors };

  // Rate limit per IP: five attempts an hour.
  const ipHash = await sha256Hex('ip:' + clientIp(req));
  const since = new Date(ctx.now().getTime() - 3600_000).toISOString();
  const attempts = await ctx.store.select('amb_signup_attempts', `ip_hash=eq.${ipHash}&created_at=gte.${enc(since)}&select=id`);
  if (attempts.length >= RATE_LIMIT_PER_HOUR) {
    return { ok: false, kind: 'rate_limited', message: 'Too many attempts from this connection. Please try again in an hour.' };
  }
  await ctx.store.insert('amb_signup_attempts', { ip_hash: ipHash });

  // Invited by another ambassador: only an active one can be a sponsor. Signing someone up
  // earns the sponsor nothing by itself; the team bonus only follows real sales.
  let sponsorId: string | null = null;
  if (f.sponsor_code) {
    const sponsor = (await ctx.store.select('amb_ambassadors', `code=eq.${enc(f.sponsor_code)}&status=eq.actief&select=id`))[0];
    if (!sponsor) return { ok: false, kind: 'errors', errors: { sponsor_code: 'No active ambassador uses this code. Check it, or leave it empty.' } };
    sponsorId = String(sponsor.id);
  }

  const existing = await ctx.store.select('amb_ambassadors', `email=eq.${enc(f.email)}&select=id,status`);
  if (existing.length) {
    return { ok: false, kind: 'email_exists', message: 'This email address is already registered. Email us if you lost your code or your dashboard link.' };
  }
  const code = buildCode(codeWord, cfg.korting_pct);
  const taken = await ctx.store.select('amb_ambassadors', `code=eq.${enc(code)}&select=id`);
  if (taken.length) return { ok: false, kind: 'code_taken', field: 'code_word', message: `${code} is taken. Pick another word.` };

  const token = randomToken();
  let row: Row;
  try {
    row = await ctx.store.insert('amb_ambassadors', {
      voornaam: f.first_name,
      achternaam: f.last_name,
      email: f.email,
      instagram: f.handle || null,
      code_word: codeWord,
      code,
      iban: f.iban,
      iban_land: ibanCountry(f.iban),
      status: 'aangevraagd',
      code_status: 'geen',
      portal_token: token,
      consent_at: ctx.now().toISOString(),
      ip_hash: ipHash,
      sponsor_id: sponsorId,
    });
  } catch (e) {
    const err = e as { code?: string };
    if (err.code === '23505') return { ok: false, kind: 'email_exists', message: 'This email address or code is already registered.' };
    throw e;
  }

  const portal = portalUrl(ctx, token);
  const status = hooks.afterCreate ? await hooks.afterCreate(row, portal) : 'aangevraagd';
  return { ok: true, status, code, voornaam: f.first_name, portal };
}
