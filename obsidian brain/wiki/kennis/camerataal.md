---
tags:
  - kennis
  - video
  - camera
  - veyr
  - productie
project_id: serhat-second-brain
knowledge_id: camerataal
type: kennis
status: beslist
updated: 2026-08-19
owner: Serhat
fact_carrier: false
lookup: true
---

# Camerataal — beeld dat aanvoelt alsof een mens de camera vasthoudt

Uitvoerboek voor camerabeweging en speed ramping. Alles hier is instelling, getal of commando. Elke bewering draagt haar bewijsklasse: `STERK` / `MATIG` / `ZWAK` / `VERIFIED-LOCAL` (= op deze machine gedraaid en gemeten).

> [!warning] Het uitgangspunt dat vóór alles komt
> De redenering "handheld voelt menselijk want vection" **geldt niet in onze leveringscontext**. Vection-onsetlatentie is 8,3 s op een scherm van 71 graden en **16–17 s op telefoonformaat** (i-Perception 2023). Onze clips duren 8–14 s op ~10 graden beeldhoek: het mechanisme is af vóórdat het begint.
> Handheld is dus een **stijlkeuze en authenticiteitssignaal** — `ZWAK` als perceptieclaim, `MATIG` als stijlconventie. Beoordeel het per shot op smaak, en steek er geen dure rendertijd in.

---

## 1. De as die er wél toe doet: translatie

**`MATIG`, fysiologisch gemeten.** Heimann e.a. (PLOS ONE 2019, *Embodying the camera*) vergeleken STIL, ZOOM en STEADICAM met EEG. Steadicam gaf significant sterkere beta-ERD in de sensorimotorische cortex dan stil (p<0,001). **Zoom verschilde niet significant van stil.** Stimuli van 3000 ms — qua duur dicht bij ons.

> [!info] De regel
> Camera die zich **door de ruimte verplaatst** = het motorsysteem doet mee.
> Lensvergroting (zoom) = perceptueel gelijk aan stilstand.

Binnen translatie maakt de techniek (handheld / gimbal / dolly) weinig verschil voor de kijker. **Kies dus tussen "camera verplaatst zich" en "camera staat stil", niet tussen "wiebelig" en "glad".**

**Praktisch voor Seedance:** een prompt met "push in" rendert vaak als **zoom**, niet als fysieke nadering — dus als non-effect. Controleer het gerenderde resultaat op parallax: verschuiven voor- en achtergrond ten opzichte van elkaar? Zo nee, was het zoom. Zie [[seedance-2-5]].

---

## 2. Het snelheidsplafond: 6,4 pixels per frame, in elke richting

**Gecorrigeerde rekening.** De cinema-vuistregel (één beeldbreedte per 7 s bij 24 fps/180°) vertaalt op 1080 breed bij 30 fps naar **1080 / (5,6 × 30) = 6,4 px per frame**. Dat px-per-frame-getal is de invariant.

> [!danger] Weerlegd: de oude verticale norm
> De eerder circulerende verticale norm van 1920/5,6 = 343 px/s = 11,4 px/frame is **1,78× zwaarder belast** — precies wat je verticaal wilde vermijden. Niet meer gebruiken.

| Richting | Plafond | Volle beelddimensie duurt |
|---|---|---|
| Horizontaal (1080) | 6,4 px/frame = **192 px/s** | 5,6 s |
| Verticaal (1920) | 6,4 px/frame = **192 px/s** | **10 s** |

**Nuance `MATIG`:** de regel is geijkt op bioscoop (~36–40 graden beeld). Op telefoon (~10 graden) is de hoeksnelheid bij dezelfde pixelsnelheid ruwweg **3,5–4× lager**, dus het echte plafond ligt waarschijnlijk fors hoger. Er bestaat geen meting op telefoonformaat. **Behandel 6,4 px/frame als conservatieve ondergrens, niet als verbod:** eronder blijven voor "quiet luxury", eroverheen mag voor energie — bewust.

---

## 3. Handheld-taal

### 3.1 Opnemen met de telefoon (goedkoopst en beste)

| Instelling | Waarde | Waarom |
|---|---|---|
| Resolutie | 4K als het kan, anders 1080×1920 | Overscan voor stabilisatie/crop |
| Framerate normale shots | 30 fps | Levering |
| Framerate voor ramps | **120 fps** (240 voor extreem) | Zie §6 |
| Stabilisatie in camera-app | **UIT** bij bewust handheld, AAN bij loopshots | Dubbel stabiliseren geeft "jelly" |
| Belichting / witbalans | **vergrendeld** (tap-and-hold) | Pompende AE is de #1 amateursignatuur |
| Focus | **vergrendeld** bij macro | Hunting op glanzend metaal |
| Lens | Hoofdcamera (1×), **nooit** de ultrawide voor product | Randvervorming = schakelvervorming = Hard Rule 2 |

### 3.2 Handheld synthetisch opleggen (op Seedance-output)

> [!warning] Doe eerst de leesbaarheidstest (§5)
> `ZWAK`: `rotate` resampelt elk frame bilineair en `crop` kapt x/y af naar hele pixels. Dat verzacht fijne schakeldetail en botst rechtstreeks met Hard Rule 2.

**Frequentieregel, gecorrigeerd.** Bij 30 fps output is een 7,5 Hz-laag **niet als beweging renderbaar** (4 samples per cyclus) en 7,5 Hz is exact fps/4 — de meest rationele verhouding tegen een 30 fps-rooster, dus precies het zichtbaar herhalende patroon dat je wilde vermijden.

> Houd alle oscillatie **onder 3–4 Hz** (minstens 8 samples per cyclus) en kies frequenties die **geen gehele deler** van de framerate zijn. Werkbare set bij 30 fps: **0,53 / 1,43 / 1,79 / 1,87 / 2,91 Hz.** Wil je fijnere tremor: render op 60 fps.

`VERIFIED-LOCAL` — gedraaid, levert 1080×1920, 120 frames uit 4 s, blijft binnen overscan:

```bash
ffmpeg -y -i src.mp4 -vf "rotate='0.0022*sin(2*PI*0.53*t)+0.0013*sin(2*PI*1.87*t+1.1)':fillcolor=none,crop=1080:1920:'(in_w-1080)/2+18*sin(2*PI*0.61*t)+9*sin(2*PI*1.43*t+2.2)':'(in_h-1920)/2+22*sin(2*PI*0.47*t+0.8)+11*sin(2*PI*1.79*t)'" -c:v libx264 -crf 19 -pix_fmt yuv420p handheld.mp4
```

**Voorwaarde:** de bron moet groter zijn dan 1080×1920. Bij bron 1188×2112 (1,1×) is de marge 54 px horizontaal en 96 px verticaal; de keten gebruikt maximaal ~31 px. Dat past. Kleiner dan 1,1× overscan → randen lopen leeg.

| Gevoel | Crop-amplitudes (px) | Rotatie (rad) |
|---|---|---|
| Bijna stil, "iemand houdt hem vast" | 6 / 3 | 0,0008 / 0,0005 |
| **VEYR-standaard** | **18 / 9 en 22 / 11** | **0,0022 / 0,0013** |
| Onrust, straat | 40 / 20 | 0,005 / 0,003 |
| Paniek | 80 / 40 | 0,010 / 0,006 |

> [!danger] Paniek-variant niet lichtvaardig gebruiken
> Dezelfde literatuur waarin vection wordt gemeten, is de literatuur waarin vection de noodzakelijke voorloper is van visueel geïnduceerde misselijkheid. Op een autoplay-feed die mensen in de bus bekijken is dat een reëel risico op wegscrollen bij een minderheid — en een toegankelijkheidskwestie.

### 3.3 Handheld dempen in plaats van opleggen (zelf gefilmd materiaal)

`VERIFIED-LOCAL` — beide passes gedraaid:

```bash
ffmpeg -y -i hh.mp4 -vf vidstabdetect=shakiness=6:accuracy=15:result=t.trf -f null -
ffmpeg -y -i hh.mp4 -vf vidstabtransform=input=t.trf:smoothing=10:zoom=1:optzoom=0,unsharp=5:5:0.6 -c:v libx264 -crf 19 -pix_fmt yuv420p stab.mp4
```

`smoothing=10` = venster van 21 frames → snijpunt rond **1,4 Hz**: alles trager dan 1,4 Hz blijft (de "menselijke" drift), alles sneller wordt weggehaald (de rammel). Méér handheld houden: `smoothing=4`. Gimbal-glad: `smoothing=30`.

---

## 4. Drie bewegingen met exacte parameters

### 4.1 Whip pan

Een bewuste overtreding van het snelheidsplafond, die werkt *omdat* alles onleesbaar wordt. De blur is het punt.

| Parameter | Waarde |
|---|---|
| Duur | **4–6 frames** bij 30 fps = 133–200 ms |
| Snelheid | ≥ 200 px/frame (31× het plafond) |
| Opname | Film op **120 fps** met lange sluitertijd, of synthetiseer met `tmix` |
| Plaatsing | Als **overgang tussen twee shots**; snit in het midden van de blur |
| Audio | Doorlopend. Eventueel één luchtige "whoosh" die het snitframe **overlapt**, niet ermee samenvalt |

Synthetische whip pan uit een statisch shot — blur meebakken via `tmix` op hoge fps vóór terugbrengen naar 30:

```bash
ffmpeg -y -i src120.mp4 -vf "tmix=frames=6:weights='1 1 1 1 1 1',fps=30" -an -c:v libx264 -crf 19 -pix_fmt yuv420p whip.mp4
```

> **Regel:** een whip pan mag nooit over een leesbaar productmoment lopen. Whip *naar* het product toe, dan stilstaan; nooit whip *over* het product heen.

### 4.2 Snap zoom

Zoom is perceptueel gelijk aan stilstand (§1). Een snap zoom werkt niet omdat de camera nadert, maar omdat het een **abrupte schaalverandering** is — een aandachtsschok, geen ruimtelijke ervaring.

| Parameter | Waarde |
|---|---|
| Duur | **3–5 frames** bij 30 fps = 100–166 ms |
| Schaalsprong | 1,0 → 1,4 (subtiel) tot 1,0 → 2,2 (hard) |
| Curve | Snel eruit, hard tot stilstand. Geen ease-out |
| Waar | Op een **moment dat mag worden opgemerkt**: klik van de sluiting, landing van de vlinder |
| Audio | Transient op **exact** het eindframe |

```bash
ffmpeg -y -i src.mp4 -vf "scale=2160:3840,zoompan=z='if(lt(in_time,1.0),1.0,if(lt(in_time,1.15),1.0+2.67*(in_time-1.0),1.4))':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30" -c:v libx264 -crf 19 -pix_fmt yuv420p snap.mp4
```

Upscale eerst naar 2× zodat de zoom geen resolutie kost.

### 4.3 Push-in — doe het als echte translatie

Een push-in is alleen iets waard als de camera **daadwerkelijk door de ruimte beweegt** (parallax tussen voor- en achtergrond). Anders is het zoom en dus perceptueel niets.

| Parameter | Waarde |
|---|---|
| Snelheid | Blijf onder 6,4 px/frame equivalent aan de beeldrand |
| Duur | Minimaal 3 s voor een merkbare push, 5–8 s voor "quiet luxury" |
| Boog | Optioneel. "Geef hem een lichte boog" is een **smaakkeuze zonder bewijs** (`ZWAK`) — de vection-onderbouwing eronder geldt niet op telefoon |
| Bij Seedance | Vraag om **fysieke verplaatsing**, controleer op parallax, respecteer de keyframe-val |

---

## 5. De enige test hier die een merkregel raakt

**Doe dit vóór je de handheld-keten adopteert.**

```bash
# Render dezelfde ketting-close-up zonder en met de keten
ffmpeg -y -i clean.mp4 -vf "crop=400:400:340:760,scale=1200:1200:flags=neighbor" -frames:v 1 links-clean.png
ffmpeg -y -i handheld.mp4 -vf "crop=400:400:340:760,scale=1200:1200:flags=neighbor" -frames:v 1 links-hh.png
```

Leg de twee PNG's naast elkaar. **Kun je in beide evenveel schakels tellen en is de sluiting even scherp begrensd?** Zo nee: de keten gaat niet op productmateriaal. Dat is Hard Rule 2, geen smaakkwestie.

### De kostenafweging die de eigenlijke beslissing is

| | Zelf filmen | Seedance + handheld opleggen |
|---|---|---|
| Kosten | **€0** | Credits + extra renderpas |
| Framecontrole | **Volledig** (120/240 fps native) | Vast (24 fps native) |
| Resamplingverlies | **Geen** | Rotate + crop resamplen elk frame |
| Productfideliteit | **Gegarandeerd — het is het echte product** | Risico, moet per shot bewezen |
| Waar het wint | **Alle productclose-ups** | Werelden die je niet kunt filmen: barokke hal, panter, vlinderzwerm |

> [!success] Beslissing (Hard Rule 4)
> Productclose-ups film je zelf. Seedance is voor de merkwereld, niet voor de macro.

---

## 6. Speed ramping, stap voor stap

### 6.1 Opname-instellingen

| Wat | Waarde | Waarom |
|---|---|---|
| Framerate | **120 fps** (240 alleen voor extreem) | Native slowfactor = bron-fps / output-fps = **4×** |
| Resolutie | 1080×1920 minimum, 4K als de telefoon 4K@120 kan | Ruimte voor crop |
| Sluitertijd | Zo lang als de app toelaat, richting 1/240 s bij 120 fps | Zie formule |
| Belichting | **Vergrendeld** | Ramps maken AE-pompen dodelijk zichtbaar |
| Licht | Meer dan je denkt; 120 fps kost ~2 stops | Anders ruis, en ruis eet bitrate |

**Sluiterhoekformule** (`STERK`, onafhankelijk afgeleid en kloppend):

> **effectieve hoek = opnamehoek × (output-fps × slowfactor) / bron-fps**

Bij de **natieve** slowfactor (bron-fps / output-fps) blijft de opnamehoek exact behouden. 120 fps bron → 30 fps output geeft natief 4×; alles wat je op 4× afspeelt heeft precies de bewegingsonscherpte die je hebt opgenomen. Sneller dan natief = schokkeriger; langzamer bestaat niet zonder frames te verzinnen.

### 6.2 De curve

Je definieert **niet** een snelheid per moment, maar **de uitvoertijd als functie van de brontijd**. Met een smoothstep-versnelling S(u) = 3u² − 2u³ over interval [a,b] en multiplier k van k₀ naar k₁:

> O(t) = O(a) + k₀·(t−a) + (k₁−k₀)·(b−a)·(u³ − u⁴/2), met u = (t−a)/(b−a)

k = 1 → real-time, k = 4 → volle native slow motion.

**VEYR-standaardcurve** (bron 4 s @ 120 fps → output 8,5 s @ 30 fps):

| Bronsegment | k | Wat het is |
|---|---|---|
| 0 → 1,0 s | 1,0 | Real-time aanloop |
| 1,0 → 1,5 s | 1,0 → 4,0 | **De ramp in** (smoothstep; 0,5 s bron = 1,25 s output) |
| 1,5 → 2,5 s | 4,0 | **Het moment** — 1 s bron = 4 s output |
| 2,5 → 3,0 s | 4,0 → 1,0 | **De ramp uit** |
| 3,0 → 4,0 s | 1,0 | Real-time uitloop |

Breekpunten in uitvoertijd: 0 → 1,0 → 2,25 → 6,25 → 7,5 → **8,5 s**.

### 6.3 De commando's

Getest op deze machine (ffmpeg 9.0-full, gyan.dev). **Windows-noot:** draai deze in Git Bash. In PowerShell moet je het hele `-vf`-argument in dubbele quotes zetten en de enkele quotes binnenin laten staan.

**Stap 1 — bronmateriaal controleren**

```bash
ffprobe -v error -show_entries stream=width,height,r_frame_rate,nb_frames -of csv=p=0 src120.mp4
```

Staat er geen `120/1` of `119.88/1`, dan heeft je telefoon de clip al "geconformeerd" naar 30 fps en is de slow motion ingebakken. Dan kun je niet meer rampen — opnieuw filmen.

**Stap 2 — de ramp** (`VERIFIED-LOCAL`: levert exact 8,500000 s / 255 frames)

```bash
ffmpeg -y -i src120.mp4 -vf "setpts='(if(lt(T,1), T, if(lt(T,1.5), 1+(T-1)+1.5*(pow((T-1)/0.5,3)-pow((T-1)/0.5,4)/2), if(lt(T,2.5), 2.25+4*(T-1.5), if(lt(T,3), 6.25+4*(T-2.5)-1.5*(pow((T-2.5)/0.5,3)-pow((T-2.5)/0.5,4)/2), 7.5+(T-3))))))/TB',fps=30" -an -c:v libx264 -crf 19 -pix_fmt yuv420p ramp.mp4
```

De `1.5` in de rampsegmenten is (k₁−k₀)·(b−a) = 3 × 0,5. Pas je de rampduur of de slowfactor aan, dan verandert dat getal mee.

**Stap 3 — echte richtingsblur toevoegen** (`VERIFIED-LOCAL`: 8,500000 s)

```bash
ffmpeg -y -i src120.mp4 -vf "tmix=frames=4:weights='1 1 1 1',setpts='(if(lt(T,1),T,if(lt(T,1.5),1+(T-1)+1.5*(pow((T-1)/0.5,3)-pow((T-1)/0.5,4)/2),if(lt(T,2.5),2.25+4*(T-1.5),if(lt(T,3),6.25+4*(T-2.5)-1.5*(pow((T-2.5)/0.5,3)-pow((T-2.5)/0.5,4)/2),7.5+(T-3))))))/TB',fps=30" -an -c:v libx264 -crf 19 -pix_fmt yuv420p ramp_blur.mp4
```

`tmix` staat **vóór** `setpts`, op de volle 120 fps. Daar zitten de frames die de blur moeten leveren.

**Stap 4 — 9:16 afwerken en muxen**

```bash
ffmpeg -y -i ramp_blur.mp4 -i mix.wav -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p" -c:v libx264 -crf 19 -preset slow -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart VEYR-clip-1080x1920.mp4
```

**Stap 5 — platformsimulatie vóór upload**

```bash
ffmpeg -y -i VEYR-clip-1080x1920.mp4 -c:v libx264 -b:v 2M -maxrate 2M -bufsize 4M -preset slow -pix_fmt yuv420p -c:a copy sim-platform.mp4
```

Bekijk op je telefoon. Zijn de schakels nog te tellen?

### 6.4 De vijf fouten die het goedkoop maken

1. **Meer vertragen dan de natieve slowfactor.** 120 → 30 fps geeft 4×. Vraag je 6×, dan moet `minterpolate` frames verzinnen, en die verzint hij fout op glanzend metaal: rubberachtig vervormen en occlusie-artefact rond de schakels. Dat is exact een Hard Rule 2-overtreding. **Blijf op of onder natief.**
2. **De ramp te kort maken.** Onder ~0,3 s bron leest een ramp als hapering, niet als curve. **Minimaal 0,4 s bron** (= 1 s output bij 4×) per ramp.
3. **Rampen op een moment zonder gebeurtenis.** Een ramp die nergens *op* landt is stijl zonder inhoud. De vertraging moet het beslissende beeld raken: de landing, de klik, de val op de huid. Zet het moment op ongeveer **60% van de traagste sectie**.
4. **`tmix` ná `setpts` zetten.** Dan meng je uitvoerframes die al vertraagd zijn → ghosting in plaats van bewegingsonscherpte. Altijd op de volle bronframerate.
5. **AE en witbalans niet vergrendelen.** In een 4× vertraagd shot duurt een belichtingssprong van 5 bronframes ineens 0,66 s. Onmiskenbaar amateur, en niet meer te repareren.

**Bonusfout, specifiek voor ons:** 60 fps uitleveren en dan alsnog op 30 fps renderen. TikTok accepteert 60 fps upload. Lever je op 60 fps, dan houd je de bewegingsonscherpte-winst van hoge sluitersnelheden vast en kun je fijnere handheld-frequenties gebruiken. **Kies bewust per shot** in plaats van standaard alles naar 30.

---

## Gerelateerd

- [[video-montage]] — daar staan snit, ritme en de afwerkketen; camerabeweging kiest de shots, montage bepaalt waar ze breken.
- [[perceptie-en-beeld]] — levert de perceptieregels (focuspunt, veilige band, codec) waar het snelheidsplafond en de handheld-keuze op steunen.
- [[veyr-contentformule]] — vertaalt deze bewegingen naar het vaste clipformat, zodat je niet per shot opnieuw beslist.
- [[seedance-2-5]] — voor de merkwereldshots waarop je handheld synthetisch oplegt, inclusief de zoom-versus-translatie-val in prompts.
