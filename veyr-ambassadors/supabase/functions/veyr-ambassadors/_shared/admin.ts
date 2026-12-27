// Serhat's dashboard (…/veyr-ambassadors/admin): first-run setup, login, applications,
// ambassadors, payouts, commissions, settings, Shopify link, webhooks and order sync.
// Server-rendered HTML forms, no JavaScript required. Dutch UI.

import {
  buildCode, escapeHtml as h, eur, formatIban, isValidCodeWord, isValidEmail, maskIban, round2, sanitizeCodeWord,
  sha256Hex, timingSafeEqual,
} from './core.ts';
import { enc, type Row } from './db.ts';
import { activateAmbassador, getConfigValue, loadConfig, portalUrl, setAmbassadorStatus, setConfigValue } from './program.ts';
import { GEEN_MARGE, recalculate, syncOrders } from './webhook.ts';
import { syncPortal } from './portal.ts';
import { ShopifyAdmin, WEBHOOK_TOPICS } from './shopify.ts';
import type { Ctx } from './context.ts';

const COOKIE = 'amb_admin';
const COOKIE_DAYS = 30;
const MIN_KEY_LENGTH = 12;

// Supabase rewrites text/html to text/plain on *.supabase.co, so this page cannot be
// opened directly in a browser: it would show its own source. The storefront page
// /pages/veyr-beheer fetches this HTML and renders it, sending the key as a header
// instead of a cookie (a Strict cookie is never sent cross-site).
const ADMIN_ORIGINS = ['https://veyrjewelry.com', 'https://www.veyrjewelry.com'];
const KEY_HEADER = 'x-amb-key';

function adminCors(req: Request): Record<string, string> {
  const origin = req.headers.get('origin');
  if (!origin || !ADMIN_ORIGINS.includes(origin)) return {};
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': `content-type, ${KEY_HEADER}`,
    'access-control-max-age': '86400',
    vary: 'Origin',
  };
}

// ---------------------------------------------------------------- auth

function getCookie(req: Request, name: string): string | null {
  const raw = req.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return null;
}

function randomHex(bytes: number): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function keyHash(salt: string, key: string): Promise<string> {
  return sha256Hex(`amb-admin-key:${salt}:${key}`);
}

/** The reference the cookie is derived from: the env key, or the stored hash. Empty = not set up yet. */
async function keyReference(ctx: Ctx): Promise<string> {
  if (ctx.env.ADMIN_KEY) return `env:${ctx.env.ADMIN_KEY}`;
  const hash = await ctx.secrets.get('admin_key_hash');
  return hash ? `hash:${hash}` : '';
}

async function cookieValue(reference: string): Promise<string> {
  return sha256Hex(`amb-admin-cookie:${reference}`);
}

async function verifyKey(key: string, ctx: Ctx): Promise<boolean> {
  if (ctx.env.ADMIN_KEY) return timingSafeEqual(key, ctx.env.ADMIN_KEY);
  const hash = await ctx.secrets.get('admin_key_hash');
  const salt = await ctx.secrets.get('admin_key_salt');
  if (!hash || !salt) return false;
  return timingSafeEqual(await keyHash(salt, key), hash);
}

async function isAuthed(req: Request, ctx: Ctx): Promise<boolean> {
  const ref = await keyReference(ctx);
  if (!ref) return false;
  // The storefront page sends the key itself; a browser on another origin cannot send
  // our SameSite=Strict cookie. Both paths end at the same verifyKey.
  const headerKey = req.headers.get(KEY_HEADER);
  if (headerKey) return await verifyKey(headerKey, ctx);
  const c = getCookie(req, COOKIE);
  return !!c && timingSafeEqual(c, await cookieValue(ref));
}

async function storeNewKey(key: string, ctx: Ctx): Promise<void> {
  const salt = randomHex(16);
  await ctx.secrets.set('admin_key_salt', salt);
  await ctx.secrets.set('admin_key_hash', await keyHash(salt, key));
}

// ---------------------------------------------------------------- html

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
body{margin:0;background:#f4f2ee;color:#151515;font:15px/1.5 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif}
main{max-width:1180px;margin:0 auto;padding:20px 14px 80px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:32px 0 10px;letter-spacing:.04em;text-transform:uppercase;color:#6b1f18}h3{font-size:15px;margin:18px 0 8px}
.muted{color:#666}.msg{background:#151515;color:#fff;padding:10px 14px;border-radius:8px;margin:16px 0}
table{border-collapse:collapse;width:100%;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.06)}
th,td{padding:8px 10px;text-align:left;vertical-align:top;border-bottom:1px solid #eee;font-size:13px}th{background:#faf8f4;font-weight:600}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
form.inline{display:inline}button,input[type=submit]{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #bbb;background:#fff;cursor:pointer;min-height:40px}
button.primary{background:#8c2820;border-color:#8c2820;color:#fff}button.warn{border-color:#c77}
.tag{display:inline-block;padding:1px 8px;border-radius:99px;font-size:12px;background:#eee;white-space:nowrap}
.tag.actief,.tag.uitbetaalbaar{background:#dff3e3}.tag.aangevraagd,.tag.in_wacht{background:#fdf1cf}.tag.nazien,.tag.fout,.tag.conflict{background:#fbd9d3}.tag.uitbetaald,.tag.aangemaakt{background:#dde9f7}.tag.geannuleerd,.tag.geweigerd,.tag.gepauzeerd{background:#e6e6e6;color:#666}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}.card{background:#fff;border-radius:10px;padding:14px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.card b{display:block;font-size:22px}label{display:block;margin:8px 0 2px;font-size:12px;color:#444}
input[type=text],input[type=number],input[type=password],input[type=email],select{font:inherit;padding:9px 10px;border:1px solid #bbb;border-radius:8px;width:100%;box-sizing:border-box;min-height:40px}
.cfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;max-width:960px}
.ok{color:#1b7a3a}.bad{color:#b3261e}code{background:#eee;padding:0 4px;border-radius:4px;word-break:break-all}
small{font-size:12px}ul.check{margin:0;padding-left:18px}ul.check li{margin:4px 0}
.actions form{margin:2px 0}
@media(max-width:640px){th,td{padding:6px 8px;font-size:12.5px}main{padding:14px 10px 60px}h1{font-size:20px}}
`;

function page(title: string, body: string): string {
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${h(title)}</title><style>${CSS}</style></head><body><main>${body}</main></body></html>`;
}

function loginPage(error = ''): string {
  return page('VEYR Ambassadors — inloggen', `
    <h1>VEYR Ambassadors</h1><p class="muted">Beheer. Voer je beheersleutel in.</p>
    ${error ? `<p class="msg">${h(error)}</p>` : ''}
    <form method="post" style="max-width:380px"><input type="hidden" name="action" value="login">
      <label for="key">Beheersleutel</label><input id="key" type="password" name="key" autocomplete="current-password" required>
      <p><button class="primary" type="submit">Inloggen</button></p></form>`);
}

function setupPage(ctx: Ctx, error = '', values: Record<string, string> = {}): string {
  return page('VEYR Ambassadors — eerste installatie', `
    <h1>VEYR Ambassadors — eerste installatie</h1>
    <p class="muted">Er is nog geen beheersleutel. Wie de app-gegevens van deze winkel heeft, mag hem instellen: ze worden live gecontroleerd tegen <code>${h(ctx.env.SHOPIFY_SHOP)}</code>.</p>
    ${error ? `<p class="msg">${h(error)}</p>` : ''}
    <form method="post" style="max-width:560px"><input type="hidden" name="action" value="setup">
      <h3>1. App in het Dev Dashboard</h3>
      <p class="muted"><small>Ga naar <code>dev.shopify.com</code> → je app. Onder <b>Versions</b> zet je de scopes <code>write_discounts</code>, <code>read_discounts</code>, <code>read_products</code>, <code>read_inventory</code>, <code>write_customers</code>, <code>read_customers</code>, <code>read_orders</code> en klik je op <b>Release</b>. Daarna op <b>Home</b> → <b>Install app</b> op deze winkel. De twee waarden hieronder staan onder <b>Settings</b> bij Inloggegevens.</small></p>
      <label for="ci">Klant-ID (Client ID)</label><input id="ci" type="text" name="client_id" autocomplete="off" required value="${h(values.client_id ?? '')}">
      <label for="cs">Geheim (Client secret, <code>shpss_…</code>)</label><input id="cs" type="password" name="client_secret" autocomplete="off" required>
      <p class="muted"><small>Dit geheim ondertekent ook je webhooks; je hoeft verder niets te kopiëren.</small></p>
      <h3>2. Jouw beheersleutel</h3>
      <p class="muted"><small>Minstens ${MIN_KEY_LENGTH} tekens; bewaar hem in je wachtwoordmanager. Hij wordt alleen als hash opgeslagen.</small></p>
      <label for="k1">Nieuwe beheersleutel</label><input id="k1" type="password" name="key" autocomplete="new-password" required minlength="${MIN_KEY_LENGTH}">
      <label for="k2">Nog eens</label><input id="k2" type="password" name="key2" autocomplete="new-password" required minlength="${MIN_KEY_LENGTH}">
      <p><button class="primary" type="submit">Controleren en opslaan</button></p></form>`);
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

type Saldo = { orders: number; in_wacht: number; uitbetaalbaar: number; nazien: number; uitbetaald: number };
const EMPTY: Saldo = { orders: 0, in_wacht: 0, uitbetaalbaar: 0, nazien: 0, uitbetaald: 0 };

function saldi(commissions: Row[]): Map<string, Saldo> {
  const m = new Map<string, Saldo>();
  for (const c of commissions) {
    const id = String(c.ambassador_id);
    const s = m.get(id) ?? { ...EMPTY };
    const bedrag = Number(c.bedrag ?? 0);
    const st = String(c.status);
    if (st !== 'geannuleerd' && !Number(c.niveau ?? 0)) s.orders += 1;
    if (st === 'in_wacht') s.in_wacht = round2(s.in_wacht + bedrag);
    if (st === 'uitbetaalbaar') s.uitbetaalbaar = round2(s.uitbetaalbaar + bedrag);
    if (st === 'nazien') s.nazien = round2(s.nazien + bedrag);
    if (st === 'uitbetaald') s.uitbetaald = round2(s.uitbetaald + bedrag);
    m.set(id, s);
  }
  return m;
}

// ---------------------------------------------------------------- dashboard

async function shopifyStatus(ctx: Ctx): Promise<{ ok: boolean; text: string; hooks: Array<{ topic: string; ok: boolean }> }> {
  const shopify = await ctx.shopify();
  if (!shopify) return { ok: false, text: 'Nog geen app-gegevens ingesteld', hooks: WEBHOOK_TOPICS.map((t) => ({ topic: t, ok: false })) };
  try {
    const info = await shopify.shopInfo();
    const domainOk = info.myshopifyDomain.toLowerCase() === ctx.env.SHOPIFY_SHOP.toLowerCase();
    let hooks: Array<{ topic: string; ok: boolean }> = WEBHOOK_TOPICS.map((t) => ({ topic: t, ok: false }));
    try {
      const list = await shopify.listWebhooks();
      const target = `${ctx.functionUrl}/webhook`;
      hooks = WEBHOOK_TOPICS.map((t) => ({ topic: t, ok: list.some((w) => w.topic === t && w.callbackUrl === target) }));
    } catch (e) {
      return { ok: domainOk, text: `Verbinding werkt (${info.name}), maar webhooks lezen mislukt: ${String((e as Error).message).slice(0, 160)}`, hooks };
    }
    return { ok: domainOk, text: domainOk ? `Verbinding werkt: ${info.name} (${info.myshopifyDomain})` : `De app hoort bij ${info.myshopifyDomain}, niet bij ${ctx.env.SHOPIFY_SHOP}`, hooks };
  } catch (e) {
    return { ok: false, text: `Verbinding werkt niet: ${String((e as Error).message).slice(0, 240)}`, hooks: WEBHOOK_TOPICS.map((t) => ({ topic: t, ok: false })) };
  }
}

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
  const notifyEmail = await getConfigValue(ctx.store, 'notify_email');
  const lastSync = await getConfigValue(ctx.store, 'last_sync_at');
  const shop = await shopifyStatus(ctx);
  const signingSource = (await ctx.secrets.source('shopify_client_secret')) !== 'none'
    ? await ctx.secrets.source('shopify_client_secret')
    : await ctx.secrets.source('shopify_webhook_secret');
  const resendSource = await ctx.secrets.source('resend_api_key');
  const byId = new Map(ambassadors.map((a) => [String(a.id), a]));
  const sal = saldi(commissions);
  const aanvragen = ambassadors.filter((a) => a.status === 'aangevraagd');
  const actief = ambassadors.filter((a) => a.status !== 'aangevraagd');
  const totalPayable = round2([...sal.values()].reduce((s, x) => s + x.uitbetaalbaar, 0));
  const due = actief.filter((a) => (sal.get(String(a.id)) ?? EMPTY).uitbetaalbaar >= cfg.min_uitbetaling_eur && (sal.get(String(a.id)) ?? EMPTY).uitbetaalbaar > 0);

  const check = (ok: boolean, label: string, hint: string) => `<li class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${h(label)}${ok ? '' : ` — <small>${h(hint)}</small>`}</li>`;
  const allHooks = shop.hooks.every((x) => x.ok);
  const setup = `<ul class="check">
    ${check(shop.ok, shop.text, 'vul klant-ID en geheim in bij Koppeling')}
    ${check(signingSource !== 'none', 'Webhook-ondertekening (client secret) ingesteld', 'vul het geheim in bij Koppeling; zonder dat geheim worden orders niet verwerkt')}
    ${check(allHooks, 'Webhooks geregistreerd: ' + shop.hooks.map((x) => `${x.topic.toLowerCase()} ${x.ok ? '✓' : '✗'}`).join(' · '), 'klik op "Webhooks registreren"')}
    ${check(events.length > 0, 'Al minstens één webhook ontvangen', 'komt vanzelf bij de eerste betaalde order; test met een eigen order')}
    ${check(resendSource !== 'none', 'E-mail (Resend) ingesteld', 'zonder Resend gaan er geen mails uit; ambassadors zien hun code op het scherm en in hun dashboard')}
    ${check(!!notifyEmail, 'Melding bij nieuwe aanvraag naar ' + (notifyEmail || '…'), 'vul een e-mailadres in bij Koppeling (werkt alleen met Resend)')}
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
    <div><label>Teambonus sponsor (% van wat de verkoper verdient; 0 = uit)</label><input type="number" step="1" min="0" max="50" name="teambonus_1_pct" value="${cfg.teambonus_1_pct}"></div>
    <div><label>Teambonus tweede lijn (% van wat de verkoper verdient; 0 = uit)</label><input type="number" step="1" min="0" max="50" name="teambonus_2_pct" value="${cfg.teambonus_2_pct}"></div>
    <div><label>IBAN-landen (komma-gescheiden)</label><input type="text" name="iban_landen" value="${h(cfg.iban_landen.join(','))}"></div>
    <div><label>Automatisch goedkeuren</label><select name="auto_goedkeuren"><option value="false"${!cfg.auto_goedkeuren ? ' selected' : ''}>Nee — ik keur elke aanvraag goed</option><option value="true"${cfg.auto_goedkeuren ? ' selected' : ''}>Ja — code meteen bij inschrijving</option></select></div>
    <div><label>Code één keer per klant</label><select name="code_eenmalig_per_klant"><option value="false"${!cfg.code_eenmalig_per_klant ? ' selected' : ''}>Nee — herhaalaankopen tellen mee</option><option value="true"${cfg.code_eenmalig_per_klant ? ' selected' : ''}>Ja (alleen nieuwe codes)</option></select></div>
    </div><p><button class="primary" type="submit">Instellingen bewaren</button> <small class="muted">Klantkorting en "één keer per klant" gelden voor codes die hierna worden aangemaakt; bestaande codes wijzig je in Shopify → Kortingen.</small></p></form>`;

  const linkForm = `<form method="post"><input type="hidden" name="action" value="koppeling"><div class="cfg">
    <div><label>Klant-ID (leeg = ongewijzigd)</label><input type="text" name="client_id" autocomplete="off"></div>
    <div><label>Geheim / client secret (leeg = ongewijzigd)</label><input type="password" name="client_secret" autocomplete="off"></div>
    <div><label>Resend API-sleutel (leeg = ongewijzigd)</label><input type="password" name="resend_key" autocomplete="off"></div>
    <div><label>Jouw e-mail voor meldingen</label><input type="email" name="notify_email" value="${h(notifyEmail)}"></div>
    </div><p><button class="primary" type="submit">Koppeling bewaren</button></p></form>
    <p>${btn('webhooks', '', 'Webhooks registreren / controleren')} ${btn('sync', '', lastSync ? `Orders synchroniseren (sinds ${dt(lastSync)})` : 'Orders synchroniseren (laatste 60 dagen)')} ${btn('portal_all', '', 'Alle ambassador-dashboards bijwerken')}</p>
    <p class="muted"><small><b>Deel deze link met kandidaten:</b> <code>${h(ctx.env.JOIN_URL)}</code> — die pagina werkt zonder dat er iets aan het thema gepubliceerd is. Elke ambassador krijgt daarna een eigen dashboardlink (hierboven per rij).<br>Webhook-URL: <code>${h(ctx.functionUrl)}/webhook</code> · JSON-inschrijving voor de themasectie: <code>${h(ctx.functionUrl)}/signup</code> · Ambassador-dashboard: <code>${h(ctx.env.PORTAL_URL)}?k=&lt;token&gt;</code></small></p>
    <h3>Beheersleutel wijzigen</h3>
    <form method="post" style="max-width:420px"><input type="hidden" name="action" value="admin_key">
      <label>Huidige sleutel</label><input type="password" name="current" autocomplete="current-password" required>
      <label>Nieuwe sleutel (min. ${MIN_KEY_LENGTH} tekens)</label><input type="password" name="key" autocomplete="new-password" required minlength="${MIN_KEY_LENGTH}">
      <label>Nog eens</label><input type="password" name="key2" autocomplete="new-password" required minlength="${MIN_KEY_LENGTH}">
      <p><button type="submit">Sleutel wijzigen</button></p></form>`;

  const aanvraagRows = aanvragen.map((a) => `<tr>
    <td>${dt(a.created_at)}</td><td>${h(a.voornaam)} ${h(a.achternaam)}<br><small>${h(a.email)}</small>${a.instagram ? `<br><small>@${h(a.instagram)}</small>` : ''}</td>
    <td><code>${h(a.code)}</code>${a.code_fout ? `<br><small class="bad">${h(a.code_fout)}</small>` : ''}${a.portal_token ? `<br><small class="muted">link: <code>${h(portalUrl(ctx, String(a.portal_token)))}</code></small>` : ''}</td>
    <td>${h(maskIban(String(a.iban)))}</td>
    <td class="actions">${btn('approve', String(a.id), a.code_status === 'conflict' ? 'Code opnieuw proberen' : 'Goedkeuren + code maken', 'primary')} ${btn('reject', String(a.id), 'Weigeren', 'warn')}
      ${a.code_status === 'conflict' ? `<form class="inline" method="post"><input type="hidden" name="action" value="approve"><input type="hidden" name="id" value="${h(a.id)}"><input type="text" name="code_word" placeholder="ander codewoord" style="width:150px;display:inline-block"> <button type="submit">Met nieuw woord</button></form>` : ''}</td></tr>`).join('');

  const ambRows = actief.map((a) => {
    const s = sal.get(String(a.id)) ?? EMPTY;
    const canPay = s.uitbetaalbaar >= cfg.min_uitbetaling_eur && s.uitbetaalbaar > 0;
    const portal = a.portal_fout ? `<small class="bad">metafield: ${h(a.portal_fout)}</small>` : a.portal_synced_at ? `<small class="ok">metafield ${dt(a.portal_synced_at)}</small>` : '<small class="muted">metafield nog niet gevuld</small>';
    // The personal link to this ambassador's dashboard: stuur hem door per mail of DM.
    const link = a.portal_token ? `<br><small class="muted">link: <code>${h(portalUrl(ctx, String(a.portal_token)))}</code></small>` : '';
    const sponsor = a.sponsor_id ? byId.get(String(a.sponsor_id)) : null;
    const team = ambassadors.filter((x) => String(x.sponsor_id ?? '') === String(a.id) && x.status === 'actief').length;
    const teamLine = `<br><small class="muted">sponsor: ${sponsor ? `<code>${h(sponsor.code)}</code>` : '—'} · team: ${team}</small>`;
    const sponsorForm = btn('set_sponsor', String(a.id), 'Sponsor instellen', '', `<input type="text" name="sponsor_code" placeholder="code of leeg" size="9" value="${h(sponsor?.code ?? '')}"> `);
    return `<tr>
      <td>${h(a.voornaam)} ${h(a.achternaam)}<br><small>${h(a.email)}</small>${a.instagram ? `<br><small>@${h(a.instagram)}</small>` : ''}<br>${portal}${link}</td>
      <td><code>${h(a.code)}</code><br>${tag(a.code_status)}${a.code_fout ? `<br><small class="bad">${h(a.code_fout)}</small>` : ''}${teamLine}</td>
      <td>${tag(a.status)}</td>
      <td class="num">${s.orders}</td><td class="num">${eur(s.in_wacht)}</td><td class="num"><b>${eur(s.uitbetaalbaar)}</b></td><td class="num">${s.nazien ? eur(s.nazien) : '—'}</td><td class="num">${eur(s.uitbetaald)}</td>
      <td class="actions">${a.status === 'actief' ? btn('pause', String(a.id), 'Pauzeren') : a.status === 'gepauzeerd' ? btn('resume', String(a.id), 'Activeren') : ''}
        ${a.code_status !== 'aangemaakt' && a.status !== 'geweigerd' ? btn('retry_code', String(a.id), 'Code opnieuw maken') : ''}
        ${a.status !== 'geweigerd' ? btn('portal', String(a.id), 'Dashboard bijwerken') : ''}
        ${canPay ? btn('mark_paid', String(a.id), `Markeer ${eur(s.uitbetaalbaar)} als uitbetaald`, 'primary') : ''}
        ${a.status !== 'geweigerd' ? sponsorForm : ''}</td></tr>`;
  }).join('');

  const dueRows = due.map((a) => {
    const s = sal.get(String(a.id)) ?? EMPTY;
    return `<tr><td>${h(a.voornaam)} ${h(a.achternaam)}</td><td><code>${h(formatIban(String(a.iban)))}</code></td><td class="num"><b>${eur(s.uitbetaalbaar)}</b></td><td><code>VEYR AMB ${h(a.code)}</code></td></tr>`;
  }).join('');

  const comRows = commissions.slice(0, 300).map((c) => {
    const a = byId.get(String(c.ambassador_id));
    const niveau = Number(c.niveau ?? 0);
    const soort = niveau === 0 ? '' : `<br><small class="muted">teambonus ${niveau === 1 ? 'sponsor' : 'tweede lijn'} (${Number(c.pct)} %)</small>`;
    return `<tr><td>${h(c.order_name)}<br><small>${dt(c.order_created_at)}</small></td>
      <td>${a ? `${h(a.voornaam)} ${h(a.achternaam)}` : '?'}<br><code>${h(c.code)}</code>${soort}</td>
      <td class="num">${eur(Number(c.netto_omzet))}</td><td class="num">${c.kostprijs == null ? '—' : eur(Number(c.kostprijs))}</td><td class="num">${c.marge == null ? '—' : eur(Number(c.marge))}</td>
      <td class="num"><b>${eur(Number(c.bedrag))}</b>${Number(c.terugbetaald) > 0 ? `<br><small class="bad">−${eur(Number(c.terugbetaald))} verrekenen</small>` : ''}</td>
      <td>${tag(c.status)}${c.status === 'in_wacht' ? `<br><small>vrij op ${dt(c.vrijgave_op)}</small>` : ''}${c.reden ? `<br><small class="muted">${h(c.reden)}</small>` : ''}</td>
      <td>${c.status !== 'uitbetaald' && (c.status !== 'geannuleerd' || c.reden === GEEN_MARGE) ? btn('recalc', String(c.id), 'Herbereken') : ''}</td></tr>`;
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

    <h2>Controle</h2>
    <div class="grid"><div class="card">${setup}</div><div class="card" style="grid-column:span 2"><small class="muted">Laatste webhooks</small>${eventsTable}</div></div>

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

    <h2>Koppeling</h2>
    ${linkForm}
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
  return new Response(String.fromCharCode(0xfeff) + lines.join('\r\n') + '\r\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="veyr-uitbetaling-${ctx.now().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  });
}

// ---------------------------------------------------------------- actions

async function validateCredentials(clientId: string, clientSecret: string, ctx: Ctx): Promise<{ ok: boolean; text: string }> {
  try {
    const probe = ShopifyAdmin.fromCredentials(ctx.env.SHOPIFY_SHOP, { clientId, clientSecret }, ctx.env.SHOPIFY_API_VERSION, ctx.fetchImpl ?? fetch);
    const info = await probe.shopInfo();
    if (info.myshopifyDomain.toLowerCase() !== ctx.env.SHOPIFY_SHOP.toLowerCase()) {
      return { ok: false, text: `Deze app hoort bij ${info.myshopifyDomain}, niet bij ${ctx.env.SHOPIFY_SHOP}.` };
    }
    return { ok: true, text: `Verbinding gecontroleerd: ${info.name}.` };
  } catch (e) {
    return { ok: false, text: String((e as Error).message ?? e).slice(0, 300) };
  }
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
        const w = sanitizeCodeWord(newWord);
        if (!isValidCodeWord(w)) return 'Codewoord: 3 tot 12 letters of cijfers.';
        const code = buildCode(w, cfg.korting_pct);
        const clash = await ctx.store.select('amb_ambassadors', `code=eq.${enc(code)}&select=id`);
        if (clash.some((c) => String(c.id) !== id)) return `${code} is al in gebruik.`;
        await ctx.store.update('amb_ambassadors', `id=eq.${enc(id)}`, { code_word: w, code, code_status: 'geen', code_fout: null, shopify_discount_id: null });
        row.code = code;
        row.code_status = 'geen';
        row.shopify_discount_id = null;
      }
      const res = await activateAmbassador(row, cfg, ctx);
      return res.ok ? `Code ${row.code} staat in Shopify; ${row.voornaam} is actief en heeft een dashboard.` : `Code aanmaken mislukt (${res.reason}). Zie de foutmelding bij de ambassador.`;
    }
    case 'reject': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      await setAmbassadorStatus(row, 'geweigerd', cfg, ctx);
      return `${row.voornaam} geweigerd.`;
    }
    case 'pause':
    case 'resume': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      await setAmbassadorStatus(row, action === 'pause' ? 'gepauzeerd' : 'actief', cfg, ctx);
      return action === 'pause' ? `${row.voornaam} gepauzeerd; de code is in Shopify gedeactiveerd.` : `${row.voornaam} weer actief.`;
    }
    case 'portal': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      const r = await syncPortal(id, cfg, ctx);
      return r.ok ? `Dashboard van ${row.voornaam} bijgewerkt.` : `Dashboard bijwerken mislukt: ${r.reason}`;
    }
    case 'portal_all': {
      const rows = await ctx.store.select('amb_ambassadors', 'status=in.(actief,gepauzeerd)&select=id,voornaam');
      let ok = 0;
      const bad: string[] = [];
      for (const r of rows) {
        const res = await syncPortal(String(r.id), cfg, ctx);
        if (res.ok) ok += 1;
        else bad.push(`${r.voornaam}: ${res.reason}`);
      }
      return `${ok} dashboard(s) bijgewerkt.${bad.length ? ' Mislukt: ' + bad.join('; ') : ''}`;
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
      await syncPortal(id, cfg, ctx);
      return `${eur(total)} gemarkeerd als uitbetaald aan ${row.voornaam} (${due.length} commissies).`;
    }
    case 'set_sponsor': {
      const row = await one('amb_ambassadors');
      if (!row) return 'Ambassador niet gevonden.';
      const code = String(form.get('sponsor_code') ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!code) {
        await ctx.store.update('amb_ambassadors', `id=eq.${enc(id)}`, { sponsor_id: null });
        return `${row.voornaam} heeft geen sponsor meer. Bestaande teambonussen blijven staan.`;
      }
      const sponsor = (await ctx.store.select('amb_ambassadors', `code=eq.${enc(code)}&select=id,sponsor_id,voornaam`))[0];
      if (!sponsor) return `Geen ambassador met code ${code}.`;
      // No loops: the new sponsor may not be this ambassador or anyone in his own team below him.
      let cur: string | null = String(sponsor.id);
      for (let i = 0; cur && i < 50; i++) {
        if (cur === id) return 'Dat maakt een kring: deze sponsor zit zelf in het team eronder.';
        const up: Row | undefined = (await ctx.store.select('amb_ambassadors', `id=eq.${enc(cur)}&select=sponsor_id`))[0];
        cur = up?.sponsor_id ? String(up.sponsor_id) : null;
      }
      await ctx.store.update('amb_ambassadors', `id=eq.${enc(id)}`, { sponsor_id: sponsor.id });
      return `${row.voornaam} valt nu onder ${sponsor.voornaam} (${code}). Geldt voor orders vanaf nu.`;
    }
    case 'recalc': {
      const row = await one('amb_commissions');
      if (!row) return 'Commissie niet gevonden.';
      const updated = await recalculate(row, cfg, ctx, { refreshCosts: true });
      return `Order ${row.order_name} herberekend: ${eur(Number(updated.bedrag))} (${updated.status}).`;
    }
    case 'config': {
      const keys = ['commissie_basis', 'commissie_pct', 'korting_pct', 'wachttijd_dagen', 'min_uitbetaling_eur', 'iban_landen', 'auto_goedkeuren', 'code_eenmalig_per_klant', 'teambonus_1_pct', 'teambonus_2_pct'];
      const rows: Row[] = [];
      for (const k of keys) {
        const v = form.get(k);
        if (v != null) rows.push({ key: k, value: String(v).trim().slice(0, 100), updated_at: ctx.now().toISOString() });
      }
      await ctx.store.upsert('amb_config', rows, 'key');
      return 'Instellingen bewaard.';
    }
    case 'koppeling': {
      const notes: string[] = [];
      const clientId = String(form.get('client_id') ?? '').trim();
      const clientSecret = String(form.get('client_secret') ?? '').trim();
      if (clientId || clientSecret) {
        const id = clientId || (await ctx.secrets.get('shopify_client_id'));
        const sec = clientSecret || (await ctx.secrets.get('shopify_client_secret'));
        if (!id || !sec) return 'Vul zowel het klant-ID als het geheim in; los van elkaar kan Shopify geen token geven.';
        const v = await validateCredentials(id, sec, ctx);
        if (!v.ok) return v.text;
        await ctx.secrets.set('shopify_client_id', id);
        await ctx.secrets.set('shopify_client_secret', sec);
        notes.push(v.text);
      }
      const resend = String(form.get('resend_key') ?? '').trim();
      if (resend) {
        await ctx.secrets.set('resend_api_key', resend);
        notes.push('Resend-sleutel opgeslagen.');
      }
      const notify = String(form.get('notify_email') ?? '').trim().toLowerCase();
      if (notify && !isValidEmail(notify)) return 'Het meldingsadres is geen geldig e-mailadres.';
      await setConfigValue(ctx.store, 'notify_email', notify, ctx.now());
      notes.push(notify ? `Meldingen naar ${notify}.` : 'Geen meldingsadres.');
      return notes.join(' ');
    }
    case 'admin_key': {
      const current = String(form.get('current') ?? '');
      const key = String(form.get('key') ?? '');
      const key2 = String(form.get('key2') ?? '');
      if (!(await verifyKey(current, ctx))) return 'De huidige sleutel klopt niet.';
      if (key.length < MIN_KEY_LENGTH) return `De nieuwe sleutel moet minstens ${MIN_KEY_LENGTH} tekens hebben.`;
      if (key !== key2) return 'De twee nieuwe sleutels verschillen.';
      if (ctx.env.ADMIN_KEY) return 'De sleutel staat als omgevingsvariabele ADMIN_KEY in Supabase; wijzig hem daar.';
      await storeNewKey(key, ctx);
      return 'Beheersleutel gewijzigd; log opnieuw in.';
    }
    case 'webhooks': {
      const shopify = await ctx.shopify();
      if (!shopify) return 'Nog geen app-gegevens: vul klant-ID en geheim eerst in bij Koppeling.';
      const target = `${ctx.functionUrl}/webhook`;
      const list = await shopify.listWebhooks();
      const made: string[] = [];
      for (const topic of WEBHOOK_TOPICS) {
        if (list.some((w) => w.topic === topic && w.callbackUrl === target)) continue;
        await shopify.createWebhook(topic, target);
        made.push(topic.toLowerCase());
      }
      return made.length ? `Webhooks geregistreerd: ${made.join(', ')}.` : 'Alle drie de webhooks stonden al goed.';
    }
    case 'sync': {
      const last = await getConfigValue(ctx.store, 'last_sync_at');
      const since = last ? new Date(new Date(last).getTime() - 2 * 86400_000) : new Date(ctx.now().getTime() - 60 * 86400_000);
      const r = await syncOrders(ctx, since.toISOString());
      await setConfigValue(ctx.store, 'last_sync_at', ctx.now().toISOString(), ctx.now());
      return `Orders gesynchroniseerd sinds ${dt(since)}: ${r.scanned} bekeken, ${r.withCode} met een code, ${r.processed} commissies aangemaakt of bijgewerkt, ${r.skipped} overgeslagen.${r.errors.length ? ' Fouten: ' + r.errors.join('; ') : ''}`;
    }
    default:
      return `Onbekende actie: ${action}`;
  }
}

export async function handleAdmin(req: Request, ctx: Ctx): Promise<Response> {
  const url = new URL(req.url);
  const cors = adminCors(req);
  const page2 = (body: string, status = 200, extra: Record<string, string> = {}) => html(body, status, { ...cors, ...extra });
  // When the key arrives as a header there is no cookie and no redirect to follow:
  // answer the action straight away with the refreshed dashboard.
  const viaHeader = !!req.headers.get(KEY_HEADER);

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

  if (req.method === 'GET' && url.searchParams.get('ping') === '1') {
    await ctx.store.select('amb_config', 'select=key&limit=1');
    return new Response('ok', { headers: { 'cache-control': 'no-store' } });
  }

  const reference = await keyReference(ctx);
  const needsSetup = !reference;

  if (req.method === 'POST') {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return html(page('Fout', '<p>Ongeldig formulier.</p>'), 400);
    }
    const action = String(form.get('action') ?? '');

    if (action === 'setup') {
      if (!needsSetup) return page2(page('Al ingesteld', '<h1>Al ingesteld</h1><p>Er bestaat al een beheersleutel. Ververs deze pagina en log in.</p>'), 403);
      const clientId = String(form.get('client_id') ?? '').trim();
      const clientSecret = String(form.get('client_secret') ?? '').trim();
      const key = String(form.get('key') ?? '');
      const key2 = String(form.get('key2') ?? '');
      const back = { client_id: clientId };
      if (key.length < MIN_KEY_LENGTH) return page2(setupPage(ctx, `De beheersleutel moet minstens ${MIN_KEY_LENGTH} tekens hebben.`, back), 400);
      if (key !== key2) return page2(setupPage(ctx, 'De twee sleutels verschillen.', back), 400);
      if (!clientId || !clientSecret) return page2(setupPage(ctx, 'Vul zowel het klant-ID als het geheim in.', back), 400);
      const v = await validateCredentials(clientId, clientSecret, ctx);
      if (!v.ok) return page2(setupPage(ctx, v.text, back), 401);
      await ctx.secrets.set('shopify_client_id', clientId);
      await ctx.secrets.set('shopify_client_secret', clientSecret);
      await storeNewKey(key, ctx);
      const msg = `${v.text} Beheersleutel ingesteld. Registreer nu de webhooks bij Koppeling.`;
      if (viaHeader) return page2(await dashboard(ctx, msg));
      const ref = await keyReference(ctx);
      return redirect(msg, {
        'set-cookie': `${COOKIE}=${await cookieValue(ref)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${COOKIE_DAYS * 86400}`,
      });
    }
    if (needsSetup) return page2(setupPage(ctx), 401);

    if (action === 'login') {
      const key = String(form.get('key') ?? '');
      if (!(await verifyKey(key, ctx))) return page2(loginPage('Verkeerde sleutel.'), 401);
      if (viaHeader) return page2(await dashboard(ctx, 'Ingelogd.'));
      return redirect('Ingelogd.', {
        'set-cookie': `${COOKIE}=${await cookieValue(reference)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${COOKIE_DAYS * 86400}`,
      });
    }
    if (!(await isAuthed(req, ctx))) return page2(loginPage(), 401);
    if (action === 'logout') {
      if (viaHeader) return page2(loginPage('Uitgelogd.'), 401);
      return redirect('Uitgelogd.', { 'set-cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    }
    let msg: string;
    try {
      msg = await runAction(action, form, ctx);
    } catch (e) {
      console.error('admin action failed', action, e);
      msg = `Actie "${action}" mislukt: ${String((e as Error).message ?? e).slice(0, 200)}`;
    }
    return viaHeader ? page2(await dashboard(ctx, msg)) : redirect(msg);
  }

  if (req.method !== 'GET') return new Response('method not allowed', { status: 405, headers: cors });
  if (needsSetup) return page2(setupPage(ctx));
  if (!(await isAuthed(req, ctx))) return page2(loginPage(), 401);
  if (url.searchParams.get('export') === 'uitbetaling') {
    const res = await csvPayouts(ctx);
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  }
  return page2(await dashboard(ctx, url.searchParams.get('m')));
}
