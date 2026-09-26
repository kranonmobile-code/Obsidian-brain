-- VEYR Ambassadors: move the citext extension out of `public` (Supabase security
-- advisor "extension_in_public"). The first migration created it with
-- `create extension if not exists citext`, which lands in `public` on a fresh
-- project. Existing columns keep working: a column references the type by OID.
-- Applied on project wfjajusprumtfeepjzhy on 2026-09-22 as
-- `veyr_ambassadors_citext_schema`; written idempotently so a re-run is harmless.

do $$
begin
  if exists (
    select 1
    from pg_extension e
    join pg_namespace n on n.oid = e.extnamespace
    where e.extname = 'citext' and n.nspname <> 'extensions'
  ) then
    execute 'alter extension citext set schema extensions';
  end if;
end $$;
