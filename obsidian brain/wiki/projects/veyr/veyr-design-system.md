---
tags:
  - veyr
  - design
  - system
project_id: serhat-second-brain
knowledge_id: veyr-design-system
type: design-system
status: stale-needs-reconciliation
updated: 2026-08-22
owner: Serhat
---

# 🎨 VEYR Design System (Claude Design)

> [!danger] Historische visuele snapshot — niet autonoom doorvoeren
> De externe Claude Design-kaarten en deze samenvatting zijn op 09-08 opgebouwd. Ze zijn **geen bron voor actuele feiten, claims, policytekst of publicatiekeuzes** en moeten vóór nieuw theme-, mail- of storefrontwerk worden vergeleken met [[current-state]], [[decisions]], [[veyr-visuals]] en het werkelijk gekozen theme. De externe Design System-versie kan dezelfde oude waarden nog bevatten.

> [!info] Waar
> claude.ai/design → project **"Design System"** · id `bffb4185-1dff-426b-923d-21281d2cc50a` (eigendom Serhat, bewerkbaar).
> Gebouwd 2026-08-09 vanuit de toenmalige theme-code van [[veyr-store]]. Dat maakt het een bewijs van die ontwerpstand, niet de blijvende waarheid.

## Waarom dit bestaat
Een herbruikbare **visuele** basis buiten Shopify. Elke nieuwe pagina, mail, ad of app-scherm kan
de bruikbare primitives hieruit hernemen nadat ze met de actuele theme- en merkstand zijn verzoend.
De pagina bewaart dus ontwerpcontext; [[current-state]] en geverifieerde operationele bronnen winnen.

## Inhoud — 12 kaarten in 4 groepen

| Groep | Kaart | Wat erin staat |
|---|---|---|
| Foundations | `colors` | Historische kleurkaarten; opnieuw afstemmen op grafiet/zwart/zilver voor storefront, oxblood voor lifestyle en rood voor campagne |
| Foundations | `typography` | Eyebrow → H1 → H2 → body → button → micro, met exacte groottes/letterspatiëring; gradient-regel |
| Foundations | `surfaces` | 6 oppervlakken (section base, warm bar, panel, card rest/hover, media frame) + radius/border/motion/ritme |
| Components | `buttons` | Twee families: hero (vierkant, licht-eerst over media) en sectie (burgundy pill), plus circle + tekstlink |
| Components | `live-bar` | Desktop/mobiel/accent + countdown, rotatievolgorde, shimmer, progress |
| Components | `product-card` | 4 states (default, hover, geen korting, uitverkocht) met badge, prijsanker, swatches |
| Components | `trust` | Alleen layout, iconen en toestanden; zichtbare cijfers en claims komen dynamisch uit een geverifieerde operationele bron |
| Components | `cards-content` | Benefit-row (rest+hover), lookbook-tile (rest+hover), review-card |
| Patterns | `hero` | Volledige anatomie desktop+mobiel + expliciete "never"-lijst (geen split, media altijd achtergrond) |
| Patterns | `page-flow` | De 10 homepage-secties met hun taak + sectiekop-varianten + ritmeregels |
| Brand | `imagery` | Huidige driedeling: product op ruwe zwarte leisteen, lifestyle met oxblood en rood-gedreven campagnewereld; details in [[veyr-visuals]] |
| Brand | `voice` | Positionering, traits, 5 voor/na-copyvoorbeelden, harde regels |

## Verankerde regels (uit [[decisions]])
- Hero = full-bleed media met tekst erover. Nooit splitsen, nooit media boven de tekst op mobiel.
- Beeld = fotorealistische cinematografie; **geen CGI/3D-render-look**. De oudere regel “geen fantasiedieren op de site” botst met de huidige luipaarddraft en blijft een expliciete publicatievraag in [[open-questions]].
- Zilver is de eerste swatch en defaultvariant **wanneer die variant werkelijk bestaat en beschikbaar is**.

## Claimscontract — altijd leidend boven de kaartcopy

| Zichtbaar element | Toegestane bron | Als die bron ontbreekt |
|---|---|---|
| Rating, reviewaantal, “verified” | Echte reviewrecords of een aantoonbaar reviewsysteem | Geen cijfer of verificatielabel tonen |
| Retourbeleid en -kosten | De geldende eigenaarswaarde uitsluitend via [[current-state]] plus juridisch/operationeel afgestemde policy | Placeholder in concept; niet publiceren |
| Verzenddekking, drempel, levertijd, tracking | Actuele Shopify-zones plus bevestigde fulfilmentafspraak | Niet als feit formuleren |
| Materiaal, waterbestendigheid, plating | `evidence_status` via [[veyr-materiaalbewijs]] óf de exacte owner-riskcopy via [[veyr-brand]] | Zonder bewijs niets als `verified` formuleren; de gedateerde exacte risicocopy blijft uitsluitend `owner_authorized` |
| Prijs en korting | Actuele Shopify-data plus geldige referentieprijsbasis | Geen handmatig vast cijfer in de designkaart |

> [!warning] Geen statische trustgetallen
> Oude waarden zoals reviewscore/-aantal of een verzenddrempel mogen niet uit deze pagina of het externe Design System worden gekopieerd. De geldende retourbeslissing staat uitsluitend in [[current-state]]; de volledige tekst en uitvoering moeten nog door de poort van [[veyr-policies-14d]] en [[veyr-trust-remediation]].


## Gemeten typografie — gemeten op het toenmalige MAIN-thema, 2026-08-21

> [!success] Dit is measurable external state, geen ontwerpkeuze
> De kaarten hierboven noemen geen fontnaam. Gemeten op 2026-08-21 in `config/settings_data.json` van het thema dat toen MAIN was. Dat thema is sinds 22-08 UNPUBLISHED; welk thema nu MAIN is staat uitsluitend in [[current-state]]. De fontwaarden hieronder zijn dus een meting van 21-08, geen bewijs van wat een bezoeker vandaag ziet:

| Rol | Waarde |
|---|---|
| Heading + accent | **Instrument Serif** 400 |
| Body + subheading | **Instrument Sans** 400 |
| Schaal | H1 72 · H2 48 · H3 32 · H4 24 · H5 18 · paragraaf 14 |
| Hoofdletters | `type_case_h2` en `type_case_h6` staan op `none` — geen geforceerde uppercase |
| Radius | card 10 · product 10 · variantknop 100 (pill) |

Beide families staan op Google Fonts. Dit sluit de vraag "wat is ons lettertype" met bewijs in plaats van smaak, en het bevestigt het verbod uit [[veyr-brand]] op gothic/fantasy/gaming/sci-fi fonts. De meting is houdbaar tot iemand het thema wijzigt.

## Onderhoud
Pas na een goedgekeurde, live-geverifieerde sitewijziging: de relevante kaart incrementeel bijwerken,
de externe Claude Design-versie controleren en de datum/status hier aanpassen. Een DesignSync-actie is
geen automatische waarheidssynchronisatie. Bron van de oude kaarten: scratchpad `veyr-ds/`; bij een
nieuwe sessie opnieuw opbouwen vanuit het gekozen theme en de actuele claimsbronnen.

## Gerelateerd
[[veyr-brand]] · [[veyr-store-audit-2026-08-07]]
