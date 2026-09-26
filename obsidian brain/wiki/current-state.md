---
tags:
  - core
  - current-state
project_id: serhat-second-brain
knowledge_id: core-current-state
type: current-state
status: current
confidence: confirmed
updated: 2026-09-26
verified_at: 2026-09-26T03:32:00Z
verified_scopes:
  shopify_admin: 2026-09-26T03:30:00Z
  shop_plan: 2026-09-26T03:30:00Z
  themes: 2026-09-26T03:32:00Z
  theme_roles: 2026-09-26T03:32:00Z
  target_theme: 2026-09-26T03:32:00Z
  git_remote: 2026-09-26T06:40:00Z
  ambassador_backend: 2026-09-26T16:30:00Z
  ambassador_program: 2026-09-25
  ambassador_shopify_objects: 2026-09-22
  live_homepage_html: 2026-09-21
  variant_costs: 2026-09-21
  higgsfield_account: 2026-09-20
  fable_theme: 2026-09-07T23:42:00Z
  policies: 2026-09-07T13:19:00Z
  discounts: 2026-09-07T13:25:00Z
  public_storefront: 2026-09-02T12:21:00Z
  catalog: 2026-09-02T12:20:00Z
  channel_publication: 2026-09-02T12:20:00Z
  installed_apps: 2026-08-22
owner: Serhat
review_after: 2026-09-29
authority_for:
  - operational-snapshot
  - live-store-state
---

# 📍 CURRENT STATE — wat er nú echt is

> [!danger] Feiten, geen plan
> Lees dit vóór [[hot]]. `verified_at` is alleen de **nieuwste meting ergens** in deze notitie; vertrouw voor een taak op de relevante `verified_scope`. Detailbewijs, checksums en historische vergelijkingen: [[veyr-state-verificatie-2026-08-18-22]].

> [!success] Doeldraft gerepareerd 2026-09-02 15:11Z — MAIN nog niet
> Op Serhats expliciete opdracht (punt 1 en 2) is `sections/veyr-product-main.liquid` op **draft `202653794638`** herschreven: het volledige ratingblok is **verwijderd**, niet verborgen, en elke `60-day` is `14-day` geworden. Teruggelezen van de API: MD5 `6fa211dd…`, 58.570 bytes, en **nul** treffers op `1,200`, `4.9/5`, `verified customers`, `60-day`, `Lifetime quality` en `no questions asked`. Meegenomen omdat ze in dezelfde regels stonden en de nieuwe policytekst zouden tegenspreken: `Lifetime quality` en `no questions asked` uit de schema-defaults. `templates/product.json` op de draft volgt met `14-day returns` en `14-day right of withdrawal`. **MAIN `202626138446` is niet aangeraakt** (MD5 `c971f359…` ongewijzigd) — Shopify blokkeert schrijven naar het live thema, en dat is hier de gewenste uitkomst.
> Op punt 5 is daarna `templates/index.json` op dezelfde draft herschreven: het blok `lb_sale` (*Sale live on selected chains & bracelets* / *No code needed at checkout*) is **volledig uit `blocks` en `block_order` verwijderd**. Belangrijk voor de feitelijkheid: dat blok stond al vóór deze sessie op `disabled: true` — het was dus niet zichtbaar, en het verwijderen haalt alleen weg dat één editor-toggle een niet-bestaande sale terug live zet. De Live Bar houdt vier berichten: rings, worn, shipping, returns. Teruggelezen van de API: MD5 `440658c7…`, 21.973 bytes, nul treffers op `lb_sale`, `Sale live` en `No code needed`; de sectievolgorde en alle overige secties zijn ongewijzigd. `templates/index.json` op MAIN (12.882 bytes, MD5 `f384ef10…`) is een ander bestand en is niet aangeraakt.
> Nog niet aangeraakt in de draft, wacht op Serhats besluit: `surgical-grade` ×3, `medical implants` ×3, `Shower, swim, sweat`, `Limited offer while stock lasts`, `Skin-safe`.

> [!danger] Hermeting 2026-09-02 — verzonnen social proof staat nog steeds live op elke productpagina van MAIN
> `sections/veyr-product-main.liquid` (MD5 `c971f359…`, **identiek op MAIN `202626138446` én doeldraft `202653794638`**) bevat een **ongevoorwaardelijk** hardgecodeerd blok: *"Rated 4.9 out of 5 by more than 1,200 verified customers"*, vijf sterren en avatars — zonder enige `{% if %}`. Live geverifieerd op `veyrjewelry.com/products/curb-chain-1-8-mm` op 02-09 12:21Z: `1,200` ×2, `4.9/5` ×1, `verified customers` ×2. De winkel heeft **2 klanten**. Dezelfde sectie hardcodeert `60-day returns` (×3), `Limited offer while stock lasts` (toont bij elke doorstreepprijs, dus op 94/94 varianten), `surgical-grade` en `medical implant` (×2, verboden bewijsversterking per [[veyr-brand]]) en *"Shower, swim, sweat"* (uitbreiding buiten de toegestane exacte string `WATERPROOF`).
> De 18-08-meting "geen reviews, sterren, verified-buyerclaim" was waar op het tóen live thema `202140418382`; de themawissel van 22-08 naar `202626138446` bracht dit blok terug en de launchaudit van 24-08 heeft het gemist. Verzonnen consumentenreviews staan op de EU-zwarte lijst (UCPD/Omnibus; [[decisions]] 18-08): dit is geen accepteerbaar risico maar een per-se verbod, en het weegt zwaarder dan de acht blockers hieronder. Wachtwoordpoort blijft `enabled: false`.

## Door Serhat verklaard

| Feit | Waarde | Verklaard |
|---|---|---|
| **Retourtermijn** | **14 dagen** | 2026-08-18 |
| **Levertijd** | **maximaal 10 dagen** | 2026-09-02 |
| **Prijsband** | **€20–40** reguliere collectie | 2026-08-18 |
| **Doelgroep** | beslist; exacte definitie alleen in [[veyr-doelgroep]] | 2026-08-18 |
| **Merkbesturing** | iedere VEYR-opdracht via [[veyr-merkkern]] en eerst *how should it feel?*; hoofdgedachte, volume-as en ongemarkeerd product zijn `beslist`; publiek lexicon blijft `voorstel` | 2026-08-22 |
| **Ambassadorprogramma** | inschrijven via de site met e-mail; eigen code met **10 % klantkorting**; per order **10 % van de winstmarge**; alleen een **Belgisch IBAN** nodig; eigen dashboard voor ambassadors achter de Shopify-klantlogin en een beheer voor Serhat. Backend live sinds 22-09, koppeling (app vrijgeven + installeren, dan Klant-ID en Geheim invullen) en publicatie zijn van Serhat. Regels, code en stand: [[veyr-ambassadors]] | 2026-09-22 |

## Shopify Admin — `shopify_admin` · hermeten 2026-09-26 03:30Z

| Feit | Gemeten waarde | Status |
|---|---|---|
| Winkel / plan | **veyrjewelry.com** (`nbiae0-3d.myshopify.com`) · EUR · Europe/Brussels · **Basic** (`shopifyPlus: false`, `partnerDevelopment: false`) | `live-geverifieerd` 26-09 03:30Z |
| Orders / klanten | **1 / 3** — klanten gingen van 2 naar 3 sinds 26-08 | `live-geverifieerd` 26-09 03:30Z |
| **Actieve producten** | **28** (`status:active`, precision EXACT) | `live-geverifieerd` 26-09 03:30Z |
| Drafts / gearchiveerd | **1 / 0** — 29 producten over alle statussen samen | `live-geverifieerd` 26-09 03:30Z |
| Fiscaal / adres | `taxesIncluded: true`, `taxShipping: false`, `setupRequired: false`; winkeladres Kleerroos 63, 2200 Herentals, BE | `live-geverifieerd` 26-09 03:30Z |
| Policies | alle zes bestaan (`CONTACT_INFORMATION`, `LEGAL_NOTICE`, `PRIVACY_POLICY`, `REFUND_POLICY`, `SHIPPING_POLICY`, `TERMS_OF_SERVICE`) — **alleen het bestaan is gemeten, niet de inhoud**; de inhoudsscope `policies` staat op 07-09 | bestaan `live-geverifieerd` 26-09; inhoud ouder |

> [!warning] Lees elk catalogusgetal met zijn scope
> Vier van de vijf tegenstrijdigheden in de audit van 26-09 waren **scopeverwarring, geen drift**: 94/96, 100/102, 75/77 en 102 zijn allemaal juist voor hun eigen noemer. Noteer daarom elk getal als *alle statussen / actief / gepubliceerd*. Reconstructie: 102 varianten totaal = 96 actief + 6 draft; 96 actief = 77 gepubliceerd + 19 ongepubliceerd.

> [!success] Het MAIN-theme wordt hier **niet** meer beweerd
> Die volatiele waarde heeft één eigenaar: de sectie *Themastaat* hieronder. Deze tabel verwees er eerder ook naar en dat was een dubbele bewering.

> [!success] Hermeting 2026-08-26 23:24Z — elke Admin-waarde ongewijzigd sinds 18-08
> Eén `productsCount`/`ordersCount`/`customersCount`/`shop`-query tegen de Admin API. Plan, valuta, tijdzone, 28 actieve producten, 1 draft, 0 gearchiveerd, 1 order en 2 klanten zijn identiek aan de 18-08-snapshot. De cijfers zijn dus niet gedrift; ze dragen nu alleen een verse stempel.

> [!success] Plan omgezet — hermeting 02-09 12:18Z toont **Basic**
> De beslissing van 09-08 stond op 12-08, 13-08, 18-08 en 26-08 nog onuitgevoerd op Advanced; tussen 26-08 en 02-09 is zij door Serhat uitgevoerd. Gesloten.

> [!warning] Policies konden **niet** worden bijgewerkt — geen schrijfrecht
> `shopPolicyUpdate` gaf op 02-09 `Access denied … Required access: write_legal_policies`. Retour- en verzendbeleid blijven daarom onveranderd op de sjabloontekst van 17-03 met alle placeholders live. De volledige vervangteksten zijn opgesteld en aan Serhat geleverd (retour: herroepingsrecht, modelformulier, terugbetaling binnen 14 dagen, waardeverminderingsregel, wettelijke garantie; verzending: maximaal 10 dagen, gratis vanaf €30, risico bij VEYR tot ontvangst) — nul placeholders. De verzendtekst is op 02-09 opnieuw geleverd nadat Serhat de levertijd van 7 naar 10 dagen verklaarde. Alleen Serhat kan ze in Admin → Settings → Policies opslaan. **Nog steeds ontbrekend en alleen door Serhat te leveren:** postadres, KBO- en btw-nummer, en het fysieke retouradres.

> [!warning] `installed_apps` is **niet** hermeten — geen toegang
> `appInstallations` gaf `access denied` op de huidige MCP-token, dus de app-scope blijft bewust op de meting van 22-08 staan en het T2-alarm daarvoor blijft terecht rood. Dit is een toegangsgrens, geen meting. Alleen de Shopify Admin-UI of een token met de juiste scope kan dit sluiten.

## Publieke routes — gemeten 2026-09-26 (avond)

| Route | HTTP | Betekenis |
|---|---|---|
| `/pages/quality` | **404** | De pagina die de materiaalclaims nuanceert — met het BACL-labrapport en de wettelijke garantie — is **onbereikbaar voor iedereen**. De harde claims staan wél live op elke PDP. |
| `/pages/veyr-beheer` | 200 | Publiek bereikbaar; `robots.txt` zet `User-agent: * / Allow: /`, dus crawlbaar. |
| `/pages/ambassadors` · `/pages/ambassador-dashboard` · `/pages/contact` | 200 | idem |

> [!success] De verzonnen social proof rendert nergens — definitief beslecht
> Langs zes onafhankelijke routes gecontroleerd: geen van de 13 JSON-order-arrays noemt het sectietype, beide section-groups niet, **beide** layouts niet (`theme.liquid` én `password.liquid`), `veyr-product-main.liquid` bevat nul render-/section-tags, en — beslissend — `1,200` en `verified reviews` komen **nul keer** voor in de werkelijk geserveerde HTML van homepage, collectiepagina en PDP. De vault-tegenspraak "verwijderd op 18-08" tegenover "hardgecodeerd op 02-09" ging over *bestaan* versus *renderen*; beide hadden gelijk over hun eigen ding.
>
> **Wat wél openstaat:** `sections/veyr-reviews.liquid` draagt op regel 752-753 een **preset** met `"rating_average": "4.9"` en `"rating_count": "1,200+"` hard ingebakken. De sectie via haar preset toevoegen schrijft die verzonnen getallen rechtstreeks in `index.json`, zonder dat iemand een veld aanraakt. Dat is de werkelijke één-klik-route, en die staat nog open.

> [!danger] 18 ongebruikte `veyr-`secties op het **gepubliceerde** theme
> MAIN heeft 31 `sections/veyr-*.liquid`; slechts 13 types komen in een order-array voor. Twee ongebruikte dragen zwaardere claims dan wat eerder gerapporteerd was: `veyr-daily-wear-test.liquid` bevat een tweede exemplaar van de afgekeurde trustbar inclusief dezelfde retourbelofte, en `veyr-316l-science-compact.liquid` citeert `ASTM G48 / ISO 9227` en `ASTM A240 / A276` — normaanduidingen die het eigen claimregister in `veyr-material.liquid` regel 59-62 uitdrukkelijk als **verboden** aanmerkt; geen van beide strings is vrijgegeven. Elk daarvan is één klik in de theme-editor van terugkeer verwijderd.

## Themastaat — `themes` · `theme_roles` · gemeten 2026-09-26 03:32Z

> [!danger] FABLE is niet langer een draft: het is de **live winkel**
> **`203734876494` "Fable " heeft rol `MAIN`**, `updatedAt` 2026-09-12T15:37:08Z. De vorige MAIN `202626138446` staat op `UNPUBLISHED` met exact dezelfde tijdstempel — dat is het moment van de wissel, tussen 07-09 en 12-09, buiten deze sessies om, net als op 22-08.
>
> Alles in deze notitie dat FABLE "`in-draft`" of "`UNPUBLISHED`" noemt, sloeg op de meting van 07-09 en is achterhaald. **Elke wijziging aan `203734876494` is een wijziging aan wat klanten zien.**

Volledige themelijst, 10 thema's, `themes(first: 20)` op 26-09 03:32Z:

| thema | id | rol | updatedAt |
|---|---|---|---|
| **Fable** | `203734876494` | **MAIN** | 2026-09-12T15:37:08Z |
| **Fable + Ambassadors 21-09** — de werkdraft | `204946178382` | UNPUBLISHED | **2026-09-26T02:51:07Z** |
| Kopie van Fable | `204210241870` | UNPUBLISHED | 2026-09-11T23:21:41Z |
| Kopie van VEYR scroll-intro draft 21-08 (vorige MAIN) | `202626138446` | UNPUBLISHED | 2026-09-12T15:37:08Z |
| Kopie van Kopie van VEYR scroll-intro draft 21-08 (oude doeldraft) | `202653794638` | UNPUBLISHED | 2026-09-02T15:36:13Z |
| VEYR scroll-intro draft 21-08 | `202546741582` | UNPUBLISHED | 2026-08-21T23:19:25Z |
| Kopie van VEYR scroll-intro draft 21-08 | `202548609358` | UNPUBLISHED | 2026-08-20T23:43:37Z |
| Project 2 1 | `202140418382` | UNPUBLISHED | 2026-08-22T19:27:06Z |
| Kopie van Kopie van Kopie van Project 1 | `202048012622` | UNPUBLISHED | 2026-08-20T00:34:32Z |
| Kopie van Kopie van Kopie van Kopie van Project 1 | `202437263694` | UNPUBLISHED | 2026-08-19T14:04:32Z |

De werkdraft `204946178382` is **die nacht nog bewerkt** (02:51:07Z, ruim vier uur vóór deze meting). Serhat verklaart hem uitdrukkelijk **niet af**; er is geen publicatietoestemming.

**Niet gemeten en dus onbekend:** of de blockers die op 07-09 publicatie blokkeerden (`Limited offer while stock lasts`, de doorstreepprijzen met `Save 28–55%`, het PDP-claimblok) nog in de live versie staan → [[open-questions]] · [[veyr-optimalisatie-backlog-2026-09-26]].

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

## Ambassadeurs-backend — `ambassador_backend` · gemeten 2026-09-26 16:30Z

Supabase-project `wfjajusprumtfeepjzhy` (eu-west-1, Postgres 17). Volledige broncode van de edge function v6 gelezen (17 bestanden, ~126 KB) plus read-only DB-metingen. Geen enkele IBAN-, e-mail-, token- of sleutelwaarde gelezen.

| Feit | Gemeten waarde | Status |
|---|---|---|
| Aanmeldingen | **1** — code `SERHAT10`, aangemaakt 25-09 23:14Z, `status: actief`. Dit is Serhats **eigen test**; **nul aanmeldingen van derden** | `live-geverifieerd` 26-09 |
| Datalaag | RLS aan op alle 7 tabellen **zonder policies**, én `anon`/`authenticated` hebben op geen enkele `amb_`-tabel en op de view `amb_v_saldo` ook maar één GRANT. PostgREST weigert dus op privilegegrond vóór RLS. De advisory `rls_enabled_no_policy` (level INFO) is hier terecht geen gat | `live-geverifieerd` 26-09 |
| Secrets | Shopify-credentials, webhook-secret en adminhash+salt in **Supabase Vault**, achter `SECURITY DEFINER`-RPC's met `SET search_path`; `EXECUTE` ingetrokken voor `anon` en `authenticated` (proacl gemeten) | `live-geverifieerd` 26-09 |
| Adminpoort | Sleutel bestaat in Vault sinds 22-09 11:10Z, dus de bootstrap-tak `action=setup` staat **dicht**: onbekenden krijgen 401, en een setup-poging 403. Die tak eist bovendien een live bewijs van bezit van de Shopify client-credentials | `live-geverifieerd` 26-09 |
| IBAN | gevalideerd met echte ISO 13616 mod-97 + lengtetabel per land, maar **onversleuteld** opgeslagen in `amb_ambassadors.iban` en nogmaals in `amb_payouts.iban` bij uitbetaling | `live-geverifieerd` 26-09 |
| Geld | Postgres `numeric` (geen float) door één `round2` met halve-cent-correctie; btw, verzending en giftcards uitgesloten; refunds via quantity-map; snapshot per order | `live-geverifieerd` 26-09 |
| Privacy-by-default | IP nooit ruw maar `sha256('ip:'+ip)`; klant-e-mails uit orders alleen als `klant_email_hash`; de statistieken-shaper geeft bewust geen IBAN en geen klantadressen | `live-geverifieerd` 26-09 |
| Webhooks | HMAC-SHA256 over de **ruwe** body vóór `JSON.parse`, constant-tijd vergeleken; replay-bescherming via `webhook_id` als PRIMARY KEY met 23505-afhandeling | `live-geverifieerd` 26-09 |

> [!warning] Vier zwaktes, geen enkele kritiek
> **(1)** De rate limit van 5/uur hangt aan de **eerste waarde van `X-Forwarded-For`**, een header die de client zelf stuurt; laat de gateway die staan, dan kiest een aanvaller zijn eigen bucket. **(2)** Geen e-mail-eigendomsverificatie, plus een enumeratie-orakel (409 `email_exists` tegenover 200). **(3)** De adminlogin heeft **geen** pogingbegrenzing, en de sessiecookie is `sha256('amb-admin-cookie:hash:' + admin_key_hash)` — wie alleen de hash ziet berekent de cookie en is binnen (pass-the-hash). **(4)** De adminsleutel wordt door een storefront-pagina als `x-amb-key`-header meegestuurd, dus hij leeft in JavaScript op een publieke origin. Volledige analyse en herstelvolgorde: [[veyr-optimalisatie-backlog-2026-09-26]] · [[veyr-ambassadors]].

## FABLE-draft — `fable_theme` · bestanden 2026-09-07 12:56Z · preview 13:00Z

> [!info] Een tweede, nieuwere draft naast `202653794638`
> `202653794638` blijft de doeldraft van de trust-reparaties (02-09). **FABLE `203734876494`** is een aparte, op 04-09 20:54Z gemaakte kopie waarop de opdracht van 04-09 (materiaal- en waardepropositiesectie, kwaliteitspagina, 3D-kettingbar) is gebouwd. De twee drafts zijn **niet** samengevoegd; welke van beide publicatiekandidaat wordt is een open eigenaarskeuze → [[open-questions]].

| Feit | Gemeten conclusie | Status |
|---|---|---|
| Thema | **`gid://shopify/OnlineStoreTheme/203734876494` — naam `Fable ` (met spatie), Tinker 3.4.0** · `UNPUBLISHED` | `in-draft` |
| Gewijzigde bestanden | zes, alle byte-exact teruggelezen van de API (zie tabel hieronder) | `in-draft` |
| Onaangeraakt | `sections/veyr-hero.liquid` en `sections/veyr-product-main.liquid` staan nog op de kopieerstempel `2026-09-04T20:54:55Z`; álle overige themabestanden ook | gemeten |
| Homepagevolgorde | `veyr_live_bar` → `veyr_hero` → `veyr_aurelis_ball_court` → `veyr_bestsellers` → **`veyr_material`** → **`veyr_manifesto`** → `veyr_categories` → `veyr_scroll_intro` · gerenderd opgehaald onder `?preview_theme_id=203734876494`, **nul Liquid-fouten** | `in-draft` |
| Kwaliteitspagina | `gid://shopify/Page/748041470286`, handle `quality`, `templateSuffix: quality`, **`isPublished: false`**, aangemaakt 2026-09-06T08:47:31Z. Daarom geeft `/pages/quality` nu **404** — verwacht gedrag, geen defect. De D1-link *What has been tested — and what hasn't →* wijst er wel al naartoe, dus pagina en thema moeten samen live gaan | `in-draft` |

| Bestand | Bytes | MD5 | Geschreven |
|---|---|---|---|
| `sections/veyr-material.liquid` | 32.963 | `ee4fbe6fcaaa3c07ecea5ffbbc2c4095` | 2026-09-05T23:55:05Z |
| `sections/veyr-manifesto.liquid` | 59.427 | `15c7de0ad28387bd510356e71bc12457` | 2026-09-07T12:56:38Z |
| `sections/veyr-quality-page.liquid` | 29.241 | `e2157a3c4863b08ed5ba808669c710f5` | 2026-09-06T08:36:46Z |
| `snippets/veyr-trust-strip.liquid` | 18.441 | `709d0282310ef7e0074ff3887f030c9f` | 2026-09-06T10:53:41Z |
| `templates/index.json` | 22.245 | `60a500294344d9fbabec2170cb845ed7` | 2026-09-06T08:36:47Z |
| `templates/page.quality.json` | 7.828 | `5d1b734112ebe0e0fff8e555c743a816` | 2026-09-05T23:55:08Z |

**Gemeten in de preview (10:58Z), niet alleen in de bron.** De 3D-drum draait: zeven items op één `veyrStripOrbit`-keyframe van 34 s, het middelste item het grootst en helderst, de buren kleiner en gedimd. Bij `prefers-reduced-motion: reduce` staat de animatie uit, zijn alle zeven items volledig zichtbaar en is de rij horizontaal scrollbaar (`overflow-x: auto`, gemeten scrollbaar op 390 en 1440 px); de scrollregio krijgt dan `tabindex="0"` + `role="group"` en is toetsenbordfocusbaar — bij bewegende drum niet, want daar valt er niets te scrollen. In `veyr_material` en `veyr_manifesto` staat na een volledige doorscroll geen enkel tekstelement meer op `opacity: 0`.

**Structurele herbouw van `veyr_manifesto` (06-09 21:11Z, opdracht van Serhat).** De bewegingspas van 15:32Z is `vervangen`: Serhat wees hem af omdat er beweging op dezelfde lijstlayout was geplakt in plaats van een structuur. De sectie is nu drie bedrijven, gebouwd op de boog uit [[veyr-merkkern]] en het verhaalskelet uit [[veyr-overtuigingskader]] §3. Bedrijf 1 is de opening in normale flow. Bedrijf 2 is een `position: sticky`-podium in een hoge track: het scherm blijft staan terwijl de vier uitspraken één voor één binnenkomen, groeien tot volle grootte en daarna omhoog wegdrijven, en een kettingrail sluit per uitspraak een schakel; bij de laatste gaat de sluiting dicht. Bedrijf 3 is de kalme landing met de drie bewijsrijen en de enige CTA — peak-end is `MATIG` in [[consument-psychologie]], dus het einde draagt gewicht. Geen scroll-hijack: native scrollen blijft onaangeraakt, dus het vecht niet met de scroll-intro van het thema. Zichtbare copy, links en claimregister zijn ongewijzigd; volume zit in schaal en enscenering, nooit in een bewering. 40 instellingen, waarmee de theme-check-waarschuwing van 51 verdwenen is.

**Gemeten (21:15Z) op 390, 768 en 1280 px, met de sectie zoals de draft hem rendert, in de echte themastylesheets.** Het podium pint in 25 van de 25 meetpunten, er is altijd hooguit **één** uitspraak scherp tegelijk, de rail loopt 1-2-3-4 en de sluiting gaat dicht. Nul console-errors, geen horizontale overflow, en bij `prefers-reduced-motion: reduce` valt alles terug op een gewone gestapelde lijst met alle vier de uitspraken zichtbaar en geen enkele animatie. CLS ligt op 0,005-0,014; dezelfde waarde verschijnt in de reduced-motion-meting waar géén animatie draait, dus het is webfont-swap en niet de choreografie.

**Impactpas op `veyr_manifesto` (07-09 12:56Z).** Serhat vroeg een toets tegen het brein en de dopaminepsychologie; die toets viel negatief uit en is met cijfers vastgelegd. Gemeten op de vorige versie: de uitspraak besloeg **13,0%** van het scherm op 1280 en **12,1%** op 390, met **59,4%** dode zwarte ruimte op desktop, terwijl de regel op 51,8px stond — kleiner dan de H1 van 72px die [[veyr-design-system]] op het thema mat. Dat botst met de volume-as in [[veyr-merkkern]] (*"volume mag maximaal zijn in beeld, schaal, spektakel"*), met Hard Rule 3 (één dominant focuspunt) en met de anticipation loop uit [[ecom-playbook]]: vier identiek behandelde beats hebben geen tease, geen opbouw en geen payoff.

Vier ingrepen, allemaal presentatie — **geen letter copy gewijzigd**. (1) Elke uitspraak wordt typografisch gesplitst op het leesteken dat er al staat, een kastlijntje of dubbele punt: de clausule die het punt draagt staat groot, de nuance eronder op leesgrootte. (2) De regel gaat naar 69px op 1280 en 37px op 390. (3) Escalatie van 6% per beat, zodat de act opbouwt en het einde het gewicht kan dragen dat peak-end hem geeft; de laatste uitspraak staat op 82px, dus boven de thema-H1. (4) De foto krijgt een portretvormig gebied dat van rand tot rand bloedt in plaats van een afgeronde kaart met dode ruimte eromheen, en komt mee omhoog met de act. Resultaat gemeten: tekst van 13,0 naar **17,2%** (1280) en van 12,1 naar **19,3%** (390); dode zwarte ruimte weg; kettingrail van 0,2 naar 0,42% en op mobiel naar 2,34%.

Contrast van de witte tekst op het helderste punt van de foto, gemeten op de slechtste pixel: **6,9:1** op 390 en **18,7:1** op 1280 — ruim boven de 3:1 die grote tekst nodig heeft. Opnieuw gemeten tegen de echte themastylesheets op 390, 768 en 1280: podium pint 25/25, hooguit één uitspraak scherp tegelijk, rail 1-2-3-4, sluiting dicht, nul console-errors, geen horizontale overflow, en bij reduced motion een gewone gestapelde lijst zonder animatie. 40 instellingen, theme-check schoon.

## FABLE — tweede reparatieronde · 2026-09-07 23:26–23:42Z

> [!success] Zeven bestanden gerepareerd, elk byte-exact teruggelezen
> Aanleiding: Serhat meldde dat de link *"What has been tested"* nergens heen ging, dat de FAQ lelijk was en dat de vragen zwart werden bij aanraken, en vroeg een kritische analyse van de productpagina's.
>
> | Bestand | bytes | MD5 na schrijven |
> |---|---|---|
> | `sections/veyr-product-main.liquid` | 60.231 | `db02cc7a816aae7a7ba7c7f19a072110` |
> | `sections/veyr-seo-faq.liquid` | 10.132 | `daf792fa36a355cf687ca6a5e400f54f` |
> | `sections/veyr-material.liquid` | 33.481 | `0bd69fe43ada98de0f096e4e7bb62351` |
> | `snippets/veyr-cart-conversion-stack.liquid` | 6.080 | `8f7f2123710dac5d5506269b4ec770e7` |
> | `templates/product.json` | 11.931 | `a991b63b60ed5777b8c3736eb5747f7d` |
> | `templates/index.json` | 12.129 | `6214be9373a4d4054e978a004dc979fc` |
> | `templates/page.json` | 1.725 | `c3b7492134586b353428cd8a796c17aa` |

> [!danger] Waarom de FAQ-titels zwart werden — gemeten oorzaak
> `base.css` van het thema bevat één regel: `summary:hover { color: var(--color-primary-hover) }`. In `scheme-2` staat `primary_hover` op `#000000`. Elke `<summary>` werd dus zwart-op-zwart bij hover, en op iOS blijft die hoverstaat na een tik plakken — daarom verdween juist de geopende vraag. De sectie is herbouwd met **eigen kleuren in elke staat** (`:hover`, `:focus`, `:active`, `[open]`), plus genummerde rijen, een plus/min-indicator, `focus-visible`-ring en één-tegelijk-open via `name=`. Geen enkele kleur komt nog uit het themaschema.

> [!warning] Het witte vlak was geen incident maar een systeemfout — vier plekken
> `scheme-1` is in `config/settings_data.json` `#ffffff` op `#000000` tekst, en Horizon zet `body, .color-scheme-1 … .color-scheme-8 { background-color: var(--color-background) }`. Op een volledig zwarte site rendert alles dat op `scheme-1` valt dus wit. Gevonden en gerepareerd: de FAQ-sectie (eerder vandaag), **`/pages/faq`** (`templates/page.json`, `main-page` had een leeg schema en viel terug op de default) en de sectie *Shop The Full Collection* op elke PDP (`templates/product.json`). Nog niet gerepareerd: de knop *Continue shopping* op de lege winkelwagen staat op `scheme-1` en is daardoor saliegroen `#c3cca6` op zwart — zichtbaar, maar niet VEYR.
>
> **Twee latente defecten in dezelfde configuratie, niet aangeraakt:** `scheme-2` heeft `primary_button_text: #000000` op `primary_button_background: #000000` én `input_text_color: #000000` op `input_background: #000000` — zwarte knoptekst op een zwarte knop, zwarte invoertekst op een zwart invoerveld. De winkelwagenlade, quick-add en popovers draaien alle drie op `scheme-2` (`drawer_color_scheme`, `quick_add_color_scheme`, `popover_color_scheme`). Daarnaast verwijzen de productkaarten naar kleurschema `scheme-e1e09ff5-6396-47cd-ad7a-c05470cf2a2e`, dat **niet bestaat** in `settings_data.json`. Beide zijn eigenaarskeuzes in de theme-editor, geen codewijziging.

**Gerepareerd op de productpagina (`veyr-product-main.liquid` + `product.json`):**

| Was | Is | Waarom |
|---|---|---|
| `Ready to ship` | `Ships in 1–3 working days` | Voorraad is een placeholder (9999 op elke variant) en fulfilment loopt via China; 1–3 werkdagen is de verwerkingstijd uit het **opgeslagen** verzendbeleid. Levertijd is verplichte precontractuele informatie |
| `14-day returns` | `Free 14-day returns` | 14 dagen is het wettelijk herroepingsrecht (art. VI.47 WER); een wettelijk recht als eigen voordeel presenteren staat op de EU-zwarte lijst (UCPD bijlage I punt 10). Gratis retourzending ís het extra en staat in het opgeslagen beleid |
| Statische PNG met zes betaallogo's | `shop.enabled_payment_types` | Een afbeelding kan niet weten welke methoden aanstaan. De render toont er nu **13** — de PNG loog dus in beide richtingen. Ook doorgevoerd in de winkelwagen |
| `7.5 in snug fit - 8 in regular fit - 8.5 in relaxed fit` | verwijderd | Polsmaten in inches renderden onder élke Size/Length-optie, ook onder een halsketting van 55 CM. Klopte voor geen enkel product en was alleen met `custom_css` verborgen |
| `Machine-polished to a mirror edge, hand-inspected before it ships.` | verwijderd | Operationele belofte over een derde partij zonder enig bewijs; `Mirror-polished` als Finish stond bovendien op alle 28 producten, ook op de matzwarte variant |
| `Free shipping over €30` | `Free shipping from €30` | Het opgeslagen beleid en de JSON-LD zeggen *vanaf*; dit was de vierde variant van dezelfde belofte |
| *see our refund policy* als platte tekst | echte links naar refund- en shippingpolicy | Het herroepingsrecht moet bereikbaar zijn |
| Twee `secure`-badges boven elkaar | één | De betaalstrip eronder zei het al |
| Details toonde template-rijen | de eigen `<ul>` van het product | Breedte, lengte, finish en draagadvies stonden dichtgeklapt onderaan de pagina terwijl Details generieke, voor alle 28 producten identieke tekst toonde |
| — | eerste zin van de beschrijving als subtitel onder de H1 | *"The classic, cut thin."* Sterkste en meest controleerbare copy die de pagina bezit; degradeert stil als de eerste alinea langer is dan 140 tekens (AURELIS) |
| `LENGTH: 55 CM` met één knop | statische regel | Een keuze met één optie is frictie zonder informatie. `selectedOpts` wordt al uit de huidige variant geïnitialiseerd, dus het formulier blijft correct |
| Betaalstrip boven de prijs | onder de koopknop | 13 iconen in drie rijen duwden de koopknop naar 969 px op een scherm van 844. Nu 836 px |

> [!note] Twee eigen fouten die de meting ving
> **Eén:** de sticky koopbalk stond bij eerste weergave al aan en bedekte de hoeveelheidsknop. Mijn eerste correctie gebruikte `IntersectionObserver` — dezelfde val als bij de manifestsectie op 06-09: de knop begint ónder de vouw, dus eraan voorbij scrollen is een *niet-snijdend → niet-snijdend* overgang en de callback vuurt nooit. Vervangen door een op één frame afgeknepen scroll-uitlezing. Gemeten: verborgen bij eerste weergave (`aria-hidden: true`), zichtbaar na scrollen (`aria-hidden: false`). **Twee:** het weghalen van de knoppenrij bij een enkelvoudige optie liet `LENGTH: 55 CM` tegen `QUANTITY` plakken; opgelost met een marge op een label dat laatste kind is.

> [!note] Checksumconventie voor `config/settings_data.json`
> De API meldt voor dat bestand `size: 21406` en `checksumMd5: 8960a6b9…`, terwijl `body.content` 29.893 bytes teruggeeft. Bewezen: Shopify berekent size en checksum over een **compacte** serialisatie met ge-escapete forward slashes — die reproductie geeft exact 21.406 bytes en exact dezelfde MD5. Voor `templates/*.json` klopt de bytevergelijking wél één-op-één. Een byte-exacte lokale kopie van `settings_data.json` matcht dus nooit de gemelde checksum; dat is geen fout in de kopie.

**Theme-check op een lokale spiegel:** nul nieuwe overtredingen; de `MissingAsset` voor `veyr-payment-methods.png` verdween met de PNG. Gerenderd geverifieerd op PDP (Curb Chain én AURELIS), `/pages/faq`, homepage en winkelwagen: nul Liquid-fouten. Thema blijft `UNPUBLISHED`, kwaliteitspagina `isPublished: false`, MAIN onaangeraakt.

## FABLE — meting van de hele draft · 2026-09-07 13:19–13:25Z

> [!success] Acht bestanden gerepareerd op FABLE · 2026-09-07 18:14:07Z
> Uitgevoerd op `203734876494`, elk bestand byte-exact opgehaald vóór de bewerking (lokale MD5 == `checksumMd5` van de API) en na het schrijven byte-exact teruggelezen. `themeFilesUpsert` gaf een **lege** `upsertedThemeFiles` bij lege `userErrors` — die respons bewijst niets; de teruglezing wel.
>
> | Bestand | bytes | MD5 na schrijven |
> |---|---|---|
> | `sections/veyr-cart-trust.liquid` | 5.911 | `c5c8a8db1233e737d5dc722163062673` |
> | `snippets/veyr-cart-conversion-stack.liquid` | 5.874 | `a24274acc882838d2e4dd452b2f06bb7` |
> | `snippets/veyr-cart-empty-trust.liquid` | 1.084 | `ae560a2f8f741be97f25b88072a01f4d` |
> | `sections/veyr-header_5.liquid` | 20.507 | `c52a027025d7e1ebdd30f5b0341946d1` |
> | `sections/veyr-seo-faq.liquid` | 2.280 | `7a93a4f295580210b2fd3de9fcf9cbdd` |
> | `snippets/veyr-json-ld.liquid` | 5.378 | `5d383805bd7780f72dad458911a25c61` |
> | `sections/footer-group.json` | 12.542 | `96cf4f5a21f5501a883418e5370dec72` |
> | `templates/index.json` | 12.165 (was 23.335) | `bd4901dbfe33c01818083704c0954e79` |
>
> **Wat is gerepareerd.** `60-day returns` → `14-day returns` in alle drie de winkelwagenbestanden. De lege winkelwagen zegt niet langer *"Sale is live … while the bracelet drop is active"* maar *"Your cart is empty"* met de exacte strings; de CTA gaat naar `/collections/all` in plaats van naar een "bracelet sale" die niet bestaat. Claimsamentrekkingen gesplitst of vervangen door exacte strings: `Waterproof 316L` → `Waterproof` · `316L stainless steel`, `Premium stainless steel` → `316L stainless steel`, `Made for everyday wear` → `Made for daily wear`, `Waterproof daily wear` → *"Waterproof. Made for daily wear."*, en `Premium silver essentials built for everyday wear` → *"Silver-tone 316L stainless steel. Made for daily wear."* (het woord *silver* suggereerde zilver als metaal). De dode `Reviews`-link is uit beide navigaties én uit de anker-JS verwijderd; `Sale`/`Bracelet sale` linkten naar dezelfde collectie als `Bracelets` zonder gedateerde promotie en zijn weg. Het footerlogo wijst nu naar `veyr-logo-emblem-transparent.png` (HTTP 200, 153 KB) — het oude `b322d44b…-removebg-preview.png` bestaat niet meer in Shopify Files, vandaar de 404. De FAQ-sectie staat op `scheme-2` in plaats van `scheme-1`; de themastylesheet zet `body, .color-scheme-1 … .color-scheme-8 { background-color: var(--color-background) }` en `scheme-2` is `rgb(0 0 0)` op `rgb(255 255 255)`, dus het witte vlak is weg. De doelgroepregel *"for men 22–30 in BE/NL"* is uit de zichtbare FAQ **en** uit de JSON-LD gehaald: interne segmentatie hoort niet in publieke copy, en ze sprak de rest van de winkel tegen (*Shipping across Europe*, *free EU shipping*).
>
> **De negen uitgeschakelde secties zijn uit `templates/index.json` verwijderd**, inclusief `veyr_bracelet_promo_H6btjx` (countdown 6:44:17, *first 100 people!*, code ZAEVR −25%). Elke verwijdering was mechanisch gepoort op `disabled: true`; het script weigert een actieve sectie te verwijderen. De volledige JSON van alle negen staat onveranderd in de onveranderlijke bron `veyr-fable-verwijderde-secties-2026-09-07.json`, dus niets is verloren en alles is terug te zetten. `order` en `sections` houden nu negen ingangen en zijn consistent. Merk op: de `.liquid`-bestanden zelf staan nog in het thema — `themeFilesDelete` blijft geblokkeerd — maar ze zijn alleen nog bewust toe te voegen, niet meer met één toggle.
>
> **Gerenderd geverifieerd** onder `?preview_theme_id=203734876494` op homepage, winkelwagen, PDP, `/collections/all` en `/pages/faq`: nul Liquid-fouten, nul treffers op alle bovenstaande verwijderde strings, drie geldige JSON-LD-blokken, en alle overgebleven secties renderen nog (manifesto, material, bestsellers, ball court, categories, FAQ, footer). Theme-check op een lokale spiegel: **nul nieuwe overtredingen**; zes `JSONMissingSection`-fouten verdwenen mee met de verwijderde secties.
>
> Het thema blijft `UNPUBLISHED` en de kwaliteitspagina `isPublished: false`. Dit is `in-draft`, geen publicatie.


> [!success] FABLE bevat de reparaties van 02-09
> `sections/veyr-product-main.liquid` op FABLE heeft MD5 `6fa211dd…` — exact de op 02-09 gerepareerde versie (ratingblok weg, `60-day` → `14-day`), en `lb_sale` ontbreekt in `templates/index.json`. FABLE is dus voor die reparaties een **superset** van `202653794638`; de keuze "welke draft" gaat alleen nog over wat op FABLE zelf gebouwd is.

**Vandaag door Serhat in de editor gewijzigd (niet door Claude):** `sections/veyr-seo-faq.liquid` en `snippets/veyr-json-ld.liquid` nieuw (13:01:39Z), `layout/theme.liquid` (12:55:40Z, rendert de JSON-LD) en `templates/index.json` (13:01:53Z, sectie `veyr_seo_faq` als voorlaatste). De JSON-LD is schoon: `Organization`, `WebSite`, `FAQPage`, op PDP `Product`+`Offer` — **geen `aggregateRating`, geen adres, geen KBO**. Wel: FAQ en JSON-LD zeggen `18K gold finish` (variant van de exacte string; bewijsstatus `contradicted`) en noemen `support@veyrjewelry.com` (mailbox niet geverifieerd). **Om 18:14Z gerepareerd:** de doelgroepregel "men 22–30 in BE/NL" is uit zichtbare copy én JSON-LD verwijderd, en de sectie staat op `scheme-2` in plaats van `scheme-1` — het witte vlak op de zwarte site is weg. `18K gold finish` is **bewust blijven staan**: het is een variant van de exacte string, maar een verzwakkende variant (een finish is minder dan massief 18 karaat), en terugbrengen naar de kale string `18K Gold` zou de claim juist versterken tegen een `contradicted` bewijsstand in.

**Policies, opnieuw gelezen op de draft (13:19Z):** shippingpolicy in het Nederlands — verwerking 1–3 werkdagen, levering **5 tot 10 werkdagen**, gratis verzending vanaf €30; refundpolicy — **14 dagen** na ontvangst, **gratis retourzending**, geen herbevoorradingskosten, geen placeholders meer gevonden. De €30-drempel die de site op zeven plekken belooft is daarmee gedekt. Open: 10 kalender- of werkdagen ([[open-questions]]).

**Kortingen (13:25Z):** één automatische korting, `10% korting als 60€`, status ACTIVE sinds 2026-07-07T09:52Z, drempel €60, 10%. Geen kortingscodes; `ZAEVR` bestaat niet. De winkelwagentekst *"Reach €60 for 10% extra off"* is dus **waar**.

| Gemeten op FABLE | Waar | Status |
|---|---|---|
| ~~`60-day returns`~~ | winkelwagen: alle drie de bestanden staan sinds 18:14Z op `14-day returns`; gerenderd nul treffers op `60-day` | ✅ gerepareerd 07-09 |
| **`Limited offer while stock lasts`** | elke PDP met doorstreepprijs (Curb Chain, AURELIS: `€89,99 → €39,99 Save €50,00`) | 🚨 per-se verboden schaarste (zwarte lijst), ongewijzigd sinds 02-09 |
| **Doorstreepprijs + `Save 28–55%`** | collectie-overzichten (23× op `/collections/all`), PDP, winkelwagen-aanbevelingen, zoekmodal | 🚨 referentieprijs zonder 30-dagenhistorie, ongewijzigd |
| `surgical-grade` ×3 · `medical implants` ×2 · `Skin-safe` · `Shower, swim, sweat` · `Waterproof 316L` | PDP-copy in `veyr-product-main.liquid` (het op 02-09 bewust niet-aangeraakte blok); geen van deze strings staat in de exacte lijst | wacht op Serhat |
| ~~`Waterproof 316L` · `Premium stainless steel` · `Bracelet sale` · `Reviews`~~ | header (`veyr-header_5`): twee samentrekkingen die geen toegestane variant zijn en die dus niet als claim mochten blijven staan, zijn gesplitst naar de losse exacte strings; de dode `Reviews`-link is uit beide navigaties én uit de anker-JS, en de `Sale`-links zonder gedateerde promotie zijn geschrapt. Claimruimte is nergens vergroot. Bewijsstand ongewijzigd `unverified` → [[veyr-brand]] | ✅ gerepareerd 07-09 |
| ~~*"Sale is live … while the bracelet drop is active"*~~ | lege winkelwagen zegt nu *"Your cart is empty"* met de exacte materiaalstrings; CTA naar `/collections/all` | ✅ gerepareerd 07-09 |
| ~~Footerlogo~~ | wijst nu naar `veyr-logo-emblem-transparent.png` (HTTP 200, 153 KB), hetzelfde bestand als de header; het oude bestand staat niet meer in Shopify Files | ✅ gerepareerd 07-09 |
| ~~Negen uitgeschakelde secties~~ | alle negen uit `templates/index.json` verwijderd (23.335 → 12.165 bytes), gepoort op `disabled: true`; volledige JSON bewaard in de onveranderlijke bron `veyr-fable-verwijderde-secties-2026-09-07.json` | ✅ verwijderd 07-09 |
| Geen verzonnen reviews, sterren, klantaantallen, countdown of `1,200` | nergens gerenderd op homepage, PDP, collecties, winkelwagen | ✅ |

**Structuur en gewicht (1280×800):** header 89 · live bar 42 · hero 464 · ball court 792 · bestsellers 588 · material 752 · **manifesto 4621 (52,5%)** · categories 519 · FAQ 501 · footer 427 = 8.795 px, 11 viewports. Homepage-HTML 397 KB met 96 scripttags, 17 stijlblokken (169 KB inline) en 4 video's; `/collections/all` 684 KB. **Eerste bezoek:** page-transition-orb → store-intro (`localStorage veyr:intro:seen:v2`, zet `veyr-intro-lock` + `veyr-oi-lock` op `html` met `overflow: hidden`, timeout 6 s) → scroll-intro-sectie (*Tap me / Swipe up / one swipe per scene*, `once_per_visitor`); scrollen is geblokkeerd tot de intro klaar is (gemeten: `maxScrollY` 0 zolang de lockklassen staan). *"Free shipping over €30"* staat zeven keer op de homepage, *14-day returns* vijf keer.

> [!warning] Wat op de draft zelf nog niet is uitgeoefend
> De scroll van bedrijf 2 is niet in de volledige homepage van de draft doorlopen. De scroll-intro van het thema zet `overflow: hidden` op `html` en `body` en geeft dat pas vrij als zijn eigen script klaar is; in een offline kopie voltooit dat script niet, dus het scrollen blijft daar geblokkeerd. Wat wél op de draft is geverifieerd: rendert zonder Liquid-fouten, vier beats met de juiste indices, de juiste CSS-variabelen (`--veyr-mf-track-h: 415svh`) en nul console-errors. De pinning en de rail zijn geverifieerd tegen de echte themastylesheets. **Een test op een echt toestel via de preview blijft open** en hoort bij de al openstaande iPhone-Safari-gevoelstest.

> [!success] De headersamentrekking is op 07-09 18:14Z opgelost
> Het navigatiepaneel toonde **`Waterproof 316L`** — `WATERPROOF` en `316L` staan los in de door Serhat vrijgegeven exacte lijst, maar de samentrekking stond er niet in en is per [[veyr-brand]] geen toegestane variant. Het paneel toont nu `Waterproof` · `316L stainless steel` · `Made for daily wear`, alle drie exacte strings. Hetzelfde geldt voor `Premium stainless steel` in de topbar. Wat **nog wel** buiten de exacte lijst valt en een eigenaarskeuze blijft, is het PDP-claimblok in `veyr-product-main.liquid` → [[open-questions]].

> [!note] Drie diagnosebestanden staan nog op FABLE
> Tijdens het uitzoeken van een stille `themeFilesUpsert`-weigering zijn `sections/veyr-mf-v3.liquid` (447 B), `snippets/veyr-mf-probe2.liquid` (110 B) en `snippets/veyr-upsert-probe.liquid` (110 B) geüpload. Ze zijn **onschadelijk gemaakt** — inhoud vervangen door een commentaarregel en bij de sectie ook schema én preset gestript, zodat hij niet meer uit de theme-editor toe te voegen is. `themeFilesDelete` is door het MCP-veiligheidsbeleid geblokkeerd, dus alleen Serhat kan ze in Admin verwijderen. (`snippets/veyr-write-probe.liquid` en `assets/veyr-abc-probe.txt` dateren van vóór deze sessie.)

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

## Private GitHub-repository — `git_remote` · hermeten 2026-09-26 06:40Z

> [!danger] Drie onverenigde vaultversies zijn op 26-09 samengevoegd
> `main` stond 30 dagen stil op de meting van 27-08 terwijl er op twee branches 52 commits werk lag. De drie versies van deze notitie beweerden verschillende dingen: `main` 14.147 bytes (plan Advanced, nul vermeldingen van Fable), PR #7 48.522 bytes (plan Basic, Fable 20×), en `claude/fable-shopify-redesign-63yp80` 29.474 bytes (Fable 12×, ambassadeurs 17×, en **beide** planwaarden door elkaar). Deze notitie is de samenvoeging: per sectie de best gemeten versie, niet de nieuwste branch.

| Feit | Gemeten waarde | Status |
|---|---|---|
| Onvermengd werk op 26-09 | PR [#7](https://github.com/kranonmobile-code/Obsidian-brain/pull/7) 35 commits, **0 achter `main`** (open sinds 02-09); `claude/fable-shopify-redesign-63yp80` 17 commits vooruit en **20 achter**, zonder PR | `live-geverifieerd` 26-09 06:40Z |
| Overlap tussen beide branches | slechts **6** van 125 gewijzigde bestanden: `current-state`, `hot`, `log`, `index`, `open-questions` en `tools/brain-context.py`. `AGENTS.md` wordt door géén van beide geraakt | `live-geverifieerd` 26-09 06:40Z |
| Afgeronde branches | `docs/record-github-sync`, `docs/stabilize-git-state-wording` en `sync/first-remote-reconcile` dragen nul unieke commits — volledig in `main` opgenomen | `live-geverifieerd` 26-09 06:40Z |
| Router na samenvoeging | `brain-context.py --self-test` **49/49** golden queries (was 46 op `main`); beide kanten hun routes behouden, plus de nieuwe `ambassadors`-route | `live-geverifieerd` 26-09 |


> [!success] Eerste remote synchronisatie live geverifieerd
> De private repository `kranonmobile-code/Obsidian-brain` heeft `main` als default branch. De oorspronkelijke GitHub-rootcommit en de lokale baseline zijn zonder force-push via pull request samengebracht. Exacte commit-, tree-, API- en clean-clonebewijzen: [[github-sync-verification-2026-08-24]].

| Feit | Gemeten waarde | Status |
|---|---|---|
| Repository | private · niet gearchiveerd · default branch `main` | `live-geverifieerd` |
| Gesynchroniseerde baseline op `main` | mergecommit `5d1f2f57f1a7c634358342bb9899f3c4b3472666` uit PR [#1](https://github.com/kranonmobile-code/Obsidian-brain/pull/1) is een ancestor van de actuele `main`; beide eerdere rootgeschiedenissen blijven eveneens ancestors. De exacte HEAD is bewust geen zelfreferentieel canoniek feit en moet live worden opgevraagd | `live-geverifieerd` |
| CI en herstel | `Brain health / validate` = `success` op PR-head én mergecommit; een schone remote clone las dezelfde tree en slaagde voor 40/40 routertests, 59 living notes en 437 privacy-geaudite Git-blobs | `live-geverifieerd` |
| Branch protection | GitHub API gaf `403` met de melding dat deze functie voor de private repository een upgrade vereist; `main` is daarom niet technisch beschermd. PR + groene CI blijven een procedurele gate, geen platformafdwinging | `live-geverifieerd` op meetmoment |

## 🚨 Launch-audit — `public_storefront` · `policies` · `discounts` · `channel_publication` · 2026-08-24

> [!info] Hermeting 02-09 — acht blockers: shop-niveau ongewijzigd, draft `…638` heeft er twee opgelost
> Alle zes policies dragen nog `updatedAt == createdAt` 2026-03-17 met live placeholders (`[jouw e-mailadres]` ×5, `[naam van de collectie invullen]`, `[bedrag invullen]`, `[straat en huisnummer]`); `CONTACT_INFORMATION` heeft geen telefoon, btw- of ondernemingsnummer; shippingpolicy zegt 5–10 werkdagen tegen de verklaarde maximaal 10 dagen. `codeDiscountNodes` leeg, `ZAEVR` null. 9 van 28 producten nog `publishedAt: null`; 94/94 varianten nog `compareAtPrice > price`. **In draft `202653794638` (bewerkt 28-08 17:54Z, niet door Claude-sessies):** countdownsectie `veyr_bracelet_promo_H6btjx` staat `disabled: true` (blocker 3 weg in draft) en `veyr_scroll_intro.fact_text` is leeg (blocker 6 weg in draft); `templates/product.json` is **byte-identiek** aan MAIN, dus blocker 5 (`60-day`) staat ook in de draft. Nieuw in de draft: sectie `veyr_aurelis_ball_court` met forward/reverse-video's op de CDN — de AURELIS-motion is dus gegenereerd en gebouwd tussen 24-08 en 28-08.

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

## Higgsfield-account — `higgsfield_account` · gemeten 2026-09-20

Gemeten via de MCP (`balance`, `transactions`, `models_explore`); geen job ingediend, dus deze meting kostte niets.

| Wat | Meting |
|---|---|
| Abonnement | `ultra`, actief |
| Creditsaldo | **0** |
| Unlimited-allowance | `unlim.available: false` — geen resterend tegoed, geen vervaldatum |
| Videomodellen met `supports_unlim` | `seedance_2_0`, `seedance_2_0_mini`, `kling3_0`, `gemini_omni`, `wan2_7`. Seedance **2.5 staat er niet bij** — ongewijzigd t.o.v. 13-08 |
| Laatste creditbesteding | 2026-08-20 00:47Z (Seedance 2.5, −36) |
| Grant of refill in de 100 nieuwste transacties | **geen**, terug tot 2026-08-12 23:08Z |

**Gevolg: via de MCP kan nu niets gegenereerd worden** — beeld noch video. Elk model rekent credits af en het saldo is nul. Dat is geen modelbeperking maar een saldo.

> [!warning] Correctie op de beslissing van 13-08 — de gratis route is in dit account één dag oud
> De beslissing “video's genereren we in de web-UI met Unlimited aan, dat is gratis” ([[decisions]] 13-08) staat in het transactielogboek van het account zelf, en daar is hij exact één dag breed: **alle elf Seedance 2.5-runs van 0 credits vallen op 2026-08-13**, van 02:52Z tot 21:52Z. Vanaf 14-08 rekent hetzelfde model wél af — −39, −39, −65, −36, −156, −216, −90, −36, samen **677 credits in zeven dagen**.
>
> Wat dit logboek niet kan uitmaken: of de Unlimited-periode afliep, of Serhat de schakelaar sindsdien niet meer aanzette. Beide passen op dezelfde data. Publieke prijsinformatie van 09-2026 meldt Unlimited als **eenmalige aankoop** (7- of 365-daagse blokken) naast het abonnement, niet als onderdeel ervan — dat maakt aflopen de waarschijnlijkste verklaring, maar het is een derdepartijfeit, geen meting van dit account. **Eén blik op higgsfield.ai (duurmenu met Unlimited aan, of de facturatiepagina) beslecht het.** De accountobservaties zelf horen in [[veyr-seedance]].

## Publieke storefront — historische vergelijking 18-08 (**geen scope-eigenaar**)

> [!danger] Deze sectie bezit `public_storefront` niet meer
> De scope `public_storefront` heeft één eigenaar: de launch-auditsectie hierboven, gemeten op 24-08. Deze tabel is de 18-08-vergelijking en stond hier als tweede sectie met dezelfde scopenaam, waardoor de instructie "vertrouw op de relevante `verified_scope`" niet uitvoerbaar was. Drie rijen zijn door de 24-08-meting **weerlegd** en staan hieronder als weerlegd gemarkeerd in plaats van verwijderd.

| Klantzichtbare staat op 18-08 | Stand na de meting van 24-08 |
|---|---|
| ~~Geen reviews, sterren, verified-buyerclaim, countdown of valse timer~~ | **weerlegd voor de countdown:** `veyr_bracelet_promo_H6btjx` draait live in MAIN en reset per pageload boven de niet-bestaande code `ZAEVR` (blocker 3). De review-/sterrenclaims blijven wél verwijderd |
| ~~Retourtekst overal 14 dagen~~ | **weerlegd:** elke PDP belooft `60-day returns` naast 14 dagen elders (blocker 5); het retourbeleid zelf is nooit bewerkt (blocker 1) |
| Gratis verzending vanaf €30; levering door Europa | **deels weerlegd:** de shippingpolicy toont `gratis verzending vanaf [bedrag invullen]` terwijl de FAQ €30 noemt; vier tegenstrijdige leverbeloftes (blocker 8) |
| `316L`, water- en corrosieweerstand | **`unverified`** → [[veyr-materiaalbewijs]]; niet hermeten op 24-08 |
| `18K Gold` op 18 producten (copy, 18-08) | **open discrepantie:** de audit van 24-08 telt `18K Gold` als **variantnaam** op 14 producten en classificeert dat als `high`, geen blocker. 18 en 14 kunnen verschillende dingen tellen (copyvermelding versus variantnaam) en zijn met de vault alleen niet te beslechten. Eén hermeting nodig; het getal hoort daarna uitsluitend hier → [[open-questions]] |

## Catalogus — `catalog` · deels hermeten 2026-08-24

> [!warning] Twee meetmomenten in één scope
> De frontmatterstempel `catalog: 2026-08-24` dekt alleen wat op 24-08 werkelijk opnieuw is gemeten: **doorstreepprijs 28/28 producten en 94/94 varianten**, **`publishedAt: null` op 9 van 28**, en **42 afbeeldingen zonder alt-tekst op 6 gepubliceerde producten** — alle drie met bewijs in [[veyr-launch-audit-2026-08-24]]. Alles hieronder zonder eigen datum is de **18-08-snapshot** en is sindsdien niet hermeten.

28/28 producten hadden op 18-08 een hogere `compareAtPrice` (hermeten 24-08: 28/28 producten, 94/94 varianten); 7 producten stonden `taxable: false`; voorraadtracking stond uit op 9; alle varianten waren verkoopbaar; alt-tekst ontbrak bij AURELIS en Curb Chain 1.8 MM — die alt-tekstregel is op 24-08 achterhaald door de bredere meting van 42 afbeeldingen op 6 gepubliceerde producten. De overige waarden in deze alinea zijn 18-08-meetmomentfeiten, geen actuele voorraad- of referentieprijsbewijzen.

**AURELIS Tennis Bracelet — 4 MM:** 12 varianten, SKU overal `null`, `taxable: true`; koppeling tussen het BACL-rapport en deze SKU bleef onbevestigd. Risico geaccepteerd betekent niet opgelost.

**Deelmeting 2026-08-23 (kanaalpublicatie):** 9 van 28 actieve producten hebben `publishedAt: null` op het Online Store-kanaal en zijn dus storefront-onzichtbaar met dode PDP's: Round Box Chain 2.5, Paperclip Chain 2, Bar Pendant Chain 58, Curb Bracelet 10, Franco Bracelet 8, Rope Bracelet 6, Gunmetal Box Bracelet 7, Paperclip Bracelet 2 en Hammered Cuff 6. De overige catalogusregels hierboven blijven de 18-08-snapshot.

## Routes

- Exact meetbewijs: [[veyr-state-verificatie-2026-08-18-22]]
- Herstel/publicatie: [[veyr-trust-remediation]]
- Bewijsstatus: [[veyr-materiaalbewijs]]
- Onopgeloste feiten: [[open-questions]]
