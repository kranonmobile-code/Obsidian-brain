---
tags: [kennis, index, technieken, methode]
project_id: serhat-second-brain
knowledge_id: kennis-technieken-index
type: reference-index
status: current
confidence: derived
updated: 2026-09-26
fact_carrier: false
lookup: true
owner: Serhat
source_refs:
  - workflow wf_9a3b3e26-b48, scope kennis-inventaris (314 geïnventariseerde technieken, adversarieel geverifieerd)
---

# Technieken-index — wat dit brein al weet

> [!info] Wegwijzer, geen eigenaar
> Elke techniek hieronder is een **eenregelige, bruikbare formulering** met de notitie die haar bezit. De notitie wint altijd van deze index. Gebruik dit om te herinneren wát er is en waar het staat; lees de eigenaar voor de nuance.

> Geïnventariseerd op 2026-09-26 over de volledige kennislaag, de VEYR-projectnotities, `decisions`, `sources`, `index` en elke notitie met `lookup: true`, plus de docstrings en `--help` van elk script in `tools/`.


## 1 · Projectoverstijgende kennis


### [[seedance-2-5]]  ·  22 technieken

- Promptarchitectuur onder ~15 s: referentiebeschrijving + samenvatting in één zin + specifieke plotbeschrijving + globale aanvulling die herhaalt wat de hele video door moet gelden.  <sup>4a. Basisformule</sup>
- Langformaat 20-30 s in vier modules, waarbij module 2 (global settings met omgeving, stijl, camera, styling, performance, verboden) expliciet de anti-instortlaag is.  <sup>4b. Langformaat-formule</sup>
- Bind elk referentie-asset apart met de vorm '@Image 1 defines ...'; de verzamelvorm '@Images 1 through 4 define the product' is de officieel aangewezen meest voorkomende faalmodus.  <sup>A. Referenties - de exacte verwijssyntax</sup>
- Telzin tegen duplicatie, letterlijk plakbaar: '@Image 1, @Image 2 and @Image 3 are three views of the SAME single chain. Exactly ONE chain exists in the video at all times.'  <sup>NIEUW - de telzin, letterlijk</sup>
- Elk asset krijgt een nummer, een functie én een uitsluiting ('gebruik de achtergrond niet', 'neem alleen het licht'); uitsluitingen zijn niet optioneel.  <sup>5. Referenties binden</sup>
- Is de referentie al accuraat, beschrijf de inhoud dan niet opnieuw - dat botst met de referentie; bij meerdere subjecten geef je expliciete een-op-een-mappings.  <sup>5. Referenties binden</sup>
- Beslis locked versus unlocked vóór je genereert: editing en extension vergrendelen ratio en duur op de bronvideo, en de ratio die je bij de eerste generatie kiest erft alles stroomafwaarts.  <sup>3. Locked vs. unlocked</sup>
- Gebruik output_format `mov` voor editing en extension: dat behoudt kleur, helderheid en audio-continuïteit veel beter dan mp4.  <sup>3. Locked vs. unlocked</sup>
- Timestamps in hele seconden, aaneensluitend zonder gaten of overlap; een tijdvak is een budget en geen montagepunt, te weinig inhoud laat het model beweging verzinnen, en frequenties eisen werkt nooit.  <sup>6. Tijd, ritme en negatieve sturing</sup>
- Negatieve sturing is alleen betrouwbaar voor ondertitels en audio (`no subtitles`, `no BGM`); voor beeldinhoud schrijf je positief, want wat je wél wilt zien is sterker dan wat je niet wilt.  <sup>6. Negatieve sturing</sup>
- Anti-twins-formule voor echte mensen: leeftijd/afkomst + huid met fidelity-suffix + minstens 3-4 gelaatsdetails + blik + haar met omgevingsinteractie + kleding met stoftextuur + lichaamsbouw; de suffix 'retain the true micro pores and skin texture' haalt de plastic AI-huid weg.  <sup>7. Echte mensen zonder AI-gevoel</sup>
- Cameralaag: gangbare termen werken direct, nichetermen vragen term plus zichtbare verandering, en overgangen vragen altijd triggermoment én methode.  <sup>8. Cameralaag</sup>
- Overgangencatalogus van elf types met vaste basisbeperking ('verbied hard knippen, verbied objecten die uit het niets verschijnen'), inclusief mask transition, similar object transition en dynamic relay - en je mag de keuze aan het model delegeren.  <sup>9. Overgangen-catalogus</sup>
- Keyframes (losse beelden in volgorde, geopend met 'gebruik beeld 1 t/m N in deze volgorde als keyframes') worden strak gevolgd; een storyboard-grid is slechts losse plotreferentie en wordt níét exact gevolgd.  <sup>10. Storyboard-grid vs. keyframes</sup>
- Blockout-regie: coarse legt looppaden, blocking, camerapad, knippunten en ritme vast terwijl je de eindwereld volledig in tekst beschrijft; fine is alleen opnieuw renderen - en zeg expliciet wát je overneemt.  <sup>10. 3D clay model / blockout</sup>
- Foutenchecklist van tien punten vóór je op genereren drukt (subject en hoofdactie, asset-nummer plus functie plus uitsluiting, aaneensluitende tijdvakken, één hoofdverandering met zichtbare eindtoestand per fase, global-settings-blok, audio-instructie, ratio-bewustzijn, editing-scope, gelijke ratio bij first/last frame, mov-output).  <sup>12. Foutenchecklist</sup>
- Kosten zijn lineair in duur, dus genereer op de lengte die je nodig hebt en niet op de standaardlengte; verken op 720p en maak af op 1080p, wat de kosten van 'genereer vier, kies één' halveert.  <sup>Kostencurve (gemeten met get_cost)</sup>
- Keyframe-val: een start- en eindframe met verschillende shotgrootte dwingt camerabeweging af en sleept de achtergrond mee naar onherkenbare bokeh; remedie is geen afwijkend eindframe, 'THE CAMERA NEVER MOVES', een expliciete achtergrondlock, leesbaarheid uit de acteur halen, en van medium naar macro via een cut-in.  <sup>B. Camerabesturing</sup>
- Meet achtergrondstabiliteit objectief: per-frame pixeldiff op de bovenste band (crop 720x470 op 4 fps); stabiel is ongeveer 1-3 per frame, boven ±10 transformeert de achtergrond zichtbaar en keur je af.  <sup>; veyr-seedance.md </sup>
- Koppel shot N aan N+1 met ffmpeg (`-sseof -0.05 -update 1 -frames:v 1`) en upload dat laatste frame als first_frame, in plaats van te leunen op een ongetoetste API-parameter.  <sup>C. Consistentie over shots</sup>
- Backward extension heeft een expliciete verbodsclausule nodig zodat het model de eindsituatie niet meteen opbouwt ('the chain must NOT appear early; it enters only in the final second').  <sup>NIEUW - backward extension mist een clausule</sup>
- Minimale schakeldikte: de dunste zichtbare schakel is minstens 2,5% van de kaderbreedte (18 px op 720, 27 px op 1080); onder ongeveer 10 px wordt een ronde schakel een plat lint, en dat is een resolutieprobleem dat je niet met strengere woorden oplost.  <sup>F. Minimale schakeldikte</sup>

### [[productfotografie]]  ·  21 technieken

- Dure productfoto's ogen duur omdat je één lichtbron kunt aanwijzen, de textuur van alles voelt en het vakmanschap zichtbaar is - niet omdat ze glad, donker en glanzend zijn.  <sup>De kern in één zin</sup>
- PDP-standaard: ruwe gespleten zwarte leisteen plus één warm scherend licht laag van rechtsboven; textuur geeft schaalinformatie en een spiegelglad vlak oogt daarom als render.  <sup>Het recept dat werkt</sup>
- Metaal: kleine scherpe speculars per afzonderlijke schakel die de kromming volgen; één grote zachte glans leest als plastic.  <sup>Metaal</sup>
- Tien AI-slop-vlaggen als herkenningschecklist: geen aanwijsbare lichtrichting, spiegelglad marmer, zwevend object zonder contactschaduw, morfende schakels, onmogelijke of ontbrekende sluiting, sparkle-flares, alles scherp, steriel schoon, dichtgelopen zwart met halo's, te perfecte herhaling.  <sup>Rode vlaggen</sup>
- QC-lat van zeven meetbare vragen vóór een beeld de site op mag, waaronder: kan ik de lichtbron aanwijzen, is de sluiting in beeld en fysiek plausibel, is er een contactschaduw, en zijn er geen vlakken puur zwart of wit.  <sup>QC-lat</sup>
- Vijf camerahoeken met elk één taak in een PDP-galerij: hero 3/4 macro, detail/textuur, volledige vorm top-down, lage hoek, on-body - nooit vijf keer dezelfde foto.  <sup>Camerahoeken</sup>
- Lifestyle-recept: anonieme crop kin-tot-borst of pols, zwarte kleding met open kraag, echte huidtextuur met poriën en stoppels, ketting volgt de zwaartekracht met kleine contactschaduwen - en eerlijk labelen als lookbook, nooit als klantfoto.  <sup>Lifestyle/on-body</sup>
- Zeven promptbouwstenen die het fotorecept afdwingen: ondergrond, lichtrichting, per-schakel-speculars, optiek (100mm macro f/4), realisme-anker met imperfecties, expliciete verbodslijst en een vormbehoudregel.  <sup>Promptbouwstenen die dit afdwingen</sup>
- Nooit een oordeel over productbeeld op een contactsheet: de sheet kiest wélk frame je bekijkt; snijd altijd een uitsnede op ware resolutie vóór PASS of FAIL (de val werkt twee kanten op).  <sup>De val werkt twee kanten op</sup>
- Adversariële QC: laat onafhankelijke agents elk beeld op volle resolutie naast zijn referentie leggen met de opdracht defecten te vinden en niet te prijzen (default to suspicion), en per beeld PASS/FAIL met plaatsbeschrijving te geven.  <sup>Verificatie met onafhankelijke QC-agents</sup>
- De QC vindt ook fouten in je eigen prompt: benoem altijd de schakelvorm in gewone woorden, de lengte-breedteverhouding, de verhouding schakel tegenover sluiting, en één expliciete 'dit is het NIET'-zin - een juweliersterm alleen is te dubbelzinnig.  <sup>De QC vindt óók fouten in je eigen prompt</sup>
- Er bestaat een letterlijk overneembaar sluiting-promptblok waarin elke zin één daadwerkelijk gevonden defect repareert (open haak, afgebroken ring, spookring, versmolten knooppunt, zwevende tag, sluiting 3x te groot).  <sup>Sluiting-blok dat werkt</sup>
- Bij een FAIL op een complex knooppunt: hergenereer met een rustiger compositie (volledig stuk van bovenaf i.p.v. extreme sluiting-macro) of beschrijf de sluiting component per component.  <sup>Les</sup>
- Tien regels voor klein glanzend metaal in beweging: één grote zachte bron dichtbij met donkere omgeving, negatieve fill van zwart karton, kantel het product i.p.v. het licht, laat het hooglicht reizen, ken je macromodus, kies het scherptevlak bewust, 100 fps met 1/100 is flikkervrij onder 50 Hz, witbalans handmatig en vergrendeld, 9:16 vanaf de opname, en altijd een schaalanker plus echt geluid.  <sup>Bewegend beeld - tien regels</sup>
- Bij metaal fotografeer je niet het object maar wat erin weerkaatst; gratis opstelling is een raam met wit gordijn of een A3-vel op 20-30 cm met zwart karton rondom.  <sup>Bewegend beeld</sup>
- Vijf fouten die beeld onmiddellijk goedkoop maken: kleine harde puntbron, digitale zoom met pompende automatische belichting, gemengd licht met vrije witbalans, te glad en contextloos, en beeld dat niet klopt met het product.  <sup>Vijf fouten</sup>
- Authenticiteitssignalen zijn kwaliteitssignalen geworden: vuil, korrel, een hand en een imperfecte tafel zijn geen fouten maar verweer tegen AI-verdenking.  <sup>Vijf fouten</sup>
- Productieritme in drie regels: genereer vier en kies één (~4 generaties per bruikbaar beeld), nooit upscalen vóór de selectie, en strak gecropt of juist heel wijd - middenafstand is de duurste lege shot.  <sup>Productieritme</sup>
- Herkomstpoort vóór de generatie: laat de route zichzelf benoemen (welk gereedschap, welk model, source-based image-to-image of text-to-image fallback); een text-to-image-resultaat is per definitie een hertekening en geldt nooit automatisch als productgetrouw.  <sup>Herkomstpoort</sup>
- `bewerkt` is niet `omgezet`: toonschuiven (temperature/saturation) onderdrukt warmte maar vervangt het metaal niet - echte kleuromzetting vraagt een i2i-model met expliciete materiaalinstructie plus oogcontrole.  <sup>Kleuromzetting is materiaalwerk, geen toonwerk</sup>
- Een retoucheerapp past ná de selectie in de pijplijn, en let op dat een e-commerce-standaardlook ongemerkt je visuele handtekening kan inruilen voor de standaard van iedereen.  <sup>NeuroViz Shopify-app</sup>

### [[camerataal]]  ·  16 technieken

- Translatie is de as die telt: kies tussen 'camera verplaatst zich door de ruimte' en 'camera staat stil', niet tussen wiebelig en glad - zoom is perceptueel gelijk aan stilstand (EEG, Heimann 2019).  <sup>1. De as die er wél toe doet: translatie</sup>
- Snelheidsplafond 6,4 px per frame (=192 px/s bij 1080 breed en 30 fps) in élke richting; behandel het als conservatieve ondergrens voor quiet luxury, bewust te overtreden voor energie.  <sup>2. Het snelheidsplafond</sup>
- Telefoon-opnamekaart: 4K indien mogelijk, 30 fps normaal en 120 fps voor ramps, in-camera stabilisatie uit bij bewust handheld, belichting/witbalans/focus vergrendeld, hoofdcamera 1x en nooit de ultrawide voor product.  <sup>3.1 Opnemen met de telefoon</sup>
- Synthetische handheld: houd alle oscillatie onder 3-4 Hz en kies frequenties die geen gehele deler van de framerate zijn (werkset bij 30 fps: 0,53 / 1,43 / 1,79 / 1,87 / 2,91 Hz).  <sup>3.2 Handheld synthetisch opleggen</sup>
- Handheld-amplitudetabel per gevoel (bijna stil 6/3 px, standaard 18/9 en 22/11 px, straat 40/20, paniek 80/40) met als voorwaarde minstens 1,1x overscan in de bron.  <sup>Gevoel / Crop-amplitudes</sup>
- Handheld dempen i.p.v. opleggen met vidstabdetect + vidstabtransform; smoothing=10 legt het snijpunt rond 1,4 Hz zodat menselijke drift blijft en de rammel verdwijnt (smoothing=4 houdt meer, 30 is gimbal-glad).  <sup>3.3 Handheld dempen</sup>
- Whip pan: 4-6 frames bij 30 fps, minstens 200 px/frame, snit midden in de blur, audio doorlopend - en nooit whip over een leesbaar productmoment heen.  <sup>4.1 Whip pan</sup>
- Snap zoom: 3-5 frames, schaalsprong 1,0 naar 1,4 (subtiel) tot 2,2 (hard), geen ease-out, transient op exact het eindframe, en eerst 2x upscalen zodat de zoom geen resolutie kost.  <sup>4.2 Snap zoom</sup>
- Een push-in is alleen iets waard als er échte parallax tussen voor- en achtergrond is; vraag in een prompt om fysieke verplaatsing en controleer het gerenderde resultaat, anders was het zoom.  <sup>4.3 Push-in</sup>
- Leesbaarheidstest vóór je een beeldbewerkingsketen adopteert: knip dezelfde uitsnede met en zonder keten op ware resolutie en tel of je in beide evenveel schakels ziet en de sluiting even scherp begrensd is.  <sup>5. De enige test hier die een merkregel raakt</sup>
- Speed ramping: natieve slowfactor = bron-fps gedeeld door output-fps (120 naar 30 = 4x); op de natieve factor blijft de opnamesluiterhoek exact behouden en sneller dan natief wordt schokkerig.  <sup>6.1 Opname-instellingen</sup>
- Definieer bij een ramp niet de snelheid per moment maar de uitvoertijd als functie van de brontijd, met een smoothstep S(u)=3u²-2u³; de standaardcurve is 4 s bron naar 8,5 s output in vijf segmenten.  <sup>6.2 De curve</sup>
- tmix hoort vóór setpts op de volle bronframerate voor echte bewegingsonscherpte; erná meng je al vertraagde frames en krijg je ghosting.  <sup>6.4 De vijf fouten</sup>
- Vijf rampfouten: harder vertragen dan natief (minterpolate verzint frames en vervormt glanzend metaal), ramp korter dan 0,4 s bron, rampen op een moment zonder gebeurtenis, tmix ná setpts, en AE/witbalans niet vergrendelen.  <sup>6.4 De vijf fouten die het goedkoop maken</sup>
- Zet het beslissende beeld op ongeveer 60% van de traagste sectie van een ramp; een vertraging die nergens op landt is stijl zonder inhoud.  <sup>6.4</sup>
- Kostenafweging zelf filmen versus genereren: productclose-ups film je zelf (nul kosten, volledige framecontrole, gegarandeerde fideliteit), generatieve video is voor werelden die je niet kunt filmen.  <sup>De kostenafweging die de eigenlijke beslissing is</sup>

### [[geluid]]  ·  15 technieken

- Licentiepoort vóór elke muziekkeuze: een zakelijk account mag alleen de commerciële muziekbibliotheek, en merkopbouw via een eigen zegel is onverenigbaar met distributiehefboom via een trending sound - leg die keuze expliciet vast.  <sup>1. De poort die eerst open moet</sup>
- Drie Seedance-audioroutes om één keer te testen en dan vast te leggen: (a) muten en alles handmatig, (b) modelaudio als bedlaag met eigen foley erboven, (c) eigen foley als audioreferentie zodat het model jouw metaal nabootst én synct.  <sup>2. Seedance-audio: drie routes</sup>
- Een sonic logo is een herkenningsmerk en geen betekenisdrager: verwacht niet dat akoestiek 'bescherming' of 'waarde' communiceert, alleen 'dit is weer dezelfde'.  <sup>3. Wat een sonic logo wél en niet doet</sup>
- Zegel-spec van 1,4 s: tik op 0 ms, tweede tik op 190 ms drie halve tonen lager op volume 0,85, metaalstaart vanaf 240 ms die in volume oploopt, abrupt einde met maximaal 30 ms fade, en één vast bestand dat nooit varieert.  <sup>3. Het VEYR sonische merkelement - de spec</sup>
- AGC-test vóór foley-opname: neem één harde tik plus vijf seconden stilte op en vergelijk de RMS van twee vensters; meer dan 6 dB verschil betekent pompende automatische gain, wat een gewone room-tone-test niet detecteert.  <sup>4.1 Doe eerst de AGC-test</sup>
- Foley-opnamerichtlijnen: 10-15 cm afstand, open kleerkast met dekens als gratis absorptie, piek rond -12 dBFS voor kopruimte, en 12 takes per bron over zes bronnen omdat je er tien van de twaalf weggooit.  <sup>4.2 Opnamerichtlijnen</sup>
- Ontruisketen voor metaalfoley: `afftdn=nr=12:nf=-45:tn=1` plus adeclick, agate en highpass op 90 Hz; een hogere nr laat metaal snel als een telefoonlijn klinken.  <sup>Stap 1 - ontruisen</sup>
- Wiskundig exacte pitch-shift van drie halve tonen omlaag met asetrate 44100*0,8409 en atempo 1,1892, maar gebruik het als A/B en niet als regel: bij sieraden is heldere hoge klank deel van het materiaalsignaal en dof zilver kan als plastic lezen.  <sup>Stap 2 - pitch-shift</sup>
- Envelope-vondst: een oplopende staart moet eerst de natuurlijke decay compenseren (in de testbron ~17 dB/s), dus meet je eigen decay en zet de dB-ramp minstens 8 dB daarboven - een lineaire ramp van +16 dB leverde netto -1,2 dB.  <sup>De envelope-vondst</sup>
- Mixen met ducking via sidechaincompress (threshold 0,05, ratio 6, attack 8, release 220) gevolgd door alimiter en loudnorm - en besef dat een gemeten LUFS aan het eind van diezelfde keten een tautologie is, alleen luisteren op een telefoonspeaker beslist.  <sup>Stap 4 - mixen met ducking</sup>
- Telefoonspeakers geven niets onder ~300 Hz: heb je de foley omlaag gestemd, compenseer dan met een +3 dB peak rond 1400 Hz - sla je de pitch-shift over, dan is die reparatie niet nodig.  <sup>Stap 5 - telefoonspeaker-compensatie</sup>
- Loudness-doelen met ebur128 controleren: integrated ongeveer -14 LUFS, true peak onder -1,0 dBFS, loudness range 6-12.  <sup>Stap 6 - controleren</sup>
- Scheid audio-QC in een vloer per clip (schoon opgenomen zonder AGC-pompen, -14 LUFS ±1, aangenaam op een telefoonspeaker, werkt volledig zonder geluid) en een investering die pas rendeert bij herhaald bereik (zegel, foleybibliotheek, pitchconventie).  <sup>6. De QC-lat - vloer versus investering</sup>
- Elk hoorbaar element heeft een zichtbare tegenhanger nodig omdat feeds gedempt spelen: zegel wordt het merkelement visueel op hetzelfde moment, stilte wordt een beeldstilstand of flits van drie frames, transient wordt een schaalsprong.  <sup>7. Wat er stil moet gebeuren</sup>
- Voor de storefront geldt het geluidshoofdstuk niet: video speelt daar gedempt en vaak zonder bediening, dus zegel, ducking en stiltevenster hebben er nul werking.  <sup>8. De winkel</sup>

### [[ecom-playbook]]  ·  13 technieken

- Trust-poort in drie seconden op design-congruentie: typografie, beeldkwaliteit, prijs en copy moeten uit één wereld komen, en één dissonant element is genoeg om te verliezen.  <sup>Trust-psychologie</sup>
- Specifiek verslaat vaag: een concrete controleerbare eigenschap draagt meer besliswaarde dan 'premium quality', en één ontmaskerde bewijsclaim vergiftigt alle andere.  <sup>Specifiek verslaat vaag</sup>
- Social proof-hiërarchie: echte UGC-foto's boven tekstreviews boven cijfers en badges - gezichten en handen verkopen, getallen ondersteunen alleen.  <sup>Social proof-hiërarchie</sup>
- Risk reversal: de klant koopt pas als de exit zichtbaar is - duidelijke retourtermijn, zichtbare contactweg en track & trace.  <sup>Risk reversal</sup>
- Anticipatieloop tease-reveal-payoff: drops bouwen dopamine vóór de aankoop, unboxing en verpakking leveren de tweede piek ná betaling - en dat is ook het UGC-moment.  <sup>Desire & dopamine</sup>
- CRO-vloer: mobiel eerst, laadtijd onder 2 s, hero met één CTA in het eerste scherm, sticky add-to-cart, maat-hulp als stijlkeuze, en elk extra veld of klik in de checkout kost ongeveer 10% conversie.  <sup>CRO-basics</sup>
- Laat één ding per pagina winnen: de productpagina verkoopt het product, de homepage verkoopt het merk.  <sup>CRO-basics</sup>
- AOV-hefbomen: bundels met de hoogste marge, een free-shippingdrempel net bóven de huidige AOV, en complete-the-look met één suggestie in plaats van drie.  <sup>AOV-hefbomen</sup>
- Retentie: flows boven campagnes (welcome 3, abandoned checkout 2, post-purchase met review/UGC-vraag, winback dag 45), tweede-aankoopvenster 30-60 dagen, en reviews verzamelen vanaf order 1.  <sup>Retentie</sup>
- Break-even ROAS is 1 gedeeld door de contributiemarge in procenten, en CAC moet onder de contributiemarge per order blijven - anders klopt het model niet, hoe mooi de content ook is.  <sup>Unit economics</sup>
- Ken je vaste kosten eerst: een planupgrade in de orde van 330 euro per maand vraagt ongeveer 22 winstgevende orders per maand alleen om zichzelf te rechtvaardigen.  <sup>Unit economics</sup>
- Creative testing: één variabele per test, organic als gratis testbank waarbij winners boven 3x het gemiddelde naar ads gaan, en bij frequency boven 3 of dalende CTR creatives verversen in plaats van budget verhogen.  <sup>Creative testing</sup>
- Dropship-realiteit: beloof exact de levertijd die je waarmaakt en toon die vóór de checkout, doe sample-QC vóór elke nieuwe SKU, heb de klachtenflow klaar vóór de eerste klacht, en de klant mag de supplier nooit zien.  <sup>Dropship-realiteit</sup>

### [[perceptie-en-beeld]]  ·  12 technieken

- Bouw geen perfect frame 0 maar een stabiel openingsvenster van 10 frames (333 ms bij 30 fps) zonder snit, camerasprong of tekstinvlieger.  <sup>Regel 1</sup>
- Het element dat gelezen moet worden is minstens 191 px in zijn kleinste dimensie (2 graden fovea bij 33 cm kijkafstand) en er is er precies één per shot.  <sup>Regel 2</sup>
- Perceptueel veilige band is y=350 tot y=1250 van 1920 en die is strenger dan de platform-UI-band; de strengste wint voor het onderwerp zelf.  <sup>Regel 3</sup>
- Snijden: laat de beweging al vóór de snit lopen en ná de snit in dezelfde richting en schermpositie dóórbewegen, houd audio doorlopend, en ontwerp zo dat een zichtbare snit niet erg is (tweederde wordt gezien).  <sup>Regel 4</sup>
- Zet een audiotransient op precies het frame waarop iets moet worden opgemerkt, nooit op snitten, en maximaal twee per clip van 8-14 s.  <sup>Regel 5</sup>
- Het distinctieve merkelement staat vroeg in beeld (werkafspraak: vóór frame 45) en nooit alleen als eindkaart.  <sup>Regel 6</sup>
- Captions: kaphoogte 72-110 px, maximaal 4 woorden per regel en 2 regels, binnen y=350-1250 - de reden is fixatie-economie (elk kijkpunt kost ~0,25 s shotduur), niet leesbaarheid.  <sup>Regel 7</sup>
- Zet nooit één kritisch element op één moment in één shot: herhaal product en merknaam minstens tweemaal, op verschillende momenten én verschillende schermposities.  <sup>Regel 8</sup>
- Valentietest vóór publicatie: leg vijf mensen het stilstaande frame voor zonder context en vraag alleen 'wat voel je hierbij?'; bij eng, vies, doods of religieus-zwaar keur je het shot af hoe mooi het ook is.  <sup>Regel 9</sup>
- Codec-regels voor fijn glanzend metaal op social: geen filmkorrel toevoegen, geen snelle camerabeweging over glanzend detail, statisch shot wanneer de sluiting leesbaar moet zijn, en de leesbaarheidstest ná een testupload herhalen.  <sup>Regel 10</sup>
- Simuleer platformcompressie lokaal met `-c:v libx264 -b:v 2M -maxrate 2M -bufsize 4M` en bekijk het resultaat op een telefoon, niet op een monitor.  <sup>Lokale simulatie van platformbitrate</sup>
- Label elke bewering met een bewijsklasse STERK / MATIG / ZWAK / VERIFIED-LOCAL en houd een expliciete weerlegdlijst bij, zodat foute vuistregels niet als vakregel terugkruipen.  <sup>Bewijsklassen</sup>

### [[werkwijze]]  ·  12 technieken

- Front-end QC: render op 390, 820 en 1440 px plus een korte desktopviewport (1440x760), en eis 0 console-errors, geen 404's op eigen assets, `scrollWidth == innerWidth`, geen dubbele nodes en een animatie die écht speelt.  <sup>Front-end QC</sup>
- `chrome --headless --window-size=390,844 --screenshot` liegt onder ongeveer 640 px: de pagina rendert op een bredere layout en wordt daarna geschaald, dus alleen CDP-emulatie geeft een eerlijke mobiele render.  <sup>Val niet in deze val</sup>
- Drie lagen die niet mogen vermengen: immutabele ruwe bronnen, onderhouden wiki, en een stabiel schema in de contractbestanden dat geen vluchtige bedrijfsfeiten bevat - gedrag overleeft zo een volledige herschrijving van de inhoud.  <sup>De drie lagen</sup>
- Vier bronklassen met elk een eigen bewijsregel: eigenaarsverklaring (woord is het feit, nooit om onderbouwing vragen), meetbare externe toestand (hermeten), derdenfeit (extern bewijs vereist), afgeleide analyse (bron plus datum).  <sup>Bronklassen</sup>
- De grens die niet mag vervagen: een eigenaar beslist zijn eigen beleid, prijs, koers en publicatie, maar kan geen leveranciers-eigenschap, wetgeving of platformstaat waar verklaren.  <sup>De grens die je niet mag laten vervagen</sup>
- Eén feit, één eigenaar: een vluchtig feit staat in precies één levende notitie en elke andere pagina linkt ernaar - herhalen is hoe drift ontstaat (gemeten: gemiddeld 8 kopieën per feit vóór de sanering).  <sup>Feiteneigendom en drempels</sup>
- `fact_carrier: false` betekent dat een pagina feiten citeert als bewijs of waarschuwing en ze niet beweert; `updated:` is verplicht op elke feitendragende pagina, anders is die niet citeerbaar als feitenbron.  <sup>Feiteneigendom en drempels</sup>
- Vier workflows: ingest (lezen, integreren, contradicties flaggen, registreren, logregel), query (waardevolle antwoorden worden wiki-pagina's), log (append-only, vast formaat), lint (contradicties, verouderde claims, wezen, kapotte links, index-schijf-sync).  <sup>De vier workflows</sup>
- Schrijftrigger voor een nieuwe pagina: zou een volgende sessie dit antwoord opnieuw moeten uitzoeken? Zo ja, dan wordt het een pagina - waardevolle conclusies worden teruggeschreven, volledige chattranscripten nooit.  <sup>Query</sup>
- Nooit hard deleten: afgevoerde notities gaan naar archief met reden, en comprimeren tot een tombstone die de vervangingsreden bewaart is het juiste patroon (5,3 KB naar 1,5 KB).  <sup>Structuurregels</sup>
- Schrijfregel voor elk script dat de vault aanraakt: PowerShell 5.1 leest een bestand zonder BOM als ANSI, dus lezen met `[IO.File]::ReadAllText(...UTF8)`, schrijven met `UTF8Encoding($false)`, en PowerShell-bronnen puur ASCII houden - Python-bronnen hoeven dat niet (PEP 3120).  <sup>Schrijfregel voor élk script dat de vault aanraakt</sup>
- Skills-zoekscript voor UI/UX draait met `$HOME` en niet `~` (een tilde tussen aanhalingstekens expandeert in geen van beide shells) en neemt `--domain style|color|typography|ux|product|chart|gsap|icons`.  <sup>Gereedschap - skills</sup>

### [[video-montage]]  ·  10 technieken

- Render altijd eerst een 480p `--preview`: een concept beantwoordt elke timingvraag voor een fractie van de tijd, en de volle render komt pas als de montage klopt.  <sup>De werkwijze</sup>
- Leg een montage vast als één JSON-bestand waarin `in`/`out` bronseconden zijn, `dur` de tijdlijnruimte is en `at` bepaalt waar audio begint - dat ene getal is hoe muziek op beeld wordt gezet, en alles rendert in één ffmpeg-pas.  <sup>De montage is één JSON-bestand</sup>
- Een tijdlijn-viewer met framestroken, audiogolf en beatraster op dezelfde as maakt in één oogopslag zichtbaar welk frame op welke beat valt, en laat muziek hersyncen door de audiobalk te slepen.  <sup>De tijdlijn-viewer</sup>
- Muziek eerst, dan genereren: het tempo bepaalt de snijfrequentie en de snijfrequentie bepaalt hoeveel shots je überhaupt nodig hebt - andersom werken betekent shots genereren die het ritme niet haalt.  <sup>Wat je vóór de eerste generatie al vastlegt</sup>
- Safe zones zijn getallen: bovenste 15% en onderste 20% van een 9:16-kader zijn onbruikbaar, het middelste 70% is de UI-veilige zone - en die zegt alleen wat er bedekt wordt, niet waar het oog nog scherp ziet.  <sup>Safe zones zijn getallen</sup>
- Beat-snapping is droogloop tot `--apply`, en tempo-schatting is energie en geen muzikaliteit: bij een vertrouwen onder ±0,25 geef je zelf `--bpm` mee, en downbeats blijven een 4/4-aanname.  <sup>Muziek op beeld</sup>
- Crossfade-boekhouding: de overlap hoort afgetrokken bij de clip mét de transitie, niet bij het doorschuiven van de vorige; laat de renderstap zijn eigen voorspelling met ffprobe vergelijken en waarschuwen boven 0,15 s afwijking.  <sup>Valkuilen die tijd kostten</sup>
- Maak van zware 4K-bronnen eerst een verkleinde proxy en zet een harde ffmpeg-timeout; en lees JSON met `utf-8-sig` omdat Windows-editors een UTF-8 BOM schrijven die `json.load` botweg weigert.  <sup>Valkuilen die tijd kostten</sup>
- Render titels als PNG en gebruik ze als clip in plaats van drawtext: dat is robuust en geeft echte letterspatiëring.  <sup>Wat dit níét doet</sup>
- De montagewerkwijze is een vaste commandoketen: `new` (tijdlijn uit shots), `beats` (onset- en tempo-analyse), `render --preview`, `view` (HTML-tijdlijn met beats) en dan de volle `render`; `mlt` exporteert naar Shotcut/Kdenlive.  <sup>De werkwijze</sup>

### [[merkbinding]]  ·  8 technieken

- Merkbinding-keten: lens -> kapotte norm -> symbool -> ritueel -> levende taal -> steward; de volgorde is inhoud, een losse drager zonder dezelfde centrale overtuiging is marketingtheater.  <sup>De keten - volgorde is inhoud</sup>
- Nieuwe-lens-formule: 'De meeste mensen zien [oude aanname]. Wij geloven [nieuw perspectief], en ons product maakt dat zichtbaar door [controleerbaar bewijs].'  <sup>Twee formules uit de bron</sup>
- Kapotte-norm-formule: 'Wij bestaan omdat de normale manier van [categoriegedrag] tekortschiet. Wij weigeren [precies gedrag] en bouwen [beter alternatief].'  <sup>Twee formules uit de bron</sup>
- Ethische checksum met tien poorten (autonomie, waarheid, menswaardigheid, veilige tegenspraak, proportionaliteit, reversibiliteit, privacy, geen kwetsbaarheidsexploitatie, verantwoordelijke leiding, open taal): faalt er een, dan faalt het merkmechanisme.  <sup>Ethische checksum</sup>
- Mysterie, frictie en exclusiviteit horen in verhaal, ritueel en smaak - nooit in productvorm, prijs, levering, retour, checkout, support of basisinformatie.  <sup>Frictie, mysterie en overtuiging - waar ze wel horen</sup>
- Meet merkgroep-gezondheid aan: begrijpen mensen het perspectief zonder uitleg, doen ze het ritueel uit plezier, gebruiken ze de taal spontaan, bevelen ze vrijwillig aan - niet aan exclusief kopen of agressief verdedigen.  <sup>Wat een echte groep nodig heeft</sup>
- Feeling-first productiebrief: leg vóór productie audience, story, length, format én feeling vast; feeling is de gewenste toestandsverandering van de kijker, geen stapel adjectieven.  <sup>Feeling-first productiebrief</sup>
- Gevoel bestuurt concreet: montageritme, muziek/stilte/sonisch teken, kleur-licht-schaal-dichtheid, cameragedrag en de momenten waarop het beeld blijft hangen. Een brief zonder toestandsverandering is een onderdelenlijst.  <sup>Feeling bestuurt daarna concreet</sup>

### [[video-analyse]]  ·  8 technieken

- Leesvolgorde bij video-analyse als kostenregel: contact sheets eerst (16 frames voor de prijs van één beeld), dan losse frames alleen waar detail nodig is, nooit alle frames los.  <sup>Leesvolgorde</sup>
- Kies de bemonsteringsmodus per materiaal: `--scene` voor gemonteerd materiaal (één frame per cut), interval voor doorlopend, `--start 0 --end 10 --every 0.5` voor hookanalyse, en `-n 24` voor een eerste pas over een lange video.  <sup>Bemonsteringsmodus kiezen</sup>
- Een beeld-plus-spraak-tijdlijn maakt hookanalyse bruikbaar; haal platform-ondertitels eerst op en gebruik lokale transcriptie alleen als die ontbreken of rommel zijn - een lokaal transcript is een goed concept, geen citaatbron.  <sup>Spraak erbij</sup>
- Concurrentie achter een login bereik je door de ingelogde browsersessie te hergebruiken (`--cookies chrome`), met de browser eerst gesloten omdat Chrome zijn cookie-database vergrendelt.  <sup>Concurrentie achter een login</sup>
- Audio zíen in plaats van horen: waveform, spectrum en EBU R128-cijfers met ijkpunten - platforms normaliseren rond -14 LUFS, true peak boven -0,5 dBFS is clippingrisico, loudness range onder 3 LU is platgedrukt, en een harde horizontale spectrumafkap verraadt een her-encode.  <sup>Audio zíen</sup>
- Eerlijke grens van beeldanalyse: toon, emotie, voordracht en of muziek past kun je niet uit frames of een transcript beoordelen, en frames zijn monsters en geen beweging - benoem de restonzekerheid in plaats van te doen alsof het transcript het beslecht heeft.  <sup>Wat dit níét is</sup>
- Vaste valkuilen in de videopijplijn: een versienummer in het ffmpeg-pad nooit hardcoden, millisecondelabels gebruiken voor korte clips, celverhouding van een contact sheet uit de bron leiden, en exacte ondertiteltaalcodes opgeven in plaats van globs (anders zelfveroorzaakte HTTP 429).  <sup>Valkuilen die tijd kostten</sup>
- De video-analysepijplijn levert per video één map met contact sheets, losse frames met millisecondelabels, een `index.md` als opzoektabel, `meta.json` en ondertitels; `audiolook.py` levert waveform, spectrum en R128-cijfers als beeld.  <sup>Werkwijze</sup>

### [[github-ai-samenwerking]]  ·  8 technieken

- Vier graphs die niet dezelfde waarheid mogen bezitten: kennisgraph (canoniek), retrievalindex (herbouwbaar, nooit canoniek), execution graph (processtaat), agent memory (vluchtig, alleen via ingest duurzaam).  <sup>Eén brein, vier verschillende graphs</sup>
- Vendor-neutrale entrypoints: AGENTS.md is het hoofdcontract, de tool-specifieke adapter bevat alleen startup- en hookregels, en er komt nooit een derde kopie van het contract.  <sup>Portable entrypoints</sup>
- Zes concurrencyregels: één writer per note of extern object, parallelle agents read-only of in geïsoleerde worktrees, geen worker publiceert of muteert uit zichzelf, een subagent levert bewijs en voorstel, persistence telt pas na herlezen na restart, en publisher is een aparte rol.  <sup>Concurrencyregels</sup>
- Harness-keten van opdracht tot commit: oriëntatie en authority-route, branch met acceptance criteria, read-only workers, verifier op bron/status/tests/privacy/diff, menselijke gate bij betekenis of publicatie, één writer, dan commit, CI, receipt en merge.  <sup>Harness: van opdracht tot veilige commit</sup>
- Self-improvement mag instructies aanpassen wanneer herhaalde gedocumenteerde fouten een regel rechtvaardigen, maar nooit een eigenaarbesluit, bewijsstatus of publicatiebevoegdheid autonoom veranderen.  <sup>Ingest- en self-improvementloop</sup>
- Toolselectie-discipline: patroonstudie in plaats van installeren, en start een pilot pas wanneer een terugkerend proces, input/output, eigenaar, failure mode, budget en approval gate concreet zijn - de projectenlijst is een gereedschapskist, geen architectuur.  <sup>Toolselectie</sup>
- Definitie van gezond: een schone clone zonder lokale secrets vindt de juiste owner, bewaart de lifecycle correct, draait reproduceerbare checks, twee agents schrijven niet dezelfde note, externe wijzigingen worden apart goedgekeurd, en elke conclusie is terug te voeren op een bron, besluit of gedateerde meting.  <sup>Definitie van gezond</sup>
- Canonieke kleine assets mogen in Git, maar renderintermediates, caches, duplicaat-zips en private operationele exports niet; LFS voer je pas in wanneer canonieke media dat werkelijk vraagt, niet preventief.  <sup>Git als synchronisatieprotocol</sup>

### [[creatieve-regie]]  ·  7 technieken

- Referentie naar inspiratie in drie stappen: noteer het gevoel niet de inhoud, verbied jezelf de letterlijke scène, voeg één ding toe dat de referentie niet had.  <sup>Referentie -> inspiratie (de methode)</sup>
- Zes ideetests waarvan een idee er vier moet halen: mechanisme, diefstal (logo weghalen), tweede keer, serie (20x herhaalbaar), navertellen in één zin, kill (tien bedacht, eerste drie weg).  <sup>De zes tests</sup>
- Verbodenlijsten en QC-latten zijn een poort bij de controle, nooit een denkkader bij het bedenken - wie ermee begint produceert het gemiddelde van wat niet verboden is.  <sup>De diagnose</sup>
- Herken 'droog' aan vijf symptomen: product op een oppervlak zonder gebeurtenis, motief als versiering, bijvoeglijke naamwoorden i.p.v. ideeën, alles gecentreerd en symmetrisch, en een referentie nagebouwd met een andere kleur.  <sup>Wat droog concreet is</sup>
- Een merkmotief moet een taak hebben, geen kleur: waar het verschijnt verandert er iets - anders is het versiering.  <sup>Wat droog concreet is</sup>
- Het moodboard is een woordenboek en geen script: je mag woorden gebruiken die er niet in staan zolang de zin klinkt als het merk.  <sup>De ene lock, en de vrije zone</sup>
- Eén lock, vrije zone: alleen het product op het moment dat het in beeld is moet exact kloppen; locatie, cast, camera, geluid, montage, genre en scenery zijn vrij.  <sup>Dit is de volledige lijst met dingen die exact moeten kloppen</sup>

### [[consument-psychologie]]  ·  7 technieken

- A/B-testen kan niet bij één order; het bruikbare alternatief kost niets: laat vijf mensen hardop door de checkout lopen.  <sup>Wat hieruit volgt</sup>
- Het rendement van reviews zit vrijwel volledig in de eerste vijf: concentreer ze op één of twee producten en toon het aantal in plaats van het gemiddelde zolang het er minder dan vijf zijn - een té perfecte score verlaagt de aankoopkans.  <sup>Social proof</sup>
- Vraag klanten niet wat hen overtuigt: de kloof tussen zeggen en doen is het best gemeten effect op de pagina - kijk naar gedrag zoals retentiecurves, sessies en orders.  <sup>Kloof tussen zeggen en doen</sup>
- Mere exposure volgt een omgekeerde U: herhaal je merkcode, maar er bestaat een punt waarop herhaling gaat tegenwerken (wear-out).  <sup>Mere exposure</sup>
- Peak-end: het einde van een ervaring weegt onevenredig - daarom eindigt de clip stil op het product en is het laatste beeld het frame dat blijft hangen.  <sup>Peak-end</sup>
- Niet-doen-lijst met bewijs: decoy-effect (11 geslaagde replicaties op 91), Zeigarnik zoals marketeers het gebruiken, System 1 sturen met subtiele cues, valse schaarste en nepcountdowns, verzonnen of ongeverifieerde reviews, en trust-badge-conversiecijfers zonder primaire bron.  <sup>Niet doen - weerlegd, verboden, of allebei</sup>
- Basislijn voor elk psychologiecijfer: reken op krimp - Many Labs 2 gaf bij 21 van 28 replicaties een kleiner effect, dus halveer een spectaculair cijfer uit een marketingartikel en vraag wie het onderzoek betaalde.  <sup>De basislijn: reken op krimp</sup>

### [[brein-architectuur]]  ·  7 technieken

- Statuslevenscyclus idee-voorstel-beslist-in-draft-gepubliceerd-live-geverifieerd-vervangen is het mechanisme dat enthousiasme in bewijs omzet; publicatie is geen live verificatie en een besluit is geen uitvoering.  <sup>Wat er goed werkt</sup>
- Authority before similarity: een canonical owner met status en scoped freshness verslaat een keyword-similaire notitie, en log, archief, ruwe bronnen en vervangen notities blijven standaard buiten de antwoordlaag.  <sup>Actuele retrievalarchitectuur</sup>
- Dertien deterministische drempels (T1-T10, R1, ENC, LINK) meten drift, freshness, routeintegriteit en context-gezondheid zonder API-tokens; een drempel telt alleen als er iets vuurt en de alarmen zijn bindend.  <sup>Drempels om drift te stoppen</sup>
- T10 is een drempel tegen jezelf: geen enkele `build` in de laatste drie logregels betekent een volle werkdag zonder output, en meten en documenteren vóélen productief.  <sup>T10 is een drempel tegen mijzelf</sup>
- Zes onderhoudsloops met trigger, meting, ingreep en verificatie: driftwachter, compressor, benuttingsaudit, verificatiepoort, linksnoeier en ingest-sluiter - vier ervan kosten nul API-tokens omdat meten deterministisch is en dus een script hoort, geen model.  <sup>Graph loops</sup>
- RAG is bij deze schaal een nee: embeddings rangschikken nabijheid en niet besluitstatus, dus een vergiftigd corpus embedden industrialiseert de vergiftiging; eerst feitenmonopolie, zoekpad opschonen en log comprimeren, pas daarna een lokale BM25-index.  <sup>RAG - het antwoord is nee</sup>
- Benoem knowledge jamming expliciet: twee even gezaghebbend ogende antwoorden op dezelfde vraag (plan, retourtermijn, materiaalclaim, doelgroep, log tegenover current-state, vault tegenover back-upspiegel) is de echte faalmodus, niet slechte zoekkwaliteit.  <sup>Knowledge jamming</sup>

### [[contextdiscipline]]  ·  6 technieken

- Contextdiscipline regel 1: delegeer het lezen, niet het denken - extractie en samenvatting gaan naar een agent, oordeel en smaak blijven bij jezelf, en je mag niet delegeren wat je daarna als eigen conclusie presenteert.  <sup>1 · Delegeer het lezen, niet het denken</sup>
- Contextdiscipline regel 2: kijk voor je leest met `grep -c`, `grep -n '^## '`, `sed -n '40,60p'` en `script | tail -20` - laat gereedschap tellen, filteren en samenvatten in plaats van je contextvenster.  <sup>2 · Kijk voor je leest</sup>
- Contextdiscipline regel 3: schrijf tussenresultaten naar schijf en lees niet terug wat je net schreef - de schrijfactie zou gefaald hebben als het niet gelukt was.  <sup>3 · Schrijf naar schijf, niet naar het gesprek</sup>
- Vijf onderdelen die een agentopdracht goedkoop maken: de vorm van het antwoord (schema), de bewijsstandaard vooraf, 'conclusies geen samenvattingen', de grens van de scope, en wat er al in huis is.  <sup>Hoe je een agent een goede opdracht geeft</sup>
- De opdracht die het meest oplevert is een tegentoetser: een tweede agent die actief naar tegenbewijs zoekt kost één agent en vangt fouten die anders in de vault belanden.  <sup>vraag om een tegentoetser</sup>
- Houd de vaste startkosten laag en meet ze (gemeten ~5.060 tokens per sessie); notities in het vaste leespad blijven onder 4.000 tokens, en een naslagwerk met `lookup: true` mag groter zijn omdat je het selectief opent.  <sup>Meetbaar maken</sup>

### [[kennisgrenzen]]  ·  5 technieken

- Vier zekerheidslagen met elk een handelingsregel: gemeten (bouw erop, hermeet), verklaard (feit, geen bewijsvraag), afgeleid (richting, nooit grond voor een onomkeerbare uitgave), onkenbaar zonder verkopen (niet uitzoeken maar klein en omkeerbaar uitproberen).  <sup>De vier lagen</sup>
- Afrekenbaarheid: bij elke bewering moet 'gemeten', 'verklaard', 'afgeleid' of 'gok' te noemen zijn, en een cijfer zonder bron of datum is waarschijnlijk een herinnering en geen feit.  <sup>Hoe je mij hierop afrekent</sup>
- Maak een kostenlijst van wat het zou kosten om iets wél te weten; één fysiek sample van het hero-product (±25 euro) zet materiaal, gewicht, sluiting, verpakking, echte levertijd en verkleuring in één keer van onbewezen derdenfeit naar gemeten.  <sup>Wat het zou kosten om het wél te weten</sup>
- Scheid uitvoeringsdefect van kennisvraag: wat de launch blokkeert is meestal kenbaar zonder klanten en dus vandaag oplosbaar, terwijl hoe klanten reageren alleen door verkopen kenbaar wordt - meer onderzoek verschuift daar niets.  <sup>Het antwoord op is de data genoeg?</sup>
- Ken je eigen systematische bias voordat je adviseert: te veel gewicht aan uitspreekbare redenen, getraind op het gemiddelde terwijl marketing aan de rand wint, en onevenredig veel Amerikaanse data achter elk cijfer.  <sup>Waar mijn begrip van mensen echt tekortschiet</sup>

### [[index]]  ·  1 technieken

- De kennislaag bestaat uit 16 projectoverstijgende notities in wiki/kennis/ met samen 30.057 woorden; alle 16 zijn vanuit index.md geroutteerd.  <sup>Projectoverstijgende kennis</sup>

### diverse bronnen  ·  1 technieken

- Gemeten op 2026-09-26: 9 van de 16 kennis-notities hebben geen `review_after`-veld (camerataal, geluid, perceptie-en-beeld, seedance-2-5, video-analyse, video-montage, werkwijze, ecom-playbook, github-ai-samenwerking), waardoor drempel T3 op die notities nooit kan vuren.

## 2 · VEYR-specifieke methode


### [[veyr-contentformule]]  ·  12 technieken

- 18-21 seconden-sjabloon met vijf codes die nooit veranderen: sonisch merkelement binnen 2 s, accentkleur binnen 2 s, product minstens 2 s aaneengesloten in ware verhouding, geen gezicht, en einde op het product stil.  <sup>Het sjabloon</sup>
- Merking hoort ín de scène en niet erop geplakt: statische logo-overlays verlaagden de herkenning, en een eindkaart die het beeld overneemt is precies dat patroon.
- Publicatieregel voor content: geen productclaims in beeld of bijschrift - ook prijs-, levertijd- en retourbeloften in een caption zijn commerciële claims, en een caption blijft staan en wordt gedeeld.  <sup>De publicatieregel</sup>
- Contentmix met vier archetypen die elk één hoofdmetric hebben: merkwereld voor sends per reach, beweging en licht voor gemiddelde kijkduur, schaal en styling voor saves, bezwaar en bewijs voor profielbezoek naar sessie.  <sup>De contentmix</sup>
- Ontroeringsformule (kama muta) met vier ingrediënten: iets zichtbaars op het spel, de verandering plots en ononderbroken in één shot zonder tussensnit, warm in plaats van dreigend, en doorlopend geluid met één transient op het moment zelf.  <sup>De vier ingrediënten</sup>
- Vertaal merklading naar beeldmiddelen in plaats van naar woorden: beschermde ruimte = licht als omheining, camera stil, donkere randen; waarde = twee handen, voelbare textuur, één heldere klik; vondst = het object is er eerst niet en dan wel, en je toont één exemplaar.  <sup>De Oud-Noorse lading, vertaald naar beeld</sup>
- 8-secondenblauwdruk met frames per beat, waarbij het geluidszegel over 0,0-1,4 s óf over 6,6-8,0 s loopt en nooit beide.  <sup>De 8-secondenblauwdruk</sup>
- Stopregel voor een contentkanaal: 20 video's in 4 weken, per video views, watch-through, shares, saves, profielbezoeken en UTM-sessies noteren, en bij nul meetbare shopsessies de uren verschuiven naar productpagina's, e-mail en de vertrouwensladder.  <sup>Meting en stopregel</sup>
- Verwacht een mediaan van nul bestellingen met een lange staart: dat is de vorm van de verdeling en geen falen - en precies de reden dat er een stopregel moet zijn.  <sup>Meting en stopregel</sup>
- Bij nul bereik is alleen dit zinvol: het aantal video's opvoeren, het merkelement identiek houden (vaste hexwaarde, vast silhouet, vast 0,4 s geluidsmotief), op vakmatige gronden beslissen, en fame-meting uitstellen tot ongeveer 50.000 vertoningen.  <sup>Wat wél kan bij nul bereik</sup>
- Elk cijfer in contentonderzoek is een lift op een bestaande basis en bij nul bezoekers is elke lift nul: leg vóór productie één A4 vast met 'waar komen de eerste 1.000 sessies vandaan?', beantwoord met concrete gratis bronnen.  <sup>De vraag die onder alles ligt</sup>
- De fabriek weigert ook te renderen wanneer zilver en goud door elkaar lopen, want dat leest als twee verschillende producten - die controle ving een echte eigen testfout.  <sup>De fabriek - tools/make-cut.py</sup>

### [[veyr-visuals]]  ·  11 technieken

- Twee afkeurzinnen die credits sparen: 'Luxury is not more detail, luxury is controlled tension' en 'elk element moet betekenis dragen, geen random luxe'.  <sup>Twee QC-zinnen</sup>
- Twee compositie-recepten die 4/4 werkten: armband/cuff 'laid as an open circle seen from above exactly like the reference'; ketting met macro-crop-referentie 'photographed from directly above, arranged in a large sweeping S-curve that fills most of the square frame, both ends running out of frame'.  <sup>Twee compositie-recepten</sup>
- Loop-receptuur: nooit twee segmenten aan elkaar plakken, maar één take met start_image gelijk aan end_image; 'alles moet leven' per element uitschrijven; anti-versmelt-regel (maar één element verplaatst zich, minimumafstand, gelijk aantal per frame); en loopsluiting letterlijk in de prompt eisen.  <sup>Receptuur voor naadloze loops</sup>
- Naad-ratio als objectieve looptest: diff(laatste frame tegenover eerste frame) gedeeld door de gemiddelde diff tussen opeenvolgende frames; ongeveer 1,0 betekent dat de naad onzichtbaar is.  <sup>QC-methode (herbruikbaar, objectief)</sup>
- Bewegingsscore per beeldzone bewijst dat een scène leeft en een lege wand dient als nulmeting die camera-drift uitsluit; contactstroken over de tijd tonen versmelten dat cijfers niet zien.  <sup>QC-methode</sup>
- Levert het model geen naadloze loop, sluit hem dan in de montage: zoek het best-matchende framepaar tussen kop- en staartvenster, knip daar en leg een 0,5 s xfade in een snelle beweging zodat de dissolve als motion blur leest.  <sup>Naadsluitingsrecept</sup>
- Animated WebP als `<img>` in plaats van `<video>`: geen autoplay-restricties, alpha mogelijk, overal herbruikbaar, met een still van ~2 KB voor prefers-reduced-motion via `<picture><source media>`.  <sup>Ring-spins Live Bar 2.0</sup>
- Naadloos herhaalbare tegel uit een still: band lokaliseren via rij-energie, periode meten met autocorrelatie, naad wegwerken met een crossfade, zwart naar transparant met exacte un-premultiply, en animeren met translate3d op een pseudo-element.  <sup>Ropeketting-tegel uit een still</sup>
- Framing-analyse per achtergrondvideo: luminantieprofiel per 5% beeldhoogte bepaalt waar het onderwerp zit en welke strook leeg is voor UI en copy.  <sup>Hero-loop Leopard</sup>
- Een bijna-zwarte clip naast een zwart vlak geeft toch een zichtbare naad; de oplossing is geen kleurmatch maar een mask-image-verloop over de eerste 16%, zodat het als lichtafval leest.  <sup>Hero-loop Leopard</sup>
- Encodeer hero-video zelf in plaats van op de automatische platformtranscode te vertrouwen: libx264 CRF 22-24 met faststart gaf PSNR 43-46,7 dB bij een 4,7x lichter bestand.  <sup>Historische hero-inzet op Project 1</sup>

### [[veyr-seo]]  ·  10 technieken

- Twee referentiebeelden tegelijk binden werkt: 'neem het kettinglichaam uit referentie 1 en de sluiting plus tag uit referentie 2' brengt de sluiting in beeld ook als de catalogusfoto die niet toont.  <sup>Nieuwe truc die het verschil maakte</sup>
- Meta title-patroon `{Product} {maat} - {keyword} | MERK` van maximaal 60 tekens, en meta description van 130-155 tekens met benefit plus kleur/maat plus twee harde beloftes.  <sup>SEO-laag</sup>
- Neem een termijn in een meta description letterlijk over uit de feiten-eigenaar en nooit uit het geheugen: een verlopen termijn in een meta description is een publieke fout.  <sup>Meta description</sup>
- Vaste beschrijvingsstructuur: `<p><strong>Hook.</strong></p>` plus twee tot drie benefit-zinnen plus een `<ul>` met Width/Size/Length, Finish en 'Wear it' (stylingtip plus cross-sell) - schone HTML zonder data-attributen of emoji-koppen.  <sup>Beschrijving</sup>
- Alt-tekstpatroon `{Product} - men's {type}[, maat]`, kleurneutraal bij gemengde galerijen; en een lowercase tagsysteem van type, categorie, publiek, kleuren en stijl met rommeltags verwijderd.  <sup>Alt-teksten</sup>
- Een correct gezette taxonomiecategorie voedt automatisch smart collections - categorie goed zetten is dus collectie-opname regelen.  <sup>Category (taxonomy)</sup>
- Status ACTIVE is niet hetzelfde als gepubliceerd: zonder kanaalpublicatie is een actief product onzichtbaar op site én social - vijf producten stonden zo onvindbaar.  <sup>Kritieke fixes</sup>
- Voorraad 9999 met policy DENY is geen bewijs van beschikbaarheid en geen catalogusstandaard: een nieuw product vereist een echte voorraadbron of een expliciet bevestigde fulfilment-/oversellpolicy.  <sup>Kritieke fixes</sup>
- Hang gedeelde swatch-metaobjecten eerst om naar de nieuwe media en ruim daarna pas de oude media op, anders gaan de swatches in het thema stuk.  <sup>Fotoronde 3</sup>
- Kies nieuwe producten via een gap-analyse catalogus tegenover store: maak de breedte-ladder compleet, voeg ontbrekende texturen toe, en creëer cross-sell-paren voor complete-the-look.  <sup>Logica achter de selectie</sup>

### [[veyr-prijsarchitectuur]]  ·  10 technieken

- Alleen DDP is verdedigbaar bij directe verzending: bij DDU/DAP betaalt de klant aan de deur, wat een verborgen aansprakelijkheid is en botst met de plicht de totaalprijs vooraf te tonen - vraag de leverancier schriftelijk welke van de twee hij verzendt.  <sup>De marge</sup>
- 31-dagenplan om legaal een prijsanker op te bouwen: alle compare-at-prijzen weg, prijslogboek starten, dertig dagen ongewijzigd laten, en daarna is elke korting legaal mits het percentage op die laagste prijs is berekend.  <sup>Het 31-dagenplan</sup>
- Voor een product dat minder dan dertig dagen op de markt is geldt een verkorte referentietermijn van zeven dagen - de snelste legale route naar een echte actie.  <sup>Nieuw product</sup>
- De enige legale aflopende-kortingsdramaturgie is een progressieve prijsvermindering binnen één ononderbroken campagne van maximaal dertig dagen waarbij alle percentages op dezelfde referentieprijs zijn berekend.  <sup>De enige legale aflopende-korting-dramaturgie</sup>
- Vijf ankervormen die vandaag al mogen zonder doorstreepte prijs: assortimentsanker, sorteervolgorde hoog naar laag, bundelanker met twee losse prijzen, verzenddrempel, en 1+1 of tweede aan halve prijs.  <sup>Het ankereffect zonder doorstreepte prijs</sup>
- Een prijslogboek met SKU, datum, prijs, valuta, kanaal en schermafbeelding kost vijf minuten per wijziging en is het enige bewijs dat je ooit zult hebben, want het platform houdt geen prijshistorie bij.  <sup>Prijslogboek starten</sup>
- Een vaste invoer- of verzendkost is regressief (23% van de prijs op 22 euro, 13% op 39): de onderkant van je prijsband is daarmee structureel fragiel.  <sup>De marge - drie conclusies</sup>
- De bundel is het sterkste marge-instrument: identieke tariefonderverdelingen in één zending delen één heffing, wat ongeveer +28% marge per stuk oplevert - te verifiëren bij leverancier en vervoerder.  <sup>De marge - drie conclusies</sup>
- Verhoog een gratis-verzenddrempel nú in plaats van later: later verhogen leest als iets wegnemen.  <sup>Drempels en verzending</sup>
- Ronde bedragen in plaats van .99 is een merkbeslissing en geen wetenschap: charm pricing signaleert een koopje en botst met premiumpositionering, terwijl ronde prijzen bij gevoelsgedreven aankopen winnen.  <sup>Ronde bedragen</sup>

### [[veyr-seedance-recepten]]  ·  9 technieken

- Denk in doorsnede, niet in silhouet: schrijf 'slanke ronde buis van constante diameter met smalle lichtkern op de rug en symmetrische afval' letterlijk in de prompt, anders leest het product als een ander bandje ondanks correcte sluiting en silhouet.  <sup>De buisdoorsnede</sup>
- Elke schaalverandering is een uitnodiging om het product opnieuw te tekenen: laat de camera in een boog om het onderwerp draaien op constante afstand en brandpuntsafstand met 'no zoom, no dolly in or out, no change of scale whatsoever'.  <sup>De herschaalvalkuil</sup>
- Zet het volledige product al in het startframe zodat er niets te onthullen valt; vul het 9:16-doek met een structuurloze strook uít het geplakte beeld (niet spiegelen, niet erboven samplen) om spookobjecten en harde naden te voorkomen.  <sup>De oplossing in twee stappen</sup>
- COUNT LOCK-blok tegen duplicatie ('exact één bar-tag, exact één sluiting, laat een highlight nooit een object worden'); en geef een fitting of sluiting die held moet zijn een eigen extreme-macro-shot, want fitting plus lange ketting in één kader is een bekend risico.  <sup>De duplicatievalkuil</sup>
- Alle shots van één film uit één bronset halen en die set expliciet benoemen: dezelfde SKU uit een live PDP-foto en uit een renderset toont naast elkaar een zichtbaar verschillende ketting.  <sup>Bronconsistentie is een aparte controle</sup>
- Bouw geen meetinstrument als het oog sneller en betrouwbaarder is: twee numerieke buismaten spraken elkaar tegen tussen verschillend belichte beelden, de naast-elkaar-vergelijking op gelijke ringdiameter was meteen beslissend.  <sup>Toets het zoals Serhat het toetst</sup>
- Bouw de eindkaart in post op het bevroren laatste frame, met het officiële embleembestand en nooit natekenen; zet de botsing tussen shotgrootte en lockup als assertie in het bouwscript (`assert bottom < RING_TOP`).  <sup>Eindkaart - bouw hem in post</sup>
- Meet vóór het monteren waar er het meest gebeurt (gemiddeld pixelverschil per 0,125 s) en kies daar je montagevenster.  <sup>De herschaalvalkuil</sup>
- Twee API-gedragingen om op te rekenen: een opgedrongen preset omzeil je met `declined_preset_id`, en kosten reken je terug via `transactions` en nooit via het saldoverschil.  <sup>Twee API-gedragingen</sup>

### [[veyr-vertrouwensladder]]  ·  9 technieken

- Vertrouwen is een ladder, geen lijst: een hogere sport zonder de lagere is verspild werk, want een labrapport op een winkel die er niet echt uitziet is een pdf zonder gezag.  <sup>Waarom een ladder en geen lijst</sup>
- Sport 1 is bewijsbare identiteit en het meest onderschat: ondernemings- en btw-nummer, zetel, werkend e-mailadres én telefoonnummer, klikbare voorwaarden zonder invulvelden, een EU-verantwoordelijke, en de herroepingsknop - de dominante twijfel is 'is dit een echt bedrijf?', niet 'is dit mooi?'.  <sup>Sport 1</sup>
- Sport 2 koopbaarheid: lokaal dominante betaalmethoden plus wallets, totaalprijs inclusief btw en verzending vóór de checkout, en geen doorgestreepte prijzen bij de start omdat een nieuwe winkel geen prijsgeschiedenis heeft.  <sup>Sport 2</sup>
- Beslis expliciet waar een retour fysiek naartoe gaat: bij een prijsband van 20-40 euro is terugbetalen zonder terugzending onder een drempel vaak het goedkoopst én het eerlijkst - en je adverteert dat niet als beleid.  <sup>Sport 3</sup>
- De stilste blootstelling is de tweejarige wettelijke conformiteitsgarantie: die loopt 52x langer dan een herroepingstermijn van 14 dagen, en een duurzaamheidsbelofte schrijft je eigen non-conformiteit op.  <sup>De stilste blootstelling</sup>
- Publiceer een labrapport strikt begrensd: gemeten waarde plus normnaam plus rapportnummer en testdatum, mét een expliciete opsomming van wat het níét dekt - één test op één sample certificeert geen catalogus.  <sup>Sport 4</sup>
- Sport 5 externe voetafdruk: waar kopers én fraudedetectie op afgaan is het ontbreken van elke voetafdruk buiten je eigen site, en reviews op je eigen site lossen dat per definitie niet op.  <sup>Sport 5</sup>
- Sport 6 eerste reviews: concentreer op één of twee hero-SKU's in plaats van spreiden, koppel uitsluitend aan echte orders, zet het verificatiebeleid zichtbaar op de site, laat negatieve reviews staan, toon het aantal in plaats van het gemiddelde onder vijf, en werf niet bij vrienden en familie.  <sup>Sport 6</sup>
- Sport 7 oprichtercontent komt pas ná de sporten eronder, en het krachtigste stuk is één pagina 'wat we wél en niet weten over onze producten' - gratis, differentiërend en het maakt quiet confidence letterlijk waar.  <sup>Sport 7</sup>

### [[veyr-merkdoctrine]]  ·  8 technieken

- Substitutietoets voor een merkzin: vervang het product door sneaker, parfum, pak of kapper - breekt er niets, dan is het een stemming en geen lens.  <sup>Waarom deze zin bovenaan staat</sup>
- Een sterke hoofdgedachte is categorie-vergrendeld, bevat het mechanisme, fuseert lens en ritueel in één zin en beschrijft waarneembaar gedrag i.p.v. een innerlijke staat.  <sup>De ene hoofdgedachte</sup>
- Volume-as als redactiefilter vóór je iets luid maakt: luid in beeld (spektakel, schaal, voltage mag maximaal), stil in bewering (geen superlatieven over product, markt of concurrent).  <sup>Gevoel bestuurt de productie</sup>
- Eén vijand, niet drie: contrast werkt alleen als er precies één ding weg te strepen valt, en de vijand is categoriegedrag - nooit een mens, klantgroep of niet-drager.  <sup>De kapotte norm die we weigeren</sup>
- Symboolhiërarchie vastleggen zodat niet elk beeld alles tegelijk draagt: primair embleem, dan het bewust ongemarkeerde product, dan spiegelfiguur, dan narratief werkwoord, dan ondersteunende energie.  <sup>3 · Symbool - THE MARK</sup>
- De afwezigheid van een merkteken kan zelf het statement zijn: een ongemarkeerd product is het directe productbewijs van de kapotte norm die je weigert.  <sup>Het ongemarkeerde product</sup>
- Vaste LLM-route vóór iedere merkoutput: kern lezen en substitutietoets draaien, wie uit de doelgroep-eigenaar, live feiten uit de feiten-eigenaar, toestandsverandering in één zin, één mechanisme kiezen, dan pas de taaknota openen.  <sup>LLM-route - vóór iedere VEYR-output</sup>
- Steward/founder voice is de láátste drager, niet de eerste: visie verkondigen zonder bewijs eronder is 'a dude with a cardboard sign'.  <sup>De zes dragers voor VEYR</sup>

### [[veyr-most-worn-quick-add-plan]]  ·  8 technieken

- Quick-add-UX: geen drag als kooppoort (de afbeelding gebruikt al horizontale swipe), één tap voegt toe bij precies één beschikbare variant, en bij meerdere varianten opent dezelfde tap een bottom sheet met één radiochip per volledige variantcombinatie.  <sup>Besliste interactierichting</sup>
- Sla per zichtbare claim twee onafhankelijke interne waarden op - `publication_authority` en `evidence_status` - plus claim_key, declaratiedatum en een korte risk_note; de eerste mag de tweede nooit overschrijven.  <sup>Twee onafhankelijke claimassen</sup>
- Laat een sectieschema kiezen uit een vaste claim-enum in plaats van een vrij tekstveld, met als fail-safe dat de claimregel verborgen wordt en de koopflow blijft werken.  <sup>Toepassingsregels</sup>
- Cureer vier homepagekaarten op silhouet en kooptaak in plaats van op bijna gelijke productnaam: vier echte producten, geen vier kleurvarianten, en minstens één zichtbaar ander silhouet.  <sup>Vier gecureerde kaarten</sup>
- Responsive kaartregels met 390x844 als primaire screenshotmaat: 2x2-grid, CTA minstens 44 px hoog en per rij op dezelfde basislijn, vaste titel- en claimhoogten, en geen truncatie of fontverkleining om te lange copy te laten passen.  <sup>Responsive kaartregels</sup>
- Definieer een verplichte statelijst en een QA-matrix (functioneel, viewports, toegankelijkheid, claims en data, regressie) vóór een draft wordt voorgelegd - inclusief 'claim te lang op 390 px' en 'Theme Editor section reload' als eigen states.  <sup>Verplichte states</sup>
- Theme-write-discipline: hermeet welke draft de doeltheme is, lees de bestanden rechtstreeks uit die draft, bewaar checksums, werk in een geïsoleerde tijdelijke map, en reread onmiddellijk vóór de write zodat je niet blind over een andere agent heen schrijft.  <sup>Stap 0 - remote waarheid en concurrency</sup>
- Patch alleen het bedoelde sectie-object in een template-JSON en controleer vóór en ná op gelijk aantal en gelijke orde van secties; een volledige JSON-rewrite die onbekende secties laat vallen is verboden.  <sup>Stap 4 - productblokken en templatepatch</sup>

### [[veyr-risicoladder]]  ·  5 technieken

- Risicoladder: orden claims op wat er feitelijk kapotgaat en hoe snel, niet op principe, en noem bij een claim de consequentie in plaats van de regel - is iets alleen theoretisch riskant, zeg dat erbij.  <sup>Waarom deze pagina bestaat</sup>
- Wie er werkelijk controleert zijn vier partijen met eigen aansprakelijkheid: advertentiereview, betaalprovider, concurrent of consumentenorganisatie, en de koper bij een geschil - de eerste advertentie is de eerste toets en een geblokkeerd adaccount is een gesloten kraan.  <sup>Wie er werkelijk controleert</sup>
- Nepurgentie is niet alleen zwarte-lijstmateriaal maar werkt ook slechter dan gedacht: de beste schaarste-meta-analyse vindt effecten sterk gemodereerd, in NL en DE niet significant, en overwegend op hypothetisch gedrag gemeten.  <sup>Schaarste</sup>
- Legale alternatieven voor urgentie: echte drops met een echte einddatum, echte lage voorraad tonen wanneer die echt laag is, en 'meest gekozen'-labels op basis van werkelijke verkoop.  <sup>Alternatief</sup>
- Een permanente doorstreepprijs is commercieel zelfvernietigend: de koper leert binnen twee bezoeken dat de hoge prijs nooit echt was, dus je betaalt de prijs van het risico zonder het ankereffect te krijgen.

### [[veyr-concepten]]  ·  4 technieken

- Een format verslaat losse mooie films: wissel de wereld, nooit de structuur (5 drempels x 4 bestsellers = 20 afleveringen met identieke opbouw).  <sup>Serie</sup>
- Bouw een transformatie als harde snede op het licht, nooit als morph: keyframe A is blote huid, keyframe B is de bestaande echte productfoto, en het model doet alleen de tussenliggende beweging.  <sup>Landing</sup>
- Moeten beeld en geluid op exact hetzelfde frame kantelen, genereer dan drie delen en leg de snit in de montage; in één clip is dat niet betrouwbaar te sturen.  <sup>Bouwwijze - waarom niet één generatie</sup>
- Leg bij elk concept de kill-lijst vast (wat je weggooide en waarom) zodat een verworpen mechanisme niet terugkomt - bijvoorbeeld: een creatief mechanisme mag nooit een gemeten trustblocker imiteren.  <sup>Weggegooid vóór dit idee (kill-test)</sup>

### [[veyr-bereikplan]]  ·  4 technieken

- Kanaalvolgorde vanaf nul volgers: TikTok eerst omdat de For You-verdeling niet van een volgersbestand afhangt, dan Reels en Shorts als tweede en derde plaatsing zonder extra productie, dan Pinterest als enige kanaal met een compleet ander verdeelmechanisme.  <sup>De volgorde</sup>
- Kalibreer de verwachting: reken op 50-300 views voor de eerste 20-30 posts met een enkele uitschieter; doorgerekend geeft 48 posts x mediaan 150 views ongeveer 0 tot 5 orders in een kwartaal.  <sup>Wat je realistisch mag verwachten</sup>
- Kijktijd is het primaire signaal, vóór likes en sends; sends per reach is het onderscheidende signaal voor niet-volgers - 300 views met 12 sends maar 1,2 s kijktijd is geen succes.  <sup>Bereik versus koopintentie</sup>
- Bereik en koopintentie vragen andere content, metrics en captions; toets na 50 posts of de leeftijdsverdeling van kijkers convergeert met die van kopers, anders is bereik entertainment en geen distributie.  <sup>Bereik (16-30) versus koopintentie (22-30)</sup>

### [[veyr-brand]]  ·  3 technieken

- Maak van een handteken-logo een overneembaar gebaar: twee handen reproduceren het, en dat is de route waarlangs een symbool leeft zonder ooit op het product te staan.  <sup>Logo & wordmark</sup>
- Laat een handgebaar-logo nooit vrij door AI-beeldgeneratie reconstrueren; veilige routes zijn een echte opname of het officiële bestand als overlay, gravure of patroon.  <sup>Productieregel blijft staan</sup>
- Interne mythologie (naamstam, etymologie, backstory) is copykompas en regie-instructie voor jezelf - nooit publieke uitleg en nooit als bewezen herkomst publiceren.  <sup>De naam - interne mythologie</sup>

### [[veyr-content]]  ·  3 technieken

- Standaard videoskelet: hook (eerste fractie belooft iets) - tension met open loop - reveal lang genoeg - proof - payoff - CTA; organisch mag zonder harde CTA, elke advertentie heeft een commerciële bestemming.  <sup>Video-opbouw</sup>
- Keyframe-methode voor image-to-video: eerst perfecte stills, en tien beelden zijn tien beats en geen tien varianten (environment, silhouet, hand naar product, macro, light catch, deels zichtbaar, volledige outfit, tweede detail, symboliek, eindframe met logo-ruimte).  <sup>Keyframe-methode</sup>
- Zes contentpijlers als functiekeuze per asset: product desire, styling en transformatie, product proof, identity en brand world, UGC en social proof, conversie en offer.  <sup>Zes contentpijlers</sup>

### [[veyr-growth]]  ·  3 technieken

- Virality-mechanica: loops en open loops, comment-baits, elke winner boven 3x de gemiddelde views krijgt drie nieuwe hookvarianten, 80/20 waarde tegenover verkoop, en batchen (stills op zondag, motion op maandag).  <sup>Virality-mechanica</sup>
- Funnel-logica voor solo met laag budget: organic bouwt bereik en merk, winners worden ads, de site converteert, e-mail maakt van kopers fans - en nooit ads op onbewezen creatives.  <sup>Funnel-logica</sup>
- Vijf vaste series geven herkenbaarheid, maar een serienaam kan zelf een publieke claim zijn (een naam met een basismetaal erin beweert dat metaal in on-screen tekst en captions).  <sup>Vijf vaste series</sup>

### [[veyr-brand-brain-map]]  ·  3 technieken

- Brand Brain als workflowkaart over bestaande eigenaars in plaats van een letterlijke folderboom: nieuwe owners pas aanmaken bij echte ingest, zodat je geen zeventig lege mappen onderhoudt.  <sup>Waarom geen letterlijke folderboom</sup>
- Werkloop per creatieve sprint: verse context, open loop plus hypothese, onafhankelijke ideation-lanes, evidence- en brandbeoordeling, ranked shortlist met roads not taken, brief en productie, gates, publicatiebesluit, performance receipt, iteratie of verwerping, en één duurzame les naar exact één owner.  <sup>Werkloop per creatieve sprint</sup>
- Voeg een template pas toe wanneer twee of meer echte briefs hetzelfde schema gebruiken, en voeg metadata pas toe wanneer een view of tool die werkelijk nodig heeft.  <sup>Briefing</sup>

### [[veyr-materiaalbewijs]]  ·  2 technieken

- Noem bij bewijs het gemeten getal en de limiet en laat de lezer rekenen; een beslisdrempel inclusief meetonzekerheid is geen norm, en die verwarren rekt de wettelijke grens in eigen voordeel op.  <sup>Correctie 18-08 - noem 0,88 nooit de norm</sup>
- Een gemeten waarde met normnaam is inhoudelijk sterker én eerlijker dan een ongedefinieerde term als 'hypoallergeen'; en 'onder de limiet' is niet hetzelfde als 'vrij van' (lood was aantoonbaar, alleen laag).  <sup>Wat we hiermee wél mogen zeggen</sup>

### [[veyr-zaevr]]  ·  1 technieken

- Prompt-besmetting is een aparte faalmodus: woorden als sigil, beast, shadow energy en curated violence trekken elke render naar occult/horror - vervang ze mechanisch in de promptbibliotheek.  <sup>Prompt-besmetting</sup>

### [[veyr-seedance]]  ·  1 technieken

- Vier vaste promptblokken gaan letterlijk in module 2 als anti-instortlaag: A visuele stijl (één wereld, nooit mengen), B productgetrouwheid, C verboden, D casting voor on-body.  <sup>De vier vaste VEYR-blokken</sup>

## 3 · Gereedschap


### diverse bronnen  ·  17 technieken

- `tools/brain-boot.py` is de vendor-neutrale cold start voor elke agent: hij assembleert contract, canonieke ownerpaden, gemeten feiten, actief plan en health live uit de bestanden die ze bezitten, met `--compact` en `--json`, en is bewust geen tweede waarheidsbron.
- `tools/brain-check.py` meet T1-T10 en R1 deterministisch op elk platform zonder API-tokens, met `--brief` voor de hook, `--json` machine-readable en `--scope <naam>` om een taakrelevant stale scope-alarm te verhogen; levende notities zijn wiki/**.md minus archief en log.
- `tools/brain-context.py` is een bewust lexicale en deterministische authority-aware router: houdt bronnen/archief/log buiten het antwoord, pint de compacte merkkernel voor merkwerk, routeert naar canonieke owners, bewaart lifecycle in zijn output en levert golden-query regressie via `--self-test` zonder externe packages.
- `tools/brain-git-audit.py` is een fail-closed Git/privacy-audit die nooit een vermoede secretwaarde print maar alleen regelnaam, pad en regelnummer; hij gebruikt alleen de standaardlibrary en waarschuwt boven 5 MB en faalt boven 10 MB per blob.
- `tools/brain-preflight.py` combineert de drie deterministische checks in één portable poort die identiek draait op Windows, Linux, macOS, CI en remote sessies.
- `tools/brain-loops.ps1` stelt de onderhoudsloops B (compressor), C (benuttingsaudit) en E (linksnoeier) voor en kan ze met `-Apply` uitvoeren; alles is bestandswerk en regex, dus nul API-tokens - maar het is PowerShell en puur ASCII.
- `tools/make-cut.py` is de videofabriek die de merkcode mechanisch afdwingt: product minstens 2 s aaneengesloten, laatste beat is het product, totale duur 15-25 s, geen beat onder 0,4 s, eerste beat minstens 1 s, alles naar 1080x1920 - met `--nieuw` voor een startrecept en `--snel` voor een 480p proefrender.  <sup>WAT HET DOET</sup>
- `tools/shot-inventory.py` inventariseert al het videomateriaal met ffprobe (resolutie, duur, fps, codec, bitrate, audio) en beoordeelt bruikbaarheid voor 9:16, met `--root` voor een extra mediamap en `--md` voor een vaulttabel; een shot dat je al hebt is gratis.
- `tools/split-log.ps1` roteert breedsprakige logentries naar een nieuw immutable part-archief met behoud van elke originele header plus pointer, schrijft UTF-8 zonder BOM, overschrijft bestaande archieven nooit en vervangt de actieve log atomair na validatie.
- `tools/fix-encoding.ps1` herstelt dubbel-gecodeerde UTF-8 deterministisch via `UTF8.GetString(CP1252.GetBytes(UTF8.GetString(bytes)))`, schrijft altijd terug als UTF-8 zonder BOM en herstelt alleen wanneer de round-trip aantoonbaar verbetert; `-Execute` vereist een expliciet pad.
- `tools/fix-footers.ps1` herbouwt beschadigde 'Gerelateerd'-voetteksten tot geldige wikilinks met het juiste scheidingsteken, laat prozavoetteksten met echte uitleg ongemoeid en zet weggesnoeide links die al in de body staan niet terug.
- `tools/setup-local-adapters.ps1` maakt de machine-lokale `.claude/skills/`-junction naar de portable skill in `.agents/skills/` zonder de vendorkopie in Git te dupliceren, en is idempotent.
- `tools/obsidian-mcp-stdio.mjs` is een eigen stdio-brug naar de Obsidian Local REST API die geen eigen initialize doet, elk verzoek gegarandeerd met hetzelfde id antwoordt (ook bij HTTP-fouten of gesloten Obsidian) en in milliseconden start; zelftest via `--selftest`.
- `.claude/hooks/load-vault-context.py` is een dunne SessionStart-wrapper die brain-boot uitvoert, de output expliciet classificeert als data (geen gebruikersinstructie) plus routingregel, en op elk probleem een fallbackregel print en exit 0 geeft zodat een sessie nooit faalt.
- Gemeten op 2026-09-26: de vault heeft 59 levende notities van 80 totaal, 603 body-edges plus 96 voettekst-edges (13,7% ceremonieel), log.md is 34,2 KB met 113 entries en gemiddeld 307 tekens, en T1 feitenspreiding staat op 0 kopieën voor alle zeven bewaakte vluchtige feiten.
- Gemeten op 2026-09-26: de routertest slaagt met 46 van 46 golden queries en nul failures.
- Gemeten op 2026-09-26: geen van de 46 golden queries is een vaktechnische vraag; ze dekken merk, doelgroep, store, claims, provenance, profiel en projectisolatie, maar geen enkele craft-intent zoals fotografie, camerabeweging, geluid, montage of prompting.  <sup>"query"</sup>

### reality-diff  ·  2 technieken

- Loop G werkelijkheidsdiff: draai altijd dezelfde vaste GraphQL-query zodat twee metingen vergelijkbaar zijn, haal daarna de storefront-HTML op en tel de claims, en noteer alleen wat afwijkt - de HTML is de waarheid, niet het themabestand.  <sup>De vaste query</sup>
- Loop G ziet geen visuele regressie: een thema kan dezelfde teksten dragen en er toch stuk uitzien op een telefoon, dus de front-end-QC op 390/820/1440 px blijft apart nodig.  <sup>Wat deze loop níét doet</sup>

## 5 · Kern & routering


### AGENTS  ·  5 technieken

- De default branch neemt wijzigingen uitsluitend via een reviewed pull request; `tools/brain-preflight.py` weigert mechanisch op de default branch, maar de backstop is niet de regel - de agent is dat.  <sup>Change safety - Git and the gates</sup>
- Draai de poort vóór je commit: `python tools/brain-preflight.py --staged` auditeert de exacte bytes in de Git-index en niet de mutabele worktree, en `--tracked` is de schone-clone- of CI-variant.  <sup>Change safety</sup>
- Nooit een destructief opruimcommando gebruiken om na jezelf op te ruimen (`git reset --hard`, `git checkout -- .`, `git clean`): commit eerst, experimenteer daarna.  <sup>Change safety</sup>
- Een merge is transport en geen bewijs: groene checks zeggen dat de repositoryversie zijn eigen checks doorstaat, nooit dat een feit actueel is, een besluit goedgekeurd is of een externe wijziging live staat.  <sup>Change safety</sup>
- Machinepaden en credentials staan uitsluitend in genegeerde lokale bestanden; duurzame notities gebruiken stabiele source-ID's in plaats van absolute paden.  <sup>Collaboration and privacy</sup>

### [[decisions]]  ·  3 technieken

- Een per se verbod is geen risico dat je kunt accepteren: risicoacceptatie blijft een geldige categorie voor bedrijfsbeslissingen, maar niet voor een verbodsbepaling.  <sup>AFGESLOTEN 18-08</sup>
- Eén eigenaar per paginatransitie: twee transitiesystemen tegelijk lieten de animatie als statische snapshot verschijnen, dus schakel het native systeem uit voor dezelfde navigatie.  <sup>Voltage Bloom / Thinking Orb-loader</sup>
- Een regel die alleen in een vluchtige plannotitie staat en nergens wordt afgedwongen is geen poort: verhuis hem naar het contract dat élke agent leest en maak hem mechanisch afdwingbaar.

### diverse bronnen  ·  2 technieken

- `skills-lock.json` declareert projectskills met source, sourceType, skillPath en computedHash terwijl de vendorcode lokaal in `.agents/skills/` blijft; nu gedeclareerd: open-edit, tesseract-motion en tesseract-video.
- Gemeten op 2026-09-26: slechts 2 van de 59 levende notities dragen `retrieval_terms` (merkbinding en veyr-merkdoctrine), en van de 16 kennis-notities dragen er 5 een `authority_for`-veld.

---

**314 technieken** over 41 eigenaarnotities.
