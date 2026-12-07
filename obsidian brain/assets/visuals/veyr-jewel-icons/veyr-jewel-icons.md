---
tags: [veyr, visuals, iconen, theme]
project_id: serhat-second-brain
knowledge_id: veyr-jewel-icons
type: procedure
status: in-draft
updated: 2026-12-06
fact_carrier: false
owner: Serhat
---

# VEYR jewel-iconen in de trust strip

Serhat leverde op 22-09 zeven geanimeerde SVG-iconen (bron: `sources/veyr/veyr-jewel-icons-preview-2026-09-22.html`).
Ze mappen 1:1 op de zeven items van de drum in `snippets/veyr-trust-strip.liquid`.

## Wat er anders is dan de oude iconen

| | oud | nieuw |
|---|---|---|
| viewBox | 24x24 | 128x128 |
| opbouw | alleen `<path>` | `<path>`, `<circle>`, `<rect>`, `<g>` |
| kleur | eenkleurig groen via `stroke: currentColor` | eigen gradienten, filter, volle kleur |
| animatie | van de strip (`veyrStripPulse`, `veyrStripStroke`) | eigen, per icoon gescoped |

Drie ingrepen waren daarom nodig, en ze zijn geen smaak maar noodzaak:

1. **`.veyr-strip__icon path { fill: none; stroke: currentColor }` is verwijderd.** Die regel
   haalde elke vulling weg en zou elk icoon als een groene omtrek tekenen.
2. **Het slot groeide van 19px naar 46px** (36px onder 640px). De iconen zijn getekend voor
   120-140px; op 19px waren de facetten en het email onzichtbaar. De bandhoogte (104/84px)
   is ongewijzigd, dus het `--veyr-hero-strip`-contract met de hero blijft gelden.
3. **Elke id krijgt het achtervoegsel `{{ icon_uid }}`** (= de render-variant). Een gradient
   wordt via id aangeroepen; twee instanties op een pagina zouden anders een set defs delen.

De oude `veyrStripPulse` en `veyrStripStroke` zijn geschrapt: bovenop de eigen animatie van
een icoon leverden ze twee ritmes op hetzelfde element.

## Gemeten valkuil bij het bouwen

De eerste build zette het achtervoegsel **twee keer** in elke `url(#...)`-verwijzing, terwijl
de definitie het een keer had. Geen enkele gradient zou zijn opgelost en de iconen hadden
zwart gerenderd. Oorzaak: de CSS-selectorregel (`#id` gevolgd door `[\s.{,:]`) raakte naderhand
ook `url(#id{{ icon_uid }})`, omdat `{` in die tekenklasse zat. Opgelost door de selectorregel
eerst te draaien en `{` uit de lookahead te halen. `build.py` heeft er nu een poort voor.

## Poorten in `build.py`

Zeven svg's aanwezig; geen stroke-override in de code (commentaar uitgezonderd); geen
botsende strip-animatie; alle gemeten waarden van de 09-09-dichtheidsronde intact
(`--veyr-strip-r` 300/190px, speeds 16/14, keyframes op 14,3% en 85,7%); geen dubbel
achtervoegsel; elke gebruikte gradient bestaat ook echt.

## Staat

Gebouwd 22-09: **62.543 bytes, md5 `407ef7ba9b183fcbb59970772863f30a`**, gzip 11.058 bytes.
Geschreven naar draft `204946178382` "Fable + Ambassadors 21-09" en byte-exact teruggelezen.
Die draft staat op `UNPUBLISHED`. Lokaal gerenderd op 1440 en 390 (`strip-desktop.png`,
`strip-mobiel.png`): gradienten lossen op, 9 defs per icoon, kleuren kloppen.

**Niet gedaan:** geen publicatie, geen live verificatie, en de vier losse
`assets/veyr-intro-chain-*.svg` zijn niet aangeraakt.

**Opvolger (06-12):** in draft `211644678478` vervangen door de globe-strip, zie
[[veyr-globe-marquee]]. MAIN `204946178382` draait nog deze versie (`407ef7ba...`, gemeten 06-12).
