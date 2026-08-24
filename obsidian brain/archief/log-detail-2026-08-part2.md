---
tags: [archief, log-detail]
project_id: serhat-second-brain
knowledge_id: log-detail-2026-08-part2
type: log-detail
status: historical
fact_carrier: false
lookup: true
updated: 2026-08-22
---

# Logdetail 2026-08 - log-detail-2026-08-part2

> [!info] Immutable detail archive. The active [[log]] keeps every original header and points here.

---
## [2026-08-15] build | TikTok-cutfilm Fractured Serpentine goud â€” 5 shots, 13 knippen, 75 credits

Serhat vroeg een TikTok-productvideo voor "de armband op mijn bureaublad": nadrukkelijk **geen** saaie inzoomvideo maar een gemonteerde film met knippen, zonder muziek zodat hij zelf een track kan leggen, plus een eindkaart met VEYR-logo en een CTA naar de store. KostenefficiÃ«nt maar hoge kwaliteit, en `npx skills add veedstudio/open-edit` gebruiken voor de eindkaart.

**Productidentificatie ging vÃ³Ã³r de eerste credit.** De drie aangeleverde beelden waren **twee verschillende SKU's**: een gouden box-schakel en een gouden ronde slangenketting. Serhat koos de slang. Die is via de Shopify Admin API teruggevonden als **`fractured-serpentine-bracelet` â€” Fractured Serpentine Bracelet, variant 18K Gold, SKU `YS44923B0W0`, â‚¬24,99, `ACTIVE`**, bevestigd door een 1:1-vergelijking van het live productbeeld met het bestand op de desktop (identieke slangenweefsel, sluiting, verlengschakels, bar-tag en goudtoon). De gouden variant bestÃ¡Ã¡t dus echt â€” er is geen goud getoond van een product dat alleen in zilver leverbaar is. Op de desktop stonden bovendien vier 16384Ã—16384-upscales van dezelfde SKU: weefsel-macro, sluiting-macro, tag+curve en de volledige cirkel. Vier echte hoeken, nul nieuwe beeldkosten.

**Concept:** *het licht is een schakelaar â€” elke knip zet er een stuk meer van aan, tot het hele ding brandt.* Vier losse takes van 5s (`seedance_2_0_mini`, 9:16, 720p, `high`, `generate_audio: false`, 12,5 credits per stuk) met per shot een zelfgesneden 9:16-startframe uit de 16K-bron, dezelfde lichtrichting in elke prompt, en per shot een uitgeschreven eindtoestand. In post uitgesneden tot **13 knippen** met een versnellendâ†’vertragend ritme (0,55s aan het begin, 2,8s aan het eind) â€” knippen kosten geen credits, alleen shots. Export 1080Ã—1920, 24 fps, 15,8s, **zonder audiospoor**.

**EÃ©n shot afgekeurd, twee takes verloren.** Het tag+curve-shot liet in take 1 vanaf Â±1,1s een **tweede bar-tag met verlengschakels** uit een highlight op de ketting groeien â€” de bron heeft er maar Ã©Ã©n. Take 2 met een expliciet COUNT-LOCK-blok loste het duplicaat op maar herkadreerde het shot en gaf de ketting een afgesneden open uiteinde. Beide afgekeurd op Hard Rule 2 en de QC-lat; het shot is geschrapt en de montage herverdeeld over de vier schone takes. Les vastgelegd in [[veyr-seedance]]: *fitting plus lange ketting in Ã©Ã©n kader is de duplicatievalkuil; wil je de sluiting als held, geef hem een eigen extreme macro.* Beide afgekeurde takes staan met `AFGEKEURD-`-prefix in de werkmap.

**`veedstudio/open-edit` is geÃ¯nstalleerd maar onbruikbaar op deze machine.** De skill laadt correct; zijn renderer `veed-engine-cli` is uitsluitend een macOS-arm64-binary en preflight stopt met `unsupported platform MINGW64_NT-10.0/x86_64`. Er is geen Windows-pad. De eindkaart is daarom met Pillow + ffmpeg gebouwd: een zachte scrim, het **officiÃ«le embleem uit `assets/brand/veyr-logo-emblem-transparent.png`** (niet nagetekend), de wordmark VEYR, de live sitetagline *Jewelry, shaped with intent*, en `VEYRJEWELRY.COM` + *tap the link to shop*, gestapeld over het bevroren eindframe zodat het product onder de CTA blijft staan. Het hele blok eindigt boven yâ‰ˆ950/1920, buiten de TikTok-UI.

**Bewust weggelaten van de eindkaart:** prijs, reviews, materiaal- en retourclaims. Die zijn volgens [[current-state]] onbewezen, tegenstrijdig of veranderlijk, en een gepubliceerd videobestand corrigeer je niet zoals een themasectie.

**Credits:** 6 generaties Ã— 12,5 = **75** (saldo 853,25 â†’ 739,25; het verschil bevat ook Ã©Ã©n Seedance 2.5-job van âˆ’39 uit de LANDING-v2-ronde die tussen beide metingen landde â€” teruggerekend via `transactions`, niet via het saldoverschil). Levering: `veyr-theme-workspace` â†’ `tiktok-serpentine-gold/`, met de losse shots, de startframes, de eindkaartlagen en de buildscripts ernaast.

**Niets extern gewijzigd.** Geen Shopify-lezing anders dan read-only, geen thema aangeraakt, niets gepubliceerd. Muziek en publicatie op TikTok blijven Serhats beslissing â†’ [[hot]].

## [2026-08-15] fix | SluitscÃ¨ne TikTok-film hersteld â€” camerabeweging was de vormbreker

Serhat keurde de laatste scÃ¨ne af: *"dit is niet onze armband, vorm is veranderd."* Nagemeten tegen de bronfoto en hij had gelijk. In het sluitshot trok de camera terug om de volledige cirkel te onthullen, en precies in die herschaling hertekende Seedance het product: de ketting werd dunner ten opzichte van de ringdiameter, de weving kantelde van **horizontale ringsegmenten** (echte ronde slangenweving) naar **diagonale gedraaide ribbels** â€” visueel een rope chain, dus een ander product â€” en de ring werd een bredere, plattere ellips met een kleinere sluiting.

**Diagnose:** elke schaalverandering is een uitnodiging om het product opnieuw te tekenen. Shot 4 bewees het tegendeel in dezelfde film: dat beweegt Ã³Ã³k, maar het product blijft even groot in kader en daar bleef de weving wÃ©l correct. Niet de beweging op zich is het probleem, wel het **kleiner worden**.

**Herstel (12,5 credits, Ã©Ã©n generatie).** Een 9:16-sluitplaat gebouwd met Pillow waarin de Ã©chte productfoto al volledig in kader staat op ware grootte, zodat er niets te onthullen valt. De ruimte erboven komt uit een strook van de bron zÃ³nder sieraad, teruggebracht tot 14Ã—2 pixels en weer opgeschaald: kleur en lichtrichting, geen structuur. Een eerste poging met een gespiegelde strook gaf een wazige **spookarmband** bovenin en is verworpen. Daarna opnieuw gegenereerd met een volledig **vastgezette camera** â€” geen zoom, dolly, pan, tilt, rotatie of parallax â€” plus een geometry-lock die de weving letterlijk beschrijft. Het enige dat nog beweegt is het licht dat uit beeld trekt terwijl het goud de gloed het langst vasthoudt.

**Resultaat:** identieke omtrek, dikte, weving, sluiting, verlengketting en tag in elk frame, geverifieerd met zoomvergelijking tegen de bron. De sluitscÃ¨ne is nu bovendien het scherpste beeld van de film, want ze staat op de echte foto in plaats van op een gegenereerde herinterpretatie. Montagevenster objectief gekozen op het gemiddelde pixelverschil per 0,125s: vrijwel alle lichtverandering zat in de eerste 2,8s, de rest was bruikbaar als vriesframe onder de eindkaart. Film blijft 1080Ã—1920, 15,8s, 13 knippen, zonder audiospoor.

**Credits deze ronde:** 12,5. Totaal voor de film nu **87,5**. De afgekeurde take staat als `AFGEKEURD-shot5-settle-terugtrekking-vervormde-ketting.mp4` in de werkmap. Les vastgelegd als de herschaalvalkuil in [[veyr-seedance]]. Niets extern gewijzigd.

## [2026-08-15] fix | LANDING â„– 1 v3 â€” achtergrond in de wandelclip vastgezet
Serhat: *"de scene dat de vlinder op de pols ligt verandert de achtergrond, dit is niet de bedoeling."*
**Eerst gemeten, toen pas credits uitgegeven.** Per-frame achtergronddiff (bovenste band, 4 fps) over beide verdachte clips: clip 3 bleek **vlak** (0,6â€“1,2; alleen de flits piekt) â€” dus niet de boosdoener. Clip 2.5 liep op tot **29,0 per frame, gemiddeld 15,3**, eerste-vs-laatste frame **37,5**. Oorzaak was mijn eigen regie: ik had een push-in van medium naar extreme macro geprompt, waardoor de gang en de luipaard tijdens de wandeling in abstracte bokeh veranderen.
**Fix:** clip 2.5 hergenereerd met **camera volledig vast** en zonder end-frame (het oude eindanker KF5 was juist wat de macro-duik afdwong). De leesbaarheid van de wandeling komt nu uit de *beweging van de arm* in plaats van uit een cameraduik: hij laat zijn onderarm zakken naar de lens, waardoor hand en pols groter in beeld komen terwijl de achtergrond identiek blijft. Nameting: piek **2,92** (âˆ’90%), gemiddeld **1,37** (âˆ’91%), eerste-vs-laatste **7,60** (âˆ’80%) â€” vergelijkbaar met de stabiele clip 3.
De overgang naar de macro is nu een gewone **cut-in** (zelfde armoriÃ«ntatie, sleeve links), wat filmisch klopt; Serhat had daar in v1 ook geen bezwaar tegen.
**Resultaat:** `VEYR-LANDING-01-v3-MASTER-720x1280.mp4`, 31,6 s, 7,9 MB. Clips 1, 2, 3-extended en 4 onaangeroerd. Kosten 39 credits (unlimited stond vandaag uit; balans Â±739 â†’ 700). Afgekeurde versie bewaard onder `landing-01/afgekeurd/`.
**Twee lessen voor de promptbibliotheek** ([[veyr-seedance]]): (1) een start- Ã©n eindframe die sterk in schaal verschillen **dwingen** een camerabeweging af â€” wil je een vaste achtergrond, geef dan gÃ©Ã©n eindframe met een andere shotgrootte; (2) "de achtergrond verandert" is objectief meetbaar met een per-frame diff op een achtergrondband, en die meting wijst de schuldige clip aan vÃ³Ã³r je credits uitgeeft.

## [2026-08-15] build | Lokale videomontage geleerd â€” skill `video-edit`

Serhats opdracht: leer knippen, plakken, versnellen, tijdlijn-editing en sound matching, lokaal en goedkoop, mÃ©t een tijdlijn waarop video's staan met de audiogolf eronder zodat hij per frame ziet wat waar zit en zelf kan bijstellen. Uitgevoerd als user-level skill `video-edit` in `~/.claude/skills/`, dus actief in Ã©lk project. Kennis in [[video-montage]].

**Wat er miste.** De TikTok-film en LANDING â„– 1 zijn gebouwd met een handgeschreven `build.py` per project: EDL als Python-lijst, elk segment naar een los bestand, dan `concat`. Geen audiospoor (vandaar "Serhat legt zelf de track erop"), geen tijdlijn, en elke aanpassing betekende Python bewerken.

**Wat er nu is.** Een montage is Ã©Ã©n JSON-bestand â€” clips met bron-in/out, snelheid, crossfades, stilstaande eindkaarten en audio-elementen met een `at`-positie â€” dat in **Ã©Ã©n ffmpeg-pas** rendert. Daarnaast: `beats` (onset-detectie + tempo via autocorrelatie, alleen numpy), `snap` om knippunten op downbeats te schuiven (droogloop tot `--apply`), `mlt`-export naar Shotcut/Kdenlive, en de **tijdlijn-viewer**: een lokale HTML-pagina met per clip een strook echte frames op een tijd-Ã©n-frameliniaal, de audiogolf op dezelfde as eronder en het beatraster dwars over beide. Randen slepen trimt met ripple, de muziekbalk slepen hersynct, <kbd>S</kbd> splitst, en Export JSON schrijft de montage terug.

**Getest op echt materiaal, niet op speelgoed.** De Serpentine-montage uit `build.py` opnieuw opgebouwd: 11,900 s / 286 frames, exact de som van de clips. Aparte featuretest voor slow motion 0,5Ã—, versnelling 2Ã—, twee crossfades, stilstaand eindbeeld, een 4K-bron met eigen geluid (30â†’24 fps) en een muziekbed â€” beeld geverifieerd op contact sheets (traag bewegende lichtster, overgang precies op 2,29 s, freeze vanaf 3,79 s met identieke frames), audio op de golfvorm (doorlopend bed + luidere sectie + echte uitfade). Viewer-interactie geverifieerd in de DOM: ripple-trim schoof alle elf volgende clips exact âˆ’0,200 s, split leverde 0,400 + 0,400 op, export gaf geldige JSON terug.

> [!bug] EÃ©n echte bug gevangen door een eigen controle
> **Een crossfade overlapt de vÃ³rige clip**, dus de overlap hoort afgetrokken bij het plaatsen van de clip mÃ©t de transitie â€” niet bij het doorschuiven van de vorige. Omgekeerd stond Ã©lke latere clip te laat (bronaudio kwam 300 ms verkeerd) en bij een transitie op de lÃ¡Ã¡tste clip telde de totale duur die clip dubbel: 2,500 s voorspeld tegen 2,083 s werkelijk. Gevonden doordat `render` zijn eigen voorspelling met ffprobe vergelijkt en boven 0,15 s waarschuwt. Die controle blijft staan.

**Twee dingen bewust niet als "opgelost" gemarkeerd.** (1) EÃ©n 4K-clip van 95 Mbit/s in een xfade-keten bufferde minutenlang zonder Ã©Ã©n byte output; achteraf niet reproduceerbaar, dus behandeld als risico met een harde afkap na 900 s plus het advies eerst een proxy te maken â€” geen gediagnosticeerde bug. (2) De MLT-export is structureel geldig en komt overeen met de EDL, maar **Shotcut noch Kdenlive staat op deze machine**, dus dat ze schoon inlaadt is niet getest. Status `voorstel`.

**Niets extern gewijzigd, geen credits uitgegeven.** Geen Shopify-lezing, geen thema aangeraakt, niets gepubliceerd. Alles draaide op ffmpeg 9.0, Python 3.13 en numpy die er al stonden; nul installaties, nul kosten. De TikTok-cutfilm kan nu mÃ©t muziek worden opgeleverd â€” welke track, en of er gepubliceerd wordt, blijft Serhats beslissing â†’ [[hot]].

## [2026-08-15] fix | SluitscÃ¨ne ronde-buisdoorsnede â€” 4K uit de 16K-bron, camera boogt zonder herschaling

Serhat's tweede correctie was scherper dan de eerste en legde de echte fout bloot: *"de y-axis vorm is eigenlijk een cirkeldiameter buis, maar bij bovenaanzicht lijkt hij ovaaldiameter buis vormig, beetje plat en te breed â€” daardoor lijkt het een ander bandje."* Plus twee expliciete instructies: de camera **moet** bewegen, en niet te snel tevreden zijn.

**Diagnose, twee oorzaken.** (1) **Bronvermenging.** Ik bouwde de sluitplaat uit de live Shopify-PDP-foto terwijl alle goedgekeurde close-ups uit de 16K desktop-renderset komen. Naast elkaar op gelijke ringgrootte tonen die twee beelden van dezelfde SKU een zichtbaar verschillende ketting. (2) **Pixeldichtheid.** Op 720p is de ketting in een wijd shot nog geen 10 px dik; in tien pixels kÃ¡n geen model een ronde buis met lichtkern en dubbele afval tekenen, dus vult het in met een breed lint. Dat is geen promptprobleem maar een resolutieprobleem.

**Meetgereedschap dat niet werkte, en dat is ook een les.** Ik bouwde twee numerieke maten (breedte/ringdiameter plus plateau-aandeel van het lichtprofiel). Die **spraken elkaar tegen tussen verschillend belichte beelden** en waren dus onbruikbaar als oordeel. De uitsnede-op-gelijke-ringdiameter naast elkaar was meteen beslissend. Geen meetinstrument bouwen als het oog sneller en betrouwbaarder is.

**Herstel (88 credits, Ã©Ã©n generatie).** Nieuwe 9:16-plaat uit `Upscale (3).png` (16384Ã—16384) op 2160Ã—3840, ring op 93% van de framebreedte, zijmarges en bovenruimte opgebouwd uit structuurloze slate-wash. Daarna **Seedance 2.0 `std` op 4K, 4s** met (a) een expliciete **buisdoorsnede-lock** â€” cirkelvormige doorsnede, smalle lichtkern op de rug, symmetrische afval, nooit ovaal/plat/lint â€” en (b) een camera die **in een boog om het onderwerp draait op constante afstand en brandpuntsafstand**, met `no zoom, no dolly, no change of scale whatsoever`. Dat corrigeert mijn vorige oplossing: niet beweging is de vijand, alleen schaalverandering. Output teruggeschaald naar 1080Ã—1920, waardoor het sluitshot nu het scherpste beeld van de film is.

**Verificatie:** ring-uitsnede uit de echte foto naast frames op t=0,1 / 2,0 / 3,9 â€” identieke buisdiameter, identieke dwarse ringsegmenten, identieke lichtkern met afval naar beide randen. Beweging doorlopend en constant (frame-diff Â±3,4 gedurende het hele shot, tegen weggezakt naar 0,3 bij de afgekeurde stilstaande versie).

**Eindkaart aangepast:** met de ring groter in kader begint de bovenste boog al op yâ‰ˆ755/1920, dus de lockup is gecomprimeerd naar y95â€“670 (embleem 218 px) met een `assert bottom < RING_TOP` in het bouwscript, zodat een latere aanpassing de tekst nooit stilzwijgend over het juweel kan schuiven.

**Nieuwe open vraag, trust-relevant:** welke van de twee beeldsets geeft het fysieke product juist weer? Zonder sample niet vast te stellen, en het raakt wat de klant op de PDP ziet â†’ [[open-questions]], [[veyr-trust-remediation]].

**Credits deze ronde:** 88. Totaal voor de film **175,5**. Twee afgekeurde sluittakes bewaard met `AFGEKEURD-`-prefix. Film blijft 1080Ã—1920, 15,8s, 13 knippen, zonder audiospoor. Niets extern gewijzigd.

## [2026-08-18] verify | Brein doorgemeten, schijf opgeruimd, doelgroep beslecht

Drie dingen, alle drie meetbaar.

**Brein gemeten** ([[brein-architectuur]], nieuw): 44 notities, ~129k tokens, 575 edges = 30% graphdichtheid waarvan 33% ceremoniÃ«le voettekstlinks. Log 93 KB (21% van het brein), 1.594 tekens per entry. 17 notities zonder `updated:`, 4 `review_after` verlopen zonder gevolg. Kernbevinding: elk vluchtig feit leeft in ~8 notities; `Basic` en `Advanced` staan vandaag beide in 12. Instrument `tools/brain-check.ps1` meet T1â€“T8 deterministisch en hangt sinds vandaag in de SessionStart-hook (6,1 s, nul API-tokens). **RAG afgeraden met bewijs** â€” semantische ranking is statusblind en zou de tegenstrijdige waarden mÃ©t citaten teruggeven.

**Schijf opgeruimd:** 158 bestanden verplaatst naar `_OPRUIMEN-2026-08-18\` met manifest en restore-script; 46 mp3's gesorteerd naar `Music\van-downloads\`. Vier concurrerende VEYR-kennisstores in Documents (1.039 bestanden) na oogst gestaged. Niets verwijderd; geen schijfruimte vrijgemaakt tot Serhat de staging leegt.

**Twee ongeregistreerde bronnen gevonden en geoogst** â†’ [[sources]]. `veyr-master-manual-2026-04-02` blijkt de oorsprong van het trustprobleem: het schrijft *"Material messaging (always use these): Waterproof Â· Tarnish resistant"* voor als huisstijlregel. `veyr-style-dna-2026-04-15` spreekt het AI-Factory-schema uit dezelfde maand frontaal tegen over warm licht. Geoogst: productieritme en herkomstpoort â†’ [[productfotografie]], safe zones en muziek-eerst â†’ [[video-montage]]. Richting en shotlist bewust niet.

**Doelgroep** ([[veyr-doelgroep]], nieuw, status `voorstel`): vier botsende definities (18â€“35 / 16â€“24 / 17â€“26 / 16â€“26) vervangen door **22â€“30, ondergrens 18**. Beslissend: â‚¬39,99 is 50â€“65% van het maandelijkse zakgeld van een Belgische 16-jarige, 25â€“40 is ~45% van de mannelijke juweelkopers, en profilingadvertenties bereiken minderjarigen structureel niet. Strategisch gevolg: trustherstel is geen klusje maar de doelgroepstrategie zelf.

## [2026-08-18] fix | Feitenmonopolie doorgevoerd, brein van 14 naar 3 alarmen

T1 op **0 driftkopieÃ«n** voor alle zeven vluchtige feiten. Voetteksten 31% â†’ 11,9%. Log 95 â†’ 26 KB via [[log-detail-2026-08]] (niets verwijderd). Retour 14 dagen en levertijd max 7 dagen vastgelegd als eigenaarsverklaring â†’ [[current-state]]. Doelgroep `beslist` â†’ [[veyr-doelgroep]]. Labrapport gevonden â†’ [[veyr-materiaalbewijs]]. Methode en drempels: [[brein-architectuur]].

**Eigen fout, hersteld:** `brain-loops.ps1 -Loop E -Apply` las UTF-8 als ANSI en codeerde 36 notities dubbel. Volledig teruggedraaid met `tools/fix-encoding.ps1`; alle tools zijn nu pure ASCII met expliciete UTF-8 I/O.

## [2026-08-18] verify | Werkelijkheidscheck + onderzoeksronde; Ã©Ã©n eigen fout gecorrigeerd

**Vault liep 5 dagen achter.** Hermeting: ander live thema (`202140418382`), 28 actieve producten i.p.v. 17, 2 klanten, plan Advanced bevestigd â†’ [[current-state]]. Reviewclaims en 60-dagenteksten blijken al van de site. Nieuw gevonden: `18K Gold` als variantnaam op 18 producten, waaronder een ring van â‚¬17,99.

**Mijn fout, gecorrigeerd:** ik noemde 0,88 Âµg/cmÂ²/week "de EU-norm" voor nikkel. De REACH-limiet is **0,5**; 0,88 is de EN 1811-beslisdrempel inclusief meetonzekerheid. 0,14 is dus 3,6Ã— onder de limiet, niet 6Ã—. Correctie in [[veyr-materiaalbewijs]] en overal doorgevoerd.

**Onderzoek (13 agents, 6 dimensies + tegentoetsing):** [[consument-psychologie]] herzien met bewijsklasse per principe â€” decoy, Zeigarnik en priming zijn weerlegd, verliesframing in copy is nooit bewezen. Nieuw: [[veyr-vertrouwensladder]] (9 sporten) en [[veyr-contentformule]] (18-21s sjabloon + stopregel). Beslissing "reviews als aanvaard risico" afgesloten: een zwarte-lijstverbod kent geen risico-acceptatie.

**Systeemgat gevonden:** T1â€“T9 meten interne consistentie, niet overeenkomst met de werkelijkheid. Daarom Loop G â†’ `tools/reality-diff.md`; T2 verwijst er nu naar.

## [2026-08-18] build | Shotinventaris + drempel tegen mijn eigen analysebias

**Gebouwd:** `tools/shot-inventory.py` leest alle VEYR-video met ffprobe â†’ [[veyr-shotbibliotheek]]. 22 bruikbare clips, 17 al 9:16, 228 MB. Twee bevindingen die de contentplanning raken: **alle 22 clips zijn stil** (het sonische merkelement uit [[veyr-contentformule]] bestaat dus nog niet) en 17 staan op 720Ã—1280, onder de 1080Ã—1920-lat.

**T10 toegevoegd aan brain-check:** alarm zodra drie opeenvolgende logregels geen `build` bevatten. Aanleiding is mezelf â€” een volledige werkdag leverde verify/fix/verify op en nul output. Analyseren is waar ik naartoe zak; een drempel is de enige betrouwbare correctie.

**Nieuw:** [[veyr-risicoladder]] weegt claims op werkelijke schade (advertentieaccount, betaalprovider, geschil) in plaats van op principe â€” ik had alles even rood gemaakt en dat is niet bruikbaar. [[veyr-trust-remediation]] en [[veyr-policies-14d]] bijgewerkt: drie van de zeven probleemklassen zijn opgelost.

## [2026-08-18] verify | Eerst zelf naar VEYR-beeld gekeken, en meteen een eigen fout gemaakt

Contactsheets uit twee films getrokken met ffmpeg. **Oordeel wezenlijk bijgesteld:** de LANDING-film is sterker dan de notities suggereerden â€” de wereld (gewikkelde figuur, luipaard, maan, scharlaken vlinders) is echt onderscheidend en "Where it lands, it stays." is bruikbare copy zonder claim.

**Eigen fout:** ik schreef het polsshot af als "product onleesbaar" op basis van een thumbnail van 360 px. Op volle resolutie zijn de boxschakels te tellen en is de sluiting correct gevormd. [[productfotografie]] waarschuwt letterlijk voor die val en ik liep er twintig minuten na het lezen in. Regel toegevoegd: nooit oordelen over productbeeld op een contactsheet.

Wat wÃ©l staat: product komt pas rond seconde 14 in beeld (te laat), sluiting ligt frontaal, lichte bloom, en de luipaardschaal leest als fantasy â€” wat [[veyr-brand]] uitsluit. Details in [[veyr-shotbibliotheek]].

## [2026-08-18] ingest | Onderzoek bereik, video-vakmanschap en prijsarchitectuur verwerkt

Vijf sporen met tegentoetsing (11 agents). Nieuw: [[veyr-prijsarchitectuur]] (het 31-dagenplan om legaal een referentieprijs op te bouwen, vijf ankervormen die vandaag al mogen, margetabel per scenario) en [[veyr-bereikplan]] (TikTok â†’ Reels â†’ Shorts â†’ Pinterest; reken op 50â€“300 views voor de eerste 20â€“30 posts). [[veyr-contentformule]] uitgebreid met de vier archetypes en twaalf concrete video-ideeÃ«n; [[productfotografie]] met tien regels voor bewegend beeld.

**Scharnierpunt uit het onderzoek:** de verklaarde levertijd van max 7 dagen is niet haalbaar via rechtstreekse verzending uit China. EÃ©n e-mail aan de leverancier (DDP/DAP Â· IOSS Â· EU-magazijn Â· retouradres Â· legeringscertificaat Â· inkoopprijs) beslecht zes dossiers tegelijk â€” levertijd, douaneforfait, GPSR, retouren, btw en TikTok Shop.

**Twee vondsten die de planning raken:** juwelen vallen buiten de Belgische sperperiode, dus jaarrond echte acties mogen; en een zakelijk account mag alleen de commerciÃ«le geluidsbibliotheek gebruiken, wat eigen foley verplicht maakt.

## [2026-08-18] build | Videofabriek gebouwd: recept naar afgewerkte cut in onder 3 minuten

`tools/make-cut.py` bouwt uit een JSON-recept een 1080Ã—1920-video en **dwingt de merkcode af**: product â‰¥2s aaneengesloten, laatste beat is product, 15â€“25s totaal, geen beat onder 0,4s, en geen zilver en goud door elkaar. Weigert te renderen bij een codefout tenzij je expliciet `--forceer` geeft.

**Aanleiding is een correctie op mezelf.** Ik gaf de mediaan (0â€“5 orders) als verwachting bij een verdeling waarvan ik zelf de lange staart beschreef. Uit de mediaan volgt "wees voorzichtig", uit de staart volgt "neem meer pogingen". De beperkende factor is de kostprijs per poging: 90 minuten per video geeft ~50 pogingen per kwartaal, 20 minuten geeft er 200 â€” het verschil tussen 64% en 98% kans op een hit. Redenering in [[veyr-ambitie]].

**De metaalcontrole bewees zichzelf meteen:** mijn eerste testcut mengde een zilveren polsshot met gouden macro. Tweede cut (`cut/veyr-goud-01.mp4`, 16,2s) is coherent en eindigt stil op het product.

## [2026-08-18] build | Contextdiscipline: methode vastgelegd, T6 herontworpen, zwaarste notitie gesplitst

**Opdracht Serhat:** kostenefficiÃ«nt commanderen en informatie verwerken zonder context vol te laten lopen. Methode staat in [[contextdiscipline]]: delegeer het lezen (niet het denken), kijk vÃ³Ã³r je leest (grep/sed/head), schrijf naar schijf. Plus vijf onderdelen die een agentopdracht goedkoop maken. Gemeten vaste startkosten: **~5.060 tokens per sessie**.

**T6 was verkeerd ontworpen.** Hij telde grote notities, niet dure notities. Een naslagwerk dat je selectief opent mag groot zijn; een notitie in het vaste leespad niet. Nieuw frontmatterveld `lookup: true` zondert naslagwerken uit. Alleen [[decisions]] extra gemarkeerd â€” een register raadpleeg je, je leest het niet. De rest blijft staan als echt werk.

**[[veyr-seedance]] gesplitst:** 6.937 â†’ 2.075 tokens, met de vijf recepten naar [[veyr-seedance-recepten]]. Je opent nu Ã©Ã©n recept in plaats van vijf.

**Etymologie vastgelegd** in [[veyr-brand]]: VÃ© (heiligdom), VerÃ°r (waarde), VeiÃ°r (zeldzame vangst). Register voor copy zonder Ã©Ã©n feitelijke claim â€” en het verklaart waarom "Where it lands, it stays" werkt.

## [2026-08-19] ingest | Video-vakkennis gesplitst in vier notities en ingehangen

Drie nieuwe kennispagina's ([[perceptie-en-beeld]], [[camerataal]], [[geluid]]) plus een herziene [[seedance-2-5]] en een uitgebreide [[veyr-contentformule]]; alle vijf UTF-8 zonder BOM, zonder dubbele codering, `updated: 2026-08-19`. De drie nieuwe staan nu in [[index]] en hebben elk een inhoudelijke inkomende body-link â€” T8 (drie wezen) is daarmee weg.

**EÃ©n echte tegenspraak bewaard in plaats van weggepoetst:** [[video-montage]] noemt een UI-safe-zone van 15/20% en [[perceptie-en-beeld]] rekent een strengere fovea-band uit (y=350â€“1250 op 1920); beide getallen staan er nu naast elkaar met het onderscheid erbij â€” UI zegt wat bedekt wordt, fovea zegt wat scherp gezien wordt, de strengste wint voor het onderwerp.

**T6 bewust laten staan:** [[veyr-contentformule]] is door deze ronde naar 6.547 tokens gegroeid en is nu de zwaarste notitie buiten het naslagwerk. Ik heb hem gÃ©Ã©n `lookup: true` gegeven â€” dat zou het alarm doven zonder het werk te doen; de route is splitsen zoals [[veyr-seedance]] naar [[veyr-seedance-recepten]] ging.

## [2026-08-19] build | Hero-loop "Zaevr & de tijger" â€” 24s-brief, twee runs, naadloze 20s-loop opgeleverd

Serhats brief: maak van de nieuwe hero-still een fast-paced cinematic seamless loop binnen de vaste compositie. Alle 24 referentiefoto's uit de twee WhatsApp-zips geanalyseerd (basisframes, storyboard-6-luik, karaktersheets, vlinder-/omgevings-/logo-/VFX-boards); het rustige basisframe gekozen als start- Ã©n eindanker.

**Run 1 (validatie, 720p, 156 cr)** volgde de elf tijdvakken verbluffend strak, maar bewees twee dingen: de MCP plet `start_image`/`end_image` tot gewone references (geen pixelanker; naad-ratio 2,39) en het woordmerk verspringt van positie/formaat tussen fases. Serhats regiecorrecties daarna: elektriciteit direct nÃ¡ de klap op de R, meer van zijn boards als referentie, logo vastpinnen; de subtiele inzoom beviel en bleef.

**Run 2 (1080p high, 216 cr)** met 14 referenties, bolted-in-place-lock op het woordmerk, adem-camera (push-in tijdens de elektriciteit, tekstueel terug op het beginkader) en hold-bookends: choreografie exact in Serhats volgorde, woordmerk rotsvast, nulzone-drift 0,95 â€” maar de eindpose sluit nog steeds niet op het startframe (naad 2,29). First=last is op Seedance 2.5 via deze route dus gÃ©Ã©n loopgarantie, precies zoals [[seedance-2-5]] als `ZWAK` markeerde.

**Naad in de montage gesloten, niet in het model:** best-matchend framepaar (t=1,0 â†” t=21,5), daar geknipt en een 0,5s-dissolve precies in de poot-uithaal gelegd, waar hij als motion blur leest. Resultaat: 20,0s loop met **naad-ratio 0,658** â€” beter dan de butterfly-master (0,81); â‰¤1,0 = onzichtbaar. Receptuur en meting â†’ [[veyr-visuals]].

**Opgeleverd** in `veyr-theme-workspace` â†’ `hero-loop-zaevr-tijger\`: MASTER 24s 1664Ã—1248 HEVC (67,8 MB) Â· SEAMLESS 20s H.264 (23,7 MB) Â· WEB 1440Ã—1080 (7,2 MB) Â· 13 referenties Â· run 1 onder `AFGEKEURD-`. Credits 372 (saldo 498,75 â†’ 126,75). Status: **in-draft** â€” niets gepubliceerd; hero-richting en publicatie blijven Serhats expliciete keuze â†’ [[hot]].

## [2026-08-19] build | Zaevr-tijgerloop op het draftthema â€” preview desktop + mobiel geverifieerd

In Serhats opdracht ("ja je mag dit gooien op het thema draft") de loop op **"Kopie van Kopie van Kopie van Project 1"** (`202048012622`, UNPUBLISHED) gezet; het MAIN-thema is niet aangeraakt. Web-encode en posterframe naar Shopify Files (`gid://shopify/Video/73316263264590` + `veyr-zaevr-tijger-hero-poster.jpg`); conform de butterfly-les de **origineel-URL** gebruikt, niet Shopify's zwaardere transcode. `templates/index.json` naar de nieuwe URL's; `sections/veyr-hero.liquid` kreeg een **filmmodus**: 4:3-venster i.p.v. het vierkant van de oude luipaardclip, kortere maskramp zodat de V van het in-beeld-woordmerk schoon blijft, overlay-wordmark automatisch verborgen zolang er film speelt (het woordmerk zit Ã­n het beeld en is het beam-doelwit â€” geen dubbele branding), copy onderaan verankerd.

**Serhats live-correctie direct verwerkt:** op mobiel sneed `cover` de zijkanten van het tableau af. Fix: filmmodus mobiel = `object-fit: contain`, volle breedte bovenaan verankerd, overlay boven de film geneutraliseerd, copy in de donkere band eronder. Eerste route via `custom_css` in index.json ketste af op Shopify's 500-tekenlimiet â†’ volledige sectie-upsert.

**Gemeten op de preview** (`?preview_theme_id=202048012622`): desktop 1280Ã—800 venster exact ratio 1,333 rechts uitgelijnd, mobiel 375Ã—812 getoonde film 375Ã—281 = volledig tableau, nul crop; video speelt en loopt (readyState 4), overlay-wordmark verborgen, nul console-fouten. Ã‰Ã©n omgevingsartefact ontrafeld: in een verborgen browsertab bevriest Chrome de video (document.hidden) â€” geen paginabug, de play-rescue van de sectie dekt het.

**Status:** hero op het draft = `in-draft`, preview geverifieerd; **publiceren blijft Serhats knop**. Conflictrij in [[decisions]] en de HOT-bullet geactualiseerd. Nul credits; extern alleen het unpublished thema + twee Files gewijzigd.

## [2026-08-19] fix | Hero-naad mobiel: wit uit de announcement bar en de dode zwarte band weg

Serhat markeerde op zijn telefoon twee dingen: iets wits op de naad tussen de announcement bar en de film, en onnodige lege zwarte ruimte onder de knoppen. Beide eerst **gemeten** in de DOM voordat er iets veranderde.

**Wit boven â€” twee bronnen, geen van beide de hero.** In `veyr-live-bar` liggen precies op de naad (y 108â€“110, hero begint op 111) een voortgangsspoor met `background: rgba(255,255,255,0.05)` Ã©n een shimmer-sweep van 69Ã—36 px met piek-alpha `rgba(220,226,232,0.16)`. Die breedte van 69 px komt overeen met het witte streepje in Serhats screenshot. Opgelost zonder de sectiebestanden te raken: `show_shimmer` â†’ `false` (de sectie-eigen setting; geverifieerd dat het element daardoor `display: none` krijgt) en een `custom_css`-regel van 62 tekens die het spoor van wit naar merkrood `rgba(214,85,67,0.1)` zet. Nameting: **nul lichte elementen** in de band rond de hero-naad.

**Zwarte band onder â€” rekenfout in mijn eigen contain-fix.** De hero stond op `104vw` hoog terwijl de film bij volle breedte maar `75vw` beslaat: 390 tegen 281 px op een 375-scherm, dus **109 px letterbox** waarin de knoppen zweefden. Nieuwe regel voor filmmodus op mobiel: `--veyr-hero-h: calc(75vw + var(--veyr-hero-strip))` en een mediavenster van exact `75vw` hoog, top-verankerd. Het venster valt daarmee samen met de 4:3 van de clip â€” `cover` en `contain` geven identiek beeld, dus geen crop Ã©n geen letterbox â€” en de onderrand van de film raakt de trust-strip.

**Gemeten na de fix** (375Ã—812): hero 365, venster 375Ã—281 ratio 1,333, getoonde film 375Ã—281, **dode band 0 px**, copy 8 px boven de filmrand. Op 430Ã—932: hero 407, film 430Ã—323, dode band 0 px, copy in de lege linkerzone (x 28â€“163), vrij van tijger en Zaevr. Desktop 1280Ã—800 ongewijzigd: venster 619Ã—464 ratio 1,333, 10 px van de rechterrand, strip 104. Nul console-fouten. Nul credits; alleen het unpublished thema aangeraakt.

## [2026-08-19] fix | Obsidian-MCP viel weg in Cowork- en Code-sessies â€” oorzaak gevonden, eigen brug gebouwd

Symptoom in Developer settings: `obsidian` op **failed**, "Couldn't start this server for Cowork and Code sessions (they run their own copy of it) â€¦ Request timed out". In `main.log` staat diezelfde fout terug op 13, 14, 15 en 19 augustus, telkens met `timeout: 60000` â€” dus geen incident maar een terugkerend patroon.

**Niet de schuld van Obsidian.** De Local REST API antwoordde in de meting binnen ~20 ms op `initialize`, ook op protocolversie `2025-11-25` en met de exacte payload van de desktop-client. **De brug was de fout:** `mcp-remote` opent bij het starten zÃ©lf een sessie. Stuurt de client daarna zijn eigen `initialize`, dan antwoordt Obsidian met `Invalid Request: Server already initialized` â€” en dat antwoord draagt `id: null`. De client wacht op `id: 0`, kan het nooit koppelen en loopt tegen de 60s-pooltimeout. Dat het soms wÃ©l werkte is een race: kwam de client-initialize als eerste binnen, dan maakte dÃ­Ã© de sessie aan.

**Oplossing:** `tools/obsidian-mcp-stdio.mjs` â€” een stdioâ†”Streamable-HTTP-brug van ~150 regels die geen eigen initialize doet, de `mcp-session-id` uit het eerste antwoord onthoudt en Ã©lk verzoek beantwoordt met hetzelfde id, ook bij HTTP-fouten of wanneer Obsidian dicht is. Geen `npx`, geen OAuth-discovery, geen callback-poort. Gemeten via een spawn zoals de desktop-app hem doet: handshake + `tools/list` (16 tools) in **0,32 s**, exit 0, schone stderr. De desktop-config eist nog steeds stdio (schema: `command` verplicht), dus een directe `type: http`-entry is geen optie â€” geprobeerd en teruggedraaid.

Status: **in-draft tot herstart** â€” de desktop-app leest `claude_desktop_config.json` alleen bij het opstarten, dus pas na Serhats herstart is te zien of het paneel groen staat. Back-up van de oude config staat naast het origineel. Achtergrond â†’ [[decisions]].

## [2026-08-19] fix | Draftthema: paginagewicht gehalveerd en live-bar herschreven

**Snelheid.** Draft `202048012622` gemeten: 187 requests, 7.464 KB â€” waarvan **7.365 KB Ã©Ã©n video, 98,7% van het geheel**. Oorzaak: het thema wees naar het **rauwe origineel** (`/videos/c/o/v/`) terwijl Shopify er al transcodes van had staan. Vervangen door een gedenoised 720p-variant: **3.868 KB totaal, 48% eraf**, visueel niet te onderscheiden op de getoonde 750Ã—563.

**Live bar herschreven.** Vier commerce-mededelingen onder het logo vervangen door vijf berichten met merkstem: *The rings have landed Â· Worn, not displayed Â· Shipping across Europe Â· Selected pieces, reduced Â· 14 days to change your mind*. "Worldwide shipping" eruit â€” dat was niet waar.

**Eigen fout, hersteld binnen de minuut.** Bij de eerste schrijfactie liet ik zes uitgeschakelde secties uit `templates/index.json` vallen (why, lookbook, daily-wear-test, 316l-education, science-compact, standard-comparison). Allemaal teruggezet en geverifieerd op 13 secties. Serhat had me hier expliciet voor gewaarschuwd na een eerdere fotoverwijdering; de les is dat een volledige-bestandsherschrijving altijd een sectietelling vÃ³Ã³r Ã©n nÃ¡ nodig heeft.

**Twee vondsten voor Serhat:** de draft is een fork van vÃ³Ã³r zijn opruiming â€” de hero-trustlijn draagt `4.9/5` en `1.200+ VERIFIED REVIEWS` weer, en de footer zegt `60-DAY RETURNS`. En de hero (elektrisch blauw, reuzenluipaard, bliksemwordmark) botst met de gedocumenteerde merkregels in [[veyr-brand]]; die notitie loopt achter op wat er feitelijk gebouwd wordt.

## [2026-08-19] build | Draftthema afgemaakt: ticker, badges en footer in de elektrische merkstem

Serhat verklaarde de elektrische richting als geldend en de visuele regels als inspiratie in plaats van wet â†’ vastgelegd in [[veyr-brand]] (nieuwe wereld "Volt"; harde regels 1â€“3 blijven). Draft `202048012622` is nu claimvrij gemeten: hero-ticker herschreven (Full voltage Â· Where it lands, it stays Â· Worn, not displayed Â· Silver-tone steel Â· Sale live Â· shipping/returns/tracked), de zes roulerende productkaart-badges vervangen door labels die op Ã©lk product waar zijn, footer 316Lâ†’silver-tone en 60â†’14 dagen, dode Reviews-link weg. DOM-scan: nul verboden claims zichtbaar, video speelt (720p-variant), geen overflow, 7 secties. Draft blijft ongepubliceerd â€” wacht op Serhats feedback.

## [2026-08-20] build | Live bar herontworpen als Volt-element + witte naad structureel gedicht

**De naad:** gemeten — secties sluiten op 0px, maar de body eronder is puur wit, dus elke subpixel-afronding lekte een haarlijn; de 2px progress-balk versterkte dat beeld. Fix: de bar overlapt de hero nu met `margin-bottom:-1px` (geometrisch geverifieerd: overlap = 1px), rode borders vervangen door eigen gradient-lijnen bínnen de bar.

**Het redesign** (sectie `veyr-live-bar.liquid`, schema en JS ongewijzigd dus alle instellingen blijven werken): ademende dubbele gloed — ember links, elektrisch blauw rechts (13s alternate) · **voltpuls** die bij elke berichtwissel over de onderrand schiet, synchroon met de rotatie · gradient-inkt op accentberichten (ember → volt, 7s) · elektrische progress-fill · CTA-pijl in voltblauw met gloed · wissel met subtiele scale. Reduced-motion schakelt alles uit. Verificatie in DOM: 4 animaties actief, 5 berichten, geen overflow. Draft blijft ongepubliceerd.

## [2026-08-20] build | Kettingstrip vervangen door Serhats bling-referentie + drie live-bar-teksten verrijkt

Uit de bijlage (goud/zilver rope, bron-ID `veyr-rope-chain-bling-2026-08-20`) een **naadloze transparante tegel** gesneden: rij gedetecteerd, naadpunt gezocht via kolomvergelijking (periode 642px), zwart naar alpha, 225×48 → CDN `files/veyr-chain-rope-bling.png`. Visueel geverifieerd op doorloop vóór upload; tegelbreedtes in de snippet aangepast aan de nieuwe verhouding (103px desktop / 84px mobiel). Upload via staged-upload zodat er geen base64 door de context hoefde.

Live bar: de twee berichten die Serhat goed vond staan onaangeroerd; de drie droge zijn verrijkt — *Made to be worn — not kept in a box · Sale live on selected chains & bracelets (no code needed) · 14 days to change your mind — try it at home*. DOM-verificatie: nieuwe ketting laadt (200, 28KB), voltpuls en alle animaties draaien, geen overflow. Draft blijft ongepubliceerd.

## [2026-08-21] build | Scroll-intro VEYR — gescrubde video, gemeten regie, echt embleem

Uit Serhats 14 referenties met Seedance 2.5 twee shots gegenereerd (10s ruimte 90 cr · 4s kettingkaart 36 cr; saldo daarna 0,75) en lokaal tot één film gemonteerd. Daarna een **scroll-gestuurde intropagina** gebouwd: full-viewport muted video die niet afspeelt maar via `currentTime` de scrollpositie volgt, zeven ankers met ongelijke scrollgewichten, tekst die van off-frame inschuift met veerfysica en een rustplateau.

Drie ingrepen die op **meting** rusten, niet op smaak: (1) merkfont uit `config/settings_data.json` van het live thema — **Instrument Serif + Instrument Sans**, schaal H1 72/H2 48/H3 32, `type_case: none`; de eerder gebruikte Cinzel viel onder het verbod op fantasy-fonts. (2) De hand-macro van 3,85–5,60s is **uit de video geknipt** — beeldvullende hand met AI-verzonnen ringen/armbanden, in strijd met productgetrouwheid en met "we tonen geen gezichten"; naad overbrugd met een verticale smeer in plaats van een cross-dissolve, zodat er geen twee lichamen tegelijk leesbaar zijn. (3) Echte **motion blur** via `minterpolate` naar 96fps + `tmix` (180° sluiterhoek) per deelclip apart, want interpolatie over een snit levert rommel op.

Het door Seedance hertekende logo is vervangen door het officiële embleem als **DOM-overlay met radiaal masker** — de vault noemt "logo-vervorming" letterlijk als afkeurcriterium. Twee claims die ik zelf in een eerdere versie had gezet zijn eruit: *Clean silver essentials* (kaal "silver" zonder -tone) en *Made to wear every day* (impliceert duurzaamheid zonder legeringsbewijs). Bestandsnaam met "zaevr" uit de geserveerde map gehaald; op het scherm staat alleen VEYR, conform de niet-doen-regel in [[veyr-zaevr]].

Status: **in-draft**, lokaal op poort 8931. Niets gepubliceerd, geen thema aangeraakt.

## [2026-08-21] build | Scroll-intro in themakopie — draft 202546741582

Meest recente draft hermeten (drie thema's; `202048012622` droeg het werk van 20-08) en via `themeDuplicate` gekopieerd naar **`202546741582` "VEYR scroll-intro draft 21-08"** (UNPUBLISHED). Video (9,7MB, dichte keyframes) en poster via staged upload naar Files-CDN; sectie `sections/veyr-scroll-intro.liquid` + aangepaste `templates/index.json` per staged-URL geüpsert — MD5 servers-side identiek aan lokaal. Oude `veyr_hero` (met o.a. "316L stainless steel"/"Waterproof 316L steel") op `disabled`, nieuwe sectie ervoor in de order. Sectie gebruikt themafonts via `font_face` (geen Google-request), officieel embleem als overlay, sticky-pin i.p.v. fixed. Headless geverifieerd op de preview: sectie rendert, oude hero weg, blob-load van CDN werkt (CORS ok), seeks 5–56ms, Instrument Serif actief, 7 snapmarkers. Scrub-op-scroll zelf vergt zichtbare browser (rAF bevroren bij hidden tab) — mechaniek eerder deze sessie op localhost volledig geverifieerd. **Niets gepubliceerd.** ⚠️ Los hiervan gezien in deze draft: `veyr_bracelet_promo` bevat een hardcoded countdown (6:44:17) + "first 100 people!" — valse urgentie die bij publicatie Hard Rule 1 schendt; niet aangeraakt, wel gemeld.

## [2026-08-21] fix | Intro omgebouwd naar onboarding-overlay — hero hersteld

Serhat: te hard moeten swipen, en de homepage was uitgekleed. Terecht — ik had `veyr_hero` (tijger, wordmark, knoppen) op `disabled` gezet terwijl hij expliciet had gezegd niks van de homepage weg te halen. **Hero staat weer aan**; homepage-order is weer `live_bar > veyr_hero > ...` en ongewijzigd.

Architectuur omgegooid: van sticky-sectie in de paginastroom naar **fixed onboarding-overlay** (z-index 2147483000). Voortgang komt nu uit veeg-/wieldelta's in plaats van documentscroll, met flick-inertie. Gevolgen: (1) snelheid is één instelbaar getal — **1700px voor de hele film tegen 6496px eerder, 3,8x korter**; een rustige veeg van 500px dekt nu 29% van de film in plaats van 2%. (2) Na de laatste veeg (420px voorbij het einde) veegt de laag omhoog weg en wordt uit de DOM verwijderd — terugscrollen naar de intro is onmogelijk, niet verstopt maar weg. (3) `sessionStorage`-vlag zorgt dat een herlaad binnen dezelfde sessie direct op de echte homepage landt. Superlineaire opening-curve geschrapt (was de hoofdoorzaak van het zware swipen), dode zone terug naar 4%.

Geverifieerd op de preview: overlay ligt erover met scrollvergrendeling, hero rendert eronder, skip/enter verwijdert de laag volledig (scroll ontgrendeld, `overflow: visible`, sessievlag gezet), herlaad toont geen overlay meer. De scrub-lus zelf blijft ongemeten in deze omgeving — rAF ligt stil bij een verborgen tab.

## [2026-08-21] fix | Intro 30% trager in de opening + sectie opgesplitst

Serhat: te snel geworden. Openingssegment nu **30% trager** (143,4 → 201,9 px per videoseconde), rest ~19% trager; veegafstand 1700 → 2120px. Beide waarden zijn nu **instelbaar in de theme-editor** (`swipe_total`, `opening_weight`), zodat verder afstellen geen codedeploy meer kost.

⚠️ **Werkwijzeles voor volgende keer:** `themeFilesUpsert` met `body.type = URL` faalt **stil** via deze MCP — geen `userErrors`, lege `upsertedThemeFiles`, bestand onveranderd. Vier pogingen op rij verdwenen zo, inclusief een publieke Files-CDN-URL. `body.type = TEXT` werkt wel en geeft de geschreven bestandsnaam + checksum terug als echt successignaal. **Altijd `upsertedThemeFiles` controleren, nooit op het uitblijven van errors vertrouwen.** Bij TEXT komen ook echte schemavalidatiefouten terug (range mag max 101 stappen en één decimaal hebben).

Sectie daarbij opgesplitst: `sections/veyr-scroll-intro.liquid` (5,1 KB markup + schema) · `assets/veyr-oi.css` (4,5 KB) · `assets/veyr-oi.js` (8,7 KB). Beter cachebaar en per bestand verifieerbaar. Geverifieerd op de preview: assets laden, hero staat er, skip verwijdert de laag volledig, console foutloos. Twee ongebruikte testsnippets (`veyr-oi-tune`, `veyr-write-probe`) staan nog in de draft — `themeFilesDelete` is geblokkeerd door de MCP-veiligheidspolicy, opruimen kan alleen via de admin.

## [2026-08-21] build | Intro: eigen copy, echt woordmerk, veeg-indicator + countdown zichtbaar gezet

Op verzoek van Serhat, alles in draft `202546741582`:

**Copy vervangen** door zijn eigen regels: 1 *"You found us!"* (onder het woordmerk), 2 *"It's time!"* (bij het zweven), 3 *"Remember us!"* (op het zwart). De eerdere regels (*Gravity lets go* / *It's not a pose, it's the mark*) zijn daarmee vervallen. Alle drie zijn nu editor-instellingen (`text_1..3`).

**Woordmerk:** de Instrument Serif-tekst "VEYR" is vervangen door het officiële zilveren woordmerkbestand `veyr-wordmark-transparent-tight-v2.png` (1139×236, RGBA), hetzelfde bestand dat de hero voert — geverifieerd door het van de CDN te halen en visueel te vergelijken met wat Serhat stuurde. Twee plaatsen: openingsbeat (263px breed) en eindkaart (195px).

**Veeg-indicator:** onderaan op de spiegelvloer staat nu *"Swipe up!"* met drie opwaarts rimpelende chevrons. Blijft staan tijdens de opening en **komt terug na 2,2s stilstand** zolang je onder 92% van de film zit — zo leert de bezoeker dat hij omhoog moet blijven vegen.

**Countdown in `veyr-bracelet-promo` zichtbaar gemaakt.** Serhat zag hem nergens; oorzaak was `custom_css: ".veyr-bw__cd-row {display: none;}"` in `templates/index.json`, niet de sectie zelf. Regel verwijderd, klok telt nu af (gemeten: `Ends in 06:43:25` → `06:43:22`, `display: flex`).

> [!warning] Bewuste risico-aanvaarding door de eigenaar — 2026-08-21
> Ik had deze countdown eerder gemeld als valse urgentie: de waarden zijn vast ingesteld (6/44/17) en resetten bij elke paginalading, wat onder de UCPD misleidend kan zijn. Serhat heeft daarop expliciet gevraagd hem juist te tónen. Dat is zijn beslissing over zijn eigen winkel en is hier als **aanvaard risico** vastgelegd, niet als geverifieerd feit — conform de regel dat een aanvaard risico een aanvaard risico blijft. Zie [[veyr-trust-remediation]] en [[decisions]].

Verder niets aangepast. Geverifieerd op de preview: drie teksten correct, woordmerkbron klopt, chevrons + hint aanwezig, hero staat er, console foutloos.

## [2026-08-21] build | Leespoorten, opvallender veeg-hint, nieuw woordmerk, zachte gradients

Draft `202546741582`, op verzoek:

**Leespoorten bij elk tekstmoment.** Je kon voorbij een regel vegen voor je hem gelezen had. Nu zit op de ankers 1/2/4 een poort van 212px breed waar de veeg **5x zwaarder** wordt (kost 470px in plaats van 212px), plus een gegarandeerde **pauze van 420ms** bij aankomst, plus: inertie van een flick wordt gedood zodra je de kern van een poort raakt. Een harde veeg kan er dus niet meer doorheen schieten. Poorten liggen op 646 / 868 / 1494px van de 2120px.

**Veeg-hint sterk opgewaardeerd:** 12px → 15,75px, gewicht 400 → 500, kleur → zuiver wit, chevrons 15px/1,6px → 21px/2,6px, plus een eigen radiaal lichtafval eronder zodat hij op de drukke spiegelvloer loskomt, en een trage zweefbeweging over het geheel. Positie ongewijzigd (7,5vh).

**Gradients ontdaan van zichtbare randen.** De vignette ging van 4 naar **27 kleurstops** die een ease-curve volgen; scrim en logomasker kregen dezelfde behandeling (19 resp. 17 stops). Nergens nog een punt waar het verloop zichtbaar begint.

**Teksten verplaatst:** tekst 1 van 48% → 68% en het woordmerk daar volledig weg (alleen "You found us!" blijft); tekst 2 van 43% → 73%, ongeveer de 3/4-lijn.

**Nieuw woordmerk.** Serhat leverde een gothic-zilveren VEYR aan die afwijkt van het chroom-bestand dat de hero voert. Bijgesneden op de bounding box (1080×350) en de zwarte achtergrond weggesleuteld met een **un-premultiplied luminantie-alpha** (`a = max(r,g,b)`, kleur gedeeld door alpha), zodat compositie op zwart het origineel exact teruggeeft — gemeten gemiddeld verschil 2,1/255. Staat als `veyr-wordmark-gothic-transparent.png` op de CDN en wordt alleen op de eindkaart gebruikt.

> [!warning] Claim ingeperkt — 2026-08-21
> Gevraagd: *"lifelong warranty, strongest & safest, in the market"*. Doorgevoerd is alleen **"Lifelong warranty on every piece"** — een eigenaarsverklaring die Serhat mag doen. Het deel **"strongest & safest in the market"** is bewust NIET geplaatst: dat is een vergelijkende superioriteitsclaim over materiaaleigenschappen ten opzichte van concurrenten, dus een derdenfeit dat bewijs vereist. Het labrapport dekt uitsluitend nikkel/lood/cadmium ([[veyr-materiaalbewijs]]), niet sterkte of veiligheid, en vergelijkende reclame zonder onderbouwing valt onder de UCPD. Serhat schreef "ofz iets", dus dit is als voorstel doorgevoerd en niet als afwijzing; hij kan het alsnog opdragen. Let op: een levenslange garantie is zelf ook een echte, afdwingbare toezegging die operationeel waargemaakt moet worden → [[open-questions]].

## [2026-08-21] fix | Tussenstukken korter, veeg-instructie sterker

Serhat: remmen bij de teksten voelt goed, maar de stukken ertussen kosten te veel veegwerk, en het moet duidelijker dat je moet blijven vegen.

**Poortbreedte losgekoppeld van de totale veegafstand.** Stond in voortgangseenheden, dus hij kromp mee zodra ik de film korter maakte. Nu in **pixels** (`gate_width`, standaard 70px straal = 140px breed). Daardoor kon de vrije afstand omlaag zonder de leespauzes te verzwakken.

Vrije stukken **35% korter**: de segmenten tussen de teksten gingen van 222/404/222/303/323 naar **143/260/143/195/208px**. De opening bleef bewust identiek op 650px = 203px per videoseconde, want die was op zijn verzoek 30% vertraagd. Effectief totaal 2894 → **2163px**, ondanks dat elke poort nu 328px kost tegen 140px vrij.

**Veeg-instructie opgewaardeerd:** stijgend lichtspoor in een verticaal kanaal boven de chevrons · chevrons 21→24px met 3px lijn · "SWIPE UP!" van 15,75 → **20,25px** · nieuwe toelichtingsregel *"Keep swiping to continue"* · sterker lichtafval eronder · zweef- plus schaalpuls op het geheel. De hint blijft nu tot 22% van de film staan (was 10%) en keert al na **1,5s** stilstand terug (was 2,2s).

**Voortgangsdraad** van 2px onderaan het scherm die meegroeit — laat zonder cijfer zien dat er nog meer komt. Bewust een haarlijn en geen teller: een percentage breekt de spanning van de film.

Alles instelbaar in de editor: `swipe_total`, `opening_weight`, `gate_width`, en beide veegteksten. Geverifieerd op de preview, console foutloos.

## [2026-08-21] fix | Gelijkmatig veeggevoel, cue laag, einde knop-only

Draft `202546741582`. Oorzaak van "soms niks, soms vliegen": de 450ms-vasthoudslik at swipes op, en na een poort viel weerstand 5,6x→1x terwijl flick-inertie (max 2600px/s) vrij doorliep. Fix: slik weg, poortsterkte 0,82→0,65 (max ~2,9x, zachte heuvel), voortgang per invoergebeurtenis begrensd op 110px, inertie max 1200 met sterkere demping, playhead-demping 8,5→6,5. **Cue-fix met rootoorzaak:** het thema zet transform+filter op `<main>` (page-transition), waardoor `position:fixed` aan main ankerde i.p.v. de viewport — de hint stond dus nooit waar bedoeld. Overlay wordt nu bij init naar `<body>` gereparent; cue compact (123px) op 17px van de onderrand, onderste 20% van het scherm. **Einde: doorswipen bestaat niet meer** — raw clampt op het totaal, dismiss kan alleen via Enter/skip-knop; de "Swipe up to enter"-hint staat permanent uit. Getest: 60×500px wheel voorbij het einde → overlay blijft; Enter → weg, scroll vrij, hero zichtbaar; console foutloos.

## [2026-08-21] fix | Elke tekst is nu een checkpoint per gebaar

Serhat: tekst 1 stopte elke harde veeg perfect, maar door "It's time" en "Remember us" kon je heen schuiven. Oorzaak: tekst 1 heeft 862px vrije aanloop die een veeg absorbeert; poort 2 ligt maar ~50px na de zone van poort 1, dus het resterende veegbudget boorde er dwars doorheen — weerstand alleen is daar principieel onvoldoende. Fix: **checkpoint per gebaar**. Bij de start van elk gebaar (touchstart; wielburst na >300ms stilte; elke toetsdruk) wordt de grens gezet op het hart van de eerstvolgende tekst (862/1052/1586px); binnen dat gebaar clampt `raw` daar hard en sterft de inertie. Pas een nieuw gebaar veegt verder. De zachte rem eromheen blijft, plus alle eerdere gedrag (knop-only einde, cue, reparent). Getest op de preview: 4 mega-bursts (elk 30.000px input) → overlay blijft staan, Enter sluit netjes, console foutloos. De exacte stopposities per burst zijn headless niet afleesbaar (rAF bevroren bij verborgen pane) — mechanisme is checksum-geverifieerd; gevoelstest op telefoon.

## [2026-08-21] fix | Intro omgezet naar snap-navigatie: een veeg = een scene

Serhat: een veeg liet de tekst verschijnen, maar hem daarna wegkrijgen kostte er nog 2-3 zonder zichtbare verandering. Oorzaak: het model was vrij scrubben met weerstandspoorten. Landen op een tekst kostte veegbudget, en hem er weer af krijgen kostte opnieuw budget — precies in de zone waar de rem het zwaarst was. Elke poging dat met weerstandswaarden op te lossen ruilt "moet te hard vegen" tegen "schiet erdoorheen"; het is geen afstelprobleem maar een modelprobleem.

**Vervangen door snap-navigatie.** De positie is nu een scene-index (0-6) in plaats van een pixelafstand. Tijdens de veeg scrubt de film live mee onder de vinger (max een scene ver, demping k=13 voor strakke koppeling); bij loslaten landt hij altijd op een hele scene (k=6,5, zachte landing). Landingsregel: >22% van de veeglengte, of >5% met snelheid >450px/s, telt als doorgaan — anders terug. Gevolg: in datzelfde gebaar gaat de huidige tekst van het scherm en komt de volgende erin, en een mega-veeg kan nooit meer dan een scene overslaan.

Weerstandspoorten, checkpoints, inertie en `STEP_MAX` zijn hiermee **allemaal vervallen** — de scene-grens doet nu al het werk, dus geen concurrerende mechanismen meer. Zes vegen door de hele intro. Nieuwe instellingen: `beat_swipe` (300px per scene) en `opening_swipe` (480px, alleen de eerste scene, houdt de opening rustiger). `swipe_total`, `opening_weight` en `gate_width` zijn uit het schema.

Geverifieerd op de preview: landingsregel getest op 9 gevallen (mega-veeg vanaf scene 0 en 1 → precies +1; flick 40px @900px/s → +1; 20px traag → blijft; scene 5 mega → 6, niet verder; scene 6 mega → 6; terugvegen -400px → -1). Burst van 80×600px wheel → overlay blijft staan. Enter sluit: overlay weg, scroll vrij, hero zichtbaar. Console foutloos. Het veeg*gevoel* zelf blijft ongemeten — rAF ligt stil bij een verborgen browser-pane.
