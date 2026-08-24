---
tags:
  - kennis
  - video
  - seedance
  - ai
project_id: serhat-second-brain
knowledge_id: seedance-2-5
type: naslag
status: beslist
updated: 2026-08-19
owner: Serhat
lookup: true
---

# 🎞️ Seedance 2.5 — bedieningshandleiding


> [!success] Gemeten 19-08: Seedance 2.5 draait wél via MCP, en dit kost het
> Ik meldde eerder dat de MCP alleen Seedance 2.0 aanbood. **Fout** — `seedance_2_5` staat er gewoon in, met `omni_reference`, `video_edit`, `video_extension`, duur 4–30 s, 480p/720p/1080p, 9:16 en start/end/image/video/audio-referenties. Het receptenboek hier geldt dus onverkort.
>
> **Kostencurve (gemeten met `get_cost`, geen job ingediend):**
>
> | Resolutie | Credits per seconde | 4 s | 5 s |
> |---|---|---|---|
> | 1080p | **9,0** | 36 | 45 |
> | 720p | **6,5** | 26 | 32,5 |
>
> Lineair in duur. **Dat is de belangrijkste planningsvariabele die we hadden gemist:** een shot van 4 s kost een vijfde minder dan een van 5 s, en de fabriek knipt beats van 2–4 s. Genereer dus op de lengte die je nodig hebt, niet op de standaardlengte.
>
> Let op: `seedance_2_0` en `2_0_mini` dragen `supports_unlim`, **2.5 niet**. Als er ooit een unlimited-allowance actief is, draait die alleen op 2.0.
>
> Werkwijze die hieruit volgt: **verkennen op 720p, afmaken op 1080p.** De 720p-ronde vindt de prompt die werkt, de 1080p-ronde levert het bruikbare shot. Dat halveert de kosten van de "genereer vier, kies één"-discipline uit [[productfotografie]].

> [!info] Bron
> Officiële **Dreamina Seedance 2.5 Prompt Writing Guide** (ByteDance, laatst gewijzigd 12-08-2026; publieke mirror `docs.byteplus.com/en/docs/ModelArk/2607689`, 11-08-2026) + **【Dreamina】Seedance 2.5 User Guide** (10-08-2026). Beide gelezen 2026-08-13 → [[sources]].
> Toepassing op ons merk: **[[veyr-seedance]]**. Beeldregels blijven [[veyr-visuals]]; QC-methode voor loops staat daar ook.

## Kern in één alinea
Seedance 2.5 is geen nieuwe generatie t.o.v. 2.0 — het is 2.0 **productieklaar gemaakt**: langer (30s in één render), meer referenties (50), échte video-editing en -verlenging, timestamps op de seconde, en output die dichter bij live-action ligt (minder "AI-gevoel"). Promptschrijven verandert daardoor van *beschrijven* naar **regisseren**: je schrijft een global setting die niet mag instorten, en daaronder een tijdlijn.

---

## Herziening 19-08 - regieboek

> [!info] Wat dit is
> Doorwerking van het VEYR-vakboek (hoofdstuk 4, 19-08-2026) op deze handleiding. **Per punt staat of het NIEUW is, een CORRECTIE op wat hieronder stond, of een BEVESTIGING.** Bij conflict wint deze sectie; de oudere paragrafen blijven staan als context. Merkspecifieke toepassing en afgelezen accountwaarden horen in [[veyr-seedance]], niet hier.

### A. Referenties - aantallen, types en de exacte verwijssyntax

**BEVESTIGING** (`STERK`, officiele guide). De limieten in §2 kloppen; hier compact als werkkaart:

| Wat | Limiet |
|---|---|
| Assets totaal | 50 |
| Beelden | 30 - tot 4K - ratio 0,4-2,5 - 300-6000 px - <30 MB |
| Video's | 10, samen <=30 s - elk 2-30 s - <=200 MB - 24-60 fps |
| Audio | 10, samen <=30 s (wav/mp3) |
| Alleen audio als input | ondersteund |
| Aanbevolen | 1-8 subjecten via beeld - 1-5 via audio/video - storyboard-grid <=15 vakken |

**CORRECTIE op §5 - de verwijssyntax daar is fout.** §5 schrijft `@image1` (kleine letter, geen spatie, geen werkwoord). De officiele vorm is hoofdletter + spatie + `defines`, met **elk asset apart gebonden**:

```
@Image 1 defines the exact link shape, weave density, clasp and material of the chain.
@Image 2 defines the slate surface texture only.
@Image 3 defines the lighting direction.
```

De verzamelvorm is fout en wordt in de officiele guide met zoveel woorden aangewezen als de meest voorkomende faalmodus (`STERK`):

```
@Images 1 through 4 define the product.    <-- NIET DOEN
```

> [!warning] Gevolg voor bestaande recepten
> Elk recept in [[veyr-seedance-recepten]] dat `@image1` gebruikt moet herschreven worden naar `@Image 1 defines ...`. Geen stijlkwestie maar de gedocumenteerde faaloorzaak.

**NIEUW - de telzin, letterlijk.** §5 kende het principe al ("zeg het aantal, anders krijg je vier lampen"). Nieuw is de plakbare formulering en de koppeling aan de duplicatiefout die VEYR op 15-08 zelf betaalde:

```
@Image 1, @Image 2 and @Image 3 are three views of the SAME single chain.
Exactly ONE chain exists in the video at all times.
```

Bij meer dan 5 subjecten met meerdere hoeken: losse beelden per hoek, **nooit een collage**.

### B. Camerabesturing - de gecorrigeerde regel

**CORRECTIE op §8.** Daar staat `orbit` op de lijst "direct bruikbaar". Te stellig.

| Bewering | Nieuwe status | Wat je ermee doet |
|---|---|---|
| "Orbit op constante radius sloopt de vorm niet" | `ZWAK` - geen bron, botst met de keyframe-val | Eerst een testrun; orbit geeft bij macro juist de meeste parallax en dus het hoogste achtergrondrisico |
| `camera_fixed: false` adviseren | Non-actie - dat is de standaardwaarde | Schrappen uit prompts en recepten |
| "Push in" | Rendert vaak als zoom, niet als verplaatsing | Vraag om fysieke verplaatsing, controleer op parallax |
| Camera stil, hand of product beweegt | Bewezen default | Blijft de standaardkeuze |

**NIEUW in deze notitie - de keyframe-val** (stond alleen in [[veyr-seedance]], `VERIFIED-LOCAL`, betaald op 15-08): een start- en eindframe met **verschillende shotgrootte** dwingt camerabeweging af; het model sleept de achtergrond mee en verandert die in onherkenbare bokeh. Remedie: geen eindframe met andere shotgrootte, `THE CAMERA NEVER MOVES` in de prompt, expliciete achtergrondlock, en leesbaarheid uit de acteur halen ("hij brengt zijn hand dichter naar de lens"). Van medium naar macro ga je met een **cut-in**, niet binnen een shot.

Achtergrondbeweging meet je op de bovenste band van het frame; stabiel is ongeveer 1-3 per frame, boven +-10 transformeert de achtergrond zichtbaar en keur je af (meetketen en drempel: [[veyr-visuals]]):

```bash
ffmpeg -y -i test.mp4 -vf "crop=720:470:0:0,fps=4" -f rawvideo - | <diff-meting uit veyr-visuals>
```

### C. Consistentie over shots

**BEVESTIGING.** De lock-tabel in §3 (ratio/duur per taaktype, +-0,3 s drift die stapelt, `mov` als output voor editing en extension) blijft ongewijzigd geldig (`STERK`).

**NIEUW - shot N naar shot N+1 koppel je met ffmpeg, niet met `return_last_frame`.** Die API-parameter staat op een samengevat GitHub-schema, is niet tegen de live API getoetst en het is onbekend of Higgsfield hem doorlaat (`ZWAK`). Dit werkt vandaag, gratis en route-onafhankelijk:

```bash
ffmpeg -y -sseof -0.05 -i shotN.mp4 -update 1 -frames:v 1 -q:v 2 shotN-last.png
```

Upload `shotN-last.png` als `first_frame` van shot N+1.

**NIEUW - backward extension mist een clausule.** §10 geeft de woordenschat maar niet het verbod dat voorkomt dat het model de eindsituatie meteen opbouwt (`STERK`, uit de guide):

```
Extend backward. Build the moments BEFORE the source clip.
The chain must NOT appear early; it enters only in the final second,
continuous with the first frame of the source.
```

**CORRECTIE op de loopkennis.** "First frame = last frame keert exact terug naar de startcompositie" komt uit een commerciele bron; in de volledige officiele transcriptie geeft "loop" **nul treffers** - de guide kent loops niet als taaktype (`ZWAK`). VEYR's eigen looprecept met gemeten naad-ratio 0,81 is gemeten op **Seedance 2.0 en MiniMax H3, niet op 2.5**. De eerste 2.5-loop is dus een validatierun, geen toepassing van bestaande kennis. Site-hero's die 4K nodig hebben blijven op Seedance 2.0.

> [!success] Validatierun uitgevoerd 19-08 (hero-loop Zaevr-tijger, 2×24s via MCP) — `ZWAK` is nu `GEMETEN-FOUT`
> De MCP **plet `start_image`/`end_image` tot gewone `reference_images`** (zichtbaar in de params-echo) en 2.5 behandelt het startbeeld als losse stijlreferentie, niet als pixelanker: ankerdiff ±22, ruwe naad-ratio 2,39 (720p) en 2,29 (1080p). **First=last frame geeft op deze route dus geen naadloze loop.** Wat wél sterk bleek: tijdvakken in hele seconden met zichtbare end-states (beat voor beat gevolgd), een "bolted in place"-lock op vaste objecten (woordmerk-verspringen weg in run 2), boards als appearance-only referenties met panel-/tekstuitsluiting (geen tekstlek), en een tekstueel beschreven adem-camera (nulzone-drift 0,95). Loopsluiting hoort daarom in de montage: best-matchend framepaar + 0,5s-xfade in een snelle beweging → naad-ratio 0,658. Recept en meting: [[veyr-visuals]]. Praktisch: 1080p levert 1664×1248 HEVC bij `bitrate_mode: high`; de preset-interceptie ("IN THE DARK") omzeil je met `declined_preset_id`.

### D. Clipduur binnen Unlimited - de onbenutte winst

**CORRECTIE op §1.** De regel "unlimited-optie onder 15 s = gratis" met 14 s als standaard is een **waarneming, geen aflezing**. Higgsfield publiceert voor Unlimited een duurband van **10-25 s bij maandbetaling en 10-30 s bij jaarbetaling, afhankelijk van plan**. Serhat heeft Ultra.

> [!warning] Actie van twee minuten met de hoogste opbrengst van het hele hoofdstuk
> Open het duurmenu op higgsfield.ai **met Unlimited AAN**, lees het plafond af en noteer het met datum in [[veyr-seedance]] (daar hoort het accountfeit thuis, niet hier).
> Valt 25 s binnen Unlimited, dan zijn de forward extensions uit het receptenboek **onnodig** - en die kosten volgens de Replicate-prijslijst ruwweg 4x per seconde. Het enige item dat bij nul budget tegelijk geld en tijd oplevert.

**BEVESTIGING met extra detail** (`STERK`): 2.5 genereert native op 480p en 720p, H.264, **24 fps constant**. 720p is het plafond op elk tier van de unlimited-route; 1080p bestaat alleen als betaalde early access voor Plus+ en is dus geen VEYR-route. De 24 fps sluit je lokaal in tien seconden:

```bash
ffprobe -v error -show_entries stream=r_frame_rate,avg_frame_rate,codec_name -of csv=p=0 bestaande-clip.mp4
```

**CORRECTIE op de iteratielus.** "Draft op 480p want dat is goedkoper" is intern tegenstrijdig zodra Unlimited aanstaat: 720p kost dan nul credits, 480p-draften bespaart niets en je beoordeelt juist op de resolutie waar de buisdoorsnede-faalmodus toeslaat.

| Route | Draftresolutie | Waarom |
|---|---|---|
| Unlimited (VEYR) | **direct 720p** | Gratis; de enige schaarste is tijd |
| MCP / credits | 480p met vaste seed | Gemeten 65 credits voor 10 s / 720p / 9:16 / stil; de gepubliceerde 52 en 24 credits komen uit dezelfde kassa van dezelfde verkoper - consistentie, geen onafhankelijke bevestiging (`MATIG`) |

In beide gevallen: **480p-drafts zijn ongeschikt** om buisdoorsnede of duplicatie te beoordelen; die faalmodi zijn pixelafhankelijk en verschijnen pas op 720p.

### E. De deliverable haalt de spec niet - upscale is verplicht

**CORRECTIE op §1.** Daar staat upscalen als mogelijkheid ("kan achteraf met `upscale_video`"). Dat is te vrijblijvend.

| Eis | Wat de unlimited-route levert | Tekort |
|---|---|---|
| 1080x1920 (9:16) | 720x1280 | 33% te klein |

Upscale is daarmee een **vaste, niet-optionele laatste stap** in de pipeline. De shotbibliotheek bevestigt het van de andere kant: 17 van de 22 bruikbare clips staan op 720x1280 en liggen onder de lat.

> [!danger] Upscale repareert geen platte schakel
> Opschalen kan een afgevlakt lint niet terugbrengen tot een ronde buis. Is de schakel op 720p al plat, dan is hij op 1080p een grotere platte schakel. Beoordeel productfidelity **voor** de upscale, op 720p.

### F. Minimale schakeldikte - de faalmodus die geld kost

**NIEUW.** Onder ongeveer 10 px dikte op 720p verandert een ronde schakel in een plat lint: het model heeft te weinig pixels om rondheid te coderen. De QC-lat zei hier tot nu toe kwalitatief "product te klein in beeld" over - niet meetbaar.

| Kaderbreedte | Absoluut minimum | Werkgrens (2,5%) |
|---|---|---|
| 720 px | 10 px (1,4%) | **18 px** |
| 1080 px | 15 px | **27 px** |

**Regel: de dunste zichtbare schakel is minstens 2,5% van de kaderbreedte.** Dat is meteen de bovengrens op hoe ver je mag uitkaderen. Meten op een enkel frame:

```bash
ffmpeg -y -i clip.mp4 -vf "select=eq(n\,40),crop=200:200:260:540,scale=800:800:flags=neighbor" -frames:v 1 dikte.png
```

Tel de pixels over de schakel in de vergroting en deel door 4.

### G. Faalmodi bij sieraden - checklist

**NIEUW in deze notitie** (deze handleiding was generiek; dit is de productgerichte laag):

| Faalmodus | Symptoom | Remedie |
|---|---|---|
| Buisdoorsnede | Ronde schakel wordt plat lint | Schakel >=2,5% kaderbreedte (F). **Niet op 480p beoordelen** |
| Duplicatie | Twee kettingen, extra armband | Telzin (A) + `Exactly ONE chain exists at all times` |
| Morphende sluiting | Sluiting verandert van type midden in de clip | Productblok letterlijk herhalen + statisch shot op het sluitingsmoment |
| Achtergrondsleep | Achtergrond wordt bokeh | Keyframe-val vermijden (B) + achtergrond-diff onder +-10 |
| Zwevende sluiting | Sluiting los van de ketting | Verbindingsblok expliciet uitschrijven |
| AI-huid | Wasachtige huid bij on-body | Fidelity-suffix uit §7 + korte shotduur op huid |

### H. Twee openstaande beslissingen voor Serhat

> [!warning] 1. Voor welk kanaal geldt het on-body personageblok?
> Het personageblok in [[veyr-seedance]] bevat een volledige gezichtsbeschrijving (neusrug, kaaklijn, baardschaduw, blik), terwijl de merkregel voor het eigen kanaal "geen gezichten" is. Het blok cropt kin-tot-borst, dus dit is een **spanning, geen platte tegenspraak**. Leg vast voor welk kanaal het geldt (eigen kanaal versus advertentie/derden), anders leeft de tegenstrijdigheid door in elke gegenereerde prompt.

> [!warning] 2. Timestamps op sub-secondeniveau zijn ongetest
> §6 documenteert terecht dat **hele seconden** werken (`STERK`). De aanvullende bewering dat je bewegingsonset op een exact tijdstip moet zetten (`at 0.4s`) omdat het model de beweging anders uitsmeert, is nergens onderbouwd - niet extern, niet met eigen tests (`ZWAK`). Toets het: drie generaties met tijdstempel, drie zonder, contactvel vergelijken. Pas daarna is het een productiediscipline.

### I. Procedureregel - bewijsklasse per recept

**NIEUW.** Elk plakbaar recept **erft de bewijsklasse van de onderliggende bewering** en draagt die zichtbaar in de tekst. Nu zijn alle recepten even stellig geformuleerd, terwijl ze uiteenlopen van letterlijk-uit-de-spec (juweelbinding, telzin, backward extension = `STERK`) tot ongetoetste hypothese (orbit, `return_last_frame` = `ZWAK`). Juist de recepten die je zonder nadenken plakt, missen het etiket dat zegt hoe zeker ze zijn.

---

## 1. Waar het draait — en wat dat kost

| Kanaal | Wat je krijgt | Kost |
|---|---|---|
| **higgsfield.ai in de browser** — `Seedance 2.5` (720p, 4–30s) + `Seedance 2.5 Edit` (480–720p) | De webgenerator: prompt, model, duur, ratio, audio | Serhat's Ultra-account: **unlimited-optie onder 15s = gratis** ← *hier genereren* |
| **Higgsfield MCP** — model `seedance_2_5` | modes `t2v` / `omni_reference` / `video_edit` / `video_extension`; duration 4–30s; 480p/720p | **Credits — géén unlim.** Gemeten: 65 credits voor 10s/720p/9:16/stil |
| Higgsfield — `seedance_2_0` | 4K mogelijk, `supports_unlim: true` | Credits (of unlim) |
| **Dreamina** (`dreamina.capcut.com`) | ByteDance' eigen UI: Smart Edit, Edit with marks, Video Extension, Clay Renderer-plugin, ultra-long modus tot 180s | Eigen tier — niet onze route, wél de bron van deze documentatie |
| BytePlus ModelArk API | Dezelfde modellen met expliciete parameters (`content.role`, `ratio`, `duration`, `output_format`) | API |

> [!warning] Resolutie- en kostenregel (geverifieerd 13-08-2026)
> **2.5 is overal gecapt op 720p** — zowel in de MCP als in de webmodellijst. Dat is een eigenschap van het model op Higgsfield, geen MCP-beperking. Wie 4K wil, moet naar **Seedance 2.0**. Opschalen kan achteraf met `upscale_video` (2K/4K).
> De MCP-`unlim`-lijst dekt alleen `seedance_2_0`, `seedance_2_0_mini`, `kling3_0`, `gemini_omni` en `wan2_7` — **2.5 staat er niet in**, en het account meldt `unlim.available: false`. Gratis 2.5 kan dus alleen via de webgenerator.

## 2. Harde limieten

| Wat | 2.0 | **2.5** |
|---|---|---|
| Duur één render | 4–15s | **4–30s** (`-1` & [4,30] = 97–721 frames) |
| Referenties totaal | 9 beelden / 3 video's / 3 audio | **50 assets** |
| Beelden | 0–9 | **30**, tot 4K, ratio 0,4–2,5, 300–6000px, <30 MB |
| Video's | 3, samen ≤15s | **10, samen ≤30s** (elk 2–30s, ≤200 MB, 24–60 fps, 480p–4K) |
| Audio | 3, samen ≤15s | **10, samen ≤30s** (wav/mp3) |
| Alléén audio als input | ❌ | ✅ |
| Beeldverhouding | 6 vaste ratio's | **elke ratio tussen 0,4 en 2,5** |
| Timestamps | genegeerd (alleen "Shot N") | **hele seconden werken** |
| Multi-view referentiebeelden | afgeraden | ondersteund |

**Aanbevolen ranges** (niet hard, wel stabieler): 1–8 subjecten via beeldreferentie (rek: 9–12) · 1–5 subjecten via audio/video-referentie (rek: 6–10), 5–10s per subject-video · video-editing op bronnen **onder 20s**, met 1–5 referentiebeelden (rek: 6–8) · storyboard-grids **≤15 vakken** · bij >5 subjecten met meerdere hoeken: **losse beelden per hoek**, geen collage.

**Dreamina-UI extra:** verlengen kan genest tot **60s**, en er is een ultra-long modus tot **180s**.

## 3. Locked vs. unlocked — beslis dit vóór je genereert

Sommige taken **vergrendelen** parameters op basis van je input. Je kunt ze dan niet meer zetten, niet in de prompt en niet via de API.

| Taak | Beeldverhouding | Duur | Triggerwoorden in de prompt |
|---|---|---|---|
| **Editing** | Vergrendeld op bronvideo (`ratio: adaptive`) | Vergrendeld op bron (`duration: -1`), ±0,3s afwijking | `edit video`, `add`, `insert`, `remove`, `delete`, `modify`, `replace`, `change to` |
| **First / first+last frame** | Vergrendeld op **eerste** beeld | Vrij instelbaar | `content.role = first_frame` / `last_frame` |
| **Extension** | Vergrendeld op bronvideo | Vrij instelbaar | `extend forward`, `extend backward`, `continue`, `continue from`, `extend the story` |
| Reference / storyboard / keyframes | Vrij | Vrij | — |

Praktische gevolgen:
- Een 9:16-bron kun je **niet** naar 16:9 editen. Ratio bepaal je bij de eerste generatie; alles stroomafwaarts erft hem. Achteraf omzetten = `reframe`, geen edit-taak.
- Eerste en laatste frame **moeten dezelfde ratio** hebben, anders wordt het laatste frame uitgerekt.
- Langer maken is géén edit-taak → gebruik extension.
- ±0,3s drift bij editing komt van transitieframe-verwerking; die stapelt bij meerdere edits. Is de bron zelf door 2.5 gemaakt, dan is er **geen** driftverschil.
- Voor editing én extension: **output_format `mov`** (behoudt kleur, helderheid en audio-continuïteit veel beter dan mp4).

## 4. De promptarchitectuur

### 4a. Basisformule (alles korter dan ±15s)

```
[Referentiebeschrijving] + [samenvatting in één zin] + [specifieke plotbeschrijving] + [globale aanvulling / slot]
```

| Blok | Wat erin hoort |
|---|---|
| **Referentiebeschrijving** | Assetnummer **in uploadvolgorde** + functie (personage / stem / actie / scène). Geen referenties? Blok weglaten. |
| **Eén zin** | Subject + locatie + gebeurtenis + genre/stijl + bijzondere camerabeweging |
| **Plotbeschrijving** | Tijdlijn óf shotlijst. Per blok: ➕ beeldinhoud + camerabeweging + actie + dialoog + geluidseffecten · ➖ ongewenst ("no subtitles", "no BGM") |
| **Globale aanvulling** | Herhaal wat de héle video door moet gelden: camerapositie, omgeving, geluid/sfeer, licht. En de globale verboden nog eens. |

### 4b. Langformaat-formule (20–30s) — vier modules

De officiële 30s-structuur. Module 2 is expliciet bedoeld als **anti-instortlaag**.

```
[Toon van de hele video in één zin]

Module 1 — REFERENTIELAAG
Op basis van de geüploade [type], houd [X] strikt consistent, vergrendel [Y] strikt.
(@beeld/@video/@audio mag je door de hele prompt heen herhalen — dat werkt beter.)

Module 2 — GLOBAL SETTINGS  (wereldbeeld + anti-instort)
  1. Basisomgeving & textuur : [tijd] + [plaats] + [sfeer] + nadruk op extreem echte fysieke textuur
  2. Visuele stijl           : [cinematisch/realistisch/…] + [diepte-controle] + [lichtmethode]
  3. Cameralaag              : [shotgrootte/perspectief] + [gedetailleerde beschrijving]
  4. Personage-styling       : de echte-mensen-formule (§7) of @referentiebeeld + beschrijving
                               objecten: [aantal] + [kleur] + [vorm/stijl] + [zelfstandig naamwoord]
                                        + [materiaal/slijtage] + [kenmerkend detail]
  5. Kern van de performance : waar het in de montage écht om draait
  6. Verboden                : [geluid] + [ondertitels] + [gedrag] + [wat snel instort]

Module 3 — TIMESTAMP-STORYBOARD
  [start s – eind s] + [kernfase/thema]
  Actie/fysica-instructies: [scène] + [compositie] + [detailactie van het personage]
  (optioneel) Camera-subtekst: wat de shot emotioneel moet doen
```

### 4c. Ultra-lang (>30s, Dreamina-modus)
Zelfde als de basisformule, plús een **[globale parameters]**-blok vooraan: herhaal in tekst hoeveel minuten en welke beeldverhouding je hebt ingesteld. Bij deze lengtes is "duidelijk @creatives + duidelijk verhaal" belangrijker dan detailregie.

## 5. Referenties binden — waar het meestal misgaat

- Nummering volgt de **uploadvolgorde**: `@image1`, `@video1`, `@audio1`.
- **Bind elk asset expliciet in de tekst.** Niet vertrouwen op tekst die ín het beeld staat ("John" op de foto schrijven werkt niet — dat geeft verwisseling of duplicatie).
- Bij meerdere subjecten: **lijst met één-op-één-mappings**. `"Beeld 1–2 = personage 1, hoort bij audio 1; beeld 3–4 = personage 2, hoort bij audio 2."`
- Zeg **waarvoor** een asset dient, en als maar een deel telt, welk deel. `"Neem uit @image1 alleen het licht en de filter."`
- Is de referentie al accuraat, **beschrijf de inhoud dan niet opnieuw** — dat botst met de referentie. `"Volg strikt de acties en camerabewegingen in @video1 en houd de volgorde aan."`
- Tonen meerdere beelden hetzelfde object van verschillende kanten: **zeg het aantal**. Anders krijg je vier lampen in plaats van vier aanzichten van één lamp.
- Uitsluitingen zijn niet optioneel: `"Gebruik de achtergrond van het beeld niet."` / `"Gebruik de personen in het beeld niet."`

## 6. Tijd, ritme en negatieve sturing

**Timestamps** — hele seconden, drie patronen:
- Interval: `0-3 seconden… 3-7 seconden… 7-15 seconden` (aaneensluitend, **geen gaten en geen overlap**)
- Tijdpunt: `Op 5 seconden zwiept de camera snel naar links.`
- Relatief: `Drie seconden nadat hij de knop indrukt, dooft het licht.`

Een tijdvak is een **budget**, geen montagepunt — acties mogen iets voor of na de grens vallen. Te wéinig inhoud in een vak → het model verzint beweging. Te véél → knippen of weglaten. Nooit frequenties eisen ("drie keer per seconde schudden").

**Negatieve sturing** — belangrijke nuance:
- Betrouwbaar en officieel ondersteund voor **ondertitels en audio**: `no subtitles` · `no BGM; generate only environmental sounds and action sounds` · `no audio`.
- Voor beeldinhoud geldt: **schrijf positief**. Wat je wél wilt zien is sterker dan wat je niet wilt.
- Gedragsverboden ("geen grote lichaamsbewegingen", "niet hard knippen", "geen objecten die uit het niets verschijnen") zitten wél in ByteDance' eigen langformaat-formule en in álle transitierecepten — gebruik ze, maar behandel ze als *zacht* en zet er altijd de positieve variant naast.

## 7. Echte mensen zonder AI-gevoel (de anti-twins-formule)

Dé oplossing voor "ziet er AI uit" en "iedereen lijkt op elkaar". Werkt ook voor animatiepersonages.

```
Personage = [leeftijd/afkomst] + [huidskleur/huidtextuur] + [gelaatsdetails] + [ogen/ziel]
          + [kapsel/haarkleur] + [kleding/stoftextuur] + [lichaamsbouw/emotie/uitstraling]
          + [overige eisen]
```

| Dimensie | Subformule | Voorbeeld |
|---|---|---|
| Leeftijd/afkomst | [leeftijd] + [nationaliteit/etniciteit] + [stijl-bijvoeglijk] + [gezichtsvorm] | *25-jarige Britse man, smal en intelligent aristocratisch gezicht* |
| Huid | [koud/warm] + [huidtoon] + [textuur] + **fidelity-suffix** | *koele lichte huid, … **met behoud van echte fijne poriën en huidtextuur*** (mag: sproeten, oneffenheden) |
| Gelaatsdetails | oogvorm + wenkbrauwbot + neusrug + lipvorm + kaaklijn (**min. 3–4 punten**) | *hoge ingetogen neusrug, licht uitstekende jukbeenderen, scherpe kaaklijn* |
| Ogen/ziel | [bijvoeglijk] + [wat de blik overbrengt] + [onderliggende emotie] | *kalme, lege blik als een bodemloos gat; scherp en drukkend* |
| Haar | kleur + conditie/textuur + kapselnaam + **omgevingsinteractie** | *zilverwit oorlang haar met spiegelende highlight, scherpe haarranden* |
| Kleding | snit + kleur + kledingstuk + materiaal/staat + draagwijze | *versleten donkerbruin motorleer met échte draagvouwen en reflecterende ritsen* |
| Lichaam/uitstraling | skeletkenmerken + compositie van het beeld + sfeer | *slanke bouw, smalle schouders; close-up compositie, oogcontact met de camera* |

De **fidelity-suffix** ("retain the true micro pores and skin texture") is het onderdeel dat de plastic AI-huid wegneemt. Altijd meenemen bij on-body shots.

## 8. Cameralaag

- **Direct bruikbaar:** shotgrootte (extreme wide / wide / medium / medium close-up / close-up), beweging (push in, pull out, pan, track, follow, orbit, dive, pull back, tilt up, handheld shake), hoek (low angle, overhead, first-person).
- **Ook direct:** one-shot/long take, Hitchcock/dolly zoom, aerial, FPV, bullet time, handheld, speed ramp.
- **Nichetermen: term + zichtbare verandering.** *"Rack focus: de scherpte verschuift vloeiend; de bladeren op de voorgrond vervagen terwijl het gezicht op de achtergrond scherp wordt."*
- **Overgangen: altijd triggermoment én methode.** *"Op 5 seconden veegt de camera snel naar links, links-wipe gecombineerd met een natuurlijke dissolve."*
- **Acties:** eerst algemeen beschrijven ("een paar sets high knees en een salto"); alleen enkele memorabele details uitschrijven, en actie niet herhalen. **Expressies:** beschrijvende zinnen, geen idiomen.

## 9. Overgangen-catalogus (voor extension en meerdelige films)

Formule: `overgangsinstelling = [type-aanduiding] + [basisbeperkingen] + [knip-logica]`
De basisbeperking is altijd: *"verbied hard knippen, verbied objecten die uit het niets verschijnen; behoud het ademende ritme en de duur van de shot."*

| Type | Wat het is | Waar het voor is |
|---|---|---|
| **Natural shot switching** | A wordt direct B, maar met ademruimte — geen harde knip | De meeste normale verhalen |
| **Fade in / fade out** | Naar zwart (of wit) en weer terug | Begin, einde, tijdsprong |
| **Stacking** (dissolve) | A wordt transparant terwijl B opkomt, 1–2s overlap | Herinnering, droom, lyrische overgang |
| **White flash / black flash** | Eén moment fel wit of zwart, dan de volgende shot | Impact op een beat, drumslag, sluitergeluid |
| **Erase** (wipe) | B schuift als een deur over A heen | Retro-gevoel, duidelijke locatiewissel |
| **Mask transition** | Camera duwt door tot een object het beeld volledig afdekt → zwart → nieuwe scène | Ruimte doorkruisen, "door de spiegel" |
| **Similar object transition** | Laatste frame van A lijkt qua vorm/kleur op eerste frame van B | Montage: volle maan → koffiecrema |
| **Action / motion transition** | Camera zwiept met kracht weg in A, komt met dezelfde richting binnen in B | Dynamisch, snelheid, "instant transfer" |
| **Dynamic relay transition** | Personage springt uit beeld in A, valt in beeld in B (andere outfit/scène) | Outfitwissels, locatiesprongen |
| **Zoom in / zoom out transition** | Oneindig inzoomen op een detail tot dát detail de nieuwe scène ís | Grootse of micro-perspectiefwissel |

Je mag ook een keuze delegeren: *"Kies uit [natural switching / mask / ink / similar object] de overgang die het best bij deze film past."*

## 10. Bewerken, verlengen, blokken

**Editing** — `[wat precies] + [actie- en veranderbeschrijving] + [werkzame tijdvak]`, en beschrijf altijd **van A naar B**.
Trefwoorden: *edit / add / remove / delete / modify / replace / change to*.
*"Vervang in de eerste 8 seconden de jeans van de jongen door een donkerzwarte pantalon."* · *"Verwijder alleen de achtergrondmuziek; behoud dialoog, lipsync, ambience en actiegeluiden; behoud beeld, camera en montageritme."*
Meerdere video's geüpload? Het model kiest op basis van de prompt welke het bewerkt — benoem hem dus.

**Extension** — vaste woordenschat: *forward extension / backward extension / continuation*.
- Doorlopende shot: voeg toe *"natuurlijke verlenging, vloeiende bewegingsaansluiting, verbied hard knippen, verbied objecten die uit het niets verschijnen."*
- Met knip/overgang: gebruik de formule uit §9.
- Volume van het verlengde stuk kan licht afwijken; bij een 2.5-bron is dat minimaal.

**3D clay model / blockout** (Dreamina: "Clay Renderer"; er is een Maya/Blender-plugin)
- **Coarse** = alleen simpele geometrie: legt looppaden, blocking, camerapad, knippunten, lichtwissels en ritme vast. Map elk object apart: *"de hoge cilinder in @video1 = de gids; het blok = de displaykar."* Beschrijf de eindwereld wél volledig, want de blockout levert geen uiterlijk.
- **Fine** = compleet model, alleen opnieuw renderen (materiaal, kleur, stijl). Houd het bestand schoon: geen padlijnen, assen, controllers of camerakegels.
- Zeg expliciet wát je overneemt: *"neem uit @video1 alleen camerabeweging en beweging"* vs. *"…ook de lichtveranderingen."*

**Storyboard-grid vs. keyframes** — belangrijk onderscheid:
- **Grid** (meerdere vakjes in één beeld) = *losse* plotreferentie. Wordt níét exact gevolgd. Max 15 vakken, simpele lijntekening/stokfiguren, **geen tekst in het beeld**, geen rommelige of oversharpened AI-storyboards.
- **Keyframes** (losse beelden, in volgorde) = wordt **wél** strak gevolgd. Open met: *"Gebruik beeld 1 t/m N in deze volgorde als keyframes."* Dit is de methode als het beeld moet kloppen.

## 11. Wat het niet belooft
1. Timestamps verdelen tijd; het zijn geen frame-exacte montagepunten.
2. Editing verhoogt de kans op uitlijning met de bron, maar garandeert geen frame-voor-frame overlap.
3. Multi-referentie **selecteert** het juiste materiaal per scène — het laat niet alles tegelijk verschijnen.
4. Voor ondertitels, formules, bordjes, productspecs of frame-exacte timing: voorbereide referenties + generatie + **post-productie** combineren.
5. Beeldkwaliteit, menselijk realisme, fysica en complexe camerabewegingen hangen af van modelcapaciteit, inputmateriaal en toeval. Promptschrijven verbetert *instructieopvolging, materiaalconsistentie en stuurbaarheid* — niet de bovengrens van het model.

## 12. Foutenchecklist vóór je op genereren drukt
- [ ] Staat het subject + de hoofdactie er onmiskenbaar in?
- [ ] Heeft elk referentie-asset een nummer, een functie **en** een uitsluiting?
- [ ] Zijn tijdvakken aaneensluitend, zonder overlap, met een realistische hoeveelheid inhoud?
- [ ] Heeft elke fase één hoofdverandering en een **zichtbare** eindtoestand (positie, object in de hand) — geen stemming?
- [ ] Staat er een global-settings-blok dat identiteit, kleding, aantallen en richting vastzet?
- [ ] Staan `no subtitles` en de gewenste audio-instructie erin?
- [ ] Klopt de beeldverhouding — en besef je dat elke edit/extension hem erft?
- [ ] Bij editing: bronvideo benoemd als enige master, scope afgebakend, aantal genoemd, behoud-clausule geschreven?
- [ ] Bij first/last frame: beide beelden dezelfde ratio?
- [ ] Bij editing/extension: `mov` als output?

## Gerelateerd

- [[veyr-seedance]] - de merkspecifieke toepassing en de plek waar het afgelezen Unlimited-duurplafond en de accountfeiten thuishoren, niet hier.
- [[veyr-seedance-recepten]] - de plakbare recepten die na sectie A herschreven moeten worden naar `@Image 1 defines ...` en een bewijsklasse-etiket moeten dragen.
- [[veyr-visuals]] - de beeldregels plus de naad-ratio- en achtergrond-diffmeting waarmee je een loop of een orbit-test afkeurt.
- [[creatieve-regie]] - de regiemethode waarbinnen deze technische grenzen creatieve keuzes sturen in plaats van omgekeerd.
