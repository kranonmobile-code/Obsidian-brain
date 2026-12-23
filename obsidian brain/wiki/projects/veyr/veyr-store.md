---
tags: [veyr, store, shopify]
project_id: serhat-second-brain
knowledge_id: veyr-store
type: project-note
status: active
updated: 2026-12-23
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

## Homepagesnelheid — drie `:has()`-regels versmald — nieuwste draft 22-12 (`in-draft`)

Op telefoonbreedte liet elke berichtwissel van de meldingenbalk (`sections/veyr-live-bar.liquid`, om de 5 s) Chrome de stijl van de hele homepage opnieuw berekenen. De oorzaak zat niet in de balk, maar in drie themeregels met een kale `*` als doel. Die regels wijzen nu een klasse aan. Welke draft dit is en de checksums staan in [[current-state]]; MAIN is niet aangeraakt en er is niets gepubliceerd.

| Bestand | Was | Is |
|---|---|---|
| `assets/base.css:1006` | `… #header-group > *:not(.header-section)` | `… #header-group > .shopify-section:not(.header-section)` |
| `blocks/_blog-post-card.liquid:41` | `& > *:first-child` | `& > .blog-post-card__image-container` |
| `blocks/_blog-post-card.liquid:45` | `& > *:last-child` | `& > .blog-post-card__content` |

Gemeten op de echte draft in Chrome, voor en na op dezelfde pc:

| Meting (mediaan) | Voor | Na |
|---|---|---|
| Berichtwissel op 390 breed: herberekende elementen | 1.864 (de hele pagina) | 130 |
| Duur per wissel, processor 4× vertraagd | 492 ms | 49 ms |
| Duur per wissel, processor 2× vertraagd | 306 ms | 30 ms |
| Zuivere rekentijd per wissel, 4× / 2× | 122 / 128 ms | 9 / 11 ms |
| Eén element erbij of eraf, op 390 / 1440 breed: herberekende elementen | 2.063 / 2.098 (de hele pagina) | 115–119 / 111–114 |

- **Op 1440 breed had de balk dit effect niet:** daar raakte een berichtwissel voor en na 18 tot 20 elementen.
- **Les voor elke volgende sectie:** geef het doel van een `:has()`-regel altijd een klasse, id of tag, nooit een kale `*`. Eén zo'n regel is genoeg om de hele pagina te laten herberekenen, ook als hij op die pagina niets raakt. Daarom moesten de drie samen worden aangepast: met alleen de headerregel versmald bleef het probleem even groot. Van de 284 `:has()`-selectors op de homepage waren dit de enige drie.
- **Uiterlijk gelijk:** kop en eerste scherm zijn op 390 en 1440 breed pixelgelijk aan een opname van de ongewijzigde draft (drempel 8 van 255; op 1440 breed verschilden twee vooropnames onderling al 0,3 % door de bewegende hero). Van ongeveer 1.580 elementen zijn 480 stijleigenschappen vergeleken; de paar verschillen komen ook voor tussen twee opnames van de ongewijzigde draft. Op 10 pagina's (8 templates) raken de oude en de nieuwe selectors dezelfde elementen. De winkel heeft geen blogartikelen, dus de blogkaart is met nagebouwde markup getest.
- **Let op bij een nieuwe draft:** MAIN heeft de oude regels nog. Een kopie van MAIN krijgt ze dus terug zolang deze draft niet is gepubliceerd.
- **Oude 3D-ticker:** op 23-12 uit de draft verwijderd, zie de volgende sectie. MAIN heeft hem nog.
- **Open:** een echte, tragere telefoon. De tijden komen van een druk belaste pc; het aantal elementen en de zuivere rekentijd zijn de betrouwbaarste maat.

## Homepage vloeiender en lichter — nieuwste draft 23-12 (`in-draft`)

Opdracht van Serhat: de site vloeiender maken zonder dat er iets aan het uiterlijk verandert; de ticker en alles wat niet nodig is mogen eruit. Welke draft dit is, staat in [[current-state]]. MAIN is niet aangeraakt en er is niets gepubliceerd.

| Bestand | Wat er veranderde |
|---|---|
| `sections/veyr-aurelis-3d.liquid` + nieuw `assets/veyr-aurelis-3d-bundle-v22b.js` | De 3D bereidt zich nu op de achtergrond voor in plaats van de pagina stil te zetten, en vraagt geen lege beelden meer op |
| `assets/veyr-aurelis-3d-boot.js` | De proef of een toestel 3D aankan, loopt pas na het eerste beeld |
| `sections/veyr-header_5.liquid` | Verborgen 3D-ticker met script en stijl verwijderd |
| `sections/veyr-live-bar.liquid` | Onzichtbare berichten en een balk buiten beeld staan stil; inkt en wereldbol lopen op 30 stappen per seconde |
| `snippets/veyr-trust-strip.liquid` | De wereldbol verschuift een laag in plaats van elk beeld opnieuw te tekenen |
| `assets/veyr-category-rail.css` + `.js`, `sections/veyr-hero.liquid` | Effecten en herofilm pauzeren als ze ruim buiten beeld zijn |
| `snippets/scripts.liquid`, `snippets/stylesheets.liquid` | De homepage laadt themascripts zonder werk pas als hun onderdeel op de pagina verschijnt; andere pagina's laden hetzelfde, zonder de dubbele `fly-to-cart.js` |
| Verwijderd, nergens gebruikt | `veyr-store-intro` (`.js`, `.css`, `.liquid`), `veyr-page-transition` (`.js`, `.css`), `veyr-thinking-orb.js`, `veyr-abc-probe.txt` |

Gemeten in Chrome op dezelfde pc. De nametingen komen van de echte draft:

| Meting | Voor | Na |
|---|---|---|
| Beelden per seconde bij scrollen, 390 breed, processor 4× vertraagd | 11 · 15 · 17 | 53 tot 65 (vijf metingen) |
| Beelden per seconde bij scrollen, 1440 breed, 2× vertraagd | 33 · 43 · 49 | 82 tot 86 (vier metingen) |
| Langste hapering bij scrollen, 390 breed | 0,9 tot 3,9 s | 0,5 tot 1,2 s |
| Langste stilstand bij een allereerste bezoek, 390 / 1440 breed (één meting per versie) | 10,8 / 11,0 s | 2,7 / 2,7 s |
| Scriptbestanden op de homepage, 390 breed | 79 | 56 |

- **Uiterlijk:** bij ongeveer 1.550 elementen zijn 480 stijleigenschappen vergeleken, en de pagina op 390 en 1440 breed per pixel. Het 3D-sieraad, de kop en de onderkant zijn gelijk; de rook in de categoriestrook beweegt willekeurig en verschilt ook tussen twee opnames van dezelfde versie. **Enige blijvende verschil:** de kustlijntjes op de wereldbol in de trust strip zijn een fractie zachter.
- **Werking:** menu, zoeklink, toevoegen aan de winkelwagen, 3D, berichtwissel en pauzeren getest op beide breedtes; ook een product-, collectie- en winkelwagenpagina, zonder scriptfouten.
- **Niet sneller geworden:** het moment waarop de 3D verschijnt bij een eerste bezoek (rond 22 s in een lege testbrowser; tot dan staat de foto er) en het eerste beeld in een gewone browser (rond 0,8 s, voor en na).
- **Let op bij een nieuwe 3D-bundel:** de sectie vervangt alleen de naam `veyr-aurelis-3d-bundle-v22.js` door v22b. Een nieuwere bundel uit de broncode mist deze verbeteringen, tenzij ze worden meegenomen. De exacte ingrepen staan in `assets/visuals/aurelis-3d/web/patch-v22-naar-v22b.py`.
- **Les:** elke animatie die de browser opnieuw laat tekenen, dwingt ook alle andere animaties op de pagina tot werk. Eén onderdeel weghalen (alleen de ticker) hielp daarom niet; pas samen gaf het winst.
- **Kan nog, niet gedaan (`voorstel`):** boven aan de pagina blijft de processor druk met de bewegende titelletters van de 3D-sectie (51 animaties). Minder daarvan zou zichtbaar zijn.
- **Echte telefoon:** Serhat bekeek de draft op 23-12 op zijn eigen telefoon en meldt dat hij vloeiend loopt. Toestel en browser zijn niet genoteerd.
- **Open:** een gerichte test in Safari. Alle cijfers hierboven komen van Chrome op een pc met een kunstmatig vertraagde processor.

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
