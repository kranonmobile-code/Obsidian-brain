---
tags:
  - kennis
  - meta
  - werkwijze
project_id: serhat-second-brain
knowledge_id: knowledge-context-discipline
type: methode
status: current
confidence: reasoned
updated: 2026-08-18
fact_carrier: false
owner: Serhat
review_after: 2026-10-01
---

# 🧵 Contextdiscipline — bevelen geven, informatie verwerken, context leeg houden

> [!abstract] Waarom dit bestaat
> Opdracht van Serhat, 18-08: *"leer ook cost efficient commanderen, opdracht geven, info juist verwerken zonder context vol te laten geraken."* Terecht. Ik lees te veel in mijn eigen venster en betaal dat elke beurt opnieuw.

## Het probleem in één zin

**Alles wat ik lees, betaal ik voor de rest van het gesprek.** Een bestand van 8.000 tokens dat ik in beurt 3 open, zit er in beurt 40 nog steeds in. Een subagent die datzelfde bestand leest en 300 tokens conclusie teruggeeft, kost eenmalig meer en daarna niets.

## De drie regels

### 1 · Delegeer het lezen, niet het denken

Wie moet er lezen? Nooit ik, tenzij ik het oordeel zelf moet vellen.

| Situatie | Fout | Goed |
|---|---|---|
| "Wat staat er in die twaalf notities over X?" | twaalf keer Read | één agent die leest en antwoordt |
| "Klopt dit cijfer?" | het hele rapport openen | grep op het cijfer |
| "Werkt deze video?" | — | zelf kijken; dit is een oordeel, geen extractie |

**De scheidslijn:** extractie en samenvatting gaan naar een agent. **Oordeel, smaak en verantwoordelijkheid blijven bij mij.** Ik mag niet delegeren wat ik daarna als mijn eigen conclusie presenteer.

### 2 · Kijk voor je leest

Bijna elke vraag is te beantwoorden zonder een heel bestand te openen.

```bash
grep -c "patroon" bestand            # hoeveel
grep -n "^## " bestand               # de structuur, ~200 tokens
sed -n '40,60p' bestand              # alleen dat blok
python script.py | tail -20          # laat het script aggregeren
```

De regel: **laat het gereedschap tellen, filteren en samenvatten — niet mijn contextvenster.** Een script dat 6.000 bestanden leest en zes regels teruggeeft, kost zes regels.

### 3 · Schrijf naar schijf, niet naar het gesprek

Tussenresultaten horen in een bestand. Grote uitvoer gaat naar de scratchpad en ik lees alleen wat ik nodig heb. En: **wat ik net geschreven heb, lees ik niet terug** — de schrijfactie zou gefaald hebben als het niet gelukt was.

## Hoe je een agent een goede opdracht geeft

Een dure opdracht is een vage opdracht: de agent zoekt breed, levert veel, en ik moet alles lezen. Vijf onderdelen maken hem goedkoop:

| Onderdeel | Waarom |
|---|---|
| **De vorm van het antwoord** (schema) | dwingt structuur af en voorkomt proza dat ik moet uitkammen |
| **De bewijsstandaard vooraf** | "markeer elke bewering STERK/MATIG/ZWAK" levert bruikbaar materiaal in plaats van meningen |
| **"Conclusies, geen samenvattingen"** | anders krijg ik een navertelling van wat er gelezen is |
| **De grens van de scope** | "alleen BE/NL", "alleen 2025-2026" scheelt de helft |
| **Wat er al in huis is** | verwijs naar bestaande notities, anders zoekt de agent opnieuw uit wat we al weten |

En één die het meest oplevert: **vraag om een tegentoetser.** Een tweede agent die actief naar tegenbewijs zoekt, kost één agent en vangt fouten die anders in de vault belanden. Dat heeft op 18-08 mijn eigen nikkelfout gevangen.

## Wat ik zelf moet blijven doen

- **Beeld beoordelen.** Niet delegeren — en niet op een contactsheet ([[productfotografie]]).
- **De merkkern bewaken.** Een agent kent de wereld niet.
- **De eindconclusie.** Ik mag een agent laten zoeken, niet laten beslissen.
- **Fouten toegeven.** Een agent die mijn fout vindt, verandert niets aan wie hem maakte.

## Meetbaar maken

Er is geen drempel voor contextgebruik in `brain-check.py`, want ik kan mijn eigen venster niet meten. Wat wél kan: de **vaste startkosten** laag houden. Die zijn nu:

| Onderdeel | Gemeten 18-08 |
|---|---|
| `CLAUDE.md` | ~1.617 tokens |
| `AGENTS.md` | ~1.420 |
| `CLAUDE.local.md` | ~568 |
| Hook: `current-state` | ~1.337 |
| Hook: `brain-check --brief` | ~120 |
| **Vast totaal** | **~5.060 tokens per sessie** |

Dat is aanvaardbaar en het is de reden dat [[log]] gesplitst is en dat notities in het **vaste leespad** onder 4.000 tokens moeten blijven (T6). Een naslagwerk met `lookup: true` mag groter zijn — dat open je selectief, niet elke sessie; T6 meet wat het vaste leespad kost, niet wat groot is. Elke notitie die groeit, groeit in de kosten van elke sessie die haar opent.

## Gerelateerd

- [[werkwijze]] — het sessieritueel; deze pagina zegt hoe je dat ritueel goedkoop houdt.
- [[brein-architectuur]] — waarom notitiegrootte een drempel heeft.
- [[kennisgrenzen]] — wat ik wel en niet mag delegeren, en waarom.
