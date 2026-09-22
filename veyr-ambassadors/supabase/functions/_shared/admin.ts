// Serhat's dashboard: applications, ambassadors, commissions, payouts, settings.
// Server-rendered HTML forms, no JavaScript required. Dutch UI.

import { escapeHtml as h, eur, formatIban, maskIban, round2, sha256Hex, timingSafeEqual } from './core.ts';
import { enc, type Row } from './db.ts';
import { activateAmbassador, loadConfig, setAmbassadorStatus } from './program.ts';
import { recalculate } from './webhook.ts';
import type { Ctx } from './context.ts';

const COOKIE = 'amb_admin';
const COOKIE_DAYS = 30;

function getCookie(req: Request, name: string): string | null {
  const raw = req.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return null;
}

async function cookieValue(key: string): Promise<string> {
  return sha256Hex('amb-admin-v1:' + key);
}

async function isAuthed(req: Request, ctx: Ctx): Promise<boolean> {
  const key = ctx.env.ADMIN_KEY;
  if (!key) return false;
  const c = getCookie(req, COOKIE);
  return !!c && timingSafeEqual(c, await cookieValue(key));
}

function html(body: string, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
      'x-frame-options': 'DENY',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'",
      ...headers,
    },
  });
}

function redirect(msg: string, headers: Record<string, string> = {}): Response {
  // Relative Location: the function runs behind /functions/v1/, so an absolute path would miss.
  return new Response(null, { status: 303, headers: { location: `?m=${encodeURIComponent(msg)}`, 'cache-control': 'no-store', ...headers } });
}

const CSS = `
  :root{color-scheme:light}
  body{margin:0;background:#f4f2ee;color:#151515;font:14px/1.5 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif}
  main{max-width:1180px;margin:0 auto;padding:24px 16px 80px}
  h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:32px 0 10px;letter-spacing:.02em;text-transform:uppercase;color:#6b1f18}
  .muted{color:#666}.msg{background:#151515;color:#fff;padding:10px 14px;border-radius:8px;margin:16px 0}
  table{border-collapse:collapse;width:100%;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.06)}
  th,td{padding:8px 10px;text-align:left;vertical-align:top;border-bottom:1px solid #eee;font-size:13px}th{background:#faf8f4;font-weight:600}
  td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  .wrap{overflow-x:auto}
  form.inline{display:inline}button,input[type=submit]{font:inherit;padding:6px 10px;border-radius:6px;border:1px solid #bbb;background:#fff;cursor:pointer}
  button.primary{background:#8c2820;border-color:#8c2820;color:#fff}button.warn{border-color:#c77}
  .tag{display:inline-block;padding:1px 8px;border-radius:99px;font-size:12px;background:#eee}
  .tag.actief,.tag.uitbetaalbaar{background:#dff3e3}.tag.aangevraagd,.tag.in_wacht{background:#fdf1cf}.tag.nazien,.tag.fout,.tag.conflict{background:#fbd9d3}.tag.uitbetaald,.tag.aangemaakt{background:#dde9f7}.tag.geannuleerd,.tag.geweigerd,.tag.gepauzeerd{background:#e6e6e6;color:#666}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.card{background:#fff;border-radius:10px;padding:14px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
  .card b{display:block;font-size:22px}label{display:block;margin:8px 0 2px;font-size:12px;color:#444}
  input[type=text],input[type=number],input[type=password],select{font:inherit;padding:6px 8px;border:1px solid #bbb;border-radius:6px;width:100%;box-sizing:border-box}
  .cfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;max-width:900px}
  .ok{color:#1b7a3a}.bad{color:#b3261e}code{background:#eee;padding:0 4px;border-radius:4px}
  small{font-size:12px}
`;

function page(title: string, body: string): string {
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${h(title)}</title><style>${CSS}</style></head><body><main>${body}</main></body></html>`;
}

function loginPage(error = ''): string {
  return page('VEYR Ambassadors — inloggen', `
    <h1>VEYR Ambassadors</h1><p class="muted">Beheer. Voer de beheersleutel in (het secret <code>ADMIN_KEY</code>).</p>
    ${error ? `<p class="msg">${h(error)}</p>` : ''}
    <form method="post" style="max-width:360px"><input type="hidden" name="action" value="login">
      <label for="key">Beheersleutel</label><input id="key" type="password" name="key" autocomplete="current-password" required>
      <p><button class="primary" type="submit">Inloggen</button></p></form>`);
}

function btn(action: string, id: string, label: string, cls = '', extra = ''): string {
  return `<form class="inline" method="post"><input type="hidden" name="action" value="${h(action)}"><input type="hidden" name="id" value="${h(id)}">${extra}<button class="${cls}" type="submit">${h(label)}</button></form>`;
}

function tag(s: unknown): string {
  const v = String(s ?? '');
  return `<span class="tag ${h(v)}">${h(v.replace(/_/g, ' '))}</span>`;
}

function dt(v: unknown): string {
  if (!v) return '';
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? h(v) : d.toLocaleString('nl-BE', { timeZone: 'Europe/Brussels', dateStyle: 'short', timeStyle: 'short' });
}

type Saldo = { orders: number; in_wacht: number; uitbetaalbaar: number; nazien: number; uitbetaald: number; ids_uitbetaalbaar: string[] };

function saldi(commissions: Row[]): Map<string, Saldo> {
  const m = new Map<string, Saldo>();
  for (const c of commissions) {
    const id = String(c.ambassador_id);
    const s = m.get(id) ?? { orders: 0, in_wacht: 0, uitbetaalbaar: 0, nazien: 0, uitbetaald: 0, ids_uitbetaalbaar: [] };
    const bedrag = Number(c.bedrag ?? 0);
    const st = String(c.status);
    if (st !== 'geannuleerd') s.orders += 1;
    if (st === 'in_wacht') s.in_wacht = round2(s.in_wacht + bedrag);
    if (st === 'uitbetaalbaar') {
      s.uitbetaalbaar = round2(s.uitbetaalbaar + bedrag);
      s.ids_uitbetaalbaar.push(String(c.id));
    }
    if (st === 'nazien') s.nazien = round2(s.nazien + bedrag);
    if (st === 'uitbetaald') s.uitbetaald = round2(s.uitbetaald + bedrag);
    m.set(id, s);
  }
  return m;
}

const EMPTY: Saldo = { orders: 0, in_wacht: 0, uitbetaalbaar: 0, nazien: 0, uitbetaald: 0, ids_uitbetaalbaar: [] };

async function dashboard(ctx: Ctx, msg: string | null): Promise<string> {
  try {
    await ctx.store.rpc('amb_release');
  } catch (e) {
    console.error('amb_release failed', e);
  }
  const cfg = await loadConfig(ctx.store);
  const ambassadors = await ctx.store.select('amb_ambassadors', 'select=*&order=created_at.desc');
  const commissions = await ctx.store.select('amb_commissions', 'select=*&order=created_at.desc');
  const payouts = await ctx.store.select('amb_payouts', 'select=*&order=created_at.desc&limit=50');
  const events = await ctx.store.select('amb_webhook_events', 'select=*&order=received_at.desc&limit=8');
  const byId = new Map(ambassadors.map((a) => [String(a.id), a]));
  const sal = saldi(commissions);
  const aanvragen = ambassadors.filter((a) => a.status === 'aangevraagd');
  const actief = ambassadors.filter((a) => a.status !== 'aangevraagd');
  const totalPayable = round2([...sal.values()].reduce((s, x) => s + x.uitbetaalbaar, 0));
  const due = actief.filter((a) => (sal.get(String(a.id)) ?? EMPTY).uitbetaalbaar >= cfg.min_uitbetaling_eur);

  const check = (ok: boolean, label: string, hint: string) => `<li class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${h(label)}${ok ? '' : ` — <small>${h(hint)}</small>`}</li>`;
  const setup = `<ul style="margin:0;padding-left:18px">
    ${check(!!ctx.env.SHOPIFY_ADMIN_TOKEN, 'Shopify-token (codes aanmaken, kostprijzen lezen)', 'secret SHOPIFY_ADMIN_TOKEN ontbreekt')}
    ${check(!!ctx.env.SHOPIFY_WEBHOOK_SECRET, 'Webhook-secret (orders ontvangen)', 'secret SHOPIFY_WEBHOOK_SECRET ontbreekt')}
    ${check(events.length > 0, 'Al minstens één webhook ontvangen', 'nog geen enkele webhook binnengekomen: maak ze aan in Shopify → Instellingen → Meldingen → Webhooks')}
    ${check(!!ctx.mailer, 'E-mail (Resend)', 'geen RESEND_API_KEY: codes worden niet gemaild, je ziet ze hier')}
    ${check(!!ctx.env.NOTIFY_EMAIL, 'Melding bij nieuwe aanvraag', 'geen NOTIFY_EMAIL ingesteld')}
  </ul>`;

  const eventsTable = events.length
    ? `<div class="wrap"><table><tr><th>Ontvangen</th><th>Topic</th><th>Order</th><th>Resultaat</th></tr>${events.map((e) =>
      `<tr><td>${dt(e.received_at)}</td><td>${h(e.topic)}</td><td>${h(e.order_id ?? '')}</td><td>${e.fout ? `<span class="bad">${h(e.fout)}</span>` : h(e.resultaat ?? (e.verwerkt ? 'ok' : 'bezig'))}</td></tr>`).join('')}</table></div>`
    : '<p class="muted">Nog geen webhooks ontvangen.</p>';

  const cfgForm = `<form method="post"><input type="hidden" name="action" value="config"><div class="cfg">
    <div><label>Commissiebasis</label><select name="commissie_basis"><option value="marge"${cfg.commissie_basis === 'marge' ? ' selected' : ''}>% van de brutomarge (prijs excl. btw − kostprijs)</option><option value="netto_omzet"${cfg.commissie_basis === 'netto_omzet' ? ' selected' : ''}>% van de netto-omzet (excl. btw, excl. verzending)</option></select></div>
    <div><label>Commissie %</label><input type="number" step="0.5" min="0" max="100" name="commissie_pct" value="${cfg.commissie_pct}"></div>
    <div><label>Klantkorting % (nieuwe codes)</label><input type="number" step="1" min="0" max="100" name="korting_pct" value="${cfg.korting_pct}"></div>
    <div><label>Wachttijd (dagen, retourtermijn)</label><input type="number" step="1" min="0" max="120" name="wachttijd_dagen" value="${cfg.wachttijd_dagen}"></div>
    <div><label>Minimum uitbetaling (€)</label><input type="number" step="1" min="0" name="min_uitbetaling_eur" value="${cfg.min_uitbetaling_eur}"></div>
    <div><label>IBAN-landen (komma-gescheiden)</label><input type="text" name="iban_landen" value="${h(cfg.iban_landen.join(','))}"></div>
    <div><label>Automatisch goedkeuren</label><select name="auto_goedkeuren"><option value="false"${!cfg.auto_goedkeuren ? ' selected' : ''}>Nee — ik keur elke aanvraag goed</option><option value="true"${cfg.auto_goedkeuren ? ' selected' : ''}>Ja — code meteen bij inschrijving</option></select></div>
    <div><label>Code één keer per klant</label><select name="code_eenmalig_per_klant"><option value="false"${!cfg.code_eenmalig_per_klant ? ' selected' : ''}>Nee — herhaalaankopen tellen mee</option><option value="true"${cfg.code_eenmalig_per_klant ? ' selected' : ''}>Ja (alleen nieuwe codes)</option></select></div>
    </div><p><button class="primary" type="submit">Instellingen bewaren</button> <small class="muted">Klantkorting en "één keer per klant" gelden voor codes die hierna worden aangemaakt; bestaande codes wijzig je in Shopify → Kortingen.</small></p></form>`;

  const aanvraagRows = aanvragen.map((a) => `<tr>
    <td>${dt(a.created_at)}</td><td>${h(a.voornaam)} ${h(a.achternaam)}<br><small>${h(a.email)}</small>${a.instagram ? `<br><small>@${h(a.instagram)}</small>` : ''}</td>
    <td><code>${h(a.code)}</code>${a.code_fout ? `<br><small class="bad">${h(a.code_fout)}</small>` : ''}</td>
    <td>${h(maskIban(String(a.iban)))}</td>
    <td>${btn('approve', String(a.id), a.code_status === 'conflict' ? 'Code opnieuw proberen' : 'Goedkeuren + code maken', 'primary')} ${btn('reject', String(a.id), 'Weigeren', 'warn')}
      ${a.code_status === 'conflict' ? `<form class="inline" method="post"><input type="hidden" name="action" value="approve"><input type="hidden" name="id" value="${h(a.id)}"><input type="text" name="code_word" placeholder="ander codewoord" style="width:140px;display:inline-block"> <button type="submit">Met nieuw woord</button></form>` : ''}</td></tr>`).join('');

  const ambRows = actief.map((a) => {
    const s = sal.get(String(a.id)) ?? EMPTY;
    const canPay = s.uitbetaalbaar >= cfg.min_uitbetaling_eur && s.uitbetaalbaar > 0;
    return `<tr>
      <td>${h(a.voornaam)} ${h(a.achternaam)}<br><small>${h(a.email)}</small>${a.instagram ? `<br><small>@${h(a.instagram)}</small>` : ''}</td>
      <td><code>${h(a.code)}</code><br>${tag(a.code_status)}${a.code_fout ? `<br><small class="bad">${h(a.code_fout)}</small>` : ''}</td>
      <td>${tag(a.status)}</td>
      <td class="num">${s.orders}</td><td class="num">${eur(s.in_wacht)}</td><td class="num"><b>${eur(s.uitbetaalbaar)}</b></td><td class="num">${s.nazien ? eur(s.nazien) : '—'}</td><td class="num">${eur(s.uitbetaald)}</td>
      <td>${a.status === 'actief' ? btn('pause', String(a.id), 'Pauzeren') : a.status === 'gepauzeerd' ? btn('resume', String(a.id), 'Activeren') : ''}
        ${a.code_status !== 'aangemaakt' && a.status !== 'geweigerd' ? btn('retry_code', String(a.id), 'Code opnieuw maken') : ''}
        ${canPay ? btn('mark_paid', String(a.id), `Markeer ${eur(s.uitbetaalbaar)} als uitbetaald`, 'primary') : ''}</td></tr>`;
  }).join('');

  const dueRows = due.map((a) => {
    const s = sal.get(String(a.id)) ?? EMPTY;
    return `<tr><td>${h(a.voornaam)} ${h(a.achternaam)}</td><td><code>${h(formatIban(String(a.iban)))}</code></td><td class="num"><b>${eur(s.uitbetaalbaar)}</b></td><td><code>VEYR AMB ${h(a.code)}</code></td></tr>`;
  }).join('');

  const comRows = commissions.slice(0, 300).map((c) => {
    const a = byId.get(String(c.ambassador_id));
    return `<tr><td>${h(c.order_name)}<br><small>${dt(c.order_created_at)}</small></td>
      <td>${a ? `${h(a.voornaam)} ${h(a.achternaam)}` : '?'}<br><code>${h(c.code)}</code></td>
      <td class="num">${eur(Number(c.netto_omzet))}</td><td class="num">${c.kostprijs == null ? '—' : eur(Number(c.kostprijs))}</td><td class="num">${c.marge == null ? '—' : eur(Number(c.marge))}</td>
      <td class="num"><b>${eur(Number(c.bedrag))}</b>${Number(c.terugbetaald) > 0 ? `<br><small class="bad">−${eur(Number(c.terugbetaald))} verrekenen</small>` : ''}</td>
      <td>${tag(c.status)}${c.status === 'in_wacht' ? `<br><small>vrij op ${dt(c.vrijgave_op)}</small>` : ''}${c.reden ? `<br><small class="muted">${h(c.reden)}</small>` : ''}</td>
      <td>${c.status !== 'uitbetaald' && c.status !== 'geannuleerd' ? btn('recalc', String(c.id), 'Herbereken') : ''}</td></tr>`;
  }).join('');

  const payRows = payouts.map((p) => {
    const a = byId.get(String(p.ambassador_id));
    return `<tr><td>${dt(p.created_at)}</td><td>${a ? `${h(a.voornaam)} ${h(a.achternaam)}` : '?'}</td><td><code>${h(maskIban(String(p.iban)))}</code></td><td class="num">${eur(Number(p.bedrag))}</td><td>${h(p.referentie)}</td><td class="num">${h(p.aantal_commissies)}</td></tr>`;
  }).join('');

  const body = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap"><div><h1>VEYR Ambassadors</h1><p class="muted" style="margin:0">Beheer · ${dt(ctx.now())}</p></div>
      <form method="post"><input type="hidden" name="action" value="logout"><button type="submit">Uitloggen</button></form></div>
    ${msg ? `<p class="msg">${h(msg)}</p>` : ''}
    <div class="grid" style="margin-top:16px">
      <div class="card"><small class="muted">Aanvragen</small><b>${aanvragen.length}</b></div>
      <div class="card"><small class="muted">Actieve ambassadors</small><b>${actief.filter((a) => a.status === 'actief').length}</b></div>
      <div class="card"><small class="muted">Commissies (orders)</small><b>${commissions.filter((c) => c.status !== 'geannuleerd').length}</b></div>
      <div class="card"><small class="muted">Nu uitbetaalbaar</small><b>${eur(totalPayable)}</b></div>
    </div>

    <h2>Aanvragen (${aanvragen.length})</h2>
    ${aanvragen.length ? `<div class="wrap"><table><tr><th>Datum</th><th>Wie</th><th>Code</th><th>IBAN</th><th>Actie</th></tr>${aanvraagRows}</table></div>` : '<p class="muted">Geen open aanvragen.</p>'}

    <h2>Ambassadors (${actief.length})</h2>
    ${actief.length ? `<div class="wrap"><table><tr><th>Wie</th><th>Code</th><th>Status</th><th class="num">Orders</th><th class="num">In wacht</th><th class="num">Uitbetaalbaar</th><th class="num">Nazien</th><th class="num">Uitbetaald</th><th>Actie</th></tr>${ambRows}</table></div>` : '<p class="muted">Nog geen ambassadors.</p>'}

    <h2>Uit te betalen (≥ ${eur(cfg.min_uitbetaling_eur)})</h2>
    ${due.length ? `<p><a href="?export=uitbetaling">Download als CSV voor je bank</a> · Maak de overschrijving in je bankapp en klik daarna bij de ambassador op "Markeer als uitbetaald". <b>Deze pagina verstuurt zelf geen geld.</b></p><div class="wrap"><table><tr><th>Naam</th><th>IBAN</th><th class="num">Bedrag</th><th>Mededeling</th></tr>${dueRows}</table></div>` : '<p class="muted">Niets boven de drempel.</p>'}

    <h2>Commissies (laatste ${Math.min(300, commissions.length)} van ${commissions.length})</h2>
    ${commissions.length ? `<div class="wrap"><table><tr><th>Order</th><th>Ambassador</th><th class="num">Netto excl. btw</th><th class="num">Kostprijs</th><th class="num">Marge</th><th class="num">Commissie</th><th>Status</th><th></th></tr>${comRows}</table></div>` : '<p class="muted">Nog geen orders met een ambassadorcode.</p>'}

    <h2>Uitbetalingen</h2>
    ${payouts.length ? `<div class="wrap"><table><tr><th>Datum</th><th>Wie</th><th>IBAN</th><th class="num">Bedrag</th><th>Mededeling</th><th class="num">Commissies</th></tr>${payRows}</table></div>` : '<p class="muted">Nog geen uitbetalingen gemarkeerd.</p>'}

    <h2>Instellingen</h2>
    ${cfgForm}

    <h2>Controle</h2>
    <div class="grid"><div class="card">${setup}</div><div class="card" style="grid-column:span 2"><small class="muted">Laatste webhooks</small>${eventsTable}</div></div>
    <p class="muted"><small>Bedragen zijn excl. btw en excl. verzending; giftcards tellen niet. Bij basis "marge" is de kostprijs de <i>Cost per item</i> van de variant in Shopify: ontbreekt die, dan komt de commissie op "nazien" tot je de kostprijs invult en op Herbereken klikt.</small></p>`;
  return page('VEYR Ambassadors — beheer', body);
}

async function csvPayouts(ctx: Ctx): Promise<Response> {
  const cfg = await loadConfig(ctx.store);
  const ambassadors = await ctx.store.select('amb_ambassadors', 'select=id,voornaam,achternaam,iban,code&status=in.(actief,gepauzeerd)');
  const commissions = await ctx.store.select('amb_commissions', 'select=ambassador_id,bedrag,status,id&status=eq.uitbetaalbaar');
  const sal = saldi(commissions);
  const lines = ['Naam;IBAN;Bedrag;Mededeling'];
  for (const a of ambassadors) {
    const s = sal.get(String(a.id));
    if (!s || s.uitbetaalbaar < cfg.min_uitbetaling_eur || s.uitbetaalbaar <= 0) continue;
    const cell = (v: string) => '"' + v.replace(/"/g, '""') + '"';
    lines.push([cell(`${a.voornaam} ${a.achternaam}`), cell(formatIban(String(a.iban))), s.uitbetaalbaar.toFixed(2).replace('.', ','), cell(`VEYR AMB ${a.code}`)].join(';'));
  }
  return new Response('\ufeff' + lines.join('\r\n') + '\r\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="veyr-uitbetaling-${ctx.now().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  });
}

async function runAction(action: string, form: FormData, ctx: Ctx): Promise<string> {
  const id = String(form.get('id') ?? '');
  const one = async (table: string) => (await ctx.store.select(table, `id=eq.${enc(id)}&select=*`))[0];
  const cfg = await loadConfig(ctx.store);

  switch (action) {
    case 'approve':
    case 'retry_code': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      const newWord = String(form.get('code_word') ?? '').trim();
      if (newWord) {
        const { buildCode, isValidCodeWord, sanitizeCodeWord } = await import('./core.ts');
        const w = sanitizeCodeWord(newWord);
        if (!isValidCodeWord(w)) return 'Codewoord: 3 tot 12 letters of cijfers.';
        const code = buildCode(w, cfg.korting_pct);
        const clash = await ctx.store.select('amb_ambassadors', `code=eq.${enc(code)}&select=id`);
        if (clash.some((c) => String(c.id) !== id)) return `${code} is al in gebruik.`;
        await ctx.store.update('amb_ambassadors', `id=eq.${enc(id)}`, { code_word: w, code, code_status: 'geen', code_fout: null });
        row.code = code;
      }
      const res = await activateAmbassador(row, cfg, ctx);
      return res.ok ? `Code ${row.code} aangemaakt in Shopify; ${row.voornaam} is actief.` : `Code aanmaken mislukt (${res.reason}). Zie de foutmelding bij de ambassador.`;
    }
    case 'reject': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      await setAmbassadorStatus(row, 'geweigerd', ctx);
      return `${row.voornaam} geweigerd.`;
    }
    case 'pause':
    case 'resume': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      await setAmbassadorStatus(row, action === 'pause' ? 'gepauzeerd' : 'actief', ctx);
      return action === 'pause' ? `${row.voornaam} gepauzeerd; de code is in Shopify gedeactiveerd.` : `${row.voornaam} weer actief.`;
    }
    case 'mark_paid': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      const due = await ctx.store.select('amb_commissions', `ambassador_id=eq.${enc(id)}&status=eq.uitbetaalbaar&select=id,bedrag`);
      const total = round2(due.reduce((s, c) => s + Number(c.bedrag), 0));
      if (!due.length || total <= 0) return 'Niets uitbetaalbaar.';
      const ref = `VEYR AMB ${row.code} ${ctx.now().toISOString().slice(0, 7)}`;
      const payout = await ctx.store.insert('amb_payouts', { ambassador_id: id, bedrag: total, iban: row.iban, referentie: ref, aantal_commissies: due.length });
      await ctx.store.update('amb_commissions', `id=in.(${due.map((c) => String(c.id)).join(',')})`, { status: 'uitbetaald', payout_id: payout.id });
      return `${eur(total)} gemarkeerd als uitbetaald aan ${row.voornaam} (${due.length} commissies).`;
    }
    case 'recalc': {
      const row = await one('amb_commissions');
      if (!row) return 'Commissie niet gevonden.';
      const updated = await recalculate(row, cfg, ctx, { refreshCosts: true });
      return `Order ${row.order_name} herberekend: ${eur(Number(updated.bedrag))} (${updated.status}).`;
    }
    case 'config': {
      const keys = ['commissie_basis', 'commissie_pct', 'korting_pct', 'wachttijd_dagen', 'min_uitbetaling_eur', 'iban_landen', 'auto_goedkeuren', 'code_eenmalig_per_klant'];
      const rows: Row[] = [];
      for (const k of keys) {
        const v = form.get(k);
        if (v != null) rows.push({ key: k, value: String(v).trim().slice(0, 100), updated_at: ctx.now().toISOString() });
      }
      await ctx.store.upsert('amb_config', rows, 'key');
      return 'Instellingen bewaard.';
    }
    default:
      return `Onbekende actie: ${action}`;
  }
}

export async function handleAdmin(req: Request, ctx: Ctx): Promise<Response> {
  const url = new URL(req.url);

  if (req.method === 'GET' && url.searchParams.get('ping') === '1') {
    await ctx.store.select('amb_config', 'select=key&limit=1');
    return new Response('ok', { headers: { 'cache-control': 'no-store' } });
  }
  if (!ctx.env.ADMIN_KEY) {
    return html(page('ADMIN_KEY ontbreekt', '<h1>ADMIN_KEY ontbreekt</h1><p>Zet het secret <code>ADMIN_KEY</code> in Supabase → Edge Functions → Secrets en herlaad deze pagina.</p>'), 503);
  }

  if (req.method === 'POST') {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return html(page('Fout', '<p>Ongeldig formulier.</p>'), 400);
    }
    const action = String(form.get('action') ?? '');
    if (action === 'login') {
      const key = String(form.get('key') ?? '');
      if (!timingSafeEqual(key, ctx.env.ADMIN_KEY)) return html(loginPage('Verkeerde sleutel.'), 401);
      return redirect('Ingelogd.', {
        'set-cookie': `${COOKIE}=${await cookieValue(key)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${COOKIE_DAYS * 86400}`,
      });
    }
    if (!(await isAuthed(req, ctx))) return html(loginPage(), 401);
    if (action === 'logout') return redirect('Uitgelogd.', { 'set-cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    try {
      return redirect(await runAction(action, form, ctx));
    } catch (e) {
      console.error('admin action failed', action, e);
      return redirect(`Actie "${action}" mislukt: ${String((e as Error).message ?? e).slice(0, 200)}`);
    }
  }

  if (req.method !== 'GET') return new Response('method not allowed', { status: 405 });
  if (!(await isAuthed(req, ctx))) return html(loginPage(), 401);
  if (url.searchParams.get('export') === 'uitbetaling') return csvPayouts(ctx);
  return html(await dashboard(ctx, url.searchParams.get('m')));
}
