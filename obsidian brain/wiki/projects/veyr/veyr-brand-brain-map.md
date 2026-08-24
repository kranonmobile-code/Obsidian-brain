---
tags:
  - veyr
  - brand-brain
  - navigation
project_id: serhat-second-brain
knowledge_id: veyr-brand-brain-map
type: map
status: voorstel
confidence: derived
updated: 2026-08-24
fact_carrier: false
lookup: true
owner: Serhat
authority_for:
  - brand-brain-navigation-model
not_authority_for:
  - central-belief
  - target-audience
  - live-store-state
  - performance-data
---

# VEYR Brand Brain — workflowkaart, geen tweede waarheidboom

> [!abstract] Voorstel
> De aangeleverde Brand Brain-structuur is sterk als **workflow- en volledigheidskaart**. Zij wordt niet letterlijk als tientallen lege mappen gebouwd. Bestaande canonieke eigenaars blijven staan; deze kaart laat zien vanuit welke Brand Brain-lens je ze benadert en waar echte brondata nog ontbreekt.

Iedere VEYR-route erft eerst [[veyr-merkkern]]. De exacte status, doelgroep, bewijs- en livefeiten blijven in hun huidige eigenaar; deze pagina mag ze niet kopiëren.

## Waarom geen letterlijke folderboom

Een notitie kan tegelijk merkregel, quality gate en input voor briefing zijn. Drie fysieke kopieën zouden drie waarheden maken. Lege mappen geven bovendien een vals gevoel van volwassenheid: “Customer Reviews” bestaat pas wanneer er echte reviewreceipts, provenance, toestemming en een synthese-eigenaar zijn.

Daarom:

- folders organiseren stabiele eigenaars en projecten;
- wikilinks/frontmatter maken workflowviews;
- één feit heeft één owner;
- een nieuwe note ontstaat alleen bij een echte bron, herhaalde vraag of dakloze waarheid;
- performance- en externe-statevelden krijgen `verified_at`/refreshscope;
- ruwe klanttaal blijft immutable en persoonlijk identificeerbare data wordt geminimaliseerd.

## Vertaling van de Brand Brain-lanes

| Aangeleverde lane | Bestaande eerste route | Staat / ontbrekend werk |
|---|---|---|
| **The Brand** | [[veyr-merkkern]] · [[veyr-brand]] · [[veyr-store]] · [[veyr-materiaalbewijs]] · [[veyr-visuals]] | Sterk aanwezig. Identity, product/site, claims gates en visual vocabulary hebben eigenaars; category/market verdient later een eigen brongevoede synthese als onderzoek bestaat. |
| **The Customer** | [[veyr-doelgroep]] · ruwe input via [[sources]] | Doelgroep is beslist, maar er is nog geen duurzaam corpus voor reviews, ad comments, Reddit/forums, reputation of post-purchase surveys. Geen lege notes aanmaken. |
| **Personas** | [[veyr-doelgroep]] · voorstel [[veyr-zaevr]] · [[consument-psychologie]] | Persona- en journeywerk is gedeeltelijk. Voice of Customer, anti-language en self-echo-bias moeten uit echte klantbronnen komen, niet uit AI-parafrase. |
| **The Account** | [[current-state]] · [[veyr-growth]] · [[veyr-bereikplan]] · [[veyr-roadmap]] | Geen canonieke advertentieaccountdataset voor spend, fatigue, placements of demographics. Zodra accounts gekoppeld zijn: één meetowner met scoped freshness, geen cijfers op deze map. |
| **The Competition** | toekomstige immutable receipts → één concurrentiesynthese | Vrijwel ontbrekend. Eerst tracked set en onderzoeksvraag beslissen; daarna ad libraries, customer language en organic apart ophalen. Working thesis blijft derived en gedateerd. |
| **Audits** | [[current-state]] · [[veyr-state-verificatie-2026-08-18-22]] · [[veyr-store-audit-2026-08-07]] · [[brein-architectuur]] | Technische/store-audits bestaan. Weekly/biweekly/monthly/quarterly cadence pas invoeren waar bronrefresh dit rechtvaardigt; geen model laten draaien om een kalender te vullen. |
| **Open Loops** | [[hot]] · [[open-questions]] · [[decisions]] · lifecyclemetadata | De kern bestaat. Voeg later expliciete `hypothesis`, `validation_receipt` en `promotion_decision` toe wanneer een experiment echt wordt uitgevoerd. |
| **Strategy** | [[veyr-roadmap]] · [[veyr-growth]] · [[veyr-bereikplan]] · [[veyr-prijsarchitectuur]] · [[veyr-doelgroep]] · [[veyr-content]] | Sterk aanwezig; creator/talent strategy is nog geen eigen owner omdat de bronbasis ontbreekt. |
| **Ideation** | [[creatieve-regie]] · [[veyr-concepten]] · [[veyr-contentformule]] | Cold pass en wildcard passen in creatieve regie. Customer/organic/old-ads lanes mogen pas hun bronnen inbrengen nadat provenance en rechten zijn geregistreerd. |
| **Evaluation** | [[veyr-risicoladder]] · [[veyr-vertrouwensladder]] · [[veyr-materiaalbewijs]] · [[decisions]] | Evidence strength en brand/roadmap fit bestaan verspreid. Een ranked shortlist hoort per sprint als besluitartefact, niet als permanente universele scorebank. |
| **Briefing** | [[veyr-content]] · [[veyr-contentformule]] · [[veyr-shotbibliotheek]] · [[veyr-seedance-recepten]] | Concept- en shotrichting bestaan. Voeg pas een template toe wanneer twee of meer echte briefs hetzelfde schema gebruiken. |
| **Hooks & Scripts** | [[veyr-contentformule]] · [[veyr-content]] · [[veyr-brand]] | Hookformats, psychologie, scriptproces en voice hebben routes. “AI writing tells” hoort als quality-check in een herbruikbare copytemplate wanneer concrete fouten zijn verzameld. |
| **AI Creative** | [[veyr-visuals]] · [[productfotografie]] · [[veyr-seedance]] · [[veyr-seedance-recepten]] · [[video-montage]] | Sterk aanwezig. Prompts en outputs erven productfidelity, bronrechten, gekozen status en publicatiepoort. ComfyUI kan later worker zijn, nooit canonwriter. |
| **Iteration** | [[veyr-concepten]] · [[veyr-shotbibliotheek]] · toekomstige performance receipts | Technieken als hook/angle/format swap zijn zinvol, maar “welke ad verdient iteratie” vereist echte, verse performance-data. |
| **Quality Gates** | [[creatieve-regie]] · [[veyr-brand]] · [[veyr-materiaalbewijs]] · [[sources]] · [[werkwijze]] | Grounding, voice, brand lens en source receipts zijn aanwezig als beleid. Onafhankelijke reviewerrollen kunnen later boven op dezelfde eigenaars draaien. |
| **The Brain Runs Itself** | [[brein-architectuur]] · [[github-ai-samenwerking]] · `tools/brain-check.ps1` · `tools/brain-context.py` | Meten/routeren is geautomatiseerd; betekeniswijziging blijft gated. Dream/harvest/self-improve mag voorstellen doen, nooit zelfstandig canon of storefront publiceren. |
| **The Factory** | [[werkwijze]] · `AGENTS.md` · `.agents/skills/` · templates zodra bewezen | Het vendor-neutrale contract is de factorykern. Multi-brand propagation komt pas nadat één VEYR-workflow herhaalbaar, getest en zonder merkfeiten in het systeemcontract is. |

## Grootste echte gaten

| Prioriteit | Ontbrekende eigenaar/data | Eerste veilige stap | Promotion gate |
|---|---|---|---|
| 1 | Voice of Customer | Echte reviews/support/ad comments exporteren met bron, datum, kanaal en privacyminimalisatie | Mens controleert representativiteit en identificeerbare data |
| 2 | Accountperformance | Read-only export van spend, creative, placement en outcome naar één gedateerde snapshot | Cijfers herverifiëren; geen campagnewijziging zonder aparte opdracht |
| 3 | Concurrentenset | Serhat kiest tracked set en onderzoeksvragen; daarna publieke receipts | Thesis blijft `voorstel` tot evidence review |
| 4 | Hypothese/validatie-objecten | Eén echte campagnepilot vastleggen als hypothese → test → resultaat → besluit | Alleen besluit promoveert strategie; mislukte wegen blijven zichtbaar |
| 5 | Brief- en iteratietemplates | Twee echte sprints vergelijken en alleen stabiele velden templatiseren | Template verandert geen merkkern of claimbeleid |

## Minimale nieuwe metadata — pas bij gebruik

Geen vaultbrede migratie uitvoeren voordat een view of tool dit werkelijk nodig heeft. Voor nieuwe workflowartefacten volstaat:

```yaml
brand_brain_lane: customer | account | competition | ideation | evaluation
depends_on:
  - knowledge-id
derived_from:
  - source-id
refresh_by: 2026-09-01
promotion_status: hypothesis | validated | rejected | promoted
```

`status` blijft de bestaande levenscyclus volgen. Een latere schemawijziging kan kennisgeldigheid en uitvoering verder splitsen, maar alleen met migratiescript, checks en een expliciet besluit.

## Werkloop per creatieve sprint

```text
verse brand/customer/accountcontext
  → open loop + hypothese
  → onafhankelijke ideation lanes
  → evidence- en brandbeoordeling
  → ranked shortlist + roads not taken
  → brief + productie
  → grounding/voice/brand/source gates
  → publicatiebesluit
  → performance receipt
  → iteratie of verwerping
  → duurzame les naar exact één owner
```

Zonder verse accountdata stopt de loop na productie/evaluatie en mag hij geen performanceconclusie verzinnen.

## Beslispunt

Dit document is `voorstel`: de navigatie kan nu al worden gebruikt, maar nieuwe customer-, account- en competitionowners worden pas aangemaakt bij echte ingest. Serhat hoeft dus geen zeventig lege folders te onderhouden om toch dezelfde Brand Brain-dekking te krijgen.
