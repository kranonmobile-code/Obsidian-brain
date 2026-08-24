---
tags: [nachtwinkel, game, parked]
project_id: serhat-second-brain
knowledge_id: nachtwinkel-game
type: game-design
status: voorstel
project_phase: geparkeerd
updated: 2026-08-22
owner: Serhat
fact_carrier: false
lookup: true
authority_for:
  - nachtwinkel-game-design
  - nachtwinkel-game-economy
---

# 🎮 Nachtwinkel-game — tycoon-werkbaseline & psychologie

> **Alles hier is WERKBASELINE zolang het genre niet definitief is** (open beslissing #1). Hub + loyaltyregels: [[nachtwinkel]]. Volledige bron: `sources/nachtwinkel-mastercontext-2026-08-03.md` (§7–11).
> De game is **optioneel** en mag de commerce-/loyaltylagen nooit breken (architectuurregel in [[nachtwinkel]]).

## Wat de game moet doen, ongeacht genre — VAST
Reden geven om kort en regelmatig terug te keren · winkelwereld herkenbaar maken · progressie/verzameling/trots creëren · kleine gecontroleerde NC-beloningen · fysieke winkelacties verbinden met digitale voortgang · leuk zónder coupons als lokmiddel · bestelervaring nooit blokkeren.

**Ontwerpprincipes (VAST):** verticaal, één hand · primaire actie binnen 5 sec duidelijk · directe feedback op alles · gelaagde progressie (sec→maanden) · grindy maar nooit uitzichtloos · gratis speelbaar, geen pay-to-win, geen betaalde lootboxes · echte waarde voorspelbaar, variabele beloningen alleen virtueel · progressive disclosure · premium polish (geen template-look).

## Genrekeuze — OPEN
Werkbaseline **idle tycoon** (match met "winkel die blijft draaien", korte sessies, offline haak, prestige). Risico's: currency-verwarring met NC, oppervlakkig, zware balancering, te "gamey" voor gewone klanten. Alternatieven: light shopbuilder · collection-first · mission/streak layer · **hybride (aanbevolen onderzoeksrichting)**: tycoon-offline-groei + shopbuilding + missies + album, minder currencies, minder tappen. Beoordeel op: plezier zonder coupon, begrijpelijkheid niet-gamers, herhaalbaarheid, onderhoud, misbruikbestendigheid, merkfit, effect op winkelomzet.

## Tycoon-blauwdruk (samengevat)
- **Fantasy:** van bijna lege mini-nachtwinkel naar "Night Boss".
- **Kernloop:** tik → ShopCash → upgrade → automatiseer → offline claim → missies → collecties → Night Reborn → sneller groeien.
- **Eerste 3 minuten:** donkere winkel, "Tik om te openen" → licht/geluid/eerste klant → na ±10 taps eerste chipsrek (passief!) → binnen 30 sec volgend doel → na 2-3 min automatisering voelbaar. Geen teksttutorial.
- **Wereld:** kassa, chipsrek, candy wall, frigo/energy wall, noodle corner, ijsdiepvries, neonbord, stockroom, delivery scooter, premium vitrine — geïdealiseerde versie van de echte winkel. Alleen eigen generieke verpakkingen (conceptart-merken zijn placeholders).

### Currencies
| Valuta | Status | Regel |
|---|---|---|
| **ShopCash** | VAST (in tycoon) | Alleen virtueel; mag exploderen tot miljarden; nooit → euro's |
| **NightCoins** | VAST (loyaltylaag) | Alleen expliciete servergevalideerde claims; nooit per seconde; overleeft Reborn → [[nachtwinkel]] |
| **Reborn Tokens** | WERKBASELINE | Alleen prestige; permanente boosts; niet inwisselbaar |
| Gems / Energy | CONCEPT/OPEN | Voorkeur: **niet** in MVP (verwarring, casino-associatie, balanceerlast) |

### Economie-baseline
- **Startupgrades:** Chipsrek 10 (×1,07; +0,18/s) · Kassa 45 (×1,09; +0,65/tap) · Drankenfrigo 60 (×1,075; +0,95/s) · Snoeprek 180 (×1,08; +2,60/s) · Verlichting 300 (×1,12; +3% alles) · Kassier 750 (×1,13; +4,5/s + automatisering).
- **Formules (gesloten vorm, server & client identiek afronden):** `cost_next = b × r^k` · `bulk = b × r^k × (r^n−1)/(r−1)` · `max_buy = floor(log(c(r−1)/(b·r^k)+1)/log r)`.
- **Milestones:** lvl 10 ×1,5 · 25 ×2 · 50 ×2 · 100 ×3 · 250 ×5 · 500 ×8 — cumulatief of vervangend? **OPEN** (enorm curve-effect).
- **Offline:** start 4 u @ 70%, uitbreidbaar tot ±12 u; één heldere claim; server timestamps; zachte FOMO ("opslag vol"), geen verlies door nepdeadlines.
- **Missies:** 3 dagelijkse kerntaken (vooral ShopCash/XP, kleine gecapte NC) · weekly challenge (richting 50–100 NC — herrekenen binnen caps!) · real-life missies (QR, bestelling, afhalen, Deal v/d Week) altijd via backend/POS bevestigd.
- **Events:** Rush Hour (5 min, 2× klanten) · Friday Night Rush (+25%, speciale missies) · Energy Night · Delivery Madness · Neon Boost — echte gameplayvariatie, niet dezelfde tap met andere banner.
- **NightShop Album:** sets per productwereld + Herentals Badges, Neon Skins, seizoenssets. Beloningen bij voorkeur cosmetisch; NC alleen als eenmalige servergevalideerde milestone. Alcoholset hoogstens age-gated decoratief.

### Night Reborn (prestige)
Voorwaarden v1: level 25 + 1M lifetime ShopCash + Neon Gevelbord. Reset: ShopCash, upgrades, uitbreidingen, personeel, tijdelijke boosts. Behouden: NC, coupons, badges, skins, collecties, Reborn Tokens, permanente boosts.
`total_tokens = floor((lifetime_shopcash/1M)^0.35)`; `new = max(0, total − reeds_toegekend)` (essentieel tegen dubbel belonen). **+12%/token** is de leidende waarde (ouder +25%-concept vervalt). Reborn Tree: omzet-/klanten-/loyaltytak — NC-bonussen in de loyaltytak hard gecapt en serverconfigurable. Open: lifetime vs. current-run curve (#10).

### Game-MVP-scope (Fase 2 — werkbaseline, bron §14)
Indien tycoon/hybride gekozen wordt, bevat de eerste game-release precies: verticale winkelvloer · tappen + ShopCash · **zes basisupgrades** · passieve én offline inkomsten · dagelijkse missies · eenvoudige streak · gecontroleerde NC-milestones · Night Reborn v1 · analytics + remote balansconfiguratie. **Fase 3** (niet in MVP): NightShop Album, weekly challenges, Friday Night Rush en andere events, Reborn Tree, cosmetics → fasering in [[nachtwinkel]].

## Psychologie — de "dopamine"-laag
Bedoeld: anticipatie, feedback, haalbare doelen, verrassing, progressie — **verslavend in progressie, nooit gevaarlijk in echte beloningen**.

- **Vijf gelijktijdige tijdlagen** (alle vijf nodig): seconden (tap-feedback) · minuten (upgrade per sessie) · dag (offline claim, 3 missies, streak) · week (weekly, Friday Rush, set) · maand+ (Reborn, album, winkelgroei).
- **12 bewuste principes:** directe feedback · goal-gradient ("nog 3") · open lussen/Zeigarnik · endowed progress · competentie (rebirth = merkbaar sneller) · autonomie (keuzepaden) · anticipatie/variatie · collectiedrang · zachte verliesaversie (mét streak protection) · progressive disclosure · peak-end (sessie eindigt op claim/unlock) · herkenning (echte winkel + Herentals-identiteit).
- **Variabele beloningen:** wél virtuele verrassingen met spannende reveal; nóóit random echte waarde (korting/product/NC/alcohol).
- **Grindritme:** eerste feedback direct · upgrade <60 s · passief <2 min · keuze <5 min · terugkeersessie 2–5 min · optimalisatiesessie 10–15 min · altijd één kort + één lang doel · plateau leidt naar strategie/rebirth, niet naar dagen wachten.
- **FOMO-grens (VAST):** wél eerlijke event-eindtijden en één vriendelijke reminder; **niet**: valse klokken, eeuwige "laatste kans", verlies van echte waarde door verborgen deadlines, schuld/schaamte-copy, spam, streak die maanden werk vernietigt.

## Content & visueel
- **Pijlers:** winkelgroei · productwerelden · klanten/verhalen · collecties · lokale identiteit · echte winkelkoppeling. Cadans: dagelijks missies/claim · wekelijks challenge + Friday Rush · maandelijks nieuwe set/skin/event · winkelgestuurde thema's.
- **Stijl (VAST):** charcoal/zwart + luxury gold + subtiele rode neon; warme winkelverlichting vs. donkere nacht; gepolijst 2D-3D/isometrisch; grote tastbare CTA's; premium en speels, geen casino-look.
- **Uit conceptbeelden NIET overnemen:** miljoenen NC / "NC per seconde" · Gems/Energy als vereiste · IAP-achtige plusknoppen · "24/7"-claim · inconsistente bedragen/timers · merknabootsende verpakkingen · onleesbare teksten · te veel badges/currencies/CTA's. Productiebar: leesbaar op klein scherm, touch targets ≥44 pt, kleur nooit enige informatiedrager, geen AI-artefacts.

## Funbar (testgebruiker, zonder uitleg)
Primaire actie <5 sec · verbetering <1 min · "waarom terugkomen" na 3 min · altijd volgend kort+lang doel · na een week nog nieuwe systemen · rebirth voelt als versnelling, niet als straf.

## Gerelateerd
[[nachtwinkel]] (hub, loyaltyregels, caps, fasering) · [[open-questions]] · bron: `sources/nachtwinkel-mastercontext-2026-08-03.md`
