# Ontwerpbrief: AURELIS DREMPEL, interactieve 3D-sectie

Status: **voorstel**. Er is niets gewijzigd in Shopify, in de thema-workspace of in de repo. De live productstand (14 varianten, Royal Blue op positie 7) is door het onderzoek gemeten op 2026-09-27; meet die opnieuw vlak voor publicatie.

**Basis.** De winnaar is "DREMPEL: AURELIS op de spiegelas" (jury 8,6 en 7,9). Daarop zijn geënt:
- uit DUIM: de mobiele duimzone, tier B zonder render target, posters uit de three-scene en de probe tijdens de entree;
- uit SLUITSTEEN: de klik-glint op de sluitkast, twee rimstrips, de gespiegelde steen-azimut en de swatch-tweedeling.

**Legenda.**
- [V] geverifieerd, met bron
- [M] gemeten
- [S] schatting
- [A] bouwaanname
- [U] ongeverifieerd
- [B] in deze brief beslist: kiest tussen de bronnen of wijkt ervan af

---

## 0. Opgeloste tegenstrijdigheden

| # | Kwestie | Bronnen | Beslist [B] en waarom |
|---|---|---|---|
| 1 | Pose | c1: 38° achterover · water: rechtop 15–20° · Seedance: liggend · DUIM: 35° | **Lusvlak φ′ = 30° boven horizontaal**, kalibratievenster 25–32°. De refs meten een ellipsverhouding van 0,41–0,43 (jury). Bij 30° geeft de spiegel sin 26° = 0,44 (= ref) en het object sin 34° = 0,56: de steentafels staan meer frontaal en er is meer draaimarge dan bij 21–25°. |
| 2 | Draaigrens | onderzoek ±90° · c1 ±75° · DUIM ±70° in het lusvlak | **Yaw rond de wereldverticaal, asymptoot ±65°, lineair tot ±50°.** Voor de hoogste achterpunten kijkt de spiegelcamera onder een effectieve elevatie van 9–11°. Met cos(yaw_lim) = tan(e_eff)/tan φ′ geeft dat een limiet van ≈70–74° (M-frame) [S, eigen afleiding]. 65° laat ≥5° marge en wordt afgedwongen met de magenta-test (§9). |
| 3 | Steenoptiek | geometrie: IOR 1,6 zonder dispersie · realtime: 2,20 met chroma | **Eén scalaire IOR van 1,60, dispersie 0**, 2 bounces met TIR plus reflectie op het bakje. Faalt de kalibratie, dan eenmalig naar 1,90. Plafond 2,0, nooit ≥ 2,15. |
| 4 | Posters | c1: Cycles · DUIM en jury: uit de three-scene | **Posters uit de three-scene**, 28 stuks (7 kleuren × 2 maten × 2 frames), zodat de overgang pixelgelijk is. Cycles blijft de ijk- en fidelity-referentie en levert geen posters. |
| 5 | Watertiers | c1: A/B/C/D met Reflector op B | **A** = Reflector 0,5× met hoogteveld · **B** = gespiegelde tweeling met analytische kringen (geen render target, geen HalfFloat) · **P** = poster. |
| 6 | Sectiehoogte | c1: vaste 75/128 · DUIM: clamp met setViewOffset | **Hoogte-vergrendeld kader.** Camera-afstand en verticale FOV liggen vast per frame; de breedte toont alleen meer of minder leegte. Mobiel clamp(560px, 166,67vw, 740px), desktop clamp(560px, 56,25vw, 780px). Zo is er geen setViewOffset nodig. |
| 7 | Steenaantal | 38/43 · 36/41 · 37 | **38 (17 cm) / 43 (19 cm)** als configparameter. De andere waarden gingen uit van een ongemeten steek. Verifiëren vóór publicatie. |
| 8 | Bodembotsing (Blender-proto) | proto: scharnier op het verkeerde niveau | **De scharnieras ligt in het vlak van de achterplaat** (straal R). De bakjes waaieren naar buiten, dus een botsing is uitgesloten. |
| 9 | Rust | c1: veer · SLUITSTEEN: eindeloze pendel · DUIM: terugkeer | **Geen autorotate, pendel of ademhaling.** Na 2,0 s terugveer naar yaw 0, daarna 0 GPU. |
| 10 | Kringen te laat in de spiegel | c1-risico | **2 simulatiestappen per frame** (≈100 mm/s) [S]. Zo breken de kringen het spiegelbeeld in de uitdempfase: de spiegel heelt als laatste. |
| 11 | Bloom/postprocessing | optioneel | **Uit.** Geen postprocessing-dependency. |
| 12 | Aantal armbanden | onderzoek: twee tijdens de wissel | **Altijd één object.** De wissel gebeurt onder water op 720 ms. |

---

## 1. De ene gedachte

**De waterlijn is tegelijk drempel en spiegelas.** Eén AURELIS-lus zweeft in de kijkhoek van de productfoto's boven zijn echte spiegelbeeld, in een leeg donker veld. Kies je, dan gaat de sluiting als laatste onder en komt ze als eerste terug.

Hoe dat terugwijst naar de merkkern:
- **LAST THING ON. FIRST THING FELT.** De sluiting (het laatste wat je aandoet) verdwijnt als laatste (≈570 ms) en breekt als eerste door (767 ms). Na het uitdempen volgt één glint op de gepolijste sluitkast, rond ≈1250 ms. De zin staat niet als tekst in beeld; hij zit in de regie.
- **"Majestueuze maar private drempel."** Majestueus: een grote, stille spiegelfiguur en een camera die nooit beweegt. Privé: geen decor, geen publiek, alleen het object.
- **De boog van de merkkern:**
  - nieuwsgierigheid: de entree-draai;
  - gecontroleerde spanning: de inademing en de val, en het oog dat sluit in de waterlijn;
  - keuze: sluiting eerst;
  - kalme voltooiing: de kringen dempen uit, de spiegel heelt en de symmetrie keert terug.
- **Luid in beeld, stil in bewering.** De UI toont alleen naam, prijs, kleurnaam en maat. Er is geen beschrijving en geen materiaalwoord. De optiek is begrensd en de glints zijn schaars.
- **Ongemarkeerd.** Er staat geen logo of merkteken op het juweel of in de scene.
- **Ritueel (voorstel).** Het mechanisme wordt nooit geanimeerd. Een klikgeluid komt er alleen met een echte opname van de AURELIS-sluiting, standaard uit, in fase 2.
- **Substitutietoets.** Een sneaker of parfumfles heeft geen gesloten lus die met zijn spiegelbeeld een sluitend oog vormt, en geen sluiting die als laatste onder- en als eerste bovenkomt. De sectie draagt de kern zolang pose en sluiting-eerst behouden blijven.

**Rol van Blender.** Een browser kan geen Cycles draaien. Blender levert:
- de exacte geometrie (GLB);
- gebakken AO;
- de fysisch correcte ijkrender (Cycles);
- de zij-aan-zijvergelijking met de productfoto's.

"Zo realistisch mogelijk" betekent online: exacte geometrie, gekalibreerde PBR, een eigen fysieke steentrace, echte planaire reflectie en een golfsimulatie.

---

## 2. Compositie, camera, licht, omgeving, palet

### 2.1 Assen en pose
- **Horizontale as.** De waterlijn ligt exact op 50% van de sectiehoogte: de camera mikt op het waterpunt onder het lusmidden. Ook de CSS-haarlijnen staan op 50%.
- **Verticale as.** Het symmetrievlak van de lus bij yaw 0, op 50% van de breedte.
- **Pose.** Een gesloten lus, lusvlak 30° boven horizontaal, achterover gekanteld. Dat geeft:
  - de voorste boog laag en het dichtst bij het water;
  - de achterste boog hoog, van binnen gezien (achterplaten met rond lichtgat);
  - de sluiting gecentreerd op 12 uur van de achterboog, als hoogste punt.
- **Wereldtransform.** M = T(lusmidden) · Ry(yaw) · Rx(−30°) · lus. Yaw draait rond de wereldverticaal; hoogtes veranderen dus niet bij draaien.
- **Zweefhoogte.** Het laagste punt ligt 12 mm boven het water.
- **Verticale extent** H = 2·R_uit·sin φ′ + w·cos φ′: 19 cm ≈ 37,5 mm, 17 cm ≈ 34,3 mm [S].
- **Symmetrie van de schakels.** Spiegelsymmetrisch rond de verticale as: N = 38 geeft vooraan een naad op de as, N = 43 een steen op de as.
- **Spiegel.** Het spiegelbeeld is fysiek ≈20% platter (sin 26° tegen sin 34°). De symmetrie is exact in as en positie, niet in pixelvorm. Dat is een bewuste keuze voor realisme.
- **Leegte.** Verder niets in beeld: geen blad, rots, horizon of deeltjes.

### 2.2 Camera
- **Lens en eenheden.** `PerspectiveCamera(22°, aspect, 0.005, 3)`, eenheden in meters, roll 0, elevatie 4° boven het doelpunt. Bij 4° reflecteert water volgens Schlick ≈70% [S, wateronderzoek].
- **De camera beweegt nooit.** Alle beweging zit in het object en in het water.
- **Hoogte-vergrendeld.** Afstand en FOV liggen vast per frame; `camera.aspect = w/h` verandert alleen de horizontale leegte.

| Frame | Gebruik | Referentie | Lus 19 cm | Afstand [S] | Camerahoogte |
|---|---|---|---|---|---|
| M | < 1024 px | 375×625 (3:5) | 60% van de breedte = 225 px (3,31 px/mm) | ≈0,49 m | ≈34 mm |
| D | ≥ 1024 px | 1280×720 (16:9) | 50% van de hoogte = 360 px (5,29 px/mm) | ≈0,35 m | ≈24 mm |

- **Vaste constanten.** d_M en d_D worden in bouwstap F3 eenmalig gefit en als camera-JSON vastgelegd. Blender en de posterpagina gebruiken dezelfde JSON.
- **Blender-pariteit.** `sensor_fit` VERTICAL met een lens voor 22° verticaal, en `clip_start` 0,001. De standaard 0,1 knipt het model weg [M].
- **17 cm** staat in hetzelfde kader ≈10% kleiner. Het maatverschil wordt eerlijk getoond.

### 2.3 Licht (alleen image-based; geen punctuele lichten, geen schaduwmaps)
Een procedurele stripstudio in het RoomEnvironment-patroon (Scene met emissieve boxen) [V: r186 RoomEnvironment.js], spiegelsymmetrisch rond het verticale middenvlak. Alles is neutraal wit.

| Strip | Positie | Maat | Radiantie |
|---|---|---|---|
| 2 verticale zijstrips | azimut ±55°, elevatie 10°, afstand 3 m | 0,15 × 1,2 | 12 |
| Bovenstrip ("latei") | langs de lus-as | – | 8 |
| 2 rimstrips (SLUITSTEEN) | azimut 180 ± 12°, elevatie 5° | 0,10 × 1,0 | 4 |
| Frontfill | – | – | 0,4 |
| Wanden | – | – | 0,005, neutraal |

- De rimstrips geven Silver-tone / Black een silhouetrand.
- De bovenstrip maakt de sluitkast in rust het helderste metaalvlak.
- **Nooit gekleurd licht**, ook niet #d65543: dat kleurt Clear-stenen en misleidt over de colorway.
- **Tone mapping:** `NeutralToneMapping`, exposure 1,0 (bijstellen tussen 0,9 en 1,15) [V: sinds r162, constante 7 in r186]. Blender-look-dev in de view "Khronos PBR Neutral" [M: lokale OCIO-config].
- **Waterglans** (alleen in de watershader): analytisch licht op elevatie 24° achter het object, exponent 180, sterkte 0,6. Op vlak water is de bijdrage praktisch nul; alleen golfhellingen van ≈10° vangen het. Kringen verschijnen zo als zilveren haarlijnen.
- **Glints:** instanced sprites met drempel `pow(…,300)·hash`, maximaal 3 tegelijk. De steen-azimut (0–45°) is gespiegeld per paar k ↔ N−1−k, dus ook de fonkeling licht in rust symmetrisch op.

### 2.4 Omgeving en water
- **Leegte = waterlichaam = #05080b**, één kleur zonder naad. Ook de CSS-achtergrond van de sectie en de posters is #05080b.
- **Water tier A:** zie §7.5. Het watervlak loopt door tot voorbij de camera, omdat het spiegelbeeld bij 4° pas 0,13–0,31 m vóór het object ontstaat [M].
- **Fade naar #05080b na tone mapping:**
  - achter het object over z −0,03 → −0,11 m;
  - aan de zijkanten over |x| 0,10 → 0,16 m.
  Zo is er geen horizon: de wiskundige horizon ligt ≈4° boven het midden, achter het object.
- **In rust** geen wind, rimpels, mist of deeltjes.

### 2.5 Palet

**Metaal** (lineaire startwaarden; kalibreren op de mediaan van de render, nooit de hex als albedo invullen):

| Metaal | Startwaarde (lineair) | Doel-middentoon |
|---|---|---|
| Silver-tone | (0,88; 0,89; 0,91) | #B8B7B4–#C1BCBB |
| Gold-tone | (1,00; 0,77; 0,34) | #DDBC83 |

**Stenen** (Beer-Lambert per mm padlengte):

| Positie | Colorway | uAbsorb (R, G, B) | Doelmediaan |
|---|---|---|---|
| 1 | Gold-tone / Clear | 0 | kleurloos; niet tinten, de goudzweem komt uit het bakje |
| 2 | Silver-tone / Black | (8, 8, 8) | #1C1C1B; alleen oppervlaktereflectie plus rimrand |
| 3 | Silver-tone / Red | (0,2; 2,5; 2,2) | #62090D |
| 4 | Silver-tone / Ice Blue | (0,6; 0,15; 0,05) | #1C87A9 |
| 5 | Silver-tone / Green | (1,8; 0,2; 1,6) | #085732 |
| 6 | Silver-tone / Clear | 0 | kleurloos |
| 7 | Silver-tone / Royal Blue | (2,4; 1,2; 0,1) | #0E2153 |

**UI:**
- Tekst: primair #eef0f2, secundair #aab0b7, gedempt #6a7078.
- Chips: rgba(8,11,15,.62) met rand rgba(255,255,255,.14).
- As-haarlijnen: rgba(255,255,255,.08).
- **Accent #d65543 uitsluitend in de UI:** de ring van de actieve swatch, de rand van de actieve maat, de slide-handle en -vulling, en de focusring.

**Swatch-chip (tweedeling):**
- buitenring van 3 px in de metaaltoon: #C1BCBB, of #DDBC83 voor positie 1;
- binnenstip in de steen-mid (tabel hierboven);
- Clear: #E9ECEF met een binnenhaarlijn van 1 px rgba(0,0,0,.25);
- Black: #1C1C1B met een binnenhaarlijn van 1 px rgba(255,255,255,.18).

---

## 3. Wisselchoreografie (19 cm; y_b = hoogte van het laagste punt boven het water, in mm)

| t (ms) | Gebeurtenis |
|---|---|
| **0** | **Commit, zonder op het beeld te wachten:** hidden `variantId`, `aria-checked`, kleurregel en prijs, aria-live-melding. De accentring rond de chip sluit zich (stroke-dashoffset, 240 ms, easeOutCubic). Draaien is vergrendeld; een lopende traagheid bevriest op de huidige yaw. |
| 0–100 | Inademing: y_b 12 → 13,5 (easeOutSine). |
| 100–300 | Val: 13,5 → 0, ease-in kwadratisch. Contactsnelheid 135 mm/s. |
| **300** | Eerste contact: de voorste middensteen op de as. Hoogteveld-impuls 0,35 mm, r 4 mm. Maximaal 12 lage, brede spatdruppels, elk ≤ 6 mm hoog. |
| 300–600 | Onderdompeling tot y_b = −(H+5) = −42,5, bijna constante snelheid 135 → 148 mm/s (netto ≈ +0,04 m/s²; waterweerstand). Solve de versnelling per maat zo dat y_b(600) = −(H+5); bij 17 cm licht vertragend. Elke kruisende zetting prikt het hoogteveld op haar eigen plek. |
| ≈440 | Money frame: de bovenhelft en het spiegelbeeld vormen samen één gesloten ellips op de as. Het oog sluit. |
| **≈570** | LAST THING ON: de sluiting kruist als laatste, op de as. |
| 600–767 | Niets boven water. Alleen kringen en terugvallende druppels. |
| **720** | Wissel: colorway-uniforms (metaal en absorptie). Bij een maatwissel ook N en R, plus herberekende instance-matrices. Yaw → 0. Het object zit dan > 5 mm diep en is onzichtbaar. |
| 720–1200 | Opkomst B: y_b(t) = 13,2 − ½a(1,2 − t)². Kies a zo dat de sluitingstop op 767 kruist: 19 cm a ≈ 0,54 m/s², 17 cm ≈ 0,51 m/s² [S]. Start op 720 met y_b ≈ −49 (verborgen). |
| **767** | FIRST THING FELT: de sluiting breekt als eerste door, op de as. Impuls −0,25 mm, 2 druppels. |
| ≈855 | Money frame opnieuw, nu stijgend. |
| ≈980 | De voorste middensteen komt als laatste vrij. |
| 980–1600 | Maximaal 6 nadruppels van de laagste stenen. Elke landing (≈200 ms valtijd) prikt 0,12 mm, r 1,5 mm. |
| **1200** | Apex (1,2 mm boven de rusthoogte). Draaien weer vrij. |
| 1200–1450 | Kritisch gedempt uitzakken naar 12,0. |
| ≈1250 | Klik-glint: de highlight van de bovenstrip glijdt over de gepolijste sluitkast. Eén sprite erop: 180 ms stijgen, 400 ms uitdoven, intensiteit ≤ 0,8. Dit is de enige glint tussen 1200 en 1800. |
| ≈1300–3000 | De kringen bereiken het spiegelbeeld (0,13–0,31 m vóór het object) en breken het. Ze dempen uit met 0,40 per seconde. De spiegel heelt als laatste. |
| stop | De renderloop stopt zodra max\|h\| < 0,02 mm en er geen druppels meer leven. |

Kruisingstijden zijn voorspeld [S]. Meet ze in het prototype met `getLog()` en stuur bij op de ankers 300 / ≈570 / 767 / ≈980.

**Snel hertikken**
- Vóór 720 wordt alleen de laatste keuze op 720 toegepast (retarget).
- Na 720 gaat alleen de laatste keuze in de wachtrij. Die start op 1200 met een nieuwe duik; het uitzakken vervalt.
- De winkelwagen volgt altijd de laatste tik.

**Andere tikken**
- **Actieve swatch opnieuw:** alleen een knik van 1,5 mm (120 ms op, 200 ms neer), geen duik.
- **Tik op de armband:** doet niets.
- **Maatwissel:** dezelfde duik; op 720 veranderen N en R.
- **Na succesvol toevoegen:** één rustige kring onder het lusmidden (0,2 mm, r 6 mm). De sluiting beweegt niet.

**Entree** (eenmalig, eerste keer in beeld)
- 0–300: canvas-fade over de identieke poster.
- 400–1100: yaw 0 → +18° (easeInOutSine).
- 1100–1900: → −10°.
- 1900–2800: → 0°, kritisch gedempt.
- Totaal 2,4 s automatische beweging. Dat blijft onder 5 s, dus WCAG 2.2.2 vraagt geen pauzeknop.

**Reduced motion**
- Geen entree, duik, kringen of druppels.
- Een wissel is een exposure-dip 1,0 → 0,2 in 125 ms, dan de wissel, dan → 1,0 in 125 ms.
- Handmatig draaien kan, zonder traagheid of terugveer; Home zet terug.

---

## 4. Interactie

**Stage en gesten**
- De stage is een aparte transparante laag die **alleen het vrije vak** bedekt (maten in §5). Een drag rond de knoppen draait dus nooit.
- CSS: `touch-action: pan-y pinch-zoom`, `user-select: none`, `-webkit-touch-callout: none`.
- **Nooit OrbitControls.** Die zet in r186 `touchAction='none'` [V: OrbitControls.js r.508].
- Passieve listeners. Nergens `preventDefault` op move, geen wheel-handler.
- Rotatie start pas bij |dx| ≥ 8 px én |dx| ≥ 1,5·|dy|. Daarna volgt `setPointerCapture`.
  - Is de beweging overwegend verticaal, dan laat de stage los en scrolt de pagina.
  - `pointercancel` betekent dat de browser het gebaar overnam: stoppen zonder fling.

**Draaien**
- Gevoeligheid: 150° per stagebreedte (mobiel ≈0,4°/px).
- Grens: getoond = sign · (50 + 15·tanh((|yaw| − 50)/15)), met asymptoot ≈65°.
- Traagheid: τ = 0,4 s, maximaal 8 rad/s.

**Rust**
- Na 2,0 s zonder input (en zonder focus) veert de lus kritisch gedempt terug naar yaw 0 (ω = 6 rad/s, ≈0,8 s). Daarna is de state STIL en wordt er niets gerenderd.
- Symmetrie is de ruststand: je mag haar verstoren, zij keert terug.

**Toetsenbord en schermlezer**
- Stage: `tabindex=0`, `role=slider`, `aria-label="Rotate bracelet"`, `aria-valuemin=-65`, `aria-valuemax=65`, `aria-valuenow`, `aria-valuetext` (bijvoorbeeld "Turned 30° left").
- Pijl links/rechts ±15° (met Shift ±45°), binnen de grens. Home = 0. `preventDefault` alleen voor die toetsen.
- Bij focus is de terugveer uit.
- Focusring: 2 px #d65543, offset 4, alleen bij `:focus-visible`.

**Kleur en maat**
- Native radio's in een fieldset: 7 kleuren, gekoppeld op POSITIE 1–7 zoals in Ravine, en 2 maten. Pijltjes binnen de groep volgen dezelfde retarget-regels.
- Uitverkocht: de chip blijft kiesbaar voor het beeld, op .55 met een diagonale haarlijn; de slide staat uit met label "SOLD OUT".
- Niet gekoppeld: `aria-disabled`, 30% opacity.
- Een deeplink `?variant=` bepaalt de startkleur en -maat van poster en scene.

**Slide-to-add**
- Ongewijzigde Ravine-logica: eigen track, `setPointerCapture` op de handle, voltooien via `form.requestSubmit()` van het thema-formulier.
- De handle is een `<button>`; Enter of Space voegt toe.
- Een single-pointer-alternatief voor WCAG 2.5.7 staat open als QA-punt.
- Het formulier wacht nooit op een animatie.

**Render-states:** STIL | ENTREE | DRAG | TRAAGHEID | VEER | WISSEL | NAGOLF.
- `setAnimationLoop(tick)` draait alleen buiten STIL, terwijl de sectie in beeld is (IntersectionObserver, rootMargin 0) en het tabblad zichtbaar is (`visibilitychange`).

---

## 5. UI bovenop de scene (de sectie is het beeld; canvas en poster inset 0; overlay als sibling met `pointer-events:none`, alleen bedieningselementen op `auto`)

### 5.1 Mobiel (< 1024 px), referentie 375 × 625

**Sectie**
- `--h: clamp(560px, 166.667vw, 740px)`, `height: var(--h)`, `overflow: hidden`, achtergrond #05080b.
- Voorbeelden: 320 → 560, 375 → 625, 390 → 650, 430 → 717, ≥ 444 → 740.

**Poster:** `height: 100%; width: auto; left: 50%; transform: translateX(-50%)`. Hoogte-vergrendeld, identiek aan de camera.

**Scene-ankers** (schalen met --h/625):

| Anker | Waarde |
|---|---|
| Waterlijn | y 312,5 |
| Object 19 cm | y ≈136–273, x 75–300 |
| Spiegelbeeld | y ≈353–464 |
| 17 cm | 204 px breed, top y ≈148 |
| Steen | ≈13 CSS-px (26–39 device-px; refs 38–43) |

**Sluiers** (`pointer-events: none`)
- boven: 0–120 px, rgba(5,8,11,.80) → 0;
- onder: 430 px tot de onderrand, 0 → rgba(5,8,11,.88). Alleen de uiterste reflectie van de sluiting valt eronder, nooit het object.

**Bovenblok** (gecentreerd, gutter 16 px)
- y 16–38: `product.title`, `clamp(15px, 4.5vw, 17px)`/22, gewicht 500, één regel. Geen aparte eyebrow, want de titel bevat AURELIS al.
- y 42–58: prijs 13 px `tabular-nums` + " · " + colorwaywaarde 10 px, kapitalen, .16em, #aab0b7 (live).

**As-haarlijnen** (1 px, y 312,5, `aria-hidden`): x 16–60 en x 315–359.

**Stage:** `top: 64px; bottom: 159px; left: 0; right: 0`. Geen enkel UI-element erin.

**Onderblok** (vanaf de onderkant, padding-bottom 18)
- **Swatches** (y 471–511 bij 625):
  - 7 raakcellen van `min(44px, (100% − 24px)/7)` × 40, gap 4, samen 332 px (x 21,5–353,5);
  - chip Ø22 (metaalring 3 px, steenstip Ø12);
  - actieve ring Ø30, 1,5 px #d65543;
  - positie 4 (Ice Blue) ligt exact op de as: drie links, drie rechts;
  - labels visueel verborgen; de naam staat bovenaan.
- **Maten** (y 517–553): 2 pills van 72 × 36, gap 8 (x 111,5–263,5), 11 px kapitalen .12em.
  - Actief: rand 1 px #d65543.
  - Inactief: rand rgba(255,255,255,.24), tekst #aab0b7.
- **Slide** (y 561–605):
  - track 343 × 44, radius 22, rgba(8,11,15,.78), rand 1 px rgba(255,255,255,.14);
  - handle 36 × 36 op 4 px inset, #d65543, pijl 13 px;
  - label 10 px kapitalen .2em (bestaande thematekst); vulling in het accent op 85%.
- **Status:** visueel verborgen, `aria-live="polite"`.

**Chips:** op tier A mag `backdrop-filter: blur(10px)`; op B en P een solide rgba(8,11,15,.78).

**Degradatie per hoogte**
- **Bij 560 px hoogte:** de figuur schaalt ×0,896 (waterlijn 280); de onderste ≈9 px van het spiegelbeeld vallen onder de swatchrij.
- **Bij krappe hoogte** (< 580 px), of bij een titel van 2 regels: de prijs verhuist naar het slide-label: "SLIDE TO ADD · €39,99".

**Tier P:** pil "View in 3D" van 120 × 32, gecentreerd op y ≈420 (donkerste water). Alleen als 3D kan maar niet automatisch start.

**Tablets (445–1023 px):** hoogte 740; de UI-blokken zijn gecentreerd op maximaal 420 px breed. Aan de zijkanten is alleen leegte.

### 5.2 Desktop (≥ 1024 px), referentie 1280 × 720

**Sectie:** `--h: clamp(560px, 56.25vw, 780px)`; poster uit het 21:9-frame, hoogte-vergrendeld, gecentreerd.

**Scene-ankers** (1280 × 720):

| Anker | Waarde |
|---|---|
| Waterlijn | y 360 |
| Lus 19 cm | x 460–820 |
| Object | y ≈78–297 |
| Spiegelbeeld | y ≈424–600 |
| Steen | ≈21 px |

**Stage:** x 50% ± (0,25·--h + 60 px) = x 400–880, y 40–680. Cursor `grab`, en `grabbing` tijdens het slepen.

**Vleugels** (verankerd aan het midden, gespiegeld)
- Buitenrand = 50% ∓ (0,25·--h + 72 px).
- Breedte `clamp(260px, 50% − 0.25·var(--h) − 96px, 340px)`, minimaal 24 px tot de schermrand.
- Bij 1280: links x 48–388, rechts x 892–1232. Bij 1024: 272 px breed.

**Linkervleugel** (identiteit; rechts uitgelijnd naar de lus):
- boven de as (onderkant op y 346): titel `clamp(24px, 2.6vw, 36px)`/1,08, gewicht 500, maximaal 2 regels; 10 px daaronder de colorwayregel 12 px kapitalen .18em #aab0b7;
- onder de as (bovenkant op y 374): prijs 20 px `tabular-nums`; optioneel een korte tekst uit een sectie-instelling (14/1,5, maximaal 46ch, standaard leeg, alleen over zichtbare constructie). **Nooit `product.description`.**

**Rechtervleugel** (keuze; links uitgelijnd naar de lus):
- boven de as (y 304–346): 7 swatch-cellen van 42 × 42, gap 7 (samen 336), chip Ø26, actieve ring Ø34; tooltip met de kleurnaam 11 px, 8 px boven de chip;
- onder de as:
  - maatlegende 11 px (y 374–388);
  - maten 2 × 80 × 40, gap 8 (y 396–436);
  - slide 340 × 52, radius 26, handle 44 (y 448–500);
  - status 12 px #aab0b7 (y 508–524).

**Haarlijnen** op y 360: van de buitenrand van elke vleugel tot 40 px vóór de lus.

**Geen sluiers:** de vleugels liggen op leegte. Contrast #eef0f2 op #05080b ≥ 7:1.

---

## 6. Bouwspec van de armband (parametrisch in d, geschaald op d = 4,00 mm)

**Harde lock (gemeten, [M]):**
- vierkant bakje w ≈ 1,00 d;
- 4 eigen pootjes per steen, niet gedeeld met de buren (per naad twee pootjes, ±0,4 d uit elkaar);
- kogelkop Ø 0,17 d (0,16–0,18), middelpunt op straal 0,49 d onder 45°;
- vlakke achterplaat met een rond, gecentreerd lichtgat Ø 0,27 d (0,23–0,30);
- rechthoekige vensters alleen in de twee bandrand-wanden;
- scharnier aan de achterkant: in gesloten stand haarfijne achterplaatnaden en een voorste spleet van ≈0,13 d op rondisthoogte;
- sluiting ≈ 3,6 d, bestaande uit raamarmen, een centrale gepolijste kast met scharnierrollen aan beide kanten en een kleine middenknokkel bovenaan;
- **nergens een logo of gravure.**

**Steen (ronde briljant, flat-shaded, 57 facetten + 16 rondistvlakken ≈ 110 tris [M]):**

| Maat | Waarde |
|---|---|
| Ø | 1,00 d [O] |
| Tafel | 0,53–0,56 d [G] |
| Kroonhoek / kroonhoogte | 34,5° / ≈ 0,16 d [G] |
| Rondist | 0,02–0,03 d [O] |
| Paviljoenhoek / paviljoendiepte | 40,75° / 0,43 d [O, standaard] |

- De hoeken zijn visuele parameters, geen materiaalclaim.
- Het rondistvlak ligt op de bovenrand van het bakje, hooguit 0,03 d erboven.

**Zetting (doel ≤ 450 tris):**
- buitenmaat 1,00 × 1,00 d; verticale hoekradius 0,08 d; achterplaat met afschuining 0,03 d [G];
- hoogte van achterplaat tot bovenrand 0,75 d, totaal tot kroontop 0,95 d [G];
- wand 0,07 d, plaat 0,08 d [O];
- **zitting (bearing) [A]:** 45°-afschuining van 0,07 d aan de binnenkant van de rand. De steen (Ø = w) rust op de rand en het paviljoen komt vrij van de binnenwanden. Validatie: overlap steen/zetting = 0. Het Blender-proto stak de rondist door de wand; dat mag niet meer.
- **pootjes:** draad Ø 0,12 d, rijzend vanaf de binnenhoeken (≈ 0,60 d van de as); kop Ø 0,17 d op r 0,49 d / 45°, ≈ 0,08 d boven de rondist;
- **vensters:** ≈ 0,55 w × 0,35 d onder de rand, alleen in de bandrand-wanden [G]. De scharnierwanden zijn dicht [O].
- **zichtbaar beslag:** een middenlipje van 0,2 d breed en 0,1 d dik in de voorste spleet, en kleine knokkels op de bandranden bij de achterplaatnaden [O].

**Scharnier en ring:**
- de scharnieras loopt parallel aan de bandbreedte, in het vlak van de buitenzijde van de achterplaat, op de gedeelde rand van twee buurbakjes;
- vlakke steek p = 1,02 d [G, bereik 0,93–1,07];
- buigen kan alleen met de stenen naar buiten.
- **Ringsluiting** (Python en JS identiek, bisectie): N·2·asin(p/2R) + 2·asin(Lc/2R) = 2π. De sluiting is een rechte, starre koorde, gecentreerd op 12 uur; de schakels liggen symmetrisch rond haar.

| Maat | N | R | Hoek per schakel |
|---|---|---|---|
| 17 cm | 38 | 27,02 mm | 8,66° |
| 19 cm | 43 | 30,26 mm | 7,73° |
| referentie | 41 | 28,96 mm | – |

- Controle: de omtrek van de scharnierlijn is 2π·30,26 = 190,1 mm, gelijk aan de nominale lengte.
- Buitendiameter: 19 cm ≈ 68,1 mm, 17 cm ≈ 61,6 mm.

**Sluiting (≤ 4k tris):**
- opbouw: raamarm 1,0 d | knokkel 0,2 | kast 1,4 (1,3–1,75) | knokkel 0,2 | raamarm 1,0;
- raamarmen: open kader over de volle bandbreedte, staaf 0,13 d, bovenstaven schuin naar een middenknokkel van Ø 0,2 d;
- kast: vlak en gepolijst, 0,55–0,70 d hoog, radiaal 0,6–0,7 d [O].
- **De buitenkant is ongedocumenteerd.** Modelleer haar gesloten en sober, markeer haar in de debugbuild met het materiaal `VEYR_Undoc`, en zorg dat ze nooit in beeld komt.
- **Beugel:** een eigen object `VEYR_ClaspLatch` met eigen pivot, statisch. Welk deel omklapt, is onbekend: nooit animeren.

**Nog onzeker (vóór publicatie hard maken):**
- d, N per maat, p, Lc en de zettinghoogte;
- alles onder ≈ 0,05 d (0,2 mm): wanddikte, lipje, vensterranden, staafdikte van de sluiting;
- de buitenkant van de sluiting en de onderste bandrand.

De refs zijn onderling inconsistent en waarschijnlijk CGI. Eén goedkope stap maakt het geschatte hard: vraag de leverancier naar steen-Ø, steenaantal per maat, sluitinglengte en zettinghoogte, of meet met een schuifmaat (€0–10).

---

## 7. Technische stack

### 7.1 Blender: `veyr_aurelis_build.py` (Blender 5.2.2 LTS [M])

Aanroep: `blender -b --factory-startup --python veyr_aurelis_build.py -- <outdir> --d 4.0 --p 1.02 --lc 3.6 --n17 38 --n19 43 --phi 30`

Functies:
- `reset_scene` via `read_factory_settings(use_empty=True)`. Eenheden: meters.
- Meshes `VEYR_Stone`, `VEYR_Setting`, `VEYR_Clasp` en `VEYR_ClaspLatch`, in een linklokaal frame:
  - oorsprong in het midden van de buitenzijde van de achterplaat;
  - X langs de keten, Y langs de bandbreedte (scharnieras), Z naar buiten;
  - scharnierassen op x = ±p/2, z = 0.
- Materialen `VEYR_Metal` en `VEYR_Stone`. De namen zijn het contract met JS; Principled alleen voor Cycles.
- Bevels gebakken met `bmesh.ops.bevel` (1–2 segmenten, alleen buitenhoeken en bovenrand) [M: werkt in 5.2].
- `solve_ring`: dezelfde formule als in JS, met output `ring_17.json` / `ring_19.json` voor de pariteitstest.
- Volledige armband uit gelinkte duplicaten, alleen voor de Cycles-renders.
- **AO naar vertexkleur:** een color attribute "AO", daarna `bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')` [M: enum-items lokaal gelezen; het gedrag zelf is niet getest].
- **`validate()`:**
  - tri-tellingen;
  - manifold-check;
  - overlap steen/zetting = 0 (BVHTree-overlap);
  - koorde aan de achterplaat ≥ w (geen botsing);
  - spleet op rondisthoogte 0,11–0,14 d;
  - N en namen.
- **Export**, alleen de onderdelen:
  ```
  bpy.ops.export_scene.gltf(filepath, export_format='GLB', use_selection=True,
    export_apply=False, export_yup=True, export_materials='EXPORT',
    export_normals=True, export_texcoords=False, export_tangents=False,
    export_vertex_color='NAME', export_vertex_color_name='AO',
    export_cameras=False, export_lights=False, export_animations=False,
    export_draco_mesh_compression_enable=False, export_meshopt_compression_enable=False)
  ```
  - Parameternamen via RNA-introspectie in 5.2.2 [M]. `export_vertex_color` kent MATERIAL/ACTIVE/NAME/NONE [M]; of NAME exact COLOR_0 oplevert, is [U].
  - Een debugvariant `-undoc.glb` bevat `VEYR_Undoc` op de −Y-bandrandwand en op de buitenkant van de sluiting.
- **5.x-valkuilen [V, release notes]:**
  - `scene['cycles']` geeft een KeyError;
  - `media_type` vóór `file_format` zetten;
  - `Material.use_nodes` is deprecated;
  - de engine-ID is `BLENDER_EEVEE`;
  - `clip_start` 0,001 [M].
- **Tweede script `veyr_aurelis_ref.py`** (Cycles op de GTX 1060 via CUDA/OPTIX [M]):
  - (a) de fotopose van ref-02 t/m 08 tegen #EBE7E4, voor de fidelity-vergelijking en de kleurkalibratie;
  - (b) de DREMPEL-pose met dezelfde stripstudio en camera-JSON, als ijkbeeld voor het web.

### 7.2 GLB
- Eén bestand `veyr-aurelis-link-v1.glb`: steen, zetting, sluiting en beugel, 0 texturen, AO als vertexkleur.
- Doel ≤ 40 KB [S; het proto woog 35 KB voor 37 instances [M]].
- **Geen compressie:** de meshopt-decoder (29 KB) weegt meer dan wat hij bespaart. Geen Draco, geen KTX2 (breken bovendien in een bundel [V]).
- Geen `EXT_mesh_gpu_instancing` nodig: de ring wordt in JS gezet.

### 7.3 three.js
- **Pin `three@0.186.1`** [V: npm, 2026-09-24]. WebGLRenderer (WebGL2).
- `GLTFLoader` en `GPUComputationRenderer` uit addons.
- Een eigen kopie van `Reflector.js` (MIT, licentiekop behouden).
- Geen postprocessing.
- Renderer: `antialias` alleen op tier A bij DPR < 2, `alpha:false`, `powerPreference:'high-performance'`, `toneMapping = NeutralToneMapping`, `localClippingEnabled = true`.
- Eerste frame via `renderer.compileAsync(scene, camera)` [V: WebGLRenderer.js r.1515].
- **Armband:**
  - drie InstancedMeshes (stenen, zettingen, beugel) plus de sluiting als gewone mesh;
  - matrices uit `solve_ring`, identiek aan Python binnen 1e-6;
  - instance-index k spiegelsymmetrisch geordend;
  - instance-attribuut `aAz` met gespiegelde steen-azimut.

### 7.4 Materialen

**Metaal: `MeshStandardMaterial`**
- metalness 1, roughness 0,12 (0,08–0,16);
- kleur per §2.5;
- `vertexColors: true` (AO werkt als specular occlusion) [A];
- `scene.environment = pmrem.fromScene(studio, 0, 0.1, 100, {size:256}).texture` [V: signatuur r186].

**Steen: eigen `ShaderMaterial({ glslVersion: GLSL3, clipping: true })`** [V: `ShaderMaterial.clipping` bestaat in r186]
- **Uniforms:**
  - `uPlanes[≤73]` (vec4, lokaal, naar buiten), bij het laden uit de steenmesh gehaald;
  - `uEnv`: CubeCamera-cube 256, HalfFloat met mips, eenmalig. Budget 128. Fallback UnsignedByte met radiantie ÷16 en ×16 in de shader.
  - `uIor = 1.60`;
  - `uBounces`: 2 (A) / 1 (B);
  - `uAbsorb` per colorway;
  - `uCupTint` = metaalkleur, `uCupRefl = 0.6` [A: gepolijste binnenkant];
  - `uMirror = ±1` (tweeling);
  - `uWaterY`, `uBody`.
- **Pad per fragment:**
  1. Schlick-Fresnel. F0 = 0,053 bij n = 1,6.
  2. Eén env-tap voor de oppervlaktereflectie.
  3. Breking naar binnen.
  4. Analytische exit-trace tegen de vlakken, met TIR via `reflect()`.
  5. Uittreden via de kroon: env-tap. Uittreden via paviljoen of rondist: spiegel op het vlak van het bakje × `uCupTint·uCupRefl`, dan env-tap.
  6. Beer-Lambert `exp(−uAbsorb·L)`.
  - Dat zijn 2 env-taps, geen chroma.
- Bij IOR 1,6 geeft het eerste paviljoenfacet TIR (40,75° > kritieke hoek 38,7°) en lekt het tweede (32,25°). De reflectie op het bakje vangt dat op, zoals in het echte product [S, eigen berekening].
- Mip-bias tegen shimmer: `lod = clamp(log2(max(length(fwidth(vPosL))·K, 1)), 0, 3)`.
- Onder water: fade naar `uBody` over 5 mm.

**Glints:** één InstancedMesh met quads, additief, 1 draw call.

**Waterlijn op alle juweelmaterialen:**
- `clippingPlanes = [new Plane(new Vector3(0,1,0), 0.005)]` (houdt y ≥ −5 mm);
- via `onBeforeCompile` een fade naar #05080b over 5 mm diepte;
- boven water 100% dekkend en scherp;
- **geen `transmission`**: de transmissiepass loopt per camera, dus de spiegelcamera verdubbelt hem [V].

### 7.5 Water

**Tier A**
- Reflector-kopie met `multisample: 0`, render target 0,5 × canvas × DPR, `clipBias` 0. Het render target is hard HalfFloat [V: Reflector.js r.101].
- Eigen shader met de verplichte uniforms `color`, `tDiffuse`, `textureMatrix`. **Schrijf altijd naar `water.material.uniforms`**, want Reflector kloont ze [V].
- Geometrie: `PlaneGeometry(0.6, 1.2)`, `rotation.x = −π/2`, z van −0,3 tot +0,9.
- Shaderkern:
  - n uit de hoogteveld-gradiënt;
  - `F = 0.02 + 0.98·(1 − n·V)^5`;
  - reflectie-uv + n.xz·0,35;
  - `col = mix(uBody, refl, F)` + waterglans;
  - fades (§2.4) pas **na** `tonemapping_fragment`.
- **Hoogteveld:** `GPUComputationRenderer(256, 460)`, HalfFloat [V: API r186].
  - Domein x ±0,15, z −0,12…+0,42 m, cellen ≈ 1,17 mm.
  - **2 vaste stappen per frame (120 Hz), damp 0,9925 per stap** (= 0,985 per 1/60 s). Golfsnelheid ≈ 100 mm/s [S, afgeleid uit 50 mm/s bij 60 Hz].
  - Kruisingsdetectie per schakel: tekenwissel van de wereld-y van het laagste punt.
  - |h| ≤ 1 mm; een piek van 2,7 mm gaf strepen [M].

**Tier B**
- Tweelinggroep met `scale.y = −1` rond het water, gedeelde geometrie en gekloonde materialen. three keert de windingsvolgorde zelf om [V].
- Clip: `Plane((0,−1,0), 0)`.
- **Env-correctie** [S, afgeleid, niet getest]:
  - metaal van de tweeling: `material.envMap` = een tweede PMREM uit de studio met `scale.y = −1`. `material.envMap` gaat voor `scene.environment` [V: WebGLRenderer.js r.2209].
  - stenen: `uMirror = −1` spiegelt de y van de lookup.
- Water als transparante mesh over de tweeling, kleur `uBody`, alpha 1 − F. Onderin is de kijkhoek steiler, dus F lager: een natuurlijke sluier.
- Analytische kringen: maximaal 12 events (vec4 x, z, t0, amp).
  - h = A·e^(−Δt/1,1)·e^(−((r − cΔt)/4 mm)²)·sin(2π(r − cΔt)/6 mm), c = 100 mm/s.
  - De tweeling blijft onvervormd; de kringen leven als glans en alpha-modulatie.

**Druppels:** `THREE.Points`, maximaal 128 (A) / 32 (B), op de CPU met g_eff 0,61 m/s² (4× slow-motion). Maximaal 6 mm hoog. Geen kolom, jet, spike of fontein.

### 7.6 Shopify-levering

**Thema-assets** (`asset_url` met automatische `?v` [V]):
- `sections/veyr-aurelis-3d.liquid` (≤ 256 KB [V]);
- `assets/veyr-aurelis-3d.css`;
- `assets/veyr-aurelis-3d-boot.js` (module, ≈ 2 KB br);
- `assets/veyr-aurelis-3d.js`: één esbuild-ES-module **zonder chunks**. Geen tweede importmap: Tinker heeft er al een en Shopify injecteert es-module-shims [M]. Geen CDN (RemoteAsset [V]).

**Files:** `veyr-aurelis-link-v1.glb` als GenericFile via een text-setting en `| file_url` [V]. Zet de versie in de naam, want Files-URL's worden een jaar gecachet [M].

**Blocks per colorway** (Ravine-patroon, gekoppeld op POSITIE):
- `position` (1–7);
- 4 image_pickers: `poster_m_17`, `poster_m_19`, `poster_d_17`, `poster_d_19`, via `image_url` en srcset;
- de optiektabel staat in de bundel, niet in settings.

**Posters:** `veyr-aurelis-drempel-{1..7}-{17|19}-{m|d}-v1.webp`.
- M 1080 × 1800, D 2520 × 1080 (21:9).
- Alleen de actieve poster laadt.
- Alt: "{{ product.title }} – {{ colorway }}", zonder materiaalwoord.
- `fetchpriority` via een sectie-instelling ("boven de vouw").

**Liquid-contract:**
- de UI rendert volledig zonder JS;
- inline JSON-config: variantmatrix [colorPos, sizePos, id, available, price], `linksBySize {17:38, 19:43}`, p, Lc, φ′, camera-JSON, glb-URL;
- `<product-form-component>` blijft ongewijzigd: hidden `ref="variantId"`, `requestSubmit()`;
- **het canvas staat buiten product-form en buiten variant-picker** (morph-veilig);
- de overlay is een sibling van de stage.

**Levenscyclus:** custom element `<veyr-aurelis-3d>`.
- `disconnectedCallback` (ook bij `shopify:section:unload`): `setAnimationLoop(null)`, observers loskoppelen, dispose van geometrieën, materialen en RT's, `renderer.dispose()`, `forceContextLoss()`, canvas verwijderen.
- `webglcontextlost`: poster tonen.
- `webglcontextrestored`: PMREM, cube, RT's en hoogteveld opnieuw opbouwen uit de GLB-ArrayBuffer in het geheugen. Of r186 dat zelf herstelt, is [U].

**Tooling:** `npm three@0.186.1` en `esbuild` zijn een download van dev-tooling. Dat vraagt **Serhats akkoord**.

---

## 8. Prestatiebudget en fallback

**Keuze van de tier**

| Stap | Test | Gevolg |
|---|---|---|
| 1 | Wegwerp-canvas: `webgl2` met `failIfMajorPerformanceCaveat` | faalt → P |
| 2 | `saveData` | P met pil "View in 3D" |
| 3 | Renderbare HalfFloat: klein HalfFloat-RT, clear, framebufferstatus plus readback [U: exacte test] | faalt → B |
| 4 | `deviceMemory ≤ 2` of `hardwareConcurrency ≤ 4` | start op B |
| 5 | Anders | A |

- `prefers-reduced-motion`: dezelfde tier zonder beweging, render op aanvraag.
- **Probe:** mediane rAF-delta over de eerste 90 frames van de entree.
  - A → B bij > 20 ms;
  - B → P bij > 33 ms, met de pil.
  - Twee contextverliezen → P.

**Budget per tier**

| | Tier A | Tier B |
|---|---|---|
| DPR | ≤ 2 | ≤ 1,5 |
| Water | Reflector 0,5× + hoogteveld 256 × 460, 2 stappen/frame | tweeling + 12 analytische events, geen RT |
| Steen-bounces / cube | 2 / 256 | 1 / 128 |
| Draw calls | armband 5 (stenen, zettingen, sluiting, beugel, glints) × 2 (spiegel) + water + druppels ≈ 12, plus 2 compute-passes | ≈ 12 |
| Driehoeken | ≈ 2 × (43 × 560 + 4k) ≈ 56k [S] | ≈ 56k |
| GPU-geheugen [S] | canvas ≈ 7,5 + Reflector-RT ≈ 2,8 + hoogteveld 1,9 + PMREM 6,3 + cube 4,2 ≈ 23 MB | 2 × PMREM 12,6 + cube 1 + canvas ≈ 4 ≈ 18 MB |
| GPU-doel [S] | ≤ 8 ms per frame (iPhone 12-klasse) | ≤ 16 ms (budget-Android) |

- In STIL: 0 GPU.
- De stenen dekken ≈ 5% van de pixels.

**Payload**
- Eerste paint: alleen de poster (≈ 60–120 KB) plus de UI.
- Lazy (IntersectionObserver, rootMargin 600px 0px): bundel ≈ 150–210 KB br [S; three.module.min + core.min samen 194 KB br vóór tree shaking [M]], GLB ≤ 40 KB, env 0 KB.
- Totaal ≈ 0,2–0,26 MB.

**Fallback P**
- Poster plus de volledige UI.
- Kleur- en maatwissel crossfaden de poster in 250 ms.
- Opt-in "3D".
- Zonder WebGL2 (niet ondersteund sinds r163 [V]) blijft dit de eindstaat.

---

## 9. Bouwvolgorde (elke stap heeft een verifieerbare check; niets live zonder aparte bevoegdheid)

| # | Stap | Check |
|---|---|---|
| F0 | Eigenaarsbeslissingen (§10-A); leveranciersvraag of schuifmaatmeting; akkoord voor de npm-tooling | Beslissingen gedateerd in Decisions |
| F1 | Blender: steen | 57 facetten + 16 rondistvlakken, ≈ 110 tris, manifold |
| F2 | Blender: zetting | ≤ 450 tris; lichtgat 0,27 d; 4 pootjes met koppen op r 0,49 d / 45°; vensters alleen in de bandranden; overlap steen/zetting = 0 |
| F3 | Blender: `solve_ring` | N 38 → R 27,02; N 43 → R 30,26; koorde aan de achterplaat ≥ w; voorste spleet 0,11–0,14 d |
| F4 | Blender: sluiting en beugel, plus de `-undoc`-variant | Sluiting 3,6 d; beugel met eigen pivot |
| F5 | **Gate G1 (productlock):** Cycles-fotopose naast ref-02 t/m 08 | Ellipsverhouding, pootjes, lichtgaten, sluiting, telling. Visueel akkoord van Serhat. |
| F6 | AO-bake, GLB-export, JSON-inspectie en her-import | Materiaalnamen, COLOR_0, ≤ 40 KB |
| F7 | Lokale dev-pagina: GLB + ring in JS | Pariteit met `ring_*.json` binnen 1e-6 |
| F8 | Studio, PMREM, metaal | Middentonen van de fotopose (zilver/goud) binnen de doelranges; vergelijking met de Cycles-ijkrender |
| F9 | Steenshader | Per colorway de mediaan van de render tegen de doel-hex; Clear kleurloos op goud. **Gate IOR:** alleen bij falen naar 1,90. |
| F10 | Pose, camera, hoogte-vergrendeling; φ′ kalibreren (25–32°) | Spiegelellips ≈ 0,41–0,43 |
| F11 | **Magenta-test** met de `-undoc`-GLB op yaw ±asymptoot, frames M en D, tier A en B | **0 magenta pixels** (hoofd- en spiegelpass). Anders de asymptoot verlagen in stappen van 5°. |
| F12 | Water A: Reflector, clipping, fades | Geen naad of horizon; ondergedompeld deel onzichtbaar |
| F13 | Hoogteveld (2 stappen), druppels | \|h\| ≤ 1 mm; geen strepen; kringen raken het spiegelbeeld tussen ≈1,3 en 2,5 s |
| F14 | Choreografie-statemachine | `getLog()`-kruisingen ≈ 300 / 570 / 767 / 980 ms; retarget- en wachtrijtests; winkelwagen-variant = laatste tik |
| F15 | Tier B (tweeling, gespiegelde PMREM, analytische kringen) | Visueel A-tegen-B-vergelijk; highlights in de reflectie juist georiënteerd |
| F16 | Yaw-controller, toetsenbord, ARIA | Op een echte telefoon: verticaal scrollen over de stage werkt; de slide draait nooit; pinch-zoom werkt |
| F17 | Posterpagina (`canvas.toBlob`, `preserveDrawingBuffer` alleen daar): 28 WebP | Pixel-diff tussen poster en eerste 3D-frame onder de drempel, per frame en maat |
| F18 | Liquid-sectie, blocks, overlay, product-form-contract; tier P zonder 3D | Toevoegen aan winkelwagen werkt zonder JS-3D; theme-check schoon |
| F19 | Boot, lazy-init, probe, contextverlies, dispose in de editor | Geen contextlek na 10 section-reloads |
| F20 | esbuild-bundel | Grootte gemeten (br); geen chunks; geen externe domeinen |
| F21 | Upload naar een **ongepubliceerd duplicaat-thema** plus Files | Vereist expliciete bevoegdheid. Meet content-encoding en grootte van de GLB, en controleer de computed `touch-action` van alle voorouders. |
| F22 | Toestel-QA | iPhone (Safari), midrange-Android, budget-Android, Firefox desktop; 320 / 375 / 390 / 430 / 768 / 1280 / 1440 / 1920 px; renderer.info en frametijden |
| F23 | Publicatie | Aparte beslissing van Serhat. Daarna live-verificatie met een schone bezoeker. Ravine blijft staan tot dan. |

---

## 10. Open risico's

### A. Eigenaarsbeslissingen (Serhat, vóór F1)
1. **Pose:** de achterover liggende lus op 30° vervangt de Seedance-"horizontal lock". In 3D wordt die lock een oriëntatie-lock tijdens de wissel.
2. **Draaibaar = ±65° met terugveer, niet 360°.** Vrije 360° kan pas na een foto of video van de buitenkant van de sluiting en de onderste bandrand, of een sample.
3. **Waterclaim:** een armband die duikt kan lezen als "waterbestendig". De live beschrijving zegt nog "Water resistant", "tarnish resistant", "316L" en "six colorways". Het labrapport dekt dat niet [V, 27-09].
   - Aanbevolen gate: haal die claims uit de beschrijving vóór de 3D-sectie live gaat, of leg een expliciete, gedateerde risico-acceptatie vast.
   - De sectie zelf bevat nooit watercopy.
4. **Mobiele sectie ≈ schermhoog** (560–740 px). Dat schuift de rest van de homepage omlaag.
5. **Scope tegenover het launchpad (goals-2026):** dit is een groot traject naast een werkende videosectie. Bouw pas na een expliciete keuze.

### B. Product en claims
6. d, N (38/43 ± 3), p, Lc en de zettinghoogte zijn afgeleid. Een kenner die telt, ziet een fout. Houd ze als parameter tot er gemeten is.
7. Microgeometrie onder 0,05 d is een bouwaanname. De refs zijn onderling inconsistent en waarschijnlijk CGI. De lock is het fysieke product.
8. IOR 1,6 zonder dispersie fonkelt eerlijk maar minder dan de CGI-refs. De reflectie op het bakje is een optische aanname. Nooit de woorden diamant of zirkonia in UI, alt, meta of publieke code.
9. Kleur: verwisselde tinten (bijvoorbeeld ijsblauw tegen koningsblauw) zijn een fidelity-fout. Kalibreer op de mediaan onder Neutral tone mapping, met neutraal licht.

### C. Techniek
10. Mobiele prestaties zijn niet gemeten. Renderbare HalfFloat en de juiste detectie zijn [U]. Tier B en P zijn het vangnet.
11. De env-correctie van de tweeling (gespiegelde PMREM en `uMirror`) is afgeleid en niet getest.
12. De golfsnelheid bij 2 stappen per frame (≈ 100 mm/s) en het moment waarop de kringen het spiegelbeeld bereiken, zijn [S]. Te zwak, dan is extra impuls in de reflectiezone een bewuste regie-cheat die gemarkeerd moet worden.
13. De kruisingstijden voor de gekantelde pose zijn voorspeld, niet gemeten. De grens van ±65° is afgeleid; de magenta-test beslist.
14. Of `export_vertex_color='NAME'` COLOR_0 oplevert, en of de AO-bake naar vertexkleur zonder UV slaagt, is [U].
15. Het herstel van GPU-resources na `webglcontextrestored` in r186 is [U]; bouw het herstelpad expliciet.
16. Of de Files-GLB br/gzip krijgt, en hoe de upload-UI een .glb classificeert, is [U]. Meet na de upload.
17. De morph van Tinker kan DOM vervangen. Het canvas staat daarom buiten product-form; morph-gedrag is [U].
18. Het single-pointer-alternatief voor slide-to-add (WCAG 2.5.7) moet getoetst worden in de bestaande Ravine-logica.
19. Pin three op 0.186.1. Een upgrade vraagt een hertest van de shaderchunks die via `onBeforeCompile` gepatcht worden.
20. Royal Blue: live volgens 27-09 [V], ongeverifieerd volgens 25-09. Meet de zeven posities opnieuw vlak voor publicatie.

### D. Status
21. Alles hierboven is voorstel. Review is geen publicatie, en publicatie is geen live-verificatie.