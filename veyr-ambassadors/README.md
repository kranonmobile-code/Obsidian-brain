# VEYR Ambassadors

Een ambassadorprogramma voor veyrjewelry.com zonder maandelijkse app-kosten: inschrijven op de site, een persoonlijke kortingscode van 10 %, commissie per betaalde order, een eigen dashboard voor elke ambassador achter de Shopify-klantlogin, en een beheerpagina voor Serhat. Uitbetaling per overschrijving op een Belgisch IBAN.

Status op 2026-12-27: teambonus en 13 % commissie live (`veyr-ambassadors` v7, `veyr` v3, config `marge / 13 / 30 / 10`).

Status op 2026-09-22: **live en end-to-end getest in een echte browser.** Alle pagina's
staan op veyrjewelry.com; er hoeft niets aan het thema gepubliceerd te worden.

| Wat | Waar |
|---|---|
| Aanmelden (deel deze link) | `https://veyrjewelry.com/pages/ambassadors` |
| Dashboard van een ambassador | `https://veyrjewelry.com/pages/ambassador-dashboard?k=<token>` |
| Jouw beheer | `https://veyrjewelry.com/pages/veyr-beheer` |

> **Waarom geen pagina's op Supabase.** Gemeten op 22-09: Supabase herschrijft
> `content-type: text/html` naar `text/plain` met `nosniff` op `*.supabase.co`, dus een
> browser toont daar de broncode in plaats van de pagina. De twee edge functions leveren
> daarom alleen nog data (JSON) en de HTML van het beheer; de pagina's zelf staan in het
> body-veld van drie Shopify-pagina's. Zie `shopify-pages/`.

**Nog te doen door Serhat, één keer:** de app in het Shopify Dev Dashboard vrijgeven en op
de winkel installeren, dan Klant-ID, Geheim en een beheersleutel invullen op
`https://veyrjewelry.com/pages/veyr-beheer`, op "Webhooks registreren" klikken, en kostprijzen
invullen of de basis op netto-omzet zetten.


## Hoe het werkt

```
functie `veyr` (publiek, geen Shopify nodig)    functie `veyr-ambassadors` (beheer + Shopify)
/veyr/join  ─────────────────────────────────▶ aanvraag in amb_ambassadors (status aangevraagd)
   toont meteen de persoonlijke dashboardlink    │  Serhat keurt goed in /admin (of auto_goedkeuren)
/veyr/me?k=<token> ── leest de database ──────▶ code, deellink, saldo's, orders, uitbetalingen

storefront (thema, optioneel)
/pages/ambassadors  ── POST /signup ──────────▶ dezelfde aanvraag, als JSON
                                                 │  Serhat keurt goed in /admin (of auto_goedkeuren)
                                                 ▼
                                                Shopify Admin API (token uit de client
                                                credentials grant; 24 u geldig, zelfvernieuwend)
                                                 ├─ discountCodeBasicCreate  → code SARAH10 = 10 % korting
                                                 ├─ customer aanmaken/koppelen + tag veyr-ambassador
                                                 └─ metafield veyr.ambassador (json) = cijfers voor het dashboard
Shopify webhooks orders/paid, refunds/create,
orders/cancelled ── POST /webhook (HMAC) ─────▶ amb_commissions: netto excl. btw − kostprijs = marge → 10 %
                                                 → in_wacht (14 d) → uitbetaalbaar → uitbetaald (CSV + bankapp)
/pages/ambassador-dashboard (na Shopify-login) ◀ leest alleen het metafield; geen IBAN, geen klantmails
GET /admin  = Serhats dashboard (eerste keer: installatiepagina; daarna beheersleutel)
GET /health = keepalive
```

| Pad | Wat |
|---|---|
| `supabase/functions/veyr/` | de publieke functie: `/join`, `/me`, `/health`. Praat alleen met Postgres; geen Shopify-client, geen mailer |
| `supabase/functions/veyr-ambassadors/` | de hoofdfunctie: `/signup` (JSON), `/webhook`, `/admin`, `/health` |
| `_shared/core.ts` | pure logica: config, IBAN mod-97, codes, HMAC, commissieberekening, CORS |
| `_shared/signup.ts` | validatie, rate limit, dubbelcheck en de insert. Bewust vrij van Shopify en mail, zodat beide functies hem delen |
| `_shared/join.ts` (in `veyr/`) | de twee publieke HTML-pagina's, server-gerenderd, werkt zonder JavaScript |
| `_shared/webhook.ts`, `admin.ts`, `portal.ts`, `program.ts`, `signup-json.ts` | webhooks + ordersync; beheerpagina; metafield voor de themapagina; goedkeuren/pauzeren; JSON-deur |
| `_shared/config.ts`, `stats.ts` | config- en linkhelpers, en de cijfers die een ambassador mag zien. Gedeeld, Shopify-vrij |
| `_shared/shopify.ts`, `db.ts`, `secrets.ts`, `mail.ts`, `env.ts`, `context.ts` | Shopify Admin GraphQL-client, PostgREST-client + in-memory store voor tests, Vault-secrets, Resend, omgeving |
| `supabase/migrations/*.sql` | tabellen `amb_*` (RLS zonder policies), Vault-RPC's, pg_cron-jobs, citext naar `extensions` |
| `theme/sections/veyr-ambassador.liquid` + `theme/templates/page.ambassador.json` | inschrijfpagina |
| `theme/sections/veyr-ambassador-dashboard.liquid` + `theme/templates/page.ambassador-dashboard.json` | dashboard van de ambassador |
| `test/*.test.mjs` + `test/memory-store.ts` | `node --test 'test/*.test.mjs'` (68 tests, Node 22+, geen Deno nodig). De in-memory store staat in `test/`, niet in de uitgerolde code |
| `.github/workflows/veyr-ambassadors-keepalive.yml` (repo-root) | tweede keepalive; draait alleen vanaf de standaardbranch |

## Regels van het programma (instelbaar in het beheer → Instellingen, tabel `amb_config`)

| Sleutel | Standaard | Betekenis |
|---|---|---|
| `commissie_basis` | `marge` | `marge` = % van (prijs excl. btw − *Cost per item* uit Shopify); `netto_omzet` = % van de netto-omzet excl. btw |
| `commissie_pct` | `10` | commissie voor de ambassador |
| `korting_pct` | `10` | klantkorting op nieuwe codes |
| `wachttijd_dagen` | `14` | retourtermijn; daarna wordt een commissie `uitbetaalbaar` (nachtelijke job 03:05 UTC, ook bij elke beheerpagina-load) |
| `auto_goedkeuren` | `false` | `true` = code meteen bij inschrijving (dan kan iedereen zichzelf 10 % korting geven) |
| `code_eenmalig_per_klant` | `false` | `true` = een klant kan een code maar één keer gebruiken |
| `iban_landen` | `BE` | toegelaten IBAN-landen |
| `min_uitbetaling_eur` | `10` | drempel voor een uitbetaling |
| `notify_email` | leeg | jouw adres voor een melding per nieuwe aanvraag (alleen met Resend) |
| `teambonus_1_pct` | `0` (uit) | teambonus voor de sponsor van de verkoper, als % van wat de verkoper verdient. Serhats keuze 14-12: `30` |
| `teambonus_2_pct` | `0` (uit) | teambonus voor de sponsor daarboven, als % van wat de verkoper verdient. Serhats keuze 14-12: `10` |

## Kortingscodes en andere kortingen (sinds 2026-12-27)

Een ambassadorcode werkt samen met elke andere korting in de winkel: de gratis ketting (product),
de automatische 10 % vanaf €60 (order) en gratis verzending. Shopify weigert een code zodra een
van beide kanten de combinatie niet toelaat, dus `createDiscountCode` zet `combinesWith` voor
product, order en verzending op `true`. Pauzeren verandert daar niets aan; activeren zet het
opnieuw, zodat een oudere code zichzelf herstelt.

De commissie rekent altijd met wat de klant per regel echt betaalde (`discount_allocations`):
prijs − alle kortingen − btw. Een gratis ketting telt als €0 omzet; haar kostprijs wordt niet
van de andere regels afgetrokken, maar moet wel ingevuld zijn, anders blijft de order op `nazien`.
Kostprijzen worden een dag onthouden; **Herbereken** leest ze altijd vers uit Shopify. Is de marge
nul door een te hoog ingetikte kostprijs, dan staat de commissie op `geannuleerd` met de reden
"geen marge op deze order" en blijft de knop **Herbereken** staan.
Staan er twee ambassadorcodes op één order, dan telt de eerste.

## Teambonus (sinds 2026-12-14)

Een ambassador kan anderen uitnodigen met zijn link `…/pages/ambassadors?ref=CODE` (staat in zijn
dashboard als `invite_url`) of door de code in te vullen bij het aanmelden. Wie een ander
uitnodigt, wordt diens sponsor.

- **Alleen verkopen betalen.** Iemand aanmelden levert niets op; er is geen instapgeld, geen
  pakket en geen verplichte aankoop. Dat houdt het buiten het verbod op piramidesystemen
  (WER art. VI.100, 14°).
- Per betaalde order: de verkoper krijgt `commissie_pct` van de marge; zijn sponsor
  `teambonus_1_pct` **van wat de verkoper verdient**; de sponsor daarboven `teambonus_2_pct`.
  Nooit dieper dan die twee lijnen. Met 13 · 30 · 10 kost een order dus hooguit
  13 % × 1,4 = 18,2 % van de marge.
- Een teambonus is een eigen rij in `amb_commissions` met `niveau` 1 of 2, `basis` `teambonus`
  en `bron_commissie_id` naar de rij van de verkoper. Hij volgt die rij: zelfde wachttijd,
  refund verlaagt hem, annulering zet hem op nul, een ontbrekende kostprijs houdt hem op
  `nazien`. Een al uitbetaalde teambonus wordt nooit herschreven, alleen als "te verrekenen"
  genoteerd.
- Geen teambonus bij een sponsor die op het moment van de verkoop gepauzeerd is, of als de
  sponsor zelf met de code van zijn teamlid koopt. Wie later gepauzeerd wordt, houdt wat er al
  stond; bij `geweigerd` vervalt wat nog niet uitbetaald is.
- Is de verkoper al uitbetaald en volgt er nog een refund, dan zakt een nog open teambonus mee.
- Wie onder wie valt staat vast op het moment van de verkoop: de sponsors die dan actief zijn,
  staan in `snapshot.team` van de rij van de verkoper. Herbereken, een refund of de order-sync
  kijkt daarnaar en nooit naar de sponsor van vandaag. Een sponsor wijzigen in het
  beheer ("Sponsor instellen") geldt voor orders vanaf dan; een kring wordt geweigerd.
- Het dashboard toont alleen aantallen (`team.direct`, `team.second`) en bedragen, nooit wie
  er in het team zit.

**Volgorde bij uitrollen:** eerst de migratie `20261214000000_veyr_ambassadors_teambonus.sql`
(additief; zet beide percentages op 0), dan beide functies uitrollen, dan in het beheer de
percentages zetten. Omgekeerd faalt de code, omdat ze de kolom `niveau` al gebruikt.

Vaste regels: verzending, btw en giftcards tellen nooit mee; een order van de ambassador zelf (zelfde e-mailadres of zelfde Shopify-klant) levert niets op; een negatieve marge op één regel trekt niets af van de andere regels; refunds verlagen de commissie naar rato; een order zonder *Cost per item* komt op `nazien` tot je de kostprijs invult en op **Herbereken** klikt; een refund of annulering ná uitbetaling wordt alleen genoteerd als "te verrekenen", nooit meer dan het uitbetaalde bedrag.

Statussen: ambassador `aangevraagd → actief | geweigerd`, `actief ⇄ gepauzeerd` (pauzeren deactiveert de code in Shopify). Commissie `in_wacht → uitbetaalbaar → uitbetaald`, of `nazien`, of `geannuleerd`.

**Het beheer verstuurt zelf geen geld.** Het maakt een CSV met naam, IBAN, bedrag en mededeling; jij doet de overschrijving in je bankapp en klikt daarna op "Markeer als uitbetaald".

## Uitrollen — wat Serhat nog doet (±20 minuten)

1. **App vrijgeven en installeren.** Shopify laat sinds 2025 geen nieuwe custom apps meer aanmaken in de winkeladmin; nieuwe apps komen uit het **Dev Dashboard** (`dev.shopify.com`) of de CLI. Ga daar naar de app → *Versions* → scopes `write_discounts`, `read_discounts`, `read_products`, `read_inventory`, `write_customers`, `read_customers`, `read_orders` → **Release**. Daarna *Home → Install app* op deze winkel. **De app en de winkel moeten in dezelfde Shopify-organisatie zitten**, anders weigert Shopify de tokenaanvraag met `shop_not_permitted`.
2. **Installatiepagina.** Open `https://veyrjewelry.com/pages/veyr-beheer`. Zolang er geen beheersleutel bestaat toont die de installatiepagina: plak **Klant-ID** en **Geheim** (Dev Dashboard → de app → *Settings*, bij de inloggegevens) en kies een beheersleutel van minstens 12 tekens (wachtwoordmanager). Het paar wordt live gecontroleerd tegen `nbiae0-3d.myshopify.com` vóór het wordt opgeslagen. Beide gaan rechtstreeks naar Supabase Vault; de beheersleutel wordt alleen als hash met salt bewaard. Niets hoeft via chat of notities. Hetzelfde geheim ondertekent ook de webhooks, dus er is geen tweede sleutel meer.

   De functie vraagt met dat paar zelf een Admin-API-token op (client credentials grant, `expires_in` 86399 s) en vernieuwt het vijf minuten vóór het verloopt. Er is dus geen `shpat_`-token meer dat je bewaart. Het **app automation token** (`atkn_…`) uit het Dev Dashboard is voor CI/CD en werkt hier **niet**.
3. **Webhooks.** In het beheer bij *Koppeling* op **Webhooks registreren / controleren** klikken: de app maakt `orders/paid`, `refunds/create` en `orders/cancelled` aan op `…/veyr-ambassadors/webhook`. Het blok *Controle* bovenaan toont per topic ✓/✗.
4. **Kostprijzen.** Voor basis `marge` moet elke variant een *Cost per item* hebben (Producten → variant → Kosten per artikel); op 21-09 had geen enkele van de 50 gecontroleerde varianten er een. Alternatief in *Instellingen*: basis `netto_omzet` met een lager percentage (bv. 5 %).
5. **E-mail (optioneel).** Resend-sleutel + meldingsadres bij *Koppeling*. Zonder Resend gaan er geen mails uit; ambassadors zien hun code na goedkeuring in hun dashboard en jij ziet aanvragen in het beheer.
6. **Thema en pagina's (optioneel, publicatie is alleen Serhat).** Het programma draait zonder dit. Wil je de pagina's ook ín de winkel: sectie en sjablonen staan op draft **`204946178382` "Fable + Ambassadors 21-09"**, en de pagina's *Ambassadors* (`/pages/ambassadors`) en *Ambassador dashboard* (`/pages/ambassador-dashboard`) bestaan als **verborgen** pagina's. Live zetten = de draft publiceren of de vier bestanden via *Code bewerken* naar MAIN overzetten, beide pagina's zichtbaar maken en de inschrijfpagina in footer of menu linken. Die themapagina werkt met de klantlogin van de winkel; de losse pagina van de `veyr`-functie werkt met de persoonlijke link.
7. **Testen.** Schrijf jezelf in op `…/functions/v1/veyr/join`, bewaar de persoonlijke link die je krijgt, keur jezelf goed in het beheer, controleer de code onder Shopify → Kortingen, open je dashboardlink, plaats een testorder met de code en kijk of de commissie verschijnt (met basis `marge` en zonder kostprijs: `nazien`); refund de order en kijk of het bedrag zakt.

Mislukt de verwerking van een webhook, dan antwoordt de functie 500 en verwerkt ze Shopify's volgende poging opnieuw; een refund die al geteld is, telt geen tweede keer.

Heb je ooit een webhook gemist (project gepauzeerd, storing), klik dan bij *Koppeling* op **Orders synchroniseren**: de functie leest de orders van de afgelopen 60 dagen (daarna: sinds de vorige sync) uit Shopify en vult ontbrekende commissies aan. Met **Alle ambassador-dashboards bijwerken** worden de metafields opnieuw geschreven.

## Beheer en dashboard in het kort

- **Aanmelden:** `…/functions/v1/veyr/join`. Die link deel je met kandidaten; hij werkt los van de winkel. Na het versturen ziet de kandidaat meteen zijn codewoord en zijn **persoonlijke dashboardlink**, met de vraag die te bewaren. Die link staat ook in het beheer bij elke rij, zodat je hem opnieuw kunt doorsturen.
- **Ambassador:** `…/functions/v1/veyr/me?k=<token>` toont code, deellink, tegels uitbetaalbaar/in wacht/uitbetaald/orders, de laatste 20 orders, de laatste 12 uitbetalingen en de regels. Geen login nodig; de link zelf is de sleutel en toont nooit een IBAN of een klant-e-mail. Wie zijn link kwijt is, vraagt hem bij jou op.
- `/pages/veyr-beheer` (haalt zijn inhoud bij `…/veyr-ambassadors/admin`): *Controle* (verbinding, webhook-ondertekening, webhooks per topic, laatste events, Resend, meldingsadres), *Aanvragen* (goedkeuren + code maken, weigeren, ander codewoord bij conflict), *Ambassadors* (pauzeren/activeren, code opnieuw maken, dashboard bijwerken, markeer uitbetaald), *Uit te betalen* (CSV `?export=uitbetaling`), *Commissies* (herbereken), *Uitbetalingen*, *Instellingen*, *Koppeling* (Klant-ID + Geheim, Resend, webhooks, sync, beheersleutel wijzigen). Cookie 30 dagen, `SameSite=Strict`, geen JavaScript nodig.
- **Themavariant (pas na publicatie):** `/pages/ambassador-dashboard` toont hetzelfde na login met de klantaccounts van de winkel. Die leest het metafield `veyr.ambassador` dat de hoofdfunctie bij elke wijziging schrijft.

## Secrets en omgeving

Secrets staan in Supabase Vault (`amb_*`) achter twee RPC's die alleen de service role mag aanroepen; je zet ze via de installatie- of beheerpagina. Klant-ID en Geheim (`shopify_client_id`, `shopify_client_secret`) zet je alleen via het beheer; voor de oudere secrets wint een omgevingsvariabele in Supabase → Edge Functions → Secrets altijd: `SHOPIFY_ADMIN_TOKEN` (nog ondersteund als terugval zolang er geen Klant-ID/Geheim staat), `SHOPIFY_WEBHOOK_SECRET` (terugval voor de webhookhandtekening), `RESEND_API_KEY`, `ADMIN_KEY` (dan is de sleutel niet meer via het beheer te wijzigen). Optioneel: `SHOPIFY_SHOP` (standaard `nbiae0-3d.myshopify.com`), `SHOPIFY_API_VERSION` (`2026-10`), `SITE_URL`, `FUNCTION_URL`, `MAIL_FROM`, `EXTRA_ORIGINS` (extra CORS-origins, komma-gescheiden). `SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY` zet Supabase zelf.

## Opnieuw uitrollen

- Functies: via de Supabase-MCP (`deploy_edge_function`, `verify_jwt: false`, alle bestanden van die functie) of via de CLI `supabase functions deploy veyr-ambassadors --no-verify-jwt` en `supabase functions deploy veyr --no-verify-jwt`. De publieke functie draagt een **kopie** van de gedeelde bestanden; `test/shared-copies.test.mjs` bewaakt dat die byte-identiek blijven. `--no-verify-jwt` is nodig: browser en Shopify sturen geen Supabase-JWT; elke route controleert zelf (CORS + honeypot + rate limit, HMAC, beheersleutel). Controleer daarna `/health` (200 "ok") en, via `get_edge_function`, dat de bytes gelijk zijn aan Git; de bronnen bevatten bewust geen `\u`-escapes omdat de toollaag die naar letterlijke tekens omzet.
- Database: de migraties in `supabase/migrations/` zijn op 22-09 via MCP toegepast; de remote geschiedenis draagt daarbij de versies `20260922022656` (`veyr_ambassadors`), `20260922023647` (`_v2`), `20260922023802` (`_cron`), `20260922075513` (`_citext_schema`) en `veyr_ambassadors_public_pages` (kolom `portal_token`), niet de bestandsnamen hier. Voor een nieuw project volstaat `supabase db push`.
- Keepalive: pg_cron-job `veyr-ambassadors-keepalive` (elke 2 dagen 06:17 UTC, `net.http_get` naar `/health`) plus de GitHub-workflow om de 3 dagen; het gratis tier pauzeert na 7 dagen zonder verkeer. Job `veyr-ambassadors-release` zet elke nacht 03:05 UTC commissies op `uitbetaalbaar`.

## Privacy en geld

- De persoonlijke dashboardlink is een **bearer-link**: wie hem heeft, ziet die cijfers. Daarom staat er niets gevoeligs op: geen IBAN, geen klant-e-mails, niets van een andere ambassador. Raakt iemand zijn link kwijt of in verkeerde handen, dan is dat op te lossen door het token in de database te vervangen.
- IBAN's staan in Postgres (Supabase, EU-regio, versleutelde schijf) achter RLS zonder policies: alleen de edge functions lezen ze. Het beheer maskeert ze (`BE** **** **** 7034`), behalve in de tabel "Uit te betalen" en de CSV. Ambassadors zien nooit een IBAN of een klant-e-mail; klantmails van orders worden alleen als SHA-256-hash bewaard, IP-adressen alleen als hash voor de rate limit.
- Sinds oktober 2025 controleren banken bij een SEPA-overschrijving de naam tegen het IBAN (Verification of Payee); daarom vraagt het formulier voor- en achternaam en moet de rekening op naam van de ambassador staan.
- Commissies aan privépersonen zijn voor hen inkomen en voor jou een kost met mogelijke fiche-verplichting; bespreek de drempels met je boekhouder vóór de eerste uitbetaling.
- De voorwaarden op de inschrijfpagina zijn een **voorstel**; er is geen juridische controle gebeurd.
