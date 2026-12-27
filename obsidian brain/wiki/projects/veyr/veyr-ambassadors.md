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
updated: 2026-12-27
verified_at: 2026-12-27
owner: Serhat
review_after: 2027-01-10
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

> [!success] 2026-12-27: teambonus en nieuwe commissie draaien live
> Serhats opdracht van 27-12 (“Zorg dat die teambonus werkt”). De verkoper krijgt **13 % van de marge**, de twee sponsors erboven krijgen **30 % en 10 %** van wat de verkoper verdient, bovenop en nooit dieper (keuze van 14-12). Live gemeten 27-12: migratie `veyr_ambassadors_teambonus` toegepast, functies `veyr-ambassadors` v7 en `veyr` v3 (23 van 23 bestanden byte-gelijk aan deze branch), `amb_config` op `marge / 13 / 30 / 10`, zeven proefoproepen goed, 68 tests groen. De ambassadeurscode werkt sinds 27-12 naast de gratis ketting en de automatische 10 % → `veyr-ambassadors/README.md`.
> **Nog door Serhat, anders wordt er niets uitbetaald:** (1) in `/pages/veyr-beheer`: Webhooks registreren, Orders synchroniseren, dashboards bijwerken; op 27-12 was er nog geen enkele webhook binnengekomen. (2) *Cost per item* invullen: 0 van 132 varianten had er een, en zonder kostprijs blijft een commissie op `nazien`. (3) Beslissen over drie wachtende aanvragen.
> **Niet getest:** een echte betaalde bestelling van checkout tot uitbetaling. **Vraag:** de kostprijs van de gratis ketting gaat nu niet van de marge af. De tabel hieronder is op deze punten bijgewerkt; de rest is de stand van 25-09. Bij het samenvoegen met `veyr-ambassadeurs.md` (branch `claude/aurelis-bracelet-shopify-8d1770`) blijft één eigenaar over.

> [!warning] Status 2026-09-22: draait live op veyrjewelry.com; alleen de Shopify-koppeling ontbreekt
> Serhat vroeg op 21-09 een ambassadorsysteem en op 22-09 dat alles werkt. Onderweg bleek een harde beperking: **Supabase herschrijft `text/html` naar `text/plain` met `nosniff` op `*.supabase.co`**, dus een browser toont daar de broncode in plaats van de pagina. Alles wat een mens ziet staat nu als **paginabody** op de winkel zelf, met het standaard `page`-sjabloon, dus **zonder themapublicatie**: aanmelden op `/pages/ambassadors`, het dashboard van een ambassador op `/pages/ambassador-dashboard?k=<token>`, Serhats beheer op `/pages/veyr-beheer`. De twee edge functions leveren nog data en de beheer-HTML. Alles is in een echte browser doorlopen en de testdata is gewist. **Wat alleen Serhat kan:** (1) de app in het Dev Dashboard vrijgeven en op de winkel installeren, dan Klant-ID, Geheim en beheersleutel invullen op `/pages/veyr-beheer`, daarna "Webhooks registreren"; (2) kostprijzen invullen óf de basis op netto-omzet zetten; (3) de voorwaarden goedkeuren. De programmaregels blijven een **voorstel** tot hij ze bevestigt. Live-IDs, URL's en meetstand: [[current-state]].

## Waarom zelf gebouwd

- **Shopify Collabs** (gratis app van Shopify) neemt alleen creators uit de VS, Canada en het VK aan; een Belgische ambassador kan er niet in. Bron: Omnisend, Charle en de Shopify Help Center-pagina over Collabs-programma's, geraadpleegd 21-09 (derdenfeit, kan veranderen).
- Betaalde affiliate-apps (UpPromote, Refersion, GoAffPro, Social Snowball) kosten maandelijks en betalen via PayPal; Serhat wil alleen een IBAN. Budgetregel: eerst de gratis route.
- Eigen bouw kost €0 per maand op het gratis Supabase-tier plus het huidige Shopify-plan (eigenaar: [[current-state]]).

## Programmaregels — `voorstel` tot Serhat bevestigt

| Regel | Waarde nu (`amb_config`) | Opmerking |
|---|---|---|
| Klantkorting op de code | 10 % op alles, sinds 27-12 ook naast de gratis ketting, de automatische 10 % vanaf €60 en gratis verzending | Serhats vraag; samen met de automatische 10 % is dat 20 % van de oorspronkelijke prijs |
| Commissie | **13 % van de brutomarge** per betaalde order (sinds 27-12; was 10 %): prijs excl. btw − *Cost per item* uit Shopify | Serhats vraag ("10 % van de winstmarge"); brutomarge is het enige wat automatisch te berekenen is |
| Teambonus | **30 %** van wat de verkoper verdient voor wie hem aanbracht, **10 %** voor de sponsor daarboven | bovenop, nooit dieper dan twee stappen; aanbrengen alleen levert niets op |
| Alternatief in één klik | 10 % (of bv. 5 %) van de netto-omzet excl. btw | eenvoudiger uit te leggen, geen kostprijzen nodig |
| Wachttijd | gelijk aan de retourtermijn (eigenaar: [[current-state]]) | daarna `uitbetaalbaar`; nachtelijke job 03:05 UTC en bij elke beheerpagina-load |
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

## Architectuur (versie 3, 22-09: twee functies)

| Onderdeel | Hoe | Stand 22-09 |
|---|---|---|
| Code en tests | repo `veyr-ambassadors/` (README in het Nederlands met alle stappen) | 40 Node-tests groen (`node --test 'test/*.test.mjs'`), theme-check 0 overtredingen. De in-memory teststore staat in `test/`, niet in de uitgerolde code |
| Database | Supabase-project `wfjajusprumtfeepjzhy` (org "Nachtwinkel herentals", eu-west-1, Postgres 17, gratis tier), tabellen `amb_*` in `public` met RLS zonder policies; secrets in Supabase Vault (`amb_*`) achter twee RPC's voor de service role; pg_cron-jobs `veyr-ambassadors-release` (03:05 UTC) en `veyr-ambassadors-keepalive` (om de 2 dagen); citext in `extensions` | migraties toegepast, tabellen leeg |
| Functie `veyr` (publiek) | klein en Shopify-vrij: `/join` (inschrijfpagina, server-gerenderd, werkt zonder JavaScript, honeypot + 5 pogingen/uur per IP-hash), `/me?k=<token>` (het dashboard van één ambassador), `/health`. Praat alleen met Postgres. Draagt een kopie van de gedeelde bestanden; `test/shared-copies.test.mjs` bewaakt byte-gelijkheid en dat er geen Shopify-, mail- of beheercode in sluipt | v1 uitgerold, 8/8 bestanden byte-identiek aan Git |
| Functie `veyr-ambassadors` | de kant die Shopify nodig heeft: `/signup` (JSON voor de themasectie), `/webhook` (HMAC-SHA256 met het client secret van de app, idempotent op webhook-id), `/admin` (Serhats beheer), `/health`. Bron zonder `\u`-escapes zodat de gedeployde bytes aan Git gelijk zijn | v6 uitgerold 25-09, 17/17 bestanden byte-identiek aan Git |
| Beheer (Serhat) | `…/functions/v1/veyr-ambassadors/admin`: eerste keer een **installatiepagina** die de beheersleutel alleen laat kiezen door wie een werkend Klant-ID + Geheim voor `nbiae0-3d.myshopify.com` heeft (live tokenaanvraag plus check op `shop.myshopifyDomain`); daarna login met sleutel (hash + salt in Vault, cookie 30 dagen `SameSite=Strict`). Blokken: Controle, Aanvragen (goedkeuren + code maken, weigeren, ander codewoord), Ambassadors (pauzeren/activeren, code opnieuw, dashboard bijwerken, markeer uitbetaald), Uit te betalen (CSV), Commissies (herbereken), Uitbetalingen, Instellingen, Koppeling (Klant-ID + Geheim/Resend/meldingsadres, **Webhooks registreren**, **Orders synchroniseren**, dashboards bijwerken, sleutel wijzigen) | live bereikbaar, toont de installatiepagina |
| Dashboard (ambassador) | `/pages/ambassador-dashboard?k=<token>`, een Shopify-pagina die de cijfers als JSON ophaalt bij `…/functions/v1/veyr/me.json`. Elke ambassador krijgt bij inschrijving een `portal_token` (16 willekeurige bytes, uniek); die link ís de sleutel, er is geen wachtwoord en geen e-mailinfrastructuur nodig. De pagina leest de database rechtstreeks en toont code, deellink, tegels, laatste 20 orders, laatste 12 uitbetalingen en de regels. Nooit een IBAN, nooit een klantmail, nooit iets van een andere ambassador. De link verschijnt meteen op het scherm na inschrijving én staat per rij in het beheer, zodat Serhat hem kan doorsturen | live getest |
| Beheer (Serhat) | `/pages/veyr-beheer`. De backend maakt de HTML zoals altijd; de winkelpagina haalt hem op met de beheersleutel als `x-amb-key`-header (een SameSite=Strict-cookie gaat nooit cross-site), rendert hem in een iframe en stuurt de formulieren als fetch terug. De sleutel blijft in sessionStorage van dat tabblad | live getest |
| Homepage-doorverwijzing | `sections/veyr-ambassador-cta.liquid` op draft `204946178382`, tussen de categorieën en de FAQ. Kop **"No logo on the piece. Your name on the code."** — het juweel draagt bewust geen logo, dus THE MARK leeft in beeld en taal, en een ambassadorcode ís dat teken. Één focuspunt: een geslagen tag `YOURNAME10`. Geen ambassadorstellingen, geen schaarste, geen verdienbeloftes; alleen de twee door Serhat verklaarde feiten plus de voorwaarden in fijndruk. Geen product in beeld, dus geen productgetrouwheidsrisico en geen nieuw asset nodig | `in-draft`, live gerenderd op de draft 26-09 |
| Themavariant (optioneel) | de Liquid-sectie en het metafield `veyr.ambassador` blijven in de repo voor wie het later tóch in het thema wil; niet nodig om het te laten werken | `in-draft` |
| Shopify-koppeling | app in het **Dev Dashboard** met scopes `write_discounts, read_discounts, read_products, read_inventory, write_customers, read_customers, read_orders`; de functie haalt haar Admin-API-token zelf op met de **client credentials grant** (`POST /admin/oauth/access_token`, `expires_in` 86399 s) en vernieuwt vijf minuten vóór verval; hetzelfde client secret ondertekent de webhooks `orders/paid`, `refunds/create`, `orders/cancelled` die de functie zelf registreert; ordersync leest gemiste orders (eerste keer twee maanden terug, daarna sinds vorige sync) | door Serhat vrij te geven en te installeren; secrets alleen in Vault, nooit in de vault-notities |
| Themabestanden | inschrijfsectie + sjabloon en dashboardsectie + sjabloon op draft **`204946178382` "Fable + Ambassadors 21-09"** (`UNPUBLISHED`); bronkopieën `assets/site/theme-secties/*-2026-09-21.*` en `*-2026-09-22.*`; checksums in [[current-state]] | `in-draft` |
| Shopify-pagina's | *Ambassadors* (`ambassadors`, `page.ambassador`) en *Ambassador dashboard* (`ambassador-dashboard`, `page.ambassador-dashboard`), beide verborgen; IDs in [[current-state]] | aangemaakt, niet gepubliceerd |
| Keepalive | pg_cron `net.http_get` naar `/health` om de 2 dagen (laatste respons 200) + `.github/workflows/veyr-ambassadors-keepalive.yml` om de 3 dagen (alleen vanaf de standaardbranch) | actief |
| E-mail | optioneel via Resend-sleutel in het beheer; zonder Resend geen mails, codes staan in het dashboard en het beheer | niet ingesteld |

## Gemeten op 22-09

- **Live end-to-end via de publieke functie** (`…/functions/v1/veyr`): fout IBAN geeft 400 met de juiste veldfout en behoudt wat was ingevuld; een geldige aanvraag geeft 200, slaat de rij op met `portal_token` en toont codewoord plus persoonlijke link; die link toont "Your application is with us" zonder IBAN of e-mailadres in de HTML; dubbele aanvraag 409; na goedkeuring met twee commissies toont het dashboard € 8,00 uitbetaalbaar, € 4,05 in wacht, 2 orders, beide ordernummers, de deellink en nul lekken; onbekend of verminkt token geeft 404. Alle testdata daarna verwijderd.
- **Live tegen de hoofdfunctie**: `/health` en `/` 200, onbekend pad 404, `/admin` toont de installatiepagina, installatie met een fout token geweigerd, login vóór installatie geweigerd, `/signup` OPTIONS 204 met de juiste CORS-origin, ongeldige POST 400 met zes veldfouten, geldige inschrijving en dubbele inschrijving (409), `/webhook` zonder sleutel 500 "not configured". Met een tijdelijke ondertekensleutel en een testambassador: `orders/paid` → `commissie aangemaakt: 0 (nazien)` (basis marge, geen kostprijs, geen token), `refunds/create` → herberekend en nog `nazien`, `orders/cancelled` → `commissie geannuleerd`, dezelfde webhook-id opnieuw → `duplicate`. Daarna alle rijen, events, cachewaarden en de tijdelijke sleutel verwijderd (0 rijen, 0 secrets met waarde). Tussen 02:48 en 03:13Z gaf de functie overal 500 door Cloudflare 522 richting de eigen REST-API, vlak na de restore; nadien 6/6 rondes 200 zonder codewijziging.
- **Shopify-authenticatie omgebouwd (22-09).** De route die de vault en de README beschreven bestaat niet meer: Shopify laat in de winkeladmin geen nieuwe custom apps meer aanmaken, dus er valt geen `shpat_`-token te kopiëren. De functie vraagt nu zelf een token op met de **client credentials grant** (`POST https://nbiae0-3d.myshopify.com/admin/oauth/access_token`, `grant_type=client_credentials`), cachet het per `shop:client_id` en vernieuwt vijf minuten vóór `expires_in` (86399 s). Hetzelfde client secret ondertekent de webhooks, dus er is één geheim in plaats van twee; `shopify_admin_token` en `shopify_webhook_secret` blijven als terugval bestaan. Een app uit een andere organisatie krijgt `shop_not_permitted`; die fout wordt als leesbare zin doorgegeven in plaats van als ruwe API-tekst. Uitgerold als **v5**, `get_edge_function` bevestigt 17/17 bestanden byte-identiek aan Git; 40/40 Node-tests groen, met nieuwe tests voor tokencaching, -vernieuwing (geïnjecteerde klok), de organisatiefout en dat een geweigerde grant de Admin API nooit bereikt.
- **Installatiepagina live gecontroleerd in een echte browser** (Chromium, 390×844): `/pages/veyr-beheer` rendert als pagina, niet als broncode, met themakop en -voet, `h1` "VEYR Ambassadors — eerste installatie" en de velden `client_id`, `client_secret`, `key`, `key2`. De enige consolefout is een 403 van Shopify's eigen `shop.app/pay/hop`, buiten deze code. Nog geen beheersleutel gezet, dus de installatiepagina staat nog open.
- **Kortingscode maakte geen code aan (25-09, gemeten op Serhats scherm).** Na zijn installatie stond de koppeling groen — `✓ Verbinding werkt: VEYR (nbiae0-3d.myshopify.com)` en `✓ Webhook-ondertekening (client secret) ingesteld` — maar **Goedkeuren + code maken** gaf twee `userErrors`: `applies_on_subscription field is not permitted without the shop using subscriptions` en dezelfde melding voor `applies_on_one_time_purchase`. De mutatie stuurde `appliesOnOneTimePurchase: true` en `appliesOnSubscription: false` mee in `customerGets`; een winkel zónder abonnementen weigert die velden categorisch. Weggelaten past Shopify de code toe op gewone aankopen, precies wat een ambassadorcode nodig heeft. **Live bewezen tegen de echte winkel**: dezelfde mutatie zonder die twee velden gaf nul `userErrors` en een `DiscountCodeNode`; die wegwerpcode is meteen weer verwijderd, de winkel houdt er niets van over. Uitgerold als **v6**, 17/17 byte-identiek aan Git; 41/41 tests groen met een regressietest die afdwingt dat `customerGets` alleen `value` en `items` bevat.
- **Backend (Node 22, in-memory store, nep-Shopify)**: alles van 21-09 plus installatie/hash/login, Vault-secrets met env-voorrang, portalmetafield, webhookregistratie, ordersync, router, PostgREST-headers, `ordersSince`-conversie, halve-cent-afronding.
- **Thema**: dashboardsectie via de Section Rendering API van de draft (`?section_id=veyr-ambassador-dashboard`, HTTP 200, niet-ingelogde toestand): loginknop naar `/customer_authentication/redirect` met precies één `return_url` (fix van 22-09), link naar de inschrijfpagina; inschrijfsectie met het nieuwe eindpunt teruggelezen. `routes.account_login_url` bewijst de nieuwe klantaccounts.
- **Niet live getest**: alles wat de Shopify-koppeling vereist — code aanmaken, klant + metafield schrijven, webhooks registreren, ordersync, Resend. Afgedekt door de tests; het bewijs volgt bij Serhats eerste goedkeuring en eigen testorder. De echte pagina's blijven onmeetbaar zolang ze verborgen zijn (404, ook met previewcookie).

## Uitrol — wat rest, en wie

1. Serhat: in het **Dev Dashboard** (`dev.shopify.com`) de app → *Versions* met de zeven scopes → **Release**, daarna *Home → Install app* op deze winkel. De winkeladmin biedt sinds 2025 geen "custom app aanmaken" meer; app en winkel moeten in dezelfde organisatie zitten, anders weigert Shopify de tokenaanvraag met `shop_not_permitted`.
2. Serhat: `https://veyrjewelry.com/pages/veyr-beheer` openen, **Klant-ID** + **Geheim** (Dev Dashboard → app → *Settings*) + beheersleutel (≥ 12 tekens) invullen; niets via chat of notities. Er is geen `shpat_`-token en geen tweede webhooksleutel meer; het `atkn_…` app automation token is voor CI/CD en werkt hier niet.
3. Serhat: Koppeling → **Webhooks registreren**; Controle toont per topic ✓.
4. Serhat: kostprijzen invullen óf Instellingen → basis `netto_omzet` (bv. 5 %).
5. Optioneel: Resend-sleutel + meldingsadres.
6. Test: inschrijven op `/pages/ambassadors`, goedkeuren, code in Shopify → Kortingen, dashboardlink openen, testorder met code, refund.
7. **Optioneel** publicatiepoort (alleen Serhat): draft `204946178382` publiceren of de vier bestanden via *Code bewerken* in MAIN zetten en beide pagina's zichtbaar maken. Dat geeft een pagina ín de winkel; het programma werkt ook zonder.

## Wat Serhat nog beslist

- Commissiebasis: brutomarge (zijn vraag, vereist kostprijzen) of netto-omzet (eenvoudiger).
- De voorwaarden op de pagina goedkeuren of laten nakijken; niet juridisch gecontroleerd.
- Handmatig goedkeuren houden (advies) of automatisch.
- Fiscaal: commissies aan privépersonen zijn voor hen inkomen en voor VEYR mogelijk fiche-plichtig; drempels met de boekhouder bespreken vóór de eerste uitbetaling.
- Wanneer de pagina's en de draft live gaan.

## Privacy

De persoonlijke dashboardlink is een **bearer-link**: wie hem heeft ziet die cijfers, zonder wachtwoord. Daarom staat er bewust niets gevoeligs op: geen IBAN, geen klant-e-mails, niets van een andere ambassador. Een gelekte link is te herstellen door het `portal_token` in de database te vervangen. De afweging is bewust gemaakt: de alternatieven (wachtwoorden, of inloggen per e-mailcode) vereisen e-mailinfrastructuur die er nog niet is, en de themavariant met Shopify-login blijft beschikbaar zodra de pagina's gepubliceerd zijn.

Naam, e-mail, handle en IBAN staan in Postgres (Supabase, EU-regio, schijfversleuteling), alleen bereikbaar voor de edge function; het beheer maskeert IBAN's behalve in de uitbetaaltabel en de CSV; het ambassador-dashboard toont nooit een IBAN of klantmail. Klant-e-mails van orders worden alleen als SHA-256-hash bewaard (eigen-aankoopcheck), IP-adressen alleen als hash voor de rate limit. Sinds 9 oktober 2025 controleren banken de naam tegen het IBAN (Verification of Payee), daarom vraagt het formulier de volledige naam en moet de rekening op naam van de ambassador staan.

## Gerelateerd

[[veyr]] · [[veyr-store]] · [[current-state]] · [[veyr-merkkern]] · [[veyr-doelgroep]] · [[veyr-trust-remediation]] · [[open-questions]]
