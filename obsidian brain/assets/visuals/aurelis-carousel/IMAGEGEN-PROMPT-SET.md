---
project_id: serhat-second-brain
type: generation-record
status: in-draft
updated: 2026-08-24
fact_carrier: false
---

# ImageGen-promptset — AURELIS carousel

## Route en bronrollen

Gebruikte route: ingebouwde `image_gen`, `product-mockup` voor het eerste frame en `compositing` voor de zes vervolgframes.

- Foto 1: uitsluitend inspiratie voor de open, natuurlijke bracelet-drape.
- Foto 2–8: per kleur de harde productreferentie voor steenkleur, round-stone setting, linkritme, metaaltoon, proporties en clasp.
- Foto 10: uitsluitend inspiratie voor het donkere theater, de vaste spot en achtergrondballen; alle doodles/UI zijn uitgesloten.
- `veyr-logo-emblem-transparent.png`: officiële markreferentie; uitsluitend op balvilt, nooit op juweelmetaal.

## Basisprompt — frame 01

```text
Use case: product-mockup
Asset type: premium e-commerce website carousel keyframe, frame 01 of 07, intended for the right-hand visual panel of a product-selection section
Primary request: Create a photorealistic million-dollar jewelry campaign still of the exact clear-stone silver-tone tennis bracelet from the product reference draped elegantly over a pearl-white / very pale silver tennis ball, inspired only by the draping idea in Foto 1. This is the hero state of a horizontal carousel of seven color-matched tennis balls.
Scene/backdrop: a deep matte-black theatre-like studio with a tactile charcoal floor, subtle controlled haze and a clean overhead spotlight cone ending in a circular pool of light. The featured ball sits in the center-lower half. A curved horizontal carousel row continues through the darkness: an ochre-gold ball is partially visible at the far left edge, an emerald-green ball is partially visible at the right edge, with dim hints of royal-blue and cyan balls deeper behind.
Subject: one pearl-white tennis ball with convincing fuzzy felt fibers and a softly raised white curved seam. One continuous bracelet, open and naturally draped from behind the crown, down the front and onto the floor, stone row facing camera and real clasp construction visible. The official VEYR emblem is printed small on the front-lower-right ball quadrant; no logo or engraving on any metal part.
Style/medium: high-end photorealistic luxury product photography, captured in-camera, not CGI or a 3D render.
Composition/framing: 4:5 portrait; fixed low three-quarter camera at ball height; 70–85 mm macro-lens feel; main ball about 48% of frame height; black atmosphere above for the light cone; side balls cropped and smaller; one dominant focal point.
Lighting/mood: one feathered overhead white spotlight, delicate metal reflections and gemstone scintillation, deep controlled shadows, restrained haze, majestic private-stage feeling.
Constraints: product fidelity highest; one featured bracelet and ball; mechanically plausible links and clasp; no text, watermark, people, hands, rackets, podium, floating objects, extra jewelry, logo on bracelet, fake stones, cropped hero ball or blown highlights.
Avoid: AI slop, plastic felt, oversized gems, melted links, duplicate strands, distorted clasp, redesigned emblem, neon, gothic horror, illustration, 3D-render look, white catalog background or excessive smoke.
```

## Vervolgprompt — frames 02–07

Elke variant gebruikte het voorgaande frame als edit target plus de actuele productfoto, volgende productfoto en officiële mark. De vaste opdracht:

```text
Use case: compositing
Asset type: premium e-commerce website carousel keyframe, frame [N] of 07
Primary request: Advance the previous frame by exactly one physical carousel position. The ball visible at the right rolls horizontally into the exact central hero position under the fixed spotlight; the previous center ball moves to the immediate left edge; the next-color ball becomes partially visible at the right edge. This is the same real set one beat later, never a color morph or a new composition.
The previous frame is the immutable geometry, camera, stage and lighting anchor. The current product photo is the hard lock for gemstone color, round-stone construction, prongs, links, metal, clasp and proportions. Preserve the 4:5 crop, low three-quarter 70–85 mm macro camera, spotlight, haze, floor, ball scale, bracelet route and depth of field.
The center ball uses the current matching felt color. Exactly one current-color bracelet follows the same continuous drape and foreground footprint. The official VEYR mark remains only on the front-lower-right ball quadrant. The entire row advances left; balls rotate around their horizontal axes and marks rotate with the felt.
Change only the carousel state and current product/color. No morphing, teleporting, camera motion, text, watermark, hands, rackets, podium, floating objects, extra stones, logo on bracelet, plastic felt, oversized gems, melted/doubled links, warped clasp, CGI or excessive smoke.
```

| Frame | Huidig center | Links | Rechts | Materiaallock |
|---:|---|---|---|---|
| 02 | emerald green | white/silver | cyan | green stones + silver metal |
| 03 | cyan/light blue | green | ruby red | cyan stones + silver metal |
| 04 | ruby red | cyan | black | deep red stones + silver metal |
| 05 | charcoal black | red | royal blue | opaque black stones + silver metal, readable rim highlights |
| 06 | royal blue | black | gold | royal-blue stones + silver metal |
| 07 | champagne gold | royal blue | white/silver | colorless stones + warm gold metal, never yellow stones |

## Outputgrens

De beelden zijn source-based conceptkeyframes vanuit de productfoto's en visueel op volledige resolutie bekeken. Ze zijn niet automatisch fysiek sample-geverifieerd. Het fijne officiële logo moet in de uiteindelijke video/site als exact transparant overlaybestand worden gebruikt; een generatieve previewmarkering is geen geometrische master.
