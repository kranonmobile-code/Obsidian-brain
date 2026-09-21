---
tags: [veyr, visuals, aurelis, seedance, pipeline]
project_id: serhat-second-brain
knowledge_id: aurelis-ravine-pipeline
type: procedure
status: in-draft
updated: 2026-09-21
fact_carrier: false
owner: Serhat
---

# AURELIS "Ravine" — drie renders van 10 s + knippijplijn

Context, meting en beslissingen: [[veyr-seedance-recepten]] · [[decisions]] 21-09 · [[open-questions]].

## Waarom drie keer 10 s

De gratis trial op JXP.com (Seedance 2.5, referentiebeelden, 16:9, 480p) geeft
**10 s per account**. Zeven kleuren plus een opening zijn zeven keer "oprijzen";
dat verdeelt zich als **3 + 2 + 2**. Elke render eindigt op een stilhangende
kleur en de volgende begint op diezelfde plaat, dus ze sluiten aan. De site
speelt die naad nooit: hij knipt op de scharnieren (armband onder water), en die
zijn in alle drie de renders op dezelfde splashplaat verankerd.

Getest op drie animatics van 10 s (`animatic3.py`): naden 0,000, posters 100 %
op het rustplateau, 7 kleuren → 28 clips + 7 posters.

## Platen (bestandsnamen = upload-hash, bij Serhat)

| rol | hash | kleur |
|---|---|---|
| lege stille plas | `9bf47222` | — |
| opengebroken water | `73a88fe2` | — |
| kleur 1 | `aeaafb3c` | Silver-tone / Clear |
| kleur 2 | `3f7ede48` | Silver-tone / Black |
| kleur 3 | `a15021ae` | Silver-tone / Red |
| kleur 4 | `2381c076` | Silver-tone / Ice Blue (tint 203°, matcht shop-hero 200°) |
| kleur 5 | `18401abe` | Silver-tone / Green |
| kleur 6 | `c7953579` | koningsblauw, tint 235° — **nog geen Colorway in Shopify** |
| kleur 7 | `4fc730ce` | Gold-tone / Clear (shop-hero, slotframe) |

## Instellingen (alle drie gelijk)

Model Seedance 2.5 · 16:9 (vergrendeld door @Image 1) · duur **10 s** · hoogste
resolutie die de trial toelaat (480p getoond) · audio uit als dat kan.

## Render 1 — opening, helder, zwart, rood

Upload in deze volgorde: `9bf47222`, `73a88fe2`, `aeaafb3c`, `3f7ede48`, `a15021ae`.

```
Use @Image 1 through @Image 5 as keyframes in this order.

@Image 1 is the first frame. It defines the opening composition: an empty dark
pool in a stone ravine, red foliage on the left and right, pale blue light
shafts at the back, a calm water surface with nothing above it, and the locked
camera direction.

@Image 2 defines the recurring hinge state, used three times: the same ravine
and the same camera, with the water surface broken open in the right half of
the frame — a rising crown of water with separate airborne droplets and
concentric rings spreading outward. No jewellery is visible in this state.

@Image 3 defines the first settled state: one tennis bracelet with a
silver-tone setting and clear stones, suspended horizontally above the pool in
exactly the position, angle and tilt shown.
@Image 4 defines the second settled state: the same bracelet with black stones,
in the identical position, angle and tilt.
@Image 5 is the last frame. It defines the closing composition: the same
bracelet with deep red stones, in the identical position, angle and tilt, its
stones mirrored in a calm pool.

@Image 3 to @Image 5 are three colourways of ONE bracelet, not three different
bracelets. Exactly one bracelet is visible at any moment; during each water
exchange no bracelet is visible at all. Never show two bracelets at the same
time. Do not use the backgrounds of @Image 3 to @Image 5 as separate scenes —
the entire video happens in the one ravine defined by @Image 1.

0-3 seconds: the pool is calm as in @Image 1. The surface domes in the right
half, breaks upward into the crown defined by @Image 2, and the bracelet with
clear stones rises out of the water with water sheeting off it, and settles.
End state: the frame matches @Image 3 — one silver-tone bracelet with clear
stones, motionless in the air.

3-6.5 seconds: that bracelet sinks straight back down into the pool and
disappears under the surface. The surface closes, then breaks open again into
the crown defined by @Image 2, and the black-stone version rises out in its
place and settles. End state: the frame matches @Image 4.

6.5-10 seconds: the same exchange, ending with the deep red stone version.
The last rings spread outward and the water returns to calm. End state: the
frame is identical to @Image 5 — one bracelet with deep red stones,
motionless, its stones mirrored in a settling pool.

Maintain throughout: the same ravine walls, the same red foliage on both sides,
the same pale light shafts, the same water level, the same colour grade, and a
completely locked-off camera. No push in, no pull out, no pan, no tilt, no
orbit, no handheld shake, no focus change. The focal plane stays exactly where
it is in @Image 1. Every version appears at the identical position, height,
angle and tilt — only the stone colour differs. The reflection in the water
always takes the colour of the stones currently above it.

The jewel must remain exactly the product in the references: identical link
shape, identical stone count, identical four-prong settings, identical box
clasp, identical proportions and thickness. Improving light and material is
allowed; redesigning is not. The links, clasp and settings must never morph,
melt or change shape. The bracelet never opens, never bends out of its closed
loop and never splits. It enters and leaves only through the water surface —
never by fading, dissolving or appearing out of the air.

Do not add text, logos, watermarks, subtitles or interface elements. Do not add
hands, people, animals, fish, smoke, sparkles, lens flares, extra jewellery or
floating gemstones. Do not cut at any point: the entire video is one continuous
locked-off take.

(No music)
<Water breaks upward and falls back into a still pool>
<Droplets patter on the surface>
No subtitles.
```

## Render 2 — rood, ijsblauw, groen

Upload in deze volgorde: `a15021ae`, `9bf47222`, `73a88fe2`, `2381c076`, `18401abe`.

```
Use @Image 1 through @Image 5 as keyframes in this order.

@Image 1 is the first frame. It defines the opening composition: one tennis
bracelet with a silver-tone setting and deep red stones, suspended
horizontally above a dark pool in a stone ravine, in exactly the position,
angle and tilt shown; red foliage on the left and right, pale blue light
shafts at the back, its stones mirrored in calm water, and the locked camera
direction.

@Image 2 defines the recurring closed-surface state, used twice: the same
ravine and the same camera with a calm, empty water surface and nothing above
it. No jewellery is visible in this state.

@Image 3 defines the recurring broken-surface state, used twice: the same
ravine and the same camera, with the water surface broken open in the right
half of the frame — a rising crown of water with separate airborne droplets
and concentric rings spreading outward. No jewellery is visible in this state.

@Image 4 defines the second settled state: the same bracelet with pale
ice-blue stones — light and bright, like clear ice — in the identical
position, angle and tilt.
@Image 5 is the last frame. It defines the closing composition: the same
bracelet with deep green stones, in the identical position, angle and tilt,
its stones mirrored in a calm pool.

@Image 1, @Image 4 and @Image 5 are three colourways of ONE bracelet, not
three different bracelets. Exactly one bracelet is visible at any moment;
during each water exchange no bracelet is visible at all. Never show two
bracelets at the same time. The entire video happens in the one ravine.

0-1 seconds: the red-stone bracelet hangs motionless above the calm pool,
exactly as in @Image 1. End state: unchanged from @Image 1.

1-5 seconds: the bracelet sinks straight down into the pool and disappears
under the surface. The surface closes to the calm state defined by @Image 2,
then breaks open into the crown defined by @Image 3, and the ice-blue stone
version rises out in its place with water sheeting off it, and settles.
End state: the frame matches @Image 4.

5-9 seconds: the same exchange, ending with the deep green stone version.
End state: the frame matches @Image 5.

9-10 seconds: no further exchange. The last rings spread outward and the water
returns to calm. End state: the frame is identical to @Image 5.

Maintain throughout: the same ravine walls, the same red foliage on both sides,
the same pale light shafts, the same water level, the same colour grade, and a
completely locked-off camera. No push in, no pull out, no pan, no tilt, no
orbit, no handheld shake, no focus change. Every version appears at the
identical position, height, angle and tilt — only the stone colour differs.
The reflection in the water always takes the colour of the stones currently
above it.

The jewel must remain exactly the product in the references: identical link
shape, identical stone count, identical four-prong settings, identical box
clasp, identical proportions and thickness. Improving light and material is
allowed; redesigning is not. The links, clasp and settings must never morph,
melt or change shape. The bracelet never opens, never bends out of its closed
loop and never splits. It enters and leaves only through the water surface —
never by fading, dissolving or appearing out of the air.

Do not add text, logos, watermarks, subtitles or interface elements. Do not add
hands, people, animals, fish, smoke, sparkles, lens flares, extra jewellery or
floating gemstones. Do not cut at any point: the entire video is one continuous
locked-off take.

(No music)
<Water breaks upward and falls back into a still pool>
<Droplets patter on the surface>
No subtitles.
```

## Render 3 — groen, koningsblauw, goud

Upload in deze volgorde: `18401abe`, `9bf47222`, `73a88fe2`, `c7953579`, `4fc730ce`.

```
Use @Image 1 through @Image 5 as keyframes in this order.

@Image 1 is the first frame. It defines the opening composition: one tennis
bracelet with a silver-tone setting and deep green stones, suspended
horizontally above a dark pool in a stone ravine, in exactly the position,
angle and tilt shown; red foliage on the left and right, pale blue light
shafts at the back, its stones mirrored in calm water, and the locked camera
direction.

@Image 2 defines the recurring closed-surface state, used twice: the same
ravine and the same camera with a calm, empty water surface and nothing above
it. No jewellery is visible in this state.

@Image 3 defines the recurring broken-surface state, used twice: the same
ravine and the same camera, with the water surface broken open in the right
half of the frame — a rising crown of water with separate airborne droplets
and concentric rings spreading outward. No jewellery is visible in this state.

@Image 4 defines the second settled state: the same bracelet with deep royal
blue stones — dark and saturated, like sapphire — in the identical position,
angle and tilt.
@Image 5 is the last frame. It defines the closing composition: the same
bracelet with a gold-tone setting and clear stones, in the identical position,
angle and tilt, its stones mirrored in a calm pool.

@Image 1, @Image 4 and @Image 5 are three colourways of ONE bracelet, not
three different bracelets. Exactly one bracelet is visible at any moment;
during each water exchange no bracelet is visible at all. Never show two
bracelets at the same time. The entire video happens in the one ravine.

0-1 seconds: the green-stone bracelet hangs motionless above the calm pool,
exactly as in @Image 1. End state: unchanged from @Image 1.

1-5 seconds: the bracelet sinks straight down into the pool and disappears
under the surface. The surface closes to the calm state defined by @Image 2,
then breaks open into the crown defined by @Image 3, and the royal blue stone
version rises out in its place with water sheeting off it, and settles.
End state: the frame matches @Image 4.

5-9 seconds: the same exchange, ending with the gold-tone version with clear
stones. Note that here the metal changes from silver-tone to gold-tone as
well as the stones. End state: the frame matches @Image 5.

9-10 seconds: no further exchange. The last rings spread outward and the water
returns to complete calm, the reflection resolving into a steady mirrored
line. End state: the frame is identical to @Image 5.

Maintain throughout: the same ravine walls, the same red foliage on both sides,
the same pale light shafts, the same water level, the same colour grade, and a
completely locked-off camera. No push in, no pull out, no pan, no tilt, no
orbit, no handheld shake, no focus change. Every version appears at the
identical position, height, angle and tilt — only the stone colour and, in the
last exchange, the metal tone differ. The reflection in the water always takes
the colour of the stones currently above it.

The jewel must remain exactly the product in the references: identical link
shape, identical stone count, identical four-prong settings, identical box
clasp, identical proportions and thickness. Improving light and material is
allowed; redesigning is not. The links, clasp and settings must never morph,
melt or change shape. The bracelet never opens, never bends out of its closed
loop and never splits. It enters and leaves only through the water surface —
never by fading, dissolving or appearing out of the air.

Do not add text, logos, watermarks, subtitles or interface elements. Do not add
hands, people, animals, fish, smoke, sparkles, lens flares, extra jewellery or
floating gemstones. Do not cut at any point: the entire video is one continuous
locked-off take.

(No music)
<Water breaks upward and falls back into a still pool>
<Droplets patter on the surface>
No subtitles.
```

## Knippen zodra de renders er zijn

```
pip install imageio-ffmpeg          # levert een statische ffmpeg 7
python3 slice.py R1.mp4 <lege-plaat.png> web-r1 01-zilver-helder,02-zilver-zwart,03-zilver-rood
python3 slice.py R2.mp4 <lege-plaat.png> web-r2 04-zilver-ijsblauw,05-zilver-groen
python3 slice.py R3.mp4 <lege-plaat.png> web-r3 06-zilver-koningsblauw,07-goud-helder
```

Per kleur: `-in.mp4/.webm` (scharnier → rust, 0,90 s), `-uit.*` (omgekeerd),
`-poster.jpg` (rustframe uit het plateau). Het vierde account is de herkansing
voor de render die mislukt; render 1 (drie keer rijzen, opening uit niets) is
de waarschijnlijkste.
