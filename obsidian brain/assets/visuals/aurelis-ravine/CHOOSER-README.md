---
tags: [veyr, visuals, aurelis, sectie, chooser]
project_id: serhat-second-brain
knowledge_id: aurelis-ravine-chooser
type: procedure
status: in-draft
updated: 2026-09-26
fact_carrier: false
owner: Serhat
---

# AURELIS Ravine — de bracelet-chooser

Vervangt de Ball Court-selector op de homepage. Staat uitsluitend in draft
`204946178382` ("Fable + Ambassadors 21-09"). **Niets gepubliceerd; MAIN
`203734876494` is niet aangeraakt.**

## Wat hier ligt

| bestand | rol |
|---|---|
| `chooser-build.py` | bouwt uit een map clips de `in-`/`out-`/`poster-` bouwstenen per kleur, meet de naden en maakt de contactvellen |
| `veyr-aurelis-ravine.liquid` | de sectie |
| `veyr-aurelis-ravine.css` | opmaak |
| `veyr-aurelis-ravine.js` | gedrag |
| `clip-offsets.json` | waar elke kleur in de masters begint en hoe lang hij duurt |
| `naden-42-paren.json` | de gemeten naadverhouding van alle 42 geordende paren |

`clip-kit.py`, `slice.py` en `film.py` blijven de meet- en scanlaag uit de
eerdere ronde; `chooser-build.py` is de productielaag.

## Het bronmateriaal, en waarom het niet zomaar werkte

Elf clips van 25-09. `clip-kit.py` verwacht `leeg water → opkomst → zweven`,
één kleur per bestand. Daar voldeden er **twee** aan.

- Zeven clips lopen andersom: de armband staat al in beeld en gaat onder. De
  scan verraadt dat zonder één frame te bekijken — `still` staat bij alle zeven
  op 9,92 s, het einde van de clip, dus het "stilste frame" is leeg water.
- Twee clips dragen elk drie kleuren.
- De resoluties lopen van 640×360 tot 1920×1080, en `xfade` weigert ongelijke
  formaten.

Op vier van de zeven valclips kantelt de armband edge-on en schiet er een hoge
splashkroon omhoog — allebei expliciet verboden in de eigen Seedance-prompt.
Die zijn daarom **niet** omgekeerd gebruikt: omgekeerd vliegen de druppels
omhoog het beeld in en wordt de kantel juist beter zichtbaar. Alleen de twee
die vlak en zonder kroon dalen (goud, helder) zijn omgedraaid.

## Het recept per kleur

Staat in `chooser-build.py` in `RECEPT`, met per kleur de bron, de richting en
het venster. De laatste kolom is de **positie** van de waarde binnen optie
`Colorway` — niet de naam, want een vertaalde storefront hernoemt zowel de
optie als elke waarde, en precies daarop liep de Ball Court-sectie vast.

Goud staat bewust niet op de scherpste bron. De 1080p-val daalt zo rustig dat
er omgekeerd geen watergordijn is; de goudstaat uit de Gemini-reeks heeft dat
wel en is al 1280×720, dus er gaat bij het normaliseren niets verloren.

## Twee eigenschappen maken de naad onzichtbaar

1. `out-X` begint op exact het frame waar `in-X` eindigt, want het vertrek is
   de opkomst achterstevoren. Overdragen op de ruststand kruisvervaagt twee
   identieke frames.
2. De naad tussen twee kleuren valt op leeg water, in de kop van 350 ms waar
   elke clip mee begint.

Gemeten over alle 42 geordende paren: **0,2× tot 0,7×** tegen de beweging
eromheen, gemiddeld 0,5×. Onder 1× betekent dat de overgang mínder
beeldverandering geeft dan de frames eromheen.

De eerste meting gaf 8,2× en die meetlat was fout: de basislijn kwam uit de
eerste 0,6 s van de switch, maar `out-` begint op de ruststand — het traagste
stuk van de clip — terwijl de naad in het snelle water ligt. De basislijn komt
nu uit de frames direct vóór en ná de dissolve.

## Vier fouten die het draaien opleverde

1. **`requestAnimationFrame` vuurde nul keer** terwijl `visibilityState`
   "visible" zei. De monitor liep nooit, de video speelde door tot het einde
   van de master en een `busy`-vlag bleef permanent staan. De bewaking draait
   nu op een timer; rAF maakt hem alleen frame-nauwkeurig.
2. **De dode-lijn kwam uit een verouderde `currentTime`.** Een seek die op zijn
   eigen timeout afliep liet de speler op de vorige positie staan; een sprong
   terug gaf dan een limiet van nul. Nu een stall-watchdog op vóóruitgang.
3. **De ruststand stond op leeg water.** `start + duration` is al het eerste
   frame van de vólgende kleur, en elke clip begint met leeg water. Gemeten op
   goud: doel 1,800 s gaf 1,801 s en toonde de opkomst van ijsblauw. De
   ruststand is één frame eerder.
4. **Mobiel was de film 144×81 px.** De Ball Court kon tekst en film naast
   elkaar zetten omdat die film 1:1 was; op 16:9 wordt dat een postzegel.

## De opmaak

De film is de achtergrond van de hele sectie; kop, swatches, maat en
slide-to-add liggen erop. Waar die laag mag staan is gemeten, niet gekozen:
de armband beslaat horizontaal 25-74% en verticaal 30-60% van het kader. Een
tekstkolom links zou dus op het linkeruiteinde van de armband vallen, en in de
linkerbovenhoek hangt het rode blad. Vandaar kop boven, bediening onder, en het
midden vrij. De sluier dimt alleen die twee banden.

| | desktop | mobiel |
|---|---|---|
| sectie | 16:9, 1387×780 | **1:1, 375×375** |
| kop eindigt | 161 | 86 |
| juweel | 234-468 | 113-225 |
| bediening begint | 535 | 234 |

Mobiel is 1:1 omdat dat het middelste 56% van het kader toont (22-78%) en de
armband daar met marge binnen blijft; vanaf 4:5 wordt hij afgesneden, en 16:9
laat maar 211 px over — te weinig voor de bediening. Verticaal wordt niets
weggesneden. De swatches zijn daar alleen de kleurstip, want de naam van de
gekozen kleur staat al in de `COLOR`-regel; het label blijft in de DOM en is
alleen visueel verborgen, anders verliezen de radioknoppen hun toegankelijke
naam. Die stippen zijn 45×34 px — bewust onder de 44 px-richtlijn, op verzoek.

## Assets op de Shopify-CDN

Twee masters (forward/reverse, 1280×720, 6,37 s) met een geforceerde keyframe
op elke clipgrens, plus zeven posters van 1280×720. De poster is per
constructie het laatste frame van de opkomst, dus de sectie kan nooit op leeg
water blijven staan — dat was de fout van de eerste ronde.

## Wat open staat

- **Koningsblauw is op 26-09 als echte Colorway aangemaakt** (positie 7,
  17/19 CM, €39,99) op eigenaarsbeslissing, mét de bekende risico's: geen
  leveranciers-SKU en geen materiaalbewijs. Dat is een geaccepteerd risico,
  geen opgelost punt.
- Die twee varianten hebben **geen doorstreepprijs**, de andere twaalf wél
  (€89,99). Shopify erfde die automatisch mee; ik heb hem gewist omdat een
  nieuw verzonnen ankerprijs launch-audit blocker #4 zou uitbreiden. Zichtbaar
  inconsistent tot de andere 94 varianten zijn opgeschoond.
- De naad is nooit met het blote oog in een echte browser beoordeeld. De
  preview-pane componeert niet en levert geen frame-callbacks; de 0,2-0,7×
  komt van de gerenderde switch-bestanden, niet uit de live sectie.
- De koningsblauwe bron is 640×360 opgeschaald — de zwakste van de zeven.
- Goud en groen openen op een splashkroon in plaats van leeg water; de
  Gemini-reeks heeft daar geen kalm moment. De naad haalt het toch, omdat hoge
  beweging hem net zo goed verbergt.
