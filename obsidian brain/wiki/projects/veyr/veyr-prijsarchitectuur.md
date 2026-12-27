---
tags:
  - veyr
  - prijs
  - strategie
project_id: serhat-second-brain
knowledge_id: veyr-price-architecture
type: werkplan
status: voorstel
confidence: research-backed
updated: 2026-08-22
verified_at: 2026-08-18
fact_carrier: false
owner: Serhat
review_after: 2026-09-30
---

# 💶 VEYR — prijsarchitectuur

> [!abstract] Waarom deze pagina
> Serhat wil het ankereffect van een doorstreepte prijs. Dat is een goed commercieel instinct. Deze pagina geeft **de werkende, legale vorm ervan** — inclusief het pad om binnen 31 dagen wél echte kortingen te mogen voeren. Onderzoek 18-08, met tegentoetsing.

## Waar de winkel vandaag staat

**28 van de 28 producten** dragen een permanente doorstreepprijs, terwijl er geen prijsgeschiedenis bestaat om die referentie op te bouwen ([[current-state]]).

| Wat de regel zegt | Bron |
|---|---|
| Bij elke aangekondigde prijsvermindering moet je de **laagste prijs van de voorafgaande 30 dagen** vermelden | art. VI.18 WER (omzetting art. 6a Prijsaanduidingsrichtlijn) |
| Het **percentage moet op die laagste prijs berekend zijn** | HvJ-EU **C-330/23** (Aldi Süd, 26-09-2024) |
| Shopify houdt **géén prijshistorie bij en handhaaft niets** — de bewijslast ligt volledig bij jou | Shopify PID-helpdocument |

Sanctie: niveau 2 — nominaal €26 tot €10.000, met de opdeciemen in de praktijk circa **€208 tot €80.000**, of tot **4% van de jaaromzet**.

> [!success] Goed nieuws dat nergens in onze notities stond
> De Belgische **sperperiode geldt alleen voor kleding, schoenen en lederwaren**. Juwelen vallen erbuiten. VEYR mag dus **het hele jaar door** een echte actie voeren — zodra er een referentieprijs is opgebouwd.

## Het 31-dagenplan — zo krijg je legaal je anker

| Dag | Actie |
|---|---|
| **0** | Alle 28 `compareAtPrice` weghalen. Nieuwe gewone prijs zetten. Geen van/voor, geen percentage, geen "adviesprijs" die je niet op papier hebt |
| **0** | **Prijslogboek starten**: spreadsheet met SKU · datum · prijs · valuta · kanaal · schermafbeelding. Vijf minuten per wijziging, en het is het enige bewijs dat je ooit zult hebben |
| **1–30** | Prijs ongewijzigd. Dit is de opbouwperiode |
| **31+** | Je hebt een aantoonbare laagste 30-dagenprijs. Vanaf nu is **elke korting legaal**, mits het percentage op die prijs is berekend |
| **Nieuw product** | Minder dan 30 dagen op de markt → **verkorte termijn van 7 dagen** (FOD Economie). Dat is de snelste legale route naar een echte actie |

**De enige legale "aflopende korting"-dramaturgie:** progressieve prijsverminderingen binnen één **ononderbroken campagne van maximaal 30 dagen**, waarbij alle percentages op **dezelfde** referentieprijs zijn berekend — −10 / −20 / −30. Dat mag, en het geeft precies de urgentie die je zoekt, zonder verzinsel.

## Het ankereffect zonder doorstreepte prijs — vijf vormen die vandaag al mogen

1. **Assortimentsanker.** Eén duidelijk duurder statementstuk in de collectie. Het eerste getal dat een bezoeker ziet zet de schaal; de rest leest daarna als toegankelijk. Er wordt geen prijsvermindering aangekondigd, dus de regel is niet van toepassing. *Dit stuk ligt boven de verklaarde band €20–40 en is dus een nieuwe beslissing van Serhat.*
2. **Sorteervolgorde hoog → laag** op de collectiepagina. Gratis, legaal, en het anker werkt vóór de eerste klik.
3. **Bundelanker.** *"Los €29 per stuk · Duo €49."* Bundelprijzen vallen buiten de regel. Toon de twee prijzen en laat de klant zelf aftrekken — géén doorstreepte som, géén percentage.
4. **Verzenddrempel.** "Gratis verzending vanaf €45" is een drempel, geen prijsvermindering.
5. **1+1 of tweede aan halve prijs.** Staat expliciet op de FOD-lijst van aanbiedingen buiten art. 6a.

> [!danger] Wat je niet doet
> Een verzonnen adviesprijs · een "normaal €89,99" zonder bewijs · een lanceringsprijs die je met een percentage aankondigt. De FOD-uitzondering voor introductieprijzen slaat op **nieuwe verkooppunten**, niet op elk nieuw product van een draaiende webshop — die dekt VEYR dus niet.

## De marge — met de onbekenden zichtbaar

Twee variabelen die het model dragen zijn **niet gemeten**: de btw-status en de werkelijke inkoopprijs. Daarom drie scenario's. Aannames: inkoop + leveranciersverzending €4,00 · betaalkosten ~2,5% + €0,25 · derving/retour/garantie 5%.

| Prijs | ① China direct, DDP, btw-vrijstelling | ② China direct, DDP, 21% btw | ③ EU-magazijn, btw-vrijstelling |
|---|---|---|---|
| €22 | €11,10 | €7,28 | ~€11,10 |
| €29 | €17,57 | €12,54 | ~€17,50 |
| €39 | €26,82 | €20,05 | ~€26,80 |
| **Duo €45** | €28,37 (**€14,19/stuk**) | €20,56 | ~€28,50 |

Drie conclusies:

- **De vaste invoerkost van ±€5 is regressief.** Op €22 is dat 23% van de prijs, op €39 nog 13%. De onderkant is daarmee fragiel.
- **De bundel is het sterkste instrument dat er is.** Identieke tariefonderverdelingen in één zending delen **één** heffing van €3. Twee stuks in één pakket levert **+28% marge per stuk**. *Verifieer bij leverancier en vervoerder of jouw stuks onder dezelfde onderverdeling van post 7117 vallen.*
- **Alleen DDP is verdedigbaar.** Bij DAP betaalt de klant aan de deur. Dat is geen besparing maar een verborgen aansprakelijkheid: onaangekondigde bijbetaling op een pakket van €25 is een van de sterkste drijvers van weigering, retour en chargeback — en het botst met de plicht de totaalprijs vooraf te tonen.

## De prijspunten

De catalogus loopt nu van €17,99 tot €39,99, terwijl de verklaarde band **€20–40** is. De onderkant ligt dus onder Serhats eigen verklaring; die optrekken is geen advies op ongemeten aannames maar het in lijn brengen met een eigenaarsverklaring.

| Punt | Rol |
|---|---|
| **€22** | instap — dunne ketting, ring |
| **€29** | **kern** — hier hoort het volume te liggen |
| **€35** | kern+ |
| **€39** | top van de reguliere band |
| *(€59)* | *optioneel assortimentsanker, buiten de band → beslissing Serhat* |

> [!info] Ronde bedragen in plaats van .99 — merkbeslissing, geen wetenschap
> Ronde prijzen winnen bij gevoelsgedreven aankopen; charm pricing wint bij koopjesgedreven aankopen. Of een aankoop van €25–40 bij een **onbekend merk zonder sociale bewijskracht** gevoelsgedreven is, is een aanname — hij kan net zo goed uitgesproken rationeel zijn ("is dit dat geld waard, komt het aan, is het geen troep"). Kies rond omdat het bij quiet confidence past, en verkoop het niet als bewezen.

**Wat je niet doet:** prijzen verhogen met het eerlijkheidsargument ("kosten stijgen, dus klanten accepteren het"). Dat werkt via een prijsgeheugen bij bestaande klanten. Bij twee klanten is er niemand met zo'n geheugen — het argument is hier zonder voorwerp.

## Drempels en verzending

| Element | Voorstel | Waarom |
|---|---|---|
| Gratis verzending vanaf | ~~€45~~ **vervangen:** Serhat koos op 27-12 een hogere drempel → [[current-state]] · [[decisions]] | dwingt naar twee stuks — precies wat de douanelogica beloont |
| Onder €45 | **€3,95 vast** | een verzendkost die nergens geprijsd is, maakt elk drempeladvies circulair |
| Totaalprijs | inclusief verzending **vroeg** tonen | onverwachte kosten is de belangrijkste reden voor winkelwagenverlaat, én het is een wettelijke plicht |
| Duo-set | **€45–55** | het natuurlijke tweede aankooppunt, en waar de marge per stuk springt |
| Retour bij €22–40 | **terugbetalen zonder terugzending, per geval** | retourlogistiek naar China kost meer dan het product. **Niet als beleid adverteren** — dan nodigt het uit tot misbruik |

## De naamkwestie die hier ook hangt

De bewijsanalyse blijft: 18 karaat duidt 75% goud aan, terwijl de gemeten storefront `18K Gold` ook op een laaggeprijsd artikel gebruikt ([[current-state]]). De bewijsveilige correctie is **`Gold-tone`** of, wanneer coatinginformatie dat werkelijk draagt, een precieze plated-/finishomschrijving. Serhat heeft kaal `18K Gold` op 22-08 niettemin als exacte owner-riskcopy toegestaan ([[veyr-brand]], [[decisions]]). Hernoemen is daardoor geen blocker voor een geautoriseerde draft meer, maar blijft de aanbevolen route om `contradicted` naar een preciezere productomschrijving te brengen; de copytoestemming verandert goudgehalte niet in een geverifieerd feit.

## Gerelateerd

- [[veyr-risicoladder]] — waarom de permanente doorstreepprijs op plek 4 staat en niet op 1.
- [[current-state]] — de gemeten catalogus en prijzen.
- [[consument-psychologie]] — waarom ankering in richting robuust is maar in effectgrootte betwist.
