---
project_id: serhat-second-brain
type: visual-asset-pack
status: in-draft
updated: 2026-12-10
fact_carrier: false
---

# VEYR Category Rail: stenen, uitgeknipte sieraden, sectiecode

## Resultaat

Dit pakket vervangt op de homepage de sectie "Most worn pieces" door het concept uit `bron/01-concept-mockup.jpg`: "Shop by category / Find your signature." met drie kaarten (01 bracelets, 02 chains, 03 rings).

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
| `tools/` | `cutout.py` (luma-key op studiozwart), `rocks.py` (stenen centreren en kristalvoorgrond uitsnijden) en `template-patch.py` (de exacte homepage-patch) |
| `theme/` | De vier theme-bestanden, byte-identiek aan de draft |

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

Ze zijn op 2026-12-10 geschreven via staged upload + `themeFilesUpsert` (URL-body). Daarna is de md5 teruggelezen en die is gelijk aan de lokale bytes. Dit is de stand na FX v2:

| Draft-bestand | Bron hier | md5 |
|---|---|---|
| `sections/veyr-category-rail.liquid` | `theme/veyr-category-rail.liquid` | `c5cc494abc654fa1e52d4cccf4f42401` |
| `snippets/veyr-category-rail-item.liquid` | `theme/veyr-category-rail-item.liquid` | `fc2bea4c68268de53c59461f040b2d64` |
| `assets/veyr-category-rail.css` | `theme/veyr-category-rail.css` | `000f547fa4b305f7b49ede3401bce70d` |
| `assets/veyr-category-rail.js` | `theme/veyr-category-rail.js` | `1dd32686a5b356740602114cbb6c88aa` |
| `templates/index.json` | patch via `tools/template-patch.py` | voor `feebb6a2c151fb3fff857c8df252666b` → na `33e33dc673dd97dde2c5c6fdeac9ec2f` |

**De template-patch is chirurgisch:**

- Sectie `veyr_category_rail` is toegevoegd op de plek van `veyr_bestsellers`.
- `veyr_bestsellers` ("Most worn pieces") en `veyr_categories` (de bento met dezelfde kop) staan op `disabled: true`. Ze zijn niet verwijderd.
- De andere zeven secties zijn inhoudelijk identiek, inclusief de volgorde. Dat is gecontroleerd met een JSON-diff.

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

Niet geverifieerd:

- de kale bezoekersweergave op MAIN, want er is niets gepubliceerd;
- de cart drawer-animatie na het toevoegen;
- echte touch-swipe op een fysiek toestel;
- de FX-prestaties op een fysiek, trager toestel. Gemeten is alleen in de desktop-browser met mobiele viewport;
- `prefers-reduced-motion` als echte systeeminstelling. Het pad is alleen rechtstreeks aangeroepen, niet via een geëmuleerde mediaquery.

## Rollback

Zet in `templates/index.json` van de draft:

1. `veyr_bestsellers.disabled` en `veyr_categories.disabled` terug op `false`, of haal die sleutel weg;
2. `veyr_category_rail` uit `order`.

De vier sectiebestanden kunnen blijven staan: zonder vermelding in de template laden ze niets.
