---
tags: [veyr, visuals, aurelis, werkwijze]
project_id: serhat-second-brain
knowledge_id: aurelis-lokale-sessie
type: procedure
status: current
updated: 2026-09-25
fact_carrier: false
owner: Serhat
---

# Bracelet chooser: de map met clips lokaal laten verwerken

Deze sessie draait in de cloud en kan niet bij een map op Serhats pc. Een **lokale**
Claude Code-sessie kan dat wel. Het denkwerk hoeft daar niet opnieuw: `clip-kit.py`
staat in deze map en is getest op echte clips.

## Wat de lokale sessie moet doen

1. Repository openen (deze), zodat `clip-kit.py` er is.
2. `pip install imageio-ffmpeg pillow`
3. `python3 "obsidian brain/assets/visuals/aurelis-ravine/clip-kit.py" scan <map met clips>`
4. De contactvellen in `<map>/_kit/` bekijken en de bestanden hernoemen naar de kleur
   (`ijsblauw.mp4`, `groen.mp4`, ...). De bestandsnaam wordt de naam van elk webasset.
5. `... cut <map>` en daarna per paar `... switch <map> groen goud` om de naad te keuren.
6. De inhoud van `_kit/` terugkoppelen.

## Wat `clip-kit.py` doet, en waarom zo

Gemeten op 25-09: het videomodel levert `leeg water -> opkomst -> zweven`, kan geen
bevroren ankerframe leveren en reproduceert een referentieplaat niet exact. Dus meet het
script per clip tegen het **eigen** eerste frame - elke clip is zijn eigen referentie - en
legt de naad in de montage.

| bouwsteen | hoe |
|---|---|
| `in-<kleur>` | de opkomst, versneld naar 900 ms |
| `out-<kleur>` | diezelfde opkomst achteruit |
| `poster-<kleur>` | het stilste frame uit de zweefstaart |
| naad | dissolve, lengte instelbaar |

`switch` meet de naad en zet hem af tegen de normale beeldbeweging. Onder 2x is hij
onzichtbaar, boven 4x zie je hem. Gemeten op de eerste echte clips: **1,0 tot 1,1x** - de
snelheidsramp naar 900 ms maakt de beeldbeweging zo hoog dat de naad erin verdwijnt.

## Vier fouten die het script al voor je afvangt

Gevonden door het op echte clips te draaien, niet door erover na te denken:

1. **Posterframe koos altijd het laatste frame.** De bewegingsreeks werd met een 0,0
   opgevuld, en die won dus altijd als "stilste". Nu opgevuld met de buurwaarde.
2. **Zweefdetectie sloeg door.** Alleen "boven de drempel" is te bros: een opspattende
   waterkroon haalt die ook. Nu moet de aanwezigheid een halve seconde boven 70% blijven.
3. **Resolutie werd verkeerd gelezen** uit `SAR 1:1 DAR 16:9`. Nu het veld direct na het
   pixelformaat. Daardoor kwam aan het licht dat een van de clips echt **640x360** is in
   plaats van 720p - een generatie-instelling om na te kijken.
4. **`xfade` verliest zijn tijdbasis** als `fps` voor `setpts` komt. Volgorde is bindend:
   `trim -> setpts -> fps`.

## De prompt voor de lokale sessie

> In deze repository staat `obsidian brain/assets/visuals/aurelis-ravine/clip-kit.py`.
> Mijn clips staan in `<PAD>`. Lees eerst `LOKALE-SESSIE.md` en
> `aurelis-ravine-pipeline.md` in dezelfde map, draai dan `scan`, laat me de
> contactvellen zien, en stel voor hoe we de bestanden hernoemen. Daarna `cut`, en
> bouw per kleurpaar een `switch` zodat ik de naden kan keuren. Rapporteer de
> gemeten naadverhouding per paar en verander niets aan de originele clips.
