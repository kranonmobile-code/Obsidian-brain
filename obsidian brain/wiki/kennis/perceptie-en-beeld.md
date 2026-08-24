---
tags:
  - kennis
  - perceptie
  - beeld
  - video
  - contentregie
project_id: serhat-second-brain
knowledge_id: perceptie-en-beeld
type: kennisnotitie
status: in-draft
updated: 2026-08-19
owner: Serhat
fact_carrier: false
lookup: true
---

# Perceptie en beeld — hoe een mens kijkt, en wat dat afdwingt

Projectoverstijgende kennis: wat er fysiek en cognitief gebeurt tussen een telefoonscherm en een oog, en welke concrete beeldbeslissingen daaruit volgen. Tien regels, elk met mechanisme, getal en handeling.

Deze pagina **citeert** meetresultaten en afleidingen uit externe literatuur; ze beweert geen eigen bedrijfsfeiten (`fact_carrier: false`).

> [!info] Bewijsklassen
> `STERK` = meerdere onafhankelijke metingen, of natuurkunde/rekenkunde · `MATIG` = gemeten maar buiten onze context, of één studie · `ZWAK` = vakfolklore, verkopersbron of eigen redenering · `VERIFIED-LOCAL` = commando lokaal gedraaid en resultaat gemeten.

> [!warning] De kloof die je bij elke regel moet meewegen
> Vrijwel alle perceptieliteratuur is gemeten op grote schermen, bij oplettende proefpersonen, in seconden tot minuten. Wij leveren 8–14 seconden op een telefoon aan een scrollende kijker. Geen enkele studie hieronder is op sieraden of productshots gedaan.

---

## Regel 1 — Frame 0 is geen frame, het is een venster van tien frames

**Mechanisme.** De "gist" van een scène komt binnen ~20 ms bij adequate maskering (Oliva & Torralba, `STERK`); een categorisch besluit is mogelijk binnen 150 ms (Thorpe 1996, `STERK`).

> [!danger] Weerlegd: de beroemde 13 ms
> Maguire & Howe (2016) repliceerden Potter met adequate maskering en vonden **nul detectie, zelfs niet bij 27 ms**. Potter's beelden maskeerden elkaar onvoldoende. Klasse van "13 ms": `MATIG` — bruikbaar als anekdote, nooit als fundament onder een beslissing.

**Tweede voorbehoud.** Al dat onderzoek meet een gefixeerde waarnemer die op commando naar een gecentreerd beeld kijkt. Op TikTok arriveert frame 0 tijdens of vlak na een duimveeg: bewegend beeld, verplaatste blik, gedeelde aandacht. Er bestaat **geen meting** van gist-extractie in dat regime.

| Grootheid | Waarde |
|---|---|
| Openingsvenster | 10 frames |
| Bij 30 fps | 333 ms |

**Wat je doet.** Bouw geen perfect frame 0. Bouw een **stabiel openingsvenster van 10 frames** waarin compositie, onderwerp en lichtsituatie herkenbaar en vrijwel onveranderd blijven. In die 333 ms: geen snit, geen camerasprong, geen tekstinvlieger. Dan werkt de opening ook als de kijker pas op frame 8 echt kijkt.

---

## Regel 2 — Eén dominant focuspunt: de fovea is 191 pixels breed

**Mechanisme.** Scherp zien gebeurt in de fovea, ~2 graden breed. Daarbuiten valt de acuïteit snel weg. Dát is het argument voor één focuspunt.

> [!danger] Weerlegd: de arousal-geheugentrade-off als onderbouwing
> De trade-off ("twee gelijkwaardige punten in een emotioneel shot = beide vergeten") is gemeten op **negatieve** stimuli (Kensinger). Steinmetz & Kensinger 2012 vond de aandachtsvernauwing bij **positieve** stimuli niet. VEYR's register is positief. Schrap die zin als bewezen uitspraak; het fovea-argument blijft wel staan.

**De rekensom** (nagerekend, `STERK` als rekenkunde):

| Stap | Waarde | Klasse |
|---|---|---|
| Kijkafstand telefoon | 33 cm | `STERK` (Boccardo e.a. 2023 PLOS One; J. Optometry 2020: 33,8–35,1 cm bij niet-presbyope gebruikers, moderne grote toestellen) |
| Pixeldichtheid | ~166 px/cm (1080 px breed op ~6,5 cm) | rekenkunde |
| 1 graad gezichtsveld | ≈ 96 px | afleiding |
| 2 graden = fovea | **≈ 191 px** | afleiding |

**Wat je doet.** Het element dat gelezen moet worden — sluiting, schakel, vlinder — is **minstens 191 px in zijn kleinste dimensie**, en er is er **precies één per shot**.

Tweede, onafhankelijk argument (`STERK`): verwerkingsvloeiendheid (Reber 2004) — makkelijker te verwerken beelden worden mooier gevonden.

> [!warning] Voorbehoud dat je moet respecteren
> 191 px is een **afleiding uit optiek, geen meting op ons materiaal**. Er bestaat geen perceptiestudie over sieraden of productshots. Toets per shot met de eigen fovea-test: bekijk het shot op de telefoon op armlengte en kijk of het doelelement in één blik leesbaar is.

---

## Regel 3 — De veilige band is verticaal strenger dan horizontaal

**Mechanisme.** Bij 33 cm loopt een 9:16-frame horizontaal tot ongeveer **±5,6 graden** en verticaal tot ongeveer **±10 graden** (`MATIG`).

> [!danger] Weerlegd: "het hele frame past binnen de parafovea"
> Dat was een aspectratio-rekenfout. De parafovea is de ring van 2–5 graden. Horizontaal klopt "nauwelijks perifere compositie" ongeveer; **verticaal niet** — boven- en onderrand liggen in de perifovea/nabije periferie met merkbaar sterker acuïteitsverval.

| Band | Bereik (van 1920 px hoogte) | Herkomst |
|---|---|---|
| Perceptueel veilig | **y = 350 tot y = 1250** | fovea/parafovea-afleiding, `MATIG` |
| Platform-UI-veilig | y = 288 tot y = 1536 (boven 15% = 288 px, onder 20% = 384 px) | vaultconventie, blijft gelden |
| **Wat je aanhoudt** | **y = 350–1250** | de strengste van de twee wint |

De perceptieband is strenger dan de UI-band omdat de UI-band alleen zegt *waar knoppen overheen vallen*; hij zegt niets over of het oog daar nog scherp ziet. Iets kan volledig UI-vrij staan op y=300 en toch buiten de scherpe band vallen.

**Wat je doet.** Alles wat gelezen moet worden — product, sluiting, merknaam, caption — staat tussen y=350 en y=1250. Wat daarbuiten staat is sfeer en mag onscherp zijn.

---

## Regel 4 — Snijden: de beweging loopt dóór, de audio breekt niet

> [!danger] Weerlegd: "snijden op bewegingsonset verbergt de snit in de saccade"
> Smith & Henderson (2008), de enige studie die dit in film mat, vond dat gemiste snitten **niet vaker met saccades samenvielen** dan gedetecteerde snitten; het effect komt van inattentional blindness, niet van saccadische onderdrukking. Bovendien is de causaliteit omgedraaid: een saccade is een **reactie** op de onset en komt 100–200 ms later — je snit valt vóór het blinde venster, niet erin. Klasse `ZWAK`. Niet gebruiken als techniek.

**Wat wél gemeten is** (Smith & Martin-Portugues Santacreu 2016, `MATIG`):

| Bevinding | Effect |
|---|---|
| Beweging **ná** de snit weghalen | detectie stijgt fors — post-snit beweging is beslissend |
| Beweging **vóór** de snit weghalen | geen effect |
| Audio weghalen | edit blindness verdwijnt grotendeels |

| Getal | Waarde |
|---|---|
| Gemiste snitten binnen één scene | 25% |
| Idem bij bewegingsonset | 33% |
| **Dus gezien** | **tweederde** |

**Wat je doet.**

1. Laat de vlinder (of hand, of licht) al bewegen vóór de snit, en **in dezelfde richting en op ongeveer dezelfde schermpositie dóórbewegen ná de snit**.
2. Houd het audiospoor doorlopend over de snit heen. Geen stilte, geen andere ambience.
3. **Reken erop dat de kijker de snit ziet.** Ontwerp de montage zo dat een zichtbare snit niet erg is. Een zichtbare snit is geen fout; een verwarrende snit wel.

**Wat je NIET doet.** Geen audiotransient op élke snit. De pip-and-pop-onderbouwing (van der Burg 2008) meet visueel *zoeken* in een druk display en verhoogt juist de **vindbaarheid** van de verandering — het tegenovergestelde van wat je bij een snit wil.

---

## Regel 5 — Geluid laat iets vínden, niet verbergen

**Mechanisme.** Een audiotransient op exact hetzelfde frame als een visuele verandering maakt die verandering makkelijker vindbaar (van der Burg 2008, `MATIG` — buiten context, gemeten in een druk zoekdisplay).

**Wat je doet.** Zet een transient (tik, klik, kort metaalgeluid) op **precies het frame** waarop iets moet worden opgemerkt: de vlinder die landt, de hand die opengaat, de sluiting die vastklikt. **Niet op snitten.** Maximaal **twee** zulke momenten per clip van 8–14 s; meer wordt een cartoon.

---

## Regel 6 — Vroeg in beeld, nooit alleen als eindkaart — en dat is een keuze

**Mechanisme.** Bij ~240 ms per fixatie:

| Duur | Aantal kijkpunten |
|---|---|
| 1,5 s | 5 à 6 |
| 8 s | ~33 |

Elk extra element in de compositie kost er één.

> [!warning] Eerlijk gelabeld
> "1,5 seconde / frame 45" komt uit een niet-peer-reviewed rapport van een bedrijf dat aandachtsmeting verkoopt. Klasse `ZWAK`. Het is een **werkafspraak, geen drempel**.

**Wat je doet.** Het distinctieve merkelement — silhouet, kleur, vorm — staat **vroeg in beeld en nooit alleen als eindkaart**. Frame 45 is een handige praktische grens om jezelf aan te houden. Noteer erbij dat dit een keuze is, geen bevinding.

---

## Regel 7 — Captions 72–110 px: fixatie-economie, geen leesbaarheidsdrempel

> [!danger] Weerlegd: "40–50 px verdwijnt bij arousal"
> Die bewering leunde op de negatieve-valentie trade-off die niet op ons register van toepassing is. 40–50 px kaphoogte is op 33 cm ongeveer 0,45 graden — ruim boven de leesdrempel; miljoenen mensen lezen dagelijks TikTok-captions op die grootte. Klasse `MATIG`.

De echte reden om groter te gaan is tijd, niet leesbaarheid.

| Kaphoogte | Gezichtshoek bij 33 cm |
|---|---|
| 40–50 px | ~0,45° |
| 72 px | ~0,75° |
| 110 px | ~1,15° |

Elk extra kijkpunt kost bij ~240 ms per fixatie ongeveer **0,25 s shotduur**.

**Wat je doet.** Kaphoogte **72–110 px** — grotere tekst wordt sneller in één fixatie gelezen en kost dus minder shotduur. Maximaal **4 woorden per regel**, maximaal **2 regels**. Binnen **y = 350–1250**.

---

## Regel 8 — Reken op wegkijken: 8 tot 92 procent mist het onverwachte

**Mechanisme.** Inattentional blindness (`STERK` als fenomeen).

> [!danger] Weerlegd: het cijfer "46–50%"
> Dat rondzingende getal is een aggregaat dat een enorme spreiding verbergt. Simons & Chabris 1999 vond **8% tot 92%**, volledig afhankelijk van taakbelasting en conditie. **Citeer de range, nooit het gemiddelde.**

**Voorbehoud.** Passief scrollen is geen telopdracht. Het cijfer is niet overdraagbaar; het fenomeen wel.

**Wat je doet.** Zet nooit één kritisch element (het product, de merknaam) op één moment in één shot met de aanname dat het gezien wordt. Herhaal het **minstens tweemaal**, op **verschillende momenten** en **verschillende schermposities**.

---

## Regel 9 — De valentietest: voelt dit begeerlijk of dreigend?

Deze regel komt uit geen enkele studie — hij komt uit een **gat** in het onderzoek. Het hele aandachtsdossier optimaliseert arousal en toetst nergens of het gevoel **positief** is.

Dat gat is riskant voor onze beeldgrammatica: een **gezichtloze gewikkelde figuur** met pareidolische lichtpunten in een kap, in een **donkere barokke hal**, is letterlijk de vormtaal van horror. Arousal zonder positieve valentie verhoogt aandacht en verlaagt koopintentie.

**Verplichte vijfde validatiestap vóór publicatie.** Leg **5 mensen** het stilstaande frame voor: zonder context, zonder merknaam, zonder uitleg. Eén vraag: *"Wat voel je hierbij?"*

| Antwoordfamilie | Beslissing |
|---|---|
| beschermd / kostbaar / rustig / stoer / duur | door |
| eng / vies / ongemakkelijk / doods / religieus-zwaar | shot afkeuren, hoe mooi ook |

Kost nul euro, kost tien minuten, en is de enige test die de merkbelofte zelf raakt.

---

## Regel 10 — De codec zit tussen jou en het oog

**Mechanisme.** Schakels, sluiting en constructie moeten exact blijven (productfidelity). Maar TikTok en Instagram hercoderen naar veel lagere bitrates. Fijne zilveren schakels + donkere achtergrond + korrel + beweging is **exact het slechtste geval voor H.264 op sociale bitrates**: precies het productdetail dat beschermd moet worden, smelt weg.

**Vier harde regels.**

1. **Geen filmkorrel toevoegen.** Nooit voor social. Korrel is ruis en ruis eet bitrate die het product nodig heeft. (Dit botst met de bestaande Blok A2-beschrijving "zichtbare filmkorrel" — die formulering moet weg voor social; ze mag blijven voor site-hero's die niet hercoderen.)
2. **Geen snelle camerabeweging over glanzend detail.** Beweging + hoog contrast = maximale bitratehonger.
3. **Statisch shot wanneer de sluiting leesbaar moet zijn.** Is de sluiting het onderwerp, dan staat de camera stil.
4. **Herhaal de leesbaarheidstest ná een testupload**, niet alleen op het bronbestand.

**Lokale simulatie van platformbitrate:**

```bash
ffmpeg -y -i shot.mp4 -c:v libx264 -b:v 2M -maxrate 2M -bufsize 4M -preset slow -pix_fmt yuv420p sim-platform.mp4
```

Bekijk `sim-platform.mp4` **op je telefoon, niet op je monitor**. Zijn de schakels nog te tellen? Zo nee: uitkaderen tot ze dat wel zijn.

---

## Samenvattende getallenkaart

| Regel | Getal | Klasse |
|---|---|---|
| 1 Openingsvenster | 10 frames = 333 ms @30fps | afleiding op `STERK` mechanisme |
| 2 Focuselement minimaal | 191 px (2°) bij 33 cm / 166 px per cm | afleiding, `STERK` rekenkunde |
| 3 Veilige band | y = 350–1250 van 1920 | `MATIG` |
| 4 Snitten gezien | tweederde (25–33% gemist) | `MATIG` |
| 5 Audiotransienten per clip | max. 2 | afgeleid van `MATIG` |
| 6 Merkelement in beeld | vóór frame 45 (1,5 s) | `ZWAK` — werkafspraak |
| 7 Captions kaphoogte | 72–110 px; 4 woorden/regel; 2 regels | `MATIG` |
| 8 Inattentional blindness | 8–92%, nooit "46%" | `STERK` fenomeen, cijfer niet overdraagbaar |
| 9 Valentietest | 5 mensen, 1 vraag | voorstel, geen meting |
| 10 Platformsimulatie | 2 Mbit/s H.264 | `VERIFIED-LOCAL` als commando |

---

## Gerelateerd

- [[productfotografie]] — daar staat hoe je het licht en de opstelling bouwt; deze pagina bepaalt hoe groot en waar het resultaat in beeld moet staan.
- [[veyr-contentformule]] — de contentformule kiest shots en volgorde; de tien regels hier zijn de perceptuele randvoorwaarden waaraan elk shot uit die formule moet voldoen.
- [[kennisgrenzen]] — legt vast wat we wél en niet weten; de weerlegde claims (13 ms, saccade-snit, 46%) horen daar thuis zodat ze niet opnieuw binnensluipen.
- [[creatieve-regie]] — regie mag divergeren; regel 9 en regel 10 zijn de QC-poort waar die divergentie langs moet vóór publicatie.
