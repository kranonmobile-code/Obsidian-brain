-- VEYR Ambassadors — scheduled housekeeping inside the database (2026-09-22).
-- 1. Release: commissions past their waiting period become payable every night,
--    even when nobody opens the dashboard.
-- 2. Keepalive: a free Supabase project pauses after seven days without requests;
--    an HTTP GET to the function's public /health every second day counts as a request.

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'veyr-ambassadors-release',
  '5 3 * * *',
  $$ select public.amb_release(); $$
);

select cron.schedule(
  'veyr-ambassadors-keepalive',
  '17 6 */2 * *',
  $$ select net.http_get(url := 'https://wfjajusprumtfeepjzhy.supabase.co/functions/v1/veyr-ambassadors/health'); $$
);
