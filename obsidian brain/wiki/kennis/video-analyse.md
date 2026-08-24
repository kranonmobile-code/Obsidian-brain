---
tags:
  - kennis
  - video
  - tooling
project_id: serhat-second-brain
knowledge_id: video-analysis-procedure
type: procedure
status: current
updated: 2026-08-22
fact_carrier: false
lookup: true
owner: Serhat
authority_for:
  - video-analysis-procedure
---

# 🎬 Video-analyse — video's écht zien

> [!tip] Kern
> Een transcript vertelt wat er *gezegd* wordt. Het vertelt niets over montageritme, kleur, productvorm, gezichtsuitdrukking of waarom een hook werkt. Sinds 2026-08-13 kan ik frames uit elke video halen en ze als beeld lezen — dus écht kijken. Bij een video zonder dialoog is dit het verschil tussen niets en alles.

## De twee skills

Beide staan user-level in `~/.claude/skills/` (actief in élk project, niet alleen dit brein).

| Skill | Doet | Kern |
|---|---|---|
| `yt-dlp` | Haalt video/audio/ondertitels binnen van YouTube, TikTok, Instagram, Reels, X, Vimeo, ±1800 sites | `scripts/ytdlp.py info\|video\|audio\|subs\|urls` |
| `ffmpeg` | Zet video om in leesbare frames + het hele bewerkings-arsenaal | `scripts/watch.py` · `references/recipes.md` |

## Werkwijze: een video bekijken

```bash
python "$HOME/.claude/skills/ffmpeg/scripts/watch.py" <pad-of-URL> [opties]
```

Slikt een URL rechtstreeks (download gaat vanzelf via yt-dlp) of een lokaal bestand. Levert één map op met **contact sheets** (rasters van frames, timestamp ingebrand), de losse **frames** (bestandsnaam = exacte timestamp), een `index.md` als opzoektabel, `meta.json`, en ondertitels als het platform ze had.

### Leesvolgorde (belangrijk voor kosten)
1. **Contact sheets eerst** — 16 frames voor de prijs van één beeld. Daar zit het verloop in: ritme, cuts, wat er verandert.
2. **Dan losse frames**, alleen waar detail nodig is: tekst in beeld, afwerking van een sieraad, een gebaar.
3. **Nooit alle frames los lezen.** Kost context, levert niets extra.

### Bemonsteringsmodus kiezen
| Materiaal | Modus | Waarom |
|---|---|---|
| Gemonteerd (ads, TikToks, trailers) | `--scene` | Eén frame per cut = precies de juiste korrel |
| Doorlopend (talking head, tutorial, screencast) | standaard interval | Scene-detectie vindt bijna niets |
| Hook-analyse | `--start 0 --end 10 --every 0.5` | Dichte bemonstering van de opening |
| Lange video, eerste pas | `-n 24` over het geheel | Daarna inzoomen met `--start/--end` |

`--scene` valt automatisch terug op interval als er geen cuts zijn.

## Spraak erbij

`watch.py ... --transcribe` draait **lokale spraakherkenning** (faster-whisper, offline, gratis) en zet in `index.md` een **beeld-plus-spraak-tijdlijn**: per frame wat er te zien is én wat er op dat moment gezegd wordt. Die combinatie is wat hook-analyse bruikbaar maakt. Los te gebruiken via `scripts/transcribe.py`.

> [!tip] Ondertitels eerst
> Voor YouTube en de meeste grote sites haalt `watch.py` de platform-captions al gratis en direct op. `--transcribe` is voor wanneer die er niet zijn, rommel zijn, of als je exacte timings nodig hebt.

Modellen: `tiny` `base` `small` (standaard) `medium` `large-v3`. Geef `--lang nl` of `--lang en` mee als je de taal kent — sneller en voorkomt misdetectie.

> [!info] Gemeten op deze machine (13-08, i7-7700HQ 4 cores)
> `small`/cpu/int8 = **1,3× realtime** (60s reel ≈ 45s, 10-min video ≈ 7,5 min). `medium` ≈ 0,5×, dus trager dan de video zelf. **De GTX 1060 helpt niet:** `int8_float16` vereist efficiënte fp16 die Pascal mist, en `float32` faalt op een ontbrekende `cublas64_12.dll`. Zou ~2,5 GB aan CUDA-libs kosten om te repareren — alleen doen als lange video's routine worden.
>
> **Accuratesse is niet gratis:** `small` hoorde "one of the elephants" waar de waarheid "in front of the elephants" was. Een lokaal transcript is een goed concept, geen citaatbron. Moet een zin exact kloppen → zelf terugluisteren op die plek.

## Concurrentie achter een login

Instagram geeft anoniem vrijwel niets, TikTok grotendeels ook niet. Elk netwerkcommando slikt `--cookies chrome` (of `firefox`/`edge`) om de ingelogde browsersessie te hergebruiken. Zonder dat is concurrentie-onderzoek feitelijk YouTube-only. Browser eerst sluiten — Chrome vergrendelt zijn cookie-database.

## Audio zíen (want horen kan niet)

`scripts/audiolook.py <bestand>` levert `waveform.png`, `spectrum.png` en `audio.json` met EBU R128-loudness, true peak, stiltes en duidingsvlaggen. De twee PNG's lees ik als beeld.

IJkpunten: platforms normaliseren rond **−14 LUFS** (dus −24 klinkt zwak, −8 overstuurd) · true peak boven **−0,5 dBFS** = clipping-risico na her-encoderen · loudness range onder **3 LU** = platgedrukte dynamiek · een harde horizontale afkap in het spectrogram = lossy-codec-lowpass, dus een her-encode en geen origineel.

## Wat dit níet is

> [!warning] De eerlijke grens
> **Toon, emotie, voordracht en of muziek past — dat kan ik niet beoordelen.** Een vijandige en een warme voice-over leveren een identiek transcript en vrijwel identieke loudness-cijfers op. Frames zijn stil, een transcript is alleen woorden, en de metingen hierboven zijn natuurkunde, geen smaak. Als de betekenis in het geluid zit: dat hardop zeggen, niet doen alsof het transcript het beslecht heeft.
>
> Frames zijn ook **monsters, geen beweging**: sub-seconde easing, micro-timing en jank vallen ertussen. Dichter bemonsteren (`--every 0.2`) op het moment dat telt — en de restonzekerheid alsnog benoemen.

## Toepassing hier

- **[[veyr-content]] / [[veyr-growth]]** — concurrentie-ads en virale referenties ontleden: hoeveel cuts in de eerste 3 seconden, waar valt het focuspunt, hoe wordt het product in beeld gebracht. Dat is precies de analyse die Hard Rule 3 (één dominant focuspunt) toetsbaar maakt.
- **[[veyr-visuals]]** — eigen Higgsfield/Seedance-output terugkijken op vormbehoud (Hard Rule 2) in plaats van op gevoel oordelen.
- **[[productfotografie]]** — de AI-slop-vlaggen zijn nu ook op bewegend beeld te controleren.

> [!warning] Gebruiksgrens
> Downloaden is voor analyse en referentie. Andermans beeldmateriaal wordt daar niet van herbruikbaar — concurrentie-ads zijn onderzoek, geen B-roll. Raakt aan Hard Rule 1 (trust).

## Randvoorwaarden op deze machine

Geïnstalleerd 2026-08-13: **ffmpeg 9.0** (winget, Gyan-build), **yt-dlp 2026.07.04** met extra's `[default,curl-cffi]` (pip — levert ook `yt-dlp-ejs`, de challenge-solver), **deno** (winget — YouTube-extractie is zonder JS-runtime gedeprecieerd; zónder deno kwam een 4K-video binnen als 640×360).

> [!bug] Valkuilen die tijd kostten
> - Het ffmpeg-pad van winget bevat het **versienummer** en verandert bij elke upgrade → nooit hardcoderen, altijd `scripts/mediabin.py` gebruiken.
> - Na installatie staat ffmpeg pas ná een herstart van Claude Code op PATH. De resolver vangt dat op.
> - YouTube geeft **403 op adaptieve streams** (`bestvideo+bestaudio`) zonder PO-token; yt-dlp valt daar niet vanzelf op terug want een 403 is geen formaatfout. `watch.py` heeft daarom een retry-ladder naar progressieve formaten.
> - **Korte video's logen over het aantal frames** (gefixt 13-08). `stamp()` rondde bestandsnamen af op hele seconden, dus bij een clip korter dan ~30s botsten labels: 24 gerapporteerd, 7 werkelijk uniek, en `index.md` koppelde 17 timestamps aan een beeld van een ánder moment. Precies het formaat waar VEYR uit bestaat. Nu millisecondelabels (`00s125`). **Elk video-oordeel van vóór 13-08 over korte clips is onbetrouwbaar.**
> - **Contact sheets waren hardcoded 16:9** (gefixt 13-08). Een 9:16-reel werd een strookje in een liggende cel — 68% zwarte balk. Nu leidt de celverhouding zich af uit de bron, met 5×3 grid voor portret.
> - **Ondertiteltalen nooit als glob opgeven.** `--sub-langs en.*` matcht óók elke auto-vertaalde track (`en-de`, `en-fr`, …) — tientallen requests per video en daarmee een zelfveroorzaakte **HTTP 429**. Exacte codes gebruiken: `en,nl,en-orig`.
> - Faalt een download alsnog: **eerst `python -m pip install --upgrade yt-dlp`**, dan opnieuw. Platforms breken extractors continu. Bij 429: even wachten, het is een rate limit — geen bug.
> - PowerShell kleurt ffmpeg's voortgang rood als "error" — ffmpeg schrijft álles naar stderr. Oordeel op exitcode en of het bestand bestaat.

## Gerelateerd
[[werkwijze]] · [[sources]]
