# VEYR Ambassador CTA v2

Status: `in-draft` op de VEYR-draft (zie [[current-state]] voor het theme-ID). Niet gepubliceerd.

De homepage-band die naar `/pages/ambassadors` leidt, opnieuw opgebouwd naar Serhats mockup van 2026-12-11. De opbouw:

- een stenen ondergrond met gloeiende splinters;
- het VEYR-embleem in goud boven "Ambassadors";
- een octagonale gouden naamplaat `YOURNAME10` met kettingen erachter;
- de kop "No logo on the piece. / Your name on the code.";
- twee glazen badges met de voorwaarden;
- een koperen pilknop "Join ambassadors";
- de kleine lettertjes onderaan.

## Waarom zo gebouwd

- **Alles is echte tekst.** De aangeleverde renders van de plaat en de badges hebben de tekst in het beeld gebakken. Ik heb ze in CSS nagebouwd: een gouden octagon via `clip-path`, zwart glas, vier schroeven en metalen letters via `background-clip: text`. Zo blijft alles leesbaar voor zoekmachines en schermlezers, en kun je het in de editor aanpassen: de code, het percentage, de badgeteksten en de knop.
- **Eén focuspunt.** De plaat ligt vóór de kettingen; de steen en de splinters dragen alleen de sfeer. Bij het in beeld komen glijdt één keer een lichtstreep over het glas. Bij `prefers-reduced-motion` gebeurt dat niet.
- **Het beeld werkt mee.** De achtergrond is staand op de telefoon en vierkant vanaf 750 px, en wordt verdonkerd waar tekst staat. De kettingen zijn een echte alpha-uitsnede: de dekking volgt het helderste kanaal en de kleur is ont-premultiplied, zodat er geen grijze randen ontstaan. Het beeld is boven en onder bijgesneden; een masker laat die randen zacht uitlopen.
- **Geen nieuwe claims.** De getallen zijn Serhats eigen voorwaarden die al op de site stonden: 10 % korting, een aandeel per bestelling, en uitbetaling na de retourtermijn van 14 dagen.

## Productgetrouwheid — open punt

De kettingen zijn een AI-render: een pavé-cuban in goud en zilver, een gladde curb en een rope. Ze lijken op catalogusstukken zoals de `Pavé Cuban Bracelet`, `Curb Bracelet - 10 MM` en `Rope Bracelet - 6 MM`, maar het zijn geen foto's van die stukken. Ze staan hier als sfeer en niet als productbeeld, en er hangt geen productlink aan. Een render die een echt artikel suggereert, valt wel onder de visuele lock (product fidelity). Wil je het strikt houden, vervang de render dan door een uitsnede van echte productfoto's.

## Bestanden

| Theme / Files | Lokaal | md5 |
|---|---|---|
| `sections/veyr-ambassador-cta.liquid` | `theme/veyr-ambassador-cta.liquid` | `d5a2ccc73ed82cfdea695c5116b8569d` |
| Files `veyr-amb-bg-portrait.webp` (900×1600, 26 kB) | `web/` | gegenereerd door `tools/prep-images.py` |
| Files `veyr-amb-bg-square.webp` (1600×1600, 59 kB) | `web/` | idem |
| Files `veyr-amb-chains.webp` (1400×749, alpha, 241 kB) | `web/` | idem |

- `templates/index.json`: alleen `button_label` is gewijzigd van "Become an ambassador" naar "Join ambassadors". De volledige kopie en de md5 staan bij de [Category Rail](../veyr-category-rail/README.md).
- De bronrenders zijn Serhats aangeleverde afbeeldingen van 2026-12-11. Steen, kettingen en de mockup zijn niet in de vault opgenomen; alleen de afgeleide webbeelden staan in `web/`.

## Terugdraaien

`theme/rollback/veyr-ambassador-cta.v1.liquid` is de vorige sectie, byte-exact (md5 `b0cb914812fc228efe5f72abc95cd88b`). Zet die terug, en zet in `index.json` de knoptekst eventueel terug naar "Become an ambassador". De nieuwe instellingen voor de badges vallen dan gewoon weg.

## Geverifieerd (2026-12-11, preview van de draft)

- Bij 390 px:
  - de sectie is 731 px hoog;
  - de plaat is 327×81 px en `YOURNAME10` staat op één regel;
  - er is geen horizontale overloop;
  - de badges staan naast elkaar en de knop is 354×55 px;
  - "Your word, your code" is leesbaar, met een donkere halo boven de ketting.
- Bij 800 px: de vierkante achtergrond laadt, de kettingen lopen boven en onder zacht uit en er is geen snijrand.
- De beelden zijn `READY` op de Shopify-CDN, en de sectie-md5 op de draft is gelijk aan de lokale bytes.

Niet geverifieerd: een echte iPhone, en de kale bezoekersweergave op MAIN.
