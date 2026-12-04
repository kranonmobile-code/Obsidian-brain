---
tags: [veyr, verificatie, state-snapshot]
project_id: serhat-second-brain
knowledge_id: veyr-state-verification-2026-09-07-fable
type: verification-evidence
status: historical
confidence: confirmed-at-measurement
updated: 2026-12-04
fact_carrier: false
lookup: true
owner: Serhat
provenance: Letterlijk verplaatst uit current-state op 2026-12-04 (onderhoudsronde, T6); de metingen zelf dateren van 2026-09-05 tot en met 2026-09-07 en zijn bij het verplaatsen niet hermeten
---

# VEYR — verificatiedetail FABLE 05–07 september 2026

> [!warning] Bewijsbijlage, geen eigenaar van actuele staat
> Dit is het detailbewijs van de FABLE-draft `203734876494` dat tot 2026-12-04 in [[current-state]] stond. Het is daar woordelijk weggehaald om het vaste leespad te verlichten; de tekst hieronder is niet herschreven, alleen onder de oorspronkelijke kopjes gegroepeerd. **[[current-state]] blijft de enige eigenaar van de actuele conclusie** en van de scopes `fable_theme`, `policies` en `discounts`. Welke rol FABLE nu heeft, staat uitsluitend onder scope `themes` in [[current-state]]. Hermeet de relevante `verified_scope` voordat een externe mutatie hiervan afhangt.

## FABLE-draft — `fable_theme` · bestanden 2026-09-07 12:56Z · preview 13:00Z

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

**Vandaag door Serhat in de editor gewijzigd (niet door Claude):** `sections/veyr-seo-faq.liquid` en `snippets/veyr-json-ld.liquid` nieuw (13:01:39Z), `layout/theme.liquid` (12:55:40Z, rendert de JSON-LD) en `templates/index.json` (13:01:53Z, sectie `veyr_seo_faq` als voorlaatste). De JSON-LD is schoon: `Organization`, `WebSite`, `FAQPage`, op PDP `Product`+`Offer` — **geen `aggregateRating`, geen adres, geen KBO**. Wel: FAQ en JSON-LD zeggen `18K gold finish` (variant van de exacte string; bewijsstatus `contradicted`) en noemen `support@veyrjewelry.com` (mailbox niet geverifieerd). **Om 18:14Z gerepareerd:** de doelgroepregel "men 22–30 in BE/NL" is uit zichtbare copy én JSON-LD verwijderd, en de sectie staat op `scheme-2` in plaats van `scheme-1` — het witte vlak op de zwarte site is weg. `18K gold finish` is **bewust blijven staan**: het is een variant van de exacte string, maar een verzwakkende variant (een finish is minder dan massief 18 karaat), en terugbrengen naar de kale string `18K Gold` zou de claim juist versterken tegen een `contradicted` bewijsstand in.

**Structuur en gewicht (1280×800):** header 89 · live bar 42 · hero 464 · ball court 792 · bestsellers 588 · material 752 · **manifesto 4621 (52,5%)** · categories 519 · FAQ 501 · footer 427 = 8.795 px, 11 viewports. Homepage-HTML 397 KB met 96 scripttags, 17 stijlblokken (169 KB inline) en 4 video's; `/collections/all` 684 KB. **Eerste bezoek:** page-transition-orb → store-intro (`localStorage veyr:intro:seen:v2`, zet `veyr-intro-lock` + `veyr-oi-lock` op `html` met `overflow: hidden`, timeout 6 s) → scroll-intro-sectie (*Tap me / Swipe up / one swipe per scene*, `once_per_visitor`); scrollen is geblokkeerd tot de intro klaar is (gemeten: `maxScrollY` 0 zolang de lockklassen staan). *"Free shipping over €30"* staat zeven keer op de homepage, *14-day returns* vijf keer.

> [!warning] Wat op de draft zelf nog niet is uitgeoefend
> De scroll van bedrijf 2 is niet in de volledige homepage van de draft doorlopen. De scroll-intro van het thema zet `overflow: hidden` op `html` en `body` en geeft dat pas vrij als zijn eigen script klaar is; in een offline kopie voltooit dat script niet, dus het scrollen blijft daar geblokkeerd. Wat wél op de draft is geverifieerd: rendert zonder Liquid-fouten, vier beats met de juiste indices, de juiste CSS-variabelen (`--veyr-mf-track-h: 415svh`) en nul console-errors. De pinning en de rail zijn geverifieerd tegen de echte themastylesheets. **Een test op een echt toestel via de preview blijft open** en hoort bij de al openstaande iPhone-Safari-gevoelstest.

> [!success] De headersamentrekking is op 07-09 18:14Z opgelost
> Het navigatiepaneel toonde **`Waterproof 316L`** — `WATERPROOF` en `316L` staan los in de door Serhat vrijgegeven exacte lijst, maar de samentrekking stond er niet in en is per [[veyr-brand]] geen toegestane variant. Het paneel toont nu `Waterproof` · `316L stainless steel` · `Made for daily wear`, alle drie exacte strings. Hetzelfde geldt voor `Premium stainless steel` in de topbar. Wat **nog wel** buiten de exacte lijst valt en een eigenaarskeuze blijft, is het PDP-claimblok in `veyr-product-main.liquid` → [[open-questions]].

## Routes

- Actuele conclusie en scopes: [[current-state]]
- Ouder detailbewijs, 18–22 augustus: [[veyr-state-verificatie-2026-08-18-22]]
- De negen verwijderde homepagesecties: source-ID `veyr-fable-verwijderde-secties-2026-09-07` in [[sources]]
