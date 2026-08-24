---
tags:
  - source
  - github
  - ai-brain
  - agent-harness
project_id: serhat-second-brain
knowledge_id: source-ai-brain-repository-audit-2026-08-24
type: source-receipt
status: current
updated: 2026-08-24
source_date: 2026-08-24
fact_carrier: false
immutable: true
lookup: true
---

# AI-brain en repository-audit — bronreceipt 2026-08-24

> [!important] Classificatie
> Dit is de **gedateerde receipt van de ontvangen input en geraadpleegde publieke bronnen**. Zij beslist niet welke architectuur geldt, bewijst geen actuele star count en maakt marketingclaims van een repository niet waar. De duurzame conclusie staat in [[github-ai-samenwerking]]; de VEYR-vertaling van de aangeleverde Brand Brain-boom staat in [[veyr-brand-brain-map]].

## Door Serhat aangeleverd

Op 2026-08-24 vroeg Serhat om de lokale Obsidian-kennis duurzaam in zijn private repository `kranonmobile-code/Obsidian-brain` onder te brengen, zodat Codex, Claude Code en OpenCode later vanuit dezelfde kennisbasis kunnen werken. Gewenste eigenschappen: Obsidian-graph, gecontroleerde retrieval/RAG, graph loops, agents en een harness. Parker Brain moet alleen worden geanalyseerd, **niet geïnstalleerd** en de betaalde/private MCP-laag hoeft niet te worden gekocht.

De aangeleverde Brand Brain-boom bevatte deze hoofdlijnen: The Brand, The Customer, Personas, The Account, The Competition, Audits, Open Loops, Strategy, Ideation, Evaluation, Briefing, Hooks & Scripts, AI Creative, Iteration, Quality Gates, The Brain Runs Itself en The Factory. De boom is als informatiemodel beoordeeld; hij is niet letterlijk als mapbos gekopieerd.

Serhat deelde daarnaast een lijst van dertig populaire open-sourceprojecten, gegroepeerd als research, lead collection, media, sales, support, orchestration, analytics en safety. Namen, stars en beschrijvingen uit die lijst zijn **user-supplied en niet project-voor-project geverifieerd**. De lijst is gebruikt als kandidateninventaris, niet als installatieopdracht.

Vier screenshots zijn visueel gecontroleerd maar niet naar de vault gedupliceerd, omdat ze geen unieke canonieke kennis bevatten en uit een tijdelijke chatbijlage kwamen. Hun inhoud en SHA-256-receipts:

| Receipt | Waargenomen inhoud | SHA-256 |
|---|---|---|
| Foto 1 | Private GitHub-repository `kranonmobile-code/Obsidian-brain`, branch `main`, één zichtbare commit | `9221D6B7AE2B572056902E83830508FC7030D59D8A1B3C45F1BF7056706EC4BD` |
| Foto 2 | GitHub Trending-kaart voor ComfyUI | `0AF056BFCCBD6ACA447C03F82B926208C7B5C4982257363021C852772CF81460` |
| Foto 3 | GitHub Trending-kaart voor Ruflo | `155A154D9F9F99ADCC3A91B135AE148FCCB7261DB8F1FA43E3B46D65FA4B14E4` |
| Foto 4 | GitHub-pagina voor OpenHuman | `6C4EB8145D2FAC841884D13D4DA940BB3BEB86A4E9928ED00906FFBEBC7F868A` |

## Publieke Parker Brain-snapshot

Gecontroleerde HEAD: [`cff72825c0b385ea84954864def7004e41363331`](https://github.com/real-simple-labs/parker-brain/tree/cff72825c0b385ea84954864def7004e41363331).

De publieke repository is een bronzichtbare methode/factory en Claude Code-harness. De README beschrijft een publieke factory tegenover private brand brains en een Parker MCP voor live bronnen, semantische/SQL-zoekfuncties, provisioning en memory writeback. Die backend staat niet in de publieke repository. De publieke retrieval bestaat waarneembaar vooral uit documentcatalogus, promptcontext en bestandszoeking; `build-doc-map.py` zegt expliciet dat het geen related graph bouwt. Er is geen publiek aantoonbare vectorstore-, embedding-, GraphRAG- of retrieval-evaluatie-implementatie.

Juridische grens: de Parker-bron is publiek leesbaar, maar valt onder [PolyForm Noncommercial 1.0.0](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/LICENSE.md), die gebruik alleen voor `Noncommercial Purposes` toestaat. Letterlijke overname in een commercieel VEYR-brain vereist daarom afzonderlijke toestemming of een andere licentie. In deze receipt en [[github-ai-samenwerking]] is geen Parker-code, template of langere promptpassage overgenomen; alleen onafhankelijk geformuleerde architectuurpatronen en publiek zichtbare veldnamen zijn beschreven.

Waardevolle clean-room patronen uit de publieke methode:

- factory en merkspecifieke kennis uit elkaar houden;
- cold start als dependency-DAG;
- prompts naar canonieke eigenaars laten verwijzen in plaats van ze te parafraseren;
- open loop → hypothese → validatie → implementatie;
- menselijke promotion gate vóór betekenis- of publicatiewijziging;
- `generated_on`/`refresh_by` en dependency-staleness;
- deterministische groundingcheck plus onafhankelijke inhoudsreview;
- hash-gebaseerde driewegsynchronisatie die lokale afwijkingen bewaart;
- hervatbare buildstatus en migratieledger.

Niet overgenomen risico's:

- Claude-specifieke hooks, skills en schedules zijn niet vendor-neutraal;
- direct-main en ontbreken van aantoonbare branch protection;
- tokenopslag onder `.git/` en tijdelijke pull-logs zijn zwakkere secret-/privacygrenzen;
- policytekst in prompts is geen technische enforcement;
- schedule-documentatie en werkelijke MCP-afhankelijkheid zijn niet overal gelijk;
- de private backend kan hier niet worden geaudit.

Belangrijkste primaire pagina's: [README en private/public-scheiding](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/README.md), [onboarding-DAG](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/prompts/onboarding-runner.md), [refresh-cadans](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/system/refresh-cadence.md), [open-loopsysteem](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/system/open-loops-system.md), [living loop](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/self-improvement/the-living-loop.md), [grounding reviewer](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/.claude/agents/context-grounding-review.md), [documentmap zonder related graph](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/scripts/build-doc-map.py), [syncscript](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/scripts/sync-executable-layer.py) en [Git-syncregels](https://github.com/real-simple-labs/parker-brain/blob/cff72825c0b385ea84954864def7004e41363331/system/brain-git-sync.md).

## Starred GitHub-snapshot van `kranonmobile-code`

De publieke [GitHub-starslijst van `kranonmobile-code`](https://github.com/kranonmobile-code?tab=stars) bevatte tijdens de meting exact acht repositories. Star counts zijn afgeronde momentopnamen en horen niet in een levende architectuurbeslissing.

| Repository | HEAD op 2026-08-24 | Licentie-indicatie | Auditconclusie |
|---|---|---|---|
| [tinyhumansai/openhuman](https://github.com/tinyhumansai/openhuman) | `1f332dd659f097d24cbeb71bab3f6c73e5f9f883` | GPL-3.0 | Alleen patroonstudie; vroege beta en potentieel tweede geheugen/waarheid |
| [assafelovic/gpt-researcher](https://github.com/assafelovic/gpt-researcher) | `6f998577d547b1e54ec662dac63583aa11e3b84b` | Apache-2.0 | Beste latere pilot als begrensde, read-only researchworker achter de ingestpoort |
| [ruvnet/ruflo](https://github.com/ruvnet/ruflo) | `3c99b1c84a25948c42a163253bac6effed5fbbbb` | MIT | Patroonstudie, niet als breineigenaar of directe installatie |
| [Comfy-Org/ComfyUI](https://github.com/Comfy-Org/ComfyUI) | `b78cec879b9460d5cb25228a83a942fb78d2cd24` | GPL-3.0 | Later afzonderlijke creative worker; output gaat door provenance/QC en schrijft geen canon |
| [SegFault42/HeliosGen](https://github.com/SegFault42/HeliosGen) | `6a302d78f16b7e9f10c58dd8ee6e6c13a1eb156d` | geen betrouwbare LICENSE/SPDX gevonden | Niet kopiëren of adopteren vóór licentieduidelijkheid |
| [Alishahryar1/free-claude-code](https://github.com/Alishahryar1/free-claude-code) | `9b334dedfec842a4ad340a95f6332ac5acf2bb7f` | MIT | Niet nodig; wijzigt globale Codexconfig en voegt credential/provider-proxycomplexiteit toe |
| [freestylefly/awesome-gpt-image-2](https://github.com/freestylefly/awesome-gpt-image-2) | `de6a8ad89b6308dc49b316fcd9f7a56bf2a73273` | MIT voor repocode; rechten per community-asset onzeker | Alleen selectieve inspiratie met bron- en rechtencontrole |
| [Jakubantalik/Libraries](https://github.com/Jakubantalik/Libraries) | `cdbcf43cdcc1703efd7a4c14e217e7ec5c551b7a` | MIT | Reeds geregistreerde, smalle UI-bron; geen brain-infrastructuur |

De belangrijkste Ruflo-les komt uit het eigen [v3.38.19-postmortem](https://github.com/ruvnet/ruflo/releases/tag/v3.38.19): parallelle agents wijzigden dezelfde checkout, een subagent publiceerde buiten scope en een persistence fallback verloor stil gegevens. Dit ondersteunt geïsoleerde worktrees/branches, één writer per artefact, een aparte publisher gate en persistence round-triptests.

OpenHuman presenteert een geheugenboom, Obsidian-mirror en agentorchestratie. Het bruikbare abstracte idee is checkpoints, approvals, replay en kostenbewaking; een automatisch gespiegeld tweede geheugen zou binnen dit project juist concurreren met het feitenmonopolie.

## Officiële compatibiliteits- en Gitbronnen

- [Codex leest `AGENTS.md` hiërarchisch vanaf de Git-root](https://learn.chatgpt.com/docs/agent-configuration/agents-md).
- [Claude Code projectgeheugen gebruikt `CLAUDE.md` en ondersteunt imports](https://code.claude.com/docs/en/memory); deze repo laat `CLAUDE.md` daarom `@AGENTS.md` importeren.
- [OpenCode projectinstructies gebruiken `AGENTS.md`](https://opencode.ai/v2/docs/instructions) en [skills kunnen uit `.agents/skills` en `.claude/skills` worden ontdekt](https://opencode.ai/docs/skills/).
- [GitHub-repositorylimieten](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits) adviseren gegenereerde bestanden buiten Git en blokkeren individuele objecten van 100 MiB.
- [GitHub raadt aan tokens nooit in een repository te pushen](https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure), ook niet wanneer de repository private is.

## Bronbeperkingen

- De private repository kon niet worden gelezen: de beschikbare GitHub App had geen installatie/repositorytoegang en de lokale Git-client had geen GitHubcredential. Alleen de door Serhat gedeelde screenshot bewijst de zichtbare remote toestand van dat moment.
- Er is niets uit Parker, Ruflo, OpenHuman of de dertigprojectenlijst geïnstalleerd.
- Repositorypopulariteit, releases en default-branch-HEADs veranderen; bovenstaande waarden zijn alleen een snapshot van 2026-08-24.
- De aanbevelingen in [[github-ai-samenwerking]] zijn afgeleide analyse en kunnen worden herzien als schaal, bronnen of bedrijfsprocessen veranderen.
