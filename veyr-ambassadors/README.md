# VEYR Ambassadors

Een ambassadorprogramma voor veyrjewelry.com zonder maandelijkse app-kosten: inschrijven op de site, een persoonlijke kortingscode, commissie per betaalde order, uitbetaling per overschrijving op een Belgisch IBAN.

Status op 2026-09-21: **code klaar en getest (46 tests), nog niet uitgerold.** Zie "Uitrollen" hieronder.

## Hoe het werkt

```
storefront /pages/ambassadors          Supabase (project wfjajusprumtfeepjzhy, eu-west-1)
┌──────────────────────────┐   POST    ┌────────────────────────┐
│ sections/veyr-ambassador │ ────────▶ │ ambassador-signup      │──▶ amb_ambassadors (aangevraagd)
└──────────────────────────┘           └────────────────────────┘        │ goedkeuren (dashboard) of auto
                                                                          ▼
Shopify Admin API  ◀──── discountCodeBasicCreate ────  code SARAH10 = 10 % korting, status actief

Shopify webhooks (orders/paid, refunds/create, orders/cancelled)
┌────────────────────────┐
│ shopify-webhook        │──▶ amb_commissions: netto excl. btw − kostprijs = marge → 10 % → in_wacht (14 d) → uitbetaalbaar
└────────────────────────┘

┌────────────────────────┐
│ ambassador-admin       │  Serhat: aanvragen goedkeuren, saldo's, CSV voor de bank, "markeer uitbetaald", instellingen
└────────────────────────┘
```

Alles staat in dit mapje:

| Pad | Wat |
|---|---|
| `supabase/migrations/20260921000000_veyr_ambassadors.sql` | tabellen `amb_*`, RLS zonder policies (alleen de service role kan erbij), `amb_release()`, view `amb_v_saldo` |
| `supabase/functions/_shared/core.ts` | pure logica: IBAN-check (mod 97), codes, HMAC, commissieberekening |
| `supabase/functions/_shared/{signup,webhook,admin}.ts` | de drie handlers |
| `supabase/functions/{ambassador-signup,shopify-webhook,ambassador-admin}/index.ts` | Deno-entrypoints |
| `theme/sections/veyr-ambassador.liquid` + `theme/templates/page.ambassador.json` | de pagina in het thema |
| `test/*.test.mjs` | `node --test 'test/*.test.mjs'` (Node 22, geen Deno nodig) |
| `.github/workflows/veyr-ambassadors-keepalive.yml` (repo-root) | houdt het gratis Supabase-project wakker |

## Regels van het programma (instelbaar in het dashboard, tabel `amb_config`)

| Sleutel | Standaard | Betekenis |
|---|---|---|
| `commissie_basis` | `marge` | `marge` = % van (prijs excl. btw − *Cost per item* uit Shopify); `netto_omzet` = % van de netto-omzet excl. btw |
| `commissie_pct` | `10` | commissie voor de ambassador |
| `korting_pct` | `10` | klantkorting op nieuwe codes |
| `wachttijd_dagen` | `14` | retourtermijn; daarna wordt een commissie `uitbetaalbaar` |
| `auto_goedkeuren` | `false` | `true` = code meteen bij inschrijving (dan kan iedereen zichzelf 10 % korting geven) |
| `code_eenmalig_per_klant` | `false` | `true` = een klant kan een code maar één keer gebruiken |
| `iban_landen` | `BE` | toegelaten IBAN-landen |
| `min_uitbetaling_eur` | `10` | drempel voor een uitbetaling |

Vaste regels in de code: verzending, btw en giftcards tellen nooit mee; een order van de ambassador zelf (zelfde e-mailadres) levert niets op; een negatieve marge op één regel trekt niets af van de andere regels; refunds verlagen de commissie naar rato; een order zonder *Cost per item* komt op `nazien` tot je de kostprijs invult en op **Herbereken** klikt.

Statussen: ambassador `aangevraagd → actief | geweigerd`, `actief ⇄ gepauzeerd` (pauzeren deactiveert de code in Shopify). Commissie `in_wacht → uitbetaalbaar → uitbetaald`, of `nazien`, of `geannuleerd`.

**Het dashboard verstuurt zelf geen geld.** Het maakt een CSV met naam, IBAN, bedrag en mededeling; jij doet de overschrijving in je bankapp en klikt daarna op "Markeer als uitbetaald".

## Uitrollen (eenmalig, ±30 minuten)

1. **Supabase-project herstellen.** `wfjajusprumtfeepjzhy` staat op `INACTIVE` (gratis projecten pauzeren na 7 dagen zonder verkeer). Dashboard → project → *Restore*. Daarna kan Claude de migratie en de functies via MCP uitrollen, of jij via de CLI:
   ```
   supabase link --project-ref wfjajusprumtfeepjzhy
   supabase db push
   supabase functions deploy ambassador-signup --no-verify-jwt
   supabase functions deploy shopify-webhook  --no-verify-jwt
   supabase functions deploy ambassador-admin --no-verify-jwt
   ```
   `--no-verify-jwt` is nodig: de browser en Shopify sturen geen Supabase-JWT; elke functie controleert zelf (CORS + honeypot + rate limit, HMAC, ADMIN_KEY).
2. **Shopify custom app** voor het token: Shopify admin → *Instellingen → Apps en verkoopkanalen → Apps ontwikkelen → App maken* "VEYR Ambassadors" → *Admin API-scopes*: `write_discounts`, `read_discounts`, `read_products`, `read_inventory` → installeren → het *Admin API access token* één keer tonen en meteen in Supabase zetten (stap 4). Nooit in een notitie of chat plakken.
3. **Webhooks**: Shopify admin → *Instellingen → Meldingen → Webhooks* → drie webhooks, formaat JSON, nieuwste API-versie, URL telkens `https://wfjajusprumtfeepjzhy.supabase.co/functions/v1/shopify-webhook`:
   - *Betaling van bestelling* (`orders/paid`)
   - *Terugbetaling aanmaken* (`refunds/create`)
   - *Annulering van bestelling* (`orders/cancelled`)
   Onderaan die pagina staat de handtekeningsleutel ("Al je webhooks worden ondertekend met …"): dat is `SHOPIFY_WEBHOOK_SECRET`.
4. **Secrets** in Supabase → *Edge Functions → Secrets*:

   | Secret | Verplicht | Waarde |
   |---|---|---|
   | `ADMIN_KEY` | ja | lange willekeurige sleutel (wachtwoordmanager); dit is je login op het dashboard |
   | `SHOPIFY_ADMIN_TOKEN` | ja | token uit stap 2 |
   | `SHOPIFY_WEBHOOK_SECRET` | ja | sleutel uit stap 3 |
   | `SHOPIFY_SHOP` | nee | standaard `nbiae0-3d.myshopify.com` |
   | `RESEND_API_KEY`, `MAIL_FROM` | nee | zonder Resend worden geen mails gestuurd; codes staan dan op het scherm en in het dashboard. Resend gratis tot 3.000 mails/maand, vereist DNS-verificatie van veyrjewelry.com |
   | `NOTIFY_EMAIL` | nee | jouw adres voor een melding per nieuwe aanvraag (alleen met Resend) |
   | `ADMIN_URL` | nee | link naar het dashboard in die melding |
   | `EXTRA_ORIGINS` | nee | extra origins voor CORS, komma-gescheiden (standaard veyrjewelry.com, www, en de myshopify-preview) |

   `SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY` zet Supabase zelf.
5. **Thema en pagina.** De sectie en het sjabloon staan op de draft **`204946178382` "Fable + Ambassadors 21-09"** (kopie van MAIN Fable). De pagina *Ambassadors* (`/pages/ambassadors`, sjabloon `page.ambassador`) bestaat als **verborgen** pagina. Live zetten = (a) de draft publiceren of de twee bestanden via *Code bewerken* in MAIN zetten, en (b) de pagina op zichtbaar zetten en in het menu/de footer linken. Beide zijn publicaties: alleen jij.
6. **Kostprijzen.** Voor basis `marge` moet elke variant een *Cost per item* hebben (Producten → variant → Kosten per artikel). Op 2026-09-21 had **geen enkele** van de 50 gecontroleerde varianten er een. Zonder kostprijs komt elke commissie op `nazien`. Alternatief: basis `netto_omzet` met een lager percentage (bv. 5 %); dat vult de ambassadors ook makkelijker in.
7. **Testen.** Open `/pages/ambassadors` (preview van de draft), schrijf jezelf in met een testadres, keur goed in het dashboard (`…/functions/v1/ambassador-admin`), controleer de code in Shopify → Kortingen, plaats een testorder met de code en kijk of de commissie verschijnt; refund die order en kijk of het bedrag zakt.

## Privacy en geld

- IBAN's staan in Postgres (Supabase versleutelt de schijf); RLS zonder policies, dus alleen de edge functions lezen ze. Het dashboard toont ze gemaskeerd (`BE** **** **** 7034`); alleen de tabel "Uit te betalen" en de CSV tonen het volledige nummer, want dat heb je nodig voor de overschrijving.
- Sinds oktober 2025 controleren banken bij een SEPA-overschrijving de naam tegen het IBAN (Verification of Payee); daarom vraagt het formulier voor- en achternaam en zegt het dat de rekening op hun naam moet staan.
- Commissies aan privépersonen zijn voor hen inkomen en voor jou een kost met mogelijke fiche-verplichting; bespreek de drempels met je boekhouder vóór de eerste uitbetaling.
- De voorwaarden op de pagina zijn een **voorstel**; er is geen juridische controle gebeurd.
