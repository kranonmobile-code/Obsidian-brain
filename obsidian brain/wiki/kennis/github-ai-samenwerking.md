---
tags:
  - kennis
  - github
  - ai-collaboration
  - agent-harness
project_id: serhat-second-brain
knowledge_id: knowledge-github-ai-collaboration
type: architecture
status: current
confidence: derived-and-locally-tested
updated: 2026-08-25
verified_at: 2026-08-24T08:29:49+02:00
fact_carrier: false
lookup: true
owner: Serhat
authority_for:
  - multi-ai-collaboration
  - git-sync-architecture
  - agent-harness
  - repository-tool-selection
not_authority_for:
  - live-repository-state
  - live-store-state
---

# GitHub, meerdere AI's en het agent-harness

> [!success] Architectuurbesluit
> De **lokale Markdown-vault is de canonieke kennislaag**, Git is versiegeschiedenis en synchronisatietransport, en de private GitHub-repository is de gedeelde remote. Codex, Claude Code en OpenCode lezen dezelfde bestanden via dunne, native entrypoints. Geen betaald Parker MCP, graph database, vectorstore of permanent draaiende agent is nodig voor de huidige schaal.

De externe bronreceipt en repositorysnapshot staan in [[ai-brain-repository-audit-2026-08-24]]. De interne retrievaldiagnose en meetdrempels blijven eigendom van [[brein-architectuur]].

## Eén brein, vier verschillende graphs

Het woord “graph” dekt vier dingen die niet dezelfde waarheid mogen bezitten:

| Graph | Rol | Waar hij leeft | Waarheidsstatus |
|---|---|---|---|
| **Kennisgraph** | Eigenaars, bronnen, besluiten, contradicties en betekenisvolle wikilinks | Markdown in `obsidian brain/` + Git | **Canoniek** |
| **Retrievalgraph/index** | Snel kandidaten vinden en op status/authority rangschikken | `tools/brain-context.py`; later eventueel afgeleide BM25/hybride cache | Herbouwbaar, nooit canoniek |
| **Execution graph** | Taken, afhankelijkheden, checkpoints, retry/approval en receipts | Git-branch/PR + latere runmanifesten | Processtaat, geen bedrijfswaarheid |
| **Agent memory** | Tijdelijke hypothesen, scratchwerk en gesprekken | Sessies/worktrees/lokale cache | Vluchtig; alleen via ingest/writeback duurzaam |

Deze scheiding voorkomt dat een agent zijn eigen herinnering, een vectorhit of een half afgemaakte run als nieuw feit promoveert.

## Portable entrypoints

| Agent | Repo-entrypoint | Regel |
|---|---|---|
| Codex | `AGENTS.md` | Hoofdcontract aan de Git-root; directoryspecifieke aanvullingen mogen alleen lokaal verfijnen |
| Claude Code | `CLAUDE.md` → `@AGENTS.md` | Adapter bevat alleen Claude-specifieke startup/hookregels; kennisbeleid blijft één keer in `AGENTS.md` |
| OpenCode | `AGENTS.md` | Dezelfde hoofdregels; geen derde kopie van het contract |
| Obsidian | `obsidian brain/` | Menselijke editor en graphweergave, niet een aparte database |
| Externe projectskill | `skills-lock.json` → lokale `.agents/skills/open-edit/` | Git bewaart source/hash, niet de geïnstalleerde vendorkopie; `tools/setup-local-adapters.ps1` maakt uitsluitend voor Open Edit de genegeerde Claude-junction |

De SessionStart-hook injecteert alleen Current State en de deterministische healthsamenvatting. VEYR-kerncontext wordt **conditioneel** door de taskrouter geladen; zo lekt VEYR niet naar Nachtwinkel- of generieke taken.

## Cold start en retrieval

Iedere inhoudelijke sessie volgt hetzelfde korte pad:

```text
AGENTS.md
    ↓
Current State (alleen relevante verified_scope) → HOT
    ↓
tools/brain-context.py --query "<taak>"
    ↓
project/kernel → canonieke eigenaar → maximaal enkele supportnotities
```

Log, archief, ruwe bronnen en historical/replaced notes blijven standaard buiten de antwoordlaag. Een bron wordt alleen geopend voor provenance of ingest; een actuele externe toestand wordt opnieuw gemeten wanneer de taak die scope gebruikt.

### Waarom nu geen vector-RAG

De vault telt nog slechts tientallen levende notities, zit ruim onder de circa 200-notitietrigger en heeft al een geteste authority-aware router. De actuele telling hoort bij `tools/brain-check.py`, niet op deze niet-feitdragende architectuurpagina. Embeddings rangschikken nabijheid, niet besluitstatus, freshness, publicatiebevoegdheid of feitenmonopolie. Een vectorlaag over log, archief en verschillende lifecyclestatussen zou dus vooral zelfverzekerde jamming produceren.

Herzie retrieval pas wanneer één van deze triggers werkelijk afgaat:

- circa 200+ levende notities en aantoonbaar slechte recall met de golden queries;
- veel lange, homogene broncorpora die niet goed via eigenaars te navigeren zijn;
- een meetbare taakset waarop lexical routing faalt;
- beschikbare status-/authorityfilters en reproduceerbare retrieval-evals.

Eerste uitbreiding is dan lokale BM25/FTS over alleen levende notities. Vector/hybride retrieval blijft een herbouwbare cache met commit-SHA, chunkversie en filters; nooit een writer naar de vault.

## Harness: van opdracht tot veilige commit

```text
opdracht
  ↓
oriëntatie + authority-route + scope
  ↓
branch/worktree + expliciete acceptance criteria
  ↓
read-only workers ──→ staged bevindingen/artefacten
  ↓
verifier: bron, status, tests, privacy, diff
  ↓
menselijke gate bij betekenis, publicatie of andere externe bijwerking
  ↓
één writer per note/artefact
  ↓
commit → CI/preflight → receipt → merge
```

### Concurrencyregels

1. Eén agent is writer van een specifieke note of extern object.
2. Parallelle agents zijn standaard read-only onderzoekers/reviewers of werken in geïsoleerde worktrees.
3. Geen worker publiceert, pusht, koopt, verwijdert of muteert een live systeem uit zichzelf.
4. Een subagent levert bewijs en voorstel terug; de hoofdagent of aangewezen writer integreert na reread.
5. Persistence telt pas als de data na write/restart opnieuw kan worden gelezen; een succesvolle returncode alleen is geen bewijs.
6. Publisher is een aparte rol/gate. Dit volgt rechtstreeks uit de Ruflo-postmortemreceipt in [[ai-brain-repository-audit-2026-08-24]].

### Lokale en CI-poorten

- `python tools/brain-context.py --self-test` — golden-query regressie.
- `python tools/brain-check.py --json` — drift, freshness, linkroute en health; draait identiek op Windows, Linux, macOS en CI.
- `python tools/brain-git-audit.py --staged` — leest de exacte Git-indexblobs (niet de veranderlijke worktree) en controleert secrets, absolute machinepaden, ongewenste lokale data en de GitHub-objectlimiet.
- `python tools/brain-preflight.py --staged` — combineert de drie poorten voor de voorgenomen commit; `--tracked` is de schone-clone/CI-variant.
- `.github/workflows/brain-health.yml` — draait dezelfde fail-closed checks op iedere push naar main, pull request en merge queue zonder repositorywrite-token.
- Pull-requesttemplate — dwingt owner, bron, status, externe bijwerking en one-writercheck zichtbaar te maken.

De exacte staged/tracked-preflight weigert een worktree die van de index afwijkt en bewaakt de indextree gedurende de hele run. Daardoor kan een niet-gestagede reparatie geen kapotte of gevoelige staged commit groen laten lijken.

GitHub Actions bewijst alleen dat de repositoryversie door de checks komt. Het bewijst niet dat een storefrontwijziging live staat of dat een derdepartijclaim waar is.

## Git als synchronisatieprotocol

De buitenste projectmap is de Git-root, zodat het contract, adapters, tools, skills, app-prototype en geneste Obsidian-vault samen versieerbaar zijn.

Werkregels:

- `main` bevat alleen gereviewde, reproduceerbare kennis en code, en neemt wijzigingen **uitsluitend via een pull request** aan. Deze regel stond tot 25-08 alleen hier en in [[hot]] — twee plaatsen die een agent bij een content- of codeopdracht nooit opent. Zij staat nu ook in `AGENTS.md` onder *Change safety*, het enige bestand dat élke agent leest, en `tools/brain-preflight.py` weigert mechanisch op de default branch. Deze pagina blijft eigenaar van de rationale, niet van de bindende formulering;
- iedere betekenisvolle wijziging krijgt een kleine branch/commit en een beschrijvende receipt;
- eerst pull/fetch en conflicts inhoudelijk oplossen; nooit blind force-pushen;
- machinepaden en credentials staan uitsluitend in genegeerde lokale bestanden;
- canonieke kleine assets mogen in Git; renderintermediates, caches, duplicaat-zips en private operationele exports niet;
- Git LFS pas invoeren wanneer canonieke media dit werkelijk nodig maakt, niet preventief;
- remote auth blijft in Git Credential Manager/GitHub App, nooit in de vault.

De remote had volgens Serhats screenshot al één commit. Daarom moet de eerste gesynchroniseerde push de remote geschiedenis eerst ophalen en samenvoegen; een lokale eerste commit vervangt die geschiedenis niet.

## Ingest- en self-improvementloop

Een loop sluit alleen wanneer de kennis én de controle zijn bijgewerkt:

```text
bron ontvangen
  → immutable receipt + sources-register
  → synthese in exact één owner
  → contradicties/open vragen zichtbaar
  → router/golden test indien nieuw intent
  → beslis- of uitvoeringsgate
  → korte logreceipt
  → preflight
```

Self-improvement mag instructies aanpassen wanneer herhaalde, gedocumenteerde fouten een regel rechtvaardigen. Het mag geen eigenaarbesluit, bewijsstatus of publicatiebevoegdheid autonoom veranderen.

## Parker Brain: wat we wel en niet overnemen

De publieke Parker-methode illustreert een brand-brainmodel dat niet alleen uit een mapdump bestaat, maar refresh, open loops, grounding en menselijke promotion als herhaalbaar proces beschrijft. Die patronen zijn hierboven clean-room vertaald naar bestaande lokale mechanismen.

Niet overnemen:

- Parker-prompts, templates of code die onder PolyForm Noncommercial 1.0.0 vallen in het commerciële VEYR-brain kopiëren;
- de private MCP als noodzakelijke kennispoort;
- Claude-only orchestration als centrale standaard;
- een tweede remote memory die automatisch de vault overschrijft;
- plaintext tokenopslag of directe Git-writeback naar `main`.

Het lokale equivalent is transparanter: Markdown + Git + router + deterministische checks + expliciete approvals.

## Toolselectie uit de starred en dertigprojectenlijst

| Moment | Tool/patroon | Besluit |
|---|---|---|
| Nu | Bestaande router, Git, Obsidian, preflight | **Gebruiken; voldoende voor huidige schaal** |
| Nu | Ruflo/OpenHuman/Parker MCP/CrewAI | **Niet installeren**; alleen patroonstudie |
| Later, na concrete researchbelasting | GPT Researcher | Begrensde read-only pilot: loopback of geïsoleerde container, nooit publiek zonder eigen auth/netwerkgrens, MCP/commands allowlisten, secrets buiten Git en alleen staged researchoutput — nooit directe canonwrite |
| Later, bij veel webingest | Kies één van Firecrawl/Crawl4AI/Crawlee | Niet stapelen; robots, sitevoorwaarden en provenance verplicht |
| Later, bij herhaalde workflows | n8n of Activepieces | Alleen één bewezen handmatig proces automatiseren; approvals behouden |
| Later, bij grote documentingest | Unstructured | Parser, geen kennisowner |
| Later, bij prompt-/agentproductie | Promptfoo | Regressietests voor vaste taakset en injection-cases |
| Losse creatieve omgeving | ComfyUI | Localhost-only, gepinde release en alleen gepinde/allowlisted custom nodes; afzonderlijke worker, output door VEYR-QC en nooit canonwrite |
| Niet nodig | Khoj/Dify/OpenWebUI als tweede brain | Zou een tweede index/geheugen en extra syncgrens maken |
| Afwijzen | `free-claude-code`; Helios zonder duidelijke licentie | Onnodige credential/configcomplexiteit respectievelijk licentieonzekerheid |

De dertigprojectenlijst is dus een gereedschapskist, geen architectuur. Start pas een pilot wanneer een terugkerend proces, input/output, eigenaar, failure mode, budget en approval gate concreet zijn.

Een volledige Ruflo-init blijft bewust buiten scope: zij schrijft eigen Claude-/Ruflo-config, hooks, MCP- en daemonlagen in dezelfde surface waar dit repo-harness al eigenaar van is. De bruikbare patronen zijn in de lokale regels verwerkt zonder zo'n tweede orchestrator te activeren. GPT Researcher volgt bij een latere pilot zijn [officiële securitygrenzen](https://github.com/assafelovic/gpt-researcher/blob/master/SECURITY.md); ComfyUI volgt zijn [officiële securitybeleid](https://github.com/Comfy-Org/ComfyUI/blob/master/SECURITY.md).

## Gefaseerde uitbreiding

### Fase 0 — portable canon

Gitignore, privacy-audit, cross-agent entrypoints, routertests, CI en één lokale baselinecommit. **Afgerond op 24-08-2026.**

### Fase 1 — veilige samenwerking

Remote geschiedenis authenticeren en reconciliëren, PR-flow bewijzen en een hersteltest op een schone clone uitvoeren is **afgerond op 24-08-2026** via PR #1; actuele bewijsdrager: [[github-sync-verification-2026-08-24]]. GitHub branch protection is voor deze private repository op het huidige accountniveau niet beschikbaar (`403`), dus de PR-/groene-CI-gate blijft voorlopig procedureel. Fase 1 blijft alleen open voor Serhats keuze tussen een geschikt GitHub-plan of het bewust aanvaarden van die procedurele handhaving, en eventueel GitHub Issues als execution graph. Geen automatische canonwriteback.

### Fase 2 — ontbrekende Brand Brain-data

Echte customer-, account- en competitionbronnen één voor één ingesten met eigenaars en refresh-cadans. De kaart staat in [[veyr-brand-brain-map]].

### Fase 3 — begrensde workers

Eerst één researchworker en één verifier met vast input/outputcontract. Pas na evals mogen meer agents of automation volgen.

### Fase 4 — derived retrieval

BM25/hybride index uitsluitend wanneer schaal en golden-querymetingen dit aantoonbaar rechtvaardigen. Index moet volledig uit een Git-commit herbouwbaar zijn.

## Definitie van gezond

Het systeem is gezond wanneer een schone clone zonder lokale secrets de juiste owner vindt, de lifecycle correct bewaart, checks reproduceerbaar draaien, twee agents niet dezelfde note tegelijk schrijven, externe wijzigingen afzonderlijk worden goedgekeurd en iedere conclusie terug te voeren is op een bron, besluit of gedateerde meting.
