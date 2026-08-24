---
tags:
  - core
  - current-state
type: snapshot
project_id: serhat-second-brain
status: historical
snapshot_of: current-state
archived_at: 2026-08-14
updated: 2026-08-13
verified_at: 2026-08-13T15:45Z
owner: Serhat
fact_carrier: false
lookup: true
---

# 📍 CURRENT STATE — wat er nú echt is

> [!warning] Historische momentopname
> Exacte toestand vóór de kennisarchitectuur-opruiming van 14-08. Niet gebruiken als actuele waarheid; lees [[current-state]].

> [!danger] Lees dit vóór [[hot]], en schrijf hier nooit een plan of een wens in
> Deze pagina bevat alléén feiten die op `verified_at` zijn nagemeten, met bron. Een regel zonder bron hoort hier niet. Als je iets verandert aan de winkel: kom hier terug en werk de regel bij, anders is de pagina binnen een dag weer fictie.

> [!info] Levenscyclus — gebruik deze woorden, niet "done"
> `idee` → `voorstel` → `beslist` → `in-draft` → `gepubliceerd` → `live-geverifieerd` → `vervangen`
> **"Gedaan" bestaat niet.** Een storefront-wijziging is pas af bij `live-geverifieerd`: gezien in een schone browsersessie zonder preview-cookie.

## Shopify — gemeten 2026-08-13 15:45Z via Admin API

| Feit | Waarde | Status | Bron |
|---|---|---|---|
| Plan | **Advanced** | ⚠️ `conflicterend` — [[decisions]] 09-08 zegt "Basic, door Serhat omgezet". De API zegt al twee dagen Advanced. Kost ±€330/m extra | `shop.plan.displayName` |
| Orders | 1 (#1001) | `live-geverifieerd` | `ordersCount` |
| Actieve producten | **17** | `live-geverifieerd` — was 16; AURELIS is er sinds 12-08 bij | `productsCount status:active` |
| Drafts | 12 | `live-geverifieerd` | `productsCount status:draft` |
| **Live thema (MAIN)** | `201758441806` "Kopie van Kopie van VEYR Intro Experience…", laatst gewijzigd 12-08 | `gepubliceerd` | `themes(roles:[MAIN])` |
| Project 1 | `201344647502` | `in-draft` — niet gepubliceerd | idem |
| Luipaard-hero + USP-strip | `202036281678` | `in-draft` | idem |
| Reviews V2 + wordmark-hero | `202048012622` | `in-draft` | idem |

> [!warning] Alles wat sinds 08-08 gebouwd is, staat in een draft. Niets daarvan is live.
> De hero-loop, de USP-strip, Reviews V2, Live Bar 2.0, de 14-dagen-fixes — allemaal `in-draft`. De klant ziet nog steeds het thema van 8 augustus.

## Publieke storefront — gescand 2026-08-13 15:45Z (live HTML, geen preview)

| Onderwerp | Wat de klant nú ziet | Status |
|---|---|---|
| Reviews | Homepage: `1,200` ×4 · `4.9/5` ×2 · `verified review` ×4 · `Verified buyer` ×7 | 🔴 `live` en niet onderbouwd — er is **1** echte order |
| Materiaalclaims | Homepage: `316L` ×9 · `Waterproof` ×8 · `green mark` ×4 · `surgical` ×2. PDP ook `implant` ×2 | 🔴 `live` en onbevestigd — geen sample, geen leveranciersdocument |
| Retourtermijn | PDP toont **tegelijk** `60-day` ×4 én `14-day` ×3. Homepage `60-day` ×5. FAQ 14 dagen | 🔴 `live` en tegenstrijdig |
| Policy-placeholders | refund: `[jouw`, `[naam` · shipping: `[jouw` ×2, `[bedrag` · terms: `[jouw` | 🔴 `live` |
| "Worldwide shipping" | **Niet** op de live site — die claim zit alleen in de Project-1-draft | ⚪ `in-draft`, niet live |

> [!note] De productdata is schoon, het thema niet
> De claims-opruiming van 12-08 ([[veyr-seo]]) is écht uitgevoerd op de productbeschrijvingen. De claims die de klant ziet komen uit **theme-secties, snippets, footer en trust-blokken**. Status van die opruiming is dus `deels-uitgevoerd`, niet `gedaan`.

## ⛔ AURELIS Tennis Bracelet — 4 MM: actief en verkoopbaar zonder SKU

Aangemaakt 12-08 21:39Z, **status ACTIVE** (dus koopbaar, niet zoals eerder aangenomen een draft).

| Veld | Waarde |
|---|---|
| Varianten | 12 |
| **SKU** | **`null` op elke variant** — geen koppeling naar [[veyr-catalog]] of Fullfiz |
| Voorraad | 9999 per variant · `totalInventory` 119.988 |
| Prijs | €39,99 · `compareAtPrice` €89,99 = **−56%** |

Er is geen bewijsketen: we weten niet welk leveranciersartikel verzonden wordt als iemand dit koopt. De 9999-voorraad is store-breed het patroon (ook de oudere SKU's), maar AURELIS is de enige zonder SKU. De referentieprijs €89,99 is niet herleidbaar naar een periode waarin dat de werkelijke prijs was.

## 🗺️ Kaart: waar `60-day returns` in het LIVE thema staat (gemeten 13-08)

Afgeleid uit de gerenderde HTML per `shopify-section`-wrapper, dus dit is de echte vindplaats en geen gok. Live thema = `201758441806`.

| # | Waar de klant het ziet | Sectie | Hoe te wijzigen |
|---|---|---|---|
| 1 | Announcement bovenaan | `veyr_live_bar`, blok `lb_returns` | **Theme editor** → VEYR Live Bar → blok returns → `text` |
| 2 | Hero trustregel | `veyr_hero` → `trust_2` | **Theme editor** → VEYR Hero → Trust item 2 |
| 3+4 | Zilveren USP-ticker (2×) | `sections/veyr-trust-ticker.liquid` | **Code editor**, hardcoded |
| 5 | Balk boven de reviews | `sections/veyr-reviews.liquid`, class `veyr-rv__trustbar` | **Code editor**, hardcoded |
| 6 | **Footer — staat op élke pagina**, ook op de policy-pagina's | `sections/footer-group.json` → sectie `custom_liquid_647F3K` | **Theme editor** → Footer → Custom Liquid |
| 7-9 | PDP: icoonrij, trustregel onder ATC, shipping-accordion (3×) | `sections/veyr-product-main.liquid` (54 KB), classes `veyr-pdp__shipicon-dot`, `veyr-pdp__trust`, `veyr-acc__body` | **Code editor**, hardcoded |

Zoek telkens op `60-day` en vervang door `14-day`. Let bij #1 ook op de subtext **"Free & easy"** — die belooft gratis retour terwijl de klant volgens [[veyr-policies-14d]] zelf de retourzending betaalt. Zet die op `Quick & simple`.

> [!tip] Rollback klaargezet
> Thema **`202070065486` "ROLLBACK kopie van live 13-08"** is een exacte, ongepubliceerde kopie van de live site van vóór deze bewerkingsronde. Gaat er iets mis in het live thema: dat thema publiceren zet alles terug zoals het op 13-08 stond.

## Blockers die geen blocker meer zijn

- ~~Higgsfield koppelen~~ → `vervangen`, verbonden 06-08.
- ~~Hero-chain-keuze blokkeert films~~ → `vervangen` door [[veyr-concepten]]: held wordt een échte SKU.
- ~~Dreamina als generatieroute~~ → `vervangen` 13-08 door Higgsfield Web Unlimited ([[decisions]]).
- ~~Lege draft "Untitled 25Mar" opruimen~~ → weg; AURELIS staat nu in de draft/actief-inventaris.

## Wat alleen Serhat kan doen

1. Shopify → Settings → Plan: verifiëren of het écht Basic is. De API zegt Advanced.
2. Policies: placeholders vervangen — **niet** met de tekst uit [[veyr-policies-fix]] (die is `vervangen`, staat op 60 dagen).
3. Een thema publiceren. De MCP mag het live thema niet beschrijven.
4. Samples bestellen — zolang die er niet zijn, kan geen enkele materiaalclaim `live-geverifieerd` worden.

## Gerelateerd
[[hot]] · [[decisions]] · [[veyr-store]] · [[veyr-seo]] · [[open-questions]] · [[log]]
