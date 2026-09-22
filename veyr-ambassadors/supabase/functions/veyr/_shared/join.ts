// The pages the function serves itself, so the program runs before anything is published
// to the theme: GET|POST /join (apply) and GET /me?k=<token> (the ambassador's own
// dashboard). Storefront register, server-rendered, no JavaScript needed.

import { escapeHtml as h, eur, type Config } from './core.ts';
import { enc, type Row, type Store } from './db.ts';
import { buildPortalStats } from './stats.ts';
import { loadConfig, portalUrl, type UrlCtx } from './config.ts';
import { processSignup, readFields, type SignupFields } from './signup.ts';

/** All this function needs: a store, a clock and the two URLs. */
export type Ctx = UrlCtx & { store: Store; now: () => Date };

const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Instrument+Serif&display=swap';

const CSS = `
*,*::before,*::after{box-sizing:border-box}
body{margin:0;background:#050505;color:#f5f5f5;font:16px/1.65 "Instrument Sans",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
main{width:min(100%,680px);margin:0 auto;padding:56px 20px 96px}
.eyebrow{margin:0 0 18px;color:rgba(238,116,104,.9);font-size:11px;font-weight:600;letter-spacing:.22em;text-transform:uppercase}
h1{margin:0;font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:clamp(38px,6vw,60px);line-height:1;letter-spacing:-.03em;text-wrap:balance}
h2{margin:0 0 16px;font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:clamp(25px,3.2vw,34px);line-height:1.05;letter-spacing:-.02em}
p{margin:0 0 16px}
.intro{margin:24px 0 0;max-width:52ch;color:rgba(255,255,255,.72);font-size:16.5px}
.note{margin:16px 0 0;max-width:62ch;color:rgba(255,255,255,.55);font-size:13.5px;line-height:1.6}
a{color:#f5f5f5;text-decoration:underline;text-decoration-color:rgba(238,116,104,.7);text-underline-offset:3px}
ol.steps{list-style:none;margin:48px 0 0;padding:0;border-top:1px solid rgba(255,255,255,.1)}
ol.steps li{display:grid;grid-template-columns:52px minmax(0,1fr);gap:6px 14px;padding:24px 0;border-bottom:1px solid rgba(255,255,255,.1)}
ol.steps .n{font-family:"Instrument Serif",Georgia,serif;font-size:30px;line-height:1;color:rgba(238,116,104,.85)}
ol.steps h2{margin:0 0 8px;font-size:clamp(23px,3vw,30px)}
ol.steps p{margin:0;color:rgba(255,255,255,.72);font-size:15px;max-width:56ch}
form{margin:44px 0 0}
.field{margin:0 0 20px}
.field label{display:block;margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.72)}
.field input[type=text],.field input[type=email]{width:100%;min-height:50px;padding:13px 14px;border:1px solid rgba(255,255,255,.22);border-radius:10px;background:#0b0b0b;color:#f5f5f5;font:inherit}
.field input::placeholder{color:rgba(255,255,255,.3)}
.field input:focus-visible{outline:2px solid rgba(238,116,104,.9);outline-offset:2px;border-color:transparent}
.field .opt{color:rgba(255,255,255,.5);font-weight:400;letter-spacing:.04em;text-transform:none}
.field .hint{margin:6px 0 0;color:rgba(255,255,255,.52);font-size:13px;line-height:1.5}
.field .err{margin:6px 0 0;color:#ff9d90;font-size:13.5px;line-height:1.5}
.field.bad input{border-color:#ff9d90}
.row{display:grid;grid-template-columns:1fr;gap:0}
.check{display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;align-items:start;margin:0 0 22px}
.check input{width:24px;height:24px;margin:0;accent-color:#b8443a}
.check label{margin:0;font-size:14px;font-weight:400;letter-spacing:0;text-transform:none;line-height:1.55;color:rgba(255,255,255,.78)}
.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
button,.cta{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:14px 28px;border:0;border-radius:999px;background:linear-gradient(180deg,#b8443a 0%,#8c2820 100%);color:#f4ece2;font:inherit;font-size:15px;font-weight:600;text-decoration:none;cursor:pointer;box-shadow:0 10px 26px rgba(140,40,32,.3)}
button:hover,.cta:hover{filter:brightness(1.12)}
button:focus-visible,.cta:focus-visible{outline:2px solid #f5f5f5;outline-offset:3px}
.msg{margin:0 0 28px;padding:16px 18px;border:1px solid rgba(238,116,104,.45);border-radius:12px;background:#0b0b0b;color:rgba(255,255,255,.82);font-size:14.5px}
.panel{margin:36px 0 0;padding:26px 22px;border:1px solid rgba(238,116,104,.4);border-radius:16px;background:#0b0b0b}
.label{display:block;margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.code{margin:0 0 16px;font-size:clamp(32px,8vw,50px);font-weight:600;letter-spacing:.12em;line-height:1;word-break:break-all}
.link{display:block;margin:0;padding:12px 14px;border:1px solid rgba(255,255,255,.18);border-radius:10px;background:#050505;color:#f5f5f5;font-size:13px;word-break:break-all;text-decoration:none}
ul.tiles{list-style:none;margin:28px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
ul.tiles li{padding:18px;border:1px solid rgba(255,255,255,.1);border-radius:14px;background:#0b0b0b}
ul.tiles li.accent{border-color:rgba(238,116,104,.5)}
ul.tiles b{display:block;font-size:clamp(23px,4.4vw,30px);font-weight:600;font-variant-numeric:tabular-nums}
.wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
table{width:100%;border-collapse:collapse;font-size:14px;margin:0}
th,td{padding:10px 8px;text-align:left;border-bottom:1px solid rgba(255,255,255,.1);vertical-align:top}
th{font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.55)}
td{color:rgba(255,255,255,.82)}
.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
section.block{margin:44px 0 0}
.pill{display:inline-block;margin-left:6px;padding:2px 10px;border-radius:999px;background:rgba(255,255,255,.12);font-size:12px}
.terms{margin:60px 0 0;padding-top:36px;border-top:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.62);font-size:14px;max-width:62ch}
.terms strong{color:#f5f5f5}
@media(min-width:560px){.row{grid-template-columns:1fr 1fr;gap:0 16px}ul.tiles{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:560px){main{padding:40px 16px 72px}button,.cta{width:100%}}
`;

function shell(title: string, body: string, status = 200): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${h(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<style>${CSS}</style></head><body><main>${body}</main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
      'x-robots-tag': 'noindex, nofollow',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    },
  });
}

// ---------------------------------------------------------------- apply

const STEPS: Array<[string, string]> = [
  ['Apply', 'Fill in the form below. We read every application ourselves and your code appears on your dashboard once it is approved.'],
  ['Share your code', 'Stories, bio, group chats: wherever your people are. Say it is your ambassador code, that is all the disclosure we ask for.'],
  ['Get paid', 'Commissions unlock once the return window has passed, and we transfer your balance to your IBAN.'],
];

function field(
  id: string, label: string, value: string, errors: Record<string, string>,
  opts: { type?: string; placeholder?: string; hint?: string; optional?: boolean; max?: number; required?: boolean } = {},
): string {
  const err = errors[id];
  return `<div class="field${err ? ' bad' : ''}">
    <label for="f-${id}">${h(label)}${opts.optional ? ' <span class="opt">optional</span>' : ''}</label>
    <input id="f-${id}" name="${id}" type="${opts.type ?? 'text'}" value="${h(value)}" maxlength="${opts.max ?? 80}"
      ${opts.placeholder ? `placeholder="${h(opts.placeholder)}"` : ''} ${opts.required === false ? '' : 'required'}
      autocomplete="off" spellcheck="false"${err ? ' aria-invalid="true"' : ''}>
    ${opts.hint ? `<p class="hint">${h(opts.hint)}</p>` : ''}
    ${err ? `<p class="err">${h(err)}</p>` : ''}
  </div>`;
}

function joinPage(cfg: Config, v: Partial<SignupFields>, errors: Record<string, string>, notice = '', status = 200): Response {
  const pct = cfg.korting_pct;
  const body = `
    <p class="eyebrow">Ambassadors</p>
    <h1>Your people. Your code. Your cut.</h1>
    <p class="intro">Get a personal code. Everyone who uses it at checkout gets ${pct}% off, and every paid order earns you a commission, paid to your bank account.</p>
    <ol class="steps">
      ${STEPS.map(([t, b], i) => `<li><span class="n">${i + 1}</span><div><h2>${h(t)}</h2><p>${h(b)}</p></div></li>`).join('')}
    </ol>
    <p class="note">You earn a ${cfg.commissie_pct}% share of the ${cfg.commissie_basis === 'marge' ? 'margin' : 'net revenue'} on every paid order that uses your code. Shipping, taxes, gift cards and your own orders do not count.</p>

    <h2 style="margin-top:56px">Apply</h2>
    ${notice ? `<p class="msg">${h(notice)}</p>` : ''}
    <form method="post" novalidate>
      <div class="row">
        ${field('first_name', 'First name', v.first_name ?? '', errors, { max: 60 })}
        ${field('last_name', 'Last name', v.last_name ?? '', errors, { max: 80 })}
      </div>
      ${field('email', 'Email', v.email ?? '', errors, { type: 'email', max: 254, hint: 'Where we reach you about your code and your payouts.' })}
      ${field('handle', 'Instagram or TikTok', v.handle ?? '', errors, { max: 60, placeholder: '@yourname', optional: true, required: false })}
      ${field('code_word', 'Your code word', v.code_word ?? '', errors, { max: 24, hint: `We add the discount to it, so SARAH becomes SARAH${pct}. Letters and digits, 3 to 12.` })}
      ${field('iban', 'IBAN (Belgian bank account)', v.iban ?? '', errors, { max: 40, placeholder: 'BE00 0000 0000 0000', hint: 'Only used to pay you. Belgian accounts for now; the name on the account must be yours.' })}
      <div class="check${errors.consent ? ' bad' : ''}">
        <input id="f-consent" name="consent" type="checkbox" value="on"${v.consent ? ' checked' : ''}>
        <label for="f-consent">I am 18 or older and I agree to the ambassador terms below.</label>
      </div>
      ${errors.consent ? `<p class="err" style="margin:-14px 0 20px">${h(errors.consent)}</p>` : ''}
      <div class="hp" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <button type="submit">Send my application</button>
    </form>

    <div class="terms">
      <h2>The terms, in plain words</h2>
      <p><strong>Your code.</strong> It is personal and gives ${pct}% off to whoever enters it at checkout. We can pause or end a code at any time, for example when it turns up on coupon sites or in ads.</p>
      <p><strong>Your commission.</strong> A ${cfg.commissie_pct}% share of the ${cfg.commissie_basis === 'marge' ? 'margin' : 'net revenue'} on every paid order placed with your code, excluding shipping, taxes, gift cards and your own orders. Refunds and cancellations reduce it.</p>
      <p><strong>Payout.</strong> A commission becomes payable ${cfg.wachttijd_dagen} days after the order. We pay out by bank transfer to the IBAN you gave us once your balance reaches ${eur(cfg.min_uitbetaling_eur)}, at least once a month. You are responsible for declaring what you earn.</p>
      <p><strong>How you share.</strong> Say that it is your ambassador code where you post it. No paid ads on the VEYR name, no coupon sites, no spam, no claims about the products we have not made ourselves.</p>
      <p><strong>Your data.</strong> We store your name, email, handle and IBAN only to run this program and pay you, and delete them when you leave.</p>
    </div>`;
  return shell('VEYR Ambassadors — apply', body, status);
}

function appliedPage(voornaam: string, code: string, portal: string, live: boolean): Response {
  const body = `
    <p class="eyebrow">Ambassadors</p>
    <h1>${live ? `You're in, ${h(voornaam)}.` : `Thanks, ${h(voornaam)}.`}</h1>
    <p class="intro">${live
      ? 'Your code is live. Share it and watch your dashboard.'
      : 'We read every application ourselves. Your code appears on your dashboard as soon as it is approved.'}</p>
    <div class="panel">
      <span class="label">${live ? 'Your code' : 'Your code word'}</span>
      <p class="code">${h(code)}</p>
      <span class="label">Your dashboard, keep this link</span>
      <a class="link" href="${h(portal)}">${h(portal)}</a>
      <p class="note">This link is personal and it is how you reach your numbers. Bookmark it now; it will not be shown again.</p>
    </div>
    <p style="margin-top:36px"><a class="cta" href="${h(portal)}">Open my dashboard</a></p>`;
  return shell('VEYR Ambassadors — application received', body);
}

export async function handleJoin(req: Request, ctx: Ctx): Promise<Response> {
  const cfg = await loadConfig(ctx.store);
  if (req.method === 'GET') return joinPage(cfg, {}, {});
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return joinPage(cfg, {}, {}, 'We could not read that form. Please try again.', 400);
  }
  const raw: Record<string, unknown> = {};
  for (const [k, val] of form.entries()) raw[k] = typeof val === 'string' ? val : '';
  const fields = readFields(raw);
  const res = await processSignup(fields, req, ctx);

  if (res.ok) {
    if (res.status === 'honeypot') return appliedPage(fields.first_name || 'there', '', `${ctx.env.PUBLIC_URL}/join`, false);
    return appliedPage(res.voornaam, res.code, res.portal, res.status === 'actief');
  }
  if (res.kind === 'errors') return joinPage(cfg, fields, res.errors, 'Please check the highlighted fields.', 400);
  if (res.kind === 'code_taken') return joinPage(cfg, fields, { code_word: res.message }, 'Almost: that code word is taken.', 409);
  if (res.kind === 'rate_limited') return joinPage(cfg, fields, {}, res.message, 429);
  return joinPage(cfg, fields, { email: res.message }, 'This email address is already registered.', 409);
}

// ---------------------------------------------------------------- dashboard

const STATUS_LABEL: Record<string, string> = {
  in_wacht: 'Waiting until',
  uitbetaalbaar: 'Payable',
  uitbetaald: 'Paid',
  nazien: 'Under review',
  geannuleerd: 'Cancelled or refunded',
};

function notFoundPage(ctx: Ctx): Response {
  return shell('VEYR Ambassadors', `
    <p class="eyebrow">Ambassadors</p>
    <h1>This link does not work.</h1>
    <p class="intro">Your dashboard link is personal and looks like a long string of letters and numbers. Check that you copied all of it, or apply again below.</p>
    <p style="margin-top:32px"><a class="cta" href="${h(ctx.env.PUBLIC_URL)}/join">Apply as an ambassador</a></p>`, 404);
}

export async function handleMe(req: Request, ctx: Ctx): Promise<Response> {
  if (req.method !== 'GET') return new Response('method not allowed', { status: 405 });
  const token = new URL(req.url).searchParams.get('k') ?? '';
  if (!/^[a-f0-9]{24,64}$/.test(token)) return notFoundPage(ctx);

  const rows = await ctx.store.select('amb_ambassadors', `portal_token=eq.${enc(token)}&select=*`);
  const amb = rows[0];
  if (!amb) return notFoundPage(ctx);

  const cfg = await loadConfig(ctx.store);
  const id = String(amb.id);
  const commissions = await ctx.store.select('amb_commissions', `ambassador_id=eq.${enc(id)}&select=*`);
  const payouts = await ctx.store.select('amb_payouts', `ambassador_id=eq.${enc(id)}&select=*`);
  const st = buildPortalStats(amb, commissions, payouts, cfg, ctx.env.SITE_URL, ctx.now());
  const me = portalUrl(ctx, token);
  return shell('VEYR Ambassadors — your dashboard', dashboardBody(amb, st, cfg, me));
}

function dashboardBody(amb: Row, st: ReturnType<typeof buildPortalStats>, cfg: Config, me: string): string {
  const status = String(amb.status);
  const pending = status === 'aangevraagd';
  const refused = status === 'geweigerd';
  const head = `<p class="eyebrow">Ambassadors</p><h1>${pending ? 'Your application is with us.' : `Hey ${h(String(amb.voornaam))}.`}</h1>`;

  if (refused) {
    return `${head}<p class="intro">This application was not taken further. If you think that is a mistake, reply to the email you applied with.</p>`;
  }
  if (pending) {
    return `${head}
      <p class="intro">We read every application ourselves. As soon as it is approved your code goes live and this page fills up. Nothing for you to do; keep this link.</p>
      <div class="panel"><span class="label">Your code word</span><p class="code">${h(st.code)}</p>
      <p class="note">Once approved, anyone entering this at checkout gets ${st.discount_pct}% off and every paid order earns you a commission.</p></div>`;
  }

  const t = st.totals;
  const recent = st.recent.length
    ? `<div class="wrap"><table><thead><tr><th>Order</th><th>Date</th><th class="num">Your commission</th><th>Status</th></tr></thead><tbody>${
      st.recent.map((r) => `<tr><td>${h(r.order)}</td><td>${h(r.date)}</td><td class="num">${eur(r.amount)}</td><td>${
        h(STATUS_LABEL[r.status] ?? r.status)}${r.status === 'in_wacht' && r.release ? ` <small>${h(r.release)}</small>` : ''}</td></tr>`).join('')
    }</tbody></table></div>`
    : '<p class="note">No orders with your code yet. Share it and check back.</p>';
  const pays = st.payouts.length
    ? `<div class="wrap"><table><thead><tr><th>Date</th><th class="num">Amount</th><th>Reference</th></tr></thead><tbody>${
      st.payouts.map((p) => `<tr><td>${h(p.date)}</td><td class="num">${eur(p.amount)}</td><td>${h(p.reference)}</td></tr>`).join('')
    }</tbody></table></div>`
    : '<p class="note">Nothing paid out yet.</p>';

  return `${head}
    <div class="panel">
      <span class="label">Your code${status !== 'actief' ? '<span class="pill">Paused</span>' : ''}</span>
      <p class="code">${h(st.code)}</p>
      <span class="label">Your share link</span>
      <a class="link" href="${h(st.share_url)}">${h(st.share_url)}</a>
      <p class="note">The code gives ${st.discount_pct}% off at checkout. The share link applies it automatically.</p>
    </div>
    <ul class="tiles">
      <li class="accent"><span class="label">Payable now</span><b>${eur(t.uitbetaalbaar)}</b></li>
      <li><span class="label">Waiting</span><b>${eur(t.in_wacht)}</b></li>
      <li><span class="label">Paid out</span><b>${eur(t.uitbetaald)}</b></li>
      <li><span class="label">Orders</span><b>${t.orders}</b></li>
    </ul>
    <p class="note">A commission waits ${st.hold_days} days (the return window) and then becomes payable. We transfer payable balances of ${eur(st.min_payout)} or more to your IBAN, at least once a month.${
      t.nazien > 0 ? ' One or more orders are under review; they count once we have checked them.' : ''}</p>
    <section class="block"><h2>Recent orders with your code</h2>${recent}</section>
    <section class="block"><h2>Payouts</h2>${pays}</section>
    <p class="note" style="margin-top:44px">You earn ${st.commission_pct}% of the ${cfg.commissie_basis === 'marge' ? 'margin' : 'net revenue'} on paid orders with your code; shipping, taxes, gift cards and your own orders do not count, and refunds reduce it. Updated ${h(st.updated_at.slice(0, 16).replace('T', ' '))} UTC.</p>
    <p class="note">Bookmark this page: <a class="link" href="${h(me)}">${h(me)}</a></p>`;
}
