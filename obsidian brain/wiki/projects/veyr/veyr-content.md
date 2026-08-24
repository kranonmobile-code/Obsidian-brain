---
tags: [veyr, content]
aliases:
  - VEYR content engine
  - VEYR storytelling
project_id: serhat-second-brain
knowledge_id: veyr-content-engine
type: contentmethode
status: current
updated: 2026-08-22
fact_carrier: false
lookup: true
owner: Serhat
review_after: 2026-09-22
authority_for:
  - content-functions
  - storytelling-skeletons
  - content-production-route
not_authority_for:
  - central-belief
  - intended-feeling
  - target-audience
inherits_from:
  - "[[veyr-merkkern]]"
---

# 🎬 VEYR — Content engine

> [!important] Deze pagina vertaalt, zij definieert niet
> Begin bij [[veyr-merkkern]] voor de hoofdgedachte en gewenste toestandsverandering. Deze pagina kiest daarna de verhaalfunctie en productieopbouw; zij mag geen alternatieve merkkern, doelgroep of bewijsclaim invoeren.

## Doel
Elke asset doet drie dingen: **aandacht stoppen → verlangen creëren → concrete volgende stap**. Dopamine-gedreven maar nooit chaotisch: **één dominant aandachtspunt per shot**. Stijlregels: [[veyr-visuals]].

> [!important] Ideeën komen uit [[creatieve-regie]], niet uit deze pijlers
> De pijlers en het skelet hieronder zijn **verpakking** — ze zeggen welke functie een asset heeft en hoe hij is opgebouwd. Ze zeggen niet wat het ídee is. Een asset zonder mechanisme is droog, ook al vinkt hij elke pijler af (Serhat's feedback 13-08). Uitgewerkte concepten: [[veyr-concepten]].

## Zes contentpijlers
1. **Product desire** — macro shine, chain draait in licht, ring schuift om vinger, sluiting klikt, outfit vóór/na.
2. **Styling & transformatie** — basic tee ± chain, gymwear + bracelet, layering, lengtes op één model.
3. **Product proof** — links-close-up, gewicht/schaal, sluiting, maatvergelijking, verpakking; materiaaltest **alleen als echt uitgevoerd**.
4. **Identity & brand world** — MC-edits, moonlight/rode sequenties, symbolen, monogram, korte merkzinnen ([[veyr-brand]]).
5. **UGC & social proof** — mirror selfie, neck/wrist shot, unboxing, cadeau-moment; echt of duidelijk stijl-echt, nooit fake reviews.
6. **Conversie & offer** — bestseller, complete-the-look, bundle, size guidance, delivery/returns-reassurance, retargeting.

## Video-opbouw (standaardskelet, geen wet voor ieder format)
**Hook** (eerste fractie belooft iets: "The difference one chain makes" / directe macro-shine) → **Tension/curiosity** (product nog niet volledig, open loop) → **Reveal** (product duidelijk en lang genoeg) → **Proof** (fit, detail, materiaalgevoel) → **Payoff** (volledige eindlook) → **CTA** (*Shop the collection · Find your everyday piece · Explore VEYR · Complete your look*). Organisch mag zonder harde CTA; élke ad heeft een commerciële bestemming.

## Keyframe-methode (image-to-video)
Eerst perfecte stills, dan pas motion. Tien beelden = tien **beats**, geen tien varianten: 1 environment → 2 silhouet → 3 hand naar chain → 4 macro → 5 light catch → 6 masker deels zichtbaar → 7 volledige outfit → 8 tweede detail → 9 symboliek/pattern → 10 eindframe + logo-ruimte. Productvorm exact consistent; camerabeweging vooraf bedacht. Geen smeltende links, extra vingers, zwevende sluitingen, veranderend logo.

## Bestaande keyframe-sets (source-ID `veyr-brand-keyframes`)
| Set | Inhoud | Status |
|---|---|---|
| `brand-video-keyframes-v1` | 5 frames: giant chain plaza → hero frame | eerste versie |
| `brand-video-keyframes-red-v2` | 5 frames; **8s Gemini Omni-prompt** staat in de hoofdmap: `GEMINI-OMNI-BRAND-VIDEO-PROMPT-RED-V2.md` (karakters A/B, rope chain + V-clasp, vlinders, 108 BPM, correctieprompt, eindmontage) | prompt klaar |
| `brand-video-keyframes-real-life-v3` | 5 frames: elevator/crosswalk/metro/café/tram + eigen `GEMINI-OMNI-BRAND-VIDEO-PROMPT.md` in de map | klaar |
| `brand-video-keyframes-seedance2-the-arrival` | 5 frames + `SEEDANCE-2.0-MASTER-PROMPT.md` + logo-bronbestanden in de map | historisch promptmateriaal; productgedeelte moet naar echte SKU worden herschreven |

> [!note] Historisch promptconflict — geen actieve blocker meer
> `red-v2` en `The Arrival` legden vroeger twee verschillende fictieve herokettingen vast. Die prompts blijven als bronmateriaal bewaard, maar mogen niet “as-is” worden geproduceerd. Elke nieuwe film begint met één geïdentificeerde echte SKU en referentiebeelden; productbeschrijving, sluiting en shots worden daarop herschreven. LANDING № 1 heeft die route al bewezen → [[log]], [[veyr-concepten]].

## Pipeline
1. **Video: Higgsfield-webinterface met Unlimited mode** is sinds 13-08 de gekozen route voor Seedance 2.5-clips onder 15 s; gebruik standaard 14 s tot de web-UI een andere gratis grens expliciet bevestigt — recepten en vaste merkblokken in **[[veyr-seedance]]**, modelkennis in [[seedance-2-5]]. Dit is niet hetzelfde als de Higgsfield-MCP-route; controleer bij elk model de actuele resolutie, Unlimited-status en kost. Seedance 2.0 blijft de gedocumenteerde 4K-route. Langere films = verlengen of bruggen, geen grotere render.
2. Proces per asset: source of truth (echt sample!) → functie bepalen → concept/storyboard → stills → fidelity-QC naast echt product → motion → edit (sound, copy, logo, CTA) → platform-exports.
3. **Formaten:** TikTok/Reels/Shorts 9:16 ≥1080×1920 (safe zones — de getallen staan in [[video-montage]]) · feed/UGC 4:5 · site: desktop- en mobiele hero apart. Elk beeld als apart bestand, logische namen.

## Feed-systeem (benchmark: Monsters-grid uit moodboard)
Consistent rood/zwart templatesysteem: bold statement + object-spotfoto, afgewisseld met product/MC-beelden. Herkenbaar ritme > losse mooie posts.

## Testmatrix (ads)
Systematisch testen, niet random: hook · eerste shot · producthoek · headline · CTA · lengte · UGC vs. polished · solo product vs. on-body.

## Gerelateerd · [[veyr-store]] · [[veyr-roadmap]] · **distributie & virality per platform: [[veyr-growth]]**
