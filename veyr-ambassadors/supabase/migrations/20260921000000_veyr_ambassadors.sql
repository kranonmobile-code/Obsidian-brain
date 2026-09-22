-- VEYR Ambassadors — schema v1 (2026-09-21)
-- All tables live in `public` with the prefix amb_ because this Supabase project is shared.
-- RLS is enabled without policies: only the service role (the edge functions) can read or write.

create extension if not exists citext;

create table if not exists public.amb_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

insert into public.amb_config (key, value) values
  ('commissie_basis', 'marge'),          -- 'marge' (van de brutomarge) of 'netto_omzet'
  ('commissie_pct', '10'),               -- percentage voor de ambassador
  ('korting_pct', '10'),                 -- korting voor de klant op de code
  ('wachttijd_dagen', '14'),             -- retourtermijn: pas daarna uitbetaalbaar
  ('auto_goedkeuren', 'false'),          -- true = code meteen bij inschrijving
  ('code_eenmalig_per_klant', 'false'),  -- true = één keer per klant
  ('iban_landen', 'BE'),                 -- toegelaten IBAN-landen, komma-gescheiden
  ('min_uitbetaling_eur', '10')          -- drempel voor een uitbetaling
on conflict (key) do nothing;

create table if not exists public.amb_ambassadors (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  voornaam text not null,
  achternaam text not null,
  email citext not null unique,
  instagram text,
  code_word text not null,
  code text unique,
  iban text not null,
  iban_land text,
  status text not null default 'aangevraagd'
    check (status in ('aangevraagd', 'actief', 'gepauzeerd', 'geweigerd')),
  approved_at timestamptz,
  shopify_discount_id text,
  code_status text not null default 'geen'
    check (code_status in ('geen', 'aangemaakt', 'fout', 'conflict')),
  code_fout text,
  consent_at timestamptz,
  ip_hash text,
  notitie text
);

create table if not exists public.amb_payouts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ambassador_id uuid not null references public.amb_ambassadors (id) on delete restrict,
  bedrag numeric(10, 2) not null,
  iban text not null,
  referentie text not null,
  aantal_commissies integer not null default 0,
  notitie text
);

create table if not exists public.amb_commissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ambassador_id uuid not null references public.amb_ambassadors (id) on delete restrict,
  order_id bigint not null unique,
  order_name text,
  order_created_at timestamptz,
  code text,
  klant_email_hash text,
  eigen_aankoop boolean not null default false,
  basis text not null,
  pct numeric(6, 2) not null,
  netto_omzet numeric(10, 2) not null default 0,
  kostprijs numeric(10, 2),
  marge numeric(10, 2),
  bedrag numeric(10, 2) not null default 0,
  oorspronkelijk_bedrag numeric(10, 2),
  terugbetaald numeric(10, 2) not null default 0,
  kost_ontbreekt boolean not null default false,
  status text not null default 'in_wacht'
    check (status in ('in_wacht', 'uitbetaalbaar', 'uitbetaald', 'geannuleerd', 'nazien')),
  reden text,
  vrijgave_op timestamptz,
  regels jsonb,
  snapshot jsonb,
  terugbetalingen jsonb not null default '{}'::jsonb,
  payout_id uuid references public.amb_payouts (id) on delete set null
);

create index if not exists amb_commissions_ambassador_idx on public.amb_commissions (ambassador_id);
create index if not exists amb_commissions_status_idx on public.amb_commissions (status);

create table if not exists public.amb_webhook_events (
  webhook_id text primary key,
  topic text not null,
  order_id bigint,
  received_at timestamptz not null default now(),
  verwerkt boolean not null default false,
  resultaat text,
  fout text
);

create table if not exists public.amb_variant_costs (
  variant_id bigint primary key,
  unit_cost numeric(10, 2),
  currency text,
  fetched_at timestamptz not null default now()
);

create table if not exists public.amb_signup_attempts (
  id bigserial primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists amb_signup_attempts_ip_idx on public.amb_signup_attempts (ip_hash, created_at);

-- Row level security: enabled, no policies → anon and authenticated see nothing.
alter table public.amb_config enable row level security;
alter table public.amb_ambassadors enable row level security;
alter table public.amb_payouts enable row level security;
alter table public.amb_commissions enable row level security;
alter table public.amb_webhook_events enable row level security;
alter table public.amb_variant_costs enable row level security;
alter table public.amb_signup_attempts enable row level security;

revoke all on public.amb_config, public.amb_ambassadors, public.amb_payouts, public.amb_commissions,
  public.amb_webhook_events, public.amb_variant_costs, public.amb_signup_attempts from anon, authenticated;

-- updated_at bookkeeping
create or replace function public.amb_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists amb_ambassadors_touch on public.amb_ambassadors;
create trigger amb_ambassadors_touch before update on public.amb_ambassadors
  for each row execute function public.amb_touch();

drop trigger if exists amb_commissions_touch on public.amb_commissions;
create trigger amb_commissions_touch before update on public.amb_commissions
  for each row execute function public.amb_touch();

-- Release: a commission in the waiting period becomes payable once vrijgave_op has passed.
create or replace function public.amb_release()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  update public.amb_commissions
     set status = 'uitbetaalbaar'
   where status = 'in_wacht'
     and vrijgave_op is not null
     and vrijgave_op <= now()
     and bedrag > 0;
  get diagnostics n = row_count;
  delete from public.amb_signup_attempts where created_at < now() - interval '1 day';
  return n;
end;
$$;

revoke execute on function public.amb_release() from public, anon, authenticated;

-- Convenience view for Supabase Studio: balance per ambassador.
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
  count(c.id) filter (where c.status <> 'geannuleerd') as orders,
  coalesce(sum(c.bedrag) filter (where c.status = 'in_wacht'), 0) as in_wacht,
  coalesce(sum(c.bedrag) filter (where c.status = 'uitbetaalbaar'), 0) as uitbetaalbaar,
  coalesce(sum(c.bedrag) filter (where c.status = 'nazien'), 0) as nazien,
  coalesce(sum(c.bedrag) filter (where c.status = 'uitbetaald'), 0) as uitbetaald
from public.amb_ambassadors a
left join public.amb_commissions c on c.ambassador_id = a.id
group by a.id;

revoke all on public.amb_v_saldo from anon, authenticated;
