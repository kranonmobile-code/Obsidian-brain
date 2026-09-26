-- VEYR Ambassadors — v2 (2026-09-22): portal link to the Shopify customer, secrets in Vault.

alter table public.amb_ambassadors
  add column if not exists shopify_customer_id text,
  add column if not exists portal_synced_at timestamptz,
  add column if not exists portal_fout text;

insert into public.amb_config (key, value) values
  ('notify_email', ''),
  ('last_sync_at', '')
on conflict (key) do nothing;

-- Secrets (Shopify token, webhook signing key, admin key hash, Resend key) live in
-- Supabase Vault, encrypted at rest, reachable only through these two RPCs.
-- RLS keeps anon/authenticated out; the edge function calls them with the service role.

create or replace function public.amb_set_secret(p_name text, p_value text)
returns void
language plpgsql
security definer
set search_path = public, vault
as $$
declare
  v_id uuid;
begin
  if p_name !~ '^[a-z_]{3,40}$' then
    raise exception 'invalid secret name';
  end if;
  select id into v_id from vault.secrets where name = 'amb_' || p_name;
  if v_id is null then
    perform vault.create_secret(p_value, 'amb_' || p_name, 'VEYR Ambassadors');
  else
    perform vault.update_secret(v_id, p_value, 'amb_' || p_name, 'VEYR Ambassadors');
  end if;
end;
$$;

create or replace function public.amb_get_secrets()
returns table (name text, value text)
language sql
security definer
set search_path = public, vault
as $$
  select substr(s.name, 5) as name, s.decrypted_secret as value
    from vault.decrypted_secrets s
   where s.name like 'amb\_%';
$$;

revoke execute on function public.amb_set_secret(text, text) from public, anon, authenticated;
revoke execute on function public.amb_get_secrets() from public, anon, authenticated;
grant execute on function public.amb_set_secret(text, text) to service_role;
grant execute on function public.amb_get_secrets() to service_role;
