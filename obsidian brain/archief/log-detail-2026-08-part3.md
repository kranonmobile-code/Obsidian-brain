---
tags: [archief, log-detail]
project_id: serhat-second-brain
knowledge_id: log-detail-2026-08-part3
type: log-detail
status: historical
fact_carrier: false
lookup: true
updated: 2026-08-22
---

# Logdetail 2026-08 - log-detail-2026-08-part3

> [!info] Immutable detail archive. The active [[log]] keeps every original header and points here.

---
## [2026-08-22] build | NeuroViz als Shopify-app geïnstalleerd en één keer echt getest

Serhat wees op de NeuroViz-mail van 21-08 en vroeg de OAuth-stap uit te voeren op een echte, actieve, zilverkleurige productfoto.

**Installatie.** De campagnelink uit de mail leidt naar de officiële Shopify App Store (`apps.shopify.com/neuroviz-jewelry-suite`) — geen zijlading, wel een ongelijste app (0 reviews, geïntroduceerd 31-07). Gevraagde scopes zijn minimaal en passend: winkeleigenaar lezen, producten + admin lezen én bewerken. Géén orders, géén klantdata, géén betaalgegevens. Geïnstalleerd na expliciete opdracht; code `SHOPIFY100` ingewisseld → 80 + 100 = 180 credits, €0 uitgegeven.

**Testrun.** Hoofdfoto van **Cubed Serpentine Chain 1.5 MM** (`58E3E32C-…png`, actief, zilvervariant) door Retouch in modus `Rescue`. Kosten 20 credits, saldo 160. De app wierp vóór het genereren een terechte pre-flight waarschuwing op: een deel van het juweel loopt de kaderrand uit, en de retouche behoudt diezelfde crop.

**Resultaat.** Geometrie bleef op previewformaat intact — boxschakels, lobsterclasp, springring, tag, drapering. Maar het verving de ruwe zwarte leisteen door een egale lichtgrijze achtergrond met slagschaduw en haalde de warme amber lichtbaan weg. Dat is precies het recept uit [[productfotografie]] en de wereld van [[veyr-visuals]]: **de app levert een catalogusstandaardlook, niet de VEYR-look.**

> [!warning] Bewust géén PASS uitgesproken
> Het oordeel is gevormd op de previewweergave in de app, ruwweg een derde van de nativeresolutie. De eigen regel uit [[productfotografie]] is ondubbelzinnig: geen enkel oordeel over productbeeld op contactsheetformaat — juist morfende schakels en een kapot sluiting-knooppunt zijn daar onzichtbaar. Openstaand: output op volle resolutie exporteren en naast het origineel langs de negen checks leggen.

**Niets weggeschreven.** De retouche staat alleen in de app; via de Admin API geverifieerd dat Cubed Serpentine Chain onveranderd 10 media telt en `58E3E32C` nog steeds de hoofdfoto is. "Add to product" is niet aangeraakt — dat blijft een aparte beslissing van Serhat.

Terzijde hermeten op 22-08: 28 actieve producten, plan Advanced, `veyrjewelry.com` — alle drie ongewijzigd sinds 18-08.

## [2026-08-22] design | Productovergang “Voltage Bloom” (`in-draft`)

Voor de korte loader bij een klik op een product is een nieuw achtergrondbeeld ontworpen: een heldere elektrische bloei van kobalt/wit en scarlet/ruby rond één bewust stille, grafietzwarte cirkel. Die lege kern is gereserveerd voor Serhats open-source thinking-orb component; er zit dus geen gegenereerde spinner, icoon, tekst of logo in de laag zelf.

Asset voor de webimplementatie: `assets/site/veyr-voltage-bloom-loader.webp` (1122×1402, 205 KB). De bron-PNG is non-destructief ernaast bewaard. Visueel op volle resolutie gecontroleerd. Geen theme, storefront of publicatie gewijzigd; deze asset is alleen `in-draft`.

## [2026-08-22] build | Thinking Orb + Pulse Inner ENTER-beam in nieuwste draft (`in-draft`)

Serhat vroeg twee afgebakende wijzigingen op de meest recente draft en geen andere draftervaring. De actuele doelversie is via Shopify opnieuw vastgesteld als **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`, `UNPUBLISHED`). Alleen die versie kreeg de *Voltage Bloom*-productovergang: responsive Shopify Files-achtergrond, de MIT-gelicentieerde Thinking Orbs `working`/orbit-adapter als canvas in de zwarte kern, en een vertrekfade van 180 ms zodat de laag binnen de bestaande korte click-transition zichtbaar is.

Alleen de bestaande `ENTER`-CTA van de scroll-intro kreeg de MIT-gelicentieerde Border Beam **Pulse Inner / Sunset**-behandeling; tekst, linkgedrag, afmetingen en overige intro bleven intact. De exacte bron is vastgepind op Jakub Antalik’s GitHub-revisie `cdbcf43cdcc1703efd7a4c14e217e7ec5c551b7a`; de volledige MIT-kennisgeving staat in het theme-asset `veyr-jakub-antalik-mit-notice.txt` en de bronregistratie is [[jakubantalik-libraries-2026-08-22]].

Shopify-readback bevestigde de vijf bedoelde bestanden, daarna de timingfile; de draft staat nog steeds `UNPUBLISHED`, `processing: false`, `processingFailed: false`. In de echte preview: nieuwe achtergrond geladen, canvas gebonden, ENTER-pseudoanimaties actief, productklik activeert `veyr-page-leaving`, overlay `opacity: 1` na 220 ms, console zonder errors. Niet gepubliceerd en dus niet live-geverifieerd.

## [2026-08-22] fix | Witte outside-beam gecorrigeerd naar donkere Pulse Inner + TAP ME (`in-draft`)

Serhat wees erop dat de knop ondanks de naam visueel nog als *Pulse Outside* las: de basisvulling was wit, `overflow: visible`, de bloom gebruikte negatieve inset en er stond een buitenschaduw. Op zijn opdracht zijn op de opnieuw gemeten nieuwste draft **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`, `UNPUBLISHED`) exact twee bestanden aangepast: `assets/veyr-oi.css` en het ene `cta_label` in `templates/index.json`. Loader, orb, beeld, timings, target en alle overige introcode zijn niet gewijzigd.

De CTA heeft nu een donkere Sunset-ondergrond zonder witte vulling, **Pulse Inner / Sunset / 100%**, `overflow: hidden`, uitsluitend `inset: 0` op beide kleurlagen en alleen interne schaduwen. `Enter` werd `Tap me`; de bestaande uppercase-regel maakt daarvan zichtbaar `TAP ME`, met fontgewicht 700.

Shopify-readback: één `Tap me`, nul `Enter` in de intro-instelling; geen negatieve inset, outside-laag of verwerkingfout. Mobiele preview op 390×844 door alle zes scènes tot het echte kettingen-eindbeeld gelopen: de knop was zichtbaar op 127×48px, donker bordeaux met volledig ingesloten Sunset-puls, alle pseudo-insets `0px`, animaties `veyr-enter-inner-pulse` en `veyr-enter-inner-ring`, console zonder errors. De previewbar bevestigde opnieuw `Draft`. Niet gepubliceerd; status blijft `in-draft`.

## [2026-08-22] design | Lege homepage-strook herkadert als geanimeerde trust relay (`voorstel`)

Op basis van Serhats mobiele screenshot is de lege rechterruimte boven **Most worn pieces** niet als decoratiegat maar als ontbrekende informatiepoort beoordeeld. De eerste viewport levert al merkwereld, CTA's, `Shipping across Europe`, een bewegende hero-ticker en producten; een extra orb, deeltjesveld of algemene slogan zou die laag herhalen zonder kooponzekerheid weg te nemen.

Voorgesteld: een compacte **VEYR Promise / trust relay** die op mobiel één feit tegelijk en op desktop alle drie toont: `14-DAY RETURNS`, `MAX. 7-DAY DELIVERY`, `FREE SHIPPING €30+`. Een lichtpunt loopt over een kettingachtige SVG/CSS-rail en activeert elke circa drie seconden een volgend feit; elk feit wordt pas tappable wanneer de bijbehorende policy/FAQ dezelfde belofte ondersteunt. Geen sterren/reviews, materiaal- of waterclaim, `18K Gold`, betaalbadge, schaarste of brede garantie in de module zonder de vereiste bewijs- of dekkingslaag. Na verificatie is controleerbare bedrijfsidentiteit/KBO het sterkste toekomstige vervangsignaal.

Alleen concept en uitvoeringspoort vastgelegd. Geen theme, storefront of publicatie gewijzigd; status `voorstel`.

## [2026-08-22] build | Volledige hero-copy vervangen door VEYR Promise Relay (`in-draft`)

Serhat heeft het eerdere voorstel uitgebreid en voor versie 1 laten uitvoeren: niet een losse module achter de bestaande copy, maar de hele gemarkeerde hero-zone moest één compositie worden. Op de opnieuw gemeten nieuwste ongepubliceerde draft **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`) renderen `Jewelry with presence.`, `Bracelets` en `Shop all` daarom niet meer in de hero. Alleen `sections/veyr-hero.liquid` is aangepast.

De vervanging is **THE VEYR PROMISE / PRESENCE. WITHOUT THE GUESSWORK.** met drie vanaf het eerste frame zichtbare feiten: `7 DAYS MAX — DELIVERY`, `OVER €30 — FREE SHIPPING` en `14 DAYS — RETURNS`, plus één geïntegreerde `SHOP THE COLLECTION →` naar de bestaande `/collections/all`-bestemming. Eén dependency-vrije SVG/CSS-current tekent automatisch de L-vormige buitenrail, activeert de drie nodes na elkaar en eindigt na circa 4,35 s met een ingesloten CTA-puls; daarna blijft alles rustig staan. De beweging start alleen in beeld, pauzeert buiten beeld of in een verborgen tab en wordt bij reduced motion overgeslagen. Geen essentiële tekst wisselt of verdwijnt.

GitHub-analyse omvatte Jakub Antalik’s MIT-projecten Border Beam en Liquid Gooey, plus de MIT-projecten Torph en Motion. Geen nieuwe runtime is toegevoegd: Liquid Gooey/React en Motion zijn buitenproportioneel voor deze korte hero-ingreep, terwijl tekstmorphing de servicefeiten minder snel leesbaar maakt. De reeds in het project gelicentieerde Border Beam-lijntaal is dependency-vrij vertaald naar een kleine inline rail; er is geen nieuwe externe broncode gekopieerd.

De gevraagde zwem-/onderwaterassociatie en “can be worn any time, anywhere” zijn niet geplaatst: zonder leveranciers- of samplebewijs zouden beeld en copy waterbestendigheid impliceren. Ook KBO-copy is op Serhats verzoek niet gebruikt. Achtergrondfilm, poster, header, announcement bar, bestaande chain/trust strip, intro, loader, productkaarten en alle andere homepageonderdelen bleven ongemoeid.

Shopify-upsert en exacte readback slaagden zonder `userErrors`; de draft bleef de nieuwste, `UNPUBLISHED`, `processing: false`, `processingFailed: false`. Echte preview-QA: relay 700 × 170 px op de standaard desktopviewport, volledig binnen de hero en 26 px boven de bestaande strip; video speelt muted/loop, CTA `/collections/all`, autoplay aantoonbaar `running → complete`, oude hero-body/action-nodes nul en geen console-errors. Niet gepubliceerd; status `in-draft`. Een mobiele breakpointoverride van 390 × 844 werd aangevraagd, maar de in-app browser bleef feitelijk 1280 × 720 rapporteren; de mobiele layout is daarom code- en maatvoering-gecontroleerd, niet als nieuwe mobiele screenshot geclaimd.

## [2026-08-22] redesign | Promise Relay V1 vervangen door Electric Editorial L (`in-draft`)

Serhat keurde V1 onmiddellijk af op vier concrete punten: het ontwerp was te klein, stond niet in de volledige gemarkeerde zone, gebruikte de verkeerde dashboardstijl en de animatie las nauwelijks. De bronmeting bevestigde dit: bij een 390px viewport was V1 ongeveer 354 × 110px, y≈175–285 in de film; de referentie vroeg vrijwel 390 × 150px op y≈114–264. V1 is niet cosmetisch bijgewerkt maar volledig vervangen, terwijl de oude `Jewelry with presence.`-copy en twee knoppen verwijderd blijven.

De nieuwe **Electric Editorial L** gebruikt `THE VEYR PROMISE / No occasion required.` als Instrument Serif-moment links, met `7 DAYS MAX / DELIVERY`, `€30+ / FREE SHIPPING` en `14 DAYS / RETURNS` permanent langs de onderste arm. Een dunne SVG-rail volgt exact de open L-route `M0 8H365V192H1000`; een wit/electric-blue/violet/scarlet dash reist daar iedere 4,8s doorheen en laat de feiten achtereenvolgens oplichten. De compacte donkere `SHOP VEYR →` naar `/collections/all` hergebruikt de reeds gelicentieerde Jakub Antalik Pulse Inner / Sunset-techniek: uitsluitend interne radialen/rand, geen witte vulling of buitenwaartse glow, zelfstandige puls van 2,3s.

Mobiele CSS is rand-tot-rand gemaakt met `width: calc(100% + 36px)` en `margin-inline: -18px`; bij 390px resulteert dat deterministisch in 390 × 150,15px, y≈114,34–264,49 in de 292,5px-film en 28,01px lucht tot de chainstrip. CTA eindigt rond x136, railknik rond x142 en de facts beginnen rond x148, zodat de centrale persoon en luipaard vrij blijven. De zwarte gronding is geen paneel maar twee oplossende gradients links/onder. Reduced motion krijgt alle informatie statisch; IntersectionObserver en documentzichtbaarheid pauzeren de CSS-animaties echt.

Alleen `sections/veyr-hero.liquid` op **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`, `UNPUBLISHED`) is gewijzigd. `templates/index.json` en alle film-, header-, intro-, loader-, strip-, product- en vervolgsectiecode bleven exact gelijk. Eindreadback: checksum `3517fecca8216afd7ffb577d303fca49`, geen `userErrors`, `processing: false`, `processingFailed: false`. De echte desktoppreview mat 700 × 176px en bevestigde één signature-node, nul oude Promise-nodes, current 4,8s `running`, Pulse Inner 2,3s `running` en CTA `/collections/all`. De browser bleef ondanks mobiele viewportaanvraag 1280 × 720; mobiel is daarom expliciet maatvoering-/codegeverifieerd en niet als screenshotbewijs geclaimd. Niet gepubliceerd; status `in-draft`.

## [2026-08-22] fix | Thinking Orb-freeze en navigatierace gehard (`in-draft`)

Serhat meldde dat de productloader glitchte en vaak bevroor. De actuele bron van doeldraft **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`, `UNPUBLISHED`) bevatte twee harde oorzaken. `veyr-page-ready` stopte de orb na circa twee frames, terwijl de overlay nog 210 ms op volle opacity bleef en 420 ms uitfade. Tegelijk maakte Shopify een native View Transition-snapshot van dezelfde live Canvas. Een derde versterker was de renderer: 516 dots plus evenveel projectie-arrays, sortering en duizenden trigonometrische calls per frame; één draw-exception kon `running: true` achterlaten zonder volgende rAF.

De custom loader bezit nu de volledige cross-document-overgang en schakelt de native snapshottransition uit. Productkaartbody en echte productanchor volgen één pad; onderliggende dubbele clicks worden tijdens vertrek afgevangen. De orb draait tot de overlay werkelijk onzichtbaar is, gebruikt vooraf berekende orbitgeometrie en een objectpool, en herstelt van resize, BFCache, tabzichtbaarheid, draw-error en Canvas-contextverlies. Mobiel: 12 orbits, 360 dots, maximaal 30 fps, DPR-cap 1,5; desktop maximaal 45 fps. Alleen `assets/veyr-page-transition.css`, `assets/veyr-page-transition.js` en `assets/veyr-thinking-orb.js` zijn gewijzigd; hero en alle overige onderdelen bleven ongemoeid.

Shopify-readback was byte-exact zonder `userErrors`: checksums `edf0cdff883fe25b09deccaf0674bda4`, `afccfb413b063a72720047eb78c4eac2` en `5af2678652aa24b37ab8ab6e089a1d3a`. Preview-QA omvatte productkaartbody, anchor, product→product en twee back/forward-cycli; steeds één loader/canvas en nul console-warnings/errors. Twee frames op dezelfde zichtbare `opacity: 1`, 70 ms uit elkaar, tonen verschillende orbposities. Fysieke iPhone-Safari-QA blijft vóór publicatie nodig. Niets gepubliceerd; status blijft `in-draft`.

## [2026-08-22] build | Electric Editorial L vervangen door Market Takeover-pop-upbar (`in-draft`)

Serhat vroeg uitsluitend de hero-overlay te corrigeren: CTA tot vlak boven de hero-onderrand, nieuwe overname-/kwaliteitscopy erboven, service-informatie op de rechterhelft, de witte L-/traprail volledig weg en de drie vaste feiten als automatisch spelende pop-upcarrousel. Alleen `sections/veyr-hero.liquid` van **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`, `UNPUBLISHED`) is daarom gewijzigd; `templates/index.json`, film, header, live bar, chainstrip, intro, loader, producten en vervolgsecties bleven ongemoeid.

De nieuwe copy is `VEYR / THE NEXT ERA`, `WE'RE TAKING OVER.` en `THE STRONGEST PRESENCE IN THE GAME.` boven de bestaande donkere `SHOP VEYR →` Pulse Inner-CTA. De letterlijke regel `Most durable quality in the game` is niet gebruikt: dat zou zonder materiaal-/duurtestbewijs een feitelijke superioriteitsclaim zijn. Rechts wisselt één smalle donkere bar iedere 3 s tussen `7 DAYS MAX / DELIVERY`, `€30+ / FREE SHIPPING` en `14 DAYS / RETURNS`; transform en opacity zijn de enige bewegende layouteigenschappen.

Shopify-readback was byte-exact: hero-checksum `970b11e7291c02225d8bed9341657e25`; `templates/index.json` bleef `f384ef10688b070aac4bb55b5420019e`; geen `userErrors`, `processing: false`, `processingFailed: false`. Echte preview-QA op desktop én 390 × 844 mobiel: filmrand/stripstart y=402,5, CTA/carrousel onderrand y=394,5 (**8 px ruimte**), CTA x28–164, carrousel x172–372, geen overlap, alle drie fasen actief, oude rail/current/facts-nodes nul, CTA `/collections/all` en nul console-warnings/errors. Niet gepubliceerd; status blijft `in-draft`.

## [2026-08-22] plan | Vier homepagekaarten naar claimveilige quick add (`voorstel`)

Serhat markeerde op zijn mobiele screenshot de lege kaartzones in de sectie `Most worn pieces` en vroeg om vier gevarieerde kaarten, meer concrete productinformatie en een veel kortere route naar de cart. De gekozen planrichting is geen verplichte slide-to-add: de productbeelden gebruiken al horizontale swipe, waardoor een tweede dragbediening onduidelijk en ontoegankelijk zou zijn. Het visuele slidegevoel blijft mogelijk als intern bewegende Volt-current op een gewone tapbutton.

De uitvoeringsbriefing in [[veyr-most-worn-quick-add-plan]] specificeert mobiel `2 × 2` en desktop vier kolommen, vaste titel-/variant-/prijs-/CTA-rijen, directe add bij één variant en één gedeelde bottom sheet bij meerdere varianten. De lokaal geïnspecteerde oude sectie emit `cart:refresh` zonder listener; de briefing laat Claude daarom de bestaande `product-form-component`/`cart:update`-flow hergebruiken en alle quick-addinteractie isoleren van de Thinking Orb-PDP-loader. De lokale thememap is vuil en niet gelijk aan doeldraft `202626138446`, dus remote reread/checksum is stap nul.

De planpoort blokkeert `18K Gold`, onbewezen steel/316L/water-/duurzaamheidsclaims, `Most worn` als populariteitsbewijs en `SAVE`/doorgestreepte prijzen zonder prijsbasis. Lege ruimte wordt primair gevuld met echte Shopify-optie-informatie, niet met nieuwe kwaliteitsbeloften. Geen theme-, product-, cart- of storefrontwijziging uitgevoerd; status `voorstel`.

## [2026-08-22] decision | Exacte materiaal-/kwaliteitscopy staand toegestaan als risico

Serhat heeft de claimpoort uit het quick-addvoorstel gericht `vervangen`: de exacte strings `STAINLESS STEEL`, `316L`, `WATERPROOF`, `TARNISH-RESISTANT`, `NO GREEN MARKS`, `MADE FOR DAILY WEAR`, `PREMIUM QUALITY`, `BUILT TO LAST` en `18K Gold` mogen voortaan zonder nieuw per-SKU-bewijs als VEYR-copy worden gebruikt. Dit is duurzaam vastgelegd als eigenaarbesluit over publicatiecopy en expliciete zakelijke risicoacceptatie, niet als materiaalbewijs. `publication_authority` en `evidence_status` blijven daarom twee onafhankelijke assen; de objectieve claims blijven volgens de bestaande bewijsstand `unverified` en `18K Gold` blijft `contradicted`.

[[veyr-most-worn-quick-add-plan]] reserveert nu per kaart één korte claimregel naast een afzonderlijke echte Shopify-variantregel, beheert de claims via een exacte enum en verbiedt parafrases, claimversterking en promotie naar `verified`. De technische quick-addroute, toegankelijke bottom sheet, vierkaartenlayout, cart-integratie, Thinking Orb-isolatie en afzonderlijke publicatiepoort zijn ongewijzigd. [[veyr-brand]], [[veyr-materiaalbewijs]], [[veyr-trust-remediation]], [[hot]], [[open-questions]], [[decisions]] en [[sources]] zijn in dezelfde tweelaagse terminologie gebracht. Geen theme-, product-, cart-, checkout- of live storefrontwijziging uitgevoerd; het quick-addplan blijft `voorstel`.

De consistentieronde bracht ook [[current-state]], [[index]], [[veyr-store]], [[ecom-playbook]], [[veyr-prijsarchitectuur]], [[veyr-risicoladder]], [[veyr-vertrouwensladder]] en [[veyr-design-system]] naar dezelfde scheiding tussen copybevoegdheid en bewijsstatus. De verlopen reviewdatum van [[open-questions]] is na inhoudelijke review verschoven en de T1-feitendrift voor retourbeleid is mechanisch verwijderd; `brain-check` meldt nu nul kopieën voor alle T1-feiten. Alleen de bestaande T5-logomvang en T6-lengtewaarschuwingen blijven over.
