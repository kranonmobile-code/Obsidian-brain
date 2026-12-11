# AURELIS DREMPEL — interactieve 3D-sectie

Status: **`in-draft`** (v17, 2026-12-11 ~21:53Z; v16 op 08-12; v13 2026-12-06 ~15:00Z; v3–v10 op 05-12) op het ongepubliceerde thema `211644678478` "VEYR AURELIS 3D draft 03-12" (kopie van MAIN `204946178382`, gemaakt 2026-12-03). Niet gepubliceerd, niet live-geverifieerd. Ravine staat in die draft nog in `templates/index.json`, maar op `disabled: true`, zodat terugschakelen één vinkje is.

Eén AURELIS-lus zweeft boven haar echte spiegelbeeld in donker Tiffany-blauw water, voor een karmijnrode zonsondergang met de zon midden in de lus, tussen donkere kristalrotspartijen die in de kleur van de gekozen colorway gloeien. Kies je een kleur of maat, dan draait de lus eerst terug naar rust en duikt dan: de sluiting gaat als laatste onder, onder water wisselt de colorway, en de sluiting komt als eerste terug. De lus draait volledig rond op twee assen en kan dichterbij en verder weg. Ontwerp en motivering van v1: [ONTWERPBRIEF.md](ONTWERPBRIEF.md) (status `voorstel`; afwijkingen hieronder).

![v12 in de draft, mobiel 375 px, Gold / Emerald Green](beelden/v12-draft-mobiel-goud-groen.jpg)

## v17 (11-12) — luxe gepolijst goud en zilver: look-dev in Cycles, vertaald naar three.js

Serhats vraag (11-12, look-dev-prompt): het goud en het zilver/witgoud van de armband veel realistischer en luxer gepolijst. Gevraagd waren Principled BSDF met Metallic 1, ruwheid uit Noise → Map Range (~0,03–0,14), een subtiele bump (0,01–0,04), een randcontrole en licht zonder vlakke oranje of blauwe gloed en zonder donkere gaten. Eerst goud, dan zilver, met de webweergave als doel. De kleurnamen gaan over de render. Het product blijft 316L staal in gold-tone en silver-tone; dit is geen materiaalclaim.

**Diagnose vooraf** (dev.html, 375 px):
- het goud stond olijf/kaki: de studio had een koele cyaan vloer, en goud × cyaan = olijf;
- het zilver stond grijsblauw met donkere vlakken;
- beide waren vlak, want de ruwheid was overal 0,05, zodat elk vlak een egale spiegel was.

| Wat | Uitvoering |
|---|---|
| Look-dev (`blender/metaal_lookdev.py`) | Principled BSDF, Metallic 1. F0: goud (1, 0,75, 0,32), zilver (0,925, 0,932, 0,945). Randtint (F82) via Specular Tint. Ruwheid: Noise op schaal 2200 (vlekken van ~0,45 mm) → Map Range naar 0,03–0,085 (goud) en 0,03–0,075 (zilver), per schakel verschoven via Object Info Random. Bump: fijne ruis op schaal 9000, sterkte 0,02, afstand 0,00002 m. Luxe studio: een bijna zwarte wereld met losse softboxen (boven, strips links en rechts, randlichten, voor, een vloerkaart voor-onder en een kleine warme zon). Cycles op de GPU met 128 samples, 15–25 s per beeld. `blender/lookdev_blad.py` maakt de vergelijkingsbladen. |
| Iteraties | Proef 1: het goud was te roze (rode zon + oranje F0), dus F0 en zon zijn gedempt. Proef 3–4: de binnenwanden achteraan waren donker, dus de vloerkaart staat nu voor-onder. Ruwheid op schaal 1400 tot 0,12 las als vingerafdrukken, nu 2200 tot 0,085. Bump-afstand 0,00006 kreukte de spiegeling als folie, nu 0,00002. |
| Web (`web/src/metaal.js`, nieuw) | Dezelfde F0-kleuren. Elk metaal krijgt een eigen studio: een donkere ruimte met heldere softboxen, en voor goud een amberkleurige ruimte met witte kaarten. Daardoor is elk vlak licht (geelwit) of diep (amber) in plaats van middelgrijs = olijf. Een vloerkaart staat onder ~58° naar voren-omlaag, want daarheen spiegelen de binnenwanden achteraan; zonder die kaart werden ze zwarte gaten. De shader berekent ruwheidsruis en microbump in objectruimte, per schakel verschoven, en valt terug naar het gemiddelde zodra een ruiscel kleiner is dan een pixel (geen geflikker op een telefoon). Sluiting en klepje draaien op 45–50 % omgevingssterkte, omdat dat ene vlakke vlak anders wit uitbrandde. Stenen, water en lucht houden de bestaande studio. `studio.js` kreeg een `tint`-parameter. |
| Randen | De geometrie is ongewijzigd (GLB v5). Kantenrapport: zetting 306 van 6.218 randen scherper dan 31° (4,9 %), sluiting 168 van 936, klepje 0 van 660. Bewust niet aangepast: een nieuwe afronding betekent een nieuwe GLB en raakt de productgetrouwheid. De zettingwanden hebben al een kussennormaal. |
| Kosten | Bundel v15 is 651.959 B (+4,7 kB t.o.v. v14). Op desktop kost een beeld ~1,4 ms (dev.html). |
| Posters | 40 × v16 (q 0,8: mobiel 176–184 kB, desktop 242–250 kB), opnieuw pixelgelijk aan het eerste 3D-beeld. |

**Uitrol 11-12** op draft `211644678478` (MAIN onaangeraakt, `updatedAt` 2026-09-30T08:13:55Z):
- Files: bundel v15 (READY, 651.959 B, md5 `1ee4a721…`) en 40 posters `…-v16.webp` (READY).
- `templates/index.json`: van `4912f7cc…` naar `91877f41…` (26.493 B, = `theme/index-3d-11-12-v17.json`). Alleen `bundle_filename` en de 40 posternamen zijn vervangen (41 regels). De rest is de draftversie van 10-12 23:44Z, inclusief de categorie-rail.
- Draft-preview 375 px (ingebouwde browser): thema `211644678478` geserveerd, bundel v15 en poster v16 geladen, White / Silver en Champagne Gold gerenderd, geen consolefouten.
- Niet getest: een echte iPhone en desktop in de draft zelf.

**Terug naar v16:** zet in `templates/index.json` bundel v14 en de v15-posters terug; die staan nog in Files.

Vóór en na op dev.html, 375 px: links het oude, rechts het nieuwe metaal, goud boven en zilver onder.

![v17 voor/na](beelden/v17-web-voor-na.jpg)
![v17 voor/na detail](beelden/v17-web-voor-na-detail.jpg)
![v17 draft goud](beelden/v17-draft-mobiel-goud.jpg)
![v17 draft zilver](beelden/v17-draft-mobiel-zilver.jpg)
![v17 alle kleuren](beelden/v17-alle-kleuren.jpg)
![v17 Cycles look-dev: oud links, nieuw rechts](beelden/v17-lookdev-cycles.jpg)
![v17 posters](beelden/v17-posters-blad.jpg)

## v16 (08-12) — helder zandwater vóór de lus, rif aan de rotsvoet, felle breuklijnen, DEAL-kaartje

Serhats vraag (08-12, vier beelden): kleurring gecentreerd; de verkoopklok tussen 19 CM en 360°; sale bij elke kleur; geen "Tennisarmband" op het kaartje, korting groter en mooier, kaartje vullen en meer laten wiebelen; de globe-tekst stond stil op de iPhone en moet rechts-naar-links lopen; het rood van de zon alleen tot net onder de armband, daarvoor lichtblauw rimpelend schuimend zandwater (zijn referentie: helder water over zand met caustics); de rotsvoet in het water duidelijker (koraal?), lichter, meer structuur; en meer felle gebroken lichtlijntjes in de kristallen.

| Wat | Uitvoering |
|---|---|
| Water (`water.js`) | Vóór de lus (tot `uClear` 0,01–0,20 m erachter) ondiep helder water: zand met ribbels, turkoois naar achteren, een fijn net van caustics, schuimslierten; de spiegeling daar zwakker en koeler (felle delen zoals de armband houden hun kleur); het zonnepad stopt er. Achter de lus blijft de rode zonsondergang. |
| Rotsvoet | In het water een rif van knobbelig licht koraal (perzik tot roze) onder witter schuim; op de rots zelf een lichte koraalkorst aan de natte voet en minder rode waas, zodat de overgang leesbaar is. |
| Kristallen (`rocks.js`) | Hoogdoorlaat van gloed- en basispas: waar een breukvlak of facetrand feller is dan zijn omgeving een witte lichtlijn die traag fonkelt. |
| Globe-strip | Expliciete keyframes 0/−90/−180/−270/−360°: iOS Safari interpoleerde met alleen een `to`-frame de matrix, en een volle draai is de eenheidsmatrix, dus de band stond stil. Richting: rechts naar links over de voorkant. |
| Kaartje en klok (CSS, Liquid, boot) | Geen soortregel meer; DEAL-label, doorstreepte prijs groter met een rode schuine streep, nu-prijs 37 px (desktop 62); wiegt sterker en schudt om de ±5 s. De klok staat op de maatrij tussen 19 CM en 360° en bij elke kleur zolang de verkoop loopt. De kleurring staat via `inset: 0; margin: auto` exact rond de steen. |
| Posters | 40 × v15 (q 0,8: mobiel 175–182 kB, desktop 240–248 kB), bundel v14 (647.220 B). |

**Niet gedaan, bewust:** de doorgestreepte €89,99 bij elke kleur. Die komt uit de vergelijkprijs in Shopify en bestaat alleen op de twaalf oudste varianten. Hem op de acht andere zetten is een productwijziging die meteen op de gepubliceerde winkel staat, en een referentieprijs die die varianten nooit hadden (art. VI.18 WER: de laagste prijs van de voorbije 30 dagen). Klok en DEAL-label staan wel bij elke kleur.

Uitrol 08-12 op draft `211644678478` (MAIN onaangeraakt, `updatedAt` 2026-09-30T08:13:55Z): sectie `a9617f20…`, CSS `fc65ee93…`, boot `26a10d64…`, strip `649f778e…`, template `feebb6a2…` (= `theme/index-3d-08-12-v16.json`, Serhats versie van 06-12 22:47Z zonder Material en Manifesto, met `sale_on` aan, alleen bundel en posters vervangen). Draft-preview 393 en 1280 px zonder consolefouten. Niet getest op een echte iPhone.

![v16 mobiel 393 px](beelden/v16-draft-mobiel-393.jpg)
![v16 desktop](beelden/v16-draft-desktop.jpg)
![v16 poster](beelden/v16-poster-mobiel.jpg)

## v14 (06-12) — rotsen verder naar binnen en scherper, veel meer sterren en vallende sterren

Serhats vervolg: rotsen verder naar binnen en realistischer/scherper; ketting "uit het frame"; USP's even breed; meer vallende sterren en sterren achter de AURELIS-sectie. Uitvoering: atlas v6 (render 1400 px / 160 samples, 2025 × 2460, 484 kB; 13 rotsstekels en 3 satellieten per kristal), mobiel ndc ±0,7; sterren in drie lagen (stof, dicht, grote met kruisglinstering) en drie overlappende vallende-sterstromen (`sky.js`); strip: ketting terug op `top: 0` (de verschuiving van v13 zette hem op desktop los van de band, want daar loopt de film door tot onder de strip), de naad op telefoon weggewerkt met een hogere, steilere donkere overgang, items vaste breedte (260 px desktop, 164 px mobiel) met wrapbare titel. Posters v14 q 0,88 (mobiel 164–180 kB, desktop 219–241 kB: zwaarder dan v13, LCP op traag mobiel nameten). Template `index-3d-06-12-v14.json` (27.268 B), bundel v13 (643.606 B), strip 24.567 B md5 `8ed21f4b…`. Draft-preview 375 px: bundel v13, atlas v6, posters v14 geladen. Niet getest: echte iPhone, desktop in de draft zelf.

![v14 mobiel](beelden/v14-draft-mobiel.jpg)
![v14 poster](beelden/v14-poster-mobiel.jpg)

## v13 (06-12) — ruwere rotsen met zachte uitsnede, zon op de horizon, ketting over de naad, nieuwe globe

Serhats vragen (06-12, drie beelden): de ketting boven de USP-strip over de naad met de hero leggen; een nieuwe globe met "VEYR JEWELRY" die rondom draait zonder rode lijn door de tekst; USP-teksten groter en dichter op elkaar; de rotsvervaging "te hard te zien" en de rotsen "te glad en recht"; en de zon "net 2 px boven de waterhorizon" omdat de lijn onder de zon te hard bleef.

| Wat | Uitvoering |
|---|---|
| Rotsen (`blender/rocks_render.py` v5) | Kristalscherven met vijf ringen (knikken, zwellen, versmallen) in plaats van een rechte prisma; per kristal twee satellieten aan de voet in sterke hoeken; negen rotsstekels per partij; 34–46 snijvlakken per blok en grovere verwering. Atlas v5 (1795 × 2020, `model/veyr-aurelis-rotsen-*-v5.webp`, 374 kB, was 339 kB). |
| Vervaging (`rocks.js`) | De zachte uitsnede is 15 % van de partij breed (was 3 %) en loopt in twee zachte stappen. Mobiel staan de partijen nu verder naar binnen (ndc ±0,8, was ±0,85/0,84) met bredere uitsneden, zodat meer structuur zichtbaar is. |
| Zon (`sky.js`, `water.js`) | De harde lijn onder de zon was geen zonrand maar de overgang tussen lucht op de horizon en de mist op de allerverste waterrand (221/92 tegen 197/71). Die mist is daar gedimd (`mistC`), de wolkenbank rolt zachter in vanaf de horizon, en de zon staat 2 css-px boven de waterrand (`SKY_SUN_EL` 0,0068, gemeten bij dpr 2). |
| Posters | 40 nieuwe `…-v13.webp` (mobiel 104–119 kB, desktop 131–147 kB), bundel v12 (642.647 B, md5 `98e7788d…`). |

Draft-preview 06-12, mobiel 375 px: bundel v12, rotsatlas v5 en posters v13 geladen, zachte kristalranden, geen consolefouten. Niet getest: een echte iPhone, desktop in de draft zelf (wel de desktopposter). **Let op:** Serhat heeft op 06-12 09:08Z in de themabewerker `sale_on` aangezet (`sale_ends` 2027-06-21): de draft toont nu "SALE ENDS 21 JUN" met €89,99 doorgestreept. Mijn uitrol heeft die instelling bewaard; of die actie mag, hangt aan [[veyr-prijsarchitectuur]].

![v13 in de draft, mobiel](beelden/v13-draft-mobiel.jpg)
![v13 poster desktop](beelden/v13-poster-desktop.jpg)
![v13 poster mobiel](beelden/v13-poster-mobiel.jpg)

Uitrol: `templates/index.json` (thema `211644678478`, 27.268 B, md5 `d81a46f3…`, = `theme/index-3d-06-12-v13.json`, v12 plus Serhats sale-instelling), `snippets/veyr-trust-strip.liquid` zie [[veyr-globe-marquee]]. Files: bundel v12, rotsatlas v5, 40 posters v13, `veyr-globe-ribbon-v2.webp` (alle READY). Terug naar v12: de v12-bestanden staan nog in Files; zet in de template de v12-namen terug.

## v12 (06-12) — rotsen die echt rots zijn, kristal dat er doorheen breekt

Serhats vraag (06-12) over de v11-rotsen: "de kristallen rotsen zijn te rechtvormig en niet abstract, rotsig genoeg, ziet geen textuur en vorm erin, alsook materiaal niet echt zichtbaar, maak ze cooler". Klopt: v3 waren nette zeshoekige zuilen met een piramidepunt, bijna zwart, zonder oppervlak. Alleen de rotsen veranderden; lus, water, lucht, UI en product niet.

| Wat | Uitvoering |
|---|---|
| Vorm (Blender, `blender/rocks_render.py` v4) | Gesteente: hoekige blokken en een rotsnaald, elk vele keren schuin afgesneden, met grove deuken (geen vlak is nog perfect vlak). Kristal: scherven met 4 tot 7 ongelijke zijden, versmallend en licht geknikt, met een scheve punt, een beitelkop of een breukvlak, en afgesprongen hoeken. Een korst kleine kristalletjes (druzy) op de rotstoppen. |
| Textuur en materiaal | Rots: gelaagdheid, barsten op twee schalen, korrel, verweerde vlekken en glinsterende mica-spikkels. Kristal: binnensluiers, breukvlakken, groeizones, heldere ribben en fellere toppen. |
| Shader (`web/src/rocks.js`) | De gloedpas is nu ook het kristalmasker: de rots blijft neutrale steen uit de basispas, het kristal krijgt een diep lijf in de colorwaytint, glans op de facetten en binnengloed. Zo is het verschil tussen steen en kristal zichtbaar, in elke kleur. |
| Atlas | v4: 1702 × 2020, `model/rotsen-atlas.json`, `veyr-aurelis-rotsen-{basis,gloed,zon}-v4.webp` (samen 339 kB tegen 285 kB voor v3). Render 1100 px, 96 samples; pakken met rijen 900/720/400. |
| Plaatsing (`web/src/scene.js`) | Nieuwe uitsneden per kader, zodat de eerste kristalscherf rechts op mobiel niet achter de lus valt. |
| Bundel | `veyr-aurelis-3d-bundle-v11.js` (641.912 B, md5 `ac270c23…`). |
| Posters | 40 nieuwe `…-v12.webp` (mobiel 103–117 kB, desktop 132–149 kB, ongeveer 20 % groter dan v11 door het rijkere rotsoppervlak). |

Draft-preview 06-12, mobiel 375 px en desktop 1280 px: thema `211644678478` geserveerd, tier A, live, nieuwe rotsatlas en posters geladen, Gold / Emerald Green kiezen kleurt lus en kristallen mee. Geen consolefouten. Op mobiel staan de partijen nog steeds grotendeels buiten de randen; op desktop staan ze volledig in beeld. Niet getest: een echte iPhone.

![v12 in de draft, desktop 1280 px](beelden/v12-draft-desktop.jpg)
![v12 lokaal, mobiel: White / Silver links, Gold / Emerald Green rechts](beelden/v12-kristallen-helder-groen.jpg)
![v12 rotspartij links, Cycles-render met blauwe proeftint](beelden/v12-rots-links-render.jpg)
![v12 posters, 19 cm: mobiel boven, desktop onder](beelden/v12-posters-blad.jpg)

## Uitrol v12 (06-12), nagemeten via de Admin API

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `templates/index.json` | thema `211644678478` | 23.220 | `387d19b0…` (= `theme/index-3d-06-12-v12.json`; bundel v11, rotsen v4, alle posters v12) |
| `sections/veyr-aurelis-3d.liquid`, `assets/veyr-aurelis-3d.css`, `assets/veyr-aurelis-3d-boot.js` | thema | — | ongewijzigd sinds v11 (`bfca1d11…`, `b66240e3…`, `d6324b23…`) |
| `veyr-aurelis-3d-bundle-v11.js` | Files (READY) | 641.912 | `ac270c23…` |
| `veyr-aurelis-rotsen-{basis,gloed,zon}-v4.webp` | Files (READY) | 182.916 / 123.532 / 32.408 | `d5cc5e77…` / `62210531…` / `4f3ecec9…` |
| 40 posters `…-v12.webp` | Files (READY) | 103–149 kB elk | — |

Het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30T08:13:55Z, hermeten 06-12 na de uitrol). Terug naar v11: `theme/index-3d-05-12-v11.json` (md5 `3f7688f8…`) terugzetten als `templates/index.json`; bundel v10, rotsatlas v3 en de v11-posters staan nog in Files. Voor de bron: `blender/rocks_render.py`, `web/src/rocks.js` en `web/src/scene.js` uit commit `7b5db2d`.

## v11 (05/06-12) — goud met zwart, rood en groen; kleurbalk als juwelen; kristalrotsen; zon op de waterlijn

Serhats vraag (05-12, met acht beelden): groen, rood en zwart bestaan ook in goud, in beide maten; voeg die toe als kleuroptie zonder nieuwe productfoto's; maak de kleurkeuze zoals zijn beeld 4 (een bordeauxbalk met gefacetteerde stenen in metalen zettingen, de gekozen steen met een rode ring); maak de rotsen zoals zijn kristal-itemsheet (beeld 5: ze waren "iets te blurry en onduidelijk"); behoud de kleurweerkaatsing per colorway; en de harde horizonlijn op zijn iPhone (beeld 8) weg door de zon te laten zakken tot net boven het water.

| Wat | Uitvoering |
|---|---|
| Product | Drie nieuwe waarden op optie 1 (`Gold-tone / Black`, `Gold-tone / Red`, `Gold-tone / Green`), elk in 17 en 19 CM: 20 varianten (hermeten 06-12, product `updatedAt` 2026-12-05T20:37:22Z). Geen nieuwe foto's. Prijs €39,99 zoals de rest, geen vergelijkprijs (hermeten 06-12). Bij het aanmaken kopieerde Shopify de vergelijkprijs van de bestaande varianten mee; dat stond ±20 s en is meteen weggehaald. |
| Scene | Colorways 8–10: goudmetaal `#DDBC83` met steen `#1C1C1B`, `#62090D`, `#085732`; rotstint per colorway (`ROCK_TINT` 8–10). |
| Kleurbalk | Elke knop is nu een gefacetteerde steen (conic- en radiale gradient op `--stone`) in een metalen zetting (`--metal`); de gekozen krijgt een rode gloeiring. Goud eerst, dan zilver, met een dunne scheiding (`data-metal`, `.veyr-a3d__swatch-break`). Mobiel één rij van tien, desktop twee rijen (goud / zilver). Schema: `max_blocks` 12, `start_index` tot 12. Zonder `color-mix` een vlakke terugval. |
| Rotsen | Nieuwe kristalpartijen in Blender (`blender/rocks_render.py`), atlas v3 (1702 × 2020, `model/rotsen-atlas.json`, `veyr-aurelis-rotsen-*-v3.webp`). Shader: diepe bordeauxkern, binnengloed in de colorwaytint, heldere facetranden; zachte uitsnede (`knip`, 3 % overgang) in natuurlijke spleten van het silhouet in plaats van een harde verticale snede. |
| Zon | De horizonband had onderaan een harde kleurgrens. De zon staat nu net boven de waterlijn (`SKY_SUN_EL` 0,0064) en de schijf wordt niet meer in de mist onder de horizon getekend (`gSkyDisc`), zodat het onderste deel van die overgang verdwijnt. |
| Posters | 40 nieuwe (10 colorways × 2 maten × mobiel/desktop), `veyr-aurelis-drempel-{1..10}-{17,19}-{m,d}-v11.webp`. |

Draft-preview 06-12, mobiel 375 px en desktop 1280 px: tier A, live, tien knoppen in de juiste volgorde, start op White / Silver, Gold / Ruby Red kiezen zet de lus in goud met rode stenen, kleurt de kristallen mee en kiest variant `61957612011854` (Gold-tone / Red, 17 CM). Geen consolefouten. Op mobiel staan de kristallen als grote partijen aan de randen (de v5-richting "te leeg, ietsjes te ver"), dus deels buiten beeld. Niet getest: een echte iPhone.

![v11 in de draft, desktop](beelden/v11-draft-desktop.jpg)
![v11 posters, 19 cm: mobiel boven, desktop onder](beelden/v11-posters-blad.jpg)

## Uitrol v11 (06-12), nagemeten via de Admin API

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 36.341 | `bfca1d11…` (byte-exact) |
| `assets/veyr-aurelis-3d.css` | thema | 44.116 | `b66240e3…` (byte-exact) |
| `templates/index.json` | thema | 23.208 | `3f7688f8…` (tien blokken, `start_index` 9, bundel v10, rotsen v3, alle posters v11) |
| `assets/veyr-aurelis-3d-boot.js` | thema | 35.160 | `d6324b23…` (ongewijzigd) |
| `veyr-aurelis-3d-bundle-v10.js` | Files (READY) | 641.716 | `f0b18024…` |
| `veyr-aurelis-rotsen-{basis,gloed,zon}-v3.webp` | Files (READY) | 120.748 / 103.848 / 60.866 | — |
| 40 posters `…-v11.webp` | Files (READY) | 87–121 kB elk | — |

In dezelfde uitrol: de USP-strip in de hero (`snippets/veyr-trust-strip.liquid`), zie [[veyr-globe-marquee]]. Het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30T08:13:55Z, hermeten 06-12). Terug naar v10: `theme/` uit commit `ce19ab1` (met `index-3d-05-12-v10.json`, md5 `3b7a0ef5…`). De drie gouden varianten blijven dan in het product bestaan; de v10-sectie toont alleen de zeven blokken uit haar template.

## v10 (05-12) — altijd live, ook in energiebesparing; handgebaar om de 5 s; lichter

Serhats melding (iPhone, energiebesparing aan): de sectie bevroor en toonde een knop "View in 3D", het handgebaar was nooit te zien, de Nederlandse knop werd "WINKELWAGEN TOEVOEG", en alles haperde. Vraag: altijd actief, geen activatieknop, direct interactief 3D, het gebaar om de 5 s, en daarna alles zo goed mogelijk comprimeren zonder kwaliteitsverlies.

| Wat | Oorzaak en uitvoering |
|---|---|
| Bevroren + "View in 3D" | iOS in energiebesparing begrenst `requestAnimationFrame` op 30 Hz (33,3 ms per beeld). De boot mat na de entree de mediaan beeldtijd: boven 20 ms ging tier A naar B, boven 33 ms viel hij terug op de poster met "View in 3D". 33,3 > 33: elke iPhone in energiebesparing viel dus terug. Nu is er geen meting vooraf en geen posterterugval meer. Een regelaar (`scene.js` `govern`) telt na elk beeld de te late beelden (> 48,7 ms, een gemiste vsync bij 30 fps); zijn 10 van 40 te laat, dan gaat de **scherpte** één trede omlaag (7 treden, `QUALITY`: DPR 2 → 0,75, spiegelresolutie, MSAA, steenkaatsingen). Na ±16 s rust één keer per trede terug omhoog. Het water houdt 30 fps. Alleen zonder WebGL2 of half-float blijft de poster (tier P). Start: desktop trede 0, touch trede 1, zwak toestel/databesparing trede 2. |
| Haperen | Het water viel bij `dtEma > 30 ms` terug op 15 fps, en de rimpels liepen per beeld (dus sneller of trager met de framerate). Nu: altijd 30 fps, rimpels op vaste 120 stappen per seconde (framerate-onafhankelijk), en een framebegrenzer met 20 % marge tegen vsync-jitter. Daarnaast: opbouw in stukken (`pauze()` tussen zware stappen); de rotsatlas eerst buiten de hoofdthread gedecodeerd (`img.decode()`), dan één textuur per beeld naar de GPU. CSS animeert alleen nog `transform`/`opacity`: de titelglans is een crossfade van `::before`/`::after` in plaats van `background-position`, de schaduw van het kaartje een statische `::before` in plaats van `filter` op een geanimeerde ouder, en er is geen `backdrop-filter` meer over het canvas. Buiten beeld staat alles stil: 0 beelden, CSS-animaties op pauze. |
| Herstel | Contextverlies (iOS ruimt GPU-geheugen op): automatisch opnieuw opgebouwd, één trede lichter, tot 4×. Laadfout: 3 pogingen met cache-bust. De poster blijft onder het ondoorzichtige canvas liggen, dus nooit een zwart gat. |
| Handgebaar | Was één keer per sessie (`sessionStorage`) en kwam pas na de meting, dus bij een terugval nooit. Nu: 2,6 s na binnenkomst, in een cyclus van 11 s (6 s demo, 5 s rust) zolang de sectie in beeld is en niemand de lus bedient. Het verdwijnt bij aanraken en komt 5 s na loslaten terug. |
| Knoptekst | De knop past zijn label zelf in (`#fitCta`): eerst minder letterafstand, dan valt het tasje weg, dan twee regels ("AAN WINKELWAGEN / TOEVOEGEN"), en pas als laatste een kleinere letter. Leesbaarheid gaat voor sier. |
| Compressie zonder kwaliteitsverlies | GLTFLoader (met SkeletonUtils en BufferGeometryUtils) is vervangen door een eigen GLB-lezer (`web/src/glb.js`, ~60 regels). Die geeft bit voor bit dezelfde geometrie: positie, normaal, index en bounding box van alle vier onderdelen, gecontroleerd met `glbtest.js`. Bundel 702.287 → 639.927 B (−8,9 %); over de lijn (Shopify-brotli) 187.003 → 169.197 B (−17,8 KB). Thema-CSS en -boot serveert Shopify al geminificeerd en met brotli. De rotsatlas levert de CDN al als AVIF (−10 % t.o.v. WebP). Posters en GLB bleven ongewijzigd: verder verkleinen kost kwaliteit, want de posters moeten pixelgelijk blijven aan het eerste 3D-beeld en kwantiseren verschuift de facetten. |

Gemeten 05-12 (lokaal, 390 px touch):
- 30 Hz nagebootst: precies 30 beelden per seconde (33,3 ms), 0 te late, trede blijft 1.
- Nagebootste trage GPU (60 ms per Mpx): trede 1 → 2, daarna stabiel.
- Extreem traag (200 ms per Mpx): binnen ±12 s naar trede 6, daarna stabiel 30 fps.
- Contextverlies: binnen 1,7 s herbouwd, één trede lichter.
- Buiten beeld: 0 beelden.
- Handgebaar: aan na 2,59 s, uit bij slepen, weer aan 5,07 s na loslaten.
- Knop: NL op 320–430 px twee regels van 11–12 px binnen de knop; EN één regel.

Draft-preview, 390 px (NL en EN) en desktop 1024 px: tier A, live, gebaar aan, geen "View in 3D", bundel v9 geladen; op `/nl` de knop op twee regels. Niet getest: een echte iPhone, met en zonder energiebesparing.

![v10 in de draft, desktop, Nederlandse winkel](beelden/v10-draft-desktop-nl.jpg)

## Uitrol v10 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 35.590 | `69a4c5e3…` (byte-exact, CRLF) |
| `assets/veyr-aurelis-3d.css` | thema | 40.334 | `4e7e73c0…` (byte-exact; de winkel serveert 28.482 B geminificeerd) |
| `assets/veyr-aurelis-3d-boot.js` | thema | 35.160 | `d6324b23…` (byte-exact; de winkel serveert 20.594 B geminificeerd) |
| `templates/index.json` | thema | 20.470 | `3b7a0ef5…` (alleen `bundle_filename` v8 → v9) |
| `veyr-aurelis-3d-bundle-v9.js` | Files (READY) | 639.927 | `1785f7d0…` (CDN-download gelijk) |
| posters, GLB, rotsatlas | — | — | ongewijzigd (v7, v5, v2) |

Het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30T08:13:55Z, hermeten 05-12 ~19:47Z). Terug naar v9.1: `theme/` uit commit `e19a193` (met `index-3d-05-12-v9.json`) en `bundle_filename` op `veyr-aurelis-3d-bundle-v8.js`.

## v9 (05-12) — alleen de naam boven, kaartje en knop onder, water dat nooit stilvalt

Serhats vraag (samengevat): boven alleen "L'Original Aurelis" in clean zilver, gecentreerd en zacht bewegend; het prijskaartje onderaan, luxer en abstracter, met een kortingsweergave €70 → €42,50 en tijdsdruk ("discount only till february"); een geanimeerde add-to-cart in plaats van slide-to-add; water dat nooit stilvalt, ook niet na de plons; een handgebaar dat draaien en inzoomen uitlegt. Daarna verder werken aan kwaliteit.

| Wat | Uitvoering |
|---|---|
| Titel | Alleen de naam, gecentreerd bovenaan: `L'Original` cursief (Instrument Serif), daaronder `AURELIS` groot en gespatieerd. Elke letter is een eigen span met een zilververloop (`background-clip: text`) dat per letter verschoven rolt en licht ademt (7,5 s, getrapt), plus een ruitvormige twinkeling. Beide regels zijn instelbaar (`title_line_1`, `title_line_2`; leeg = eerste woord van de producttitel). De h2 bevat voor schermlezers de volledige titel; de letterspans zijn `aria-hidden`. Schrijfwijze: "Aurelis", zoals de productnaam; Serhat schreef "Auralis". |
| Prijskaartje | Een gefacetteerd "smaragdgeslepen" kaartje (achthoek via `clip-path`) met zilveren rand, donker onyx-granaat lijf, een zilveren oogje links en een zachte schommeling alsof het aan de armband hangt; om de ~6,5 s een glans. Zonder actie: soort + prijs. Met actie: de oude prijs klein doorgestreept in rood, de nieuwe groot in wit-zilver. |
| Korting en tijdsdruk | Ingebouwd maar **uit** (`sale_on: false`). Aan toont de sectie de `compare_at_price` van de variant alleen als die hoger is dan de prijs, plus een pil "Sale ends 28 Feb · 85D 06:04:48" die per seconde aftelt tot 23:59:59 lokale tijd op `sale_ends` en daarna de actieweergave zelf uitzet; Liquid verbergt de actie ook na die datum. De sectie verzint geen prijs: beide getallen komen uit Shopify. Zie *Juridisch* hieronder. |
| Add to cart | Een gefacetteerde bordeaux knop met een zilveren rand waar een wit lichtpunt omheen loopt, een glans en een tasje dat af en toe knikt. Klik: vult zich ("Adding"), wordt "Added" met een vinkje zodra het thema `cart:update` meldt, en keert na 1,9 s terug. Uitverkocht of geen variant: grijs en niet klikbaar. Gebruikt het bestaande themaformulier (`requestSubmit`), dus de echte winkelwagenlogica. |
| Water | Het water staat nooit meer stil. Onder de rimpels lopen vier trage deiningsgolven (verschillende richting en golflengte, met groepsmodulatie) en een windvlaag die over het oppervlak trekt. Na een plons dooft de rimpelkaart over 3 s zacht uit in plaats van te bevriezen; de deining loopt door. Ambient draait op alle niveaus (A 30 fps, B/C 20 fps, zwak toestel 15 fps; na 2 min zonder interactie 20 fps) zolang de sectie in beeld is. Gemeten: het beeldverschil per 250 ms blijft rond 19–22 vóór, tijdens en na de plons. |
| Handgebaar | 3,2 s na binnenkomst (één keer per sessie, max 18 s): een witte hand sleept van links naar rechts met een lichtboog ("Drag to rotate"), daarna spreiden twee vingers ("Pinch to zoom"; met een muis: "Scroll to zoom"). Verdwijnt bij de eerste aanraking, scroll of toets. Uit bij reduced motion of via `show_hint`. |
| Schikking | Mobiel: naam boven, armband vrij, onderaan (bij een actie) de aftelpil + 360°, kleuren + maten, kaartje + knop. Desktop: kaartje links, keuzes en knop rechts van de armband; extra tussenmaat voor 1024–1279 px zodat niets tegen de rand of de armband loopt. |

### Juridisch: waarom de actie uit staat

€70 → €42,50 kan vandaag niet live. Art. VI.18 WER eist dat de doorgestreepte prijs de laagste prijs is die in de 30 dagen vóór de actie echt gevraagd werd; Shopify houdt geen prijshistorie bij, dus het bewijs ligt bij VEYR ([[veyr-prijsarchitectuur]]). AURELIS kost nu €39,99 en heeft geen 30 dagen aan €70 gestaan. Legaal pad: €70 als gewone prijs zetten en het prijslogboek starten; na 30 dagen ongewijzigd mag de actie, met `compare_at_price` €70, prijs €42,50 en een echte einddatum die daarna niet herstart. Bijvoorbeeld €70 vanaf december, actie 1–28 februari. Aanzetten: in de sectie `sale_on` aanvinken en `sale_ends` invullen (`2027-02-28`). Prijzen zijn niet aangeraakt.

![v9 met actie, alleen lokaal (testgegevens €70 → €42,50)](beelden/v9-sale-mockup-lokaal.jpg)

**v9.1 (CSS):** op 360 px liep "ADD TO CART" buiten de knop en op 320 px werd het "D TO CART". Onder 390 px krimpen kaartje en knoptekst nu iets; onder 360 px valt het tasje weg. Nagemeten op 320/360/375/390/414 px: minstens 15 px marge rond de knoptekst. Daarnaast getest en **verworpen**: een verticaal uitgerekt spiegelbeeld in het water (echter, maar de sluiting verdween uit de reflectie en de armband oogde wazig).

Gemeten 05-12: lokaal 320–414 px (actie aan en uit), 1024 px en 1440 px; add-to-cart verstuurt één keer het formulier en loopt adding → added → idle; geen consolefouten. In de draft-preview mobiel 375 px en desktop 1280 px: tier A, live, bundel v8 geladen, geen consolefouten, actie uit, prijs €39,99. Niet getest: een echte telefoon en een echte winkelwagen in de draft.

## Uitrol v9 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 35.206 | `019f17e7…` (byte-exact, CRLF) |
| `assets/veyr-aurelis-3d.css` | thema | 38.180 | `128fa862…` (v9.1, ~17:10Z, byte-exact via een staged upload, dus niet geminificeerd). v9.0 was `f9719b92…` (37.121 B). |
| `assets/veyr-aurelis-3d-boot.js` | thema | 29.061 | `ffea76c5…` (byte-exact) |
| `templates/index.json` | thema | 20.470 | `472c975a…` (byte-exact; `bundle_filename` v8, `title_line_1` "L'Original", `show_hint` aan, `sale_on` uit) |
| `veyr-aurelis-3d-bundle-v8.js` | Files (READY) | 702.287 | `b32d5549…` |
| posters, GLB, rotsatlas | — | — | ongewijzigd (v7, v5, v2) |

Het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30, hermeten 05-12 ~17:01Z). Terug naar v8: `theme/` uit commit `e492f7a` en `bundle_filename` op `veyr-aurelis-3d-bundle-v7.js`.

## v8 (05-12) — UI die met de deur in huis valt

Serhats vraag: "de ui moet beter, cooler, aantrekkelijker, meer in onze stijl, alsook de titel en prijs indicatie moet opvallender zijn". Merkkern: luid in beeld, stil in bewering. Alle volume zit in schaal, kleur en licht; de tekst blijft naam, soort, kleur en prijs. Geen nieuwe claims. Alleen CSS en de titelopmaak in de liquid; boot, bundel en posters ongewijzigd.

| Wat | Uitvoering |
|---|---|
| Titel | De producttitel wordt gesplitst: het eerste woord (`AURELIS`) staat groot in Instrument Serif, de serif van de site-hero ("WE'RE TAKING OVER."), in hoofdletters met chroomverloop, een zwarte slagschaduw en een rode gloed (mobiel 13,4vw, max 60 px; desktop 76–128 px). De rest ("Tennis Bracelet — 4 MM") staat eronder als gespatieerde sans met een rood streepje. De h2 bevat nog steeds de volledige titel. |
| Prijs | Een bordeaux plaat met een hete rode binnenrand en gloed, witte vette cijfers (mobiel 19–25 px, desktop 40 px), met om de ~6,5 s een lichtstreep erover (alleen `transform`; uit bij reduced motion). |
| Mobiel zonder botsing met de sluiting | Boven staan alleen naam (links) en prijsplaat (rechts); beide eindigen boven de sluiting. Het soort zakt naar de rij boven de kleuren, tegenover de 360°-knop. De kleurnaam staat op mobiel en tablet niet meer als tekst: de actieve ring toont hem, de status leest hem voor. |
| Kleuren, maten, slide | Donkerbordeaux glaspil met een haarlijn; actieve ring rood met gloed; actieve maat krijgt de bordeauxplaat; de slide is groter (50 px, desktop 58 px) met een rode haarrand, een bordeauxverloop als vulling, een gloeiende rode knop en in tier A een glans die door "SLIDE TO ADD" loopt. |

Gemeten 05-12: lokaal 375/390 px en 1440 px; slide-to-add verstuurt het formulier nog (één submit); in de draft-preview mobiel 390 px en desktop 1280 px tier A, live, geen consolefouten. Niet getest: een echte telefoon.

![v8 in de draft, desktop](beelden/v8-draft-desktop.jpg)

## Uitrol v8 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 27.312 | `1c339ade…` (byte-exact, CRLF) |
| `assets/veyr-aurelis-3d.css` | thema | 15.896 | `10da1f7c…`: de Files-CDN serveert CSS geminificeerd; bron in `theme/` is 22.840 B, `d10d5375…`. Inhoud nagelopen (keyframes, `background-clip:text`, `color-mix`, mediaqueries aanwezig). |
| boot, `templates/index.json`, bundel v7, posters v7 | — | — | ongewijzigd |

Het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30). Terug naar v7: `theme/` uit commit `33edea0`.

## v7 (05-12) — scenery en realisme, zonder lag

Serhats vraag: "blijf werken aan scenery en realisme, en kwaliteit verhogen zonder lag te krijgen". Eerst gemeten, dan pas versierd.

| Wat | Uitvoering |
|---|---|
| Meting (GTX 1060, mobiel kader 780 × 920 px, mediaan van vijf reeksen) | Van de ~8,8 ms per beeld kostte de lucht ~2,6 ms: dertig ruisstappen per pixel voor de wolken, in de lucht, in de waterspiegeling en in de mist van water en rotsen. Armband ~2 ms, spiegelpas ~2,7 ms, water ~2 ms, rotsen ~1 ms. |
| Lucht gebakken (`sky.js` `bakeClouds`, `scene.js` `bakeSky`) | De wolken staan stil en hangen alleen af van de kijkrichting en de zon. Ze worden per kader één keer (~3 ms) gebakken in een RG8-textuur over het frustum (azimut × wortel van de elevatie, 1024 hoog, breedte volgt het canvas) en daarna gelezen. De lucht tekent nu ná water en armband, zodat de GPU haar pixels onder het water overslaat. Resultaat pixelgelijk aan v6 (gemiddeld 0,09/255, max 9/255); mobiel 8,8 → 6,6 ms (−25 %), desktop 12,1 → 11,0 ms. |
| Zon: van vlakke perzikkleurige schijf naar een echte lage zon | Iets platter dan rond (straalbreking), randverduistering van een hete geelwitte kern naar een oranje rand, onderkant roder en zwakker, en een warme gloed vlak rond de rand. De schijf ligt nu óver de gloed in plaats van erbij op te tellen: de som (rood ≈ 4) trok de tonemapping naar pastel (gemeten piek 253/182/141). De spiegeling in het water houdt de v5/v6-zon: het water blijft zoals het was. |
| Schuim aan de rotsvoet was blokkerig | De ruis (240 cellen per vlak, 900 per meter hoogte) was fijner dan een pixel. Nu grover, twee octaven, met een rand die meegroeit met de pixelmaat en naar het gemiddelde zakt waar de cellen te klein worden (`rocks.js`). |
| Lag op zwakkere toestellen | Ongewijzigd en nog steeds actief: na de entree meet de boot 90 beelden; boven 20 ms gaat tier A naar B (DPR 1,5) en meet opnieuw, boven 33 ms valt hij terug op de poster. Levend water stopt zichzelf onder ~33 beelden per seconde. |

Gemeten 05-12: lokaal mobiel en desktop zonder fouten; in de draft-preview bundel v7 en poster v7 geladen, tier A, live, geen consolefouten. Niet getest: een echte telefoon.

## v6 (05-12) — wat Serhat vroeg en wat er veranderde

| Vraag | Uitvoering |
|---|---|
| Iets donkerdere zonsondergang (referenties: zwarte lucht, felle zon op de horizon, wolken van onderen oranje aangelicht) | `SKY_LOOK` v6 (`sky.js`): zenit `#000000`, hoog `#0d0102`, horizon `#5c0204`, gloed `#c40a08` (0,65), zonkern `#ffa640` met `uSunBoost` 1,6; de rode band is samengedrukt tot vlak boven de horizon (`ramp` 0,025/0,008/0,06) en een nachtterm (`uNight`) maakt alles daarboven zwart, behalve een smalle aureool rond de zon. Wolken donker met een oranje onderlicht. |
| Het water is goed (behouden) | Het water spiegelt bewust nog de v5-lucht: in de reflectiepas zet de `Reflector` `uRefl` = 1 en gebruikt de lucht haar v5-hellingen en -kleuren. Gemeten: het water in v6 wijkt gemiddeld ~1/255 af van v5. |
| Bovenkant en achtergrond matchen niet met de rest van de site; bovenkant donkerder, een echte overgang, iets cools | De boot leest nu ook de achtergrond van de vórige sectie (`--a3d-prev`, terugval: pagina, dan zwart); de bovensluier (mobiel 16 %, desktop 14 %) en de sceneachtergrond starten in exact die kleur. In de draft: `rgb(5, 5, 5)` onder de hero. Het coole deel: in de zwarte bovenlucht staan fonkelende sterren, en ongeveer om de 13 s schiet er een vallende ster (0,75 s, met een taps toelopende staart en een gloeiende kop; een derde van de keren niet). Alleen waar de lucht nacht is en niet achter wolken, niet in de spiegeling. |
| Materiaal van de bandjes niet smooth genoeg; bij weerkaatsing zie je de low-poly mesh | Zetting fijner opgebouwd (`veyr_aurelis_build.py`: lichaam 12 segmenten, holte 8, lichtgat 40, pootjes 18, pinkoppen 24 × 14, bevel 4 segmenten): 1.640 → 6.324 driehoeken per schakel. Daarbovenop een kussennormaal (`kussen()` in `scene.js`, k = 120): alleen de schaduwnormalen buigen zacht naar de rand, zodat het licht als een gepolijste gradiënt over het blokje loopt; de silhouet blijft exact. De studio kreeg vijf zachte lichtbanden (`bands` 0,75) en een lichte warme reflectie achter de lus (`warmAmt` 0,15), zodat het zilver bij het draaien licht door het vlak laat lopen. GLB v5: 173.148 B. |
| Steentjes iets lichter, helderder | `uEnvGain` 1,55 en absorptie × 0,6 in de steenshader; de tint per colorway blijft gelijk (alle zeven nagemeten). Black blijft zwart: daar geldt de volle absorptie. |
| De clasp is perfect | Sluiting en klep ongewijzigd: zelfde geometrie (968/680 driehoeken) en een eigen omgevingskaart met exact de v5-studio (`envRT5`), zodat de nieuwe lichtbanden haar niet raken. Gemeten: ~0,9/255 verschil met v5. |

Gemeten 05-12: lokale sectietest met een donkere sectie erboven (`--a3d-prev` gelezen, tier A, live); in de draft-preview tier A, live, bundel v6 en GLB v5 geladen, `--a3d-prev` = `rgb(5, 5, 5)`, mobiel en desktop. Niet getest: een echte telefoon.

## v5 (05-12) — wat Serhat vroeg en wat er veranderde

| Vraag | Uitvoering |
|---|---|
| Clasp even dik als de blokjes van de armband | Sluiting opnieuw gebouwd (`veyr_aurelis_build.py`, GLB v4): de dikte van polskant tot buitenkant gaat van 0,30 d naar 0,60 d, gelijk aan de schakelblokjes; scharnierrol (0,11 → 0,15 d), pinkoppen en klep groeien mee. Vorm, lengtes (1,84 d / 1,70 d) en vensters blijven zoals in v3. GLB v4: 80.404 B. |
| Water iets donkerder, passend bij de blauwe bliksem van de sectie erboven | Waterpalet naar donker Tiffany (`water.js`): dichtbij `#0f4f58`, ver `#04161c`, zand `#1d6f74`, diep `#0a3540`, caustics 0,4. Afgeleid van de bliksemtinten `#81d8d0`/`#57b5b9`/`#226b77`. |
| Achtergrond te roze; meer zoals de karmijnrode referenties | Lucht herschreven (`sky.js`, `SKY_LOOK`): bijna zwart-rood boven (`#050001`), karmijn op de horizon, een lage oranje zon die midden achter de lus op de horizon rust, lichtstralen die alleen tussen de wolken uitwaaieren, een perspectivische wolkenlaag in donker karmijn met een oranje rand aan de zonkant, mist in rood in plaats van mauve. De lucht is in elke colorway rood (merkkleur); alleen de rotsen dragen de colorway. Het water kaatst de zon als een glinsterend zonnepad. |
| Bij de splash meer effect en sterkere impact, grotere golven | Nieuw `spray.js`: bij de eerste aanraking een kroon van ~56 druppels die opspat en terugvalt, spatjes langs de lus tijdens het onderduiken, en bij het bovenkomen druppels die van de schakels vallen; elke landende druppel maakt een eigen kringetje. Golfimpulsen ongeveer verdubbeld, en wit water waar de golf hoog opstuwt en steil staat (`water.js`). Druppels vangen de gloed (warme kern, koele rand) en staan ook in de spiegeling. Alleen tier A zonder reduced motion. |
| Linkse rotsen lijken een ingekleurde tekening; rechts heeft wél textuur | Alle partijen opnieuw in Cycles (`rocks_render.py` v2) met een gestructureerd materiaal: golfbanden, korrel, scheurtjes en spikkels in tint en ruwheid, plus fijne verplaatsing (breukschelpen). De linkse partij kreeg daarbij extra breukvlakken en losse schilfers. Derde pas `zon`: warm tegenlicht van de lage zon op de binnenranden. Atlas v2: 3 rijen (800/640/360 px), 1693 × 1800, basis 163.686 B + gloed 155.394 B + zon 46.474 B. |
| Op mobiel: rotsen te leeg en te ver; meer volume, wel clean | Mobiel: beide partijen dichterbij en groter (`ROCK_PLACE.M`), de binnenste spitsen weggeknipt in een natuurlijke spleet (`uCrop`) zodat de lus en de zon vrij blijven; de verre zeestapels vallen op mobiel weg (stonden binnen de lus). Desktop: twee volle partijen die de lus omlijsten, met twee kleine verre groepjes voor diepte. Voetschuim warm getint en gebroken, geen witte streep. |

Gemeten 05-12: lokale sectietest (bundel v5, GLB v4, atlas v2) zonder consolefouten, 12 s live inclusief duik zonder contextverlies; in de draft-preview tier A, live, geen contextverlies, op voorwaarde dat het tabblad op de voorgrond staat (een achtergrondtabblad verloor twee keer de WebGL-context en viel netjes terug op de poster met “View in 3D”). Niet getest: een echte telefoon.

## v4 (05-12) — wat Serhat vroeg en wat er veranderde

| Vraag | Uitvoering |
|---|---|
| Rode/bordeaux gloed in de achtergrond (Ruby-mockup) | Lucht herschreven (`sky.js`): bijna zwart boven, diep bordeaux laag, en een rode gloed laag achter de linkerrots. De gloedrichting wordt per kader berekend (`scene.js`, `ROCK_PLACE.*.gloed`), zodat ze op mobiel en desktop achter de linkerrots staat. De colorway kleurt de gloed mee (Gold/Green warmer, Royal Blue magenta), bordeaux blijft de basis. Een bordeaux gloedkaart in de studio (`studio.js`) geeft het zilver een warme rand. |
| Mist aan het einde van het water | Een mistband op de horizon (lucht) en mist over het verre water in trage slierten (`water.js`, `uFog` 0,42–1,5 m). Beide gebruiken dezelfde luchtfunctie, dus geen naad. Bugfix daarbij: three.js' `Reflector` kloont zijn uniforms, waardoor het water een andere gloedrichting gebruikte dan de lucht (harde lijn op de horizon); de lucht-uniforms worden nu na het aanmaken opnieuw gedeeld. |
| (afgeleid) Realisme | Rotsen glanzend zwart met de colorway alleen in ribben en randen (gloed `pow(g, 1.6)`), witte glansplekken behouden, lage nevel tegen de voet. Water donkerder en minder neon (turkoois `#25aeae`/`#1c9ea6`, ver `#08374a`, caustics 0,6). Schuim kleeft aan de rotsvoet in plaats van een witte streep over de horizon te vormen. Zachte kringen onder de armband. |
| 360° standaard aan | `#engage(true)` bij het bedraden; de 8-s-time-out en het uitschakelen bij uit-beeld zijn weg. De knop 360° zet het vrije draaien uit en weer aan (`aria-pressed`). |
| Hitbox rond de armband; de rest van de sectie scrollt op mobiel | Het draaivlak is een vak rond de armband: `top 6px`, `height 55%`, links/rechts `max(10%, 50% − 250px)` (op 375 × 443: x 38–338, y 6–249). Binnen het vak `touch-action: none` (één vinger draait vrij, twee vingers zoomen); daarbuiten heeft niets een touch-handler, dus scrollt de pagina. Desktop: het muiswiel zoomt alleen na een klik in het vak of met ctrl, anders scrollt de pagina. |
| Onderrand niet mooi: zwarte fade of iets dat naadloos overgaat | Ondersluier (mobiel 42 %, desktop 30 %) met een zachte curve naar `--a3d-next`: de boot leest de achtergrondkleur van de volgende sectie (anders die van de pagina, anders zwart). In de draft: `rgb(5, 5, 5)` van de bestsellers-sectie. Terugval zonder `color-mix`: zwart. |

Gemeten in de draft-preview (05-12, 375 × 812 en 1280 × 800): tier A, `data-engaged` aan, `aria-pressed="true"`, stage `touch-action: none`; een punt buiten het vak raakt de poster met `touch-action: auto`; wiel zonder klik niet gekaapt, na klik zoomt het; geen consolefouten. Echte vingerbewegingen op een telefoon zijn niet getest (alleen emulatie).

## v3 (05-12) — wat Serhat vroeg en wat er veranderde

| Vraag | Uitvoering |
|---|---|
| Sluiting klopt niet: foto 1–2 zijn de onderkant, 3–4 de buitenkant; één helft maar 5–10 % langer | Sluiting opnieuw gebouwd (`veyr_aurelis_build.py` v3): onderkant en buitenkant volgens de juiste foto's: twee rechthoekige ramen met doorkijkvenster, het ene 1,84 d en het andere 1,70 d lang (≈ 8 % verschil), met de afgeronde klep over de naad en de scharnierrol aan de lange kant. Bewijs: `beelden/v3-sluiting-blad.jpg` (Cycles, binnen/buiten/zij). GLB v3: 80.360 B. |
| Scenery: abstracte getinte coole stenen, niet symmetrisch en niet gelijk, kleur zoals mockup 3, inspiratie uit 4 maar minder recht | Twee rotspartijen in Cycles (`blender/rocks_render.py`): links hoog en uitwaaierend, rechts lager, breder en getrapt met één schuine spits. Elke scherf is een gebroken balk (breukvlakken als obsidiaan), geen rechte zuilen. Twee passen: `basis` (donker gepolijst gesteente onder de zon, met alfa) en `gloed` (randlicht, ribben, aders). De site kleurt de gloed per colorway (`ROCK_TINT`), dus één atlas van samen ~150 KB dekt alle zeven kleuren. Op het scherm zijn het twee verticale vlakken in het water, per beeldverhouding vastgezet zodat poster en eerste 3D-beeld gelijk vallen. Voorbeeld: `beelden/v3-rotsen-voorbeeld.jpg`. |
| Oceanisch tropisch koraalwater met structuur, schuim zoals op de foto's | Water herschreven (`water.js`): turquoise ondiepte naar diepblauw, een gebroken bodem (zand, diepe geulen, koraalplekken met knobbels) die meebreekt met de golven, twee lagen caustics (lichtnetten) met anti-aliasing op afstand, richtingsgolven, en een spiegeling die apart minder vervormt zodat de armband leesbaar blijft. Schuim leest de alfa van de rotsatlas op de waterlijn: een gebroken rand, kantwerk, losse vlokjes en een waas, met hier en daar een opspattende tong tegen de rotsvoet (`rocks.js`). |
| (afgeleid) Levend water | Tier A zonder `prefers-reduced-motion`: water en schuim bewegen op max. 30 fps; na 120 s zonder interactie stopt het, en het schakelt zichzelf uit als frames structureel trager zijn dan ~33 ms. Tier B/P en reduced motion blijven stil. |

## v2 (04-12) — wat Serhat vroeg en wat er veranderde

| Vraag | Uitvoering |
|---|---|
| Volledig 360° draaien, x- en y-as | Quaternion-rotatie zonder grens, met traagheid (τ 0,55 s) en na 4,5 s rust een zachte terugkeer. De lus wordt automatisch opgetild zodat ze nooit door de waterlijn zakt; staat ze rechtop, dan zoomt de camera uit zodat ze in beeld blijft. Een kleur- of maatkeuze draait eerst 0,5 s terug naar rust en duikt dan. |
| Klein in- en uitzoomen | Camera-dolly 0,8×–1,5×. Muis: wiel na een klik in het beeld (tot de muis het beeld verlaat) of ctrl+wiel. Touch: knijpen. Toetsen: `+`/`-`, pijlen, `Home`. |
| Sectie korter op gsm, liefst ~1:1 | Hoogte `clamp(400px, 118vw, 600px)`: 375 × 442 op een gangbare telefoon (was veel hoger). Bovensluier 84 px, geen ondersluier meer; kleur en maat in één rij naast elkaar. |
| Water lichtblauw, duidelijke zon links-midden-boven, niet fel | Water `#6ab2d6` dichtbij → `#3d82a3` ver, met een zonkant links; brede zachte gloed in de lucht op de zonazimut; zonnetintel op de golfhellingen; nevel naar exact de luchtkleur, dus geen naad op de horizon. `SUN_DIR = (-0,78; 0,6; 0,18)`. |
| Diamantjes en blokjes behouden, clasp beter | Stenen, zetting en schakels ongewijzigd in vorm. Sluiting opnieuw gebouwd naar Serhats vier foto's van de binnenkant (open en dicht): kader met venster per helft, bovenbalk, eindpost, en een losse beugel met twee scharnierrollen en pinkoppen. Alle randen afgerond met een bevel en geharde normalen, zodat ze licht vangen. |
| Beter zilver, glimmend en gepolijst | `MeshPhysicalMaterial` ruwheid 0,05, wereldvaste studio met contrast (helder zonvlak, felle kern, vulstrip, randstrips, lichte waterbodem), zodat elk vlak bij het draaien door het licht beweegt. Plus fonkeling: per steen een klein lichtkruis wanneer een van twintig terugkaatsrichtingen de zon naar het oog kaatst. |

(Vervangen door v4: 360° staat standaard aan, alleen binnen de hitbox.) Touch-gedrag op gsm in v2/v3: zonder activering draait een horizontale veeg alleen rond de verticale as en scrollt een verticale veeg gewoon de pagina. Na een tik in het beeld of op de knop **360°** draait één vinger vrij op beide assen en zoomt knijpen; na 8 s zonder aanraking of als de sectie uit beeld schuift, valt dat terug.

## Wat waar staat

| Map | Inhoud |
|---|---|
| `blender/` | `veyr_aurelis_build.py` bouwt de schakel procedureel (steen 57 vlakken, zetting met pootjes, lichtgat en vensters, sluiting, beugel; v2 met `rond_af`-bevels, v3 met de nieuwe sluiting) en exporteert de GLB. `sluiting_render.py` rendert de Cycles-closeups van de sluiting (binnen, buiten, zij). `rocks_render.py` rendert de twee rotspartijen (basis + gloed), `rotsen_pak.py` pakt ze in de twee web-atlassen met doorgetrokken randkleur, `rots_voorbeeld.py` maakt een getint controlebeeld. `veyr_aurelis_ref.py` rendert de Cycles-ijking in de fotopose. `vergelijkblad.py` en `kleurmeting.py` zetten die naast de productfoto's en meten de kleur. |
| `model/` | `veyr-aurelis-link-v5.glb` (v6: 173.148 B, md5 `fc341a5d…`, alleen onderdelen; de ring wordt in JS gezet), `veyr-aurelis-rotsen-{basis,gloed,zon}-v4.webp` + `rotsen-atlas.json` (atlas v4, 1702 × 2020, rijen links/rechts/ver; de waarden staan ook vast in `rocks.js`; `-v2` en `-v3` blijven als vervangen versies), `ring_17.json`/`ring_19.json` (pariteitsreferentie), `bouwrapport.json` (GLB v5). `-v1`–`-v4.glb` en de rotsatlas v1 blijven als vervangen versies. |
| `web/src/` | three.js-scene: `ring.js` (zelfde ringoplosser als Blender), `stone.js` (eigen straaltrace door de facetten + zonnespiegeling), `sparkle.js` (fonkeling), `sky.js` (lucht en zonrichting, gedeeld met het water), `studio.js` (omgevingslicht), `water.js` (planaire spiegel, golven, bodem, caustics, zonnepad, wit water en schuim op de GPU), `rocks.js` (rotsvlakken, tint per colorway, tegenlicht, voetschuim, uitsnede per kader), `spray.js` (spatwater van een duik), `choreo.js` (duik, opkomst, entree-draai), `scene.js` (camera, rotatie, zoom, optillen, v10: kwaliteitsregelaar), `glb.js` (v10: eigen GLB-lezer in plaats van GLTFLoader; `glbtest.js` vergelijkt hem bit voor bit met GLTFLoader), `mount.js` (bundel-ingang), `dev.js` (testpagina). `sectie-test.html` is de lokale sectietest met de echte themamarkup. |
| `theme/` | De drie themabestanden zoals uitgerold, plus de uitgerolde `templates/index.json` (`index-3d-06-12-v12.json`; `-05-12-v11` is v11, `-05-12-v10` v10; `-05-12-v9` is v9, `-05-12-v7` v7, `-05-12-v6` v6, `-05-12-v5` v5, `-05-12-v4` v4, `-05-12-v3` v3, `-04-12` v2, `-03-12` v1). |
| `beelden/` | Bewijs. v12: `v12-draft-mobiel-goud-groen.jpg` (draft-preview 375 px), `v12-draft-desktop.jpg` (1280 px), `v12-kristallen-helder-groen.jpg` (lokaal, mobiel), `v12-rots-links-render.jpg` (Cycles, proeftint), `v12-posters-blad.jpg`. v11: `v11-draft-mobiel-goud-rood.jpg`, `v11-draft-mobiel-helder.jpg`, `v11-draft-mobiel-strip.jpg` (draft-preview 375 px), `v11-draft-desktop.jpg` (1280 px), `v11-posters-blad.jpg`. v10: `v10-draft-mobiel-nl.jpg` (draft-preview `/nl`, 390 px, knop op twee regels), `v10-draft-desktop-nl.jpg` (desktop 1024 px). v9: `v9-draft-mobiel.jpg`, `v9-hint-knijpen.png`, `v9-sale-mockup-lokaal.jpg`. v7: `v7-zon-voor-na.jpg`, `v7-schuim-voor-na.jpg` (v6 links, v7 rechts), `v7-desktop-rood.jpg`, `v7-posters-blad.jpg`, `v7-draft-mobiel.jpg` (draft-preview 05-12). v6: `v6-voor-na-lucht.jpg` (v5 links, v6 rechts), `v6-schakels-glad.jpg` (zetting v5 tegenover v6), `v6-stenen-helderder.jpg`, `v6-sluiting-ongewijzigd.jpg`, `v6-kleuren-blad.jpg` (zeven colorways), `v6-sterren-meteoor.jpg`, `v6-overgang-sectie.jpg` (sectietest met donkere sectie erboven), `v6-posters-blad.jpg`, `v6-draft-mobiel.jpg` en `v6-draft-desktop.jpg` (draft-preview 05-12). v5: `v5-posters-blad.jpg` (19 cm: mobiel boven, desktop onder, alle zeven colorways), `v5-draft-mobiel.jpg` (draft-preview 05-12), `v5-draft-desktop.jpg` (desktopposter Royal Blue), `v5-kleuren-duik-blad.jpg` (desktop, de zeven kleuren midden in een duik). v4: `v4-posters-blad.jpg` (19 cm, mobiel links en desktop rechts, alle zeven colorways), `v4-draft-mobiel.jpg` en `v4-draft-desktop.jpg` (draft-preview 05-12). v3: `v3-sluiting-blad.jpg`, `v3-rotsen-voorbeeld.jpg`, `v3-posters-blad.jpg` (alle 28 posters), `v3-draft-mobiel.jpg` en `v3-draft-desktop.jpg` (draft-preview 05-12). v2: `v2-sluiting-blad.jpg` (Cycles-closeups sluiting), `v2-posters-blad.jpg`, `v2-draft-mobiel.jpg` en `v2-draft-desktop.jpg` (draft-preview 04-12). v1: G1-vergelijking, kleuren, wissel, kringen, poster. |

## Bouwen en testen

```
blender -b --factory-startup --python blender/veyr_aurelis_build.py -- model
blender -b --factory-startup --python blender/sluiting_render.py -- blender renders
blender -b --factory-startup --python blender/rocks_render.py -- rotsen 1100 96   # v4: links, rechts, ver; ROTS=links beperkt
python blender/rotsen_pak.py rotsen model 900,720,400   # schrijft veyr-aurelis-rotsen-{basis,gloed,zon}.webp; in model/ met -v4 hernoemd
blender -b --factory-startup --python blender/metaal_lookdev.py -- blender "<absoluut>/renders/lookdev" --metaal goud,zilver --variant oud,nieuw --shot closeup,vol --samples 128 --res 1200x800
python blender/lookdev_blad.py blad.jpg 4 renders/lookdev/*.png   # vergelijkingsblad; uitvoermap absoluut opgeven, anders schrijft Blender naar C:\renders
cd web && npm ci
npx esbuild src/mount.js --bundle --format=esm --minify --legal-comments=eof --outfile=dist/veyr-aurelis-3d-bundle-v11.js
npx esbuild src/dev.js --bundle --format=esm --outfile=dist/dev.js
python devserver.py 8942        # dan http://localhost:8942/web/dev.html (?amb=1 zet levend water aan, ?rocks=0 zonder rotsen)
```

`three` is vastgepind op 0.186.1 en `esbuild` op 0.28.2 (`package-lock.json`). Bundel v15 van 11-12 (v17): 651.959 B, md5 `1ee4a721…`. Bundel v11 van 06-12 (v12): 641.912 B, md5 `ac270c23…`; bundel v10 van 05-12 (v11): 641.716 B, md5 `f0b18024…`; bundel v9 (v10, zonder GLTFLoader): 639.927 B, md5 `1785f7d0…` (v8: 702.287 B, `b32d5549…`; v7: 700.473 B, `0c8c32bd…`). `sectie-test.html` wijst naar de v6-bundel, GLB v5 en rotsatlas v2 (paden van de lokale werkmap; zet ze om naar `model/` als je vanuit deze map serveert) en heeft een vorige en een volgende sectie met eigen achtergrond om beide overgangen te testen. `dev.html?pillow=0` toont de zetting zonder kussennormaal. Posters: `dev.html?w=850&h=500&dpr=2` (mobiel, 1700 × 1000) en `?w=1300&h=500&dpr=2` (desktop, 2600 × 1000), daarna `A.setState(pos, maat)` en `save(...)` per colorway en maat.

## Uitrol v7 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 27.039 | `e49fd939…` (alleen de standaardbundel v6 → v7) |
| `templates/index.json` | thema | 20.291 | `9e2abeaf…` |
| `assets/veyr-aurelis-3d-boot.js`, `assets/veyr-aurelis-3d.css` | thema | 26.169 / 17.829 | ongewijzigd sinds v6 |
| `veyr-aurelis-3d-bundle-v7.js` | Content > Files | 700.473 | `0c8c32bd…` (CDN byte-exact) |
| 28 × `veyr-aurelis-drempel-{1..7}-{17,19}-{m,d}-v7.webp` | Files | 103–145 KB | CDN `?v=1796481186/7` |

GLB v5 en rotsatlas v2 ongewijzigd. Vóór het schrijven bevestigd dat de draft sinds v6 onveranderd was. Het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30). De v6-bestanden staan nog in Files.

## Uitrol v6 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 27.039 | `664290a9…` |
| `assets/veyr-aurelis-3d-boot.js` | thema | 26.169 | `0063e752…` |
| `assets/veyr-aurelis-3d.css` | thema | 17.829 | `26ba7f2f…` |
| `templates/index.json` | thema | 20.291 | `dcc876a4…` |
| `veyr-aurelis-3d-bundle-v6.js` | Content > Files | 695.207 | `5f45bfe4…` (CDN byte-exact) |
| `veyr-aurelis-link-v5.glb` | Files | 173.148 | `fc341a5d…` (CDN byte-exact) |
| 28 × `veyr-aurelis-drempel-{1..7}-{17,19}-{m,d}-v6.webp` | Files | 104–183 KB | CDN-versie `?v=1796479503` |

Rotsatlas v2 ongewijzigd. Vóór het schrijven bevestigd dat het concept sinds v5 onveranderd was (checksums gelijk aan de lokale v5-kopieën). Alle vier themabestanden kwamen identiek binnen; het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30). De v5-bestanden staan nog in Files.

## Uitrol v5 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 26.601 | `bb5e1ab2…` |
| `assets/veyr-aurelis-3d-boot.js` | thema | 25.849 | `194e0075…` (ongewijzigd sinds v4) |
| `assets/veyr-aurelis-3d.css` | thema | 16.597 | `aea91c4d…` |
| `templates/index.json` | thema | 20.291 | `d6f19f8c…` |
| `veyr-aurelis-3d-bundle-v5.js` | Content > Files | 688.404 | `e1562354…` (CDN byte-exact) |
| `veyr-aurelis-link-v4.glb` | Files | 80.404 | `b510056a…` (CDN byte-exact) |
| `veyr-aurelis-rotsen-{basis,gloed,zon}-v2.webp` | Files | 163.686 / 155.394 / 46.474 | `0157b6ae…` / `0d7fe6c3…` / `c51c2b5e…` (origineel exact; de beeld-CDN codeert per browser opnieuw) |
| 28 × `veyr-aurelis-drempel-{1..7}-{17,19}-{m,d}-v5.webp` | Files | 101–141 KB | |

De sectie-instellingen wijzen naar bundel v5, GLB v4 en de drie rotsatlassen v2 (nieuw veld `rocks_zon_filename`; leeg = geen tegenlicht). Vóór het schrijven bevestigd dat het concept sinds v4 onveranderd was (checksums gelijk aan de lokale v4-kopieën). Alle vier themabestanden kwamen identiek binnen; het thema bleef `UNPUBLISHED`; MAIN `204946178382` niet aangeraakt (laatst gewijzigd 2026-09-30). De v4-bestanden staan nog in Files.

## Uitrol v4 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 25.717 | `3f5bca06…` |
| `assets/veyr-aurelis-3d-boot.js` | thema | 25.849 | `194e0075…` |
| `assets/veyr-aurelis-3d.css` | thema | 17.232 | `8a8f6b3b…` |
| `templates/index.json` | thema | 20.226 | `7eff88a2…` |
| `veyr-aurelis-3d-bundle-v4.js` | Content > Files | 678.900 | `e8e1ee77…` (CDN byte-exact) |
| 28 × `veyr-aurelis-drempel-{1..7}-{17,19}-{m,d}-v4.webp` | Files | 84–124 KB | (CDN pixelgelijk, gemiddeld verschil 0,0) |

GLB v3 en de rotsatlassen v1 zijn ongewijzigd. Alle vier themabestanden kwamen identiek aan de lokale versie binnen (staged upload + `themeFilesUpsert` met URL-body); het thema bleef `UNPUBLISHED`. MAIN is niet aangeraakt. De v3-bestanden staan nog in Files (opruimen kan, is niet nodig).

## Uitrol v3 (05-12), nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 25.395 | `2ab78544…` |
| `assets/veyr-aurelis-3d-boot.js` | thema | 25.404 | `2f868cbe…` |
| `assets/veyr-aurelis-3d.css` | thema | 16.367 | `32351b3b…` |
| `templates/index.json` | thema | 20.226 | `319d4385…` |
| `veyr-aurelis-3d-bundle-v3.js` | Content > Files | 675.529 | `2ad13a3c…` (CDN byte-exact) |
| `veyr-aurelis-link-v3.glb` | Files | 80.360 | `8c25bdd2…` (CDN byte-exact) |
| `veyr-aurelis-rotsen-basis-v1.webp` / `-gloed-v1.webp` | Files | 74.734 / 76.554 | `beea10de…` / `510a572d…` (geüpload; de CDN codeert opnieuw, zie onder) |
| 28 × `veyr-aurelis-drempel-{1..7}-{17,19}-{m,d}-v3.webp` | Files | 102–156 KB | |

De sectie-instellingen wijzen naar de v3-bundel en -GLB en, nieuw, `rocks_basis_filename`/`rocks_gloed_filename` naar de rotsatlassen (leeg laten = geen rotsen). Alle vier themabestanden kwamen identiek aan de lokale versie binnen. MAIN is niet aangeraakt.

Platformvondsten 05-12:
- `themeFilesUpsert` met body `URL` naar een **staged upload** (`stagedUploadsCreate`, `resource: FILE`, PUT, daarna de `resourceUrl` zonder handtekening) komt **byte-exact** binnen voor `.liquid`, `.js`, `.css` en `.json`. Dat vervangt de TEXT-in-variabelen-route hieronder, en er belandt niets in Files.
- Afbeeldingen in Files worden door de beeld-CDN per browser opnieuw gecodeerd (`Vary: Accept`: AVIF voor Chrome, WebP, of PNG/JPEG zonder `Accept`). De rotsatlas komt dus niet byte-exact aan, maar wel pixelnauw: als WebP alfa identiek, als AVIF alfa gemiddeld 0,04/255 afwijkend (max 87 op enkele randpixels). Zichtbaar effect: geen.
- Eerste opvraag van een nieuwe afbeelding duurt seconden (koude transcodering; gemeten 4,6 s voor de rotsatlassen). Tot dan toont de sectie water zonder rotsen; daarna uit de cache.

## Uitrol v2 (04-12), byte-exact nagemeten via de Admin API (vervangen)

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `sections/veyr-aurelis-3d.liquid` | thema `211644678478` | 23.728 | `3b9a9b96…` |
| `assets/veyr-aurelis-3d-boot.js` | thema | 24.713 | `7e24fc6d…` |
| `assets/veyr-aurelis-3d.css` | thema | 15.723 | `51e90dc7…` |
| `templates/index.json` | thema | 20.088 | `4738d425…` |
| `veyr-aurelis-3d-bundle-v2.js` | Content > Files | 662.126 | `0318ced3…` (CDN byte-exact) |
| `veyr-aurelis-link-v2.glb` | Files | 100.784 | `b4786d87…` (CDN byte-exact) |
| 28 × `veyr-aurelis-drempel-{1..7}-{17,19}-{m,d}-v2.webp` | Files | 33–53 KB | |

De sectie-instellingen `glb_filename` en `bundle_filename` wijzen naar de v2-bestanden. MAIN is niet aangeraakt.

Twee platformvondsten (03-12) bepalen deze vorm:
- `themeFilesUpsert` met body `URL` faalt **stil** voor alles behalve CSS van de Files-CDN, en de Files-CDN **minificeert** `.css`/`.js`. Daarom gaan de themabestanden als `TEXT` in GraphQL-variabelen (het document zelf is begrensd op 16.384 tekens), en staat de bundel in Files, geladen met `file_url` van het eigen winkeldomein (`/cdn/shop/files/`, dus zonder CORS). Een reeds geminificeerde bundel blijft byte-exact.
- `.txt` in Files blijft byte-exact; `.css` en `.js` niet.

Opruimbaar in Admin > Content > Files (niet meer gebruikt door de draft): sinds 05-12 ook de v2-set (`veyr-aurelis-3d-bundle-v2.js`, `veyr-aurelis-link-v2.glb`, 28 × `…-v2.webp`); daarnaast de v1-set (`veyr-aurelis-3d-bundle-v1.js`, `veyr-aurelis-link-v1.glb`, 28 × `…-v1.webp`) en de hulpbestanden `veyr-aurelis-3d-*-src-v1.*`. Pas verwijderen als niemand v1 meer wil terugzien.

## Gemeten

- **Draft-preview 05-12, v3** (ingebouwde browser, 375 × 812 en 1280 × 800; de intro-overlay `veyr-oi` is daarvoor alleen in de pagina verborgen): thema-id `211644678478`, rol `unpublished`, tier A, live. Config wijst naar v3-bundel, v3-GLB en beide rotsatlassen via `/cdn/shop/files/` op het eigen domein. Rotsen, turquoise water, caustics, spiegeling en voetschuim zichtbaar op beide maten; Ruby Red en Cyan Blue gekozen → rotsgloed en label volgen. Geen consolefouten. Op desktop raakt de linkerrots net de linkerrand van de titel; leesbaar, wel een open punt.
- **Bouwrapport v3:** steen 110, zetting 1.640, sluiting 968, beugel 680 driehoeken; overlap steen–wanden 0; GLB 80.360 B.
- **Draft-preview 04-12, v2** (ingebouwde browser, 375 × 812 en 1280 × 800): thema-id `211644678478`, tier A, v2-GLB en v2-bundle geladen, sectie 375 × 442 op mobiel en 1280 × 720 op desktop. Slepen: yaw en pitch beide (mobiel na slepen 49°/28°, met traagheid 96°/37°; desktop verticaal 52° pitch). Royal Blue gekozen → hoek terug naar 0/0, status "Royal Blue, 17 CM, €39,99", variant-ID `60959465767246`. Wiel na klik: zoom 1,49 zonder dat de pagina scrolt. Geen consolefouten.
- **Lokale sectietest 04-12** (touch-emulatie 375 × 442): horizontale veeg zonder activering → yaw 51°, pitch 0; tik activeert (`touch-action: none`), verticale sleep → pitch −39°; knijpen zoomt; kleurkeuze tijdens draai → terugkeer, dan duik (contact 300 ms, sluiting onder 533 ms, wissel 725 ms, sluiting boven 792 ms).
- **Bouwrapport v2:** steen 110, zetting 1.640, sluiting 1.755, beugel 908 driehoeken; overlap steen–wanden 0; R43 = 30,257 mm.
- **Ringpariteit JS ↔ Blender (v1, ringoplosser ongewijzigd):** grootste afwijking 3,6·10⁻⁷ (eis 10⁻⁶).
- **G1 productlock (v1, Cycles, fotopose):** telling, vierkante bakjes, pootjes, rond lichtgat, vensters, sluiting bovenaan en ellips komen overeen met de productfoto's; steenkleuren binnen enkele tinten.
- **Winkelwagen (v1, 03-12):** slide voegt via het eigen `product-form-component` de juiste variant toe. In v2 is de formulierlogica niet gewijzigd; op 04-12 is alleen de variant-ID na een kleurkeuze gecontroleerd, niet opnieuw een toevoeging.
- **Claimscan 04-12:** geen materiaal-, water- of steenwoord in bundel of klanttekst; "water" komt alleen voor in code-commentaar en in de editor-hulptekst die zo'n claim juist verbiedt. **05-12:** sectie, boot-JS en CSS opnieuw gescand: geen treffer. In de rest van `templates/index.json` (andere, bestaande secties) staan wel `claim_key: "waterproof"` en het producthandvat `diamond-link-bracelet-11-mm`; die zijn niet door deze sectie aangemaakt of gewijzigd.

## Afwijkingen van de brief

- Volledig 360° in plaats van een draaigrens (v1: 48°). De buitenkant van de sluiting is daardoor zichtbaar; die is **afgeleid** uit de foto's van de binnenkant, niet gefotografeerd.
- Lichtblauw water en zichtbare zon in plaats van het lege donkere veld.
- Studio: lichtere, contrastrijke wereldvaste studio in plaats van de donkere stripstudio.
- Tier B is een lichtere tier A (lagere DPR, kleinere cube, geen MSAA). Tier P (poster + volledige UI) werkt zonder 3D en zonder JavaScript.
- Geen AO-bake, geen druppels. Wel fonkeling op de stenen (v2) en de klik-glint op de sluitkast.

## Open (eigenaar)

1. Bekijken op een echte telefoon; daarna een publicatiekeuze. Dat is een aparte beslissing, en na publicatie volgt een schone live-controle.
2. **Waterclaim-poort uit de brief:** een armband die in water duikt kan als "waterbestendig" gelezen worden, en v2/v3 maken het water lichter, tropischer en dus nadrukkelijker. De sectie zelf zegt niets over water. Serhats claimkeuze van 22-08 (geaccepteerd risico) dekt copy; of ze ook dit beeld dekt, beslist hij.
3. Buitenkant van de sluiting en maten zijn afgeleid (d = 4 mm, 38/43 stenen, steek 1,02 d, sluiting 3,6 d). Een foto van de buitenkant of een schuifmaatmeting maakt ze hard.
4. Touch-ontwerp: één vinger draait pas vrij na een tik, zodat de pagina blijft scrollen. Als dat te verborgen voelt op een echte telefoon, is de knop 360° de plek om het zichtbaarder te maken.
5. **v3:** desktop-linkerrots tegen de titel (rots verder naar buiten, of titel iets naar rechts); posters wegen nu 102–156 KB (v2: 33–53 KB), dus LCP op traag mobiel nameten; levend water kost batterij, nameten op een echte telefoon of 30 fps en de 120 s-stop volstaan.
