---
tags:
  - core
  - hot
project_id: serhat-second-brain
knowledge_id: core-hot-2026-08-22-pre-merkkern-overhaul
type: historical-plan-snapshot
status: historical
updated: 2026-08-22
fact_carrier: false
owner: Serhat
archived_at: 2026-08-22
---

# 🔥 HOT — snapshot vóór merkkern-/retrievaloverhaul

> [!warning] Historisch
> Integrale snapshot van de actieve planpagina vóór de compressie op 22-08. Niet uitvoeren en niet als actuele status ophalen; lees [[hot]].

> [!danger] Eerst [[current-state]]
> HOT bevat keuzes, acties en blockers—geen bewijs dat iets live staat. Bij feitelijke tegenspraak geldt de timestamped evidence in Current State; vluchtige feiten worden opnieuw geverifieerd.

> [!info] Focus
> VEYR is primair tot de launchbasis stabiel is. Deadline en budget: [[goals-2026]]. Geschiedenis: [[log]]. Volledige vorige HOT: [[hot-2026-08-14-pre-canonical-reset]].

## Volgende drie uitkomsten

1. **Trust- en policybasis sluitend maken.** Retourtermijn en levertijd zijn op 18-08 door Serhat vastgelegd (waarden: [[current-state]]) — beslist is níét live. Breng de storefront in lijn met die termijnen, bevestig de resterende operationele verzend-/retourfeiten en de juridische tekst, en herstel daarna de doeltheme-preview volgens [[veyr-trust-remediation]]. [[veyr-policies-14d]] is een concept, geen plakklare policy.
2. **De kritieke winkelgaten door Serhat laten bevestigen:** werkelijk gefactureerd Shopify-plan, KBO/btw en publieke bedrijfsgegevens, fulfilmentroute, samples/leveranciersbewijs en AURELIS-SKU-mapping. Open details: [[open-questions]].
3. **Creatieve output beoordelen zonder de trustpoort over te slaan:** oordeel over LANDING №1 én over de TikTok-cutfilm voor de Fractured Serpentine in goud (15-08, klaar en stil opgeleverd). Muziek kan sinds 15-08 ook lokaal onder de film worden gelegd en op de beat worden gesynct → [[video-montage]]; welke track dat wordt, en óf er gepubliceerd wordt, blijft Serhats beslissing. Bepaal daarna per film muziek/publicatie of een volgende SKU-film. Publicatie op TikTok is een aparte beslissing die Serhat zelf neemt. Pipeline en lessen staan in [[veyr-concepten]], [[veyr-content]] en [[veyr-seedance]].

## Wacht op Serhat — beslissingen uit 18-08

> [!success] Doelgroep is beslist (18-08)
> De doelgroepdefinitie staat vast en is geen wachtende beslissing meer. De verklaarde waarde staat in [[current-state]] (18-08); de onderbouwing in [[veyr-doelgroep]]. Wat resteert is de doorvertaling naar copy, prijszetting en content — niet de keuze zelf.


| # | Beslissing | Waarom nu | Bron |
|---|---|---|---|
| 1 | **Prijsanker houden of vervangen** door een geloofwaardige gewone prijs binnen de vastgelegde prijsband | De doorstreepte referentieprijs ligt permanent ver boven de verkoopprijs. Een altijd-durende diepe korting leest bij de gekozen doelgroep als "die hoge prijs was nooit echt" en ondermijnt precies het vertrouwen dat die koper vereist. Bedragen en band: [[current-state]] | [[veyr-doelgroep]] · [[veyr-store]] |
| 2 | **Staging leegmaken of terugzetten** — `Desktop\_OPRUIMEN-2026-08-18\` (1.153 bestanden, 3,8 GB) | Er is nog niets verwijderd en dus ook nog geen ruimte vrij; het manifest en `RESTORE.ps1` staan klaar | [[log]] 18-08 |

> [!info] Trustherstel is van klusje naar strategie gepromoveerd
> Bewijslijn 5 in [[veyr-doelgroep]]: de gekozen koper controleert retour, bedrijfsgegevens, reviews en materiaal — exact de vier rode vlakken in [[current-state]]. Kiezen voor een jonger publiek zou betekenen kiezen voor een publiek dat de zwakke trustpositie tolereert. [[veyr-trust-remediation]] is daarmee geen onderhoud maar de uitvoering van de doelgroepkeuze.

## Thinking Orb-loader — freeze-hardening 22-08 (`in-draft`)

Serhats melding dat de productloader glitchte en geregeld bevroor is in de actuele doeldraft gereproduceerd als een deterministische timingfout: `veyr-page-ready` stopte het Canvas na circa twee frames, terwijl de overlay daarna nog 210 ms op volle opacity bleef en 420 ms uitfade. Tegelijk legde Shopify dezelfde navigatie vast als een native View Transition-snapshot, waardoor een live Canvas als statisch beeld kon worden doorgegeven. De oude renderer versterkte dit met 516 nieuwe dots, 516 projectie-arrays, een sort en duizenden trigonometrische calls per frame; één draw-error liet bovendien `running: true` zonder volgende rAF achter.

De custom loader bezit nu de volledige overgang. Native cross-document View Transitions staan voor deze draft uit; zowel kaartbody als productanchor start dezelfde loader en onderliggende tweede clicks worden tijdens vertrek geblokkeerd. De orb draait door tot de overlay daadwerkelijk `opacity: 0` bereikt, is BFCache-/visibility-/context-loss-safe en gebruikt een herbruikte geometriepool. Mobiel: 12 orbits met 28 ghosts + 2 particles = 360 dots, maximaal 30 fps en DPR 1,5; desktop behoudt 12 orbits en maximaal 45 fps. De hero en alle overige onderdelen zijn ongemoeid.

Preview-QA: echte kaartbodyklik, gewone productlink, product→product en twee back/forward-cycli; steeds één loader/canvas en geen consolefouten. Twee visueel gecropte frames op dezelfde zichtbare `opacity: 1`, 70 ms uit elkaar, tonen aantoonbaar verschillende stipposities. Resterende publicatiepoort: een laatste fysieke iPhone-Safari-gevoelstest; deze wijziging blijft `in-draft` en is niet gepubliceerd.

## Homepage Market Takeover + Promise Pop-up Bar — nieuwste draft 22-08 (`in-draft`)

Serhat heeft Electric Editorial L `vervangen`: de witte L-/traprail paste niet bij de onderliggende chainstrip, de CTA moest tot vlak boven de hero-onderrand zakken en de drie statische feiten moesten één automatisch spelende pop-upcarrousel worden. De oude hero-copy blijft verwijderd.

- links: `VEYR / THE NEXT ERA`, `WE'RE TAKING OVER.` en `THE STRONGEST PRESENCE IN THE GAME.` boven de donkere **Pulse Inner / Sunset**-CTA `SHOP VEYR →` naar `/collections/all`;
- rechts onder: één smalle donkere Promise-bar die iedere 3 s omhoog popt naar `7 DAYS MAX / DELIVERY`, `€30+ / FREE SHIPPING` of `14 DAYS / RETURNS`;
- geen SVG-rail, witte lijn, trap, dashboardcounters, React, Canvas of timer. De carrousel beweegt uitsluitend via CSS-transform en opacity; `IntersectionObserver`, tabzichtbaarheid en `prefers-reduced-motion` blijven de bewegingspoort.

De echte mobiele preview op **390 × 844** mat de film tot y=402,5 en CTA/carrousel tot y=394,5: exact **8 px lucht vóór de chainstrip**. CTA x28–164 en carrousel x172–372, beide 42 px hoog, dus geen overlap en de carrousel blijft volledig in de rechterhelft. De fasemeting zag achtereenvolgens `7 DAYS MAX` en `€30+` op opacity 1; de derde fase was eveneens visueel in de screenshot aanwezig. Oude rail/current/facts-nodes: nul; console warnings/errors: nul. De desktoppreview toont dezelfde samenhangende compositie zonder de tijger of persoon te bedekken.

`Most durable quality in the game` is bewust niet als feitelijke superioriteits-/duurzaamheidsclaim geplaatst zolang materiaal- en duurtestbewijs ontbreekt; `THE STRONGEST PRESENCE IN THE GAME.` behoudt de gevraagde bravoure zonder een onbewezen producteigenschap te beweren.

Alleen `sections/veyr-hero.liquid` is gewijzigd. Film, poster, header, announcement bar, chain/trust strip, intro, loader, `templates/index.json`, producten en volgende secties bleven onaangeroerd. Shopify-readback was byte-exact (`970b11e7291c02225d8bed9341657e25`), `templates/index.json` bleef `f384ef10688b070aac4bb55b5420019e`, zonder `userErrors` of verwerkingfout; de theme bleef `UNPUBLISHED`. Vóór publicatie moeten policy/FAQ en de drie servicebeloften exact gelijklopen.

## Homepagekaarten — quick add + vier gecureerde producten (`voorstel`)

Serhat wil de lege kaartzone in de mobiele `Most worn`-sectie functioneel gebruiken: vier gevarieerde producten zichtbaar houden, sneller opties laten kiezen en zonder PDP-omweg aan de cart toevoegen. Uitvoeringsbriefing: [[veyr-most-worn-quick-add-plan]].

- Aanbevolen interactie: gewone tapbar met Volt-current; **geen verplichte slide/drag**, omdat de productbeelden al horizontale swipe gebruiken. Eén variant voegt direct toe; meerdere varianten openen één gedeelde bottom sheet.
- De kaart toont een vaste titelruimte, maximaal één claimregel, een afzonderlijke echte variant-/maatcue, prijs en uitgelijnde CTA. Claimcopy volgt twee assen: brongetrouwe productdata óf Serhats exacte staand toegestane risicocopy uit [[veyr-brand]]; die laatste blijft intern `owner_authorized + unverified/contradicted` en wordt niet als bewijs geregistreerd.
- Vier kaarten worden handmatig gecureerd op verschillend silhouet/producttype; mobiel `2 × 2`, desktop vier kolommen.
- `18K Gold` is op 22-08 door Serhat als exacte risicocopy toegestaan en is dus geen blocker voor deze draft; kaart, geselecteerde gold-variant, sheet, cart en checkoutbrondata mogen daarbij niet uiteenlopen. Geen `SAVE`/doorgestreepte prijs zonder geldige referentieprijsbasis.
- Alleen bouwen op de opnieuw uitgelezen actuele `UNPUBLISHED` doeldraft. Preview-QA en `in-draft` zijn toegestaan binnen de latere uitvoeringsopdracht; publicatie blijft afzonderlijk.

## Launchpoorten 18-08 — claimrisico herbeslist op 22-08

Volgorde is de vertrouwensladder: hoger pas als lager staat → [[veyr-vertrouwensladder]].

| # | Wat | Waarom nu | Kosten |
|---|---|---|---|
| 1 | **Exact claimgebruik zonder nieuw SKU-bewijs** | **Risico geaccepteerd 22-08:** de actuele exacte lijst in [[veyr-brand]] mag als `owner_authorized` copy worden gebruikt; dit verandert `unverified`/`contradicted` niet en dekt geen synoniemen, labstatus of nieuwe claims | geen draftblocker · bewijs later verbeteren |
| 2 | **`18K Gold` precies en variantconsistent behandelen** | Serhat staat de exacte string toe, terwijl de bewijsstand haar `contradicted` houdt. Alleen bij de gekozen gold-variant; nooit `solid`, `750`, `hallmarked` of `certified` afleiden; storefrontpublicatie blijft aparte go | accepted-risk QA |
| 3 | **Doorgestreepte prijzen weg** (28 van 28 producten) | Omnibus eist de laagste prijs van de voorafgaande 30 dagen. Een nieuwe winkel heeft geen prijsgeschiedenis en kan dus niet legaal met van/voor starten | uren |
| 4 | **Beslis waar een retour fysiek heen gaat** | Blokkeert het retourbeleid, de policyteksten én de levertijdbelofte. Bij €20–40 is terugbetalen zonder terugzending waarschijnlijk het goedkoopst | een beslissing |
| 5 | **Eén e-mail aan de leverancier** | DDP of DDU · retouradres · legeringscertificaat · REACH-verklaring · coating · batchconsistentie. Ontgrendelt vier andere punten tegelijk | 1 e-mail |
| 6 | **Bedrijfsidentiteit zichtbaar** — KBO, btw, zetel, telefoon, herroepingsknop, GPSR-verantwoordelijke | Het goedkoopste controleerbare vertrouwenssignaal dat we bezitten | uren |
| 7 | **Betaalmethoden nameten** — Bancontact, iDEAL, Apple/Google Pay | Eerst vaststellen óf Shopify Payments beschikbaar is voor een Belgische verkoper | 1 uur |

> [!warning] Twee dingen die nergens in de planning stonden
> **GPSR** (EU 2023/988, sinds 13-12-2024): bij een Chinese leverancier zonder EU-entiteit is VEYR zelf de **importeur** — ook op de eigen webshop. Vereist een EU-verantwoordelijke in elke listing. Status `voorstel`: laat dit door een Belgische bron bevestigen.
> **Twee jaar wettelijke conformiteitsgarantie** — loopt 52× langer dan de retourtermijn en staat nergens in het plan. Bij zilverkleurige juwelen zonder bekende coating is verkleuren binnen twee jaar het standaardscenario.

> [!info] Waar komen de eerste 1.000 sessies vandaan?
> Elk cijfer uit het contentonderzoek is een lift op een bestaande basis; bij nul bezoekers is elke lift nul. Eén A4 met dit antwoord hoort er te liggen vóór er content wordt gemaakt → [[veyr-contentformule]].

## Publicatiepoort voor het doeltheme

- Review van de preview en publicatie zijn aparte beslissingen.
- Vóór publicatie: retour- en levertermijn overal consistent met de vastgelegde waarden in [[current-state]], placeholders weg, claims/social proof bewijsbaar of expliciet opnieuw als risico voorgelegd, en mobiel/desktop gecontroleerd.
- Na publicatie: schone browsersessie, policies, PDP, cart en checkout controleren; pas daarna status `live-geverifieerd` en [[current-state]] actualiseren.

## PDP-audit — voorstel, nog niet uitvoeren

De enige uitgevoerde PDP-wijziging is de toegankelijke hoofdbeeldvergroting in het doeltheme (theme-ID: [[current-state]]); status `in-draft`. De rest blijft een plan tot Serhat expliciet opdracht geeft:

1. **Waarheids- en publicatieblokkers:** maak retour/verzending consistent met de vastgelegde termijnen in [[current-state]]; verwijder of bewijs review-, materiaal-, voorraad- en urgentieclaims per bron; controleer de niet-belastbare varianten (aantal in [[current-state]]); behandel AURELIS als aparte beslispoort voor SKU, voorraad, materiaal en prijsanker.
2. **Template productspecifiek maken:** correcte maat-/fitlogica voor bracelet, chain en ring; één maat als statische specificatie; productvelden/metafields in plaats van universele 316L/mirror-polished-copy; variantkeuze koppelen aan het juiste beeld; sticky ATC, live announcements, valuta en focusgedrag toegankelijk maken.
3. **Prijs en bewijslaag:** beslis een geloofwaardige gewone prijs plus eventuele echte launchactie; vul per product de vijf beeldtaken in (hero, macro, sluiting/constructie, on-body/schaal, styling); herstel bekende beeld-QC-fails en AURELIS-alt/media; map maximaal twee of drie echte complements per product.
4. **Draft-QA als aparte ronde:** mobiel en desktop controleren op beeldcrop/zoom, variant-media, maatkeuze, prijs, ATC/cart, cross-sell, performance en toegankelijkheid. Daarna review; publicatie blijft een afzonderlijk akkoord.

## Blokkerend of wachtend

- Retour- en levertermijn zijn beleidsmatig vastgelegd (18-08, [[current-state]]) maar nog niet operationeel aantoonbaar én nog niet overal correct in de storefront. Dat is een uitvoeringsachterstand, geen open beleidsvraag.
- Policybeloften over dekking, kosten, verwerking, tracking, btw/douane en contacttermijn zijn nog niet operationeel bevestigd.
- Materiaalclaims wachten op samples of leveranciersdocumentatie; tot dan geldt de materiaalclaim-regel uit [[veyr-brand]]. Wat het BACL-rapport van 18-08 wél en niet dekt, staat in [[veyr-materiaalbewijs]] — nikkel, lood en cadmium zijn gedekt, legering en waterbestendigheid uitdrukkelijk niet.
- De besliste Shopify-plankeuze botst met de laatst gemeten planwaarde; beide staan met bron in [[current-state]] en [[decisions]]. Alleen een facturatiebewijs beslecht dit.
- AURELIS bleef op Serhats besluit actief zonder leveranciers-SKU; het risico is geaccepteerd, niet opgelost.
- De publicatiehero is nog niet beslist: Serhats foto, Butterfly-loop en luipaarddraft staan naast de oudere regel “geen fantasiedieren”. Sinds 19-08 ligt bovendien de **naadloze Zaevr-tijgerloop** klaar (`in-draft`, receptuur en QC in [[veyr-visuals]], bestanden onder source-ID `veyr-zaevr-tijger-hero-loop`) — door Serhat zelf aangestuurd én op 19-08 in zijn opdracht op het draftthema "Kopie van Kopie van Kopie van Project 1" (`202048012622`) gezet: preview desktop + mobiel geverifieerd, mobiel toont sinds de contain-fix het volledige tableau ongecropt. Publicatie van het thema blijft de open beslissing; de conflictrij staat in [[decisions]] → [[open-questions]].
- GDPR/cookies, KBO/btw en IOSS blijven open vóór brede acquisitie/pixels.
- De PDP-audit vond `taxable: false` op een deel van de actieve varianten (aantallen: [[current-state]]); btw-/rapportage-impact moet operationeel worden gecontroleerd vóór extra orders.
- De gedeelde PDP toont generieke maat-, finish-, voorraad- en claimcopy die aantoonbaar niet bij ieder product past; zie [[veyr-store]].

## Gerelateerd

[[index]] · [[veyr-roadmap]]
