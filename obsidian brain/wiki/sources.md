---
tags: [core, sources]
project_id: serhat-second-brain
knowledge_id: core-sources
type: source-register
status: current
updated: 2026-08-24
fact_carrier: false
lookup: true
owner: Serhat
---

# 📚 Bronnenregister (ruwe bronnen — immutabel)

> Laag 1 van het brein (Karpathy's LLM Wiki-patroon, zie [[karpathy-llm-wiki]]): ruwe bronnen worden **gelezen, nooit gewijzigd**. De wiki ([[index]]) is de gedistilleerde laag; AGENTS.md en CLAUDE.md vormen het schema. Nieuwe bron? → ingest-workflow in [[werkwijze]] volgen en hier registreren.

## In de vault (`sources/`)
| Bron | Wat | Verwerkt in |
|---|---|---|
| [[github-sync-verification-2026-08-24]] | Gesaneerde immutable receipt van de eerste private-GitHubsync: remote rootinspectie, reconciliatiecommits, PR #1, CI-resultaten, bytegelijke remote tree, clean-clonepreflight en de GitHub-API-respons over branch protection. Geen credentialinhoud opgeslagen | [[current-state]] · [[hot]] · [[github-ai-samenwerking]] |
| [[ai-brain-repository-audit-2026-08-24]] | Gedateerde receipt van Serhats GitHub/Brand Brain-opdracht, screenshots, Parker-audit, publieke starslijst en officiële Codex/Claude/OpenCode/Git-documentatie. Repositoryclaims blijven bronclaims; Parker is niet geïnstalleerd en er zijn geen Parker-code, prompts of templates overgenomen | [[github-ai-samenwerking]] · [[veyr-brand-brain-map]] · [[brein-architectuur]] |
| [[karpathy-llm-wiki]] | Karpathy's LLM Wiki-gist — methodologie van dit brein | CLAUDE.md, [[werkwijze]], [[log]], deze pagina |
| [[zaevr-persona-2026-08-13]] | Personavoorstel “Zaevr” (13-08 door Serhat gedeeld, geschreven door een ander AI-model). **Voorstel, geen beslissing.** | [[veyr-zaevr]] · [[veyr-brand]] · [[veyr-visuals]] |
| `sources/veyr/2026-03-30-bacl-reach-tennis-chain-2602R48448E.pdf` (origineel) · `sources/veyr-bacl-testreport-2602R48448E/` (9 afgeleide paginarenders) | **Geaccrediteerd labrapport BACL, 30-03-2026** — REACH Annex XVII op tennisketting-producten van Shenzhen Star Artcrafts: nikkelafgifte (EN 1811:2023), lood en cadmium. Gevonden 18-08 in `tmp/` van de projectroot, tot dan ongeregistreerd. De PDF is de canonieke immutable receipt; PNG's zijn alleen visuele renders | [[veyr-materiaalbewijs]] — het enige derdenbewijs dat we over materiaal bezitten |
| [[nachtwinkel-mastercontext-2026-08-03]] | Latere Nachtwinkel-synthese met VAST/WERKBASELINE/OPEN-statussen. **Provenancecorrectie 14-08:** eerder onterecht “Markdown-extractie van het HTML-bestand ernaast” genoemd. Dat HTML-bestand lijkt een oudere commerce-demo en bevat niet aantoonbaar dezelfde tycoon-synthese; de oorspronkelijke herkomst van de Markdown blijft onbevestigd. | [[nachtwinkel]] · [[nachtwinkel-game]] · [[open-questions]] |
| `sources/nachtwinkel-mastercontext-2026-08-03.html` | 844 KB HTML-bestand dat naast de Markdown-mastercontext in de vault ligt. **Provenancecorrectie 14-08:** het is géén aantoonbare bron van die Markdown; het lijkt een oudere commerce-demo. Geregistreerd op 2026-08-24 omdat het als enige bronbestand niet in dit register stond. Verwerkt in: geen enkele wiki-notitie | [[nachtwinkel]] · [[open-questions]] |
| [[jakubantalik-libraries-2026-08-22]] | Jakub Antalik’s **Libraries**-repo, vastgepind op commit `cdbcf43…` en MIT-gelicentieerd. De relevante Thinking Orbs- en Border Beam-bronnen zijn als immutable bronmanifest vastgelegd. | [[veyr-store]] · Shopify-draft assets `veyr-thinking-orb.js` en `veyr-jakub-antalik-mit-notice.txt` |
| `sources/veyr-brand-belief-transcript-2026-08-22.txt` · source-ID `veyr-brand-belief-transcript-2026-08-22` | Door Serhat gedeeld transcript over lens, tegenstander, symbool, ritueel, taal en leider als mechanismen voor merkbinding. **Bronbeweringen en genoemde studies zijn niet onafhankelijk geverifieerd; manipulatieve cultretoriek is waarschuwing, geen instructie.** Ruwe tekst blijft immutable | [[merkbinding]] · [[veyr-merkkern]] · [[veyr-merkdoctrine]] |
| `sources/veyr-feeling-first-brief-2026-08-22.jpg` · source-ID `veyr-feeling-first-brief-2026-08-22` | Door Serhat gedeelde productiekaart: audience, story, length, format en vooral feeling; gevoel bestuurt editritme, geluid, kleur/stijl, energie en momenten om op te blijven. Ruw beeld blijft immutable | [[merkbinding]] · [[veyr-merkkern]] · [[creatieve-regie]] |
| `assets/veyr-intro-zaevr-2026-08-22/` · source-ID `veyr-intro-zaevr-keyframes-2026-08-22` | Productiepakket voor de door Serhat op 22-08 gekozen 15s-site-intro: Foto 3–7 als eigenaarreferenties, 8 nieuwe afgeleide keyframes, chronologische 1080×1920-set, zwart aansluitframe, contactsheet en Seedance 2.5-regie. Afbeeldingen blijven versieerbaar als productie-output; de originele aangeleverde chatbestanden zijn niet overschreven | [[veyr-visuals]] · [[decisions]] · [[hot]] |
| `assets/visuals/aurelis-carousel/references/` · source-ID `veyr-aurelis-ball-court-references-2026-08-24` | Tien ongewijzigde door Serhat aangeleverde beelden voor de AURELIS “Ball Court”-selector: één drape-inspiratie, zeven product-/kleurvarianten, één logo-intentiereferentie en één theater-/spotlightreferentie. De stabiel hernoemde JPG's zijn de immutable receipts; keyframes, prompt en contact sheet ernaast zijn afgeleide productie-output | [[veyr-visuals]] · [[decisions]] · `assets/visuals/aurelis-carousel/README.md` |
| `assets/visuals/veyr-category-rail/bron/2026-12-13-*.jpg` · source-ID `veyr-signature-2d-juwelen-2026-12-13` | Vier ongewijzigde door Serhat aangeleverde juweelrenders op studiozwart (Open Band Ring 4 MM en Bold Open Band Ring 8 MM als goud/zilver-duo, Rubycrab Silver Bracelet, Claddagh Ring als duo), gekoppeld aan de producthandles via de productfoto's. Zijn zonsondergangreferentie van dezelfde dag is niet opgeslagen (herkomst onbekend); alleen de acht gemeten kleurstops staan in de waterpatch | Uitsnedes via `tools/cutout-2d-20261213.py` → Shopify Files → signature-rail in draft `211644678478`; zie [[current-state]] en [[log]] |
| `assets/visuals/aurelis-3d/bron/2026-12-16-sluiting-21..28.jpg` · source-ID `veyr-aurelis-sluiting-fotos-2026-12-16` | Acht ongewijzigde foto's van de echte AURELIS-sluiting, op 16-12 door Serhat aangeleverd: open, dicht, binnenkant, buitenkant en zijkant. Ze tonen een vouwsluiting met twee kastjes, een gepolijste klep met krasjes en een opgerold scharnier, en pennen met bolle koppen. Het stempeltje op de klep is onleesbaar. | AURELIS 3D v20: `assets/visuals/aurelis-3d/web/patches/v20-sluiting-v6.patch` (README-sectie), [[current-state]] |
| `assets/visuals/aurelis-3d/bron/2026-12-17-sluiting-29..33.jpg` · source-ID `veyr-aurelis-sluiting-fotos-2026-12-17` | Vijf ongewijzigde foto's van dezelfde echte sluiting, op 17-12 door Serhat aangeleverd bij zijn correctie “het is 1 kant die de andere omringt” (volgorde = tijdstempel van de WhatsApp-bestanden, 12.12.38 en 12.12.39). Ze tonen de klep open op de draad van één raam en het andere raam leeg. | AURELIS 3D v22: `assets/visuals/aurelis-3d/web/patches/v22-sluiting-v9-decor-v8.patch`, [[current-state]] |

## Op schijf (buiten de vault)

Absolute machinepaden staan alleen in het lokale, genegeerde `CLAUDE.local.md`. Duurzame notities gebruiken onderstaande source-ID’s.

| Bron | Source-ID | Wat | Verwerkt in |
|---|---|---|---|
| Vorige Nachtwinkel-app (v5) | `nachtwinkel-app-v5` | Eerdere commerce-app-build (zwart/lime-neon): NW-maanlogo, uren-marquee, zoekbalk, banners en categorietegels. Merkfoto’s niet voor de game hergebruiken. | [[nachtwinkel]] |
| Fullfiz-catalogus | `fullfiz-catalog-25` | ±158 SKU's + 48 sets, embedded productfoto's (⚠️ geleend van andere merken — nooit publiek) | [[veyr-catalog]] |
| Shopify theme-workspace | `veyr-theme-workspace` | Theme-bestanden, keyframes, filmprompts en logo-bronnen | [[veyr-visuals]] · [[veyr-content]] · [[veyr-store]] |
| Nieuw embleem (origineel) | `veyr-logo-original` | Logo sinds rebranding 2026-08-03; portable kopieën staan in `assets/brand/` | [[veyr-brand]] |
| Campagne-zip 13-08 | `veyr-campaign-zip-2026-08-13` | 31 door Serhat als VEYR-eigen bevestigde campagnebeelden; inventaris in [[INVENTARIS]] | [[veyr-visuals]] · [[veyr-store]] |
| Ringanimatieframes | `veyr-ring-animation-frames` | Vijf horizontale animatiestrips gebruikt voor geïsoleerde ringanimaties | [[veyr-visuals]] |
| Rope-chain-referentie | `veyr-rope-chain-reference` | Goud/zilver-ropeketting gebruikt om een transparante herhaalstrip te bouwen | [[veyr-visuals]] |
| Butterfly-loop-master | `veyr-butterfly-loop-master` | Goedgekeurde lokale 4K-master en nabije afgekeurde iteraties | [[veyr-visuals]] |
| Brand-keyframes | `veyr-brand-keyframes` | Lokale keyframe-sets en bijbehorende filmrecepten | [[veyr-content]] · [[veyr-visuals]] |
| AURELIS-sluitingsvideo 16-12 | `veyr-aurelis-sluiting-video-2026-12-16` | Video van 78 s (576 × 1024) van de echte sluiting, die opent en sluit, door Serhat aangeleverd. Samen met de foto's de basis voor sluiting v6 | AURELIS 3D v20 |
| AURELIS-sluitingsvideo 17-12 | `veyr-aurelis-sluiting-video-2026-12-17` | Tweede video van de echte sluiting, door Serhat aangeleverd bij zijn correctie van 17-12. Samen met de video van 16-12 en de foto's 21-33 de basis voor sluiting v9 | AURELIS 3D v22 |
| Moodboard | Serhat's Pinterest-boards (screenshots gedeeld 2026-08-03) | Visuele DNA: gewikkelde figuur, vlinders, panters, slangen, rood | [[veyr-visuals]] |
| VEYR master-brief | Gedeeld in chat 2026-08-03 (geen bestand) | Richtinggevende merkbrief — "korreltje zand" ([[decisions]]) | [[veyr-brand]], [[veyr-visuals]], [[veyr-content]], [[veyr-store]] |

## Vervangen richtingsbronnen (april 2026) — geoogst 18-08

> [!danger] Lezen als geschiedenis, nooit als bewijs
> Deze bronnen lagen buiten de vault en waren nergens geregistreerd; ze zijn op 18-08 gevonden bij de schijfopruiming, geoogst en daarna naar `_OPRUIMEN-2026-08-18\` verplaatst. Ze beschrijven een **merkrichting die op 2026-08-03 is vervangen** door de rebranding. Hun claimlijst was later bewijsgeblokkeerd en is sinds Serhats risicoacceptatie van 22-08 deels opnieuw als exacte `owner_authorized` copy toegestaan; de aprilbron zelf bewijst nog steeds geen enkel productfeit.

| Bron | Source-ID | Wat | Wat ervan geoogst is |
|---|---|---|---|
| VEYR Style DNA & Prompt Pack (15-04) | `veyr-style-dna-2026-04-15` | Stijlbijbel + 10 promptshots + 6 Reel-recepten voor de Polished Serpentine | **Alleen productieritme** → [[productfotografie]] · **safe zones + muziek-eerst** → [[video-montage]] |
| VEYR AI Factory schema (03-04) | `veyr-ai-factory-2026-04-03` | `CLAUDE.md` van een eigen beeldpipeline: merkregels, kleurconversie goud→zilver, 10-stapsworkflow | Bevestigt onafhankelijk "niet upscalen vóór selectie" en "productgetrouwheid boven schoonheid"; **herkomstpoort** → [[productfotografie]] |
| VEYR Master Operating Manual (02-04) | `veyr-master-manual-2026-04-02` | 17 secties + herbruikbare instructieblokken: positionering, doelgroep, product-, site-, homepage-, PDP- en CRO-strategie, creatieve richting, AI-beeldrichting, open vragen | **Doelgroep 18–35** → [[veyr-doelgroep]] · **oorsprong van de claimregel** → hieronder |

> [!danger] Dit handboek is de bron van het trustprobleem
> Sectie 5 schrijft onder *"Material messaging (always use these)"* letterlijk voor: **Waterproof · Tarnish resistant · Premium stainless steel**. Dat is de herkomst van de claims die vandaag rood staan in [[current-state]] en die [[veyr-trust-remediation]] moet opruimen. Ze zijn nooit als aanname behandeld maar als huisstijlregel doorgegeven aan elke volgende opdracht — met "always use these" erbij.
>
> Dit is precies het mechanisme uit [[brein-architectuur]]: een onbewezen aanname die als schema wordt vastgelegd, plant zichzelf voort in élke afgeleide. Het handboek is daarmee historisch waardevol als *verklaring*, maar nooit een bewijsbron of automatische instructie. Alleen de exacte actuele eigenaarregel in [[veyr-brand]] kan copy autoriseren, met een afzonderlijke `unverified`/`contradicted` bewijsstatus.

### Herkomst Nachtwinkel-mastercontext — nieuwe aanwijzing 18-08

Bij de schijfopruiming lag `Documents\preview.md` (40.558 bytes, opgeslagen **2026-08-06 15:26**): een vrijwel identieke tweeling van [[nachtwinkel-mastercontext-2026-08-03]] (40.702 bytes, **15:51** dezelfde dag). Het verschil zit vrijwel volledig in regels die de vaultversie *extra* heeft, waaronder de provenance-kopregel zelf.

Dat maakt de volgorde aannemelijk: `preview.md` is de kale export, de vaultkopie is diezelfde tekst plus kop en kleine redactie. Het **bevestigt niet** dat de tekst uit `nachtwinkel-herentals_1.html` komt — die claim blijft ingetrokken. Het versmalt de vraag wel: gezocht wordt nu naar wat `preview.md` heeft voortgebracht, niet naar wat de vaultkopie heeft voortgebracht. Zie [[open-questions]].

**Drie redenen waarom de richting zelf niet is overgenomen:**

1. **Ze spreken elkaar tegen.** De Style DNA maakt *amber golden hour* de handtekening ("70% zwart, 20% huid, 10% zilver+amber"); het AI-Factory-schema uit dezelfde maand verbiedt letterlijk *"no warm or golden tones"*. Twee aprilbronnen, tegengestelde lichtregel.
2. **Beide zijn vervangen door de rebranding van 03-08.** De aprilwereld is *American Psycho / Sopranos / yacht / Porsche / getaande huid*. De huidige wereld is de Gewikkelde Figuur, scharlakenrode vlinders, panter en slang — zie [[veyr-brand]] en [[veyr-visuals]]. Dat is geen accentverschil maar een ander merk.
3. **De claims bleken nooit bewijs te hebben.** *316L · waterproof · tarnish resistant · €24,99* staan er als feit, met een shot en een Reel die waterdichtheid als bewijs verkopen. Serhat heeft een deel van die exacte copy op 22-08 als zakelijke risicoacceptatie vrijgegeven ([[veyr-brand]], [[decisions]]); de bron blijft ongeschikt om de producteigenschap als `verified` te registreren.

Wat wél overeind bleef, is opvallend: *handen als onderwerp in plaats van gezichten* stond al in april en staat nu als merkcode in [[veyr-brand]]. Twee onafhankelijke rondes kwamen op dezelfde compositieregel uit.

## Beperkte lokale herstelbronnen

> [!warning] Niet automatisch ingesten of exporteren
> Deze bronnen bestaan alleen lokaal. Absolute paden staan uitsluitend in het genegeerde `CLAUDE.local.md`. Gebruik ze alleen voor herstel/vergelijking of een expliciete policy-/identiteitstaak; kopieer geen concrete privéwaarden naar de portable vault of rechtstreeks naar een publicatie.

| Bron | Source-ID | Classificatie | Gebruik |
|---|---|---|---|
| Pre-migratieback-up kennisarchitectuur | `memory-architecture-backup-2026-08-14` | `restricted-local-recovery` | Herstel of vergelijking met de stand vóór de canonical reset |
| Historische private VEYR-policybron | `veyr-private-policy-source-2026-08-13` | `restricted-local-private` | Alleen bij expliciet policy-/identiteitswerk; eerst tegen beveiligde admin en juridische/operationele werkelijkheid verifiëren |
| Shopify-productback-up vóór SEO-run | `shopify-products-backup-2026-08-12` | `restricted-local-recovery` | Blijft lokaal en buiten Git; de duurzame SEO-lessen en historische uitvoering staan in [[veyr-seo]] |

## Externe documentatie (gelezen 13-08-2026)
| Bron | Wat | Verwerkt in |
|---|---|---|
| **Dreamina Seedance 2.5 Prompt Writing Guide** — `bytedance.larkoffice.com/docx/A88jd0B47oAd8zxWp5ycZFMfnxh` (gew. 12-08) · publieke mirror `docs.byteplus.com/en/docs/ModelArk/2607689` (gew. 11-08) | Officiële promptgids: taaktypes, locked/unlocked-parameters, referentiebinding, timestamps, cameralaag, blockouts, storyboards, editing/extension. **De Lark-versie vereist login; de BytePlus-mirror is publiek en rendert volledig** | [[seedance-2-5]], [[veyr-seedance]] |
| **【Dreamina】Seedance 2.5 User Guide** — `bytedance.larkoffice.com/wiki/NjnWwvf4BiFYFLk2RzrcEgaunGf` (gew. 10-08) | Dreamina-UI-gids: parameterlimieten 2.0 vs 2.5, de vier-modulestructuur voor 30s, de echte-mensen-formule, overgangencatalogus, Smart Edit / Edit with marks, Clay Renderer. Lezen via browser (lazy-loaded, per sectie) | [[seedance-2-5]], [[veyr-seedance]] |

## Externe juridische/technische referenties (gelezen 22-08-2026)

| Bron | Wat | Verwerkt in |
|---|---|---|
| [Europese Commissie — analyse van edelmetaalfijnheid](https://ec.europa.eu/docsroom/documents/5806/attachments/1/translations/en/renditions/native) | Technische referentie: 18 karaat staat voor 75% goud / fijnheid 750. Gebruikt om kaal `18K Gold` te onderscheiden van een coating-/finishomschrijving | [[veyr-most-worn-quick-add-plan]] |
| [Richtlijn 2005/29/EG, art. 6](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32005L0029) | Officiële EU-bron: misleidingsbeoordeling omvat onder meer samenstelling, voordelen, geschiktheid voor gebruik en te verwachten resultaten als hoofdkenmerken van een product | [[veyr-most-worn-quick-add-plan]] · [[decisions]] |

## Gebundelde third-party skills

| Bron | Wat | Verwerkt in |
|---|---|---|
| [`github.com/kepano/obsidian-skills`](https://github.com/kepano/obsidian-skills) | Bron van de gebundelde Obsidian-format skills onder `.claude/skills/`; MIT-licentie en provenance staan in root `THIRD_PARTY_NOTICES.md`. De exacte commit van de lokale kopie was niet vastgelegd; upstream HEAD bij hercontrole 24-08 was `a1dc48e…` | Claude-adapter en portable Markdown-/Canvas-/Basesconventies |

## Externe repo's (gelezen als referentie, niet 1-op-1 overgenomen)
| Bron | Wat | Verwerkt in |
|---|---|---|
| `github.com/lwmxiaobei/yt-dlp-skill` | yt-dlp agent-skill (13-08 gelezen). Structuur overgenomen, scripts herschreven: origineel is macOS/Linux-only en mist `--ffmpeg-location` + JS-runtime | `~/.claude/skills/yt-dlp/`, [[video-analyse]] |
| `github.com/ychoi-kr/claude-ffmpeg-skill` | ffmpeg-receptenskill (13-08 gelezen). Recepten overgenomen en Windows-correct gemaakt (geen `brew`, geen process substitution); frame-/vision-pipeline zelf toegevoegd | `~/.claude/skills/ffmpeg/`, [[video-analyse]] |

## Live systemen (via MCP, alleen-lezen als bron)
Shopify-admin (producten/orders/theme) · Higgsfield (generaties) · Obsidian REST (de vault zelf).
