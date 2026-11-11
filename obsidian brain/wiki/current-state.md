---
tags:
  - core
  - current-state
project_id: serhat-second-brain
knowledge_id: core-current-state
type: current-state
status: current
confidence: confirmed
updated: 2026-11-11
verified_at: 2026-11-11
verified_scopes:
  target_theme: 2026-11-11
  theme_roles: 2026-11-11
  live_homepage_html: 2026-11-11
  shop_plan: 2026-09-21
  variant_costs: 2026-09-21
  traffic: 2026-11-11
  ambassador_program: 2026-11-11
  ambassador_shopify_objects: 2026-11-11
  installed_apps: 2026-08-22
  shopify_admin: 2026-08-18T23:55:00Z
  public_storefront: 2026-08-24
  catalog: 2026-11-11
  policies: 2026-08-24
  discounts: 2026-08-24
  channel_publication: 2026-11-11
owner: Serhat
review_after: 2026-08-25
authority_for:
  - operational-snapshot
  - live-store-state
---

# 📍 CURRENT STATE — wat er nú echt is

> [!danger] Feiten, geen plan
> Lees dit vóór [[hot]]. `verified_at` is alleen de **nieuwste meting ergens** in deze notitie; vertrouw voor een taak op de relevante `verified_scope`. Detailbewijs, checksums en historische vergelijkingen: [[veyr-state-verificatie-2026-08-18-22]].

## Door Serhat verklaard

| Feit | Waarde | Verklaard |
|---|---|---|
| **Retourtermijn** | **14 dagen** | 2026-08-18 |
| **Levertijd** | **maximaal 7 dagen** | 2026-08-18 |
| **Prijsband** | **€20–40** reguliere collectie | 2026-08-18 |
| **Doelgroep** | beslist; exacte definitie alleen in [[veyr-doelgroep]] | 2026-08-18 |
| **Merkbesturing** | iedere VEYR-opdracht via [[veyr-merkkern]] en eerst *how should it feel?*; hoofdgedachte, volume-as en ongemarkeerd product zijn `beslist`; publiek lexicon blijft `voorstel` | 2026-08-22 |
| **Ambassadorprogramma** | inschrijven via de site met e-mail; eigen code met **10 % klantkorting**; per order **10 % van de winstmarge**; alleen een **Belgisch IBAN** nodig; eigen dashboard voor ambassadors achter de Shopify-klantlogin en een beheer voor Serhat. Backend live sinds 22-09, koppeling (app vrijgeven + installeren, dan Klant-ID en Geheim invullen) en publicatie zijn van Serhat. Regels, code en stand: [[veyr-ambassadors]] | 2026-09-22 |

## Shopify Admin — `shopify_admin` · 2026-08-18 23:55Z

| Feit | Gemeten waarde | Status |
|---|---|---|
| Winkel / plan | **veyrjewelry.com** (`nbiae0-3d.myshopify.com`) · EUR · Europe/Brussels · plan **Basic** (hermeten 2026-09-21 via de Shopify-MCP, scope `shop_plan`; op 18-08 was het **Advanced** — de wijziging viel tussen beide metingen en is niet door Claude-sessies gedaan) | `live-geverifieerd` op meetmoment |
| Orders / klanten | **1 / 2** | `live-geverifieerd` op meetmoment |
| **Actieve producten** | **28** | `live-geverifieerd` op meetmoment |
| Drafts | **1** | `live-geverifieerd` op meetmoment |
| MAIN-theme | **`203734876494` "Fable "** is MAIN (scope `theme_roles`, themelijst hermeten 2026-09-21 ~23:09Z). `202626138446` en Fable dragen allebei `updatedAt` 2026-09-12T15:37:08Z — het publicatiemoment — en `202626138446` staat sindsdien UNPUBLISHED. Publicatie niet door Claude-sessies uitgevoerd. Negen themes in de lijst, plus sinds 21-09 het duplicaat `204946178382` "Fable + Ambassadors 21-09" (UNPUBLISHED) | `gepubliceerd`; homepage-HTML op 21-09 `live-geverifieerd` (zie hieronder); visuele, PDP-, cart- en checkout-live-QA van Fable ontbreekt |

## ✅ Live homepage — `live_homepage_html` · 2026-09-21 ~23:55Z

> [!success] Het dubbele intro en het loadingscherm zijn live weg
> `GET https://veyrjewelry.com/` zonder previewcookie: HTTP 200, 398.014 bytes, assetpad uitsluitend `cdn/shop/t/31` (Fable). Tellingen in de HTML: `data-veyr-store-intro` 0, `veyr-page-transition` 0, `veyr-thinking-orb` 0, `class="veyr-oi"` 1, `veyr-oi__skip` 0. Serhat heeft Fable dus op 12-09 15:37Z zelf gepubliceerd, mét de intro-fixes van 11/12-09. Dit is één HTML-meting van de homepage: geen visuele test, geen PDP, cart of checkout. Alles wat in de Fable-tabel hieronder `in-draft` heet, is daarmee als publicatiestatus `gepubliceerd`, zonder dat het per onderdeel live is geverifieerd.

## Historisch — live storefront draaide een dubbel intro (gemeten 2026-09-09; vervangen door de hermeting van 21-09 hierboven)

> [!danger] Wat een bezoeker op veyrjewelry.com nú krijgt
> De **MAIN**-theme `202626138446` (assetpad `cdn/shop/t/29`) levert in één en dezelfde HTML **twee** introlagen tegelijk: de oude drie-scene `data-veyr-store-intro` én de nieuwe `class="veyr-oi"`, plus het Voltage Bloom-loadingscherm. Bovendien laadt `veyr-page-transition.js`, dat elke interne link afvangt en de navigatie **240 ms** vertraagt. Gemeten door de live HTML op te halen (HTTP 200). De reparatie van 09-09 zit **alleen in de Fable-draft**; live is er niets veranderd.

## Doeldraft — `target_theme` · themelijst 2026-09-08 13:19Z; Fable-bestanden 2026-09-10 08:44Z

> [!warning] De werkdraft is verschoven naar `203734876494` "Fable "
> De blokken hieronder over `202653794638` blijven gelden als meting van 23/24-08, maar dat is **niet langer de nieuwste draft**. Op 08-09 telt de themelijst negen themes; MAIN is nog steeds `202626138446`. De nieuwste werkdraft is **`203734876494` "Fable "** (`UNPUBLISHED`, aangemaakt 2026-09-04, laatst gewijzigd 2026-09-07 23:42:44Z vóór deze sessie), met daarnaast een kopie `203891933518` "Kopie van Fable " (`UNPUBLISHED`, 2026-09-07 15:31Z). De Fable-lijn stond tot deze sessie **volledig niet in de vault**: alles wat sinds 04-09 in die draft is gebouwd is ongedocumenteerd, en deze meting dekt uitsluitend de themelijst en de bestanden die hieronder met naam staan.

> [!success] Fable is sinds 2026-09-12 15:37:08Z MAIN
> Gemeten op 21-09 in de themelijst (scope `theme_roles`); zie de MAIN-rij en de homepage-hermeting hierboven. De rijen hieronder houden de meetstatus van hun meetmoment; als publicatiestatus geldt nu `gepubliceerd`, met alleen de homepage-HTML van 21-09 als live bewijs. Nieuwe wijzigingen gaan niet meer naar Fable (MAIN is via de MCP niet beschrijfbaar) maar naar het duplicaat `204946178382`.

| Fable-draft `203734876494` | Gemeten conclusie 2026-09-08 t/m 2026-09-12 | Status |
|---|---|---|
| Sectievolgorde `templates/index.json` | live-bar → hero → AURELIS ball court → bestsellers → **material** → manifesto → categorieën → SEO-FAQ → scroll-intro | `in-draft` |
| `sections/veyr-material.liquid` | **herontworpen v2 en byte-exact weggeschreven** op 08-09: 38.264 bytes, `md5 36299ba98ef9f7be6ed1db19f98909db`, teruggelezen en gelijk aan de bronkopie in `assets/site/theme-secties/` | `in-draft` |
| `snippets/veyr-trust-strip.liquid` | **dichter en sneller gezet** op 09-09: 18.470 bytes, `md5 75d97e591d814234040689a3036c4c88`. Buren van opacity 0,06 (mobiel) / 0,43 (desktop) naar 0,55 met blur-diepte; drum strakker; één baancurve voor alle breedtes | `in-draft` |
| `sections/veyr-hero.liquid` | 12.246 bytes, `md5 741c572cb17c935e59fdea48064043cd` — alleen de twee snelheidsregelaars: bereik `ticker_speed` min 20→8 en `chain_speed` min 16→6, defaults 34→16 en 28→14, met uitleg erbij. Film, statement-copy en layout ongewijzigd | `in-draft` |
| `templates/index.json` | 12.460 bytes, `md5 720a5f13639fa5e369f717fdf8504207` — uitsluitend `veyr_hero.ticker_speed` 34→16 en `chain_speed` 30→14. Alle negen secties, blokken, `block_order` en overige settings zijn per sleutel en per waarde geverifieerd vóór het schrijven; bestand herserialiseerd met letterlijke `·`/`—`/`€` in plaats van `\uXXXX`, wat Shopify bij de eerste editor-save weer normaliseert | `in-draft` |
| `veyr_material`-settings in `index.json` | leeg (`{}`) — de sectie draait dus volledig op de schema-defaults | gemeten |
| Bandtempo na 09-09 | één omwenteling 16 s, dus een nieuw USP-item elke **2,3 s** (was 4,9 s); kettingen 14 s per tegel (was 30 s) | `in-draft` |
| `layout/theme.liquid` | 6.245 bytes, `md5 b5aa5ba264145af79281f241602f6933` — **loadingscherm en oude drie-scene intro volledig verwijderd** (head én body). De nieuwe VEYR Scroll Intro laadt via de sectie en is ongemoeid | `in-draft` |
| `assets/veyr-pdp-compact.css` | **nieuw** op 10-09: 3.049 bytes, `md5 10c61023e0980dabb775e8dd875b4d79`. Elf desktopregels + vier mobiele regels die uitsluitend verticale spacing van de PDP verkleinen; elke selector begint met `.shopify-section` omdat de sectie-CSS inline in de `<body>` staat en anders wint | `in-draft` |
| `snippets/stylesheets.liquid` | 290 bytes, `md5 66c010c3a7a6550018fa817c327a42a0` — laadt dat asset alleen als `template.name == 'product'`. Was 179 bytes / `d974616917a711067861b01db67bee2e` | `in-draft` |
| `templates/product.json` | 11.930 bytes, `md5 80b6f945533a01616314a657c81290d9` — uitsluitend blok `product_list_zR9Cym`: `padding-block-start` 60→32, `padding-block-end` 72→40. Overige blokken en settings ongewijzigd | `in-draft` |
| PDP-compactheid na 10-09 | gemeten op de **verzonden** draft, offline gerenderd uit de gespiegelde previewpagina: 390 px van 4.924 → **4.640 px** hoog en 534 → **346 px** lege ruimte ≥12 px; 1280 px van 4.048 → **3.844 px** en 364 → **238 px**. Tapdoelmeting vóór/na identiek (9 knoppen/links <44 px, allemaal al bestaand) | `live-geverifieerd op de draftpreview`, niet op MAIN |
| `assets/veyr-oi.css` | 10.300 bytes, `md5 e27016e6f71dd2d4f778d988a5a05ea6` — de zwarte plaat achter het intrologo staat nu op `closest-side` in plaats van de standaard `farthest-corner`, plus drie zwarte `drop-shadow`-lagen op het logo zelf | `in-draft` |
| `assets/veyr-oi.js` | 10.929 bytes, `md5 36a868d76878d1cbffbcd72547967294` — uitsluitend de maat van die plaat in `placeLogo`: `dw*0.52 × dh*0.17` → `dw*0.50 × dh*0.26` | `in-draft` |
| Zichtbare rand rond het intrologo | weg. Gemeten alphasprong over de elementrand van de plaat, op de door Shopify uitgeleverde bestanden: ≤ **0,0141** op 390/430/768/1280/1600 px; was 0,463 links en 0,492 rechts op 390 px | `live-geverifieerd op de draftpreview`, niet op MAIN |
| `veyr-logo-emblem-transparent.png` | **al volledig transparant**: 793 × 772, 84,8 % van de pixels op alpha 0, alle vier de hoeken `rgba(0,0,0,0)`, halftransparante pixels bijna wit (antialiasrand). Enige embleembestand in Shopify Files. De zwarte achtergrond kwam uit de CSS, niet uit dit bestand | gemeten |
| Embleem ín de intro-film | `veyr-intro-scrub.mp4` (810 × 1440, 12,42 s) tekent in de kettingscene een eigen, afwijkend embleem, ~12 px rechts en ~15 px onder het echte logo. Daarom is de zwarte plaat nodig; zonder plaat staan er twee emblemen door elkaar | gemeten, onopgelost aan de bron |
| `sections/veyr-scroll-intro.liquid` | 8.609 bytes, `md5 4193495dfb71dc0684ece777bd8c4ed4` — de veeg-aanwijzing is nu een hand die omhoog veegt (SVG-lijnwerk met donkere vulling) plus chevrons en een lichtveeg langs de onderrand; het oude streepje is weg | `in-draft` |
| `assets/veyr-oi.js` | 13.315 bytes, `md5 7df7f618241d68711ba795a2eaeb221e` — haltes komen uit de `data-k` van de beats (`STOPS` = 0,1,2,4,6) in plaats van uit elke filmscene; de aanwijzing blijft zichtbaar tot de eindkaart; 12-09 een snelheidsplafond in filmseconden per seconde plus zachtere demping (6,5 → 3,6) | `in-draft` |
| `assets/veyr-oi.css` | 11.996 bytes, `md5 26ea4df5a267c547085e046407722edb` — stijl van de nieuwe aanwijzing, met een compacte variant onder `max-height: 800px` | `in-draft` |
| Intro-navigatie na 11-09 | **vier vegen in plaats van zes**: scene 1 (3,19 s) → 2 (4,61 s) → 4 (8,77 s, *Remember us!* + logo) → 6 (12,31 s, VEYR + Tap me). Scene 3 (zwart gat) en 5 (halve kettingen) hebben geen eigen tekst en zijn geen halte meer; de veeg loopt er doorheen | `live-geverifieerd op de draftpreview`, niet op MAIN |
| Intro niet over te slaan (12-09) | de `skip`-knop en de Escape-uitgang zijn weg, en de knop op de eindkaart staat op `tabIndex −1` tot die kaart in beeld is — daarvoor was hij onzichtbaar al met de tabtoets aan te klikken. Enige uitgang: de intro uitspelen en op de knop drukken. Toetsenbordroute blijft bestaan via pijltjes/spatiebalk; faalt de JS, dan houdt `.veyr-oi` zijn `hidden` en opent de winkel normaal | `live-geverifieerd op de draftpreview`, niet op MAIN |
| Landingssnelheid na 12-09 | de exponentiële demping deed er even lang over ongeacht de afstand, dus speelde de sprong `2→4` op **9,0×** (en `0→1` op 6,9×, `4→6` op 7,7×). Met een plafond in filmseconden per seconde (`scene_speed`, standaard 2,4) is dat **0,9× tot 1,8×** geworden; de sprong door het zwarte gat duurt nu 2,35 s voor 4,14 s film. Gemeten aan de voortgangsbalk, niet aan `video.currentTime` (die loopt bij een scrub achter) | `live-geverifieerd op de draftpreview`, niet op MAIN |
| Leesbaarheid aanwijzing | contrast op de scrim `Swipe up!` **19,8:1**, sublijn **11,9:1**; geen horizontale overflow en geen console-fouten op 390/360/430/320 px; vrije ruimte tot de tekstkaart 0/32/18/7 px; bij reduced motion staan alle animaties uit en staat de hand statisch omhoog | gemeten |
| Draftpreview | de Fable-draft is opvraagbaar via `?preview_theme_id=203734876494`, assetpad `cdn/shop/t/31`. Voor/na-vergelijking op de gerenderde HTML bevestigt: negen sporen van loader en oude intro weg, nieuwe intro en alle secties intact | `live-geverifieerd op de draftpreview`, niet op MAIN |
| Dode bestanden na de ingreep | `veyr-page-transition.css/.js`, `veyr-thinking-orb.js`, `veyr-store-intro.css/.js`, `snippets/veyr-store-intro.liquid` en de `veyr-intro-crown/form/yours*.jpg` staan nog in de theme maar worden **nergens meer geladen**: hun enige verwijzing stond in de layout, die voor élke pagina geldt. Verwijderen kan alleen Serhat in de theme-editor — `themeFilesDelete` is op naam geblokkeerd door de MCP-veiligheidspolicy, ongeacht toestemming (hertest 09-09) | open, alleen cosmetisch |
| Tijdelijk overdrachtsbestand opgeruimd | `veyr-material-v2.txt` (Shopify Files, `GenericFile/73578289103182`), op 08-09 door mij gemaakt om de materiaalsectie over te zetten, is op 09-09 verwijderd via `fileDelete`. Bron bevestigt: node `null` en filenamezoekopdracht leeg; de CDN-URL gaf nog even 200 door randcache | opgelost |
| Restanten van deze sessie | `snippets/veyr-write-test.liquid` (inerte schrijfprobe) staat nog in de draft; theme-bestanden verwijderen is via de MCP-poort geblokkeerd | open |
| Niet gemeten | alle overige Fable-bestanden, een diff tegen MAIN of tegen `202653794638`, en previewcontrole van alle sjablonen behalve `index` en `product` | open |

## Hermeting 2026-11-11 — na 6,5 week stilte · `traffic` · `theme_roles` · `catalog`

> [!danger] Eén order ooit, en het verkeer stort in
> Dit is de beslissende meting van dit kwartaal. Alles hieronder komt uit de Shopify Admin API en ShopifyQL op 11-11.

| Feit | Gemeten waarde | Status |
|---|---|---|
| Sessies per maand | juli 142 · augustus 711 · september 318 · **oktober 61** · november (11 dagen) **13**. Totaal 1.245 over 120 dagen | gemeten |
| Verkeersbron (120 d) | `direct` **1.178** · google 39 · fulfiz 7 · facebook 4 · twitter 4 · chatgpt 4 · tiktok 4 · bing 2 · instagram 1. **Alle social samen: 13 sessies in vier maanden** | gemeten |
| Interpretatie van `direct` | Afgeleid, geen meting: het overgrote deel is Serhat zelf plus de bouwsessies. Bewijs: `/pages/veyr-beheer` kreeg 7 sessies (alleen hij en Claude openen die), de piek valt samen met de bouwweken in augustus, en er liep geen campagne. Echte externe bezoekers in 120 dagen liggen daarmee in de orde van **enkele tientallen** | afgeleide analyse |
| Orders | **1 order ooit**: `#1001`, 2026-08-07, € 27,88, PAID + FULFILLED, zonder kortingscode. Sindsdien nul | gemeten |
| Landingspagina's (60 d) | `/` 197 · `/nl` 16 · `/pages/veyr-beheer` 7 · productpagina's 1–4 elk. Niemand landt via zoek op een product | gemeten |
| MAIN-theme | **Serhat heeft gepubliceerd.** `204946178382` "Fable + Ambassadors 21-09" is sinds ±30-09 MAIN; `203734876494` "Fable " staat nu UNPUBLISHED. De ambassador-CTA van 26-09 staat dus **live** op de homepage | `gepubliceerd` |
| Onbekend theme | `206910947662` "VEYR optimization review 15-10", UNPUBLISHED, aangemaakt én voor het laatst gewijzigd op 15-10 binnen 16 minuten. Herkomst niet vastgesteld — vraag aan Serhat | open vraag |
| Eerste mobiele bezoek | Gemeten in Chromium op 390×844: **32,8 MB transfer waarvan 29,6 MB video**, 226 requests, FCP 1,16 s, load 2,06 s op een datacenterlijn. `body` staat op `overflow: hidden` en het bovenste element is `veyr-oi__logolayer` met klasse `veyr-oi-lock`: de scroll is vergrendeld tot de bezoeker door de intro veegt. Eerste scherm toont "SWIPE UP! — ONE SWIPE PER SCENE", geen juweel, geen product | `live-geverifieerd` |
| Catalogus | 29 producten. **9 ACTIEVE producten hebben geen `onlineStoreUrl`** en zijn dus onzichtbaar in de winkel: Bar Pendant Chain 58 CM, Curb Bracelet 10 MM, Franco Bracelet 8 MM, Gunmetal Box Bracelet 7 MM, Hammered Cuff 6 MM, Paperclip Bracelet 2 MM, Paperclip Chain 2 MM, Rope Bracelet 6 MM, Round Box Chain 2.5 MM. Plus `everyday-bracelet-duo` op DRAFT. Onveranderd sinds de audit van 24-08 | gemeten |
| Voorraad — correctie | `totalInventory: 0` op elf producten is een **artefact**: de varianten zijn `tracked: false` met `availableForSale: true` en 9999 per variant. Er is géén voorraadprobleem en de homepage toont geen uitverkochte producten | gemeten, eerdere zorg weerlegd |
| ZAEVR en countdown — opgelost | `ZAEVR` komt op de live homepage alleen nog voor in de bestandsnaam van de hero-poster, niet als zichtbare code. De countdown is alleen nog JavaScript; alle vier de live-bar-berichten hebben een lege `countdown_end`. Twee van de acht blockers van 24-08 zijn daarmee weg | gemeten |
| Ambassadorprogramma | Koppeling werkt, code **`SERHAT10` bestaat en is ACTIVE** (0 keer gebruikt), klant `serhat sahin` draagt de tag `veyr-ambassador`, beide edge functions geven 200. **Maar: `webhookSubscriptions` is leeg.** Geen enkele webhook geregistreerd, dus een order met een ambassadorcode levert stil nul commissie op | gemeten — **actieve storing** |
| Shopify Admin API | Staat inmiddels op 2026-10. `codeDiscountNodes`, `WebhookSubscription.endpoint`, `Product.publishedOnCurrentPublication` en `Publication.name` zijn vervallen. De edge function pint `2025-07` en draait nog, maar `listWebhooks()` gebruikt het vervallen `endpoint`-veld — dat breekt zodra 2025-07 uitgefaseerd wordt | derdenfeit, nog geen storing |

### Ambassadors — live op de winkel, wacht alleen op de Shopify-koppeling · `ambassador_program` · 2026-09-22

| Feit | Gemeten waarde | Status |
|---|---|---|
| Supabase-project `wfjajusprumtfeepjzhy` | `ACTIVE_HEALTHY` sinds de restore van 22-09 (eu-west-1, Postgres 17, gratis tier: pauzeert na 7 dagen stilte); keepalive via pg_cron `veyr-ambassadors-keepalive` (om de 2 dagen 06:17 UTC, laatste respons 200 "ok") en de GitHub-workflow om de 3 dagen (alleen vanaf de standaardbranch) | gemeten |
| Migraties en data | remote geschiedenis `20260922022656 veyr_ambassadors`, `20260922023647 veyr_ambassadors_v2`, `20260922023802 veyr_ambassadors_cron`, `20260922075513 veyr_ambassadors_citext_schema`; alle tabellen `amb_*` leeg na opruimen (0 rijen), Vault-secrets `amb_*` zonder waarde | gemeten |
| Waarom alles op de winkel staat | Gemeten 22-09: Supabase herschrijft `content-type: text/html` naar `text/plain` met `x-content-type-options: nosniff` op `*.supabase.co`. Een browser toont daar dus de broncode. Alle mensgerichte pagina's staan daarom als **paginabody** op veyrjewelry.com, met het standaard `page`-sjabloon; themapublicatie is niet nodig | gemeten |
| Shopify-pagina's (gepubliceerd 22-09) | *Ambassadors* `749354647886` → `/pages/ambassadors` (aanmelden); *Ambassador dashboard* `749381615950` → `/pages/ambassador-dashboard?k=<token>`; *VEYR beheer* `749395509582` → `/pages/veyr-beheer`. Alle drie `isPublished: true`, `templateSuffix` leeg; bodies in de repo onder `veyr-ambassadors/shopify-pages/` | `gepubliceerd` |
| Edge functions | `veyr-ambassadors` v6: `/signup` (JSON), `/webhook` (HMAC), `/admin` (HTML + CORS, sleutel via `x-amb-key`), `/health`. `veyr` v2: `/me.json?k=` (JSON, CORS), `/me` en `/join` (302 naar de winkelpagina's), `/health`. Beide byte-identiek aan Git (17/17 en 6/6, `get_edge_function` 25-09) | `gepubliceerd` |
| Live gemeten in een echte browser (Chromium, 390 px) | Aanmeldpagina: leeg versturen geeft 5 veldfouten zonder netwerkoproep, fout IBAN geeft de serverfout onder het juiste veld, geldige aanvraag toont code en persoonlijke link en verbergt het formulier. Die link geopend: "Your application is with us". Na goedkeuring met twee commissies en een uitbetaling: € 8,00 uitbetaalbaar, € 4,05 in wacht, 2 orders, beide ordernummers, deellink, 4 tegels, geen IBAN of e-mail in de HTML. Onbekend token: nette doodlopende pagina. Beheerpagina: installatiescherm rendert, formulier erin POST naar de backend en de foutmelding komt terug. Geen horizontale overflow, donkere grond `#050505` | `live-geverifieerd` 22-09 |
| Shopify-authenticatie | **Client credentials grant**, niet langer een vast `shpat_`-token: Shopify laat sinds 2025 geen nieuwe custom apps in de winkeladmin meer aanmaken. De functie wisselt Klant-ID + Geheim om voor een Admin-API-token (`POST /admin/oauth/access_token`, `expires_in` 86399 s) en vernieuwt het vijf minuten vóór verval. Hetzelfde client secret ondertekent de webhooks; `shopify_admin_token`/`shopify_webhook_secret` blijven als terugval. App en winkel moeten in dezelfde Shopify-organisatie zitten, anders `shop_not_permitted` | derdenfeit + gemeten in code, nog niet tegen de echte app bewezen |
| Installatie gedaan door Serhat | Op 25-09 toont `/pages/veyr-beheer` het beheer in plaats van het installatiescherm: beheersleutel gezet, Klant-ID en Geheim in de Vault, `✓ Verbinding werkt: VEYR (nbiae0-3d.myshopify.com)` en `✓ Webhook-ondertekening (client secret) ingesteld`. De client credentials grant werkt dus én app en winkel zitten in dezelfde organisatie. De functie geeft op `/admin` nu 401 met de loginpagina, zoals hoort | `live-geverifieerd` 25-09 (schermafbeelding Serhat + eigen meting) |
| Nog niet gedaan in de winkel | webhooks `orders/paid`, `refunds/create`, `orders/cancelled` staan alle drie nog op ✗ (knop "Webhooks registreren" nog niet geklikt); nul webhooks ontvangen; Resend en meldingsadres leeg; één open aanvraag (Serhats eigen test), nul actieve ambassadors, nul commissies | gemeten 25-09 |
| Kortingscode-mutatie | `discountCodeBasicCreate` stuurde `appliesOnOneTimePurchase`/`appliesOnSubscription` mee; een winkel zonder abonnementen weigert die velden (`field is not permitted without the shop using subscriptions`), waardoor goedkeuren geen code aanmaakte. Beide velden weg in **v6**; live bewezen tegen `nbiae0-3d.myshopify.com` met een wegwerpcode die meteen weer is verwijderd. Nul kortingscodes in de winkel na die test | `live-geverifieerd` 25-09 |
| Niet live getest | klant + metafield schrijven, webhooks registreren, ordersync, Resend. Afgedekt door 41 Node-tests met nep-Shopify; bewijs volgt bij Serhats eerste goedkeuring en eigen testorder |
| Draft `204946178382` "Fable + Ambassadors 21-09" | `UNPUBLISHED`; `sections/veyr-ambassador.liquid` 26.162 bytes `md5 015f26b38de1161ea4e59f9997811f0f` (eindpunt `…/veyr-ambassadors/signup`, 07:52Z); `sections/veyr-ambassador-dashboard.liquid` 20.828 bytes `md5 fde8eb692556a7a64dce0fc2c935d6fd` (08:07Z); `templates/page.ambassador.json` 127 bytes `md5 e4670155a4c9ce283926eee8ec753db8`; `templates/page.ambassador-dashboard.json` 137 bytes `md5 f35f88e2a1713909945ec92b2d7d4524`; alle vier teruggelezen; kopieën in `assets/site/theme-secties/*-2026-09-21.*` en `*-2026-09-22.*` | `in-draft` |
| Homepage-doorverwijzing op de draft (26-09) | `sections/veyr-ambassador-cta.liquid` 10.698 bytes `md5 defb40e922d1f5b63e0800038ab3cc68` en `templates/index.json` 13.447 bytes `md5 66d597a00eccf57b92b0d5949515a29b`, beide na upload teruggelezen en byte-identiek aan de repo. Sectievolgorde op de draft gemeten in een echte browser: `veyr_categories` → **`veyr_ambassador_cta`** → `veyr_seo_faq`. Knop resolveert naar `/pages/ambassadors`, geen Liquid-fouten; de enige consolefouten zijn Shopify's eigen `shop.app`-frame (403/CSP). Het oude `index.json` was 12.460 bytes en is rekenkundig teruggerekend uit het nieuwe: exact origineel + alleen de drie bedoelde toevoegingen | `in-draft` op de draft, **niet gepubliceerd** |
| Shopify-pagina's (optioneel geworden) | *Ambassadors* `gid://shopify/Page/749354647886` (handle `ambassadors`, sjabloon `page.ambassador`) en *Ambassador dashboard* `gid://shopify/Page/749381615950` (handle `ambassador-dashboard`, sjabloon `page.ambassador-dashboard`), beide **verborgen** (`isPublished: false`); een verborgen pagina geeft 404, ook met previewcookie | aangemaakt, niet gepubliceerd |
| Dashboardsectie-render | Section Rendering API van de draft (`?section_id=veyr-ambassador-dashboard`, HTTP 200, 8.394 bytes, niet-ingelogde toestand): H1 "Your dashboard", loginknop naar `/customer_authentication/redirect?…&return_url=…` met precies één `return_url` (dubbele parameter van de vorige versie gefixt), link naar `/pages/ambassadors`; theme-check 0 overtredingen. Inschrijfsectie: meting van 21-09 blijft gelden, alleen het eindpunt wijzigde | `live-geverifieerd op de draftpreview` (sectie), niet als pagina |
| Klantaccounts | `routes.account_login_url` verwijst naar `/customer_authentication/redirect` → de winkel gebruikt de nieuwe klantaccounts (e-mailcode, geen wachtwoord), wat het ambassador-dashboard vereist | gemeten 22-09 |
| Kortingscodes, webhooks, getagde klanten (`ambassador_shopify_objects`) | `codeDiscountNodes`, `webhookSubscriptions` en `customers(tag:veyr-ambassador)` alle leeg op 22-09 ~08:20Z: er bestaat nog geen enkele kortingscode of webhook in de winkel | gemeten |
| Kostprijzen (`variant_costs`) | 50/50 gecontroleerde actieve varianten `inventoryItem.unitCost: null` — commissie op marge is daardoor nu niet berekenbaar | gemeten 21-09 |
| Shopify Collabs | creators alleen uit de VS, Canada en het VK (Omnisend, Charle, Shopify Help Center, 21-09) — onbruikbaar voor Belgische ambassadors | derdenfeit |

## Doeldraft `202653794638` — meting 2026-08-23/24 (niet langer de nieuwste draft)

> [!warning] MAIN en doeldraft verschillen
> MAIN `202626138446` bevat de oudere Market Takeover/lower-third-hero. Draft `202653794638` bevat inmiddels **zowel** de quick-add-bestsellersectie als de op 24-08 byte-exact teruggelezen statement-only hero. De eerdere fork “hero alleen in MAIN / quick-add alleen in `…638`” is daarmee voor deze twee doelwijzigingen vervangen. Open blijven een volledige remote diff, de expliciete publicatiekeuze en live QA na een eventuele publicatie → [[open-questions]].

| Feit | Gemeten conclusie | Status |
|---|---|---|
| Actuele werkdraft | **`202653794638` “Kopie van Kopie van VEYR scroll-intro draft 21-08”** · `UNPUBLISHED` · `processing: false` · `processingFailed: false` | `in-draft` |
| Bestsellers/quick-add | Vier curated kaarten (Curb Chain 1.8 · Bold Curb 5 · Polished Serpentine Bracelet 1.8 · Diamond Link Bracelet 11) met claimregels uit het owner-register, aparte variantcue, sectie-scoped bottom sheet op de theme-eigen cartflow; `SAVE %`/doorstreepprijs/roterende labels verwijderd; byte-exact teruggelezen, QA op 320/390/768/1280 zonder console-errors | `in-draft` |
| Hero in deze draft | **statement-only (24-08)**: film + uitsluitend `WE'RE TAKING OVER.` (Instrument Serif) en `THE STRONGEST PRESENCE IN THE GAME.` (gespatieerd), onderaan verankerd. Overlay/scrim, eyebrow, SHOP VEYR-CTA, VEYR PROMISE-bar, wordmark en trust strip zijn verwijderd op eigenaarsinstructie | `in-draft` |
| Hero/loader in MAIN `202626138446` | Desktop Market Takeover + Promise Pop-up Bar; mobiel uitsluitend lower-third-reveal; Voltage Bloom + Thinking Orb | `gepubliceerd`; MAIN en live bereikbaarheid zijn bevestigd, maar hero en loader zijn niet volledig visueel live-geverifieerd |
| Open bewijs | volledige remote diff tussen MAIN en draft `202653794638`; fysieke iPhone-Safari-gevoelstest; screenshots van hero en quick-add; expliciete publicatiekeuze; na eventuele publicatie een schone homepage/PDP/cart/checkout-verificatie | open |

Checksums en QA-detail: [[veyr-state-verificatie-2026-08-18-22]]. Er is door Claude-sessies niets gepubliceerd; de publicatie van `202626138446` gebeurde buiten deze sessies om.

## 🚨 Launch-audit — `public_storefront` · `policies` · `discounts` · `channel_publication` · 2026-08-24

> [!danger] De winkel is niet pre-launch, hij is publiek
> `onlineStore.passwordProtection.enabled: false` en `GET https://veyrjewelry.com/` geeft HTTP 200 met de volledige storefront. Alles hieronder is **nu klantzichtbaar**. 35-agent audit met onafhankelijke herverificatie per bevinding; volledige bewijsketen in [[veyr-launch-audit-2026-08-24]].

| # | Gemeten blocker | Bewijs (24-08) | Eigenaarbeslissing |
|---|---|---|---|
| 1 | **Retourbeleid onbruikbaar**: `[jouw e-mailadres]` en `[naam van de collectie invullen]` renderen live; geen herroepingsrecht, geen modelformulier, geen retouradres; voorwaarden "ongebruikt/originele verpakking/wij mogen weigeren" | `shopPolicies.REFUND_POLICY`, `updatedAt == createdAt` 2026-03-17 (nooit bewerkt); live pagina bevestigd | ja |
| 2 | **Geen bedrijfsidentificatie**: geen adres, KBO, btw-nummer of support-e-mail op de storefront; `LEGAL_NOTICE` is sjabloon met `[straat en huisnummer]` en staat niet in de footer | zelfde policyquery; footer uit MAIN-themebron | ja |
| 3 | **Countdown reset per pageload + code `ZAEVR` bestaat niet**: `codeDiscountNodes` = leeg, `codeDiscountNodeByCode("ZAEVR")` = null; sectie draait op `countdown_hours/minutes/seconds` | `veyr_bracelet_promo_H6btjx` in MAIN `templates/index.json` | nee |
| 4 | **Permanente doorstreepprijs op 28/28 producten, 94/94 varianten**; nooit een werkelijk gehanteerde referentieprijs | `products(status:active)`, elke variant `compareAtPrice > price` | ja |
| 5 | **PDP belooft 60-day returns** naast 14 dagen elders; staat pal naast de koopknop | `templates/product.json` MAIN, themeniveau (alle PDP's) | nee |
| 6 | **`Lifelong warranty on every piece`** in de scroll-intro zonder enige garantievoorwaarde | `veyr_scroll_intro.fact_text` in MAIN | nee |
| 7 | **9 van 28 producten niet op het Webshop-kanaal**, wel op het Copilot-kanaal; Chains is bovendien een handmatige collectie | `publishedAt: null` / `onlineStoreUrl: null` | nee |
| 8 | **Levertijdbelofte ≠ realiteit**: vier verschillende beloftes live; de enige echte order werd vanuit China gefulfild | `shopPolicies.SHIPPING_POLICY` + orderhistoriek | ja |

Weerlegd door herverificatie (niet als probleem registreren): de **cookiebanner bestaat wél** en is voor de EER geconfigureerd; de btw-conclusie "int nul btw" hield geen stand (`taxesIncluded: true`) — de echte openstaande vraag is KBO-/btw-registratie zelf; `18K Gold` als variantnaam op 14 producten is `high`, geen blocker; dubbele SKU en zonesindeling zijn `medium`/`low`.

Deze meting dekt storefront, policies, kortingen en kanaalpublicatie op 24-08. Zij zegt niets over betaal-/checkoutinstellingen of `shopify_admin`-tellingen; die blijven op hun oudere scope staan.

## Apps — `installed_apps` · 2026-08-22

**NeuroViz Jewelry AI Retouching** is geïnstalleerd met brede lees-/schrijfrechten voor producten en Shopify Admin, maar niet voor orders, klanten of betalingen. Saldo: **160 credits**; uitgegeven: **€0**. Eén testoutput staat alleen in de app; niets is naar een product geschreven. Beoordeling: [[productfotografie]].

## Publieke storefront — `public_storefront` · 2026-08-18

| Klantzichtbare staat | Oordeel op meetmoment |
|---|---|
| Geen reviews, sterren, verified-buyerclaim, countdown of valse timer | eerdere fake social proof en urgentie verwijderd |
| Retourtekst overal 14 dagen | consistent met eigenaarverklaring |
| Gratis verzending vanaf €30; levering door Europa | maximale levertijd niet zichtbaar |
| `316L`, water- en corrosieweerstand | **`unverified`** → [[veyr-materiaalbewijs]] |
| `18K Gold` op 18 producten | **`contradicted`**; copytoestemming is geen productbewijs en wijzigde niets live |

## Catalogus — `catalog` · 2026-08-18

28/28 producten hadden een hogere `compareAtPrice`; 7 producten stonden `taxable: false`; voorraadtracking stond uit op 9; alle varianten waren verkoopbaar; alt-tekst ontbrak bij AURELIS en Curb Chain 1.8 MM. Dit zijn meetmomentfeiten, geen actuele voorraad- of referentieprijsbewijzen.

**AURELIS Tennis Bracelet — 4 MM:** 12 varianten, SKU overal `null`, `taxable: true`; koppeling tussen het BACL-rapport en deze SKU bleef onbevestigd. Risico geaccepteerd betekent niet opgelost.

**Deelmeting 2026-08-23 (kanaalpublicatie):** 9 van 28 actieve producten hebben `publishedAt: null` op het Online Store-kanaal en zijn dus storefront-onzichtbaar met dode PDP's: Round Box Chain 2.5, Paperclip Chain 2, Bar Pendant Chain 58, Curb Bracelet 10, Franco Bracelet 8, Rope Bracelet 6, Gunmetal Box Bracelet 7, Paperclip Bracelet 2 en Hammered Cuff 6. De overige catalogusregels hierboven blijven de 18-08-snapshot.

## Routes

- Exact meetbewijs: [[veyr-state-verificatie-2026-08-18-22]]
- Herstel/publicatie: [[veyr-trust-remediation]]
- Bewijsstatus: [[veyr-materiaalbewijs]]
- Onopgeloste feiten: [[open-questions]]
