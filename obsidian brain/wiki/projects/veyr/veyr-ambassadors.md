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
updated: 2026-09-21
verified_at: 2026-09-21
owner: Serhat
review_after: 2026-10-05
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

> [!warning] Status 2026-09-21: `in-draft`, niets gepubliceerd, backend nog niet uitgerold
> Serhat vroeg op 21-09 een ambassadorsysteem: inschrijven via de site met e-mail, een eigen kortingscode van 10 %, per order een deel van de winstmarge, uitbetaling op een Belgisch IBAN. Alles is gebouwd en getest, maar **drie poorten staan nog open**: (1) het Supabase-project `wfjajusprumtfeepjzhy` staat op `INACTIVE` en de restore werd in deze sessie door de toolpolicy geweigerd, dus migratie en functies zijn niet uitgerold; (2) de themapagina staat op een UNPUBLISHED draft en de Shopify-pagina is verborgen; (3) de programmaregels hieronder zijn een **voorstel** tot Serhat ze bevestigt. Live storefront-IDs en themerollen: [[current-state]].

## Waarom zelf gebouwd

- **Shopify Collabs** (gratis app van Shopify) neemt alleen creators uit de VS, Canada en het VK aan; een Belgische ambassador kan er niet in. Bron: Omnisend, Charle en de Shopify Help Center-pagina over Collabs-programma's, geraadpleegd 21-09 (derdenfeit, kan veranderen).
- Betaalde affiliate-apps (UpPromote, Refersion, GoAffPro, Social Snowball) kosten maandelijks en betalen via PayPal; Serhat wil alleen een IBAN. Budgetregel: eerst de gratis route.
- Eigen bouw kost €0 per maand op het gratis Supabase-tier plus Shopify Basic (het plan is sinds een niet-gemeten moment vóór 21-09 **Basic**, niet meer Advanced → [[current-state]]).

## Programmaregels — `voorstel` tot Serhat bevestigt

| Regel | Waarde nu (`amb_config`) | Opmerking |
|---|---|---|
| Klantkorting op de code | 10 % op alles, combineerbaar met verzendkorting, niet met andere codes | Serhats vraag |
| Commissie | **10 % van de brutomarge** per betaalde order: prijs excl. btw − *Cost per item* uit Shopify | Serhats vraag ("10 % van de winstmarge"); brutomarge is het enige wat automatisch te berekenen is |
| Alternatief in één klik | 10 % (of bv. 5 %) van de netto-omzet excl. btw | eenvoudiger uit te leggen aan ambassadors, geen kostprijzen nodig |
| Wachttijd | 14 dagen (= retourtermijn, [[current-state]]) | daarna `uitbetaalbaar` |
| Minimum uitbetaling | €10 | drempel voor de CSV |
| Goedkeuring | **handmatig** door Serhat | anders geeft iedereen zichzelf 10 % korting via een eigen code |
| Code één keer per klant | nee | herhaalaankopen tellen mee |
| IBAN-landen | BE | uitbreidbaar naar SEPA-landen |
| Eigen aankopen | tellen nooit mee | zelfde e-mailadres als de ambassador |
| Verzending, btw, giftcards | tellen nooit mee | |
| Refund / annulering | verlaagt of annuleert de commissie; na uitbetaling alleen genoteerd "te verrekenen" | |
| Leeftijd | 18+ (doelgroep-ondergrens, [[veyr-doelgroep]]) | vinkje in het formulier |
| Openbaarmaking | ambassador zegt dat het zijn/haar code is; geen betaalde ads op de merknaam, geen couponsites | in de voorwaarden op de pagina |

Statussen: ambassador `aangevraagd → actief | geweigerd`, `actief ⇄ gepauzeerd` (pauzeren deactiveert de Shopify-code). Commissie `in_wacht → uitbetaalbaar → uitbetaald`, of `nazien` (kostprijs ontbreekt), of `geannuleerd`. **Het dashboard verstuurt geen geld**: het levert een CSV met naam, IBAN, bedrag en mededeling; Serhat doet de overschrijving zelf en klikt daarna op "Markeer als uitbetaald".

> [!danger] Kostprijzen ontbreken
> Op 21-09 had **geen enkele** van de 50 gecontroleerde actieve varianten een *Cost per item* (`inventoryItem.unitCost: null`). Met basis `marge` komt daardoor elke commissie op `nazien` tot Serhat de kostprijzen invult of de basis op `netto_omzet` zet. Dit is een beslissing van Serhat, geen bug.

## Architectuur en waar alles staat

| Onderdeel | Waar | Stand 21-09 |
|---|---|---|
| Code en tests | repo `veyr-ambassadors/` (README in het Nederlands met alle uitrolstappen) | 32 Node-tests groen (`node --test 'test/*.test.mjs'`), geen Deno nodig |
| Database | Supabase-project `wfjajusprumtfeepjzhy` (org "Nachtwinkel herentals", regio eu-west-1 Ierland), tabellen `amb_*` in `public`, RLS zonder policies | migratie geschreven, **niet toegepast**: project `INACTIVE` |
| Edge functions | `ambassador-signup` (publiek, CORS + honeypot + 5/uur per IP), `shopify-webhook` (HMAC), `ambassador-admin` (dashboard, login met `ADMIN_KEY`, cookie) | geschreven en lokaal getest, **niet uitgerold** |
| Shopify-koppeling | custom app met scopes `write_discounts, read_discounts, read_products, read_inventory`; webhooks `orders/paid`, `refunds/create`, `orders/cancelled` handmatig in Instellingen → Meldingen | nog door Serhat aan te maken; secrets alleen in Supabase, nooit in de vault |
| Themasectie | `sections/veyr-ambassador.liquid` 26.128 bytes, `md5 6c7313ded9addc7e304323ba30ed256f`; `templates/page.ambassador.json` 127 bytes, `md5 e4670155a4c9ce283926eee8ec753db8` — op draft **`204946178382` "Fable + Ambassadors 21-09"** (duplicaat van MAIN Fable via `themeDuplicate`, `UNPUBLISHED`); bronkopieën in `assets/site/theme-secties/*-2026-09-21.*` | `in-draft` |
| Shopify-pagina | *Ambassadors*, handle `ambassadors`, `gid://shopify/Page/749354647886`, sjabloon `page.ambassador`, **verborgen** (`isPublished: false`) | aangemaakt 21-09 |
| Keepalive | `.github/workflows/veyr-ambassadors-keepalive.yml` pingt elke 3 dagen `…/ambassador-admin?ping=1` | gratis Supabase pauzeert na 7 dagen stilte |
| E-mail | optioneel via Resend (`RESEND_API_KEY`); zonder Resend staan codes op het scherm en in het dashboard | niet ingesteld |

De regex in de sectie-JS die accenten uit het codewoord haalt bevat de tekens U+0300–U+036F letterlijk (geen `\u`-escapes): de MCP-upload zet escapes om, en het lokale bestand is aan de geüploade bytes gelijkgetrokken.

## Gemeten op 21-09

- **Backend** (Node 22, in-memory store, nep-Shopify): inschrijving handmatig en automatisch, veldvalidatie, honeypot, rate limit, dubbel e-mailadres en dubbele code, IBAN mod-97 (BE/NL geldig, één cijfer fout = ongeldig), HMAC gelijk aan `node:crypto`, commissie op marge (€3,00 op de testorder), ontbrekende kostprijs → `nazien`, netto-omzetbasis, refund naar rato, volledige refund → €0, negatieve marge telt nooit mee, giftcard genegeerd, eigen aankoop → `geannuleerd`, duplicaat-webhook, annulering, refund na uitbetaling alleen geannoteerd, dashboard-login/uitloggen/goedkeuren/uitbetalen/CSV/instellingen/herbereken/codeconflict, PostgREST-headers.
- **Sectie** (Section Rendering API van de draft, offline gerenderd met gespiegelde CSS en fonts, Chromium 390 en 1280 px): fonts Instrument Serif/Sans geladen, geen horizontale overflow, nul console-fouten uit de sectie, invoervelden 50 px hoog, knop 52 px, vinkje 24 px met klikbaar label (43 px op mobiel). Contrast op `#050505`: eyebrow 5,9:1, intro 10,4:1, hint 5,3:1, "optional" 6,3:1 (was 4,46 vóór de fix), voorwaarden 7,8:1; knoptekst op de lichtste gradientstop 4,57:1. Formulierflow met gemockt eindpunt: codevoorbeeld `ELISE10` uit "Élise", lege verzending toont vier veldfouten en focust het eerste veld, serverfout landt bij het juiste veld, 429 en netwerkfout tonen een formulierfout, succes verbergt het formulier en toont "Thanks, Élise." of de code `SAM10`. Bewijs: `assets/site/veyr-ambassadors-390-2026-09-21.png` en `-1280-`.
- **Niet gemeten**: de echte Shopify-pagina (verborgen pagina's geven 404, ook met preview-cookie), de edge functions op Supabase zelf, Resend, de webhook-handtekening van Shopify in productie.

## Uitrol — volgorde en eigenaar

1. Serhat: Supabase-project herstellen (Dashboard → Restore). Daarna kan Claude via MCP de migratie toepassen en de drie functies uitrollen (`verify_jwt` uit), of Serhat via de CLI (README).
2. Serhat: custom app + token, drie webhooks + signing secret, `ADMIN_KEY`; alles alleen in Supabase → Edge Functions → Secrets.
3. Serhat: kostprijzen invullen óf basis op `netto_omzet` zetten.
4. Testen: inschrijven, goedkeuren, testorder met code, refund.
5. Publicatiepoort (alleen Serhat): draft `204946178382` publiceren of de twee bestanden via *Code bewerken* in MAIN zetten, pagina zichtbaar maken, link in footer/menu.

## Wat Serhat nog beslist

- Commissiebasis: brutomarge (zijn vraag, vereist kostprijzen) of netto-omzet (eenvoudiger).
- De voorwaarden op de pagina goedkeuren of laten nakijken; ze zijn niet juridisch gecontroleerd.
- Handmatig goedkeuren houden (advies) of automatisch.
- Fiscaal: commissies aan privépersonen zijn voor hen inkomen en voor VEYR mogelijk fiche-plichtig; drempels met de boekhouder bespreken vóór de eerste uitbetaling.
- Wanneer de pagina en de draft live gaan.

## Privacy

Naam, e-mail, handle en IBAN staan in Postgres (Supabase, EU-regio, schijfversleuteling), alleen bereikbaar voor de edge functions; het dashboard maskeert IBAN's behalve in de uitbetaaltabel en de CSV. Klant-e-mails van orders worden alleen als SHA-256-hash bewaard (voor de eigen-aankoopcheck). IP-adressen alleen als hash, een dag lang, voor de rate limit. Sinds 9 oktober 2025 controleren banken de naam tegen het IBAN (Verification of Payee), daarom vraagt het formulier de volledige naam en moet de rekening op naam van de ambassador staan.

## Gerelateerd

[[veyr]] · [[veyr-store]] · [[current-state]] · [[veyr-merkkern]] · [[veyr-doelgroep]] · [[veyr-trust-remediation]] · [[open-questions]]
