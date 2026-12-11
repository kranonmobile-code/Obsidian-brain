---
project_id: serhat-second-brain
type: visual-asset-pack
status: in-draft
updated: 2026-12-11
fact_carrier: false
---

# VEYR Category Rail: stenen, uitgeknipte sieraden, sectiecode

## Resultaat

Dit pakket vervangt op de homepage de sectie "Most worn pieces" (sinds 2026-12-11 uit de template verwijderd) door het concept uit `bron/01-concept-mockup.jpg`: "Shop by category / Find your signature." met drie kaarten (01 bracelets, 02 chains, 03 rings).

Elke kaart is opgebouwd als **2.5D gelaagde compositie**, geen 3D-scène:

1. Een vaste steen als basis per categorie.
2. Een transparante sieraadlaag. Die wisselt met een crossfade en een kleine slide/zoom bij elke keuze, of het nu via scrollen, swipen, een klik of de pijlen gaat.
3. Rond het sieraad zitten nog lagen:
   - een contactschaduw. Haar breedte volgt het actieve stuk (`--cw`), en ze krimpt en verbleekt in dezelfde klok als het zweven: hoe hoger het stuk, hoe zachter de schaduw;
   - een warme gloed op de steen (`screen`);
   - een warm onderlicht, geknipt op de alpha van het sieraad zelf (`soft-light`). Het licht kort op bij elke vonkenknal of landing (`is-flare`);
   - een glansband die af en toe over het metaal schuift, ook geknipt op de alpha (`overlay`), per kaart op een ander moment;
   - bij de ringen een voorgrondlaag met kristallen vóór het sieraad.
4. **Twee canvassen per kaart (FX v2)**, allebei `screen`, zodat ze als licht bij de foto optellen:
   - **achter het sieraad**, op 0,6× resolutie:
     - een lichtplas op het bovenvlak van de steen, in perspectief platgedrukt, met een bijna witte kern;
     - een zwakke lichtkolom;
     - procedurele rook: fbm-ruis in een zachte vorm, grijs bovenaan en warm aangelicht waar ze uit het vuur komt;
     - verre, zachtere vonken;
   - **vóór het sieraad**, op volle resolutie:
     - nabije vonken met een kleur naar temperatuur (diep rood → oranje → bijna wit) en bewegingsonscherpte langs hun snelheid;
     - vonkenknallen om de 2,6 à 7,5 s;
     - lage rookslierten langs de steen;
     - onscherpe bokeh aan de zijkanten;
     - sterglinsteringen die alleen landen op de helderste pixels van het uitgeknipte sieraad zelf. Die punten worden één keer per beeld uit de cutout gelezen.
   - De vuurintensiteit komt uit gelaagde ruis, niet uit een sinus, dus geen zichtbaar ritme.
   - Een fijne, bewegende filmkorrel (`overlay`) ligt over de hele compositie. Daardoor lezen steen, cutout en rook als één foto.

   De lus draait op `requestAnimationFrame` en pauzeert buiten beeld (IntersectionObserver) en in een verborgen tab. Een framebewaker schroeft het aantal deeltjes terug als een toestel 40 fps niet haalt. Bij `prefers-reduced-motion` is er één stilstaand beeld (lichtplas en rook), zonder lus, korrel of glans.

**Atmosfeer (2026-12-11).** Twee lagen achter de inhoud:

- **Mistovergang (v2, 2026-12-11).** De eerste versie viel op: een steile rand bovenaan, een grijze band in het midden, vlekkerige mist, rook over het grijs, een warm-koudwissel en op de iPhone een haarlijntje op de naad. Nu:
  - één verloop van wit naar `#050505` (190 px op mobiel, 280 px vanaf 768 px). De helderheid daalt gelijkmatig: de stops zijn berekend in OKLab op een smoothstep-curve, met alleen in het lichte deel een vleugje ijsblauw. Er zijn geen drijvende vlekken meer;
  - de sluier onderaan Aurelis liep lineair naar wit en stopte daar abrupt. Die knik las als een lichte streep (Mach-band). Een regel in de rail-CSS laat het laatste stuk zacht uitlopen naar `--a3d-next`. Die regel geldt alleen als de rail met mist er direct onder staat (`:has()`), en het Aurelis-bestand zelf is niet gewijzigd;
  - de rail schuift 2 px onder Aurelis, en de eerste 8 px van de railachtergrond hebben de mistkleur. Een naad op een fractionele toestelpixel kan dus geen donker lijntje meer tonen;
  - de rook dooft naar boven uit (masker van 50 % tot 115 % van de misthoogte) en de warme gloed van de sectie staat pas onder de mist;
  - de bovenpadding stijgt mee (+100 px mobiel, +150 px desktop), zodat de kop op het donkere deel staat.

  De bovenkleur is instelbaar (`mist_color`, standaard wit) en de mist kan uit (`mist`).
- **Rookloop.** Een naadloze lus van 10 s witte rook op zwart (`web/veyr-rail-smoke-loop.mp4`, 432×768, 294 kB, plus een poster van 8 kB). Ze ligt over de sectie- en kaartachtergronden in `mix-blend-mode: screen` met `opacity: 0.25` (`smoke_loop_opacity`) en `pointer-events: none`. De lus is procedureel gegenereerd met `tools/smoke-loop.py`, omdat er geen rook-GIF bestond. Een MP4 is 10 à 20× lichter dan dezelfde GIF en heeft geen kleurbanding.
- **Lagen.** Van achter naar voor: sectie- en kaartachtergrond, mist (z1), rook (z2), en dan kop, steen-scènes en infovlak (z3 en hoger). De steen-scènes isoleren hun eigen blend modes. Over tekst en sieraden ligt dus geen rook.
- **Laden.** De video wordt pas opgehaald als de sectie binnen 200 px van beeld komt. Hij speelt alleen zichtbaar en in een zichtbare tab. Bij `prefers-reduced-motion` blijft alleen de poster staan.

**Navigatie.** "Most worn" in het menu is vervangen: "Find your signature" in het uitklapmenu en "Signature" in de desktopnav. Beide wijzen naar `{{ routes.root_url }}#veyr-signature`, dus taalbewust (`/nl#veyr-signature` op `/nl`). Op de homepage scrolt een klik zacht naar de sectiekop en sluit het menu. `#veyr-bestsellers` blijft als alias op dezelfde plek bestaan, zodat oude links ook hier landen.

**Mobiel (< 768 px)** is elke categorie één compacte horizontale rij van ongeveer 245 px hoog. De rij loopt van schermrand tot schermrand (geen zijmarge, `border-radius: 0`), met 10 px tussen de kaarten:

- **Links (46 %)**: de steen-scène met het sieraad, de effecten en de stuktelling. Die telling is ook de link naar de collectie.
  - Het sieraad staat op 1,2× (`--vcr-zoom`).
  - De zoom vergroot het sieraadvlak rond zijn ankerpunt op de steen, en dus niet via `transform`. Zo blijft het sieraad op de steen staan en botst de zoom niet met de wissel-animatie.
- **Rechts (54 %)**, van boven naar onder:
  - titel;
  - actief stuk en prijs;
  - opties als kleine pills die zijwaarts scrollen, met de labels in één kolom;
  - de thumbnail-rail;
  - "Add to cart" en "View full details".

Op mobiel vervallen de "Explore"-link, de voortgangsbalk en de pijlen op de steen. Het aantal deeltjes schaalt mee met de oppervlakte van de scène: ongeveer 12 vonken, 5 rookwolken en 3 bokehbollen.

**Vaste kaarthoogte.** Het optievlak houdt altijd ruimte vrij voor twee rijen, ook als het leeg is (52 px op mobiel, 120 px vanaf 768 px). Een stuk met één of geen opties laat de kaart dus niet krimpen, en de rail en "Add to cart" blijven op exact dezelfde plek staan. Een uitverkochte variant toont op mobiel "Sold out" in de knop zelf, in plaats van een extra regel eronder.

Vanaf 768 px blijft de gestapelde tablet- en desktopopbouw.

Onder elke kaart staat een zijwaarts scrollbare rail. Het stuk in het midden wordt automatisch het actieve sieraad, met naam, prijs, opties en het add-to-cart-formulier van de theme (`product-form-component` en de snippet `add-to-cart-button`).

**Status:** `in-draft`. Het staat alleen op het onbepubliceerde thema *VEYR AURELIS 3D draft 03-12* (`211644678478`). Er is niets gepubliceerd en er is geen live-verificatie op het MAIN-thema.

## Bestanden

| Map | Inhoud |
|---|---|
| `bron/` | De 11 aangeleverde bronbeelden, ongewijzigd |
| `web/` | Verwerkte WebP's, zo ook geüpload naar Shopify Files |
| `qa/` | Contactsheets voor de controle van uitsnede, steen en kristalmasker |
| `tools/` | `cutout.py` (luma-key op studiozwart), `rocks.py` (stenen centreren en kristalvoorgrond uitsnijden), `template-patch.py` (de eerste homepage-patch) en `smoke-loop.py` (de naadloze rookloop) |
| `theme/` | De vier sectiebestanden, de aangepaste header en de volledige homepage-template, alle zes byte-identiek aan de draft |
| `theme/rollback/` | Het verwijderde `veyr_bestsellers`-blok en de header van vóór de linkwissel |

### Uitgeknipte sieraden

| Bron | Web / Shopify File | Product (handle) | Plaatsing | Zichtbaar op storefront |
|---|---|---|---|---|
| `11-iced-cuban-duo` | `veyr-rail-pave-cuban-bracelet.webp` | `pave-cuban-bracelet` | float | ja |
| `07-tennis-slider-duo` | `veyr-rail-adjustable-tennis-bracelet.webp` | `adjustable-tennis-bracelet` | float | ja |
| `08-snake-bracelet-duo` | `veyr-rail-polished-serpentine-bracelet-1-8-mm.webp` | `polished-serpentine-bracelet-1-8-mm` | float | ja |
| `03-curb-chain-duo` | `veyr-rail-curb-chain-1-8-mm.webp` | `curb-chain-1-8-mm` | hang | ja |
| `02-box-chain-duo` | `veyr-rail-cubed-serpentine-chain-1-5-mm.webp` | `cubed-serpentine-chain-1-5-mm` | hang | ja |
| `09-ring-celtic-inlay` | `veyr-rail-two-tone-knot-ring.webp` | `two-tone-knot-ring` | float, 82 % | ja, sinds 2026-12-10 op het Online Store-kanaal |
| `10-ring-gold-engraved` | `veyr-rail-engraved-scroll-ring.webp` | `engraved-scroll-ring` | float, 82 % | ja, sinds 2026-12-10 op het Online Store-kanaal |

De twee kettingen zijn in de bron bovenaan afgesneden. Daarom staan ze op `hang`: ze hangen van de bovenrand van de kaart op de steen. `--hang-drop` (3 % desktop, 6 % mobiel) rekt dat vlak aan beide kanten op, zodat de ketting groter is en het hangertje net boven de steen hangt.

Een product zonder cutout valt terug op zijn eigen productfoto in een zachte, ronde vignet. Een lichte productfoto wordt daardoor een grijze schijf.

Sinds de twee uitgeknipte ringen op het kanaal staan (2026-12-10), opent de ringkaart met de Two-Tone Knot Ring en telt ze 5 stuks. De drie andere ringen (Claddagh, Open Band 4 mm, Bold Open Band 8 mm) tonen nog de foto-terugval tot er cutouts voor zijn.

### Stenen

| Bron | Web / Shopify File | Kaart | `ground` |
|---|---|---|---|
| `05-rots-sokkel-a` | `veyr-rail-rots-armbanden.webp` (1280×720) | Bracelets | 63 % |
| `06-rots-sokkel-b` | `veyr-rail-rots-kettingen.webp` (1280×720) | Chains | 64 % |
| `04-rots-kristallen` | `veyr-rail-rots-ringen.webp` + `veyr-rail-rots-ringen-voorgrond.webp` (alpha) | Rings | 61 % |

De stenen zijn maar 720 px hoog. Op desktop staan ze op ongeveer 530 px hoogte, dus scherp genoeg. Een upscale is optioneel en betaald.

## Theme-bestanden op de draft

Ze zijn geschreven via staged upload + `themeFilesUpsert` (URL-body). Vóór elke schrijfactie is de md5 op de draft gecontroleerd; daarna is hij teruggelezen en gelijk aan de lokale bytes. Dit is de stand na atmosfeer en linkwissel (2026-12-10, kort voor middernacht):

| Draft-bestand | Bron hier | md5 |
|---|---|---|
| `sections/veyr-category-rail.liquid` | `theme/veyr-category-rail.liquid` | `9fbaaf1d039499c31c481b845fb7d549` |
| `snippets/veyr-category-rail-item.liquid` | `theme/veyr-category-rail-item.liquid` | `fc2bea4c68268de53c59461f040b2d64` |
| `assets/veyr-category-rail.css` | `theme/veyr-category-rail.css` | `4949c7b6bfb280e3306d1885bf1f88c3` (scène naar links, paneel in beeld, 2026-12-11) |
| `assets/veyr-category-rail.js` | `theme/veyr-category-rail.js` | `c5c5efded6fe99bc1a3abedaa02d3c2f` |
| `sections/veyr-header_5.liquid` | `theme/veyr-header_5.liquid` | voor `c52a027025d7e1ebdd30f5b0341946d1` → na `1a40f414f3fbbdf17222d6d38bcd9210` |
| `templates/index.json` | `theme/index.json` | voor `33e33dc673dd97dde2c5c6fdeac9ec2f` → na `4912f7cc22cb255e8608b057728220cc` |

Shopify Files: `veyr-rail-smoke-loop.mp4` en `veyr-rail-smoke-loop-poster.webp`, allebei `READY`. De sectie haalt ze op met `file_url`.

**Homepage-template.**

- De eerste patch (`tools/template-patch.py`, `feebb6a2…` → `33e33dc6…`) zette `veyr_category_rail` op de plek van `veyr_bestsellers` en zette `veyr_bestsellers` en `veyr_categories` op `disabled: true`.
- Sinds 2026-12-11 is `veyr_bestsellers` ("Most worn pieces") uit `sections` én `order` verwijderd, op vraag van de eigenaar. Het blok staat ongewijzigd in `theme/rollback/veyr_bestsellers.section.json`. Het sectiebestand `sections/veyr-bestsellers.liquid` blijft in het thema staan; zonder vermelding in de template laadt het niets.
- `veyr_categories` staat nog altijd op `disabled: true`.
- De andere secties zijn inhoudelijk identiek, inclusief de volgorde.

## Claims

De badgestrip kan alleen kiezen uit een vaste lijst:

- de exacte claimstrings die de eigenaar heeft goedgekeurd: Waterproof, Stainless steel, 316L, Tarnish-resistant, Made for daily wear;
- twee policyregels van de eigenaar: 14-day returns en Free EU shipping over €30.

Er is geen vrij tekstveld. In de conceptmockup staat "LIFETIME WARRANTY"; die claim is vervangen door "14-day returns". Er komt geen "Most wanted"-tag, en de stuktellingen komen uit echte collectiedata.

## Geverifieerd (2026-12-10, preview van de draft)

- Server-render zonder Liquid-fouten. De drie data-blobs zijn geldige JSON: 12 armbanden (3 met cutout), 6 kettingen (2 met cutout), 3 ringen (0 met cutout).
- Desktop op 1280 px:
  - de layout wisselt per kaart van kant;
  - een klik op een pijl wisselt het sieraad met de animatie;
  - naam, prijs, opties, variant-ID, `product-id` en het mediabeeld volgen mee.
- Add-to-cart zette exact de gekozen variant in de winkelwagen. Die testregel is daarna weer verwijderd; de bestaande inhoud van de winkelwagen bleef ongemoeid.
- Mobiel op 390 px:
  - geen horizontale overflow;
  - de canvas-DPR is 1,5;
  - het aantal vonken zakt naar de helft;
  - een horizontale scroll in de rail maakt het middelste stuk actief;
  - er blijft maar één sieraadfiguur in de DOM.
- De FX-lus pauzeert in een verborgen tab en voor een kaart buiten beeld.
- Er zijn geen consolefouten van de sectie zelf.
- **Mobiele rij-layout** (zelfde dag, hermeten):

  | Breedte | Kaarthoogte | Scène |
  |---|---|---|
  | 360 px | 243 px | 145 px breed |
  | 390 px | 246 px | 158 px breed |
  | 767 px | 249 px | 320 px breed |

  - Op geen van die breedtes horizontale overflow.
  - Optielabels zijn volledig zichtbaar.
  - Een wissel in de rij-layout werkt.
  - Desktop op 1280 px is ongewijzigd: 44 vonken, Explore-link en voortgangsbalk zijn aanwezig.
- **Edge-to-edge, 46 % en vaste hoogte** (zelfde dag, hermeten na publicatie van de twee ringen):

  | Breedte | Kaart | Hoogte | Scène |
  |---|---|---|---|
  | 360 px | 0–360 px | 243 px | 166 px |
  | 390 px | 0–390 px | 246 px | 179 px |
  | 767 px | 0–767 px | 249 px | 353 px |

  - Alle 23 stuks doorgewisseld (0, 1 of 2 opties). Op 390 px gaf elke kaart één en dezelfde maatvoering:

    | Kaarthoogte | Rail | Knop | Detail-link |
    |---|---|---|---|
    | 246 px | +143 px | +187 px | +221 px |

  - Op 1280 px blijft elke kaart 545 px, ook bij een ring zonder opties. Daarvóór sprong de kaart tussen 545, 481 en 462 px.
  - Een gesimuleerde uitverkochte variant toont "Sold out" zonder hoogteverschil.
  - Geen consolefouten.
- **FX v2 en grotere kettingen** (zelfde dag, preview op 390, 800 en 1280 px):
  - Beide canvassen draaien. Op desktop: 44 vonken, 12 rookwolken en 3 bokehbollen per kaart. Op 390 px: 12 vonken, 5 rookwolken en 3 bokehbollen.
  - Glinsterpunten zijn gevonden voor alle drie de actieve cutouts. Zichtbaar gecontroleerd: een glinstering ligt op de zilveren karabijnsluiting van de ketting.
  - De kaart buiten beeld staat gepauzeerd.
  - Frametijd 13 à 15 ms op 390 px, met alle drie de kaarten tegelijk actief. De bewaker hoefde niet terug te schalen.
  - Kettingvlak op 800 px: van −18 tot 305 px in een scène van 463 px. Op 390 px: van −17 tot 169 px in 244 px.
  - Alle 23 stuks doorgewisseld op 390 px: elke kaart blijft 246 px. Bij elke wissel worden schaduwbreedte en glinsterbron opnieuw gekoppeld.
  - Het stilstaande pad (`still()`) tekent de lichtplas en de rook op het achterste canvas.
  - Geen scriptfouten. De enige consolefouten zijn geblokkeerde trackingverzoeken (`ERR_BLOCKED_BY_CLIENT`), niet van de sectie.

- **Atmosfeer en link** (2026-12-11, preview op 390, 800 en 1280 px):
  - `veyr_bestsellers` staat niet meer in de DOM. Geen link met "Most worn" meer.
  - Beide menulinks wijzen naar `/#veyr-signature`, op `/nl` naar `/nl#veyr-signature`. Vanaf de top van de pagina: het menu sluit, de URL krijgt de hash en de kop landt 84 px onder de bovenrand met de eerste twee kaarten in beeld.
  - Naad op 390 px: Aurelis eindigt en de rail begint op dezelfde pixel (330). Het verloop wit → ijsblauw → donker is zichtbaar naadloos. Op 800 px (desktoplayout, 1:1-pixels) ook.
  - Op 1280 px toont het browserpaneel een grijs haarlijntje op de naad. Het blijft ook als de rail volledig wit is en de mist uit staat. Het is dus een artefact van het paneel, dat 1280 px terugschaalt naar 800, en niet van de pagina-inhoud.
  - De rookvideo speelt in beeld (294 kB opgehaald), pauzeert buiten beeld en hervat terug in beeld. De laag heeft `opacity: 0.25`.
  - Kaarthoogtes: 246 px op 390 px, 545 px op 1280 px, zoals voorheen. Scène z3 met isolatie, kop z3, kaarten zonder isolatie.
  - De ringkaart telt 5 stuks in het Engels én in het Nederlands. Het "3 PIECES" op de screenshot van de eigenaar was van vóór de publicatie van de twee ringen.
  - Geen scriptfouten; alleen geblokkeerde trackingverzoeken.

- **Mist v2** (2026-12-11, preview op 390 en 800 px):
  - geen band, geen vlekken en geen streep op de naad: het licht loopt van het water via wit in één curve naar het donker;
  - de afgezwakte Aurelis-sluier is actief, de rook speelt en dooft naar boven uit;
  - de kop staat 156 px (mobiel) en 206 px (800 px) onder de sectietop, op het donkere deel;
  - kaarten op 390 px blijven 246 px;
  - het haarlijntje van de iPhone-screenshot kon ik niet op een echte iPhone hermeten.

- **Grotere scène op mobiel** (2026-12-11, op Serhats geannoteerde iPhone-screenshot, gecontroleerd in de preview op 390 px):
  - de kop schuift de mist in (mist 160 px, bovenpadding +44 px); die ruimte gaat naar de rijen, die 292 px hoog zijn (was 220);
  - scène en info zijn 50/50 verdeeld (scène 195 px breed); de juwelen zijn ongeveer 20 % groter (`--jw` 77 %, zoom 1,27, nooit afgesneden);
  - de juwelen staan op de steen: de lift per stuk wordt op mobiel ×0,25 (`--vcr-liftk`), en de grondlijn schuift 7 % omlaag (`--vcr-ground-shift`), omdat het hogere vak de steenfoto lager bijsnijdt. Daarvoor zet de sectie nu `--ground-base` en rekent CSS `--ground` uit; JS leest beide;
  - de contactschaduw heeft een donkere kern onder het stuk plus een brede, zachte verdonkering van de rots;
  - meer schitteringen: maximaal vier sterretjes tegelijk, met elke 0,3–0,85 s (mobiel) of 0,25–0,7 s (desktop) een nieuwe, op de echte highlightpunten van het juweel;
  - geen consolefouten. Desktop deelt alleen de nieuwe schaduw en de schitterfrequentie.
- **Scène op 3/4 van de breedte (mobiel)** (2026-12-11, Serhat zag de 50/50-versie niet als verandering):
  - het kaartraster is `55fr 20fr 25fr`; de scène beslaat de eerste twee kolommen (75 %, 281 van 375 px), het infopaneel de laatste twee en ligt met een donkere overloop over de rechterrand van de scène;
  - zoom terug naar 1,1 en hangende kettingen `--jw` 100 %, zodat het juweel in de bredere scène blijft en het tekstpaneel nauwelijks raakt;
  - gecontroleerd in de preview op 375 px: geen horizontale overloop, geen consolefouten. Desktop is ongewijzigd.
- **Scène naar links, paneel volledig in beeld, meer glans** (2026-12-11, op Serhats iPhone-screenshot: prijs en maatknoppen liepen rechts van het scherm):
  - de scène behoudt haar maat (75 % breed) maar schuift 24 px naar links (`--vcr-nudge`); het infopaneel begint nu op 50 % en is ~20 px breder;
  - optielabels zijn op mobiel visueel verborgen bij knoppenrijen (de radiogroep houdt haar `aria-label`); een knoppenrij die niet op één lijn past, wordt door het script een keuzelijst (`fitOptions`), met label. Een `ResizeObserver` herhaalt die controle als de breedte verandert;
  - de glansstreep loopt elke 3,4 s (was 8,5 s); sterretjes: tot zeven tegelijk, elke 0,07–0,24 s een nieuwe, niet twee op hetzelfde punt;
  - gecontroleerd in de preview op 360, 390 en 393 px voor alle 23 producten: niets steekt rechts buiten het paneel, geen horizontale overloop, geen consolefouten. Op 1024 px is desktop ongewijzigd (knoppen met labels, scène niet verschoven).

Niet geverifieerd:

- de kale bezoekersweergave op MAIN, want er is niets gepubliceerd;
- de naad op een echt scherm met een fractionele schaal (Windows 125 % of 150 %);
- autoplay van de rook in de energiebesparende modus van iOS. Dan blijft de poster staan, wat ook een geldige toestand is;
- de cart drawer-animatie na het toevoegen;
- echte touch-swipe op een fysiek toestel;
- de FX-prestaties op een fysiek, trager toestel. Gemeten is alleen in de desktop-browser met mobiele viewport;
- `prefers-reduced-motion` als echte systeeminstelling. Het pad is alleen rechtstreeks aangeroepen, niet via een geëmuleerde mediaquery. Voor de rook en de mist is het pad alleen in de code nagelezen.

## Rollback

- **Alleen mist of rook uit:** zet `mist` of `smoke_loop` uit in de sectie-instellingen. Dat vraagt geen codewijziging.
- **"Most worn" terug:**
  1. Zet het blok uit `theme/rollback/veyr_bestsellers.section.json` terug in `sections` van `templates/index.json`.
  2. Zet `veyr_bestsellers` in `order` direct na `veyr_category_rail`.
  3. Upload `theme/rollback/veyr-header_5.before-signature-link.liquid` als `sections/veyr-header_5.liquid` (md5 `c52a0270…`).
- **Hele rail eruit:** zet ook `veyr_categories.disabled` terug op `false` en haal `veyr_category_rail` uit `order`. De sectiebestanden kunnen blijven staan: zonder vermelding in de template laden ze niets.
