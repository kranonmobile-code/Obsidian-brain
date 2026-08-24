---
tags:
  - veyr
  - store
  - shopify
  - ux
  - plan
project_id: serhat-second-brain
knowledge_id: veyr-most-worn-quick-add-plan
type: implementation-plan
status: voorstel
lookup: true
updated: 2026-08-22
owner: Serhat
fact_carrier: false
external_code_references:
  - system: shopify-target-theme
    remote_asset: sections/veyr-bestsellers.liquid
  - system: shopify-target-theme
    remote_asset: templates/index.json
---

# VEYR — quick add voor de vier homepagekaarten

> [!abstract] Opdracht voor Claude
> Maak de vier homepagekaarten compacter, informatiever en rechtstreeks koopbaar. Behoud vier kaarten als `2 × 2` op een normale mobiele viewport en als vier kolommen op desktop. Gebruik **geen verplichte slide-to-add**: de productbeelden hebben al een horizontale swipe. Bouw één gewone tap-CTA met een visuele Volt-current; bij meerdere varianten opent die een toegankelijke bottom sheet, bij exact één beschikbare variant voegt hij direct toe. Reserveer per kaart één korte claimregel én één afzonderlijke variant-/maatregel.

> [!warning] Status en bronpoort
> Dit is een uitvoeringsplan, geen bewijs dat de wijziging bestaat. De actuele canonieke doeldraft, theme-ID en verificatietijd staan uitsluitend in [[current-state]]; reverify die vóór iedere theme-write en kopieer de waarde niet uit dit plan. De lokale thememap is aantoonbaar achtergelopen op latere draftwijzigingen en heeft een vuile worktree. Trek daarom de actuele remote bestanden opnieuw in een geïsoleerde werkmap en overschrijf geen lokale gebruikerswijzigingen. Publicatie valt buiten scope.

> [!info] Claimstatus voor deze briefing
> Serhats beslissing over de hieronder exact geregistreerde storefrontcopy is `owner_authorized` en het zakelijke risico is geaccepteerd. De onderliggende eigenschappen blijven apart `unverified` of bij `18K Gold` `contradicted`. Claude mag de exacte strings op de vastgelegde kaart-/variantscope gebruiken, maar mag ze niet als bewezen productdata registreren, parafraseren of naar een andere claimcategorie uitbreiden.

## Gewenst resultaat

Op mobiel ziet de sectie er inhoudelijk zo uit:

```text
THE DAILY ROTATION                         VIEW ALL →
Current picks

┌────────────────────┐  ┌────────────────────┐
│ 1:1 productbeeld   │  │ 1:1 productbeeld   │
│ swipe blijft       │  │ swipe blijft       │
└────────────────────┘  └────────────────────┘
Productnaam, max 2      Productnaam, max 2
regels                   regels
WATERPROOF               STAINLESS STEEL
2 tones · 1 length ›     3 sizes ›
€22,89                   €24,99
[ CHOOSE & ADD → ]       [ CHOOSE & ADD → ]

┌────────────────────┐  ┌────────────────────┐
│ kaart 3            │  │ kaart 4            │
└────────────────────┘  └────────────────────┘
```

De omcirkelde leegte krijgt vier vaste functies:

1. een vaste titelruimte van twee regels;
2. maximaal één korte, gecontroleerde claimregel;
3. één afzonderlijke variant-/maatregel uit echte Shopify-opties;
4. een CTA die op elke kaart op dezelfde basislijn staat.

## Besliste interactierichting voor de draft

### Geen drag als kooppoort

- Geen echte slider, draggable thumb of “swipe to buy”.
- De afbeelding gebruikt horizontale swipe en de pagina verticale scroll; een tweede horizontale gesture op dezelfde kaart veroorzaakt bedieningstwijfel.
- De CTA blijft een gewone `<button>` die werkt met tap, muis, Enter en Space.
- Het “slide”-gevoel leeft alleen in de vorm: een dunne electric-blue/wit/violet current beweegt **binnen** de CTA bij press/loading/success.
- Bij `prefers-reduced-motion: reduce` is de knop volledig statisch.

### Product met exact één beschikbare variant

- Label: `ADD TO CART`.
- Eén tap voegt variant-ID + quantity 1 toe zonder redirect.
- Tijdens submit: knop disabled, label `ADDING…`.
- Succes: `ADDED ✓`, cart count wordt bijgewerkt en de pagina blijft op dezelfde scrollpositie.
- Fout: knop wordt opnieuw bruikbaar en toont een herstelbare foutmelding.

### Product met meerdere varianten

- Label: `CHOOSE & ADD →`.
- Eén tap opent de gedeelde variant-bottom-sheet.
- De sheet toont alleen geldige, werkelijk verkoopbare variantrecords. Voor versie 1 is één radiochip per **volledige variantcombinatie** veiliger dan onafhankelijk gegroepeerde keuzen die tijdelijk een onbestaande combinatie kunnen vormen, bijvoorbeeld:
  - `Silver-tone · 55 CM`;
  - `Gold-tone · 55 CM`;
  - `Silver-tone · 18 CM`.
- Uitverkochte varianten blijven herkenbaar zichtbaar maar zijn disabled.
- Een fitkritische maat of lengte wordt nooit stilzwijgend gekozen wanneer er meer dan één relevante keuze bestaat.
- Variantselectie verandert tegelijk hidden variant-ID, thumbnail, prijs, beschikbaarheid en CTA-label.
- Sticky sheet-CTA: `ADD TO CART — €22,89`.

### Na een succesvolle toevoeging

- Sheet sluit pas na een succesvolle `cart:update` van het actieve formulier.
- `aria-live="polite"` meldt de toevoeging.
- De bestaande cart bubble en cartinhoud worden bijgewerkt.
- De lokale instelling voor cart-drawer auto-open stond op de inspectie uit; verander die globale instelling niet stilzwijgend. Toon standaard een niet-blokkerende `Added to cart · View cart`-bevestiging. Automatisch drawer-openen is een afzonderlijke gedragskeuze.
- Bij `cart:error` blijft de sheet open met de fout naast de CTA.

## Inhoud van kaart en sheet

### Kaart: claim en keuzehulp blijven twee aparte regels

Elke kaart reserveert twee compacte, uitgelijnde regels:

1. **Claimregel:** maximaal één exacte string uit het hieronder vastgelegde register. Gebruik geen vrije claimtekst en geen automatische marketingfallback.
2. **Variant-/maatregel:** een neutrale samenvatting uit de actuele Shopify-opties, bijvoorbeeld:
   - `2 TONES · 1 LENGTH`;
   - `3 SIZES`;
   - `SILVER-TONE · 55 CM` wanneer die waarden werkelijk voor het product gelden;
   - `CHOOSE YOUR SIZE` als een maatkeuze nog vereist is.

Productspecifieke afmetingen, sluiting of afwerking mogen alleen uit een gecontroleerd product-/variantveld komen. De claimrisicoacceptatie hieronder geldt **niet** voor variant-ID, prijs, beschikbaarheid, maat, lengte, voorraad of servicebeleid; die blijven altijd brongetrouw.

### Sheet: genoeg informatie om zonder PDP te kiezen

- kleine thumbnail van de geselecteerde variant;
- productnaam;
- actuele variantprijs;
- dezelfde ene claimregel als op de kaart, alleen wanneer zij bij de geselecteerde variant hoort;
- de volledige variantchips;
- beschikbaarheidsmelding;
- primaire add-to-cartknop;
- secundaire tekstlink `VIEW FULL DETAILS` naar de PDP;
- hoogstens één gedeelde servicezin: `14-DAY RETURNS`, gelinkt aan het geldende beleid. Voeg levering of gratis verzending pas toe na de publicatiepoort uit [[veyr-trust-remediation]].

### Twee onafhankelijke claimassen

Sla voor iedere zichtbare claim twee onafhankelijke interne waarden op:

- `publication_authority: evidence_backed | owner_authorized_2026_08_22`;
- `evidence_status: verified | unverified | contradicted`.

`publication_authority` bepaalt of de tekst in deze ongepubliceerde draft mag verschijnen. `evidence_status` bepaalt wat het project werkelijk over de producteigenschap weet. De eerste waarde mag de tweede nooit overschrijven. Sla daarnaast `claim_key`, `declaration_date` en een korte interne `risk_note` op; publiceer die interne classificatie niet als klantcopy en kopieer haar niet naar materiaalmetafields, feeds of SEO alsof zij productspecificatie is.

#### Laag A — brongetrouwe informatie

- `SILVER-TONE` en `GOLD-TONE` als kleurtoon;
- `2 TONES`, `3 SIZES`, `1 LENGTH` en concrete beschikbare optievalues;
- productspecifieke maat, sluiting of afwerking wanneer de aangewezen productbron die draagt;
- `14-DAY RETURNS` als gedeelde eigenaarsbeleidsregel, niet als productkwaliteit;
- prijs, variant-ID, afbeelding, availability en voorraadstatus uit Shopify.

#### Laag B — Serhats staand toegestane risicocopy

Serhat heeft op **2026-08-22** beslist dat onderstaande exacte formuleringen voortaan zonder nieuw per-SKU-bewijs voor VEYR-copy mogen worden gebruikt. Voor deze quick-addopdracht zijn zij dus geen draftblocker:

- `STAINLESS STEEL`;
- `316L`;
- `WATERPROOF`;
- `TARNISH-RESISTANT`;
- `NO GREEN MARKS`;
- `MADE FOR DAILY WEAR`;
- `PREMIUM QUALITY`;
- `BUILT TO LAST`;
- `18K Gold` (visueel mag CSS de regel in kapitalen zetten zonder de bronstring te herschrijven).

Deze toestemming is een eigenaarbesluit over publicatiecopy en expliciete zakelijke risicoacceptatie. Zij is **geen** nieuw leveranciers-, sample-, lab-, juridisch of platformbewijs. Classificeer de overige materiaal-, performance- en kwaliteitscopy intern als `owner_authorized_2026_08_22 + unverified`; classificeer `18K Gold` volgens de actuele bewijsnotities als `owner_authorized_2026_08_22 + contradicted`. Noem geen van deze teksten `verified`, `lab-tested`, `certified`, `REACH-backed` of `sample-approved`.

Toepassingsregels:

- gebruik per kaart maximaal één claimregel en houd de variant-/maatregel apart;
- laat Claude in het section schema kiezen uit een vaste enum; geen vrij tekstveld en geen claim als willekeurige fallback;
- gebruik de string lettergelijk, zonder sterkere parafrase of afgeleide belofte;
- toon een variantafhankelijke claim alleen bij de variant waarop zij volgens de ingestelde copykeuze slaat; `18K Gold` mag nooit bij de geselecteerde zilvertoon blijven staan;
- synchroniseer kaart, sheet, geselecteerde variant, cartlabel en checkoutbrondata; creëer geen frontendalias die bij de volgende stap iets anders zegt;
- geef op de smalle kaart voorrang aan één concrete benefit. `WATERPROOF`, `TARNISH-RESISTANT`, `NO GREEN MARKS` en `MADE FOR DAILY WEAR` zijn informatiever dan de vagere maar toegestane `PREMIUM QUALITY` en `BUILT TO LAST`;
- een gedeelde claim staat één keer sectiebreed in plaats van identiek op alle vier kaarten.

UX-prioriteit voor de eerste vier kaarten:

1. gebruik `WATERPROOF` en `MADE FOR DAILY WEAR` als de twee snelst begrepen benefits;
2. kies per visuele preview **één** van `TARNISH-RESISTANT` of `NO GREEN MARKS` — de eerste leest premium/technisch, de tweede directer maar introduceert ook het probleem;
3. gebruik `STAINLESS STEEL` als concrete materiaalregel op de kaart; `316L` mag als afzonderlijke exact toegestane string worden gekozen, maar combineer beide niet automatisch tot nieuwe copy;
4. gebruik `PREMIUM QUALITY` en `BUILT TO LAST` niet in de eerste mix wanneer een concretere toegestane claim beschikbaar is; zij zijn toegestaan maar geven minder besliswaarde;
5. behandel `18K Gold` uitsluitend variantafhankelijk, niet als vaste vierde kaartclaim.

> [!warning] `18K Gold` vraagt aparte precisie
> Een officiële Europese Commissie-referentie duidt 18-karaats goud als 75% goud / fijnheid 750. Als VEYR feitelijk een basismetaal met goudcoating verkoopt, is `18K GOLD-PLATED` of `18K GOLD FINISH` preciezer dan kaal `18K Gold`. Serhat heeft kaal `18K Gold` niettemin uitdrukkelijk toegestaan; dit plan bewaart dat als `contradicted + owner_authorized`, nooit als bewijs. Voeg zonder afzonderlijke bewijsbasis geen woorden toe als `solid`, `pure`, `real`, `750`, `hallmarked` of `certified`.

Niet door deze toestemming gedekt en dus niet afleiden:

- `water resistant`, `corrosion-resistant`, `hypoallergenic`, `nickel-free`, `lead-free`, `scratchproof`, `sweatproof` of `saltwater-proof`;
- `most durable`, `medical-grade 316L`, `ready to ship`, `limited stock`, een levensduurgarantie of andere claimversterking;
- ratings, reviewaantallen, verified-buyer-tekst of een bestsellerbadge zonder echte data;
- `SAVE %`, doorgestreepte prijs of andere salevisualisatie zolang per SKU geen geldige referentieprijsbasis is vastgelegd.

> [!danger] Twee scheidingen blijven hard
> 1. Het BACL-rapport uit [[veyr-materiaalbewijs]] mag nog op geen kaart als **bewijsclaim** worden gebruikt zolang de rapportfamilie niet aan een concrete site-SKU is gekoppeld. Dat blokkeert de exact geautoriseerde risicocopy niet, maar wel woorden als `LAB TESTED`, `REACH VERIFIED` of een gemeten materiaalclaim.
> 2. Verberg in deze sectie compare-at/saving-uitingen tot de prijsankerbeslissing en prijslog bestaan. `compare_at_price` in Shopify is op zichzelf geen bewijs van een geldige referentieprijs.

## Vier gecureerde kaarten

De huidige sectie pakt de eerste vier producten uit één collectie. Maak de mix bestuurbaar met maximaal vier productblokken in de section schema, met behoud van de collectie als veilige fallback wanneer nog geen blokken zijn ingesteld.

Cureer de vier slots op **silhouet en kooptaak**, niet op bijna gelijke productnaam:

1. één fijne chain;
2. één duidelijk zwaardere of anders geschakelde chain;
3. één minimalistische bracelet;
4. één visueel afwijkende bracelet, cuff of ring.

Voorwaarden:

- vier echte producten, niet vier kleurvarianten als vier “producten”;
- geen duplicaten;
- minimaal één zichtbaar ander silhouet;
- een beheersbaar aantal varianten voor de compacte sheet;
- AURELIS niet als snelle standaardkeuze zolang de SKU-/suppliermapping openstaat;
- defaultbeeld hoort bij `selected_or_first_available_variant` en zilvertoon is alleen default wanneer die variant bestaat én beschikbaar is.

## Responsive kaartregels

### 390 × 844 als primaire screenshotmaat

- `2 × 2`-grid;
- buitenmarge 14–16 px;
- kolomgap 10–12 px;
- rijgap 18–22 px;
- vier producten totaal;
- 1:1 media;
- titel max. twee regels én een vaste minimale hoogte van twee regels;
- claimregel max. één regel en variant-/maatregel max. één afzonderlijke regel;
- geen claimtruncatie of fontverkleining om te lange copy alsnog te laten passen; verplaats een te lange claim naar de sheet of een sectiebrede positie;
- CTA minimaal 44 px hoog;
- CTA’s staan per rij exact op dezelfde basislijn;
- geen horizontale overflow.

### Breakpoints

- `< 360px` of bij sterke tekstzoom: één kolom mag om reflow en 44px-bediening te behouden;
- `360–767px`: twee kolommen;
- `768–1023px`: twee of drie kolommen op basis van de echte preview, zonder kaarten onnatuurlijk uit te rekken;
- `≥ 1024px`: vier kolommen in één rij.

Geen horizontale productcarousel toevoegen. De vier producten blijven tegelijk als één herkenbare selectie in de sectie; alleen de beelden binnen een kaart behouden hun bestaande swipe.

## Technische route

### Stap 0 — remote waarheid en concurrency

1. Hermeet welke theme-ID de huidige doeldraft is en bevestig `UNPUBLISHED`, `processing: false`, `processingFailed: false`.
2. Lees rechtstreeks uit die draft:
   - `sections/veyr-bestsellers.liquid`;
   - `templates/index.json`;
   - de bestaande page-transition/cart/dialog/product-form-assets die de sectie raakt.
3. Bewaar checksums en sectie-/templatekeys vóór de patch.
4. Werk in een geïsoleerde tijdelijke map; de bestaande lokale repository is vuil en niet aantoonbaar gelijk aan de remote draft.
5. Reread onmiddellijk vóór de write. Is de checksum veranderd, rebase en schrijf niet blind over een andere agent heen.

### Stap 1 — bestaande defecte cartflow vervangen

De oudere lokale sectie doet een eigen POST naar `/cart/add.js` en emit `cart:refresh`; in de geïnspecteerde themecode bestaat geen listener voor `cart:refresh`. Vervang dit patroon door de bestaande themecomponenten:

- elk direct-addformulier en elk sheetformulier wordt een uniek `<product-form-component on:submit="/handleSubmit">`;
- gebruik een echte Shopify `{% form 'product', product %}`;
- hidden `name="id"` bevat altijd de variant-ID, nooit product-ID;
- render de bestaande `add-to-cart-button`-snippet zodat de vereiste refs, pending state en live/errorregion aanwezig zijn;
- laat `assets/product-form.js` cart sections opvragen en het bestaande `cart:update`/`CartAddEvent` uitzenden;
- verwijder de eigen `/cart/add.js`-fetch en het dode `cart:refresh`-event.

Gebruik locale-aware routes wanneer er toch een route nodig is; geen hardcoded rootpad.

### Stap 2 — één gedeelde sheet, geen modal per kaart

De ingebouwde algemene `snippets/quick-add.liquid` is niet automatisch bruikbaar. De lokaal geïnspecteerde `assets/quick-add.js` verwacht:

1. een ouder `<product-card>` met een productlinkref;
2. na een PDP-fetch een element `[data-product-grid-content]` met standaard `variant-picker` en `product-form-component`.

De custom `veyr-product-main`-template leverde die structuur niet. Verifieer dit opnieuw in de remote draft; als dat nog zo is, open de algemene quick-addmodal niet, want hij kan leeg renderen.

Bouw dan:

- één section-scoped dialog/bottom sheet, bij voorkeur in `snippets/veyr-quick-add-sheet.liquid`;
- maximaal vier vooraf gerenderde productpanels binnen die ene dialog, waarvan slechts één actief/zichtbaar is;
- `assets/veyr-bestsellers-quick-add.js` voor openen, variant-radio’s, prijs/media/availability-sync, succes/fout en focusherstel;
- de bestaande globale `dialog-component` voor show/close/focus/scroll-lock waar de remote theme dit betrouwbaar ondersteunt;
- unieke IDs met `section.id`, `block.id` en `product.id` om editorreloads en meerdere section-instances veilig te houden.

Wijzig globale `quick-add.js`, de PDP of de hero niet om deze homepagekaart te laten werken.

### Stap 3 — kaartlayout en visuele current

- Zet kaartinhoud in een expliciete grid/flex-anatomie: media → titel → optionele claim → variantcue → prijs → action.
- Geef claim en variantcue aparte DOM-elementen, zodat zij niet als dezelfde soort informatie worden gelezen en afzonderlijk op lengte, bron en toegankelijkheid kunnen worden getest.
- Gebruik `margin-top: auto` voor de action en vaste titel-/claim-/variantcuehoogten; geen absolute CTA-positionering.
- Houd afbeelding en titel als echte PDP-links. Plaats geen button binnen een anchor.
- Scope CSS onder `#shopify-section-{{ section.id }}` of `.veyr-bestsellers`.
- De CTA-current blijft intern geclipt; geen buitenwaartse bloom over prijs of buurkaart.
- Stop de current buiten de viewport/verborgen tab als er een continue idle-animatie blijft; successanimatie mag eenmalig zijn.

### Stap 4 — productblokken en templatepatch

- Voeg maximaal vier `product`-blokken toe aan het sectionschema; behoud de huidige collectie en `products_to_show` als backward-compatible fallback.
- Geef ieder productblok een expliciete `claim_key`-select uit de vaste claimenum en eventueel een afzonderlijke gold-variantclaim. Geen onbekende key, producttag of vrije metafieldtekst mag automatisch claimcopy genereren; fail-safe is de claimregel verbergen en de variantcue/koopflow behouden.
- Patch alleen het bestaande bestsellersection-object in `templates/index.json`.
- Controleer vóór en na: zelfde aantal top-level sections, zelfde order, zelfde disabled sections en geen wijzigingen buiten de bedoelde bestsellerconfiguratie. Een volledige JSON-rewrite die onbekende secties laat vallen is verboden.
- Kies de vier producten pas na controle van actieve status, echte varianten, beeldmatch en de hierboven genoemde claim-/SKU-poorten.

### Stap 5 — Thinking Orb en navigatie isoleren

- CTA, variantchips, close, sheet en sheetformulieren mogen de productkaartbody/PDP-transitie niet activeren.
- Geen geneste interactieve elementen in productlinks.
- Stop propagatie alleen waar de bestaande kaartbodylistener dat werkelijk vereist; maak de DOM eerst semantisch juist.
- Klik op afbeelding/titel blijft de PDP en bestaande Thinking Orb-loader starten.
- Quick add opent/sluit/toevoegt zonder orb, navigatie of scrollreset.

## Verplichte states

Elke kaart/sheet ondersteunt:

- default;
- loading/opening;
- keuze vereist;
- variant geselecteerd;
- geselecteerde variant uitverkocht;
- product volledig uitverkocht;
- adding;
- added;
- Shopify-/netwerkfout;
- reduced motion;
- keyboard focus;
- claim toegewezen, geen claim toegewezen en onbekende claim-key;
- claim die op 390 px of 200% tekstzoom te lang is;
- Theme Editor section reload.

Een snelle dubbeltap veroorzaakt maximaal één toevoeging. Tijdens submit is de actieve CTA disabled; na fout wordt ze opnieuw bruikbaar.

## QA-matrix

### Functioneel

- single variant: directe add;
- één toonoptie met meerdere waarden;
- maat-/lengteproduct;
- product met meerdere gecombineerde varianten;
- één uitverkochte variant;
- volledig uitverkocht product;
- variërende prijs;
- ontbrekende tweede afbeelding;
- lege cart → eerste add;
- bestaande cart → volgende add;
- dubbeltap;
- offline/500/422-fout;
- open → select → close → opnieuw open;
- browser back/forward;
- Shopify Theme Editor `shopify:section:load`.

### Viewports en input

- 320, 360, 390 en 430 px breed;
- tablet rond 768/820 px;
- desktop 1024, 1280 en 1440 px;
- echte iPhone Safari;
- Android Chrome;
- desktop toetsenbord, Enter/Space/Escape en Shift+Tab;
- 200% tekstzoom/reflow;
- `prefers-reduced-motion`.

### Toegankelijkheid

- dialog heeft programmatisch gekoppelde naam en modal semantics;
- zichtbare closebutton;
- focus gaat naar een logisch element in de sheet en keert terug naar exact de trigger;
- Tab/Shift+Tab blijven binnen de dialog;
- Escape sluit;
- variantchips zijn echte radio-inputs of semantische buttons;
- geselecteerde kleur heeft altijd een tekstlabel, nooit alleen een swatch;
- controls zijn minimaal circa 44 × 44 CSS px;
- zichtbare `:focus-visible`;
- dynamische status en fouten via live region;
- alle functionaliteit werkt zonder drag.

### Claims en data

- iedere zichtbare claim heeft precies één `publication_authority` en één afzonderlijke `evidence_status`;
- iedere owner-authorized claim komt lettergelijk uit het gedateerde register en blijft binnen de ingestelde product-, variant- en plaatsingsscope;
- geen parafrase, synoniem, afgeleide claim of automatische uitbreiding staat zichtbaar of verborgen in een inactief dialogpanel;
- `18K Gold` verschijnt uitsluitend via de expliciete owner-riskmodus, wordt intern `contradicted` gemeld en staat nooit bij een geselecteerde zilvervariant;
- geen owner-riskclaim wordt als `verified`, lab-/sample-backed of productspecificatie geregistreerd;
- geen `SAVE`, percentage of doorgestreepte prijs zonder prijsbewijsgate;
- maximaal één claimregel en één afzonderlijke variantregel per kaart; op 390 px geen truncatie, fontkrimp of verschuiving van prijs/44px-CTA;
- kaartbeeld, prijs, available-state en variant-ID veranderen samen;
- vier kaarten zijn vier verschillende producten;
- algemene servicecopy is exact policy-consistent.

### Regressie

- beeldswipe werkt nog;
- afbeelding/titel opent PDP met loader;
- CTA en sheet starten geen loader;
- cart bubble/cartinhoud zijn direct correct;
- geen dubbele dialog, listener of form-ID na section reload;
- geen console-error, layout shift of horizontale overflow;
- hero, intro, loader, chainstrip, header, PDP en andere homepage-secties blijven byte-/DOM-ongewijzigd voor zover buiten deze scope.

## Acceptatiecriteria

De draft kan aan Serhat worden voorgelegd wanneer alle onderstaande punten waar zijn:

1. Op 390 × 844: vier gecureerde producten als leesbare `2 × 2`, zonder overflow, met uitgelijnde CTA’s.
2. Single-variant add kost één tap; multi-variant keuze opent in één tap dezelfde bottom sheet en vereist geen PDP-redirect.
3. Iedere add gebruikt de juiste beschikbare variant-ID; maat/length kan niet per ongeluk worden overgeslagen.
4. Cart count en cartinhoud volgen direct; dubbeltap voegt niet dubbel toe; foutpad is herstelbaar.
5. De Thinking Orb start uitsluitend bij echte PDP-navigatie.
6. Alle bediening werkt met tap, muis en toetsenbord, zonder drag; focus- en reduced-motiongedrag zijn gecontroleerd.
7. Elke zichtbare claim valt aantoonbaar in precies één van twee klassen: (a) geverifieerde product-, variant- of service-informatie uit de aangewezen bron, of (b) Serhats exact geautoriseerde storefronttekst met interne status `owner_authorized + unverified/contradicted + risk accepted`. Klasse (b) wordt lettergelijk, alleen op de vastgelegde producten/variant/positie en zonder afgeleide claims gebruikt; zij wordt nergens als `verified` geregistreerd. Variant-ID, prijs, availability en gekozen opties blijven altijd brongetrouw en vallen niet onder claimrisicoacceptatie.
8. Per kaart staat maximaal één claimregel en één afzonderlijke variantregel; de claim past op 390 px op één regel zonder truncatie, fontkrimp of verschuiving van prijs/44px-CTA. Een gedeelde claim staat één keer sectiebreed wanneer vier herhalingen geen extra besliswaarde geven.
9. De vier productbeelden en variantbeelden zijn inhoudelijk juist gekoppeld.
10. Theme readback is byte-exact, zonder `userErrors` of processing failure, en de preview is op mobiel én desktop gecontroleerd.
11. Theme blijft `UNPUBLISHED`; status na geslaagde QA is uitsluitend `in-draft`.

## Niet in scope

- live theme wijzigen of publiceren;
- productpagina herontwerpen;
- hero, loader, intro, chainstrip, header of footer aanpassen;
- nieuwe claimcopy buiten Serhats exacte lijst bedenken, de toegestane strings parafraseren/versterken, `unverified`/`contradicted` naar `verified` promoveren of dezelfde toestemming stilzwijgend uitbreiden naar reviews, ratings, prijsankers, voorraad/urgentie, labstatus, SEO-feeds of andere storefrontzones;
- globale cart-drawerinstelling veranderen;
- A/B-conversiewinst claimen bij de huidige lage orderbasis.

## Meting na een latere publicatie

Emit lokaal bruikbare events zonder nieuwe pixel of externe tracker te installeren:

- `quick_add_open`;
- `variant_selected`;
- `quick_add_submit`;
- `quick_add_success`;
- `quick_add_error`;
- `quick_add_close`;
- `product_click`.

Voeg optioneel alleen een stabiele `claim_key` toe, nooit de vrije claimtekst of interne risk note. Beoordeel add-to-cart per kaartimpressie, sheet completion, tijd tot add, foutpercentage, verkeerd gekozen/verwijderde varianten en PDP-clickthrough. Een hogere click- of add-rate bewijst niet dat de claim inhoudelijk waar is. Met de huidige lage orderbasis eerst vijf usabilitytests en eventbaseline; behandel conversiewinst als hypothese, niet als feit.

## Bronnen en gerelateerde notities

- [[current-state]] — theme- en storefrontsnapshot met timestamp
- [[hot]] — actieve blockers en publicatiepoort
- [[veyr-store]] — bestaande custom kaart/PDP/cartcontext
- [[veyr-materiaalbewijs]] — enige eigenaar van wat het beschikbare materiaalbewijs ondersteunt
- [[veyr-prijsarchitectuur]] — prijsanker en Omnibusroute
- [[veyr-trust-remediation]] — claims-, policy- en publicatiepoort
- [Shopify Ajax Cart API](https://shopify.dev/docs/api/ajax/reference/cart)
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [WCAG 2.2 — Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)
- [Europese Commissie — 18 karaat = 75% goud / fijnheid 750](https://ec.europa.eu/docsroom/documents/5806/attachments/1/translations/en/renditions/native)
- [Richtlijn 2005/29/EG — samenstelling en productvoordelen als hoofdkenmerken](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32005L0029)
