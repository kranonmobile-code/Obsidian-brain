-- VEYR Ambassadors: team bonus (Serhat, 2026-12-14).
-- The seller earns a % of the margin; the ambassador who invited him earns
-- teambonus_1_pct of what the seller earns, and the one above that teambonus_2_pct.
-- Never deeper than two levels. Signing someone up earns nothing by itself.
--
-- Additive and safe to run before the code: existing rows become niveau 0 (the seller),
-- nobody has a sponsor yet, and both bonus rates start at 0 (off) until Serhat turns
-- them on in the admin page.

alter table public.amb_ambassadors
  add column if not exists sponsor_id uuid references public.amb_ambassadors (id) on delete set null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'amb_ambassadors_sponsor_not_self') then
    alter table public.amb_ambassadors
      add constraint amb_ambassadors_sponsor_not_self check (sponsor_id is null or sponsor_id <> id);
  end if;
end $$;

create index if not exists amb_ambassadors_sponsor_idx on public.amb_ambassadors (sponsor_id);

alter table public.amb_commissions
  add column if not exists niveau smallint not null default 0,
  add column if not exists bron_commissie_id uuid references public.amb_commissions (id) on delete set null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'amb_commissions_niveau_check') then
    alter table public.amb_commissions
      add constraint amb_commissions_niveau_check check (niveau between 0 and 2);
  end if;
end $$;

-- One row per order and level instead of one row per order (live name measured 2026-12-14).
alter table public.amb_commissions drop constraint if exists amb_commissions_order_id_key;

create unique index if not exists amb_commissions_order_niveau_key on public.amb_commissions (order_id, niveau);

insert into public.amb_config (key, value)
values ('teambonus_1_pct', '0'), ('teambonus_2_pct', '0')
on conflict (key) do nothing;

-- Balance view for Supabase Studio: count only own sales as orders, and show the team bonus apart.
create or replace view public.amb_v_saldo
with (security_invoker = true) as
select
  a.id,
  a.voornaam,
  a.achternaam,
  a.email,
  a.code,
  a.status,
  a.iban,
  count(c.id) filter (where c.status <> 'geannuleerd' and c.niveau = 0) as orders,
  coalesce(sum(c.bedrag) filter (where c.status = 'in_wacht'), 0) as in_wacht,
  coalesce(sum(c.bedrag) filter (where c.status = 'uitbetaalbaar'), 0) as uitbetaalbaar,
  coalesce(sum(c.bedrag) filter (where c.status = 'nazien'), 0) as nazien,
  coalesce(sum(c.bedrag) filter (where c.status = 'uitbetaald'), 0) as uitbetaald,
  coalesce(sum(c.bedrag) filter (where c.status <> 'geannuleerd' and c.niveau > 0), 0) as teambonus
from public.amb_ambassadors a
left join public.amb_commissions c on c.ambassador_id = a.id
group by a.id;

revoke all on public.amb_v_saldo from anon, authenticated;
