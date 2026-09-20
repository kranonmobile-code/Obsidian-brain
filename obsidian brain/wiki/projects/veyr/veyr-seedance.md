---
tags: [veyr, content, video, seedance]
project_id: serhat-second-brain
knowledge_id: veyr-seedance-application
type: procedure
status: current
updated: 2026-09-20
verified_at: 2026-09-20
review_after: 2026-10-04
fact_carrier: true
lookup: true
owner: Serhat
authority_for:
  - veyr-video-generation-procedure
  - higgsfield-account-observations
---

# 🎬 VEYR × Seedance 2.5 — receptenboek

> Hoe het model werkt: **[[seedance-2-5]]**. Beeldwereld en QC-lat: [[veyr-visuals]]. Contentpijlers en videoskelet: [[veyr-content]].
> Deze pagina is het *toepassingslaagje*: vaste VEYR-blokken die in élke prompt gaan, plus kant-en-klare recepten van 14s.

> [!warning] Veranderlijke account- en modelstaat
> De hieronder genoemde Unlimited-status, resoluties en creditkosten zijn observaties van `verified_at`, geen blijvende productspecificaties. Hermeet ze in Higgsfield vóór een betaalde of productie-bepalende run.
>
> **Review 24-08:** de officiële Seedance 2.5-ondersteuning voor losse referenties, hele-seconde-tijdvakken, één doorlopende take en tot 30 beelden is opnieuw gecontroleerd bij ByteDance/BytePlus. De Higgsfield-accountstaat, actuele Unlimited-duurband, resolutie en creditkosten zijn **niet** hergemeten; daarom blijft `verified_at` bewust 13-08 en is de UI-check vóór de AURELIS-run verplicht.

## Werkafspraak
Serhat levert een **idee/concept**; ik lever een **volledige, plakbare prompt** volgens de langformaat-structuur, met de VEYR-blokken al ingevuld. Wat ik van hem nodig heb per opdracht:

1. **Welk product** (echte SKU — geen verzonnen ontwerp) en of er een referentiefoto meegaat
2. **Funnel-taak**: aandacht / verlangen / bewijs / conversie ([[veyr-content]])
3. **Platform + ratio**: TikTok-Reels-Shorts 9:16 · feed 4:5 · site-hero breed
4. **Wereld**: productwereld (leisteen-macro) of campagnewereld (rood/oxblood)
5. **Hook in één zin** — of hij laat die aan mij

## Pipeline-keuze (13-08-2026, herzien na Serhat's correctie)

> [!danger] Hermeten 2026-09-20 — de gratis premisse onder deze pipeline is weg
> `balance`: **0 credits**, plan `ultra`. `models_explore`: `unlim.available: false`. En het transactielogboek van het account zet de gratis route op één dag: **alle elf Seedance 2.5-runs à 0 credits vallen op 13-08** (02:52Z–21:52Z). Vanaf 14-08 rekent hetzelfde model af — samen 677 credits in zeven dagen, met −216 en −156 als duurste losse runs.
>
> Dat betekent twee dingen tegelijk. **Er kan nu niets gegenereerd worden via de MCP**, want elk model kost credits en het saldo is nul. En de onderstaande route “web-UI met Unlimited aan = gratis” is niet langer een gemeten feit; hij is één dag lang waar geweest. Of de Unlimited-periode afliep dan wel of de schakelaar sindsdien uit bleef, is met dit logboek niet te beslechten — de web-UI of de facturatiepagina wel. **Controleer dat vóór je een productieronde plant.** Volledige meting: [[current-state]] `higgsfield_account`.
>
> Wat op 20-09 één keer is hermeten: saldo, unlim-status, de unlim-modellijst en de transactiehistorie. De modelgrenzen verderop (resoluties, duur, referentielimieten) zijn derdepartijfeiten van 19-08 en staan buiten deze hermeting.

Serhat werkt via **Higgsfield**, niet via Dreamina. De routekeuze hieronder blijft de afspraak; alleen de kostprijs ervan is niet langer nul.

- **Genereren op higgsfield.ai in de browser**, met de unlimited-optie aan en standaardduur **14s** — mits de web-UI op dat moment bevestigt dat Unlimited nog actief is. De waargenomen formulering was “onder 15s”; exact 15s gebruiken we pas als de web-UI op dat moment expliciet bevestigt dat dit binnen Unlimited valt. **Is Unlimited uit, dan is dit geen goedkope route maar de duurste**: 2.5 rekent per seconde af.
- **Via de MCP kan 2.5 níét gratis.** `seedance_2_5` staat niet in de unlim-lijst (die dekt alleen 2.0, 2.0 Mini, Kling 3.0, Gemini Omni, Wan 2.7) en het account meldt `unlim.available: false`. Kostprijs gemeten 13-08: **65 credits voor 10s / 720p / 9:16 / zonder audio**. MCP dus alleen inzetten als snelheid of automatisering het waard is.
- **720p is een eigenschap van 2.5 zelf, niet van de MCP** — ook de webmodellijst toont `Seedance 2.5 · 720p · 4s-30s`. Wie 4K wil, moet naar **Seedance 2.0** (4K, en die is wél unlim-waardig), met de bewezen loop-receptuur uit [[veyr-visuals]]. Site-hero's dus 2.0; social 2.5.
- **Langer dan de 14s-standaardclip** → niet één grote render, maar **verlengen** (forward extension) of twee clips met een **seamless transition** aan elkaar.
- Nabewerking blijft van ons: `upscale_video`, `reframe` naar andere ratio's, muziek en tekst in post.
- Naast 2.5 staat **`Seedance 2.5 Edit`** in de webmodellijst (480p–720p, edit video + audio) — dat is de route voor de editing-recepten uit [[seedance-2-5]] §10.

---

> [!warning] Keyframe-val: start + eind met verschillende shotgrootte = gedwongen camerabeweging (geleerd 15-08)
> Geef je een startframe (medium) en een eindframe (macro), dan **moet** het model ertussen induiken — en sleept het de hele achtergrond mee, die daarbij in onherkenbare bokeh verandert. Dat kostte de eerste wandelclip van [[veyr-concepten]] zijn goedkeuring.
> - Wil je een **vaste achtergrond**: geef **géén eindframe** met een andere shotgrootte. Alleen een startframe + `THE CAMERA NEVER MOVES` + een expliciete achtergrondlock ("stays pixel-identical to the first frame ... never transform, blur further, brighten, drift or change scale").
> - Laat de **leesbaarheid uit de acteur komen**, niet uit de lens: "hij brengt zijn hand dichter naar de lens zodat hand en pols groter in beeld komen — maar de camera zelf staat volledig stil."
> - Van medium naar macro ga je met een **cut-in**, niet binnen één shot.
> - **Toets het objectief**: per-frame diff op een achtergrondband (`crop(0,0,720,470)`, 4 fps). Stabiel ≈ 1–3 per frame; boven ±10 transformeert je achtergrond zichtbaar. Meet dít vóór je credits uitgeeft — het wijst meteen de schuldige clip aan.

## De vier vaste VEYR-blokken

Deze gaan **letterlijk** in module 2 (global settings) van elke prompt. Ze zijn de anti-instortlaag.

### Blok A — visuele stijl
*Kies één wereld. Nooit mengen binnen één film.*

> **A1 · Productwereld (PDP-macro, leisteen)**
> `Ruwe gespleten zwarte leisteen als ondergrond, één warm scherend licht van opzij, diepe schaduwen met echte contactschaduw, macro met echte scherptediepte, licht ruwe realistische textuur — niet te donker, niet te glad. Koele precieze highlights op het gepolijste staal. Eén dominant focuspunt, royale negatieve ruimte.`

> **A2 · Campagnewereld (verlangen, rood-gedreven)**
> `Verzadigd scarlet/ruby/oxblood, zwart, ivoor gaas, gepolijst zilver. Modern rood glas, zwart beton, glossy vloeren, nachtelijke stad. Jong, energiek, premium, street-luxury, mysterieus. Cinematisch, ondiepe scherptediepte, zichtbare filmkorrel, geen kleurcorrectie die het plastic maakt.`

### Blok B — productgetrouwheid (Hard Rule 2 — heilig)
> `Het sieraad moet exact het product uit de referentie blijven: identieke schakelvorm, identieke weefdichtheid, identieke sluiting, identieke verhoudingen en dikte. Verbeteren van licht en materiaal mag; herontwerpen niet. Precies één exemplaar in beeld gedurende de hele video. Het aantal schakels, de sluiting en de tag mogen niet morphen, smelten of van vorm veranderen.`

Bij image-to-video: bind het beeld expliciet — `@image1 bepaalt uitsluitend de vorm, het materiaal en de sluiting van [product]. Gebruik de achtergrond van het beeld niet.`

### Blok C — verboden (audio + subs hard, rest zacht)
> `no subtitles. no BGM; generate only environmental sounds and subtle action sounds. Geen tekst, logo's, watermerken of AI-interface in beeld. Geen vervormde handen of extra vingers. Geen smeltende of morphende schakels. Geen zwevende sluiting. Geen gothic, neon, occult, demonisch of game-gevoel. Geen chrome spiegelvloer, geen willekeurige diamanten, rook of props. Geen harde knip, geen objecten die uit het niets verschijnen.`

Muziek en tekst zetten we in post — dat is ook precies waar 2.5 in verbeterd is (het dwingt geen willekeurige BGM en ondertitels meer op).

### Blok D — casting voor on-body (anti-AI-huid)
Cast binnen de vastgelegde VEYR-doelgroep — leeftijdsband en ondergrens staan in [[veyr-doelgroep]], niet hier. Vaste casting-regel, gebouwd op de echte-mensen-formule uit [[seedance-2-5]]:

> `24-jarige Zuid-Europese man met een smal, hedendaags gezicht. Neutrale warme huidtoon met echte textuur — behoud echte fijne poriën, lichte oneffenheden en natuurlijke huidtextuur. Rechte neusrug, duidelijke maar niet overdreven kaaklijn, korte donkere baardschaduw. Rustige, zelfverzekerde blik, niet naar de camera. Kort donker haar, natuurlijk vallend. Zwart open overhemd of zwarte knit met zichtbare stofstructuur. Slanke bouw, ontspannen schouders. Gezicht deels buiten kader (kin-tot-borst crop) — het merkmotief "anoniem = iedereen".`

De **fidelity-suffix** ("behoud echte fijne poriën en huidtextuur") is niet-onderhandelbaar; die haalt de plastic AI-huid weg.

---

## Langer dan de 14s-standaardclip
1. Genereer clip 1 (14s) en keur hem goed.
2. **Verlengen:** `Verleng @video1 forward met 10 seconden. Het eerste frame van het verlengde segment sluit direct aan op het laatste frame van @video1: zelfde compositie, zelfde lichtrichting, zelfde positie van de ketting. Daarna [nieuwe actie]. Natuurlijke verlenging, vloeiende bewegingsaansluiting, verbied hard knippen, verbied objecten die uit het niets verschijnen. Behoud gedurende de verlenging: dezelfde persoon, dezelfde kleding, exact één ketting met identieke sluiting.` Output op `mov`.
3. **Of twee losse clips bruggen** met een seamless transition (§9) — nuttig als we een product-macro en een on-body shot willen verbinden via een *similar object transition* (de ronde curve van de ketting → de hals).

## QC-lat (bovenop [[veyr-visuals]])
Video **afkeuren** bij: product te kort of te klein in beeld · generieke eerste seconde · vorm-morphing van schakels of sluiting · tweede exemplaar dat verschijnt · effect-overload · handvervorming · plastic AI-huid · eindframe zonder richting · zichtbare AI-artefacts · onbedoelde ondertitels of BGM (mag niet meer gebeuren in 2.5 — als het toch gebeurt, staat het verbod niet in de prompt).
Voor loops: de naad-ratio-meting uit [[veyr-visuals]] blijft de objectieve test (≈1,0 = onzichtbaar).

---


## Recepten

De vijf plakbare recepten staan in **[[veyr-seedance-recepten]]** — apart gehouden zodat je alleen het recept opent dat je nodig hebt, in plaats van alle vijf. Zie [[contextdiscipline]].
