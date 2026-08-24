---
tags:
  - kennis
  - werkwijze
  - meta
project_id: serhat-second-brain
knowledge_id: knowledge-workflow
type: playbook
status: current
# Methodenotitie: beschrijft hoe het brein werkt en citeert vluchtige waarden
# alleen als VOORBEELD van drift. Bewert zelf geen enkel bedrijfsfeit.
fact_carrier: false
owner: Serhat
aliases:
  - Werkwijze
  - LLM Wiki-patroon
updated: 2026-08-14
---

# ⚙️ Werkwijze — hoe dit brein werkt

> [!abstract] Wat dit is
> De vaste manier van werken van Serhat + Claude (staande opdracht 2026-08-06, [[decisions]]; de Hard Rule “LLM Wiki-patroon” in CLAUDE.md). Gebaseerd op Karpathy's LLM Wiki-patroon (bron: [[karpathy-llm-wiki]]). AGENTS.md en CLAUDE.md bevatten de bindende regels; deze pagina is de uitgebreide handleiding.

## De drie lagen
| Laag | Wat | Regel |
|---|---|---|
| **1. Ruwe bronnen** (`sources/` + extern) | Documenten, catalogi, briefs, chats | **Immutabel** — lezen, nooit wijzigen. Register: [[sources]] |
| **2. Wiki** (`wiki/`) | Gedistilleerde, onderhouden kennis | Claude schrijft en onderhoudt alles; altijd gelinkt |
| **3. Schema** (`AGENTS.md` + `CLAUDE.md`, projectroot) | Stabiele lees-, verificatie- en gedragsregels | Evolueert mee bij structuurwijzigingen; bevat geen vluchtige storestatus |

## Bronklassen — wat moet worden bewezen en wat niet (18-08)

Niet elk feit heeft hetzelfde soort bewijs nodig. Ze door elkaar halen kost tijd en is ronduit vervelend voor Serhat: hij werd om bewijs gevraagd voor beslissingen die hij zelf neemt.

| Klasse | Voorbeelden | Bewijsregel |
|---|---|---|
| **Eigenaarsverklaring** | Retourtermijn, levertijd, prijsband, doelgroep, merkkoers, wat er wel/niet gepubliceerd wordt | **Serhats woord ís het feit.** Noteren met verklaringsdatum. Nooit om onderbouwing vragen, nooit als "onbevestigd" labelen |
| **Meetbare externe toestand** | Shopify-plan, voorraad, live storefronttekst, themestatus, ordercijfers | Hermeten tegen het live systeem. Verandert buiten ons om, dus veroudert |
| **Derdenfeit** | Materiaalsamenstelling, waterbestendigheid, leveranciersvoorraad, wetgeving | Vraagt extern bewijs (sample, document, bron). Hier ligt Hard Rule 1 |
| **Afgeleide analyse** | Marktcijfers, doelgroeplogica, conceptbeoordelingen | Bron + datum vermelden, herzien als er betere data is |

> [!warning] De grens die je niet mag laten vervagen
> Serhat beslist over **zijn** beleid, prijs, koers en publicatie — daar hoort geen tegenspraak of bewijsvraag bij. Maar hij kan niet namens een leverancier verklaren waar het metaal van gemaakt is. Een eigenaarsverklaring maakt een derdenfeit niet waar. Dat onderscheid is het enige waar pushback nog thuishoort.
>
> Uitvoering blijft ook dan gescheiden: `beslist` beleid dat nog niet op de site staat, is nog steeds niet `live-geverifieerd`.

## Feiteneigendom en drempels (18-08)

Volledige diagnose en meting: [[brein-architectuur]]. De harde regels die daaruit volgen:

- **Eén feit, één eigenaar.** Vluchtige feiten (plan, aantallen, prijzen, theme-ID's, termijnen, claims) staan in **precies één** notitie. Elke andere pagina **linkt** ernaar en herhaalt de waarde niet. Herhalen is hoe drift ontstaat: op 18-08 leefde het gemiddelde vluchtige feit in 8 notities, en stonden `Basic` en `Advanced` allebei in 12.
- **`fact_carrier: false`** in de frontmatter betekent: deze pagina *citeert* feiten als bewijs of waarschuwing en *beweert* ze niet. Diagnoses, bronregisters en tombstones dragen dit veld en tellen niet mee in de driftmeting.
- **`updated:` is verplicht** op elke feitendragende pagina. Zonder dat veld is de pagina niet citeerbaar als feitenbron.
- **Voetteksten verdienen een zin.** Een kale wikilink onder "Gerelateerd" zonder uitleg waarom, is ruis. Op 18-08 was 33% van alle graph-edges ceremonieel.
- **`tools/brain-check.ps1`** meet T1–T10 deterministisch, draait in de SessionStart-hook en kost nul API-tokens. Alarmen zijn geen suggestie: T1 en T2 blokkeren respectievelijk het citeren van een kopie en elke externe wijziging; T10 zegt dat er te lang niets gemáákt is.

> [!bug] Schrijfregel voor élk script dat de vault aanraakt (les 18-08)
> PowerShell 5.1 leest een bestand **zonder BOM** met de ANSI-codepage. De vaultnotities staan in UTF-8 zonder BOM. `Get-Content` gevolgd door `Set-Content -Encoding utf8` codeert daardoor élk accent, streepje en emoji dubbel — op 18-08 raakte zo in één commando 36 notities beschadigd.
>
> Daarom, zonder uitzondering:
> - Lezen met `[IO.File]::ReadAllText($p, [Text.Encoding]::UTF8)`, schrijven met `[IO.File]::WriteAllText($p, $s, (New-Object Text.UTF8Encoding($false)))`.
> - **PowerShell-scripts blijven pure ASCII.** Een letterlijk middenpunt of accent in de bron wordt bij het inlezen zelf al verminkt; gebruik `[char]0x00B7` of een `\uXXXX`-escape.
> - **Python-scripts hoeven dat niet.** Python 3 leest bronbestanden standaard als UTF-8 (PEP 3120), dus accenten in commentaar en strings zijn daar veilig. Ik paste de regel op 19-08 te breed toe; het onderscheid zit in de shell die het bestand leest, niet in het script.
> - Controleer met `@([IO.File]::ReadAllBytes($p) | Where-Object { $_ -gt 127 }).Count -eq 0`.
>
> Herstel is mogelijk zolang je het merkt: `tools/fix-encoding.ps1` draait de dubbele codering terug en slaat schone bestanden over.

## Sessie-ritueel
1. **Start:** [[current-state]] lezen en `verified_at` noteren → [[hot]] → [[index]] → alleen doorklikken wat de taak vraagt. Vóór je iets “verbetert”: [[decisions]] checken; vóór je aanneemt: [[open-questions]].
2. **Werken:** feiten die veranderen eerst verifiëren tegen live systemen (Shopify, Higgsfield, schijf) — de wiki kan achterlopen op de werkelijkheid.
3. **Afsluiten (verplicht bij significante acties):** nieuwe kennis → juiste pagina · beslissingen → [[decisions]] · actuele actie → [[hot]] · nieuw geverifieerd feit → [[current-state]] met bron/tijdstip · regel in [[log]].

## De vier workflows
### Ingest (nieuwe bron binnenkrijgen)
Lezen → kern **integreren** in bestaande pagina's (niet alleen samenvatten — óók contradicties met bestaande kennis flaggen) → [[index]] bijwerken → registreren in [[sources]] → regel in [[log]] (`type: ingest`). Statuslabels uit de bron overnemen waar die bestaan (VAST/WERKBASELINE/CONCEPT/OPEN/NIET DOEN — zie [[nachtwinkel]]).

### Query (vragen beantwoorden, analyses maken)
Waardevolle antwoorden worden **wiki-pagina's**, geen weggegooide chatgeschiedenis. Vuistregel: zou een volgende sessie dit antwoord opnieuw moeten uitzoeken? → pagina maken of bestaande aanvullen.

### Log (geschiedenis bewaren)
[[log]] is **append-only**, nieuwste onderaan, vast formaat `## [YYYY-MM-DD] type | titel` (types: setup / build / ingest / verify / decision / fix). [[hot]] bevat alléén NU (~20 regels), nooit geschiedenis.

### Lint (periodiek onderhoud, zeker na grote wijzigingen)
Checken en fixen: contradicties tussen pagina's · verouderde claims · wees-pagina's · kapotte interne links · ontbrekende pagina's · [[index]] ↔ schijf synchroon. **Bewezen middel:** verificatie-workflows met subagents (meerdere lenzen: fidelity / consistency / links / completeness + adversariële check per bevinding — zie [[log]] 2026-08-06: 20 subagents, 11 fixes).

## Schrijfconventies (Obsidian — volgens `.claude/skills/obsidian-markdown`)
- **Frontmatter** op elke pagina: minstens `tags` (YAML-lijst); bij belangrijke pagina's ook `updated:` en `aliases:`. Projectpagina's mogen `status:` dragen (actief/geparkeerd).
- **Wikilinks** voor alles binnen de vault (naam-gebaseerd — verhuizen van bestanden breekt niets zolang namen uniek blijven); gewone links alleen voor externe URL's.
- **Callouts** voor signaal: `> [!warning]` (risico), `> [!success]` (win), `> [!info]` (status), `> [!abstract]` (samenvatting bovenaan), `> [!tip]`. Spaarzaam — één per sectie max.
- **Obsidian-embeds** voor beelden uit `assets/`.
- Tabellen voor status/vergelijking; korte secties; élke pagina eindigt met "## Gerelateerd" + links (geen wezen in de graph).
- Bestandsnamen: kebab-case, Nederlands (behalve merktermen), datum in de naam alleen voor momentopnames (zoals [[veyr-store-audit-2026-08-07]]).

## Structuurregels
- Kernpagina's vlak in `wiki/` · duurzame projectoverstijgende kennis in `wiki/kennis/` · per project een map onder `wiki/projects/` met de hub gelijknamig aan de map.
- **Nooit hard deleten:** afgevoerde notities → `archief/` (met reden in [[log]]). Ruwe bronnen blijven altijd staan.
- Eén onderwerp = één pagina; wordt een sectie te groot → afsplitsen en linken (zoals [[nachtwinkel-game]] uit [[nachtwinkel]]).

## Gereedschap — skills
Twee lagen, allebei altijd actief:
- **Vault-skills** in `.claude/skills/` op de projectroot (kepano/obsidian-skills): `obsidian-markdown` (schrijfstandaard hierboven), `obsidian-bases`, `json-canvas`, `obsidian-cli`, `defuddle` (web→schone markdown bij ingest).
- **Design-skills** in `~/.claude/skills/` — user-level, dus actief in élk project (geïnstalleerd 2026-08-11, zie [[log]]). Kern is **`ui-ux-pro-max`**: een doorzoekbare database van 84 styles, 192 kleurpaletten, 74 font-pairings, 192 producttypes, 98 UX-richtlijnen, 16 GSAP-presets en 25 charttypes over 22 stacks. Meegeleverd: `design`, `design-system`, `ui-styling`, `brand`, `banner-design`, `slides`.

> [!tip] Wanneer inzetten
> Bij álles wat eruitziet, aanvoelt, beweegt of aangeklikt wordt — VEYR-pagina's, secties, kleur/typografie-keuzes, de nachtwinkel-app. Nooit gokken op smaak zolang er een onderbouwde regel voor bestaat. Niet inzetten voor pure backend-, data- of infrastructuurtaken.

Het zoekscript draait op Python (3.13, geïnstalleerd 2026-08-11):
```bash
python "$HOME/.claude/skills/ui-ux-pro-max/scripts/search.py" "<query>" --domain <style|color|typography|ux|product|chart|gsap|icons>
python "$HOME/.claude/skills/ui-ux-pro-max/scripts/search.py" "<query>" --design-system -p "VEYR"
```
Let op: `$HOME` en niet `~` — een tilde tussen aanhalingstekens expandeert in geen van beide shells.

## Front-end QC — écht kijken naar wat je bouwt (13-08)
Bij elke wijziging aan een pagina of sectie: níet alleen de code lezen, maar de pagina renderen op échte apparaatmaten en de DOM opmeten. Twee scripts staan onder source-ID `veyr-theme-workspace` in `tools/`; het lokale pad staat in `CLAUDE.local.md`:
```bash
# Chrome eerst headless starten met --remote-debugging-port=<poort>
node tools/shot.mjs <poort> <url> <uit.png> <cssBreedte> <cssHoogte> <mobile|desktop>
node tools/verify.mjs <poort> <url> <cssBreedte> <cssHoogte>   # console-errors, 404's, DOM-metingen
```
`shot.mjs` gebruikt CDP `Emulation.setDeviceMetricsOverride` en laadt de pagina twee keer, zodat de eenmalige intro-overlay al "gezien" is. `verify.mjs` geeft console-errors, mislukte requests en gemeten layout terug.

> [!warning] Val niet in deze val
> `chrome --headless --window-size=390,844 --screenshot` **liegt onder ~640 px**: de pagina wordt op een bredere layout gerenderd en daarna geschaald. Dat kostte 13-08 een halve ronde jagen op een "gat" onder de hero-knoppen dat op een echte telefoon niet bestond. Alleen CDP-emulatie geeft een eerlijke mobiele render.

Vaste checklist na een sectie-wijziging: rendert het op **390 / 820 / 1440 px** · 0 console-errors · geen 404's op eigen assets · `document.documentElement.scrollWidth == innerWidth` (geen horizontale overflow) · geen dubbele nodes als je markup verplaatst hebt · video/animatie speelt écht af (`!video.paused`) · en test desktop óók op een **korte** viewport (1440×760) — daar valt vaste-hoogte-layout als eerste om.

## Graph als menselijk navigatiemiddel

- De globale graph is een gekleurde landkaart; archief, assets, Index en Log zijn daar standaard alleen visueel gefilterd.
- Gebruik voor echt navigeren de **Local Graph op depth 1** rond [[current-state]], [[veyr]] of [[nachtwinkel]].
- Voeg alleen inhoudelijk betekenisvolle links toe. Een vollere graph is niet automatisch een beter brein.

## Denkstijl (hoe Claude hier redeneert — uit CLAUDE.md)
Thinking partner, geen generieke assistent: redeneren als revolutionair strateeg, analyseren als psycholoog ([[consument-psychologie]]), feedback als iemand die het werk voor het éérst ziet — fris, eerlijk, geen ja-knikken. Pushback waar geld, vertrouwen of merkkern op het spel staat; daarna beslist Serhat. Elke taak langs de deadline-lat (±2 sep 2026): draagt dit bij aan launch?
