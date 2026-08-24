---
tags:
  - kennis
  - video
  - tooling
project_id: serhat-second-brain
knowledge_id: local-video-editing-procedure
type: procedure
status: current
updated: 2026-08-22
fact_carrier: false
lookup: true
owner: Serhat
authority_for:
  - local-video-editing-procedure
---

# ✂️ Video-montage — lokaal knippen, plakken en syncen

> [!tip] Kern
> [[video-analyse]] laat me video's *zien*. Dit laat me ze **monteren**: knippen, volgorde, versnellen/vertragen, crossfades, eindkaart, muziek eronder en knippen op de beat — lokaal, gratis, zonder CapCut of upload. Sinds 15-08 user-level skill `video-edit` in `~/.claude/skills/`, dus actief in élk project.

## Wat er vóór 15-08 miste

De TikTok-film en LANDING № 1 zijn gebouwd met een **handgeschreven `build.py` per project**: een EDL als Python-lijst, elk segment naar een los bestand, dan `concat`. Dat werkte, maar had drie gaten. Er was **geen audiospoor** — vandaar de regel "Serhat legt zelf de track erop". Er was **geen tijdlijn** om te zien welk frame waar valt. En elke aanpassing betekende **Python bewerken**, dus Serhat kon zelf niets bijstellen.

## De werkwijze

```bash
python "$HOME/.claude/skills/video-edit/scripts/vedit.py" new shots/*.mp4 --vertical -o cut/timeline.json
python .../vedit.py beats  music.mp3 -o cut/beats.json
python .../vedit.py render cut/timeline.json --preview
python .../vedit.py view   cut/timeline.json --beats cut/beats.json --open
python .../vedit.py render cut/timeline.json
```

**Altijd eerst `--preview`.** Een 480px-concept beantwoordt elke timingvraag voor een fractie van de tijd; de volle render pas als de montage klopt.

## De montage is één JSON-bestand

```json
{
  "fps": 24, "width": 1080, "height": 1920, "fit": "cover", "out": "final.mp4",
  "video": [
    { "src": "shots/weave.mp4", "in": 0.90, "dur": 0.60, "label": "hook" },
    { "src": "shots/circle.mp4", "in": 2.30, "dur": 1.30,
      "transition": { "type": "fade", "dur": 0.20 } },
    { "src": "endcard.png", "dur": 1.5, "fit": "contain" }
  ],
  "audio": [ { "src": "track.mp3", "in": 12.0, "at": 0.0, "gain_db": -2, "fade_out": 1.2 } ]
}
```

`in`/`out` zijn **bron**seconden, `dur` is wat het op de tijdlijn inneemt (dus al verrekend met `speed`), en `at` is waar audio op de tijdlijn begint — dat ene getal is hoe muziek op beeld wordt gezet. Alles rendert in één ffmpeg-pas. Volledig schema: `references/timeline-format.md` in de skill.

## De tijdlijn-viewer — waar Serhat zelf bijstelt

`vedit.py view` schrijft een lokale HTML-pagina (geen server, geen netwerk) met **elke clip als strook echte frames** op een tijd-én-frameliniaal, de **audiogolf op dezelfde as eronder**, en het **beatraster als verticale lijnen** dwars over beide. Daarmee is in één oogopslag te zien welk frame op welke beat valt.

| Handeling | Hoe |
|---|---|
| Scrubben | klik; uitlezing toont `m:ss.ff` **én** het absolute framenummer |
| Eén frame verder | <kbd>,</kbd> / <kbd>.</kbd> |
| Clip trimmen | sleep de rand — latere clips schuiven vanzelf mee |
| **Muziek hersyncen** | sleep de groene audiobalk; klikt vast op beats en knippunten |
| Splitsen | playhead in de clip, dan <kbd>S</kbd> |
| Exacte getallen | de inspector onderaan bewerkt in/out/speed/gain rechtstreeks |
| Opslaan | **Export JSON** → over `timeline.json` heen, opnieuw renderen |

Het previewvenster speelt de **laatst gerenderde** film af, dus na een bewerking is die verouderd tot je opnieuw rendert — de kop zegt dat er ook bij.

## Muziek op beeld

`vedit beats` doet onset-detectie (spectral flux) en tempo-schatting (autocorrelatie) met alleen numpy, en schrijft BPM, beats, downbeats en onsets. `vedit snap … --to downbeats` schuift knippunten naar het dichtstbijzijnde rasterpunt binnen een maximum, en is **droogloop tot `--apply`**.

> [!warning] Het tempo is energie, geen muzikaliteit
> Betrouwbaar bij een duidelijke transiëntpuls (pop, trap, electronic). Bij strijkers, rubato of zware sidechain loopt het weg, en downbeats zijn een 4/4-**aanname**. Bij `bpm_confidence` onder ±0,25 volgt een waarschuwing — gemeten: een Koerdische folktrack gaf 84,7 BPM bij vertrouwen 0,20, dat is een gok. Geef dan `--bpm` mee.
>
> En óf muziek past bij het beeld kan ik sowieso niet horen. Dat blijft van Serhat — zie de eerlijke grens in [[video-analyse]].

> [!danger] Kies de track niet vóór je de licentiepoort leest
> Op een zakelijk account mag alleen de commerciële geluidsbibliotheek; een trending sound is juridisch verboden en valt onder Hard Rule 1. Wat er dan nog wél mag, plus de opname- en mixketen voor eigen foley, staat in [[geluid]]. Beat-snapping werkt op elke bron, maar een track die niet gebruikt mag worden is verloren montagewerk.

## Wat je vóór de eerste generatie al vastlegt

Twee regels uit de VEYR-productiepraktijk van april (bron `veyr-style-dna-2026-04-15`, geoogst 18-08). Ze kosten niets en besparen een hele generatieronde.

**1 · Muziek eerst, dan pas genereren.** Kies de track vóór je shots maakt. Het tempo bepaalt de snijfrequentie, en de snijfrequentie bepaalt hoevéél shots je überhaupt nodig hebt. Andersom werken betekent shots genereren die het ritme niet haalt — en dat is de duurste manier om erachter te komen. Met `vedit beats` ligt het raster er al vóór de eerste render.

**2 · Safe zones zijn getallen, geen gevoel.** Op 9:16 vreet de platform-UI de randen op:

| Zone | Aandeel hoogte | Wat er gebeurt |
|---|---|---|
| Boven | bovenste **15%** | account, volgknop, zoekbalk |
| Onder | onderste **20%** | caption, muziektitel, actieknoppen |
| Veilig | middelste **70%** | hier hoort het onderwerp, en alleen hier |

Elk logo, woord of kritiek productdetail buiten die middelste 70% is op de telefoon onzichtbaar of overdekt. Dit vervangt de ongekwantificeerde vermeldingen "safe zones!" in [[veyr-content]] en [[veyr-growth]] — het getal staat hier, die pagina's verwijzen alleen.

> [!warning] Er staat een strengere band naast deze — en die is niet hetzelfde
> Deze tabel is een **UI-band**: waar de platformknoppen vallen. [[perceptie-en-beeld]] rekent een **fovea-band** uit — y=350–1250 op 1920, dus 18–65% in plaats van 15–80% — die zegt waar het oog het detail nog scherp ziet. Twee verschillende vragen, twee verschillende getallen; de strengste wint voor het onderwerp zelf. Gebruik deze tabel om te bepalen wat er níet bedekt wordt, en de fovea-band om te bepalen waar het juweel staat.

## Doorgeven aan een echte NLE

`vedit mlt` exporteert naar MLT XML, het projectformaat van **Shotcut** en **Kdenlive** (beide gratis en lokaal). Clips, in/out, snelheid en de muziektrack gaan mee.

> [!info] Nog niet end-to-end geverifieerd
> Geen van beide editors staat op deze machine. De XML is structureel geldig en komt overeen met de EDL, maar dat ze schoon inlaadt is **niet getest**. Status: `voorstel`, niet `geverifieerd`.

## Gemeten op deze machine (15-08, i7-7700HQ)

| Taak | Tijd |
|---|---|
| 12 knippen 1080×1920 + muziek, `--preview` | 14 s |
| dezelfde montage op crf 20 / preset medium | 20 s |
| tijdlijn-viewer (248 thumbnails + golfvorm) | 7 s |
| beat-analyse van een track van 246 s | 11 s |

Getest op de echte Serpentine-shots: de montage uit `build.py` opnieuw opgebouwd (11,900 s, 286 frames, exact de som van de clips), plus een aparte test voor slow motion, versnelling, crossfade, stilstaand eindbeeld, 4K-bron met eigen geluid en een muziekbed — beeld gecontroleerd op contact sheets, audio op de golfvorm.

> [!bug] Valkuilen die tijd kostten
> - **Windows-editors schrijven een UTF-8 BOM.** Notepad, VS Code en PowerShells `-Encoding utf8` doen het allemaal, en `json.load` weigert die botweg. Alles leest nu `utf-8-sig`.
> - **Een crossfade overlapt de vórige clip.** De overlap hoort afgetrokken te worden bij het plaatsen van de clip mét de transitie, niet bij het doorschuiven van de vorige. Omgekeerd zet dat élke latere clip te laat, en bij een transitie op de láátste clip telt de totale duur die clip dubbel. `render` vergelijkt nu zijn eigen voorspelling met ffprobe en waarschuwt boven 0,15 s afwijking — díé controle ving deze bug.
> - **Zware 4K-bronnen in een xfade-keten zijn onevenredig duur.** Eén clip van 95 Mbit/s bufferde minutenlang zonder ook maar één byte output. Achteraf niet reproduceerbaar, dus behandeld als risico, niet als opgeloste bug: maak eerst een verkleinde proxy. `render` kapt ffmpeg na 900 s af in plaats van eeuwig te blijven hangen.
> - **`Select-Object -Last N` buffert de hele stroom**, dus een vastgelopen render toont geen enkele voortgang. Bij diagnose de uitvoer laten doorstromen.

## Wat dit níet doet

Geen keyframe-animatie, maskers, colour grading buiten een ruwe filterstring, geen multi-layer compositing en geen titels (`drawtext` is fragiel op Windows — tekst als PNG renderen en als clip gebruiken, precies zoals de eindkaart van de TikTok-film is gemaakt). Daarvoor: exporteren naar MLT en afmaken in Shotcut.

## Toepassing hier

- **[[veyr-content]] / [[veyr-concepten]]** — de TikTok-cutfilm en LANDING № 1 kunnen nu mét muziek worden opgeleverd in plaats van stil. Publicatie blijft een aparte beslissing van Serhat.
- **[[veyr-seedance]]** — gegenereerde shots zijn kort en duur; het montagevenster per shot objectief kiezen en hergebruiken scheelt credits.
- **[[creatieve-regie]]** — montageritme en één dominant focuspunt per shot worden nu toetsbaar op de tijdlijn in plaats van op gevoel. De craft-laag (kniplengtes, cut on motion, J/L-cuts, beatplaatsing) staat in `references/editing-craft.md` in de skill.
- **[[camerataal]]** — hier retimet `vedit` een clip lineair; een speed **ramp** met sluiterhoek en curve is iets anders en staat daar, met de commando's. Ook het snelheidsplafond van 6,4 px/frame hoort daar thuis: het bepaalt welke shots überhaupt op een strak ritme te snijden zijn.

> [!warning] De harde regels blijven gelden
> Sneller kunnen monteren verandert niets aan Hard Rule 1 en 2. Een strak gemonteerde film die het verkeerde product toont of een onbewezen claim in beeld zet, gaat niet de deur uit. Een afgekeurde take wordt niet gered door tempo.
