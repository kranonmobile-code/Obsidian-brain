// The numbers an ambassador is allowed to see, shaped once and used twice: written to
// the Shopify customer metafield for the theme page (portal.ts) and rendered directly by
// the function's own dashboard (join.ts). No IBAN, no customer emails, no other
// ambassador. Pure: no Shopify, no network, so both functions can ship it cheaply.

import { round2, type Config } from './core.ts';
import type { Row } from './db.ts';

export type PortalStats = {
  v: number;
  updated_at: string;
  code: string;
  status: string;
  discount_pct: number;
  commission_basis: string;
  commission_pct: number;
  hold_days: number;
  min_payout: number;
  share_url: string;
  totals: { orders: number; in_wacht: number; uitbetaalbaar: number; uitbetaald: number; nazien: number; verdiend: number };
  recent: Array<{ order: string; date: string; amount: number; status: string; release: string | null }>;
  payouts: Array<{ date: string; amount: number; reference: string }>;
};

export function buildPortalStats(amb: Row, commissions: Row[], payouts: Row[], cfg: Config, siteUrl: string, now: Date): PortalStats {
  const totals = { orders: 0, in_wacht: 0, uitbetaalbaar: 0, uitbetaald: 0, nazien: 0, verdiend: 0 };
  for (const c of commissions) {
    const st = String(c.status);
    const bedrag = Number(c.bedrag ?? 0);
    if (st !== 'geannuleerd') totals.orders += 1;
    if (st === 'in_wacht') totals.in_wacht = round2(totals.in_wacht + bedrag);
    if (st === 'uitbetaalbaar') totals.uitbetaalbaar = round2(totals.uitbetaalbaar + bedrag);
    if (st === 'uitbetaald') totals.uitbetaald = round2(totals.uitbetaald + bedrag);
    if (st === 'nazien') totals.nazien = round2(totals.nazien + bedrag);
  }
  totals.verdiend = round2(totals.in_wacht + totals.uitbetaalbaar + totals.uitbetaald + totals.nazien);
  const day = (v: unknown) => (v ? String(v).slice(0, 10) : '');
  const recent = [...commissions]
    .sort((a, b) => String(b.order_created_at ?? b.created_at).localeCompare(String(a.order_created_at ?? a.created_at)))
    .slice(0, 20)
    .map((c) => ({
      order: String(c.order_name ?? ''),
      date: day(c.order_created_at ?? c.created_at),
      amount: Number(c.bedrag ?? 0),
      status: String(c.status),
      release: c.status === 'in_wacht' && c.vrijgave_op ? day(c.vrijgave_op) : null,
    }));
  const pays = [...payouts]
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
    .slice(0, 12)
    .map((p) => ({ date: day(p.created_at), amount: Number(p.bedrag ?? 0), reference: String(p.referentie ?? '') }));
  const code = String(amb.code ?? '');
  return {
    v: 1,
    updated_at: now.toISOString(),
    code,
    status: String(amb.status),
    discount_pct: cfg.korting_pct,
    commission_basis: cfg.commissie_basis,
    commission_pct: cfg.commissie_pct,
    hold_days: cfg.wachttijd_dagen,
    min_payout: cfg.min_uitbetaling_eur,
    share_url: `${siteUrl}/discount/${encodeURIComponent(code)}?redirect=/collections/all`,
    totals,
    recent,
    payouts: pays,
  };
}
