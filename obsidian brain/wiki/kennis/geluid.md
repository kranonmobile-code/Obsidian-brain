---
tags:
  - kennis
  - geluid
  - veyr
  - video
project_id: serhat-second-brain
knowledge_id: geluid-sonisch-merkelement
type: kennis
status: in-draft
updated: 2026-08-19
owner: Serhat
fact_carrier: false
lookup: true
---

# 🔊 Geluid — het sonische merkelement, opnemen en mixen

> [!warning] Vertrekpunt: er is nog niets
> Alle **22 bestaande VEYR-clips zijn stil** — 0 van de 22 heeft een audiospoor ([[veyr-shotbibliotheek]]). Het sonische merkelement bestaat dus **niet**; het moet gemaakt worden vóór de eerste publicatie. Dit hoofdstuk is een bouwinstructie, geen beschrijving van bestaand materiaal.

Bewijsklassen in dit document: `STERK` · `MATIG` · `ZWAK` · `VERIFIED-LOCAL` (op deze machine gedraaid en gemeten).

## 1. De poort die eerst open moet: muzieklicentie

> [!danger] Juridische blokkade, geen smaakkwestie — raakt Hard Rule 1
> VEYR post promotionele content. Een **TikTok Business Account mag alleen de Commercial Music Library (CML)** gebruiken. Trending sounds en chartmuziek in de algemene bibliotheek zijn uitsluitend voor **persoonlijk** gebruik gelicentieerd, ook bij organische posts. Zodra je als Business Account op "Add Sound" klikt, zie je alleen nog CML. Meta kent een vergelijkbare beperking voor zakelijke accounts.

| Route | Kosten | Gevolg |
|---|---|---|
| **Commercial Music Library** | €0 | Legaal, maar drastisch beperkte muzikale keuzevrijheid |
| Zelf maken (eigen foley) | €0 + tijd | Volledige vrijheid, geen distributiehefboom |
| Licentie kopen | € | Hard Rule 4 (kosten laag houden): niet nu |

**Bij nul budget is CML + eigen foley waarschijnlijk het enige legale pad.** Elk tempo- of toonsoortadvies hieronder is pas uitvoerbaar nadat deze keuze vastligt.

**Het onvermijdelijke dilemma.** Bij nul volgers is de gekozen sound niet alleen esthetiek maar ook een **vindbaarheidskanaal**: meeliften op een trending sound zet je in een bestaande stroom. Dat kan niet als merkaccount. Merkopbouw via een eigen zegel en distributiehefboom via een bestaande sound zijn **onverenigbaar**. Leg de keuze expliciet vast in `decisions.md`; laat het geen impliciete keuze worden.

## 2. Seedance-audio: drie routes, kies er één

Seedance 2.5 verwerkt beeld en geluid in dezelfde latente ruimte, levert **native gesynchroniseerde sfx** en accepteert **tot 10 audioreferenties per generatie**. Het huidige promptblok C (`no BGM; generate only environmental sounds`) gooit die sync mogelijk weg.

| Optie | Wat het is | Kosten van sync |
|---|---|---|
| **(a) Muten** | Seedance-audio weggooien, alles handmatig | Volledige controle, sync kost handwerk |
| **(b) Bedlaag** | Seedance-audio als ambience eronder, eigen foley erboven | Middenweg |
| **(c) Foley als audioreferentie** | Je eigen kettinggeluid als reference invoeren zodat het model **jouw metaal nabootst én synct** | Potentieel goedkoopste route naar perfecte sync |

**Actie:** één testgeneratie per optie, luisteren, kiezen, resultaat noteren in `veyr-seedance.md`. Optie (c) is nergens eerder overwogen en heeft de hoogste onbenutte winst — status: **voorstel**, ongetest.

## 3. Het VEYR sonische merkelement — de spec

> [!info] Wat een sonic logo wél en niet doet
> Rodero's onderzoek naar sonic logos vond dat akoestische kenmerken **geen merkpersoonlijkheid overdragen** (`MATIG`). Het zegel is een **herkenningsmerk, geen betekenisdrager**. Verwacht niet dat het "bescherming" of "waarde" communiceert. Het communiceert precies één ding: *dit is weer dezelfde.*

**VEYR-zegel · 1,4 seconde**

| Element | Tijd | Waarde |
|---|---|---|
| Tik 1 | 0 ms | Lage tik, ongestemd |
| Tik 2 | 190 ms | Zelfde tik, **3 halve tonen lager**, volume 0,85 |
| Metaalstaart | vanaf 240 ms | Loopt in volume **op** (dB-ramp, zie §5 stap 3) |
| Einde | 1,4 s | **Abrupt.** Geen uitfade langer dan 30 ms |

Herschrijving was nodig: een eerdere versie van deze spec zei tegelijk "wegsterven" en "in volume oplopen" — dat kan niet. De oplopende variant is gekozen.

**Bewijs voor het oplopen:** één labstudie met 49 studenten, gemiddelde plezierigheid 5,34 tegen 4,93. `ZWAK` als ontwerpregel — maar het kost niets om te volgen.

**Vast karakter:** één bestand, altijd hetzelfde, nooit gevarieerd. Duur 1,4 s. Doel: een **0,4 s herkenbaar motief** binnen die 1,4 s.

## 4. Opnemen met de telefoon

### 4.1 Doe eerst de AGC-test

Telefoon-opname-apps passen automatische gain en ruisonderdrukking toe die je niet kunt uitschakelen; de "Lossless"-instelling verandert alleen de codec, **niet de verwerking**. Bij zeer stille metaalfoley betekent dat: de gain loopt op tijdens de stilte, de ruisvloer pompt hoorbaar omhoog na elke tik, en juist de metaalstaart die je wil vangen wordt weggeregeld. Een gewone room-tone-test detecteert dit **niet** — die meet constante stilte.

**Test:** neem **één harde tik op, gevolgd door 5 seconden stilte**. Meet dan:

```bash
ffmpeg -i test-agc.wav -af "atrim=1.0:1.5,astats" -f null - 2>&1 | grep -m1 "RMS level dB"
ffmpeg -i test-agc.wav -af "atrim=4.0:4.5,astats" -f null - 2>&1 | grep -m1 "RMS level dB"
```

Ligt de tweede waarde **meer dan 6 dB hoger** dan de eerste, dan pompt je AGC. Oplossing: een app met handmatige gain, óf harder opnemen dan de foley-instructie voorschrijft zodat de AGC niets te regelen heeft.

### 4.2 Opnamerichtlijnen

| Wat | Waarde | Waarom |
|---|---|---|
| Afstand tot bron | **10–15 cm** | Geluidsdruk daalt ~6 dB per verdubbeling — **maar alleen in het vrije veld**. In een kamer met kast en dekens zit je binnen tientallen centimeters al in het diffuse veld en win je minder. Richting klopt, het getal niet (`STERK` met reikwijdte) |
| Ruimte | Kleerkast open, dekens rondom | Gratis absorptie |
| Niveau | Piek rond **−12 dBFS** | Kopruimte voor de AGC |
| Takes | **12 per bron**, 6 bronnen | Je gooit er 10 van de 12 weg |

**De zes bronnen — alle zes met het échte product:**

1. VEYR-ketting op leisteen
2. Sluiting dicht
3. Ketting op ketting
4. Ketting door de vingers
5. Ring op steen
6. Ketting die valt

## 5. De ffmpeg-keten

> [!info] Getest op deze machine
> ffmpeg 9.0-full (gyan.dev), met `afftdn`, `anlmdn`, `arnndn`, `loudnorm`, `sidechaincompress`, `alimiter`, `agate`, `adeclick`, `silenceremove`, `deesser` en `ebur128` beschikbaar. `VERIFIED-LOCAL`.

### Stap 1 — ontruisen (`STERK`)

Meet eerst een stukje pure stilte als ruisprofiel, draai dan:

```bash
ffmpeg -y -i take.wav -af "afftdn=nr=12:nf=-45:tn=1,adeclick,agate=threshold=0.004:ratio=3:attack=5:release=120,highpass=f=90" -c:a pcm_s16le take-clean.wav
```

`tn=1` laat `afftdn` het ruisprofiel zelf volgen. `nr=12` is bewust voorzichtig — hoger laat metaal snel als een telefoonlijn klinken.

### Stap 2 — pitch-shift, 3 halve tonen omlaag (rekenkunde `STERK`, regel `ZWAK`)

```bash
ffmpeg -y -i take-clean.wav -af "asetrate=44100*0.8409,aresample=44100,atempo=1.1892" -c:a pcm_s16le take-low.wav
```

0,8409 = 2^(−3/12) en 1,1892 = 2^(3/12). Wiskundig exact.

> [!warning] Gebruik dit niet als verplichte regel
> De redenering "laag = solide = duur" is een extrapolatie uit **autodeur**-onderzoek. Er bestaat **geen enkele studie over sieraden of zilverkleurig metaal**. Er is een concreet tegenrisico: bij sieraden is **heldere, hoge klank een deel van het materiaalsignaal** — zilver dat dof en laag klinkt kan lezen als plastic of zwaar verguld messing. De autodeur-analogie werkt omdat massa daar kwaliteit *is*; bij een dunne schakelketting is de gewenste associatie eerder helder metaal.

**Maak er een A/B van, geen eis.** Eén clip met ongestemde foley, één met 3 halve tonen omlaag, vijf mensen uit de doelgroep, één vraag: *"welke ketting lijkt duurder?"* Kost €0 en zet de enige echte leemte om in eigen data.

### Stap 3 — het zegel bouwen (`VERIFIED-LOCAL`)

> [!danger] De eerder circulerende versie van dit commando was kapot
> Die leverde **0,700 s** in plaats van 1,4 s: `atrim=0:0.5` plus `adelay=200` geeft een bron van 0,7 s, waardoor de fade op 1,2 s buiten het materiaal viel. Onderstaande versie is gedraaid en gemeten.

```bash
ffmpeg -y -i tap.wav -i ring.wav -filter_complex "[0:a]atrim=0:0.45,asetpts=N/SR/TB[t1];[0:a]atrim=0:0.45,asetpts=N/SR/TB,asetrate=44100*0.8409,aresample=44100,atempo=1.1892,adelay=190|190,volume=0.85[t2];[1:a]atrim=0:1.4,asetpts=N/SR/TB,adelay=240|240,volume='pow(10,(-14+30*min(1,max(0,(t-0.24)/1.06)))/20)':eval=frame[tail];[t1][t2][tail]amix=inputs=3:normalize=0,apad=whole_dur=1.4,atrim=0:1.4,asetpts=N/SR/TB,afade=t=out:st=1.37:d=0.03,alimiter=limit=0.95,loudnorm=I=-16:TP=-1.5:LRA=7[out]" -map "[out]" -c:a pcm_s16le veyr-seal.wav
```

> [!success] Gemeten resultaat
> Duur **1,400000 s**, true peak **−1,5 dBFS**.

#### De envelope-vondst — begrijp dit vóór je de curve aanpast

De staart is apart gemeten in twee vensters:

| Envelope | RMS 0,3–0,5 s | RMS 1,0–1,2 s | Netto |
|---|---|---|---|
| Lineaire ramp +16 dB | −45,1 dB | −46,3 dB | **−1,2 dB — vlak, geen stijging** |
| dB-ramp +30 dB (commando hierboven) | −43,7 dB | −35,9 dB | **+7,8 dB — hoorbaar oplopend** |

**Waarom:** de metaalstaart heeft een **natuurlijke decay** (in de testbron ~17 dB/s). Een oplopende envelope moet die decay eerst compenseren voordat er iets stijgt. **Meet de decay van je eigen opname en zet de ramp minstens 8 dB daarboven.** Anders bouw je een zegel waarvan de kernbelofte niet hoorbaar is.

### Stap 4 — mixen met ducking

```bash
ffmpeg -y -i music.wav -i foley.wav -filter_complex "[1:a]asplit=2[fo][key];[0:a][key]sidechaincompress=threshold=0.05:ratio=6:attack=8:release=220:makeup=1[duck];[duck][fo]amix=inputs=2:normalize=0,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=9[out]" -map "[out]" -c:a pcm_s16le mix.wav
```

> [!warning] "De mix leverde exact −14,0 LUFS" bewijst niets
> `loudnorm=I=-14` staat aan het eind van dezelfde keten — dat getal is een **tautologie**. Gemeten LUFS bewijst dat loudnorm werkt, niet dat de mix muzikaal klopt. Alleen luisteren doet dat, **op een telefoonspeaker**.

### Stap 5 — telefoonspeaker-compensatie

Telefoonspeakers geven niets weer onder ~300 Hz. Heb je de foley omlaag gestemd, dan heb je een probleem gemaakt dat je nu weer moet repareren:

```bash
ffmpeg -y -i mix.wav -af "equalizer=f=1400:width_type=q:w=1.2:g=3" -c:a pcm_s16le mix-phone.wav
```

Sla je stap 2 over, dan heb je stap 5 waarschijnlijk niet nodig. **Dat is een extra argument om de pitch-shift te A/B'en.**

### Stap 6 — controleren

```bash
ffmpeg -i mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -12
```

| Doelwaarde | Norm |
|---|---|
| Integrated loudness | **I ≈ −14 LUFS** |
| True peak | **TP ≤ −1,0 dBFS** |
| Loudness range | LRA 6–12 |

## 6. De QC-lat — vloer versus investering

Eerder onderzoek maakte van MATIG- en ZWAK-bevindingen harde afvinkpunten. Dat is **teruggedraaid**.

**VLOER — elke clip, geen uitzondering:**

| # | Eis |
|---|---|
| 1 | Schoon opgenomen: geen clipping, geen hoorbaar AGC-pompen |
| 2 | −14 LUFS ± 1, true peak ≤ −1,0 dBFS |
| 3 | Hoorbaar en aangenaam op een **telefoonspeaker** (test op een telefoon, niet op monitor of koptelefoon) |
| 4 | **De clip werkt volledig zonder geluid** |

**INVESTERING — rendeert pas bij herhaald bereik; doe het als de vloer staat:**

5. Het zegel, identiek in elke clip.
6. De vaste foley-bibliotheek (6 bronnen × 12 takes).
7. Een pitch-conventie — **na** de A/B van stap 2.

**GESCHRAPT als eis, behouden als optioneel gereedschap:**

- Het **stiltevenster van 250–400 ms** vóór het belangrijkste beeld. Dit staat op een net-significant reactietijdeffect (N=32, p=0,045) in een gedwongen-aandachttaak — drie geldigheidsgrenzen van onze feed vandaan. En in een feed heeft plotselinge stilte een **concurrerende interpretatie die het lab niet kan zien: kapotte audio, en dus een swipe.** Gebruik het rond één specifiek moment, test het op een deel van je clips, maak er geen wet van.

## 7. Wat er stil moet gebeuren

Meta-feeds spelen standaard gedempt; een deel van je bereik hoort **niets** van dit hoofdstuk. Elk hoorbaar element heeft daarom een zichtbare tegenhanger nodig — dit is een ontwerpeis, geen wens.

| Hoorbaar | Stille vervanger |
|---|---|
| Het zegel (1,4 s) | Het merkelement **visueel** op precies hetzelfde moment |
| Het stiltevenster | Een beeldstilstand of een flits van 3 frames |
| De transient bij de landing | Een schaalsprong (snap zoom) |

## 8. De winkel

> [!info] Voor de Shopify-storefront geldt dit hoofdstuk niet
> Video speelt daar gedempt en vaak zonder bedieningselementen. Zegel, ducking en stiltevenster hebben er **nul werking**. Daar telt alleen beeld.

## Gerelateerd

- [[veyr-shotbibliotheek]] — daar staat de meting dat alle 22 clips stil zijn; dit hoofdstuk is de reparatie van die nul.
- [[video-montage]] — de snit- en ritmeregels waarop het zegel en de ducking moeten landen; audio en montage beslissen op dezelfde frames.
- [[veyr-contentformule]] — bepaalt waar in de clip het zegel valt en welk moment de transient krijgt.
- [[seedance-2-5]] — hier kies je tussen muten, bedlaag of foley-als-audioreferentie (§2) en leg je de uitkomst vast.
