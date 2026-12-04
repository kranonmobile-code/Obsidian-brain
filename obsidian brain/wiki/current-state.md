---
tags:
  - core
  - current-state
project_id: serhat-second-brain
knowledge_id: core-current-state
type: current-state
status: current
confidence: confirmed
updated: 2026-09-20
verified_at: 2026-09-20T00:00:00Z
verified_scopes:
  git_remote: 2026-08-24T08:40:47+02:00
  target_theme: 2026-09-02T15:36:00Z
  fable_theme: 2026-09-07T23:42:00Z
  installed_apps: 2026-08-22
  higgsfield_account: 2026-09-20
  themes: 2026-09-22
  shopify_admin: 2026-09-02T12:18:00Z
  public_storefront: 2026-09-02T12:21:00Z
  catalog: 2026-09-02T12:20:00Z
  policies: 2026-09-07T13:19:00Z
  discounts: 2026-09-07T13:25:00Z
  channel_publication: 2026-09-02T12:20:00Z
owner: Serhat
review_after: 2026-09-13
authority_for:
  - operational-snapshot
  - live-store-state
---

# 📍 CURRENT STATE — wat er nú echt is

> [!danger] Feiten, geen plan
> Lees dit vóór [[hot]]. `verified_at` is alleen de **nieuwste meting ergens** in deze notitie; vertrouw voor een taak op de relevante `verified_scope`. Detailbewijs, checksums en historische vergelijkingen: [[veyr-state-verificatie-2026-08-18-22]] en, voor FABLE van 05–07-09, [[veyr-state-verificatie-2026-09-07-fable]].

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

## Private GitHub-repository — `git_remote` · 2026-08-24 08:40+02:00

> [!success] Eerste remote synchronisatie live geverifieerd
> De private repository `kranonmobile-code/Obsidian-brain` heeft `main` als default branch. De oorspronkelijke GitHub-rootcommit en de lokale baseline zijn zonder force-push via pull request samengebracht. Exacte commit-, tree-, API- en clean-clonebewijzen: [[github-sync-verification-2026-08-24]].

| Feit | Gemeten waarde | Status |
|---|---|---|
| Repository | private · niet gearchiveerd · default branch `main` | `live-geverifieerd` |
| Gesynchroniseerde baseline op `main` | mergecommit `5d1f2f57f1a7c634358342bb9899f3c4b3472666` uit PR [#1](https://github.com/kranonmobile-code/Obsidian-brain/pull/1) is een ancestor van de actuele `main`; beide eerdere rootgeschiedenissen blijven eveneens ancestors. De exacte HEAD is bewust geen zelfreferentieel canoniek feit en moet live worden opgevraagd | `live-geverifieerd` |
| CI en herstel | `Brain health / validate` = `success` op PR-head én mergecommit; een schone remote clone las dezelfde tree en slaagde voor 40/40 routertests, 59 living notes en 437 privacy-geaudite Git-blobs | `live-geverifieerd` |
| Branch protection | GitHub API gaf `403` met de melding dat deze functie voor de private repository een upgrade vereist; `main` is daarom niet technisch beschermd. PR + groene CI blijven een procedurele gate, geen platformafdwinging | `live-geverifieerd` op meetmoment |

## Shopify Admin — `shopify_admin` · hermeten 2026-09-02 12:18Z

| Feit | Gemeten waarde | Status |
|---|---|---|
| Winkel / plan | **veyrjewelry.com** (`nbiae0-3d.myshopify.com`) · EUR · Europe/Brussels · **Basic** — de beslissing van 09-08 is tussen 26-08 en 02-09 uitgevoerd | `live-geverifieerd` 02-09 12:18Z |
| Orders / klanten | **1 / 2** | `live-geverifieerd` 26-08 23:24Z |
| **Actieve producten** | **28** | `live-geverifieerd` 26-08 23:24Z |
| Drafts / gearchiveerd | **1 / 0** | `live-geverifieerd` 26-08 23:24Z |
| MAIN-theme | **`202626138446` “Kopie van VEYR scroll-intro draft 21-08”** is sinds 2026-08-22 19:27:06Z MAIN; oud MAIN `202140418382` staat UNPUBLISHED (themelijst hermeten 23-08 19:59Z; publicatie niet door Claude-sessies uitgevoerd) | `gepubliceerd`; live bereikbaarheid en geselecteerde storefront-/policy-/PDP-blockers zijn op 24-08 hermeten, maar volledige visuele, cart- en checkout-live-QA ontbreekt |

> [!success] Hermeting 2026-08-26 23:24Z — elke Admin-waarde ongewijzigd sinds 18-08
> Eén `productsCount`/`ordersCount`/`customersCount`/`shop`-query tegen de Admin API. Plan, valuta, tijdzone, 28 actieve producten, 1 draft, 0 gearchiveerd, 1 order en 2 klanten zijn identiek aan de 18-08-snapshot. De cijfers zijn dus niet gedrift; ze dragen nu alleen een verse stempel.

> [!success] Plan omgezet — hermeting 02-09 12:18Z toont **Basic**
> De beslissing van 09-08 stond op 12-08, 13-08, 18-08 en 26-08 nog onuitgevoerd op Advanced; tussen 26-08 en 02-09 is zij door Serhat uitgevoerd. Gesloten.

> [!warning] Policies konden **niet** worden bijgewerkt — geen schrijfrecht
> `shopPolicyUpdate` gaf op 02-09 `Access denied … Required access: write_legal_policies`. Retour- en verzendbeleid blijven daarom onveranderd op de sjabloontekst van 17-03 met alle placeholders live. De volledige vervangteksten zijn opgesteld en aan Serhat geleverd (retour: herroepingsrecht, modelformulier, terugbetaling binnen 14 dagen, waardeverminderingsregel, wettelijke garantie; verzending: maximaal 10 dagen, gratis vanaf €30, risico bij VEYR tot ontvangst) — nul placeholders. De verzendtekst is op 02-09 opnieuw geleverd nadat Serhat de levertijd van 7 naar 10 dagen verklaarde. Alleen Serhat kan ze in Admin → Settings → Policies opslaan. **Nog steeds ontbrekend en alleen door Serhat te leveren:** postadres, KBO- en btw-nummer, en het fysieke retouradres.

> [!warning] `installed_apps` is **niet** hermeten — geen toegang
> `appInstallations` gaf `access denied` op de huidige MCP-token, dus de app-scope blijft bewust op de meting van 22-08 staan en het T2-alarm daarvoor blijft terecht rood. Dit is een toegangsgrens, geen meting. Alleen de Shopify Admin-UI of een token met de juiste scope kan dit sluiten.

## Doeldraft — `target_theme` · quick-add 2026-08-23 19:59Z; statement-only hero 2026-08-24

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

## FABLE-draft — `fable_theme` · bestanden 2026-09-07 12:56Z · preview 13:00Z

> [!info] Een tweede, nieuwere draft naast `202653794638`
> `202653794638` blijft de doeldraft van de trust-reparaties (02-09). **FABLE `203734876494`** is een aparte, op 04-09 20:54Z gemaakte kopie waarop de opdracht van 04-09 (materiaal- en waardepropositiesectie, kwaliteitspagina, 3D-kettingbar) is gebouwd. De twee drafts zijn **niet** samengevoegd; welke van beide publicatiekandidaat wordt is een open eigenaarskeuze → [[open-questions]].

| Feit | Gemeten conclusie | Status |
|---|---|---|
| Thema | **`gid://shopify/OnlineStoreTheme/203734876494` — naam `Fable ` (met spatie), Tinker 3.4.0** · `UNPUBLISHED` | `in-draft` |
| Gewijzigde bestanden | zes, alle byte-exact teruggelezen van de API (tabel in [[veyr-state-verificatie-2026-09-07-fable]]) | `in-draft` |
| Onaangeraakt | `sections/veyr-hero.liquid` en `sections/veyr-product-main.liquid` staan nog op de kopieerstempel `2026-09-04T20:54:55Z`; álle overige themabestanden ook | gemeten |
| Homepagevolgorde | `veyr_live_bar` → `veyr_hero` → `veyr_aurelis_ball_court` → `veyr_bestsellers` → **`veyr_material`** → **`veyr_manifesto`** → `veyr_categories` → `veyr_scroll_intro` · gerenderd opgehaald onder `?preview_theme_id=203734876494`, **nul Liquid-fouten** | `in-draft` |
| Kwaliteitspagina | `gid://shopify/Page/748041470286`, handle `quality`, `templateSuffix: quality`, **`isPublished: false`**, aangemaakt 2026-09-06T08:47:31Z. Daarom geeft `/pages/quality` nu **404** — verwacht gedrag, geen defect. De D1-link *What has been tested — and what hasn't →* wijst er wel al naartoe, dus pagina en thema moeten samen live gaan | `in-draft` |

Detailbewijs van deze draft — de bestandstabel met MD5's, de previewmeting van de 3D-drum, de structurele herbouw en de impactpas van `veyr_manifesto` met de contrastmeting — staat woordelijk in [[veyr-state-verificatie-2026-09-07-fable]].

## FABLE — tweede reparatieronde · 2026-09-07 23:26–23:42Z

Zeven bestanden gerepareerd, elk byte-exact teruggelezen. De bestandstabel, de gemeten oorzaak van de zwarte FAQ-titels, de reparaties op de productpagina met hun reden, twee eigen fouten die de meting ving en de checksumconventie voor `config/settings_data.json` staan woordelijk in [[veyr-state-verificatie-2026-09-07-fable]].

> [!warning] Het witte vlak was geen incident maar een systeemfout — vier plekken
> `scheme-1` is in `config/settings_data.json` `#ffffff` op `#000000` tekst, en Horizon zet `body, .color-scheme-1 … .color-scheme-8 { background-color: var(--color-background) }`. Op een volledig zwarte site rendert alles dat op `scheme-1` valt dus wit. Gevonden en gerepareerd: de FAQ-sectie (eerder vandaag), **`/pages/faq`** (`templates/page.json`, `main-page` had een leeg schema en viel terug op de default) en de sectie *Shop The Full Collection* op elke PDP (`templates/product.json`). Nog niet gerepareerd: de knop *Continue shopping* op de lege winkelwagen staat op `scheme-1` en is daardoor saliegroen `#c3cca6` op zwart — zichtbaar, maar niet VEYR.
>
> **Twee latente defecten in dezelfde configuratie, niet aangeraakt:** `scheme-2` heeft `primary_button_text: #000000` op `primary_button_background: #000000` én `input_text_color: #000000` op `input_background: #000000` — zwarte knoptekst op een zwarte knop, zwarte invoertekst op een zwart invoerveld. De winkelwagenlade, quick-add en popovers draaien alle drie op `scheme-2` (`drawer_color_scheme`, `quick_add_color_scheme`, `popover_color_scheme`). Daarnaast verwijzen de productkaarten naar kleurschema `scheme-e1e09ff5-6396-47cd-ad7a-c05470cf2a2e`, dat **niet bestaat** in `settings_data.json`. Beide zijn eigenaarskeuzes in de theme-editor, geen codewijziging.

**Theme-check op een lokale spiegel:** nul nieuwe overtredingen; de `MissingAsset` voor `veyr-payment-methods.png` verdween met de PNG. Gerenderd geverifieerd op PDP (Curb Chain én AURELIS), `/pages/faq`, homepage en winkelwagen: nul Liquid-fouten. Thema blijft `UNPUBLISHED`, kwaliteitspagina `isPublished: false`, MAIN onaangeraakt.

## FABLE — meting van de hele draft · 2026-09-07 13:19–13:25Z

Acht bestanden gerepareerd op FABLE (07-09 18:14:07Z), elk byte-exact teruggelezen, en de negen uitgeschakelde secties uit `templates/index.json` verwijderd. De bestandstabel en de volledige reparatiebeschrijving, Serhats eigen editorwijzigingen van die dag, structuur en gewicht van de homepage op 1280×800, wat op de draft nog niet is uitgeoefend en de opgeloste headersamentrekking staan woordelijk in [[veyr-state-verificatie-2026-09-07-fable]].

> [!success] FABLE bevat de reparaties van 02-09
> `sections/veyr-product-main.liquid` op FABLE heeft MD5 `6fa211dd…` — exact de op 02-09 gerepareerde versie (ratingblok weg, `60-day` → `14-day`), en `lb_sale` ontbreekt in `templates/index.json`. FABLE is dus voor die reparaties een **superset** van `202653794638`; de keuze "welke draft" gaat alleen nog over wat op FABLE zelf gebouwd is.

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

> [!note] Drie diagnosebestanden staan nog op FABLE
> Tijdens het uitzoeken van een stille `themeFilesUpsert`-weigering zijn `sections/veyr-mf-v3.liquid` (447 B), `snippets/veyr-mf-probe2.liquid` (110 B) en `snippets/veyr-upsert-probe.liquid` (110 B) geüpload. Ze zijn **onschadelijk gemaakt** — inhoud vervangen door een commentaarregel en bij de sectie ook schema én preset gestript, zodat hij niet meer uit de theme-editor toe te voegen is. `themeFilesDelete` is door het MCP-veiligheidsbeleid geblokkeerd, dus alleen Serhat kan ze in Admin verwijderen. (`snippets/veyr-write-probe.liquid` en `assets/veyr-abc-probe.txt` dateren van vóór deze sessie.)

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

## Themastaat — `themes` · gemeten 2026-09-22

> [!danger] FABLE is niet langer een draft: het is de **live winkel**
> Gemeten via `themes(first: 12)`: **`203734876494` “Fable ” heeft rol `MAIN`**, `updatedAt` 2026-09-12T15:37:08Z. De vorige MAIN, `202626138446`, staat nu op `UNPUBLISHED` met **exact dezelfde tijdstempel** — dat is het moment van de wissel. De publicatiepoort is dus tussen 07-09 en 12-09 buiten deze sessies om gepasseerd, net als op 22-08.
>
> Alles in deze notitie dat FABLE “`in-draft`” of “`UNPUBLISHED`” noemt, sloeg op de meting van 07-09 en is achterhaald. **Elke wijziging aan `203734876494` is vanaf nu een wijziging aan wat klanten zien**, geen draftwerk.

| thema | id | rol | updatedAt |
|---|---|---|---|
| **Fable** | `203734876494` | **MAIN** | 2026-09-12T15:37:08Z |
| Kopie van VEYR scroll-intro draft 21-08 (vorige MAIN) | `202626138446` | UNPUBLISHED | 2026-09-12T15:37:08Z |
| **Fable + Ambassadors 21-09** (nieuw, buiten sessies gemaakt) | `204946178382` | UNPUBLISHED | 2026-09-22T08:07:41Z |
| Kopie van Fable | `204210241870` | UNPUBLISHED | 2026-09-11T23:21:41Z |
| Doeldraft | `202653794638` | UNPUBLISHED | 2026-09-02T15:36:13Z |

Op FABLE zijn ook bestanden gegroeid sinds de meting van 07-09: `sections/veyr-material.liquid` 33.481 → **38.264** bytes en `sections/veyr-manifesto.liquid` → **59.427** bytes. Die wijzigingen zijn niet in deze sessies gemaakt en niet geverifieerd.

**Niet gemeten en dus onbekend:** of de blockers die op 07-09 publicatie blokkeerden (`Limited offer while stock lasts`, de doorstreepprijzen met `Save 28–55%`, het PDP-claimblok) nog in de live versie staan. Dat vraagt een eigen meting vóór enige uitspraak over de winkel → [[open-questions]].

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
- Exact meetbewijs FABLE 05–07-09: [[veyr-state-verificatie-2026-09-07-fable]]
- Herstel/publicatie: [[veyr-trust-remediation]]
- Bewijsstatus: [[veyr-materiaalbewijs]]
- Onopgeloste feiten: [[open-questions]]
