# AURELIS DREMPEL — interactieve 3D-sectie

Status: **`in-draft`** (v2, 2026-12-04) op het ongepubliceerde thema `211644678478` "VEYR AURELIS 3D draft 03-12" (kopie van MAIN `204946178382`, gemaakt 2026-12-03). Niet gepubliceerd, niet live-geverifieerd. Ravine staat in die draft nog in `templates/index.json`, maar op `disabled: true`, zodat terugschakelen één vinkje is.

Eén AURELIS-lus zweeft boven haar echte spiegelbeeld in lichtblauw water onder een nachtblauwe lucht; de zon komt van links boven. Kies je een kleur of maat, dan draait de lus eerst terug naar rust en duikt dan: de sluiting gaat als laatste onder, onder water wisselt de colorway, en de sluiting komt als eerste terug. De lus draait volledig rond op twee assen en kan dichterbij en verder weg. Ontwerp en motivering van v1: [ONTWERPBRIEF.md](ONTWERPBRIEF.md) (status `voorstel`; afwijkingen hieronder).

## v2 (04-12) — wat Serhat vroeg en wat er veranderde

| Vraag | Uitvoering |
|---|---|
| Volledig 360° draaien, x- en y-as | Quaternion-rotatie zonder grens, met traagheid (τ 0,55 s) en na 4,5 s rust een zachte terugkeer. De lus wordt automatisch opgetild zodat ze nooit door de waterlijn zakt; staat ze rechtop, dan zoomt de camera uit zodat ze in beeld blijft. Een kleur- of maatkeuze draait eerst 0,5 s terug naar rust en duikt dan. |
| Klein in- en uitzoomen | Camera-dolly 0,8×–1,5×. Muis: wiel na een klik in het beeld (tot de muis het beeld verlaat) of ctrl+wiel. Touch: knijpen. Toetsen: `+`/`-`, pijlen, `Home`. |
| Sectie korter op gsm, liefst ~1:1 | Hoogte `clamp(400px, 118vw, 600px)`: 375 × 442 op een gangbare telefoon (was veel hoger). Bovensluier 84 px, geen ondersluier meer; kleur en maat in één rij naast elkaar. |
| Water lichtblauw, duidelijke zon links-midden-boven, niet fel | Water `#6ab2d6` dichtbij → `#3d82a3` ver, met een zonkant links; brede zachte gloed in de lucht op de zonazimut; zonnetintel op de golfhellingen; nevel naar exact de luchtkleur, dus geen naad op de horizon. `SUN_DIR = (-0,78; 0,6; 0,18)`. |
| Diamantjes en blokjes behouden, clasp beter | Stenen, zetting en schakels ongewijzigd in vorm. Sluiting opnieuw gebouwd naar Serhats vier foto's van de binnenkant (open en dicht): kader met venster per helft, bovenbalk, eindpost, en een losse beugel met twee scharnierrollen en pinkoppen. Alle randen afgerond met een bevel en geharde normalen, zodat ze licht vangen. |
| Beter zilver, glimmend en gepolijst | `MeshPhysicalMaterial` ruwheid 0,05, wereldvaste studio met contrast (helder zonvlak, felle kern, vulstrip, randstrips, lichte waterbodem), zodat elk vlak bij het draaien door het licht beweegt. Plus fonkeling: per steen een klein lichtkruis wanneer een van twintig terugkaatsrichtingen de zon naar het oog kaatst. |

Touch-gedrag op gsm: zonder activering draait een horizontale veeg alleen rond de verticale as en scrollt een verticale veeg gewoon de pagina. Na een tik in het beeld of op de knop **360°** draait één vinger vrij op beide assen en zoomt knijpen; na 8 s zonder aanraking of als de sectie uit beeld schuift, valt dat terug.

## Wat waar staat

| Map | Inhoud |
|---|---|
| `blender/` | `veyr_aurelis_build.py` bouwt de schakel procedureel (steen 57 vlakken, zetting met pootjes, lichtgat en vensters, sluiting, beugel; v2 met `rond_af`-bevels) en exporteert de GLB. `sluiting_render.py` rendert de Cycles-closeups van de sluiting (binnen, buiten, open, zij). `veyr_aurelis_ref.py` rendert de Cycles-ijking in de fotopose. `vergelijkblad.py` en `kleurmeting.py` zetten die naast de productfoto's en meten de kleur. |
| `model/` | `veyr-aurelis-link-v2.glb` (100.784 B, md5 `b4786d87…`, alleen onderdelen; de ring wordt in JS gezet), `ring_17.json`/`ring_19.json` (pariteitsreferentie), `bouwrapport.json` (v2). `veyr-aurelis-link-v1.glb` blijft als vervangen versie. |
| `web/src/` | three.js-scene: `ring.js` (zelfde ringoplosser als Blender), `stone.js` (eigen straaltrace door de facetten + zonnespiegeling), `sparkle.js` (fonkeling), `sky.js` (lucht en zonrichting, gedeeld met het water), `studio.js` (omgevingslicht), `water.js` (planaire spiegel + golfhoogteveld op de GPU), `choreo.js` (duik, opkomst, entree-draai), `scene.js` (camera, rotatie, zoom, optillen), `mount.js` (bundel-ingang), `dev.js` (testpagina). `sectie-test.html` is de lokale sectietest met de echte themamarkup. |
| `theme/` | De drie themabestanden zoals uitgerold, plus de uitgerolde `templates/index.json` (`index-3d-04-12.json`; `index-3d-03-12.json` is de vervangen v1). |
| `beelden/` | Bewijs. v2: `v2-sluiting-blad.jpg` (Cycles-closeups sluiting), `v2-posters-blad.jpg`, `v2-draft-mobiel.jpg` en `v2-draft-desktop.jpg` (draft-preview 04-12). v1: G1-vergelijking, kleuren, wissel, kringen, poster. |

## Bouwen en testen

```
blender -b --factory-startup --python blender/veyr_aurelis_build.py -- model
blender -b --factory-startup --python blender/sluiting_render.py -- blender renders
cd web && npm ci
npx esbuild src/mount.js --bundle --format=esm --minify --legal-comments=eof --outfile=dist/veyr-aurelis-3d.js
npx esbuild src/dev.js --bundle --format=esm --outfile=dist/dev.js
python devserver.py 8942        # dan http://localhost:8942/web/dev.html of /web/sectie-test.html
```

`three` is vastgepind op 0.186.1 en `esbuild` op 0.28.2 (`package-lock.json`). Bundel v2 van 04-12: 662.126 B, 171 KB gzip, md5 `0318ced3…`.

## Uitrol v2 (04-12), byte-exact nagemeten via de Admin API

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

Opruimbaar in Admin > Content > Files (niet meer gebruikt door de draft): de v1-set (`veyr-aurelis-3d-bundle-v1.js`, `veyr-aurelis-link-v1.glb`, 28 × `…-v1.webp`) en de hulpbestanden `veyr-aurelis-3d-*-src-v1.*`. Pas verwijderen als niemand v1 meer wil terugzien.

## Gemeten

- **Draft-preview 04-12** (ingebouwde browser, 375 × 812 en 1280 × 800): thema-id `211644678478`, tier A, v2-GLB en v2-bundle geladen, sectie 375 × 442 op mobiel en 1280 × 720 op desktop. Slepen: yaw en pitch beide (mobiel na slepen 49°/28°, met traagheid 96°/37°; desktop verticaal 52° pitch). Royal Blue gekozen → hoek terug naar 0/0, status "Royal Blue, 17 CM, €39,99", variant-ID `60959465767246`. Wiel na klik: zoom 1,49 zonder dat de pagina scrolt. Geen consolefouten.
- **Lokale sectietest 04-12** (touch-emulatie 375 × 442): horizontale veeg zonder activering → yaw 51°, pitch 0; tik activeert (`touch-action: none`), verticale sleep → pitch −39°; knijpen zoomt; kleurkeuze tijdens draai → terugkeer, dan duik (contact 300 ms, sluiting onder 533 ms, wissel 725 ms, sluiting boven 792 ms).
- **Bouwrapport v2:** steen 110, zetting 1.640, sluiting 1.755, beugel 908 driehoeken; overlap steen–wanden 0; R43 = 30,257 mm.
- **Ringpariteit JS ↔ Blender (v1, ringoplosser ongewijzigd):** grootste afwijking 3,6·10⁻⁷ (eis 10⁻⁶).
- **G1 productlock (v1, Cycles, fotopose):** telling, vierkante bakjes, pootjes, rond lichtgat, vensters, sluiting bovenaan en ellips komen overeen met de productfoto's; steenkleuren binnen enkele tinten.
- **Winkelwagen (v1, 03-12):** slide voegt via het eigen `product-form-component` de juiste variant toe. In v2 is de formulierlogica niet gewijzigd; op 04-12 is alleen de variant-ID na een kleurkeuze gecontroleerd, niet opnieuw een toevoeging.
- **Claimscan 04-12:** geen materiaal-, water- of steenwoord in bundel of klanttekst; "water" komt alleen voor in code-commentaar en in de editor-hulptekst die zo'n claim juist verbiedt.

## Afwijkingen van de brief

- Volledig 360° in plaats van een draaigrens (v1: 48°). De buitenkant van de sluiting is daardoor zichtbaar; die is **afgeleid** uit de foto's van de binnenkant, niet gefotografeerd.
- Lichtblauw water en zichtbare zon in plaats van het lege donkere veld.
- Studio: lichtere, contrastrijke wereldvaste studio in plaats van de donkere stripstudio.
- Tier B is een lichtere tier A (lagere DPR, kleinere cube, geen MSAA). Tier P (poster + volledige UI) werkt zonder 3D en zonder JavaScript.
- Geen AO-bake, geen druppels. Wel fonkeling op de stenen (v2) en de klik-glint op de sluitkast.

## Open (eigenaar)

1. Bekijken op een echte telefoon; daarna een publicatiekeuze. Dat is een aparte beslissing, en na publicatie volgt een schone live-controle.
2. **Waterclaim-poort uit de brief:** een armband die in water duikt kan als "waterbestendig" gelezen worden, en v2 maakt het water lichter en dus nadrukkelijker. De sectie zelf zegt niets over water. Serhats claimkeuze van 22-08 (geaccepteerd risico) dekt copy; of ze ook dit beeld dekt, beslist hij.
3. Buitenkant van de sluiting en maten zijn afgeleid (d = 4 mm, 38/43 stenen, steek 1,02 d, sluiting 3,6 d). Een foto van de buitenkant of een schuifmaatmeting maakt ze hard.
4. Touch-ontwerp: één vinger draait pas vrij na een tik, zodat de pagina blijft scrollen. Als dat te verborgen voelt op een echte telefoon, is de knop 360° de plek om het zichtbaarder te maken.
