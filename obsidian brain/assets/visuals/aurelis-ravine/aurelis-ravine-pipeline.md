---
tags: [veyr, visuals, aurelis, seedance, pipeline]
project_id: serhat-second-brain
knowledge_id: aurelis-ravine-pipeline
type: procedure
status: in-draft
updated: 2026-09-22
fact_carrier: false
owner: Serhat
---

# AURELIS "Ravine" — één kleur per render, knippen en plakken

Context, metingen en beslissingen: [[veyr-seedance-recepten]] · [[decisions]] 21-09 · [[open-questions]].

## De eenheid: één kleur per render van 10 s

Render 1 (drie kleuren in 10 s) leerde twee dingen: het model perst opkomsten
tot 0,5 s als het te veel gebeurtenissen krijgt, en wat je niet beschrijft
fadet. Met onbeperkte accounts is de eenheid daarom **één kleur per render**:

| tijd | gebeurtenis | eindtoestand |
|---|---|---|
| 0–1 | leeg kalm water, oppervlak begint te bollen | gebold, niets boven water |
| 1–3,5 | opkomst: stenen breken door, sluiers, druppels, uitzakken | = kleurplaat |
| 3,5–6 | rust: roerloos, water wordt volledig kalm | = kleurplaat (posterzone) |
| 6–9 | zinken: langzaam, half onder zichtbaar, kroon, sluit | niets boven water |
| 9–10 | kringen sterven uit | = lege plaat |

Elke render begint en eindigt op dezelfde lege plaat. Gevolgen: elke clip is op
zichzelf geldig, geen render hangt van een andere af, een mislukking kost één
kleur, en de renders zijn in elke volgorde tot een film te plakken.

Getest op één-kleur-animatics: knipper vindt precies één kleur per render, echt
zink aanvaard, poster op 100 % plateau; filmplakker kort per render het lege
water in en plakt met een crossfade van 0,4 s op leeg water.

## Platen

| rol | hash | kleur | `{COLOUR}` in de prompt |
|---|---|---|---|
| lege stille plas | `9bf47222` | — | — |
| opengebroken water | `73a88fe2` | — | — |
| kleur | `aeaafb3c` | Silver / Clear | `a silver-tone setting and clear stones` |
| kleur | `3f7ede48` | Silver / Black | `a silver-tone setting and black stones` |
| kleur | `a15021ae` | Silver / Red | `a silver-tone setting and deep red stones` |
| kleur | `2381c076` | Silver / Ice Blue (tint 203°) | `a silver-tone setting and pale ice-blue stones — light and bright, like clear ice` |
| kleur | `18401abe` | Silver / Green | `a silver-tone setting and deep green stones` |
| kleur | `c7953579` | koningsblauw (tint 235°, nog geen Colorway) | `a silver-tone setting and deep royal blue stones — dark and saturated, like sapphire` |
| kleur | `4fc730ce` | Gold / Clear (shop-hero) | `a gold-tone setting and clear stones` |

## Per render: drie uploads, in deze volgorde

1. `9bf47222` lege plas → @Image 1 (eerste én laatste frame)
2. de kleurplaat → @Image 2 (rustpositie, midden)
3. `73a88fe2` opengebroken water → @Image 3 (intredekroon, bij het zinken)

Instellingen: Seedance 2.5 · 16:9 · 10 s · hoogste resolutie die de trial toelaat.

## De prompt (vervang alleen `{COLOUR}`)

```
Use @Image 1 through @Image 3 as keyframes in this order, then return to
@Image 1 as the last frame. The video passes through:
@Image 1 -> @Image 2 -> @Image 3 -> @Image 1.

@Image 1 is the first frame and also the last frame. It defines the
composition the video starts from and returns to: an empty dark pool in a
stone ravine, red foliage on the left and right, pale blue light shafts at the
back, a calm water surface with nothing above it, and the locked camera
direction.

@Image 2 is the settled keyframe, reached once, in the middle: one tennis
bracelet with {COLOUR}, suspended horizontally above the pool in exactly the
position, angle and tilt shown, its stones mirrored in the water below.

@Image 3 is the disturbed-water keyframe, reached once, near the end: the same
ravine and the same camera just after the bracelet has gone under — the surface
broken in the right half of the frame, a scatter of droplets in the air and
concentric rings spreading outward. No jewellery is visible in this state
because it is already below the surface. Use @Image 3 only for the rings and
the scattered droplets, never for the height of the water.

There is exactly one bracelet in this video. It is visible only while it is
above the water surface; before it rises and after it descends, no jewellery
is visible anywhere. Do not use the background of @Image 2 as a separate
scene — the entire video happens in the one ravine defined by @Image 1.

0-1 seconds: the pool is calm, exactly as in @Image 1. In the last part of
this range the surface begins to swell in the right half of the frame. End
state: the surface is domed but unbroken, and nothing is above the water.

1-3.5 seconds: the top row of stones breaks through the surface and the
bracelet lifts steadily out of the water, keeping its horizontal orientation,
with water running off the settings in vertical sheets and droplets falling
from the stones back into the pool. It slows and settles. End state: the
frame matches @Image 2 — the bracelet motionless in the air, the last
droplets falling from it, rings spreading below.

3.5-6 seconds: the bracelet hangs completely motionless. It does not rotate,
swing, drift, grow or shrink. The droplets stop, the rings fade to the edges
of the frame, the water becomes fully calm and the reflection of the stones
resolves into a steady mirrored line. End state: the bracelet and the framing
match @Image 2 exactly; only the foliage and the light have moved on.

6-9 seconds: the bracelet descends. It stays exactly parallel to the water
surface for the whole descent — it never tips, tilts, rotates, turns edge-on or
foreshortens, and the ellipse it makes on screen keeps the same shape and the
same size as in @Image 2 until the water covers it. It lowers slowly and
steadily over the whole of this time range. The entire lower arc of stones
meets the water at the same moment; the surface dimples along the whole line of
stones and climbs the settings. Halfway through, the bracelet is half
submerged: its top row of stones is still above the surface, fully sharp, with
water rising around the links. As the last stones go under, the water closes
over it as a low, wide disturbance — a broad ring spreading outward and a
scatter of small droplets thrown no higher than the bracelet itself stood.
There is no tall column, no jet, no spike and no fountain of water at any
point. The rings spread outward and the surface closes. End state: no part of
the bracelet is above the water; wide rings are still spreading.

9-10 seconds: the rings fade and the water returns to complete calm, and the
foliage arrives back at the positions it holds in @Image 1. End state: the
closing frame matches the opening frame of @Image 1 — calm, empty water,
nothing above it, the leaves back where they started.

At every moment, whatever part of the bracelet is above the water surface is
fully opaque and sharp. The bracelet is never removed from the frame by
fading, dissolving, blurring, becoming transparent or cutting away, and it
never appears by fading in. The only way it leaves the frame is by physically
descending through the water surface, and the only way it appears is by
physically rising through it.

The background is alive for the whole ten seconds, at an amplitude small
enough that it never competes with the bracelet:

The red foliage on both sides sways gently and continuously, as if a slow
draught were moving through the ravine. Individual leaves rock and turn a few
degrees on their stems, catching and losing the light as they turn. The
branches barely move; the motion lives in the leaves.

The pale blue light shafts at the back of the ravine drift and shimmer
slowly, brightening and dimming a little as they move.

Beyond the rings the bracelet makes, the water surface carries a constant
fine texture, and the small red leaves already floating on it bob and turn
slowly in place without drifting away.

The sway is continuous but it closes: by the final second the foliage has
returned to the positions it holds in @Image 1, so the closing frame matches
the opening frame.

The sway is small — a leaf moves about its own width, never further. No leaf
ever enters the frame from outside and no leaf ever leaves it. No leaf
detaches from a branch or falls.

Maintain throughout: the same ravine walls, the same rock, the same water
level, the same framing, the same colour grade, and a completely locked-off
camera. No push in, no pull out, no pan, no tilt, no orbit, no handheld
shake, no focus change. The focal plane stays exactly where it is in
@Image 1. The reflection in the water takes the colour of the stones above
it.

The jewel must remain exactly the product in @Image 2: identical link shape,
identical stone count, identical four-prong settings, identical box clasp,
identical proportions and thickness, identical stone colour and metal tone.
Improving light and material is allowed; redesigning is not. The links, clasp
and settings must never morph, melt or change shape. The bracelet never
opens, never bends out of its closed loop and never splits.

Do not add text, logos, watermarks, subtitles or interface elements. Do not
add hands, people, animals, fish, smoke, sparkles, lens flares, extra
jewellery or floating gemstones. Do not cut at any point: the entire video is
one continuous locked-off take.

(No music)
<Water breaks upward and falls back into a still pool>
<Droplets patter on the surface>
<A faint draught moves through the leaves>
No subtitles.
```

## HERZIEN 25-09 (nacht): bevriezen kan niet — de naad gaat naar de montage

Twee clips met de bevriezingsinstructie gemeten. Beide falen, en op dezelfde manier:

| | clip A | clip B |
|---|---|---|
| frames onder de knipdrempel (0,35) | **0 van 239** | **0 van 239** |
| rustigste moment | 0,44 | 0,46 |
| eerste vs laatste frame | 24,44 | 24,83 |

En de beslissende meting: **de clips beginnen niet eens op hetzelfde beeld.** A(0) tegen B(0)
verschilt 10,01; A(0) tegen de meegegeven lege plaat 10,73. De oorzaak is structureel —
**Gemini Omni Flash kent geen `start_image`/`end_image`-vergrendeling**, alleen
`image_references`. Hij interpreteert de referentie, hij reproduceert hem niet. Seedance 2.0
en 2.5 hebben die vergrendeling wél. Bevriezing vragen aan Gemini is dus geen prompt-kwestie
maar een modelkenmerk; blijven vragen kost generaties zonder uitzicht.

### De naad hoort in de montage, niet in het model

Gemeten op de echte clips: een **dissolve van 0,60 s op leeg water** brengt de sprong van
**10,01** (harde knip) naar **2,98**, tegen een normale beeldbeweging van 1,0–1,7 per 0,1 s.
Korter (0,30 s) geeft 4,80; langer wordt weer slechter (1,00 s → 5,18; 1,60 s → 7,65) omdat de
dissolve dan over de armbandbeweging valt in plaats van over stil water. **0,60 s is het
optimum**, en water en mist zijn precies het soort beeld dat een dissolve verbergt.

### Wat we nog aan het model vragen: alleen de opkomst

Vraag het model uitsluitend wat het goed doet: `leeg → opkomst → zweven`, één kleur, 10 s.
Alles daarna is montage:

| bouwsteen | hoe |
|---|---|
| `in_X` | de opkomst zelf |
| `out_X` | diezelfde opkomst **achteruit** |
| `hold_X` | de zweefstaart |
| naad | dissolve 0,60 s op leeg water |

Eén clip per kleur volstaat. Zeven clips dekken alle 42 overgangen en de film.

### Referentievideo: ja, maar de nieuwe

Serhats voorstel om een bestaande clip als `video_reference` te gebruiken is juist — dat is
waar die rol voor bestaat, en het maakt de beweging over alle kleuren gelijk. Maar neem de
**Gemini-clip van 25-09** (ijsblauw/groen/goud), niet de Seedance-clip van 21-09: die laatste
heeft een fade als uitgang, en beweging érven betekent de fade érven.

## HERZIEN 25-09 (avond): bevroren ankers — de enige werkwijze die plakken toelaat

Serhat leverde een Gemini Omni Flash 1.1-render die er beter uitziet dan alles daarvoor
(ijsblauw → groen → goud, vloeiend, echt water), maar die niet te plakken is. Gemeten:

| wat | meting |
|---|---|
| achtergrondbeweging frame-op-frame | **0,68 tot 6,38** — nooit in de buurt van nul |
| rustigste punt in de hele clip | nog altijd **1,16** |
| eerste frame vs laatste frame | **16,98** — de clip keert niet terug naar zijn begin |

Daarmee is het probleem exact benoemd: **er bestaat geen frame waarop geknipt kan worden.**
Mijn eerdere instructie — “de bladcyclus sluit in de laatste seconde” — was te zwak. Sluiten
is niet genoeg; op het ankerpunt moet het beeld **stilstaan**.

### De regel die alles oplost

> Een clip heeft drie **bevroren ankers**. Daar staat het héle kader stil: geen rimpeling,
> geen blad, geen lichtverschuiving. Beweging bestaat alleen *tussen* de ankers.

- **Anker E** — de lege plas, glad als glas. Eerste én laatste frame van elke clip.
- **Anker H(kleur)** — de zweefstand, alles stil. Het midden van elke clip.

“Levende achtergrond” en “plakbaar” zijn tegenstrijdig; de verzoening is dat de achtergrond
leeft *tijdens* de beweging en rust *op* de ankers.

### Wat dat aan bouwstenen oplevert

Eenheid: **één kleur per clip van 10 s**, `E → opkomst → H → val → E`. Daaruit knip ik:

| deel | van → tot | gebruik |
|---|---|---|
| `in_X` | E → H(X) | de kleur arriveert |
| `hold_X` | het bevroren venster op H(X) | ruststand van de sectie |
| `out_X` | H(X) → E | de kleur vertrekt |

Omdat elke clip op hetzelfde bevroren E begint en eindigt, sluit **elke `out` op elke `in`**
aan. Zeven clips dekken alle 42 overgangen, en de film is een willekeurige volgorde.

### Scènelijn: kies er één

De Gemini-scène is een **andere wereld** dan de Seedance-platen — andere rots, andere mist,
ander blad. Mengen geeft een scènewissel midden in de film. De Gemini-scène wint op kwaliteit,
dus de ankerframes zijn daaruit geëxporteerd op 1280x720 en liggen hier als
`anker-leeg.png`, `anker-ijsblauw.png`, `anker-groen.png`, `anker-goud.png`. Die vervangen de
oude platen als referentie. Voor helder, zwart, rood en koningsblauw bestaat nog geen
anker in deze scène.

### Zweefloop: pas daarna

Een bewegende ruststand is een aparte generatie per kleur, naadloos van H(X) naar H(X).
Doe dat pas als de bevroren ruststand dood aanvoelt — niet ervoor. Een stilstaand frame met
wat glans in post kost niets en is vaak genoeg.

## BESLIST 25-09: drie kleuren per render van 10 s, met een snelle val

Serhat koos na het zien van beide vormen voor het formaat van render 1 — drie kleuren in
10 s — en niet voor één kleur per render. Het één-kleur-sjabloon hieronder blijft staan als
naslag, maar is niet langer de productievorm.

**Gevolg voor het zinken, en een correctie op mijn eigen instructie.** Bij 3,3 s per kleur is
er geen ruimte voor de trage daling van drie seconden die het één-kleur-sjabloon vraagt. Die
eis vocht bovendien tegen de fysica: een sieraad dat in water valt gáát snel. De gemeten fout
in render 1 was nooit de snelheid maar dat de armband **fadete** in plaats van bewoog. De eis
is daarom omgedraaid — **snel en fysiek** in plaats van traag en fysiek. Een val van ongeveer
een halve seconde met een lage brede inslag is geloofwaardiger én haalbaar binnen het formaat.
De horizontale lock en het verbod op kolom, jet, spike en fontein blijven onverkort gelden.

**Kleurvolgorde.** Render 1 dekte helder, zwart en rood (bevestigd op het contactvel van
25-09). Render 2 wordt **ijsblauw → groen → goud**, niet ijsblauw-groen-koningsblauw: goud is
het producthero-beeld in Shopify en hoort in de eerste helft van de serie, terwijl
koningsblauw daar nog steeds geen verkoopbare `Colorway` is ([[open-questions]]). Werk aan een
kleur die niet in de winkelwagen past, wacht.

## Keuren (per render, in deze volgorde)

1. Sluiting en schakels heel, steenaantal gelijk — anders afkeuren, wat de rest ook doet.
2. Opkomst fysiek: sluiers en druppels, geen fade-in.
3. Zinken fysiek. Drie dingen die gemeten misgingen op 22-09 en die je nu expliciet naloopt: (a) blijft de armband **vlak**, of kantelt hij edge-on; (b) is het water dat zich sluit **laag en breed**, of schiet er een dunne kolom omhoog; (c) meldt `slice.py` `ECHT ZINK gebruikt` en niet `klif`.
4. Camera stil; ravijnwand, rots, waterpeil en kadrering onbewogen.
5. Blad beweegt **zacht** en trekt de aandacht niet van de armband weg; geen blad valt, komt binnen of verdwijnt.
6. Eindframe = leeg kalm water met het blad terug op zijn beginplek (nodig voor de film).
7. Meer beweging is meer entropie: let extra op de sluiting en de schakels. Faalt de productlock, dan is de rest irrelevant.

Aantal: minimaal 7 (één per kleur). Aanbevolen: 2 per kleur, de betere wordt
gemeten gekozen. Goud (de ruststand van de sectie) verdient de meeste zorg.

## Gemeten: bewegend blad breekt de scharnierdetectie niet

`slice.py` meet de aanwezigheid van de armband als het verschil met de lege plaat
binnen een zone. Bewegend blad zit deels in die zone en is dus ruis. Gemeten op
22-09 met een gesimuleerde bladzwaai over de lege plaat:

| zone | ruis 3 px | ruis 6 px | armbandsignaal | ruis/signaal |
|---|---|---|---|---|
| oud `x .38–1.00` | 0,53 | 0,97 | 21,5 | 4,5 % |
| **nieuw `x .40–0,94`** | 0,47 | 0,90 | 26,1 | **3,4 %** |

De rechterrand is nu uitgesloten: daar hangt het meeste blad. De drempel voor een
scharnier ligt op 35 % van het bereik, dus 3,4 % ruis is ruim veilig. Getoetst op
de echte render R1: identieke scharnieren (0,00 / 3,83 / 7,17 s), klif-poort en
helling-poort ongewijzigd.


## Knippen en plakken

```
pip install imageio-ffmpeg
python3 slice.py <render>.mp4 <lege-plaat>.png web-<kleur> <nn-kleurnaam>
python3 film.py film.mp4 0.4 <lege-plaat>.png <renders in gewenste volgorde>
```

`slice.py` levert per kleur `-in`, `-uit` (omgekeerde opkomst, terugval),
`-uit-echt` (het werkelijke zinken, als het een helling is) en `-poster`.
`film.py` kort per render kop en staart leeg water in tot 0,4 s rond de actie en
plakt met een crossfade van 0,4 s. Filmvolgorde (voorstel): helder → zwart →
rood → ijsblauw → groen → koningsblauw → goud.
