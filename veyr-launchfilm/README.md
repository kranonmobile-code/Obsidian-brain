# ENTER, launchfilm van VEYR

30 seconden, 1080×1920, 30 beelden per seconde. Alles is code: een 3D-scene in three.js, geluid in Python. Geen videogeneratie, geen gedownloade modellen, geen samples.

De video's, het script en de losse scene staan in `obsidian brain/assets/launchfilm-enter-2026-12-29/`.

## Draaien

Nodig: Node 22, ffmpeg, ImageMagick, Python 3 met numpy, en Playwright met Chromium.

```bash
npm install
node tools/cues.mjs && python3 tools/audio.py        # geluid naar out/enter-audio.wav
node tools/still.mjs --t 0.5,5.6,17.6 --w 540 --h 960 # losse beelden met overzichtsvel
node tools/render.mjs --w 360 --h 640 --sub 2 --jobs 4 --frames out/draft --out out/draft.mp4   # snelle proef
node tools/render.mjs --min 6 --max 18 --jobs 4 --crf 25 --preset slower --out out/enter.mp4      # eindversie, zoals opgeleverd (20 MB)
node tools/slots.mjs && node tools/overlay.mjs out/enter.mp4 out/enter-slots.mp4                 # versie met juweelmarkers
node tools/viewer.mjs out/enter-scene.html            # de scene als één los bestand
```

Zonder videokaart duurt de eindversie ongeveer anderhalf uur op vier processorkernen. Stopt hij tussendoor, start dan hetzelfde commando opnieuw: klare beelden worden overgeslagen. Heb je de scene aangepast, gebruik dan een nieuwe map bij `--frames`.

## Waar staat wat

| Bestand | Wat je er aanpast |
|---|---|
| `src/timeline.js` | Wanneer alles gebeurt: shots, toetsen, nies, onthulling |
| `src/director.js` | Camera per shot: positie, kijkpunt, beeldhoek |
| `src/acting.js` | Wat de panter doet, per shot |
| `src/props.js` | Hoe de mok wiebelt en de ring rolt |
| `src/boards.js` | Waar de letters in de lucht hangen |
| `src/config.js` | Schaal, toetsenbord, plaats van de juwelen, kleuren |
| `src/world/` | Stad, toetsen, bureau, monitor, mok en de drie juweelvormen |
| `src/panther/` | Model en skelet van de panter; `lines.js` bevat de crème lijnen uit de graffiti |
| `src/swarm/` | Vlinders, letters, embleem, URL en stof |
| `src/look/` | Zon, mist, reflecties, bewegingsonscherpte, kleur |
| `tools/audio.py` | Al het geluid, berekend uit dezelfde tijdlijn |

Elk beeld hangt alleen af van de tijd. Je kunt dus één beeld los opnieuw renderen en het past altijd tussen de rest.

## Licenties

- three.js: MIT, © three.js authors.
- Archivo en Archivo Black: SIL Open Font License 1.1.
- Het embleem en de graffiti zijn van VEYR. Het embleem komt uit het officiële bestand en is nergens nagetekend.
