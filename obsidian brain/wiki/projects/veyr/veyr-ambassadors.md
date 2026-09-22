---
tags:
  - veyr
  - shopify
  - ambassadors
  - affiliate
aliases:
  - VEYR Ambassadors
  - ambassadorprogramma
  - affiliate programma
project_id: serhat-second-brain
knowledge_id: veyr-ambassadors
type: programma
status: in-draft
confidence: measured
declared_at: 2026-09-21
updated: 2026-09-22
verified_at: 2026-09-22
owner: Serhat
review_after: 2026-10-06
fact_carrier: true
authority_for:
  - ambassador-program-rules
  - ambassador-architecture
  - ambassador-rollout-state
not_authority_for:
  - live-store-state
  - theme-ids
  - product-claims
source_refs:
  - veyr-ambassadors/README.md
---

# 🤝 VEYR Ambassadors — programma, code en uitrolstand

> [!warning] Status 2026-09-22: backend `gepubliceerd` en live getest, thema `in-draft`, koppeling en publicatie zijn van Serhat
> Serhat vroeg op 21-09 een ambassadorsysteem (inschrijven met e-mail, eigen code van 10 %, deel van de winstmarge per order, uitbetaling op een BE-IBAN) en op 22-09 dat alles volledig werkt, mét een dashboard voor ambassadors en een eigen beheer met toestemmingen. Stand: Supabase-project hersteld, migraties toegepast, één edge function uitgerold en tegen de echte URL getest, testdata opgeruimd. **Wat alleen Serhat kan:** (1) de custom app aanmaken en token, API-geheime sleutel en beheersleutel op de installatiepagina invullen, daarna "Webhooks registreren"; (2) kostprijzen invullen óf de basis op netto-omzet zetten; (3) de voorwaarden goedkeuren; (4) draft `204946178382` en de twee verborgen pagina's publiceren. De programmaregels blijven een **voorstel** tot hij ze bevestigt. Live storefront-IDs, checksums en meetstand: [[current-state]].

## Waarom zelf gebouwd

- **Shopify Collabs** (gratis app van Shopify) neemt alleen creators uit de VS, Canada en het VK aan; een Belgische ambassador kan er niet in. Bron: Omnisend, Charle en de Shopify Help Center-pagina over Collabs-programma's, geraadpleegd 21-09 (derdenfeit, kan veranderen).
- Betaalde affiliate-apps (UpPromote, Refersion, GoAffPro, Social Snowball) kosten maandelijks en betalen via PayPal; Serhat wil alleen een IBAN. Budgetregel: eerst de gratis route.
- Eigen bouw kost €0 per maand op het gratis Supabase-tier plus Shopify Basic (plan gemeten 21-09 → [[current-state]]).

## Programmaregels — `voorstel` tot Serhat bevestigt

| Regel | Waarde nu (`amb_config`) | Opmerking |
|---|---|---|
| Klantkorting op de code | 10 % op alles, combineerbaar met verzendkorting, niet met andere codes | Serhats vraag |
| Commissie | **10 % van de brutomarge** per betaalde order: prijs excl. btw − *Cost per item* uit Shopify | Serhats vraag ("10 % van de winstmarge"); brutomarge is het enige wat automatisch te berekenen is |
| Alternatief in één klik | 10 % (of bv. 5 %) van de netto-omzet excl. btw | eenvoudiger uit te leggen, geen kostprijzen nodig |
| Wachttijd | 14 dagen (= retourtermijn, [[current-state]]) | daarna `uitbetaalbaar`; nachtelijke job 03:05 UTC en bij elke beheerpagina-load |
| Minimum uitbetaling | €10 | drempel voor de CSV |
| Goedkeuring | **handmatig** door Serhat in het beheer | anders geeft iedereen zichzelf 10 % korting via een eigen code |
| Code één keer per klant | nee | herhaalaankopen tellen mee |
| IBAN-landen | BE | uitbreidbaar naar SEPA-landen |
| Eigen aankopen | tellen nooit mee | zelfde e-mailadres als de ambassador |
| Verzending, btw, giftcards | tellen nooit mee | |
| Refund / annulering | verlaagt of annuleert de commissie; na uitbetaling alleen genoteerd "te verrekenen" | |
| Leeftijd | 18+ (doelgroep-ondergrens, [[veyr-doelgroep]]) | vinkje in het formulier |
| Openbaarmaking | ambassador zegt dat het zijn/haar code is; geen betaalde ads op de merknaam, geen couponsites | in de voorwaarden op de pagina |

Statussen: ambassador `aangevraagd → actief | geweigerd`, `actief ⇄ gepauzeerd` (pauzeren deactiveert de Shopify-code). Commissie `in_wacht → uitbetaalbaar → uitbetaald`, of `nazien` (kostprijs ontbreekt), of `geannuleerd`. **Het beheer verstuurt geen geld**: het levert een CSV met naam, IBAN, bedrag en mededeling; Serhat doet de overschrijving zelf en klikt daarna op "Markeer als uitbetaald".

> [!danger] Kostprijzen ontbreken
> Op 21-09 had **geen enkele** van de 50 gecontroleerde actieve varianten een *Cost per item* (`inventoryItem.unitCost: null`). Met basis `marge` komt daardoor elke commissie op `nazien` tot Serhat de kostprijzen invult of de basis op `netto_omzet` zet. Dit is een beslissing van Serhat, geen bug; de live test van 22-09 toonde precies dat gedrag (`commissie aangemaakt: 0 (nazien)`).

## Architectuur (versie 2, 22-09)

| Onderdeel | Hoe | Stand 22-09 |
|---|---|---|
| Code en tests | repo `veyr-ambassadors/` (README in het Nederlands met alle stappen) | 33 Node-tests groen (`node --test 'test/*.test.mjs'`), theme-check 0 overtredingen |
| Database | Supabase-project `wfjajusprumtfeepjzhy` (org "Nachtwinkel herentals", eu-west-1, Postgres 17, gratis tier), tabellen `amb_*` in `public` met RLS zonder policies; secrets in Supabase Vault (`amb_*`) achter twee RPC's voor de service role; pg_cron-jobs `veyr-ambassadors-release` (03:05 UTC) en `veyr-ambassadors-keepalive` (om de 2 dagen); citext in `extensions` | migraties toegepast, tabellen leeg |
| Edge function `veyr-ambassadors` | één functie, `verify_jwt` uit, routes `/signup` (CORS-allowlist, honeypot, 5 pogingen/uur per IP-hash), `/webhook` (HMAC-SHA256 met de API-geheime sleutel van de custom app, idempotent op webhook-id), `/admin` (Serhats beheer), `/health` (keepalive). Bron zonder `\u`-escapes zodat de gedeployde bytes aan Git gelijk zijn | versie 2 uitgerold, 14/14 bestanden byte-identiek aan Git |
| Beheer (Serhat) | `…/functions/v1/veyr-ambassadors/admin`: eerste keer een **installatiepagina** die de beheersleutel alleen laat kiezen door wie een werkend custom-app-token voor `nbiae0-3d.myshopify.com` heeft (live check op `shop.myshopifyDomain`); daarna login met sleutel (hash + salt in Vault, cookie 30 dagen `SameSite=Strict`). Blokken: Controle, Aanvragen (goedkeuren + code maken, weigeren, ander codewoord), Ambassadors (pauzeren/activeren, code opnieuw, dashboard bijwerken, markeer uitbetaald), Uit te betalen (CSV), Commissies (herbereken), Uitbetalingen, Instellingen, Koppeling (token/sleutels/Resend/meldingsadres, **Webhooks registreren**, **Orders synchroniseren**, dashboards bijwerken, sleutel wijzigen) | live bereikbaar, toont de installatiepagina |
| Dashboard (ambassador) | themapagina `/pages/ambassador-dashboard` achter de Shopify-klantlogin (nieuwe klantaccounts: e-mailcode, geen wachtwoord). Bij goedkeuring maakt of koppelt de functie een Shopify-klant met tag `veyr-ambassador` en schrijft het json-metafield `veyr.ambassador` (code, deellink, tegels, laatste 20 orders, laatste 12 uitbetalingen, regels); het wordt bij elke commissie-, uitbetalings- of statuswijziging herschreven. De pagina praat nooit met de backend en toont geen IBAN of klantmail | sectie op de draft, pagina verborgen |
| Shopify-koppeling | custom app met scopes `write_discounts, read_discounts, read_products, read_inventory, write_customers, read_customers, read_orders`; webhooks `orders/paid`, `refunds/create`, `orders/cancelled` registreert de functie zelf; ordersync leest gemiste orders (60 dagen, daarna sinds vorige sync) | door Serhat aan te maken; secrets alleen in Vault, nooit in de vault-notities |
| Themabestanden | inschrijfsectie + sjabloon en dashboardsectie + sjabloon op draft **`204946178382` "Fable + Ambassadors 21-09"** (`UNPUBLISHED`); bronkopieën `assets/site/theme-secties/*-2026-09-21.*` en `*-2026-09-22.*`; checksums in [[current-state]] | `in-draft` |
| Shopify-pagina's | *Ambassadors* (`ambassadors`, `page.ambassador`) en *Ambassador dashboard* (`ambassador-dashboard`, `page.ambassador-dashboard`), beide verborgen; IDs in [[current-state]] | aangemaakt, niet gepubliceerd |
| Keepalive | pg_cron `net.http_get` naar `/health` om de 2 dagen (laatste respons 200) + `.github/workflows/veyr-ambassadors-keepalive.yml` om de 3 dagen (alleen vanaf de standaardbranch) | actief |
| E-mail | optioneel via Resend-sleutel in het beheer; zonder Resend geen mails, codes staan in het dashboard en het beheer | niet ingesteld |

## Gemeten op 22-09

- **Live tegen de uitgerolde functie**: `/health` en `/` 200, onbekend pad 404, `/admin` toont de installatiepagina, installatie met een fout token geweigerd, login vóór installatie geweigerd, `/signup` OPTIONS 204 met de juiste CORS-origin, ongeldige POST 400 met zes veldfouten, geldige inschrijving en dubbele inschrijving (409), `/webhook` zonder sleutel 500 "not configured". Met een tijdelijke ondertekensleutel en een testambassador: `orders/paid` → `commissie aangemaakt: 0 (nazien)` (basis marge, geen kostprijs, geen token), `refunds/create` → herberekend en nog `nazien`, `orders/cancelled` → `commissie geannuleerd`, dezelfde webhook-id opnieuw → `duplicate`. Daarna alle rijen, events, cachewaarden en de tijdelijke sleutel verwijderd (0 rijen, 0 secrets met waarde). Tussen 02:48 en 03:13Z gaf de functie overal 500 door Cloudflare 522 richting de eigen REST-API, vlak na de restore; nadien 6/6 rondes 200 zonder codewijziging.
- **Backend (Node 22, in-memory store, nep-Shopify)**: alles van 21-09 plus installatie/hash/login, Vault-secrets met env-voorrang, portalmetafield, webhookregistratie, ordersync, router, PostgREST-headers, `ordersSince`-conversie, halve-cent-afronding.
- **Thema**: dashboardsectie via de Section Rendering API van de draft (`?section_id=veyr-ambassador-dashboard`, HTTP 200, niet-ingelogde toestand): loginknop naar `/customer_authentication/redirect` met precies één `return_url` (fix van 22-09), link naar de inschrijfpagina; inschrijfsectie met het nieuwe eindpunt teruggelezen. `routes.account_login_url` bewijst de nieuwe klantaccounts.
- **Niet live getest**: alles wat het custom-app-token vereist — code aanmaken, klant + metafield schrijven, webhooks registreren, ordersync, Resend. Afgedekt door de tests; het bewijs volgt bij Serhats eerste goedkeuring en eigen testorder. De echte pagina's blijven onmeetbaar zolang ze verborgen zijn (404, ook met previewcookie).

## Uitrol — wat rest, en wie

1. Serhat: custom app "VEYR Ambassadors" met de zeven scopes; token en API-geheime sleutel één keer tonen.
2. Serhat: `…/veyr-ambassadors/admin` openen, token + sleutel + beheersleutel (≥ 12 tekens) invullen; niets via chat of notities.
3. Serhat: Koppeling → **Webhooks registreren**; Controle toont per topic ✓.
4. Serhat: kostprijzen invullen óf Instellingen → basis `netto_omzet` (bv. 5 %).
5. Optioneel: Resend-sleutel + meldingsadres.
6. Publicatiepoort (alleen Serhat): draft `204946178382` publiceren of de vier bestanden via *Code bewerken* in MAIN zetten; beide pagina's zichtbaar maken; inschrijfpagina in footer/menu.
7. Test: inschrijven, goedkeuren, code in Shopify → Kortingen, dashboard-login, testorder met code, refund.

## Wat Serhat nog beslist

- Commissiebasis: brutomarge (zijn vraag, vereist kostprijzen) of netto-omzet (eenvoudiger).
- De voorwaarden op de pagina goedkeuren of laten nakijken; niet juridisch gecontroleerd.
- Handmatig goedkeuren houden (advies) of automatisch.
- Fiscaal: commissies aan privépersonen zijn voor hen inkomen en voor VEYR mogelijk fiche-plichtig; drempels met de boekhouder bespreken vóór de eerste uitbetaling.
- Wanneer de pagina's en de draft live gaan.

## Privacy

Naam, e-mail, handle en IBAN staan in Postgres (Supabase, EU-regio, schijfversleuteling), alleen bereikbaar voor de edge function; het beheer maskeert IBAN's behalve in de uitbetaaltabel en de CSV; het ambassador-dashboard toont nooit een IBAN of klantmail. Klant-e-mails van orders worden alleen als SHA-256-hash bewaard (eigen-aankoopcheck), IP-adressen alleen als hash voor de rate limit. Sinds 9 oktober 2025 controleren banken de naam tegen het IBAN (Verification of Payee), daarom vraagt het formulier de volledige naam en moet de rekening op naam van de ambassador staan.

## Gerelateerd

[[veyr]] · [[veyr-store]] · [[current-state]] · [[veyr-merkkern]] · [[veyr-doelgroep]] · [[veyr-trust-remediation]] · [[open-questions]]
