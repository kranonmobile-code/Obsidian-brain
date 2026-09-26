---
tags: [veyr, store, shopify]
project_id: serhat-second-brain
knowledge_id: veyr-store
type: project-note
status: active
updated: 2026-09-22
owner: Serhat
fact_carrier: false
lookup: true
review_after: 2026-09-05
---

# 🛒 VEYR — Store (veyrjewelry.com)

> [!danger] Actuele bediening
> Gebruik [[current-state]] voor gemeten plan/product/theme/storefrontfeiten (plan, actieve producten, orders, social proof, retourtermijn, levertijd, prijsband), [[veyr-brand]] voor de materiaalclaim-regel, [[hot]] voor actie en [[veyr-trust-remediation]] voor policy/themeherstel. Deze pagina bewaart ontwerp- en implementatiecontext en **beweert zelf geen actuele waarden**; wat hieronder nog als getal of claim staat, is een gedateerde observatie, een citaat van storefrontcopy of een waarschuwing — nooit de huidige stand.

## Historische Shopify-snapshot — laatst samengesteld 2026-08-09

> [!warning] Niet als actuele stand gebruiken
> Latere API- en storefrontmetingen staan in [[current-state]]. Details hieronder blijven staan als bewijs van de uitgevoerde rondes en eerdere aannames.
- Shop: **VEYR** · veyrjewelry.com · België · EUR · plan: ⚠️ op 09-08 was een downgrade naar het goedkopere planniveau beslist en als "uitgevoerd" gemeld, maar de admin-API meldde op 12-08 nog het dure niveau — een openstaande **uitvoeringsafwijking** (±€330/m verschil). Welk plan werkelijk actief is: [[current-state]].
- 🎉 **Eerste verkoop ooit** — #1001 (2026-08-07): Cubed Serpentine Chain 1.5 MM, Silver / 55 CM, klant Roemenië, **PAID + FULFILLED**. Review-mail rond dag 14 → eerste échte review ([[hot]]). Het actuele ordertotaal staat in [[current-state]].
- **Theme:** op 2026-08-08 werd een nieuw theme als MAIN gepubliceerd ("Kopie van Kopie van VEYR Intro Experience…"). De toenmalige aanname dat dit de gefixte kopie `201344647502` was, is door de latere API-meting achterhaald; welke theme-ID nu MAIN is en welke in-draft staan, staat uitsluitend in [[current-state]]. Openstaand: verifiëren dat alle P0/P1/P2-fixes live staan.
- **Activatieronde 09-08:** 5 solo-items geactiveerd ([[decisions]]); het aantal actieve producten/varianten staat in [[current-state]]. Resterende drafts toen: 2 sets (wachten op samples) + lege "Untitled 25Mar". **Retourtermijn beslist — site-copy overal gelijktrekken** ([[decisions]] 2026-08-09; waarde in [[current-state]]): FAQ gefixt; 5 theme-teksten stonden toen nog op Serhat. Collectie-fixes 09-08: 4 nieuwe bracelets → juiste categorie (smart collection), Bold Curb → Chains. ⚠️ Er bestaan 2 dubbele "Best sellers"-collecties (best-sellers + best-sellers-1) — opruimen/kiezen. Historische feiten hieronder (2026-08-03) als context:
- **Assortimentsstand 2026-08-03** (+1 lege draft "Untitled 25Mar"): Serpentine-lijn chains 1,2–1,5 mm + bracelets + Rubycrab bracelet 3 mm. ⚠️ De toenmalige prijspunten zijn een gedateerde momentopname en **niet** getoetst aan de canonieke prijsband: het chain-instappunt lag toen **onder €20** en dus buiten die band ([[current-state]]) — zelfde patroon als de draftprijzen in [[veyr-seo]]; herprijzen of expliciet laten goedkeuren vóór (her)activatie. Varianten "Silver" / "Pure 18K bonded Gold", gemapt op supplier-SKU's uit [[veyr-catalog]].
- ⚠️ **Het planniveau is de grootste vaste kost** — het dure niveau kost ±$399/maand tegenover ±$39 voor het instapniveau; pre-revenue op een budget van €1.000/maand is dat de zwaarste post. Afschalen tot de omzet het rechtvaardigt → bespaart ±€330/maand = je hele ad-budget. Beslissing → [[decisions]]; het feitelijk actieve plan → [[current-state]].

## Productfixes — uitgevoerd 2026-08-03 ✅
1. ~~Maatlabels~~ **Gefixt:** Polished Serpentine Bracelet verkoopt nu 15/18/20 CM (was 7.5"/8"/8.5" op 15/18/20cm-SKU's — elke maat ~4 cm te groot gelabeld).
2. ~~Titels~~ **Gefixt:** 6 titels genormaliseerd (Cubed/Structured/Polished Serpentine Chain & Bracelet, Fractured, Rubycrab) + Cubed Chain-beschrijving zei "Bracelet" → gefixt.
3. **Historische stand:** het nieuwe logo (`veyr-logo-emblem-2026.png`) was geüpload en op een ongepubliceerde themekopie ingesteld; publicatie was toen nog een Serhat-actie. Dit is geen actuele publicatieopdracht — [[current-state]] en de huidige publicatiepoort winnen.
Resultaat uit deze historische ronde: ~~Fractured zonder SKU's~~ **✅ 12-08 gemapt via catalogus-foto's: YS44923I0W0/B0W0 (18 CM)** ([[veyr-catalog]]) · plating-specs ("18K Gold") schriftelijk laten bevestigen door Fullfiz — het label "Pure 18K bonded Gold" is 12-08 overal vervangen door "18K Gold" ([[veyr-seo]]) · de lege draft “Untitled 25Mar” was op de verificatie van 13-08 weg; zie [[current-state-2026-08-13-pre-cleanup]] voor de oorspronkelijke blocker.

## Trust-status
- **Reviews-sectie met niet-onderbouwde rating en aantal** blijft staan — **beslissing Serhat 2026-08-03** ([[decisions]]): "fake it till we make it". De getoonde cijfers zijn een **geaccepteerd risico, geen geverifieerd feit**; de gemeten social proof staat in [[current-state]]. Risico's (EU-zwarte lijst, ad-accounts) zijn genoteerd; plan blijft: échte reviews verzamelen vanaf order 1 (review-app, mail dag 14) en de sectie zo snel mogelijk waar maken. Deze uitzondering geldt alleen voor wat er al stond — niet voor nieuwe of uitgebreide claims.
- **Materiaal- en duurzaamheidsclaims (o.a. 316L, waterproof, no green marks)** — dit blijven derdenfeiten zonder bewijs. **12-08:** de toenmalige claims zijn uit alle productbeschrijvingen verwijderd ([[veyr-seo]]). **Nieuwe copyregel 22-08:** Serhat staat de exacte lijst uit [[veyr-brand]] voortaan als zakelijke risicocopy toe zonder nieuw SKU-bewijs. Daardoor mag Claude die letterlijke strings in een geautoriseerde draft gebruiken, maar zij blijven `unverified`/`contradicted`; Fullfiz-bevestiging en sampletests zijn nog nodig voordat iets als bewezen, getest of gecertificeerd wordt beschreven.
- **Permanente korting + "Limited stock!"** (magnitude −40/−54% zoals gemeten op 13-08; actuele bedragen in [[current-state]]) — EU Omnibus eist echte referentieprijzen; advies blijft: één geloofwaardige launch-aanbieding. Aan Serhat.
- **Retourtermijn:** het beleid is **beslist** en de termijn staat in [[current-state]] — de 60-dagenkwestie is daarmee gesloten en is geen open beleidsvraag meer. De live scan van 13-08 vond nog beide termijnen naast elkaar op de storefront: dat is een **uitvoeringsfout**, geen onduidelijkheid over het beleid. Alle themeplaatsen en de policytekst moeten via [[veyr-trust-remediation]] op de beslist termijn worden gezet en daarna live geverifieerd.
- **Legal basis** → privacy policy, terms, herroepingsrecht, cookie/GDPR-consent **vóór** pixels; BTW/KBO; IOSS → [[open-questions]], in [[veyr-roadmap]] DoD.

## Fulfilment — Fullfiz ✅ (deels beantwoord 2026-08-03)
Site is **gekoppeld aan supplier Fullfiz**; communicatie via WhatsApp (outsourcing agent). Nog vastleggen: hoe orders precies doorstromen (automatisch via de koppeling?), retourproces, en payment-provider status → [[open-questions]].

## Nieuwe producten — 10 drafts COMPLEET met beelden (2026-08-06)
Volledige collectie-uitbreiding staat als **concept** in Shopify: 5 mm statement-chain, 3 zwaardere bracelets, open cuff, 3 ringen (waaronder Claddagh — handen+hart+kroon, rijmt op het embleem), 2 sets. Details + SKU-mapping: [[veyr-catalog]].
**Beelden ✅:** alle 20 kleurvariant-foto's gegenereerd in de burgundy-luxury stijl ([[veyr-visuals]]) met exact vormbehoud; supplier-foto's volledig verwijderd uit Shopify (producten én Files).
**Nog vóór activatie:** (a) Serhat's go (of sample-check via Fullfiz — geadviseerd voor de set- en ringmaten); (b) let op: set-beelden zijn indicatief tot het sample bevestigt hoe de twee kettingen er precies uitzien.

## Site-intro — historische intentie, later vervangen

De beslissing van 03-08 was een bewegende brandvideo via Higgsfield. De koppeling kwam later tot stand en de oude hero-chain-blocker is vervangen door werken met echte SKU’s. Actuele creatieve richting: [[veyr-concepten]] en [[veyr-content]].

## Ambassadorprogramma — draft 21-09 (`in-draft`)

Eigenaar van regels, architectuur en uitrolstand: [[veyr-ambassadors]]. Hier alleen de ontwerpkeuzes voor de winkelpagina: één leeskolom in het register van de Quality-pagina (eyebrow, H1 "Your people. Your code. Your cut.", intro, drie stappen, formulier, voorwaarden), donkere grond `#050505`, één koraalaccent, geen kaarten of badges, geen verdiencijfers of beloftes. Elke zichtbare string is een sectie-instelling; de voorwaarden zijn een richtext-default en een **voorstel** tot Serhat ze goedkeurt. De sectie praat rechtstreeks met de Supabase-functie in `signup_endpoint`; zonder JavaScript blijft de verzendknop uit. Bestanden: `sections/veyr-ambassador.liquid` en `templates/page.ambassador.json` op draft `204946178382` (checksums in [[current-state]]); bronkopieën in `assets/site/theme-secties/*-2026-09-21.*`; renderbewijs `assets/site/veyr-ambassadors-390-2026-09-21.png` en `-1280-`.

Sinds 22-09 staat op dezelfde draft ook `sections/veyr-ambassador-dashboard.liquid` met sjabloon `page.ambassador-dashboard.json`: het dashboard van de ambassador in hetzelfde register (donkere grond, één koraalaccent, tegels voor uitbetaalbaar/in wacht/uitbetaald/orders, twee tabellen), met drie toestanden (niet ingelogd → knop naar de Shopify-klantlogin met terugkeer naar de pagina; ingelogd zonder profiel → uitleg en link naar de inschrijfpagina; profiel → cijfers uit het klantmetafield `veyr.ambassador`). Alle 40 zichtbare strings zijn instellingen; de pagina praat nooit met de backend. Stand en checksums: [[current-state]].

> [!info] Fable is sinds 12-09 MAIN
> De Fable-secties hieronder die als `in-draft` beschreven staan, zijn sinds 2026-09-12 15:37Z live; meetstand en bewijs alleen in [[current-state]].

## Veeg-aanwijzing en haltes in de intro — Fable-draft 11-09 (`in-draft`)

Serhat, 11-09, met een schermopname en vier schermafbeeldingen: de `SWIPE UP`-tekst is niet duidelijk genoeg, er moet een motion design komen van een vinger die op een gsm omhoog veegt plus meer bewegingsindicatie, en de film pauzeert bij het zwarte gat terwijl hij daar juist wil dat de veeg gewoon doorloopt — net als bij het scherm met de kettingen die nog niet helemaal uitgerold zijn.

**Wat er mis was, en waarom.** De intro kent zeven ankerpunten (`T` in de sectie) maar maar vier tekstkaarten: beats op `data-k` 1, 2, 4 en 6. Scene **3** (het zwarte gat) en scene **5** (de half opgerolde kettingen) hebben geen eigen tekst. De navigatie liep echter per scene, dus daar landde de veeg op een beeld zonder boodschap en viel de film stil — precies de twee momenten die Serhat aanwees. De aanwijzing zelf verdween bovendien al na 22 % van de intro (`fadeOut` op `progress`) en kwam alleen terug na 1,5 s stilzitten; halverwege stond er dus niets meer dat om een veeg vroeg.

**Haltes komen nu uit de tekstkaarten.** `veyr-oi.js` leidt de lijst `STOPS` af uit de `data-k` van de beats die er werkelijk staan, plus begin en eind — dus `[0, 1, 2, 4, 6]`. Een scene zonder eigen tekst is geen halte meer; de veeg loopt er doorheen en de landing wordt door dezelfde exponentiële demping opgevangen, zodat de film na het loslaten zichtbaar doorloopt. Dat is zelfonderhoudend: wie later een beat op `data-k="3"` zet, krijgt die halte automatisch terug. Een sprong over een lege scene kost iets meer vinger (`base × (1 + 0,55 × (span − 1))`) zodat hij niet dubbel zo snel scrubt; de drempel om te committeren blijft 22 % van die afstand, dus een normale flick volstaat nog steeds.

**Gemeten op de gepatchte bestanden**, met de film lokaal naar VP9 omgezet en de veeg met echte touch-events nagebootst:

| veeg | halte | film |
|---|---|---|
| 1 | scene 1 · *You found us!* | 3,19 s |
| 2 | scene 2 · *It's time!* | 4,61 s |
| 3 | scene 4 · *Remember us!* + logo | 8,77 s |
| 4 | scene 6 · VEYR + Tap me | 12,31 s |

Vier vegen in plaats van zes; scene 3 en 5 worden in dezelfde beweging doorlopen. De vijfde veeg verandert niets meer, zoals bedoeld.

**De aanwijzing.** Het streepje met drie chevrons is vervangen door een hand die omhoog veegt: lijnwerk in `#F1EDE4` met een donkere vulling eronder zodat hij ook boven de kettingscene leesbaar blijft, met een contactrimpel op het vertrekpunt en de chevrons erboven op dezelfde as. De vingertop ligt op `(0,0)` van het tekenvlak, zodat rimpel en beweging op hetzelfde punt aangrijpen. Daarnaast loopt er een zachte lichtveeg langs de onderrand (`.veyr-oi__edge`) die aanwijst waar het gebaar begint. De hele aanwijzing blijft nu staan tot de eindkaart in beeld komt en dimt naar 34 % terwijl de vinger beweegt. `Swipe up!` ging van `clamp(18px,5vw,22px)` naar `clamp(19px,5.2vw,23px)`.

**Wat is gecontroleerd.** Op 390 × 844, 360 × 780, 430 × 932 en 320 × 690: geen horizontale overflow, geen console-fouten, en de aanwijzing raakt nergens meer de tekstkaart — vrije ruimte 0, 32, 18 en 7 px. Korte schermen (`max-height: 800px`) krijgen een compacte variant, anders zou de hand op 320 × 690 46 px over de tekst vallen. Contrast op de scrim: `Swipe up!` **19,8:1**, de sublijn **11,9:1**. Bij `prefers-reduced-motion` staan alle vier de animaties uit en staat de hand statisch omhoog; de rimpel is dan verborgen. De hand valt binnen zijn eigen tekenvlak (inkt y 707–756 in een box 660–758), dus niets wordt afgesneden.

**Niet aangeraakt:** de film, de scènetijden `T`, het logo en zijn plaat, de copy van de vier kaarten, de posities van de kaarten, de skip-knop en de Tap me-knop. Het moment *Remember us!* met het logo ziet er precies zo uit als voorheen; alleen de aanwijzing eronder is nieuw.

### 12-09: de landing was niet te volgen

Serhat na de eerste ronde: *"Die scenes gaan echt te snel, niet waarneembaar, mag beeeetje trager, smoother."*

**Oorzaak.** `pos` naderde `posTarget` met een exponentiële demping (`k = 6,5`), en zo'n demping doet er **even lang over ongeacht hoe ver de sprong reikt** — ruim 0,46 s voor 95 % van de afstand. Een sprong over twee scenes legde dus in dezelfde tijd dubbel zoveel film af. Gemeten op de oude waarden: `0→1` speelde op 6,9×, `1→2` op 3,1×, **`2→4` (de sprong door het zwarte gat) op 9,0×** en `4→6` op 7,7×. Bij 9× is er inderdaad niets meer van te zien.

**Oplossing.** Een snelheidsplafond uitgedrukt in **filmseconden per seconde** in plaats van in scene-eenheden. De lengte van de scene onder `pos` bepaalt hoeveel scene-eenheden er per seconde bij mogen (`SCENE_SPEED / (T[k+1] − T[k])`), zodat elke landing even goed te volgen is, hoe ver ze ook reikt. Het plafond geldt alleen ná het loslaten; onder de vinger blijft de film 1-op-1 volgen. Daarnaast is de demping van `6,5` naar `3,6` gezet, zodat het laatste stukje zacht uitloopt in plaats van hard te stoppen.

**Gemeten na de wijziging**, inclusief de veeg zelf van 0,24 s:

| veeg | landt op | duur | film | gemiddelde snelheid |
|---|---|---|---|---|
| 1 | scene 1 · *You found us!* | 2,03 s | 3,19 s | 1,6× |
| 2 | scene 2 · *It's time!* | 1,63 s | 1,42 s | 0,9× |
| 3 | scene 4 · *Remember us!* + logo | 2,35 s | 4,14 s | 1,8× |
| 4 | scene 6 · VEYR + Tap me | 2,28 s | 3,54 s | 1,6× |

De sprong door het zwarte gat ging van **9,0× naar 1,8×**, en het bereik tussen de snelste en de traagste landing kromp van 3,1–9,0× naar 0,9–1,8×. Alle vier de vegen landen nog steeds op de juiste halte.

**Nieuwe instelling.** `Landingssnelheid` in de sectie (`scene_speed`, 1,2–5,0, stap 0,1, standaard **2,4**) regelt dat plafond, zodat Serhat het gevoel zelf kan bijstellen zonder codewijziging. Lager is trager.

Meetmethode: niet op `video.currentTime`, want de browser werkt die bij een scrub met vertraging bij en dat leverde een landing van 0,85 s op die er in werkelijkheid 2,28 s duurde. De interne stand is afgelezen aan de voortgangsbalk, die elk beeld ververst.

`assets/veyr-oi.css` is bij deze ronde niet gewijzigd. Nieuwe checksums: `assets/veyr-oi.js` 12 939 bytes `89bc9c5adc391e37c6853e223bc7b07a` · `sections/veyr-scroll-intro.liquid` 8 595 bytes `3f5c85f02bbc2d36400c9901082640aa`.

### 12-09b: intro niet meer over te slaan

Serhat: *"Doe die skip knop weg in de intro! Moet onskipbaar zijn."*

**Er waren drie uitgangen, niet één.** De `skip`-knop rechtsboven, de **Escape**-toets, en de knop op de eindkaart. Bovendien stond die eindkaartknop vanaf het begin in de DOM met `pointer-events: auto`, dus hij was **met de tabtoets te bereiken en aan te klikken terwijl hij onzichtbaar was** — de intro was dus ook op scene 0 al weg te klikken. Alleen de skip-knop verwijderen had het gevraagde niet opgeleverd.

**Wat er weg is:** de `skip`-knop (markup, CSS-regel en alle JS-verwijzingen) en de Escape-uitgang. **Wat erbij is:** de eindkaartknop staat op `tabIndex = -1` tot die kaart werkelijk in beeld is (`x > N − 0,55`), en de klikafhandeling controleert diezelfde voorwaarde. De enige manier eruit is nu de intro uitspelen en dan op de knop drukken.

**Gemeten op de gepatchte bestanden:** skip-knop niet in de DOM · knop `tabIndex −1` bij start · Escape laat de intro staan · een klik op de onzichtbare knop doet niets (`pos` blijft 0) · de knop is met 25 tabs niet te bereiken · na vier vegen staat `pos` op 6 en springt de knop naar `tabIndex 0` · dan sluit hij wel · nul console-fouten.

> [!warning] Wat dit betekent voor de bezoeker
> De intro is nu een schermvullende laag met precies één uitgang. Wie het veeggebaar niet begrijpt, komt niet op de winkel — dat is het doel, en het is Serhats keuze, maar het is ook de reden waarom de nieuwe handanimatie moet blijven staan. Drie dingen zijn gecontroleerd en houden het veilig: met de pijltjes, spatiebalk en PageDown kom je ook bij de eindkaart, dus er blijft een toetsenbordroute (geen volledige toetsenbordval); als de video niet laadt werken de vegen en de knop gewoon door; en als de JavaScript helemaal faalt houdt `.veyr-oi` zijn `hidden`-attribuut, zodat de winkel normaal opent. De regel *maximaal één keer per sessie* is ongewijzigd.

Nieuwe checksums: `assets/veyr-oi.js` 13 315 bytes `7df7f618241d68711ba795a2eaeb221e` · `assets/veyr-oi.css` 11 996 bytes `26ea4df5a267c547085e046407722edb` · `sections/veyr-scroll-intro.liquid` 8 609 bytes `4193495dfb71dc0684ece777bd8c4ed4`.

**Shopify-readback op theme `203734876494`:** `assets/veyr-oi.css` 12 323 bytes `86d5f8db5f07e80cc0d12d59484bbc9e` · `assets/veyr-oi.js` 12 037 bytes `d0c9d40d9a0231d9a475ff51c9a3caa1` · `sections/veyr-scroll-intro.liquid` 8 221 bytes `22dd0120874db65f29a2deef09e5aad1`. Alle drie byte-exact bewaard in `assets/site/theme-secties/`. Het thema bleef `UNPUBLISHED`. Status: `in-draft` — niet gepubliceerd en niet live-geverifieerd.

> [!warning] Claim die in de sectiecode blijft staan
> De schema-default van `fact_text` is nog steeds **`Lifelong warranty on every piece`**. Hij rendert nu niet, omdat de instelling in `index.json` leeg is en de sectie `{%- if ... != blank -%}` gebruikt — maar zodra iemand dat veld reset verschijnt de claim weer op de eindkaart. Dezelfde regel stond als blocker in de launchaudit van 24-08. Een garantietermijn is een eigenaarsverklaring, dus dit is Serhats keuze: laten staan, aanpassen of de default leegmaken.

## Zwarte plaat achter het intrologo — Fable-draft 10-09 (`in-draft`)

Serhat, 10-09, met een schermafbeelding van de kettingscene: *"Zou je die logo ook png transparant kunnen maken? Want nu heeft die zo zachte gradient zwarte achtergrond dat zichtbaar is."*

**Het PNG was niet de oorzaak.** `veyr-logo-emblem-transparent.png` (Shopify Files, 793 × 772) is gemeten: **84,8 % van de pixels heeft alpha 0**, alle vier de hoeken staan op `rgba(0,0,0,0)` en de halftransparante pixels zijn bijna wit (gem. RGB 255/250/250) — dat is de antialiasrand van de zilveren lijnen, geen zwarte mat. Er staat ook maar **één** embleembestand in Files, dus er was geen tweede, dichte versie in omloop.

**Wat er wel gebeurde.** De laatste scène van `veyr-intro-scrub.mp4` (810 × 1440, 12,42 s) toont de kettingen — en in die scène staat **een AI-getekend embleem in de film zelf**, kleiner dan het echte logo en ~12 px naar rechts en ~15 px omlaag verschoven. `.veyr-oi__logomask` is de zwarte verloopplaat die dat filmembleem afdekt zodat het scherpe PNG er schoon overheen kan. Zonder die plaat staan er twee emblemen door elkaar; dat is gerenderd en bevestigd.

**De echte fout zat in de maatvoering van dat verloop.** De ellips stond op de CSS-standaard `farthest-corner`, waardoor hij pas in de *hoeken* van zijn element nul bereikt. Op het midden van elke rand zit hij dan nog op ~70,7 % van de baan, en daar was hij **≈55 % zwart** — en het element sneed hem daar hard af. Dat is precies de rechthoek die Serhat zag. Gemeten op een reproductie van de echte scène: alphasprong over de linker- en rechterrand **0,463 en 0,492**, over de onderrand 0,257.

**Oplossing.** `closest-side` in plaats van de standaard, zodat het verloop precies op de randen nul raakt, plus een element dat hoog genoeg is om het filmembleem te blijven dekken: `dw*0.52 × dh*0.17` → **`dw*0.50 × dh*0.26`**. Het filmembleem zit daarmee op ~65 % van de ellips, dus blijft 35 % over voor de uitloop. Daarnaast kreeg `.veyr-oi__logomark` drie zwarte `drop-shadow`-lagen die de vorm van het logo zelf volgen, zodat de witte lijnen los blijven van een felle ketting die er vlak achter langs loopt nu de plaat zachter is.

**Gemeten resultaat op de door Shopify uitgeleverde bestanden**, op vijf breedtes:

| viewport | links | rechts | boven | onder |
|---|---|---|---|---|
| 390 px | 0,0014 | 0,0019 | 0,0000 | 0,0042 |
| 430 px | 0,0105 | 0,0000 | 0,0015 | 0,0122 |
| 768 px | 0,0040 | 0,0033 | 0,0000 | 0,0141 |
| 1280 px | 0,0006 | 0,0034 | 0,0007 | 0,0085 |
| 1600 px | 0,0030 | 0,0003 | 0,0005 | 0,0019 |

Was: 0,463 / 0,492 / 0,048 / 0,257 op 390 px. De rand is daarmee ~100× kleiner dan de zichtbaarheidsdrempel.

**Het filmembleem blijft ook beter verborgen dan voorheen.** In de zone waar dat embleem zit maar het scherpe logo niet dekt, zakt het aandeel pixels helderder dan 60 van **3,70 %** (oude plaat) naar **1,21 %**; zonder plaat is dat 18,42 %.

**Werkwijze.** De kettingscene is met ffmpeg uit de film gehaald en de compositie is met de échte CSS-bestanden nagebouwd, omdat Chromium in deze container geen H.264 decodeert. De draftpreview vereist bovendien een cookiejar: een kale `?preview_theme_id=` zonder sessie levert gewoon MAIN (`t/29`) in plaats van Fable (`t/31`).

**Shopify-readback op theme `203734876494`:** `assets/veyr-oi.css` 10 300 bytes `e27016e6f71dd2d4f778d988a5a05ea6` · `assets/veyr-oi.js` 10 929 bytes `36a868d76878d1cbffbcd72547967294`. Beide byte-exact bewaard in `assets/site/theme-secties/`. Copy, scènes, timing, film, wordmerk en het embleembestand zijn niet aangeraakt. Het thema bleef `UNPUBLISHED`. Status: `in-draft` — niet gepubliceerd en niet live-geverifieerd.

> [!warning] Openstaand aan de bron
> De echte zwakke schakel blijft dat de **film zelf** een embleem bevat dat niet het VEYR-logo is. Zolang dat zo is, moet er een plaat overheen. Een nieuwe kettingscene zonder embleem maakt de plaat overbodig — dat is een creatieve en budgettaire keuze van Serhat.

## Productpagina's verticaal compacter — Fable-draft 10-09 (`in-draft`)

Serhat, 10-09: *"Kwil dat je de product pages wat compacter maakt, zo verticaal dichter op elkaar"*, met vier gemarkeerde schermafbeeldingen van plekken waar de lege ruimte hem opviel.

**Meetmethode, niet inspectie.** De echte draft-PDP (`/products/curb-chain-1-8-mm?preview_theme_id=203734876494`) is met assets naar schijf gespiegeld en offline gerenderd op 390 px en 1280 px. Een script voegt alle *beschilderde* elementrechthoeken samen tot één reeks banden en rapporteert de gaten daartussen; alleen die gaten zijn aangepakt. Zo werd ook duidelijk dat markering 4 (het koopblok: titel → subregel → verzend/retour → prijs) **geen enkel gat ≥ 12 px** bevat — daar is niets weg te halen, alleen aan te trekken. Dat is als aantrekken uitgevoerd (`--lead` 10 → 4 px marge, `info`-gap 13 → 11 px), niet als gatdichting.

**Waar de regels wonen en waarom.** Alle PDP-spacing zit in één inline `<style>` binnen `sections/veyr-product-main.liquid`; dat bestand is 60 231 bytes en zit daarmee tegen Shopify's sectielimiet aan. Een overschrijvend stylesheet `assets/veyr-pdp-compact.css` (3 049 bytes) houdt de wijziging klein, omkeerbaar en leesbaar. Omdat de sectie-CSS inline in de `<body>` staat, wint zij van een `<head>`-stylesheet bij gelijke specificiteit — daarom is **elke** selector voorafgegaan door `.shopify-section`. Het bestand wordt uitsluitend op `template.name == 'product'` ingeladen via `snippets/stylesheets.liquid`; andere sjablonen krijgen niets extra's.

**Wat is aangepast** (oude → nieuwe waarde):

| Selector | Was | Nu |
|---|---|---|
| `.veyr-story` | `20px 0 40px` | `16px 0 28px` |
| `.veyr-eyebrow` | `0 0 14px` | `0 0 10px` |
| `.veyr-story__heading` | `0 0 20px` | `0 0 14px` |
| `.veyr-story__body:not(:last-child)` | `0 0 14px` | `0 0 10px` |
| `.veyr-benefits` | `0 0 36px` | `0 0 22px` |
| `.veyr-look` | `24px 0 56px` | `16px 0 34px` |
| `.veyr-look__heading` | `0 0 28px` | `0 0 18px` |
| `.veyr-acc` | `0 0 80px` | `0 0 40px` |
| `.veyr-acc__summary` | `18px 0` | `15px 0` |
| `.veyr-acc__body` | `0 0 22px` | `0 0 16px` |
| `.veyr-pdp__lead` | `10px 0 0` | `4px 0 0` |
| mobiel `.veyr-story` / `__inner` / `benefits__card` / `pdp__info` | `36px 0` · `28px` · `18px 16px` · gap `13px` | `26px 0` · `22px` · `16px 14px` · gap `11px` |

Daarnaast in `templates/product.json`, blok `product_list_zR9Cym`: `padding-block-start` 60 → 32 en `padding-block-end` 72 → 40. Dat is een sectie-instelling met een inline custom property en dus niet vanuit een stylesheet te overschrijven zonder `!important`.

**Gemeten resultaat op de verzonden draft** (dus na upsert, niet in simulatie):

| | Voor | Na |
|---|---|---|
| Paginahoogte 390 px | 4 924 px | **4 640 px** |
| Lege ruimte ≥ 12 px, 390 px | 534 px | **346 px** |
| Paginahoogte 1280 px | 4 048 px | **3 844 px** |
| Lege ruimte ≥ 12 px, 1280 px | 364 px | **238 px** |

Per gemarkeerde plek (390 px): 122 → 63 · 76 → 54 · 48 → 26 · 36 → 22 · 36 → 22 · 72 → 50. Het story-beeld begint 48 px eerder, de voordeelkaarten 98 px eerder en *Shop The Full Collection* 261 px eerder.

**Wat is gecontroleerd.** Dezelfde tapdoelmeting vóór en na geeft een identieke lijst van 9 knoppen/links onder 44 px hoog (`Add to cart` in de stickybalk, de twee kleuropties, `Refund policy`, `Shipping policy`, vier `Choose`-knoppen in het productraster). Die stonden er al vóór deze ronde en zijn er dus **niet** door veroorzaakt; het blijft een openstaand toegankelijkheidspunt. Accordeon-`summary`-elementen bleven ≥ 44 px ondanks de kleinere padding. Copy, claims, prijzen, beelden en sectievolgorde zijn niet aangeraakt.

**Shopify-readback op theme `203734876494`:** `assets/veyr-pdp-compact.css` 3 049 bytes `10c61023e0980dabb775e8dd875b4d79` · `snippets/stylesheets.liquid` 290 bytes `66c010c3a7a6550018fa817c327a42a0` · `templates/product.json` 11 930 bytes `80b6f945533a01616314a657c81290d9`. Shopify minificeert het CSS-asset bij uitlevering; alle 15 regels zijn in de uitgeleverde versie aanwezig. Het thema bleef `UNPUBLISHED`. Status: `in-draft` — niet gepubliceerd en niet live-geverifieerd.

## Loader en oude intro verwijderd uit `layout/theme.liquid` — Fable-draft 09-09 (`in-draft`)

Serhat, 09-09: haal het loading-scherm weg en haal de oude intro die soms na de nieuwe intro opent er helemaal uit; behoud de nieuwe geanimeerde intro.

**Wat er stond.** `layout/theme.liquid` laadde drie dingen die op elke pagina meekwamen:

| | Wat | Waar |
|---|---|---|
| Loading-scherm | `veyr-page-transition.css` + `.js`, `veyr-thinking-orb.js` en de Voltage Bloom-overlay bovenaan de `<body>` | head + body van de layout |
| Oude intro | `veyr-store-intro.css` + `.js` en `{% raw %}{% render 'veyr-store-intro' %}{% endraw %}` — drie scenes: *Welcome to VEYR* / *Form. Weight. Finish.* / *Make it yours.* | head + body, alleen op `index` |
| Nieuwe intro | sectie **VEYR Scroll Intro** met eigen `veyr-oi.css` / `veyr-oi.js` | via `templates/index.json`, **niet** via de layout |

**De oorzaak van het dubbele intro.** De oude intro hing aan een inline script met `localStorage`-sleutel `veyr:intro:seen:v2`. Een toestel dat er nog nooit was geweest had die vlag niet, dus `shouldShow` werd waar en de oude intro speelde — bovenop de nieuwe. Dat verklaart precies waarom het "soms bij nieuwe apparaten" gebeurde: op een toestel dat de site al kende stond de vlag er en bleef hij weg.

**Extra vondst bij het loading-scherm.** `veyr-page-transition.js` tekende niet alleen de loader. Het ving **elke interne link af** (`preventDefault`) en stelde de navigatie kunstmatig **240 ms** uit vóór `location.assign`, en het annuleerde de theme-eigen view transitions op `pageswap`/`pagereveal`. De bijbehorende CSS eindigde bovendien op `@view-transition { navigation: none }`. Verwijderen haalt dus niet alleen de loader weg maar maakt ook elke interne klik sneller en geeft de theme-eigen overgangen terug.

**Wat is gedaan.** Beide blokken zijn uit `layout/theme.liquid` gehaald (head én body), met een gedateerde `{% raw %}{% comment %}{% endraw %}` op die plek die uitlegt wat weg is en waarom, zodat niemand het terugzet. Er is verder **niets** aangeraakt: alle andere renders (`meta-tags`, `veyr-json-ld`, `stylesheets`, `fonts`, `scripts`, `theme-styles-variables`, `color-schemes`, `skip-to-content-link`, header- en footer-groups, `search-modal`, `quick-add-modal`) staan er nog, en de tagbalans is gecontroleerd (4×`if`/`endif`, 2×`comment`/`endcomment`).

**Wit-scherm-risico vooraf uitgesloten.** De regels van `veyr-page-transition.css` hingen allemaal aan `html.veyr-page-transition-js`, een klasse die alleen dat script zette; de basisregel is `display: none`. Er is dus geen regel die `body` verborg. De enige stylesheet die altijd blijft laden, `veyr-polish.css`, is opgehaald van de CDN en bevat **nul** verwijzingen naar `veyr-page-ready`, `veyr-page-leaving`, `veyr-page-transition`, `veyr-intro-boot` of `veyr-store-intro`, en geen enkele `opacity: 0` op `html`/`body`.

**Geverifieerd op de echte draft**, niet alleen in code: de draft is opvraagbaar via `?preview_theme_id=203734876494` (Fable = assetpad `cdn/shop/t/31`). Voor en na vergeleken op de gerenderde HTML — negen sporen van loader en oude intro allemaal verdwenen (overlay, beide stylesheets, beide scripts, de localStorage-vlag, de orb, het Voltage Bloom-beeld, de oude introbeelden), terwijl de nieuwe intro volledig intact is (video, logomark, Enter-knop, skip, veeg-cue, progressbar en alle drie de regels *You found us! / It's time! / Remember us!*), net als de header, `MainContent`, de footer, de trust-bar van vandaag en de materiaalsectie van 08-09.

Layout byte-exact weggeschreven (6.245 bytes, `md5 b5aa5ba264145af79281f241602f6933`); de versie van vóór de ingreep is bewaard als `assets/site/theme-secties/theme-layout-2026-09-09-VOOR-verwijdering.liquid` zodat het verwijderde blok terugvindbaar blijft. **Niets gepubliceerd** → [[current-state]].

## Trust-bar (kettingen + USP-drum) — dichter en sneller op Fable-draft 09-09 (`in-draft`)

Serhat, 09-09: de bar met de kettingen, de inhoud en het 3D-effect zijn goed, maar het moet **veel dichter op elkaar en voller** — nu is het te traag en te leeg. De drum, de zeven items en de copy blijven dus ongewijzigd; alleen dichtheid en tempo zijn aangepakt.

**Diagnose — de leegte was een opacity-keuze, niet de geometrie.** De strip is een CSS-cilinder: zeven items op één baan, elk met een negatieve `animation-delay` van `-i · T / 7`. Gemeten op de echte code:

| | desktop 1280 | mobiel 390 |
|---|---|---|
| Buur-item op ±51,4° | x = ±445 px, opacity **0,43** | x = ±225 px, opacity **0,06** |
| Gat tussen middenitem en buur | ~140 px per kant | buur feitelijk onzichtbaar |
| Nieuw item vooraan | elke 34/7 = **4,9 s** | idem |

Op mobiel zette een aparte keyframe (`veyrStripOrbitNarrow`) de buren bewust op 0,06 — "een 390 px viewport kan geen drie items dragen, dus leest er één tegelijk". Dat is precies wat de bar leeg maakte. De maskering deed er nog een schep bovenop: de rand-fade liep op mobiel tot 22 %, zodat een buur al opgelost was vóór hij leesbaar werd.

**Wat is veranderd.**
- **Eén baancurve voor alle breedtes.** 14,3 % van de cyclus is exact 51,4° — de plek waar een buur werkelijk staat — dus daar is de opacity vastgezet op **0,55**. De aparte smalle curve is opgeruimd.
- **Diepte in plaats van botsing.** Wijkende items krijgen `blur(1.2px)` plus een lichte helderheidsval. Daardoor leest de overlap met het middenitem als scherptediepte en niet als rommel; zonder die blur werd het bij het icoon modderig.
- **Drum strakker getrokken** zonder de grootteverhouding te verliezen: desktop `r` 420→300 en `perspective` 1000→780 (buur van ±445 naar ±308 px, front/buur-schaalverhouding 1,27→1,24); mobiel `r` 240→190 en `perspective` 900→720. Rand-fade van 9 %→6 % (desktop) en 22 %→12 % (mobiel).
- **Desktop-items iets groter** zodat drie items meer bandbreedte vullen: `strong` 12→13,5 px, `small` 10,5→11,5 px, icoon 28→31 px, gap 10→12 px.
- **Tempo:** `ticker_speed` 34→**16 s** per omwenteling, dus een nieuw item elke **2,3 s** in plaats van 4,9 s; `chain_speed` 30→**14 s**. Omdat die waarden in `templates/index.json` waren opgeslagen, moest dat bestand mee — en omdat de schuifregelaar in de hero op minimaal 20 s stond, is dat bereik verruimd naar 8 s (ticker) en 6 s (chain), met uitleg wat de waarde betekent.

**Gemeten resultaat** (Chromium, theme-eigen fonts, animaties bevroren per frame): op elke fase van de cyclus staan er **2 à 3 items** met opacity ≥ 0,29 in beeld — nooit meer leeg. Zeven frames per breedte gecontroleerd op 390/768/1280: geen enkel front-item wordt afgesneden, breedste front-item 273 px op mobiel (past met 58 px marge) en 441 px op desktop, ergste overlap 43–52 px en die leest als diepte. Nul console-errors, geen horizontale overflow, reduced-motion levert nog steeds een platte, onvervaagde, scrollbare rij met tabstop, en zonder JavaScript staan alle zeven items met hun copy in de DOM.

**Copy en claims ongemoeid.** Geen enkel item is toegevoegd, herschreven of geparafraseerd; `STAINLESS STEEL` en `MADE FOR DAILY WEAR` blijven de exacte, gescheiden owner-strings met `evidence_status: unverified` → [[veyr-brand]] · [[veyr-materiaalbewijs]].

Drie bestanden byte-exact weggeschreven op draft `203734876494` en identiek bewaard in `assets/site/theme-secties/`: `snippets/veyr-trust-strip.liquid` (`75d97e591d814234040689a3036c4c88`), `sections/veyr-hero.liquid` (`741c572cb17c935e59fdea48064043cd`) en `templates/index.json` (`720a5f13639fa5e369f717fdf8504207`) → [[current-state]]. **Niets gepubliceerd; geen preview- of live-verificatie** — beoordeeld op een lokale reconstructie, niet op de Shopify-preview.

## Materiaalsectie "Does it go green?" — herontwerp v2 op Fable-draft 08-09 (`in-draft`)

Serhat, 08-09: de sectie op de nieuwste Shopify-draft "Fable" is lelijk en onaantrekkelijk, past niet bij de stijl en haalt het imago omlaag; de afbeelding is overdreven en zomaar neergezet — "AI slop". Opdracht: herstructureren en iets moois maken.

**Diagnose van v1.** Vier oorzaken, geen smaakkwestie:
1. De foto zat als 4:5-kaart met afgeronde hoeken, randschaduw en een rode gloed (`box-shadow … rgba(140,40,32,.35)`) náást een vijfkolomstekstkolom. Een kaart naast tekst leest als een geparkeerd plaatje, niet als compositie.
2. De bron is een render met een bordeauxrode rookachtergrond, een neplensflare en een generiek zwart blok — precies de kenmerken die als AI-beeld herkend worden, en op volle grootte onontkoombaar.
3. Rood kwam vijf keer terug (eyebrow, ruitje, scheidingsteken, CTA-gradient, beeldgloed). Eén accent leest duur, vijf leest goedkoop.
4. Na de kop stonden zeven tekstblokken in bijna hetzelfde grijs: geen hiërarchie, dus een muur.

**v2 — één kolom, één gebeurtenis, één accent.**
- Eén gecentreerde kolom op elke breedte; de desktop 7/5-splitsing en de mobiele herordening zijn weg, dus de leesvolgorde is overal gelijk.
- De foto is geen kaart meer maar een **full-bleed horizontale band** zonder radius, schaduw of gloed, hard gecropt tot een strook en aan alle vier de randen in `#050505` opgelost. Flare, rook en blok vallen buiten beeld. `saturate(0.1)` haalt het laatste bordeaux eruit; desktop toont de band op 1×, smallere schermen zoomen naar 1.25× en 1.6× en croppen iets hoger, want een vierkante bron in een brede lage bak levert anders een lege rechterhelft.
- Zonder foto valt de band terug op een pure-CSS geborstelde staalband, dus de sectie kan nooit stuk en het beeld is met één vinkje uit te zetten.
- Rood komt **exact één keer** voor (het ember-ruitje waar de sluitlijn dichtklikt). De CTA is een haarlijn-ghostpill in plaats van een rode gradient.
- De twee toegestane strings staan bewust ingetogen als inscriptie, niet als badge-strip en niet vergroot: volume hoort in het beeld, nooit in een bewering ([[veyr-merkkern]]).

**Claimwijziging — "EN 1.4404" uit de zichtbare copy.** De feitregel luidde *"316L is a chromium–nickel–molybdenum stainless steel, EN 1.4404."* De aanduiding zelf klopt als klassekennis, maar productniveau-`316L` is hier `owner_authorized` met `evidence_status: unverified` ([[veyr-materiaalbewijs]]); een normnummer direct erachter laat een ongetest product als normgecertificeerd lezen, en dat is precies de bewijsversterking die [[veyr-brand]] verbiedt. De regel is vervangen door dezelfde klassekennis in gewone taal, zonder normnummer. Het veld blijft bewerkbaar, dus de aanduiding kan terug zodra er een legeringscertificaat is — dan is het bewijs in plaats van decoratie. Geen enkele andere claim is toegevoegd, verbreed of geparafraseerd.

**Uitvoering en QA.** Gebouwd en visueel getoetst op 390/768/1280/1600 in Chromium met de theme-eigen Instrument Serif/Sans, vóór het wegschrijven. Twee echte bugs onderweg gevonden en gefixt: de rechterhelft van de sluitlijn werd door `rotate(180deg)` om zijn eigen rechterrand buiten de container geduwd, en de proof-regel `316L ◆ NO GREEN MARKS` bleef op `opacity: 0` staan doordat een tweeledige `animation`-shorthand met `steps(1, end)` in Chromium op nul vulde — beide waren onzichtbaar in de code en alleen in de render te zien. Gemeten resultaat: geen console-errors, geen horizontale scroll, alle tekstkleuren ≥4,5:1 en de ghostrand ≥3:1 op `#050505`, tapdoelen 48 px en 44 px, `prefers-reduced-motion` toont alles zonder de crop te verliezen, en zonder JavaScript blijft elk woord leesbaar. Ook gevonden en gefixt: een apostroffout in de schema-default die de preview niet ving omdat `index.json` geen settings voor deze sectie bevat en de schema-default dus rendert.

Bron byte-exact bewaard als `assets/site/theme-secties/veyr-material-v2-2026-09-08.liquid` (`md5 36299ba98ef9f7be6ed1db19f98909db`), identiek aan wat op draft `203734876494` staat → [[current-state]]. **Niets gepubliceerd; geen enkele preview- of live-verificatie uitgevoerd** — de beoordeling gebeurde op een lokale reconstructie van de sectie, niet op de Shopify-preview zelf.

## Productovergang + TAP ME-beam — nieuwste draft 22-08 (`in-draft`)

De op 22-08 opnieuw gemeten doelversie is **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`). Zij bleef `UNPUBLISHED`, zonder verwerkingfout; **het MAIN/live theme is niet gewijzigd**.

- **Loader:** het responsive `<picture>` met de mobiele en brede *Voltage Bloom*-WebP en Jakub Antalik’s MIT-gelicentieerde *Thinking Orbs* `working`/orbit-renderer blijven visueel intact. De lifecycle is op 22-08 gehard: de orb stopt niet langer bij `veyr-page-ready`, maar pas nadat de overlay werkelijk `opacity: 0` is; Shopify’s native cross-document View Transition staat uit zodat het Canvas niet als een stilstaande snapshot boven de nieuwe pagina kan blijven hangen. Niet-interactieve productkaartbody en echte productanchor gebruiken nu hetzelfde vertrekpad van 240 ms; tijdens vertrek vangt de overlay dubbele onderliggende clicks af.
- **Renderbudget:** de orbitbasis en vaste ghostpunten worden vooraf berekend, dot-objecten worden hergebruikt en projecties maken geen arrays meer aan. Mobiel blijft de herkenbare bol uit 12 orbits bestaan, met 28 ghosts + 2 particles per orbit (360 dots), maximaal 30 fps en Canvas-DPR maximaal 1,5; desktop gebruikt 40 + 3 dots per orbit en maximaal 45 fps. Resize-events worden per rAF samengevoegd, verborgen loaders worden niet zwaar hertekend en draw-error, Canvas-contextverlies, tabzichtbaarheid en BFCache hebben expliciet herstel.
- **TAP ME:** na Serhats visuele correctie is de eerdere witte/outside-lezing verwijderd. Uitsluitend de bestaande `.veyr-oi__cta` gebruikt nu een donkere, niet-witte ondergrond met *Border Beam* **Pulse Inner / Sunset / 100%**. Beide kleurlagen hebben `inset: 0`, de knop clipt ze met `overflow: hidden`, en alleen inset-schaduwen blijven over: de puls kan dus niet meer buiten de capsule bloeien. Het label is `Tap me` (visueel `TAP ME` door de bestaande uppercase-regel) met fontgewicht 700; target, afmetingen en intrologica zijn ongewijzigd.
- **Gewijzigde themefiles:** de oorspronkelijke integratie omvatte `layout/theme.liquid`, `assets/veyr-page-transition.css`, `assets/veyr-thinking-orb.js`, `assets/veyr-oi.css`, `templates/index.json` en `assets/veyr-jakub-antalik-mit-notice.txt`. De freeze-hardening van 22-08 raakte uitsluitend `assets/veyr-page-transition.css` (`edf0cdff883fe25b09deccaf0674bda4`), `assets/veyr-page-transition.js` (`afccfb413b063a72720047eb78c4eac2`) en `assets/veyr-thinking-orb.js` (`5af2678652aa24b37ab8ab6e089a1d3a`). De MIT-kennisgeving en vastgepinde bron bleven ongewijzigd.
- **Draft-QA:** echte productkaartbody- en anchorclicks, product→product en twee back/forward-cycli gaven telkens exact één transitionnode en één gebonden Canvas. Na uitfade stond de loader op `opacity: 0`, `visibility: hidden`, `pointer-events: none`; console warnings/errors: nul. Twee volledige loaderframes, 70 ms uit elkaar en beide gemeten op `opacity: 1`, zijn op de zwarte kern gecropt en tonen zichtbaar verschillende stipposities. De CTA-correctie bleef onveranderd. De fysieke iPhone-Safari-gevoelstest blijft een aparte publicatiepoort; mobiel is code- en budgetgeverifieerd, niet als echte Safari-run geclaimd.

Bron en licentie: [[jakubantalik-libraries-2026-08-22]]. Dit is `in-draft`, geen publicatie- of live-verificatiestatus.

## Mobiele hero-lower-third + desktop Market Takeover — nieuwste draft 22-08 (`in-draft`)

De eerdere Market Takeover blijft op desktop bestaan; Serhats nieuwste correctie `vervangt` uitsluitend de mobiele overlaycompositie. De volledige oude hero-copyzone blijft vervangen; `Jewelry with presence.`, `Bracelets` en `Shop all` renderen niet opnieuw.

- **Mobiele copy:** uitsluitend `VEYR / THE NEXT ERA` · `WE'RE TAKING OVER.` · `THE STRONGEST PRESENCE IN THE GAME.`. De drie bestaande semantische nodes worden hergebruikt; er is geen duplicaat-H1, extra label, badge, lijn, kaart of nieuwe claim toegevoegd.
- **Mobiele compositie:** één brede, links uitgelijnde lower-third op de donkere filmvloer. Op 390 × 844 loopt de tekstgroep van y=328,0 tot 388,5; de filmrand en bestaande chain/trust strip beginnen op y=402,5, dus er blijft 14 px lucht. `SHOP VEYR →`, de volledige Promise Pop-up Bar en de signature-scrim staan mobiel op `display: none`; hun rects, mobiele focusstops en accessibilitynodes zijn nul.
- **Mobiele animatie:** korte horizontale clip-/opacityreveal van de drie regels met één tijdelijke blauw-witte Volt-gloed op `WE'RE TAKING OVER.`; iteratiecount 1, geen carrousel, timer, Canvas, dependency of netwerkverzoek. De bestaande `IntersectionObserver` en tabzichtbaarheid sturen de zichtbare cyclus; reduced motion toont rechtstreeks de statische eindstaat.
- **Mobiele QA:** echte previews op 320, 360, 390 en 430 px. Alle drie strings bleven exact één regel, binnen de viewport en zonder documentoverflow; de afstand tot de filmrand bleef 14 px. Consolewarnings/-errors: nul.
- **Desktop freeze:** op 1440 × 1000 bleven de bestaande copy, donkere **Pulse Inner / Sunset**-CTA naar `/collections/all`, Promise Pop-up Bar, drie servicebeloften en hun 0/3/6 s-fasen, scrim, film en positie aanwezig. De mobiele mediaquery is daar niet actief.
- **Scope:** uitsluitend `sections/veyr-hero.liquid`. Film, poster, structurele overlay, header, announcement bar, bestaande chain/trust strip, scroll-intro, loader, `templates/index.json`, productgrid en alle overige homepageonderdelen zijn niet gewijzigd.
- **Claimpoort:** Serhat koos expliciet dat `THE STRONGEST PRESENCE IN THE GAME.` exact blijft. Dat is owner-directed merkcopy en een scoped uitzondering op *luid in beeld, stil in bewering* — geen bewijs van marktleiderschap en geen wijziging van de merkkern.

Shopify-upsert en byte-exacte readback van checksum `85442eedff3163315f0d7cc1b0379284` slaagden zonder `userErrors`; `templates/index.json` bleef exact `f384ef10688b070aac4bb55b5420019e`. Loaderchecksums bleven eveneens exact `edf0cdff883fe25b09deccaf0674bda4`, `afccfb413b063a72720047eb78c4eac2` en `5af2678652aa24b37ab8ab6e089a1d3a`. Draft **“Kopie van VEYR scroll-intro draft 21-08”** (`202626138446`) bleef `UNPUBLISHED`, `processing: false`, `processingFailed: false`. Status: `in-draft`, niet gepubliceerd en niet live-geverifieerd.

## Hero 2.0 — leopard-loop + trust strip ín de hero (draft 13-08)
Draft **"Kopie van Kopie van Project 1"** (`202036281678`) — nog niet gepubliceerd.
- **Achtergrondvideo** = de Higgsfield-luipaardloop (sneeuwluipaard met zilveren ropeketting, gewikkelde figuur met rode vlinder tussen de poten, vuur achterin). 15 s, 1:1, geen audio. Shopify transcodeert naar max **720p** — daarom is een 4K-master zinloos voor een hero.
- **De trust ticker is géén losse sectie meer**: hij hangt nu als transparante laag onderin de hero (`snippets/veyr-trust-strip.liquid`, variant `overlay`), zodat er geen tweede achtergrondvlak meer onder de hero zit. De losse `veyr_trust_ticker`-sectie staat op `disabled` maar blijft bruikbaar (variant `section`) — beide renderen hetzelfde snippet, dus copy en iconen kunnen niet meer uit elkaar lopen.
- **Waarom dat werkt:** de onderste ~20 % van de clip is lege donkere vloer (gemeten: gemiddelde luminantie 4–8 van 255 onder 80 % hoogte). Dat is precies de hoogte van de strip — de USP's staan dus in dode ruimte, niet over het onderwerp.
- **Layout:** desktop = vierkant filmvenster tegen de rechterrand (breedte = hero-hoogte × 1,16, links weggemaskerd zodat de naad met het zwart verdwijnt), tekst links. Mobiel = video full-bleed, copy onderin. Hero en strip schakelen **allebei op 640 px** — dat moet zo blijven, want de hero reserveert `--veyr-hero-strip` px padding voor de strip.
- **Assets** (Shopify Files, herbruikbaar): video `…/videos/c/vp/b461943f6bc04737b7d804f74e26a4ac/…HD-720p-1.6Mbps-91512505.mp4` · poster `…/files/veyr-hero-leopard-poster.jpg` · chain-tile `…/files/veyr-chain-rope-gold.png` (ook als theme-asset `assets/veyr-chain-rope-gold.png`).
- Bij deze ronde is de ticker-regel van de oude 60-dagentekst naar de **beslist retourtermijn** gezet ([[current-state]], [[decisions]]), plus hero-`trust_2`.

## Reviews V2 + VEYR-wordmark in hero — nieuwste draft 13-08
Implementatiestatus: **implemented op unpublished theme**, niet released. Doelthema: **"Kopie van Kopie van Kopie van Project 1"** (`202048012622`). Het live thema is niet gewijzigd.

- **Reviews V2:** nieuwe `sections/veyr-reviews-v2.liquid`; de oude `veyr-reviews.liquid` blijft als rollback bestaan. Dezelfde 7 bestaande reviewblokken zijn behouden — er zijn geen nieuwe reviews, namen, data of productclaims toegevoegd. De draft **berekent technisch een gemiddelde uit die 7 getoonde ratings, maar hun herkomst is niet geverifieerd; dat maakt de score niet onderbouwd of publicatieklaar**. De handmatige aantalclaim en de automatische `Verified buyer`-claims worden niet meer getoond; score en aantal mogen pas terug met een echte bron ([[current-state]]).
- **Vorm:** `06 / Worn by you`, één grote 4:5-klantfoto met editoriale quote en daarnaast/eronder een handmatige filmstrip van de 6 overige reviews. Native swipe/scroll-snap, zichtbare pijlen, `01/06`-teller en voortgang; geen autoplay en geen wheel-hijack. Reduced-motion blijft gerespecteerd.
- **Hero:** alleen de overlay-inhoud is aangepast. Het aangeleverde chromen VEYR-woordmerk staat als H1 vóór de korte regel **“Jewelry with presence.”**; CTA's zijn **“Bracelets”** en **“Shop all”** met dezelfde bestaande links. De zwarte JPEG-achtergrond is op 13-08 vervangen door een **transparante, strak rond het originele woordmerk uitgesneden PNG**; de logoletters zelf zijn niet hertekend. Het merkblok staat linksboven binnen dezelfde hero, onder de headerbalk, op een gulden-snede-gebaseerde compositie (desktop 377 px; mobiel 183 px zodat het vóór de luipaardkop eindigt). De tagline gebruikt de bestaande editoriale heading-serif. Achtergrondvideo, poster, fallback-afbeelding, framing, overlay, knoppen, truststrip en alle andere secties zijn daarbij ongemoeid gebleven.
- **Gewijzigde themabestanden:** `sections/veyr-reviews-v2.liquid`, `sections/veyr-hero.liquid`, `templates/index.json`. Shopify-readback bevestigde precies deze drie bestanden op theme `202048012622`.
- **Verificatie:** echte conceptpreview op mobiel (390×844) en desktop (1440×1000); reviewpijlen getest (`01/06 → 02/06`), 4:5-beeldverhouding en next-card peek gecontroleerd, hero-knoppen blijven links van het hoofdbeeld, **0 console-errors**.

## Homepage-blauwdruk (volgorde)
Announcement bar → minimalistische header → **lifestyle hero** → trust strip → Best Sellers → Shop by category → social proof → signature lifestyle-sectie → UGC-carousel → Why VEYR → Complete the look → size guidance → reviews → final CTA → cleane footer. **Minder maar sterkere secties**; eerste twee scrolls beslissen.
- Hero-copy: eyebrow *Made for everyday wear* · H1 *Clean silver essentials for modern men.* · sub *Premium chains, bracelets and rings designed to elevate your everyday look — from streetwear to gymwear.* · CTA's *Shop Best Sellers* / *Explore Chains*.

## PDP-audit + hoofdbeeldzoom — doeltheme 14-08

Doelthema **“Kopie van Kopie van Kopie van Project 1”** (`202048012622`) bleef UNPUBLISHED. Serhats scope was review + plan, met één uitvoeringsuitzondering: de hoofdproductfoto klikbaar/vergroten.

- **Uitgevoerd, status `in-draft`:** `sections/veyr-product-main.liquid` gebruikt nu per productbeeld een semantische zoomknop en één schermvullende viewer met 2400px-URL, zichtbare zoomhint, sluitknop, klik/tap buiten, Escape, scroll-lock en focusherstel. Shopify-readback bevestigde exact `checksumMd5 c971f3591861a66153d703d89862499b`.
- **Preview-QA:** Anchor Link (2 beelden, thumbnails en goudbeeld), Bold Open Band (3 beelden) en AURELIS (12 beelden) getest; muis/tap, Escape, buitenklik en focusherstel werkten; nul browserconsole-errors. Het live MAIN-thema is niet gewijzigd.
- **Oordeel:** sterke basis met herkenbare galerie → titel/prijs → opties → ATC → sticky ATC en bestaande cross-sell, maar niet publicatieklaar. De eerste viewport stapelde (citaat van de toen aangetroffen paginacopy, **niet onderbouwd**): rating + `verified`-aantal, `Ready to ship`, een retourtermijn van 60 dagen, 316L/waterproof/tarnish, medical-implantcopy, permanente sale en “Limited offer”. Dit botst met quiet confidence, met de materiaalclaim-regel ([[veyr-brand]]) en met de beslist retourtermijn ([[current-state]]) — de 60-dagentekst op de pagina is een uitvoeringsfout, geen geldig beleid.
- **Productspecifieke fouten:** dezelfde story, `Mirror-polished`, materiaalbadges en maatlogica worden op brushed, matte, diamond-cut, chain-, bracelet-, ring- en AURELIS-pagina's gelegd. Template-JS gebruikt de Shopify-variantmedia niet. Een meerderheid van de toen gecontroleerde producten had maar één of twee beelden; cross-sell is vrijwel dezelfde alfabetische lijst.
- **Catalogusblokkers (auditstand 14-08; actuele product-/variantaantallen: [[current-state]]):** een deel van de varianten stond op `taxable: false`; bij meerdere producten stond voorraadtracking uit; alle varianten stonden in sale; AURELIS bleef zonder SKU, echte voorraad, bewijs en media-/SEO-normalisatie. Deze feiten zijn niet stilzwijgend opgelost door de bestaande risicoacceptatie.
- **Plan:** volg de vier PDP-fasen in [[hot]]: waarheid/publicatiepoort → productspecifieke template → prijs/beeld/cross-sell → draft-QA. Niets daarvan is in deze ronde uitgevoerd.

## Productpagina-blauwdruk
Gallery (hero, extreme detail, sluiting, on-body, styling — elke foto één taak) → naam+prijs → one-liner → 3 kernvoordelen → maat als **stijlkeuze** (Subtle/Everyday/Statement · Close fit/Most popular/Longer fit) → size helper (met échte cm-maten + EU-ringconversie) → ATC → social proof → trust row → Complete the look → UGC → reviews → details/FAQ → **sticky ATC**.

## UGC-presentatie
"How VEYR looks in real life" — trage auto-carousel, swipebaar, 4:5, neck/wrist/mirror/close-ups, subtiele quote-bubbles. Alles echt of duidelijk als stijlbeeld herkenbaar.

## Referenties
- **CRAFTD** — niveau voor on-body fotografie & lookbook ([[veyr-visuals]]).
- **Kosso** (Serhat's referentie voor trust strips/design/mails) — juiste URL onbekend → [[open-questions]].

## Gerelateerd
[[veyr]]
