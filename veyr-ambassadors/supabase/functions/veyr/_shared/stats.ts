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
  /** Link that pre-fills this ambassador's code as sponsor on the apply page. */
  invite_url: string;
  totals: { orders: number; in_wacht: number; uitbetaalbaar: number; uitbetaald: number; nazien: number; verdiend: number; eigen: number; teambonus: number };
  /** Team bonus: counts only, never who is in the team. */
  team: { direct: number; second: number; pct_direct: number; pct_second: number };
  recent: Array<{ order: string; date: string; amount: number; status: string; release: string | null; kind: 'eigen' | 'team' }>;
  payouts: Array<{ date: string; amount: number; reference: string }>;
};

export function buildPortalStats(
  amb: Row, commissions: Row[], payouts: Row[], cfg: Config, siteUrl: string, now: Date,
  team: { direct: number; second: number } = { direct: 0, second: 0 },
): PortalStats {
  const totals = { orders: 0, in_wacht: 0, uitbetaalbaar: 0, uitbetaald: 0, nazien: 0, verdiend: 0, eigen: 0, teambonus: 0 };
  for (const c of commissions) {
    const st = String(c.status);
    const bedrag = Number(c.bedrag ?? 0);
    const isTeam = Number(c.niveau ?? 0) > 0;
    if (st !== 'geannuleerd' && !isTeam) totals.orders += 1;
    if (st !== 'geannuleerd') {
      if (isTeam) totals.teambonus = round2(totals.teambonus + bedrag);
      else totals.eigen = round2(totals.eigen + bedrag);
    }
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
      kind: (Number(c.niveau ?? 0) > 0 ? 'team' : 'eigen') as 'eigen' | 'team',
    }));
  const pays = [...payouts]
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
    .slice(0, 12)
    .map((p) => ({ date: day(p.created_at), amount: Number(p.bedrag ?? 0), reference: String(p.referentie ?? '') }));
  const code = String(amb.code ?? '');
  return {
    v: 2,
    updated_at: now.toISOString(),
    code,
    status: String(amb.status),
    discount_pct: cfg.korting_pct,
    commission_basis: cfg.commissie_basis,
    commission_pct: cfg.commissie_pct,
    hold_days: cfg.wachttijd_dagen,
    min_payout: cfg.min_uitbetaling_eur,
    share_url: `${siteUrl}/discount/${encodeURIComponent(code)}?redirect=/collections/all`,
    invite_url: `${siteUrl}/pages/ambassadors?ref=${encodeURIComponent(code)}`,
    totals,
    team: { direct: team.direct, second: team.second, pct_direct: cfg.teambonus_1_pct, pct_second: cfg.teambonus_2_pct },
    recent,
    payouts: pays,
  };
}
