// Pure logic shared by the edge function's handlers (signup, webhook, admin, portal).
// No Deno- or Supabase-specific imports here, so Node 22 can run the tests
// (node --test) without a Deno toolchain.

export type Basis = 'marge' | 'netto_omzet';

export type Config = {
  /** 'marge' = % of the gross margin (price ex VAT minus cost per item);
   *  'netto_omzet' = % of the net item revenue ex VAT. */
  commissie_basis: Basis;
  /** Commission percentage, e.g. 10 for 10 %. */
  commissie_pct: number;
  /** Customer discount on the ambassador code, e.g. 10 for 10 % off. */
  korting_pct: number;
  /** Days a commission waits before it becomes payable (return window). */
  wachttijd_dagen: number;
  /** true = every sign-up gets a code immediately; false = Serhat approves first. */
  auto_goedkeuren: boolean;
  /** true = a customer can use one ambassador code only once. */
  code_eenmalig_per_klant: boolean;
  /** IBAN country prefixes that are accepted at sign-up. */
  iban_landen: string[];
  /** Minimum payable balance before a payout is offered, in EUR. */
  min_uitbetaling_eur: number;
  /** Team bonus for the sponsor of the seller, as a % of what the seller earns (e.g. 30). */
  teambonus_1_pct: number;
  /** Team bonus for the sponsor's sponsor, as a % of what the seller earns (e.g. 10). */
  teambonus_2_pct: number;
};

export const DEFAULT_CONFIG: Config = {
  commissie_basis: 'marge',
  commissie_pct: 10,
  korting_pct: 10,
  wachttijd_dagen: 14,
  auto_goedkeuren: false,
  code_eenmalig_per_klant: false,
  iban_landen: ['BE'],
  min_uitbetaling_eur: 10,
  teambonus_1_pct: 0,
  teambonus_2_pct: 0,
};

export function parseConfig(rows: Array<{ key: string; value: string }>): Config {
  const cfg: Config = { ...DEFAULT_CONFIG, iban_landen: [...DEFAULT_CONFIG.iban_landen] };
  for (const r of rows) {
    const v = (r.value ?? '').trim();
    switch (r.key) {
      case 'commissie_basis':
        if (v === 'marge' || v === 'netto_omzet') cfg.commissie_basis = v;
        break;
      case 'commissie_pct':
      case 'korting_pct':
      case 'wachttijd_dagen':
      case 'min_uitbetaling_eur':
      case 'teambonus_1_pct':
      case 'teambonus_2_pct': {
        const n = Number(v.replace(',', '.'));
        if (Number.isFinite(n) && n >= 0) cfg[r.key] = n;
        break;
      }
      case 'auto_goedkeuren':
      case 'code_eenmalig_per_klant':
        cfg[r.key] = v === 'true' || v === '1' || v === 'ja';
        break;
      case 'iban_landen': {
        const list = v.split(/[,\s]+/).map((s) => s.toUpperCase()).filter((s) => /^[A-Z]{2}$/.test(s));
        if (list.length) cfg.iban_landen = list;
        break;
      }
    }
  }
  return cfg;
}

// ---------------------------------------------------------------------------
// IBAN

const IBAN_LENGTHS: Record<string, number> = {
  AT: 20, BE: 16, BG: 22, CH: 21, CY: 28, CZ: 24, DE: 22, DK: 18, EE: 20, ES: 24, FI: 18, FR: 27,
  GB: 22, GR: 27, HR: 21, HU: 28, IE: 22, IS: 26, IT: 27, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27,
  MT: 31, NL: 18, NO: 15, PL: 28, PT: 25, RO: 24, SE: 24, SI: 19, SK: 24, SM: 27,
};

export function normalizeIban(raw: string): string {
  return (raw ?? '').replace(/[\s-]+/g, '').toUpperCase();
}

export function ibanCountry(iban: string): string {
  return normalizeIban(iban).slice(0, 2);
}

/** ISO 13616 check: rearrange, map letters to digits, mod 97 must be 1. */
export function isValidIban(raw: string): boolean {
  const iban = normalizeIban(raw);
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const expected = IBAN_LENGTHS[iban.slice(0, 2)];
  if (expected && iban.length !== expected) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const piece = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of piece) remainder = (remainder * 10 + Number(d)) % 97;
  }
  return remainder === 1;
}

/** BE68 5390 0754 7034 → BE** **** **** 7034 (only the last four digits stay). */
export function maskIban(raw: string): string {
  const iban = normalizeIban(raw);
  if (iban.length < 8) return '****';
  const masked = iban.slice(0, 2) + '*'.repeat(iban.length - 6) + iban.slice(-4);
  return masked.replace(/(.{4})(?=.)/g, '$1 ');
}

export function formatIban(raw: string): string {
  return normalizeIban(raw).replace(/(.{4})(?=.)/g, '$1 ');
}

// ---------------------------------------------------------------------------
// Discount codes

/** Letters and digits only, upper case, at most 12 characters. */
export function sanitizeCodeWord(raw: string): string {
  return (raw ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
}

/** SARAH + 10 → SARAH10. A word that already ends in the percentage is left alone. */
export function buildCode(word: string, kortingPct: number): string {
  const w = sanitizeCodeWord(word);
  const suffix = String(Math.round(kortingPct));
  return w.endsWith(suffix) && w.length > suffix.length ? w : w + suffix;
}

export function suggestCodeWord(firstName: string): string {
  return sanitizeCodeWord(firstName).slice(0, 10);
}

export function isValidCodeWord(word: string): boolean {
  return /^[A-Z0-9]{3,12}$/.test(word);
}

// ---------------------------------------------------------------------------
// Email, hashing, HMAC

export function isValidEmail(s: string): boolean {
  const v = (s ?? '').trim();
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

export function normalizeEmail(s: string): string {
  return (s ?? '').trim().toLowerCase();
}

const enc = new TextEncoder();

export async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Unguessable identifier, hex. Used for the ambassador's personal dashboard link. */
export function randomToken(bytes = 16): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function timingSafeEqual(a: string, b: string): boolean {
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  const n = Math.max(ab.length, bb.length);
  for (let i = 0; i < n; i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Shopify signs webhooks with HMAC-SHA256 over the raw body, base64 encoded. */
export async function shopifyHmac(secret: string, rawBody: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  return bytesToBase64(new Uint8Array(sig));
}

export async function verifyShopifyHmac(secret: string, rawBody: string, header: string | null): Promise<boolean> {
  if (!secret || !header) return false;
  const expected = await shopifyHmac(secret, rawBody);
  return timingSafeEqual(expected, header.trim());
}

// ---------------------------------------------------------------------------
// Commission

export type OrderLine = {
  id: number;
  variant_id: number | null;
  quantity: number;
  price: string | number;
  title?: string;
  gift_card?: boolean;
  total_discount?: string | number;
  discount_allocations?: Array<{ amount: string | number }>;
  tax_lines?: Array<{ price: string | number }>;
};

export type OrderPayload = {
  id: number;
  name?: string;
  created_at?: string;
  email?: string | null;
  contact_email?: string | null;
  customer?: { id?: number | null; email?: string | null } | null;
  discount_codes?: Array<{ code: string }>;
  taxes_included?: boolean;
  currency?: string;
  line_items: OrderLine[];
};

export type LineCalc = {
  line_id: number;
  variant_id: number | null;
  title: string;
  qty: number;
  qty_terug: number;
  netto: number;
  kostprijs: number | null;
  marge: number | null;
};

export type CommissionCalc = {
  netto_omzet: number;
  kostprijs: number | null;
  marge: number | null;
  bedrag: number;
  kost_ontbreekt: boolean;
  regels: LineCalc[];
};

export function round2(n: number): number {
  // A tiny absolute nudge keeps exact half cents (18.585 stored as 18.58499999…) from rounding down.
  return Math.round(n * 100 + 1e-9) / 100;
}

function num(v: string | number | undefined | null): number {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

export function orderCodes(order: OrderPayload): string[] {
  return (order.discount_codes ?? []).map((d) => (d.code ?? '').toUpperCase().trim()).filter(Boolean);
}

export function orderEmail(order: OrderPayload): string {
  return normalizeEmail(order.email || order.contact_email || order.customer?.email || '');
}

/**
 * Net item revenue ex VAT per line, minus cost per item, times the commission rate.
 * Shipping, taxes and gift cards never count. `refunded` maps line id → quantity refunded so far.
 */
export function berekenCommissie(
  order: OrderPayload,
  costs: Map<number, number | null>,
  cfg: Config,
  refunded: Map<number, number> = new Map(),
): CommissionCalc {
  const regels: LineCalc[] = [];
  let netto_omzet = 0;
  let kostprijs = 0;
  let marge_basis = 0;
  let kost_ontbreekt = false;
  const taxesIncluded = order.taxes_included !== false; // Belgian shop: prices include VAT

  for (const line of order.line_items ?? []) {
    if (line.gift_card) continue;
    const qty = Math.max(0, Math.floor(num(line.quantity)));
    if (qty === 0) continue;
    const qty_terug = Math.min(qty, Math.max(0, refunded.get(line.id) ?? 0));
    const remaining = qty - qty_terug;
    const factor = remaining / qty;

    const gross = num(line.price) * qty;
    const discount = line.discount_allocations?.length
      ? line.discount_allocations.reduce((s, d) => s + num(d.amount), 0)
      : num(line.total_discount);
    const tax = (line.tax_lines ?? []).reduce((s, t) => s + num(t.price), 0);
    const nettoFull = Math.max(0, gross - discount - (taxesIncluded ? tax : 0));
    const netto = round2(nettoFull * factor);

    const unit = line.variant_id != null ? costs.get(line.variant_id) : null;
    const hasCost = typeof unit === 'number' && Number.isFinite(unit);
    const lineCost = hasCost ? round2((unit as number) * remaining) : null;
    const marge = hasCost ? round2(netto - (lineCost as number)) : null;

    netto_omzet += netto;
    if (hasCost) {
      kostprijs += lineCost as number;
      marge_basis += Math.max(0, marge as number);
    } else if (remaining > 0) {
      kost_ontbreekt = true;
    }
    regels.push({ line_id: line.id, variant_id: line.variant_id ?? null, title: line.title ?? '', qty, qty_terug, netto, kostprijs: lineCost, marge });
  }

  const rate = cfg.commissie_pct / 100;
  const basisBedrag = cfg.commissie_basis === 'marge' ? marge_basis : netto_omzet;
  const bedrag = round2(Math.max(0, basisBedrag) * rate);
  const anyCost = regels.some((r) => r.kostprijs != null);

  return {
    netto_omzet: round2(netto_omzet),
    kostprijs: anyCost ? round2(kostprijs) : null,
    marge: anyCost ? round2(netto_omzet - kostprijs) : null,
    bedrag,
    kost_ontbreekt: cfg.commissie_basis === 'marge' && kost_ontbreekt,
    regels,
  };
}

// ---------------------------------------------------------------------------
// Team bonus (Serhat, 2026-12-14: 13 % of the margin for the seller, then 30 % and 10 % of
// that for the two sponsors above him). Only sales pay: signing someone up earns nothing.

/** Never deeper than this: the seller's sponsor (1) and that sponsor's sponsor (2). */
export const TEAM_LEVELS = 2;

export function teambonusPct(cfg: Config, niveau: number): number {
  if (niveau === 1) return cfg.teambonus_1_pct;
  if (niveau === 2) return cfg.teambonus_2_pct;
  return 0;
}

/** The bonus for one level: a fixed share of what the seller earns on the order. */
export function berekenTeambonus(sellerBedrag: number, cfg: Config, niveau: number): number {
  return round2(Math.max(0, sellerBedrag) * teambonusPct(cfg, niveau) / 100);
}

/**
 * The sponsors above a seller, nearest first, at most TEAM_LEVELS of them. Stops at a missing
 * link and at a loop, so a chain that points back at the seller never pays him for his own sale.
 */
export function sponsorKeten(sellerId: string, sponsorOf: (id: string) => string | null | undefined): string[] {
  const out: string[] = [];
  const seen = new Set([sellerId]);
  let cur = sponsorOf(sellerId) ?? null;
  while (cur && out.length < TEAM_LEVELS && !seen.has(cur)) {
    out.push(cur);
    seen.add(cur);
    cur = sponsorOf(cur) ?? null;
  }
  return out;
}

/** Refund payloads list refund_line_items with line_item_id + quantity. */
export function refundedQuantities(refunds: Array<{ refund_line_items?: Array<{ line_item_id: number; quantity: number }> }>): Map<number, number> {
  const m = new Map<number, number>();
  for (const r of refunds) {
    for (const li of r.refund_line_items ?? []) {
      m.set(li.line_item_id, (m.get(li.line_item_id) ?? 0) + Math.max(0, Math.floor(num(li.quantity))));
    }
  }
  return m;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

// ---------------------------------------------------------------------------
// HTTP helpers

export const ALLOWED_ORIGINS = [
  'https://veyrjewelry.com',
  'https://www.veyrjewelry.com',
  'https://nbiae0-3d.myshopify.com',
];

export function corsHeaders(origin: string | null, extraOrigins: string[] = []): Record<string, string> {
  const allowed = [...ALLOWED_ORIGINS, ...extraOrigins];
  const ok = origin && allowed.includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

export function clientIp(req: Request): string {
  const xf = req.headers.get('x-forwarded-for') ?? '';
  const first = xf.split(',')[0].trim();
  return first || req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || 'unknown';
}

export function escapeHtml(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function eur(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return '—';
  // String.fromCharCode keeps the source free of unicode escapes: the upload tooling rewrites
  // those into literal characters, which would make the deployed bytes differ from Git.
  return '€' + String.fromCharCode(0xa0) + n.toFixed(2).replace('.', ',');
}
