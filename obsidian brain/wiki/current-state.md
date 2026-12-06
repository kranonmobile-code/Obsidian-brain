---
tags:
  - core
  - current-state
project_id: serhat-second-brain
knowledge_id: core-current-state
type: current-state
status: current
confidence: confirmed
updated: 2026-12-06
verified_at: 2026-12-06T15:25:00Z
verified_scopes:
  git_remote: 2026-08-24T08:40:47+02:00
  target_theme: 2026-09-02T15:36:00Z
  fable_theme: 2026-09-07T23:42:00Z
  installed_apps: 2026-08-22
  higgsfield_account: 2026-09-20
  themes: 2026-12-06T15:25:00Z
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

## Themastaat — `themes` · alle twaalf rijen hermeten 2026-12-05 ~12:01Z; MAIN en 3D-draft ~19:48Z

> [!danger] MAIN is opnieuw gewisseld: **`204946178382` "Fable + Ambassadors 21-09"** is de live winkel
> Gemeten via `themes(first: 20)`: rol `MAIN`, `updatedAt` 2026-09-30T08:13:55Z; FABLE `203734876494` staat met **dezelfde tijdstempel** op `UNPUBLISHED` — dat is de wissel, buiten deze sessies om. Daarmee staat de AURELIS-Ravine-sectie, die in september in deze draft werd gebouwd, op MAIN: de kopie van MAIN draagt `sections/veyr-aurelis-ravine.liquid` (md5 `baeb2770…`) en `assets/veyr-aurelis-ravine.js` (`066c8420…`), gelijk aan wat toen werd uitgerold, en `templates/index.json` zet `veyr_aurelis_ravine` direct na de hero. Status: `gepubliceerd`, **niet** live-geverifieerd met een schone bezoeker.

| thema | id | rol | updatedAt |
|---|---|---|---|
| **Fable + Ambassadors 21-09** | `204946178382` | **MAIN** | 2026-09-30T08:13:55Z |
| Fable (vorige MAIN) | `203734876494` | UNPUBLISHED | 2026-09-30T08:13:55Z |
| **VEYR AURELIS 3D draft 03-12** (kopie van MAIN) | `211644678478` | UNPUBLISHED | 2026-12-06T15:03Z (laatste bestandsschrijving, v13; sale-instelling door Serhat in de editor op 09:08Z) |
| VEYR optimization review 15-10 (buiten sessies, inhoud onbekend) | `206910947662` | UNPUBLISHED | 2026-10-15T13:35:53Z |
| Kopie van Fable | `204210241870` | UNPUBLISHED | 2026-09-11T23:21:41Z |
| Kopie van VEYR scroll-intro draft 21-08 | `202626138446` | UNPUBLISHED | 2026-09-12T15:37:08Z |
| Doeldraft | `202653794638` | UNPUBLISHED | 2026-09-02T15:36:13Z |

Daarnaast vijf oudere ongepubliceerde kopieën uit augustus (`202048012622`, `202140418382`, `202437263694`, `202546741582`, `202548609358`): twaalf thema's in totaal, de nieuwe 3D-draft meegerekend.

**In de 3D-draft `211644678478` (`in-draft`, v13 sinds 06-12 ~15:03Z; v12 00:57Z):** **v13 (06-12, op Serhats feedback):** ruwere rotsen (atlas v5, zachte uitsnede 15 %), zon 2 px boven de waterrand en de harde horizonnaad weggedimd, en in de hero de ketting over de hero/strip-naad, USP's groter en 3× herhaald, nieuwe globe zonder rode ring (`veyr-globe-ribbon-v2`). Teruggelezen: `templates/index.json` `d81a46f3…` (27.268 B; bundel v12, rotsen v5, posters v13), strip-snippet `5cee825b…` (24.417 B); MAIN ongewijzigd (2026-09-30T08:13:55Z). **Let op:** Serhat zette op 09:08Z zelf `sale_on` aan (`sale_ends` 2027-06-21, doorgestreept €89,99); de uitrol bewaarde dat. Draft-preview 375 px zonder consolefouten; niet getest op echte iPhone. sectie `veyr-aurelis-3d` op de plek van Ravine; Ravine blijft in de template op `disabled: true`. v11 (op Serhats vraag van 05-12): tien colorways, de gouden groep eerst (Champagne Gold, Gold / Charcoal Black, Gold / Ruby Red, Gold / Emerald Green), dan zilver; een kleurbalk van gefacetteerde stenen in metalen zettingen met een rode ring om de gekozen; kristalrotsen (atlas v3) die in de colorwaytint meegloeien; de zon net boven de waterlijn zonder de harde band eronder; 40 posters v11. v12 (06-12, op Serhats feedback dat de kristalrotsen te recht, te weinig rotsig en zonder zichtbare textuur of materiaal waren): alleen de rotsen vernieuwd, atlas v4 (gebroken gesteente met gelaagdheid, barsten en spikkels; onregelmatige kristalscherven met breukvlakken en een korst kleine kristallen; kristal in de colorwaytint, rots blijft steen), bundel v11 `ac270c23…` (641.912 B), 40 posters v12; `templates/index.json` `387d19b0…` (23.220 B) teruggelezen ~00:58Z, sectie, CSS, boot en strip ongewijzigd. Draft-preview ~01:00Z (375 en 1280 px): thema-id 211644678478 geserveerd, tier A, rotsatlas v4 en posters v12 geladen, Gold / Emerald Green kleurt lus en kristallen mee, geen consolefouten. In dezelfde draft een nieuwe USP-strip in de hero: CSS-globe met de texturen uit Serhats pakket en de bestaande zeven USP-teksten op een gebogen band, zonder de pakketclaims (316L, hypoallergeen, waterbestendig, roestvrij). Actieweergave blijft **uit** (`sale_on: false`, [[veyr-prijsarchitectuur]]). Teruggelezen ~00:11Z, byte-exact gelijk aan de lokale bron: sectie `bfca1d11…` (36.341 B), CSS `b66240e3…` (44.116 B), `snippets/veyr-trust-strip.liquid` `7be9e6c9…` (24.824 B), `templates/index.json` `3f7688f8…` (23.208 B; `start_index` 9 = White / Silver, bundel v10, rotsen v3); boot `d6324b23…` ongewijzigd. In Files (READY): bundel v10 `f0b18024…` (641.716 B), rotsatlas v3, 40 posters v11, twee globe-texturen; oudere bundels en posters staan er nog. Draft-preview ~00:15Z (ingebouwde browser, emulatie 375 px en 1280 px): tier A, live, geen consolefouten, tien knoppen, Gold / Ruby Red kiest variant Gold-tone / Red 17 CM. Niet getest: een echte iPhone, een echte winkelwagen in de draft, `/nl`. MAIN `204946178382` ongewijzigd (`updatedAt` 2026-09-30T08:13:55Z, hermeten ~00:58Z; draait nog de vorige strip, `407ef7ba…`). Uitrollen v2–v12 met checksums: `assets/visuals/aurelis-3d/README.md`; strip: `assets/visuals/veyr-globe-marquee/veyr-globe-marquee.md`. Details: [[veyr-store]].

**Product AURELIS (`catalog`-deel, hermeten 06-12 ~00:16Z):** optie 1 `Colorway` met tien waarden in deze volgorde (Gold-tone / Clear … Silver-tone / Royal Blue, dan Gold-tone / Black, Gold-tone / Red, Gold-tone / Green), optie 2 `Size` (17 CM, 19 CM), twintig varianten, alle `availableForSale`, €39,99, SKU overal `null`. De zes gouden varianten zijn op 05-12 20:37Z toegevoegd op Serhats opdracht, zonder eigen foto (12 productmedia ongewijzigd) en zonder `compareAtPrice`; de twaalf oudste varianten dragen nog `compareAtPrice` €89,99, Royal Blue en de gouden niet.

**Claimsleutels in de MAIN-template (niet in de 3D-sectie):** `veyr_bestsellers` geeft slot 1 `claim_key: "waterproof"` en slot 3 `"tarnish-resistant"`. Dat valt onder Serhats geaccepteerde claimlijst van 22-08 ([[veyr-brand]] · [[decisions]]); hoe de sleutels op de pagina renderen is niet gemeten.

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
