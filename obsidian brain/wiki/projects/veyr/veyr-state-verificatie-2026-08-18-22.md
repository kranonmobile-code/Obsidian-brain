---
tags: [veyr, verificatie, state-snapshot]
project_id: serhat-second-brain
knowledge_id: veyr-state-verification-2026-08-18-22
type: verification-evidence
status: historical
confidence: confirmed-at-measurement
updated: 2026-08-24
fact_carrier: false
lookup: true
owner: Serhat
provenance: Compacted from current-state on 2026-08-22; original API response receipts were not retained as a separate immutable source
---

# VEYR — verificatiedetail 18–22 augustus 2026

> [!warning] Bewijsbijlage, geen eigenaar van actuele staat
> Dit is de volledige operationele detailkaart die vóór de contextcompactie in [[current-state]] stond. Zij bewaart metingen, checksums en historische vergelijkingen; **[[current-state]] blijft de enige eigenaar van de actuele conclusie**. Hermeet de relevante `verified_scope` voordat een externe mutatie hiervan afhangt.

## Shopify — Admin API, 2026-08-18 23:55Z

| Feit | Gemeten waarde | Historische vergelijking/status |
|---|---|---|
| Winkel | **veyrjewelry.com** (`nbiae0-3d.myshopify.com`), EUR, Europe/Brussels | `live-geverifieerd` |
| Plan | **Advanced** | tweede meting; ouder Basic-besluit beslecht ten gunste van meting |
| Orders / klanten | **1 / 2** | order ongewijzigd; klanten nieuw gemeten |
| Actieve producten / drafts | **28 / 1** | +11 actief; −11 drafts |
| MAIN-theme | **`202140418382` “Project 2 1”**, gewijzigd 15-08 17:57Z | `gepubliceerd`; week eerder onbekend in vault |
| Vorig theme | `201758441806` | `UNPUBLISHED` / `vervangen` |

De vault liep op 18-08 vijf dagen achter: de eerdere analyses betroffen niet langer het klantzichtbare theme.

## Doeldraft homepage — Admin API + echte preview, 2026-08-22 16:58:38Z

| Feit | Exact bewijs | Status |
|---|---|---|
| Doeltheme | **`202626138446` “Kopie van VEYR scroll-intro draft 21-08”** · `UNPUBLISHED` · `processing: false` · `processingFailed: false`; theme-update `2026-08-22T16:52:07Z` | `in-draft` |
| Hero-overlay | Mobiel uitsluitend `VEYR / THE NEXT ERA`, `WE'RE TAKING OVER.` en `THE STRONGEST PRESENCE IN THE GAME.` als brede lower-third; `SHOP VEYR →`, volledige Promise Pop-up Bar en signature-scrim staan daar op `display: none`. Desktop behoudt Market Takeover, Pulse Inner-CTA en de drie 0/3/6 s-promisefasen | `in-draft` |
| Loader | *Voltage Bloom* + Jakub Antalik Thinking Orb; orb stopt pas na werkelijk onzichtbare overlay; eigen loader is het enige cross-document-systeem; native snapshottransition uit; kaartbody en productlink volgen hetzelfde pad | `in-draft` |
| Hero-scope | alleen `sections/veyr-hero.liquid`, checksum `85442eedff3163315f0d7cc1b0379284`; `templates/index.json` bleef `f384ef10688b070aac4bb55b5420019e` | byte-exact teruggelezen |
| Loader-scope | `assets/veyr-page-transition.css` `edf0cdff883fe25b09deccaf0674bda4`; `.js` `afccfb413b063a72720047eb78c4eac2`; `veyr-thinking-orb.js` `5af2678652aa24b37ab8ab6e089a1d3a`; theme-update `2026-08-22T12:08:01Z` | byte-exact |
| Hero-QA | echte preview op **320, 360, 390 en 430 px**: drie exacte regels telkens één regel, geen x-overflow, laatste regel steeds 14 px boven de filmrand; op 390 × 844: filmrand/stripstart y=402,5 en copy y=328,0–388,5. CTA/carrousel/scrim hebben nulrects, nul mobiele focusstops en staan buiten de accessibility tree. Reveal gebruikt uitsluitend CSS, iteratiecount 1 en eindigt statisch; reduced-motioncode levert de zichtbare eindstaat. Op **1440 × 1000** bleven desktop-CTA `/collections/all`, promisebar, 0/3/6 s-fasen, scrim en media aanwezig; consolewarnings/-errors: nul | preview-geverifieerd; geen fysieke iPhone-Safari-run |
| Loader-QA | kaartbody + anchorclicks, product→product en twee back/forward-cycli: één loader/canvas, bindings actief, na uitfade `opacity: 0` / `visibility: hidden`; consolefouten nul; frames 70 ms uit elkaar bewezen beweging; mobiel 30 fps, DPR-cap 1,5, 360 hergebruikte dots | desktop preview + mobiele code/performance geverifieerd; fysieke iPhone-Safari-run ontbreekt |

Er is niets gepubliceerd; dit bewijs betreft uitsluitend de ongepubliceerde doeldraft.

## NeuroViz — 2026-08-22

| Feit | Gemeten waarde |
|---|---|
| Installatie | NeuroViz Jewelry AI Retouching geïnstalleerd via campagnelink; op meetmoment niet publiek in App Store, 0 reviews, introductiedatum 31-07 |
| Scopes | winkeleigenaar lezen; producten en Shopify-beheercentrum lezen/bewerken; geen orders, klant- of betaaldata |
| Credits | 160: 80 installatie + 100 code `SHOPIFY100` − 20 testgeneratie |
| Kosten | €0; “Purchased all time: 0”; pay-as-you-go, geen abonnement |
| Output | alleen in app; niets naar een product geschreven |

Op dezelfde dag zijn alleen plan, actieve-producttelling en winkeldomein opnieuw gezien; de rest van de 18-08-scopes niet.

## Publieke storefrontscan — 2026-08-18

| Onderwerp | Klantzichtbare meting | Oordeel op meetdatum |
|---|---|---|
| Reviews/social proof | niets; geen reviewaantal, sterren of verified-buyerclaim | eerdere `1.200 reviews` en `4.9/5` verwijderd |
| Retour | `14-day returns on unworn items` ×4 | consistent; 60-dagenteksten weg |
| Urgentie | geen countdown of valse timer | geen probleem gemeten |
| Verzending | `Free shipping on orders over €30` ×3; `Shipping across Europe` ×2 | levertijd niet zichtbaar |
| Materiaal | `316L stainless steel` ×8; `Water resistant` ×2; `Corrosion-resistant` ×2 | `unverified`; labrapport dekt nikkel/lood/cadmium, niet legering/water |
| `18K Gold` | op **18 producten**, waaronder ring €17,99 | `contradicted`; goudkleur/plating kan geen 75% goud zijn |

De shop gebruikte `18K Gold`, `Gold` en `Gold-tone` voor dezelfde kleurfamilie; AURELIS gebruikte de veilige variant. Serhats latere exacte copytoestemming is een bevoegdheidsbesluit en verandert deze meting of bewijsstatus niet.

## Catalogus — 2026-08-18

| Maat | Gemeten waarde | Oordeel |
|---|---|---|
| Actieve producten | 28; prijsband €17,99–€39,99 | snapshot |
| `compareAtPrice` boven prijs | 28/28 | permanente catalogusbrede doorstreepprijs; referentiehistoriek vereist |
| `taxable: false` | 7 oudste producten | inconsistent |
| Voorraadtracking uit | 9 producten | waarden 9.999/99.999 zijn administratief, geen leveranciersbewijs |
| `availableForSale` | alle varianten true | verkoopbaar |
| Alt-tekst ontbreekt | AURELIS en Curb Chain 1.8 MM | toegankelijkheidsgat |

### AURELIS Tennis Bracelet — 4 MM

12 varianten; prijs €39,99; `compareAtPrice` €89,99; SKU `null` op alle varianten; `taxable: true` (eerder false). Het BACL-rapport betreft tenniskettingproducten van Shenzhen Star Artcrafts, maar koppeling aan deze SKU was niet bevestigd.

## Quick-add bestsellersectie — draft `202653794638`, 2026-08-23 19:59Z

Uitvoering van [[veyr-most-worn-quick-add-plan]] op de meest recente UNPUBLISHED draft, volledig vanuit remote waarheid (vuile lokale thememap niet gebruikt).

| Feit | Exact bewijs | Status |
|---|---|---|
| Doeltheme | **`202653794638` "Kopie van Kopie van VEYR scroll-intro draft 21-08"** · `UNPUBLISHED` · `processing: false` · `processingFailed: false`; lineage bevestigd: 8 steekproefbestanden byte-identiek aan `202626138446` op kopiemoment 22-08 15:35Z | `in-draft` |
| Pre-patch checksums | `sections/veyr-bestsellers.liquid` `950fe9e83a156e92f8c0d3cea3568861`; `templates/index.json` `f384ef10688b070aac4bb55b5420019e`; herlezen onmiddellijk vóór iedere write, ongewijzigd | baseline |
| Post-patch checksums (byte-exact teruggelezen) | `sections/veyr-bestsellers.liquid` **`269f32f69f045bdbf3a2e5176ea49e5d`** (40.240 B, spacing-revisie 24-08; eerdere versie `16702c778abae3d8dccacee45b2b1c7d`); `templates/index.json` `8bd7c35a394f299a5064783a5ce9dee2` (13.375 B); nieuw `snippets/veyr-quick-add-sheet.liquid` `2ec3463bbf66da7631fac7fe99e76418` (6.941 B); nieuw `assets/veyr-bestsellers-quick-add.js` `0ea6313ad1d12397341beb5487385445` (16.305 B); nul `userErrors` | byte-exact |
| Spacing-revisie 2026-08-24 (eigenaarsinstructie: zo min mogelijk witruimte) | gereserveerde tweeregelige titelhoogte, lege claim-/cueregels en de `margin-top: auto` op de prijs verwijderd; marges verkleind. Gemeten op 390 px: eyebrow→titel 10→**2 px**, titel→USP ~19→**2 px**, USP→maatregel **1 px**, maatregel→prijs **3 px**; CTA-baseline rij 1 904→**848**, rij 2 1262→**1180**; sectiehoogte **719 px**. CTA's blijven per rij exact uitgelijnd (44 px), geen claimtruncatie op 320/390/1280, geen x-overflow, nul console-errors | preview-geverifieerd |
| Templatepatch | uitsluitend het `veyr_bestsellers`-object kreeg blocks/block_order; structureel gediffd: 14 secties, order en disabled-set identiek | chirurgisch |
| Vier curated slots | Curb Chain 1.8 MM (`waterproof`) · Bold Curb Chain 5 MM (`made-for-daily-wear`) · Polished Serpentine Bracelet 1.8 MM (`tarnish-resistant`, maatkeuze verplicht) · Diamond Link Bracelet 11 MM (`stainless-steel`, single-variant directe add) | `in-draft` |
| Koopflow | eigen `/cart/add.js`-fetch + dood `cart:refresh` vervangen door theme-eigen `product-form-component`/`CartAddEvent`; adds in preview: `POST /cart/add.js` → 200, juiste variant-ID in cart, dubbeltap → max 1 add, watchdog tegen verslikte netwerkfouten | preview-geverifieerd |
| QA (DOM-gemeten, preview) | 320 px: 1 kolom; 390×844: 2×2, CTA's 44 px exact per rij uitgelijnd, claims onafgekapt; 768: 3 kolommen; 1280: 4 kolommen zelfde baseline; nergens x-overflow; sheet: focus naar chip, Escape sluit met focusherstel op trigger, heropening behoudt selectie, fit-kritische maat nooit stilzwijgend gekozen; toast "Added to cart · View cart"; live region "Added"; orb alleen bij echte PDP-navigatie; console-errors nul; testcart geleegd | preview-geverifieerd; screenshots + fysieke iPhone-run ontbreken (browserpane composite niet) |
| Verwijderd uit sectie | `SAVE %`-badge, doorgestreepte compare-at-prijs, positie-roterende qualitylabels (o.a. "Silver-Tone Steel", "Clean Minimal Finish", "Solid Everyday Build", "Free Shipping Over €30") | prijs-/claimgates nageleefd |
| Review vooraf | 13-agent adversariële workflow: 7 bevestigde defecten (o.a. vastlopende CTA na verslikte fetch, ontbrekende `shopify_attributes`, 18K-Gold-guard fail-open, toast-`[hidden]`-neutralisatie) alle gefixt vóór upload; 2 weerlegd | uitgevoerd |

**Claimregister in de sectie (twee assen, ongewijzigd door publicatiebevoegdheid):** alle vier zichtbare claims (`WATERPROOF`, `MADE FOR DAILY WEAR`, `TARNISH-RESISTANT`, `STAINLESS STEEL`) zijn lettergelijk `owner_authorized_2026_08_22` + `evidence_status: unverified`; `18K Gold` staat alleen als schema-optie met all-gold-guard (fail-closed) en als brongetrouwe variantoptiewaarde; `14-day returns` (CSS-kapitaal) is eigenaarsbeleid gelinkt aan `/policies/refund-policy`; prijs/variant-ID/availability altijd brongetrouw.

**Nieuw catalogusfeit (2026-08-23):** 9 van 28 actieve producten hebben `publishedAt: null` op het Online Store-kanaal (Round Box Chain, Paperclip Chain, Bar Pendant Chain, Curb Bracelet 10, Franco 8, Rope Bracelet 6, Gunmetal Box 7, Paperclip Bracelet 2, Hammered Cuff 6): admin-actief maar storefront-onzichtbaar, PDP's dood. Rope Bracelet viel hierdoor als slot-3-kandidaat af.

**Themestand gemeten 2026-08-23:** `202626138446` is sinds 2026-08-22 19:27:06Z **MAIN** (publicatie niet door deze sessie uitgevoerd); oud MAIN `202140418382` is UNPUBLISHED. Op dit meetmoment zat de hero-mobielwijziging van 22-08 16:58Z alleen in `…446` en de quick-add alleen in `…638`. **Vervangen op 2026-08-24:** de statement-only hero is daarna byte-exact naar `202653794638` geschreven; voor de beoogde hero en quick-add bevat die draft nu beide wijzigingen. MAIN blijft de oudere live versie. Open blijven de volledige remote diff, publicatiekeuze en live QA → [[open-questions]] · [[hot]].

## Hero statement-only — draft `202653794638`, 2026-08-24

Eigenaarsinstructie: alleen `WE'RE TAKING OVER.` + `THE STRONGEST PRESENCE IN THE GAME.` op de hero, geen overlay, onderaan verankerd, al het andere weg.

| Feit | Exact bewijs | Status |
|---|---|---|
| Gewijzigde bestanden | `sections/veyr-hero.liquid` `970b11e7291c02225d8bed9341657e25` (35.687 B) → **`cdff06c08b9419d7d61c45265e746c9d`** (10.271 B); `templates/index.json` `8bd7c35a394f299a5064783a5ce9dee2` → **`0d464f6020c6803fcc3872167410ef50`** (12.892 B); nul `userErrors`, byte-exact teruggelezen | byte-exact |
| Verwijderd | `.veyr-hero__overlay` en `.veyr-signature__scrim` (de dekkende gradients), eyebrow `VEYR / THE NEXT ERA`, `SHOP VEYR`-CTA, roterende `THE VEYR PROMISE`-bar (7 DAYS MAX / €30+ / 14 DAYS), wordmark-afbeelding, oude titel/body/knoppen en de `veyr-trust-strip`-render. DOM-controle: de hero bevat nog exact twee tekstknopen | geverifieerd |
| Templatepatch | alleen het `veyr_hero`-object; 16 ongebruikte settings geschrapt, waaronder de eyebrow `316L stainless steel` en trust-item `Waterproof 316L steel`. Structureel gediffd: 14 secties, order en disabled-set identiek | chirurgisch |
| Typografie | regel 1 Instrument Serif 34→76 px (clamp), line-height 0,9, letter-spacing −0,03em; regel 2 Instrument Sans 9,5→12,5 px, uppercase, letter-spacing 0,34em (0,24em mobiel), 66% opaciteit; eenmalige rise-reveal, uit bij `prefers-reduced-motion` | `in-draft` |
| Legibiliteit zonder overlay | tekst staat in het eigen zwarte veld (#050505) van de sectie: desktop links naast het 4:3-filmvenster, mobiel direct onder de film. Contrast ≈ **19:1** (regel 1) en ≈ **7,9:1** (regel 2) — ruim boven WCAG AA, dus dimmen is niet nodig | berekend uit gemeten kleuren |
| Responsive meting | 320: hero 343 px, beide regels 1 regel; 390: hero 401 px (film 293 + 20 px + regel 1 + 12 px + regel 2 + 24 px); 990 (krapste geval): 35 px vrije ruimte tot de film, regel 1 breekt netjes over 2 regels; 1280: film links op 661, tekst eindigt op 627 (34 px vrij); 1440: 64 px vrij, regel 1 op 76 px in één regel. Nergens x-overflow of overlap; nul console-errors | preview-geverifieerd |
| Openstaand | fysieke iPhone-Safari-gevoelstest; screenshots (browserpane composite niet); tweede `h1` op de homepage uit de verborgen scroll-intro (`Welcome to VEYR.`) blijft bestaan — buiten deze opdracht | open |

## Routes

- Actuele conclusie en scoped freshness: [[current-state]]
- Bewijs- en claimstatus: [[veyr-materiaalbewijs]]
- Herstel- en publicatieprocedure: [[veyr-trust-remediation]]
- Open operationele feiten: [[open-questions]]

## Verplaatst uit Current State op 27-12 (ongewijzigde tekst, historisch)

**Deelmeting 2026-08-23 (kanaalpublicatie):** 9 van 28 actieve producten hebben `publishedAt: null` op het Online Store-kanaal en zijn dus storefront-onzichtbaar met dode PDP's: Round Box Chain 2.5, Paperclip Chain 2, Bar Pendant Chain 58, Curb Bracelet 10, Franco Bracelet 8, Rope Bracelet 6, Gunmetal Box Bracelet 7, Paperclip Bracelet 2 en Hammered Cuff 6. De overige catalogusregels hierboven blijven de 18-08-snapshot.

> [!success] Het plan staat nu op Basic
> [[decisions]] legde op 2026-08-09 vast dat het plan naar het goedkopere niveau moest. Alle metingen tot en met 26-08 gaven nog het dure niveau; de meting van 22-12 geeft **Basic**. Het besluit is dus uitgevoerd; op welke dag is niet gemeten.

> [!info] Tussenliggende sessies
> Het werk aan MAIN en de drafts van september tot en met 19 december staat op taakbranches die nog niet in `main` zitten (nieuwste: `claude/aurelis-sluiting-v6`, 18-12). Deze notitie bevat daarvan alleen wat hier op 22-12 opnieuw is gemeten.
