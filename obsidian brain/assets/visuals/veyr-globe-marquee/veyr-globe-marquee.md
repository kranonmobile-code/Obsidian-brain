---
tags: [veyr, visuals, trust-strip, theme]
project_id: serhat-second-brain
knowledge_id: veyr-globe-marquee
type: procedure
status: in-draft
updated: 2026-12-06
fact_carrier: false
owner: Serhat
---

# VEYR trust strip v11 — globe in het midden, USP's op een gebogen band

> **v13 (06-12, in-draft):** de bovenste ketting ligt half over de naad tussen hero-film en strip (die liet een donkere streep zien); de USP's zijn groter (desktop 15,5/12,5 px, mobiel 11/8,8 px) en staan dichter, drie keer herhaald op de band (21 plaatsen, was 14); de globe is nieuw: de rode ringen zijn weg en `veyr-globe-ribbon-v2.webp` is transparante chroom-roze tekst "VEYR JEWELRY ✦" zonder band, die twee keer rond de bol draait. Snippet 24.417 B, md5 `5cee825b…`, teruggelezen. Bewijs: `v13-draft-mobiel-strip.jpg`. Terug: `veyr-trust-strip.liquid` uit commit `cc6b5ec`.

Serhat leverde op 05-12 het "VEYR Globe Marquee"-pakket (globe als GLB en GIF, zes lijniconen,
kaart- en linttexturen, een LEESMIJ) met de vraag: "check afbeelding 6 en de folders voor nieuwe
usp strip inhoud. verander niet te veel, je mag je eigen ding doen als je het mooier kan maken."
Het pakket zelf staat niet in de vault; alleen de twee afgeleide texturen hieronder.

Status: **`in-draft`** op het ongepubliceerde thema `211644678478` (06-12, ~00:10Z). Niet
gepubliceerd, niet live-geverifieerd. MAIN `204946178382` draait nog de vorige strip met de
jewel-iconen ([[veyr-jewel-icons]]).

![v11 in de draft, desktop 1280 px](v11-draft-desktop-strip.jpg)
![v11 in de draft, mobiel 375 px](v11-draft-mobiel-strip.jpg)

## Wat er veranderde

- **Globe in het midden**, tussen en over de twee touwkettingen. Gebouwd in CSS met de
  kaart- en linttextuur uit het pakket (samen 67 kB), niet met de GLB (1,27 MB) of de GIF
  (2,5 MB): de strip staat boven de vouw en de enige three.js op de pagina laadt pas veel
  lager, met de AURELIS-sectie. De kaart draait onder een bolvormige schaduw; het lint
  "VEYR JEWELRY" is een echte gebogen CSS-3D-band van 24 panelen die de andere kant op draait.
- **De USP's lopen als één doorlopende band op een cilinder**: vooraan scherp naast de globe,
  naar de randen toe gedraaid, samengedrukt en vervaagd. Het midden van de band is weggemaskeerd,
  zodat bewegende tekst nooit door de globe loopt.
- **Iconen**: de rosé-chrome lijniconen uit het pakket. Voor pakje en retourpijl had het pakket
  niets; die zijn in dezelfde stijl getekend.
- **Tekst ongewijzigd**, item voor item. De eigen labels van het pakket (316L, hypoallergeen,
  waterbestendig, roestvrij) en het waterdruppelicoon zijn **niet** gebruikt: dat zijn
  productclaims zonder bewijs (trust gate, zie de claimregels in de merkbestanden).
- Snelheid: `ticker_speed` uit de hero stuurt de band; één volle omwenteling duurt
  4 × `ticker_speed` seconden (16 → 64 s).
- Buiten beeld pauzeert de strip (IntersectionObserver). Bij `prefers-reduced-motion`: een
  stilstaande globe en de bestaande platte, scrollbare rij. De tweede kopie van de band is
  `aria-hidden`.

## Uitrol (06-12), nagemeten via de Admin API

| Bestand | Waar | Bytes | md5 |
|---|---|---|---|
| `snippets/veyr-trust-strip.liquid` | thema `211644678478` | 24.824 | `7be9e6c9…` (= `veyr-trust-strip.liquid` hier) |
| `veyr-globe-map-v1.webp` | Files (READY) | 46.886 | 1024 × 512 |
| `veyr-globe-ribbon-v1.webp` | Files (READY) | 20.566 | 2048 × 192 |

Terug naar de vorige strip: `snippets/veyr-trust-strip.liquid` van MAIN `204946178382`
(62.543 B, md5 `407ef7ba…`, gemeten 06-12) terugzetten in de draft. Niet getest: een echte
iPhone.
