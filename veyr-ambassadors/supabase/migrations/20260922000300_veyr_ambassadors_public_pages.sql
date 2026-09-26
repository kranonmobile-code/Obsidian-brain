-- VEYR Ambassadors: a personal, unguessable token per ambassador so the function can
-- serve the ambassador's own dashboard at …/veyr-ambassadors/me?k=<token> without any
-- email infrastructure and without publishing a theme page. The token is a bearer
-- credential for read-only numbers: code, balances, orders, payouts. It never exposes
-- an IBAN, a customer email or anything belonging to another ambassador.

alter table public.amb_ambassadors
  add column if not exists portal_token text;

-- Backfill anything that predates this column, then lock the shape in.
update public.amb_ambassadors
   set portal_token = encode(gen_random_bytes(16), 'hex')
 where portal_token is null;

create unique index if not exists amb_ambassadors_portal_token_key
  on public.amb_ambassadors (portal_token);
