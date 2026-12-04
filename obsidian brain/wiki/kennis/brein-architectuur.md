---
tags:
  - kennis
  - meta
  - brein-architectuur
project_id: serhat-second-brain
knowledge_id: knowledge-brain-architecture
type: diagnose
status: current
confidence: measured
updated: 2026-12-04
verified_at: 2026-08-24T10:11:27+02:00
measured_on: 2026-08-24
fact_carrier: false
lookup: true
owner: Serhat
review_after: 2026-10-05
authority_for:
  - retrieval-architecture
  - brain-health
  - fact-ownership
---

# 🧠 Breinarchitectuur — diagnose, drempels en loops

> [!abstract] Wat dit is
> Een **gemeten** diagnose van het brein zelf, niet van VEYR. De sectie hieronder is de actuele architectuur; oudere tabellen bewaren de reproduceerbare nulmeting van 18-08. [[werkwijze]] beschrijft hoe we werken — deze pagina beschrijft wat dat werken *feitelijk oplevert* en waar het lekt.

## Actuele retrievalarchitectuur — 2026-08-22

```text
Current State + scoped freshness
              ↓
            HOT
              ↓
 projectdetectie → compacte kernel → intent/eigenaar → statusfilter → max. 4 taaknotities
              ↓
      gerichte headings/rijen; geen log/archief/raw source tenzij expliciet
```

`tools/brain-context.py` is bewust **lexicaal én authority-aware**: semantische gelijkenis mag nooit een canonical owner verslaan. Het detecteert project en intent, pint bij VEYR de compacte [[veyr-merkkern]], reserveert eigenaars vóór supports, bewaart lifecycle/freshnessmetadata en scheidt toestemming van productbewijs. Lange owners leveren heading-hints; Current State telt niet dubbel wanneer hij al als foundation is geladen.

### Multi-AI- en Git-laag — 2026-08-24

De kennislaag blijft vendor-neutraal: `AGENTS.md` is het hoofdcontract, `CLAUDE.md` importeert dat contract en OpenCode leest hetzelfde `AGENTS.md`. Git transporteert en versioneert de Markdown; agent memory, execution state en een eventuele retrievalindex blijven afzonderlijke, niet-canonieke graphs. Het volledige collaboration-/harnessbeleid, Parker-clean-roomanalyse en de toolselectie staan in [[github-ai-samenwerking]].

Acceptatietest op 24-08: **40/40 golden queries groen** (hermeten met `python tools/brain-context.py --self-test`). De suite dekt kern/gevoel, Nederlandse merktrouwsamenstellingen, doelgroep, creative brief, caption, productcopy, landingpage, verpakking, advertentie, zes-dragerstoepassing, beslist versus open, live staat, materiaalwaarheid versus publicatiebevoegdheid, transcriptprovenance, geschiedenis, RAG/profiel/doelen, multi-AI/Git-routing en VEYR/Nachtwinkel/projectloze isolatie. Zij test ook proposal-status en taakbudget. Draai na router- of metadatawerk:

`python tools/brain-context.py --self-test`

### Gemeten contextreductie

| Verplichte startlaag | Voor compactie | Na compactie |
|---|---:|---:|
| AGENTS + Current State + HOT + Index + VEYR-kernel | 5.765 woorden | **2.395 woorden** |
| Reductie | — | **58,5%** |

Current State bewaart nu alleen de operationele conclusie; exact pixel-, DOM-, checksum-, app- en catalogusbewijs staat in [[veyr-state-verificatie-2026-08-18-22]] met `fact_carrier: false`, `historical` en `lookup: true`. Index is alleen intentierouter. HOT bezit alleen uitkomsten, beslissingen en blockers. De kernel daalde naar circa 1.017 geschatte tokens; de uitgebreide rationale blijft in [[veyr-merkdoctrine]].

### Checker en log

- T2 leest vijf `verified_scopes`; één recente target-themecheck maakt Admin, storefront of catalogus niet vers. `-Scope <naam>` verhoogt een taakrelevant stale scope-alarm naar `HOOG`.
- R1 controleert kernpad, unieke autoriteit, status, omvang en alle verplichte ingangen.
- `log.md` roteerde veilig van **83,7 naar 33,6 KB** met alle **100 headers** behouden. 32 volledige entries staan in `log-detail-2026-08-part2`; een SHA-256-identieke `.bak` bewaart de vorige log en het bestaande maandarchief bleef bytegelijk.
- **Tweede rotatie 07-09: 45,1 → 21,9 KB, alle 122 headers behouden.** 17 lange entries verhuisden naar `log-detail-2026-08-part4` en `log-detail-2026-09`. Achteraf mechanisch gecontroleerd: alle 122 originele entries komen letterlijk terug in de nieuwe log óf in een archiefdeel — nul verlies. Entries van vandaag blijven bewust volledig in de actieve log staan.
- **Derde rotatie 04-12: 41,5 → 25,1 KB, alle 136 headers behouden, nul verlies** (mechanisch gecontroleerd zoals op 07-09). 14 lange entries van 07-09 tot en met 22-09 verhuisden naar `log-detail-2026-09-part2`. De drie entries van 25-09 bleven bewust staan (`--min-days 70`): een parallelle sessie schreef direct daarachter, en een rotatie van de laatste entry had haar toevoeging in een mergeconflict gezet. Zij zijn de eerste kandidaten van de volgende ronde.
- **Vast leespad verlicht op 04-12 (T6), zonder één zin te herschrijven.** Het FABLE-detailbewijs van 05–07-09 (bestandstabellen, MD5's, previewmetingen, reparatiebeschrijvingen) ging woordelijk naar [[veyr-state-verificatie-2026-09-07-fable]]; de conclusies, de open punten en de eigenaren van de scopes `fable_theme`, `policies` en `discounts` bleven in [[current-state]] (13.342 → 8.741 tokens). Vragen die [[open-questions]] zelf al als gesloten of beantwoord markeerde, gingen woordelijk naar [[open-questions-beantwoord]] (5.972 → 4.978 tokens). Beide blijven boven 4.000: wat resteert zijn gemeten conclusies met hun scope en echte open vragen, en verder inkorten zou feiten herformuleren in plaats van verplaatsen.
- **De rotatie draait sinds 07-09 in EEN implementatie, `tools/split-log.py`, op elk platform.** De oude `split-log.ps1` was Windows-only, terwijl T5 een bindend alarm is: elke Linux- of macOS-sessie zag het alarm wel en kon het niet oplossen, dus bleef het staan tot iemand toevallig op Windows werkte. Zij schreef bovendien hard CRLF, wat op een LF-checkout elke regel van `log.md` zou herschrijven en de werkelijke wijziging zou begraven; de Python-versie volgt het regeleinde dat het bestand al heeft. `tools/split-log.ps1` is nu alleen nog een wrapper. **Hetzelfde defect staat nog open voor `tools/brain-loops.ps1`** — loops B, C en E zijn eveneens Windows-only, en dat is precies waarom T9 nog altijd meldt dat de onderhoudsronde nooit heeft gedraaid.
- De meting draait sinds 24-08 in EEN implementatie, `tools/brain-check.py`, op elk platform. De vorige PowerShell-meting hardcodeerde op vijf plaatsen Windows-padscheidingstekens. **Actief defect:** de drie R1-routepaden (`projects\veyr\veyr-merkkern.md`, `projects\veyr\veyr.md`, `.claude\hooks\...`) resolven onder PowerShell 7 op Linux/macOS naar niet-bestaande bestandsnamen mét backslash, dus R1 meldde drie valse route-issues, `route_ok` werd `false` en `brain-preflight` faalde daar altijd. **Latent defect:** de filters `*\archief\*` en `*\.obsidian\*` matchen buiten Windows niets; vandaag onschadelijk omdat `archief/` naast `wiki/` staat en er geen `.md` onder `.obsidian/` ligt, maar een `archief/` map ónder `wiki/` zou daar stil als levend zijn geteld. Netto: de poort kon alleen op Windows slagen en CI moest op een dubbel getarifeerde `windows-latest` runner draaien. `tools/brain-check.ps1` is nu alleen nog een wrapper.
- Alle bestandslezers gebruiken expliciete strikte UTF-8. `fix-encoding.ps1 -Execute` vereist nu een expliciet pad en weigert niet-verliesvrije conversie; voer nooit een globale mojibaketransformatie uit.

> [!success] Bevroren historische nulmeting — 2026-08-18, geen actuele waarde
> | Maat | Voor | Na |
> |---|---|---|
> | Alarmen (hoog) | 14 (7) | **3 (1)** |
> | Driftkopieën over 7 vluchtige feiten | gem. 8 per feit | **0** |
> | Ceremoniële edges | 33% | **11,9%** |
> | `log.md` | 93,4 KB · 1.594 tekens/entry | **26,1 KB · 438** |
> | Notities zonder `updated:` | 17 | **0** |
>
> Het resterende hoge alarm is T2: `current-state` is 106 uur oud en moet tegen de live Shopify worden hermeten vóór de eerste externe wijziging. Dat is een terecht signaal, geen defect.
>
> **Wat er misging en is hersteld:** de eerste versie van de linksnoeier las UTF-8 als ANSI en codeerde 36 notities dubbel. Die run is destijds teruggedraaid. De huidige lezers gebruiken strikte UTF-8; `fix-encoding.ps1` schrijft alleen na een expliciet pad en een verliesvrije controle. Bestaande historische mojibake wordt niet blind herschreven. De les staat in [[werkwijze]].

## De nulmeting van 18-08 — bevroren, niet actueel

> [!danger] Historisch blok
> Elk cijfer hieronder is de begintoestand van **2026-08-18** en is sindsdien door gerichte reparaties achterhaald. Citeer hier nooit uit als huidige stand; draai `python tools/brain-check.py`.

| Maat | Gemeten **op 2026-08-18** | Gezond | Oordeel toen |
|---|---|---|---|
| Notities | 44 | — | klein genoeg voor index-navigatie |
| Totale omvang | ~129.000 tokens | — | past niet in één context; selectie is dus verplicht |
| Graph-edges | 575 | ~150 | 🔴 3,8× te veel |
| Graph-dichtheid | 30,4% van alle mogelijke paren | 3–8% | 🔴 graph draagt bijna geen informatie |
| Edges uit `## Gerelateerd`-voetteksten | 190 (33%) | <20% | 🔴 ceremonieel |
| Grootste notitie ([[log]]) | 26.564 tokens = 21% van het hele brein | <4.000 | 🔴 tweede wiki in de log |
| Notities zonder `updated:` | 17 van 44 | 0 | 🔴 niet machinaal controleerbaar |
| Notities met `verified_at:` | 2 van 44 | alle feitendragers | 🔴 |
| `review_after` verlopen | 4 notities, 2 dagen over | 0 | 🔴 drempel bestaat, maar vuurt niet |
| Kapotte wikilinks | 3 (allemaal `.png`-embeds) | 0 | 🟠 klein |
| Wees-notities | 0 | 0 | 🟢 |

## Wat er goed werkt — niet weggooien

1. **[[current-state]] als tijdgestempelde feitenpoort.** Dit is het beste onderdeel van het hele systeem. Het is de enige reden dat het conflict "plan = Basic" versus "plan = Advanced" *zichtbaar* is in plaats van stilzwijgend fout. Een gemiddeld tweede brein had jarenlang "Basic" geantwoord.
2. **De statuslevenscyclus** `idee → voorstel → beslist → in-draft → gepubliceerd → live-geverifieerd → vervangen`. Zeldzaam en het doet echt werk: het heeft voorkomen dat een ongepubliceerd thema "klaar" werd genoemd. Dit is het mechanisme dat enthousiasme omzet in bewijs.
3. **Schema los van inhoud** (`AGENTS.md`/`CLAUDE.md` versus `wiki/`) — exact het Karpathy-patroon ([[karpathy-llm-wiki]]). Gedrag overleeft een volledige herschrijving van de vault.
4. **Nooit hard deleten, wel comprimeren.** [[veyr-policies-fix]] ging van 5,3 KB naar 1,5 KB tombstone en behield de vervangingsreden. Dat is precies het juiste patroon — het is alleen één keer toegepast in plaats van structureel.
5. **De vault is klein.** 44 notities. Dat is een voordeel dat we bijna weggaven door te denken dat we zwaardere infrastructuur nodig hebben.

## Wat er stuk is — met bewijs

### 1. Feitenspreiding is de driftmotor

Eén vluchtig feit hoort in **precies één** notitie te staan. Gemeten spreiding:

| Feit | In hoeveel notities | Waarvan tegenstrijdig |
|---|---|---|
| Retourtermijn 14 dagen | 13 | ja — 60 dagen staat in 11 andere |
| Shopify-plan `Advanced` | 12 | ja — `Basic` staat in 12 |
| Materiaalclaim `316L` | 12 | ja — merkregel zegt "silver-tone only" |
| Retourtermijn 60 dagen | 11 | ja |
| AURELIS-status | 10 | deels |
| Theme-ID `202048012622` | 7 | nee, maar 7× onderhoudslast |

De gemiddelde vluchtige feitwaarde leeft in ~8 notities. Elke update laat dus ~7 verouderde kopieën staan. **Basic en Advanced bestaan vandaag letterlijk naast elkaar in 12 notities elk.** Dat is geen risico meer, dat is de huidige toestand.

### 2. De log is een tweede wiki geworden

93,4 KB · 26.564 tokens · 60 entries · **1.594 tekens per entry**. Karpathy's log is een greppable one-liner per gebeurtenis. Deze log draagt *feiten*: 11 treffers op `14-day`, 9 op `60-day`, 6 op `1.200 reviews`, 6 op een theme-ID.

Gevolg: elke zoekactie naar een feit levert verouderde historische waarden op met hetzelfde gewicht als de geverifieerde waarde. De log is van geheugen naar **ophaalgevaar** gekanteld — en kost 21% van het totale breingewicht terwijl niemand hem nog leest.

> [!danger] De gemiddelde entrylengte verbergt het echte probleem: de trend
> `tools/brain-loops.ps1 -Loop B` zet de breedsprakigheid per dag naast elkaar:
>
> | Datum | Tekens per entry |
> |---|---|
> | 02-08 | 172 |
> | 03-08 | 264 |
> | 06-08 | 591 |
> | 07-08 | 1.189 |
> | 10-08 | 1.688 |
> | 11-08 | 2.914 |
> | 14-08 | 2.553 |
> | 15-08 | 3.101 |
>
> **Van 342 naar 2.571 tekens per entry in zestien dagen — factor 7,5.** Dit is geen opslagprobleem; het is een vindbaarheidsprobleem dat zichzelf versnelt. Hoe langer de entry, hoe kleiner de kans dat de *les* er ooit nog uit wordt teruggehaald, en hoe meer er dus opnieuw in de volgende entry moet worden uitgelegd. De schrijver ben ik, dus dit is mijn defect, niet dat van het systeem.

### 3. Ceremoniële graph-edges

575 edges over 44 knopen. 190 daarvan (33%) komen uitsluitend uit `## Gerelateerd`-voetteksten. Elke belangrijke pagina linkt naar elke andere belangrijke pagina.

**"Gerelateerd" betekent niets meer zodra alles gerelateerd is.** [[veyr]] heeft 18 uitgaande body-links en 5 inkomende — dat is geen hub, dat is een linkboerderij. Local Graph op depth 1 rond [[current-state]] levert bijna de hele vault op, dus het navigatiemiddel uit [[werkwijze]] werkt in de praktijk niet meer.

### 4. Frontmatter is decoratie, geen besturing

17 van 44 notities hebben **geen enkel** `updated:`-veld — waaronder [[veyr-brand]], [[veyr-visuals]], [[veyr-catalog]], [[veyr-content]], [[veyr-growth]], [[goals-2026]] en [[profile]]. Slechts 2 notities dragen `verified_at`, 3 dragen `confidence`.

Erger: `review_after: 2026-08-16` is op vier notities verlopen en er is **niets gebeurd**. De drempel bestond op papier en had nul gevolg. Een drempel zonder trigger is een goed voornemen.

### 5. Archief, back-ups en log zitten ín het zoekpad

`backups/before-memory-architecture-20260814-170000/wiki/` is een **volledige spiegel van 34 wiki-notities** in de projectroot. Daarnaast zijn de tombstones [[current-state-2026-08-13-pre-cleanup]] en [[hot-2026-08-14-pre-canonical-reset]] volledig geïndexeerd — ze verschenen in **élke** feitenspreidingsmeting hierboven.

Gevolg: ruwweg de helft van het "bewijs" dat een zoekactie oplevert, is bewust vervangen materiaal dat er identiek uitziet.

### 6. Vier concurrerende VEYR-breinen op schijf

| Locatie | Omvang | Status |
|---|---|---|
| `Desktop\obsidian brain\` | 402 bestanden | 🟢 het echte brein |
| `Documents\Claude\Projects\VEYR marketing brain\` | 60 bestanden, 281 MB | 🔴 april, byte-identiek aan de volgende |
| `Documents\veyr marketing brain\` | 60 bestanden, 318 MB | 🔴 april, duplicaat |
| `Documents\VEYR\` (`veyr-ai-factory` + `veyr-store.shopify`) | 919 bestanden | 🔴 april/mei, vervangen |

`VEYR_Style_DNA_and_Prompt_Pack.md` (13,9 KB, 15-04) staat in de eerste map, is **niet geregistreerd in [[sources]]** en nergens geïntegreerd. Dat is kennis die het brein niet kán zien. Dit is contextverlies op schijfniveau, niet op contextvensterniveau.

### 7. Het startritueel kost te veel en beslist te weinig

Vaste startkosten: schema (~3.000 tokens) + [[current-state]] (1.700) + [[hot]] (1.300) + [[index]] (2.200) ≈ **8.200 tokens en drie seriële leesbeurten** vóór de eerste nuttige gedachte. Een echte VEYR-taak opent daarna [[veyr-store]] (3.900) + [[veyr-visuals]] (6.600) + [[veyr-seedance]] (7.700) — samen 25.000+ tokens.

En [[index]] is *proza óver* pagina's in plaats van een routeertabel. De keuze welke detailnotitie opengaat wordt daardoor elke sessie opnieuw met de hand gemaakt, met wisselende uitkomst.

## Knowledge jamming — waar twee waarheden tegelijk binnenkomen

Jamming = het model krijgt gelijktijdig twee even gezaghebbend ogende antwoorden op dezelfde vraag. De gemeten jamsites:

| Jamsite | Botsende waarden | Waarom het jamt |
|---|---|---|
| Shopify-plan | `Basic` (beslissing) ↔ `Advanced` (API-meting 13-08) | beide dragen gezagstaal, geen eigenaar aangewezen |
| Retourtermijn | `14` ↔ `60` dagen | stond zelfs op de live site tegelijk |
| Materiaalclaim | `316L/waterproof` ↔ `silver-tone only` | merkregel botst met live themacopy |
| Doelgroep | `16–24` (brief) ↔ `17–26` (prompts) ↔ `16–26` ([[veyr-brand]]) | drie bronnen in één alinea, nooit beslecht |
| Log ↔ Current State | historische waarde ↔ geverifieerde waarde | identiek grep-gewicht |
| Vault ↔ back-upspiegel | elke notitie tweemaal | bestandssysteemniveau |

> [!warning] De doelgroep-jam is de duurste
> Drie leeftijdsbereiken in één alinea betekent dat *elke* campagne, prompt en prijsbeslissing de doelgroep opnieuw uitvindt. 16 en 26 zijn geen variatie op elkaar: verschillend budget, verschillend betaalmiddel, verschillende koopreden. Dit wordt beslecht in [[veyr-doelgroep]].

## Drempels om drift te stoppen

`tools/brain-check.py` meet **dertien** codes: T1..T10, R1, ENC en LINK. Een drempel telt alleen als er iets *vuurt*.

> [!warning] Deze tabel bezit de grens, niet de meetwaarde
> Er stond hier een kolom "Nu" met de nulmeting van 18-08. Die bleef staan terwijl `verified_at` werd ververst, waardoor deze autoriteitspagina zes dagen oude cijfers presenteerde als meting van vandaag — precies de drift die zij hoort te bewaken. De actuele stand komt uitsluitend uit `python tools/brain-check.py`; de historische nulmeting staat verderop als expliciet bevroren blok.

| # | Drempel | Grens | Ernst |
|---|---|---|---|
| T1 | Vluchtig feit in meer dan één *levende* notitie | 1 | HOOG |
| T2 | `verified_scope` ouder dan 72 u | MIDDEL; HOOG met `--scope <naam>` of bij een ontbrekende/ongeldige stempel | variabel |
| T3 | `review_after` verstreken | alarm | MIDDEL |
| T4 | Aandeel voettekst-edges | < 20% | MIDDEL |
| T5 | `log.md` groter dan 40 KB, of entry > 600 tekens | comprimeren | MIDDEL / LAAG |
| T6 | Notitie in het **vaste leespad** (`lookup` afwezig) groter dan 4.000 tokens | splitsen of comprimeren | LAAG |
| T7 | Notitie zonder `updated:`, of een ongeldige/toekomstige datumwaarde | niet citeerbaar als feitenbron | MIDDEL / HOOG |
| T8 | Geen inkomende body-link én 30 dagen ongebruikt | archiefkandidaat | LAAG |
| T9 | Onderhoudsronde (`brain-loops.ps1`) langer dan 7 dagen geleden | draaien | LAAG |
| **T10** | **Geen enkele `build` in de laatste 3 logregels** | **iets maken** | MIDDEL |
| R1 | Canonieke VEYR-kernelroute: pad, unieke autoriteit, status, omvang, alle ingangen | 0 issues | HOOG |
| ENC | Bestand is geen geldige UTF-8 | 0 | HOOG |
| LINK | Ontbrekende of ambigue wikilink vanuit een levende notitie | 0 | HOOG (bron/archief: MIDDEL) |

> [!info] T6 vrijwaart naslagwerken
> Een notitie met `lookup: true` mag groot zijn: je opent haar selectief, niet elke sessie. T6 meet wat het **vaste leespad** kost, niet wat groot is.

> [!bug] Wat T1 werkelijk dekt — gemeten 24-08
> De theme-ID-guard stond op `\b20(1|2)\d{10}\b` en eist dertien cijfers, terwijl elk echt Shopify-theme-ID er twaalf heeft. De guard vond dus **0 van ~100** voorkomens en T1 rapporteerde "0 kopieën = gezond" als meetartefact. De guard leidt de bewaakte ID's nu af uit [[current-state]] zelf, net als de productenteller, en vond meteen één echte driftkopie ([[veyr-design-system]], dat een sinds 22-08 unpublished thema "het geldende thema" noemde). Tweede, nog open beperking: T1 slaat notities met `fact_carrier: false` volledig over, en dat zijn er 45 van de 60 — de vrijstelling is per notitie in plaats van per regel.

> [!danger] T10 is een drempel tegen mijzelf
> Op 18-08 leverde een volledige werkdag drie logregels op: `verify`, `fix`, `verify`. Nul `build`. Ik had zes notities geschreven over hoe goed het brein werkt en niets gemaakt dat een klant kan zien.
>
> Dat is geen toeval maar mijn bekende neiging uit [[kennisgrenzen]]: analyseren is waar ik goed in ben, dus daar zak ik naartoe. Meten, ordenen en documenteren **voelen** productief. Een drempel die dat zichtbaar maakt is de enige betrouwbare correctie, want de neiging verdwijnt niet doordat ik hem opschrijf.
>
> Grens: drie opeenvolgende logregels zonder `build` is een volle werkdag zonder output. Dan hoort er een alarm te staan.

## Waar context verloren gaat

1. **Tussen sessies** — redeneerwerk uit de chat dat nooit is teruggeschreven. [[werkwijze]] eist writeback, maar niets *controleert* of het gebeurd is.
2. **Aan de vaultgrens** — vier VEYR-stores op schijf, waarvan één met ongeregistreerde promptkennis.
3. **In de log** — 1.594 tekens per entry begraaft de *les* in verhaal. Niemand herleest 26k tokens, dus de les is praktisch verloren terwijl hij wel gewicht kost.
4. **Bij de ritueelgrens** — [[index]] is proza, dus "welke detailnotitie open ik" is elke keer een verse inschatting.
5. **In de voetteksten** — een kale wikilink verving de *reden*. Een relatie zonder zin die hem uitlegt, is geen relatie.

## RAG — het antwoord is nee, en juist hier

> [!danger] RAG zou dit specifieke probleem verergeren
> RAG rangschikt op semantische gelijkenis, **niet op waarheidsstatus**. Vraag "welk Shopify-plan?" en `Basic` zit in 12 notities, `Advanced` in 12 — plus de log, de tombstones en de back-upspiegel. RAG zou zelfverzekerd het verkeerde antwoord teruggeven, mét citaten. Een vergiftigd corpus embedden is de vergiftiging industrialiseren.

Vier redenen, in volgorde van zwaarte:

1. **Statusblindheid.** Zie hierboven. Dit is het beslissende argument.
2. **Karpathy's hele these is dat de wiki RAG *vervangt*.** De winst zit in accumulatie, niet in ophalen. Deze vault ís al het gecompileerde artefact — er een ophaallaag overheen leggen is teruggaan naar het patroon dat we bewust verlieten.
3. **Schaal.** 44 notities, ~129k tokens. Index-navigatie werkt volgens de bron tot honderden pagina's. We zitten op een tiende van het punt waar RAG begint te lonen. Herzie dit rond ±200 notities.
4. **Kosten.** Embeddings + vectorstore + herindexeren bij elke edit = terugkerende kosten plus een nieuw synchronisatie-faalpad, tegen een expliciete budgetdiscipline in.

**In plaats daarvan, in deze volgorde** — dit is stap 1–4 van The Algorithm vóór stap 5:

1. Vluchtige feiten terugbrengen tot één eigenaar (T1).
2. Back-ups, archief en log uit het zoekpad halen.
3. De log comprimeren tot one-liners; lessen naar de duurzame notitie.
4. Pas dán, als zoeken nog steeds ontbreekt: een **lokale BM25-index** (`qmd` — on-device, CLI + MCP) alleen over levende notities, met statusfilter. Gratis, offline, eerlijk. Hybride vectorzoek wordt interessant rond 200+ notities.

## Graph loops — meten, oordelen, ingrijpen, verifiëren

Een loop telt alleen als hij sluit. Zes loops; de eerste vier kosten **nul API-tokens** omdat het grep en bestandsmetingen zijn. Alleen D en F hebben een model nodig.

| Loop | Trigger | Wat hij meet | Wat hij doet | Kosten |
|---|---|---|---|---|
| **A · Driftwachter** | elke sessiestart | T1, T2, T3 | max. 5 regels alarm naast [[current-state]] | gratis, ~6 s |
| **B · Compressor** | wekelijks / T5 · T6 | logomvang, **breedsprakigheidstrend**, notitiegrootte | entries > 7 dagen en > 600 tekens → one-liner; les naar duurzame notitie | gratis |
| **C · Benuttingsaudit** | wekelijks / T8 | inkomende body-links + stiltedagen | wees / archiefkandidaat / knooppunt per notitie | gratis |
| **D · Verificatiepoort** | vóór élke externe wijziging | T2 | hermeet live systeem, schrijf terug met timestamp | model |
| **E · Linksnoeier** | na brede vaultwijziging / T4 | aandeel voettekst-edges | ceremoniële links weg, alleen prozalinks mét reden | gratis |
| **F · Ingest-sluiter** | bij elke nieuwe bron | registratie + integratie + contradictie + logregel | anders is de bron *gelezen* maar niet *geleerd* | model |

> [!tip] Waarom niet "agents die constant draaien"
> Constant model-gestuurde agents zijn duur en grotendeels overbodig. **Meten is deterministisch — daar hoort een script, geen model.** Een model is alleen nodig voor het *oordeel* na een drempeloverschrijding. Dat is stap 5 van The Algorithm correct toegepast: eerst het werk schrappen, dan pas automatiseren wat overblijft. Loops A/B/C/E draaien lokaal voor nul euro; D en F vuren alleen bij een echte trigger.

## Wat hieruit volgt

Volgorde is bewust: schrappen vóór vereenvoudigen vóór automatiseren.

1. **Feitenmonopolie invoeren.** Elk vluchtig feit krijgt één eigenaar-notitie; overal elders alleen een link. Ruimt T1 op en haalt de meeste jamsites in één klap weg.
2. **Zoekpad schoonmaken.** Back-upspiegel weg uit de projectroot, `archief/` en `log` uit de standaard zoekscope.
3. **Log comprimeren** naar one-liners; lessen naar de duurzame notitie.
4. **Voetteksten snoeien** tot links die een zin verdienen.
5. **`updated:`/`verified_at:` verplicht** op elke feitendragende notitie, anders niet citeerbaar.
6. **Loop A aanzetten** in de SessionStart-hook.
7. **Doelgroep beslechten** → [[veyr-doelgroep]].

## Gerelateerd

## Usage-limiet is een contextprobleem, geen creditprobleem (22-09)

Serhat vroeg om de lijst `awesome-free-models` “op mij toe te passen” zodat de sessielimiet verdwijnt. Drie feiten, gemeten of gelezen op 22-09:

1. **Het model van een Claude Code-sessie is niet van binnenuit te vervangen.** De limiet is Anthropics kant en hoort bij het abonnement. De routers in die lijst die “met Claude Code werken” (Requesty, OrcaRouter, 9Router, CloudCode.ONE) doen dat door `ANTHROPIC_BASE_URL` op de eigen machine naar hun proxy te zetten — dan draait Claude Code's gereedschap op GLM, DeepSeek of Qwen. Dat is een lokale keuze van de eigenaar en een kwaliteitsruil; dit brein leunt op oordeel over merk, wet en geld. Deze remote omgeving blokkeerde zelfs een leestest naar een derde-partij-endpoint als *Traffic Redirection*.
2. **De grootste hefboom zit in dit brein zelf.** `current-state.md` is 46.284 tekens, ~12.900 tokens, en de SessionStart-hook injecteert hem **elke sessie** — ruim drie keer de T6-grens van 4.000. Elke turn draagt die bagage mee. De T6-alarm was al bindend; dit is de reden waarom hij de moeite is.
3. **Wat wél legitiem uitbesteed kan worden:** mechanisch werk zonder oordeel (alt-teksten voor 42 afbeeldingen, eerste vertaalslag van policies, samenvatten van ruwe bronnen vóór ingest) naar een gratis werkmodel via een eigen `tools/`-script. Voorwaarden: EU-gehost en AVG-conform (in de lijst: OVHcloud AI Endpoints, 12 RPM, anoniem), nooit klantdata, sleutel alleen in `.env` of `CLAUDE.local.md` (beide al in `.gitignore`), en nooit voor vault-bepalende beslissingen. Gratis lagen trainen vaak op invoer (Mistral vraagt er expliciet opt-in voor); dat is een governancekeuze van de eigenaar. Accounts roteren om limieten te omzeilen valt buiten wat dit brein bouwt.

Voor beeld en video bood de lijst niets nieuws op Seedance-niveau: Pollinations is beeld, FLUX Video Edit bewerkt bestaande clips, ComfyUI vraagt een eigen GPU. De JXP-trialroute uit [[aurelis-ravine-pipeline]] blijft de beste die er is.
