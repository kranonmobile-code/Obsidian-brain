---
tags: [archief, log-detail]
project_id: serhat-second-brain
knowledge_id: log-detail-2026-09
type: log-detail
status: historical
fact_carrier: false
lookup: true
updated: 2026-09-07
---

# Logdetail 2026-09 - log-detail-2026-09

> [!info] Immutable detail archive. The active [[log]] keeps every original header and points here.

---
## [2026-09-02] verify | Volledige storefront-hermeting op deadlinedag: verzonnen reviews blijken live

Op Serhats opdracht (repo-audit, VEYR-optimalisatie, conversie en vertrouwen op de doeldraft) eerst alle negen scopes hermeten omdat zij stale waren. Repo: `main` `e499842`, 7/7 CI groen, 0 open PR's. Shopify: plan is nu **Basic** (besluit 09-08 alsnog uitgevoerd), MAIN ongewijzigd `202626138446`, doeldraft `202653794638` op 28-08 buiten Claude-sessies bewerkt, wachtwoordpoort nog uit, 28 actief, 1 order, 2 klanten. Policies ongewijzigd sinds 17-03 met alle placeholders; `ZAEVR` bestaat niet; 9/28 producten onzichtbaar; 94/94 doorgestreept. Draft versus MAIN: countdown uitgeschakeld en `Lifelong warranty` verwijderd in de draft, `product.json` byte-identiek, en een nieuwe AURELIS Ball Court-sectie met gegenereerde video. **Kernvondst:** `sections/veyr-product-main.liquid` (zelfde MD5 op MAIN en draft) hardcodeert ongevoorwaardelijk *4.9/5 from 1,200+ verified customers*, `60-day returns`, `Limited offer while stock lasts`, `surgical-grade`/`medical implant` en *Shower, swim, sweat*; live bevestigd op de Curb Chain-PDP op 02-09 12:21Z. De 18-08-meting "geen reviews" gold voor het toenmalige thema; de themawissel van 22-08 bracht het blok terug en de audit van 24-08 zag het niet. Niets aan de winkel gewijzigd, uitsluitend gelezen; vastgelegd in [[current-state]] en [[hot]].

## [2026-09-02] fix | Verzonnen reviews en 60-day uit de doeldraft; policies geblokkeerd op rechten

Serhat gaf akkoord voor punt 1, 2, 6 en 8. **Uitgevoerd op draft `202653794638`:** het ongevoorwaardelijke ratingblok (*4.9/5 from 1,200+ verified customers*, sterren, avatars) is volledig uit `sections/veyr-product-main.liquid` verwijderd — niet verborgen, want de aria-label zou dan in de DOM blijven — en elke `60-day` is `14-day` geworden, in de hardgecodeerde span, de inline defaults, de schema-defaults en de settings in `templates/product.json`. Omdat ze in dezelfde regels stonden en de nieuwe policytekst zouden tegenspreken zijn ook `Lifetime quality` en `no questions asked` vervallen. Het bestand is via een staged upload geschreven en teruggelezen: MD5 `6fa211dd…`, 58.570 bytes, nul treffers op alle zes verwijderde strings. MAIN `202626138446` is niet aangeraakt en blijft op MD5 `c971f359…`; Shopify blokkeert schrijven naar het live thema. **Niet uitgevoerd:** `shopPolicyUpdate` gaf `Access denied … write_legal_policies`, dus retour- en verzendbeleid staan onveranderd live op de sjabloontekst van 17-03. Beide vervangteksten zijn volledig opgesteld en aan Serhat geleverd voor Admin → Settings → Policies; postadres, KBO/btw en retouradres blijven ontbreken en kan alleen hij aanleveren. Geen publicatie uitgevoerd.

## [2026-09-02] fix | Live-Bar-sale weg uit de doeldraft; levertijd verklaard op 10 dagen

Twee losse opdrachten van Serhat. **Punt 5, uitgevoerd op draft `202653794638`:** het blok `lb_sale` (*Sale live on selected chains & bracelets* / *No code needed at checkout*) is volledig uit `blocks` én `block_order` van `templates/index.json` verwijderd. Feitelijke nuance die ik niet als mijn verdienste mag voorstellen: het blok stond al vóór deze sessie op `disabled: true`, dus er was niets zichtbaars om weg te halen. Wat wél verdwijnt, is dat één toggle in de theme-editor een sale terug live zet die niet bestaat — er is geen actie en `ZAEVR` is nog steeds `null`. Werkwijze: het bestand is byte-exact gereconstrueerd en bewezen tegen Shopify's eigen MD5 (`c59309b7…`, 22.364 bytes) vóór de bewerking, daarna via staged upload geschreven en teruggelezen op MD5 `440658c7…`, 21.973 bytes, met nul treffers op `lb_sale`, `Sale live` en `No code needed`; sectievolgorde en alle andere secties zijn aantoonbaar ongewijzigd. MAIN is niet aangeraakt. **Levertijd:** Serhat verklaart de levertijd op *maximaal 10 dagen*, na mijn pushback dat 7 dagen botste met de enige echte order (gefulfild vanuit China). Dat is een eigenaarsverklaring en dus het feit; [[current-state]] draagt de nieuwe waarde met datum 02-09, de 7 dagen zijn `vervangen`, en [[decisions]] houdt de reden vast. De verzendtekst is opnieuw opgesteld met 10 dagen en geleverd. **Niet uitgevoerd:** de policy staat nog steeds live op de sjabloontekst van 17-03 — `shopPolicyUpdate` blijft geblokkeerd op `write_legal_policies`, dus alleen Serhat kan opslaan. Eén open punt vastgelegd: 10 kalenderdagen of 10 werkdagen → [[open-questions]]. Geen publicatie, geen wijziging aan MAIN.

## [2026-09-06] build | Twee nieuwe secties, een kwaliteitspagina en een 3D-kettingbar op FABLE

Serhats opdracht van 04-09 uitgevoerd op draft `Fable ` `203734876494`: `veyr_material` (*Does it go green?*, 316L als materiaalklasse), `veyr_manifesto` (*No name on the metal. No face on the figure.*), `veyr-quality-page` + `templates/page.quality.json`, en een 3D-drum in de kettingbar. Bestanden, checksums en de gemeten preview: [[current-state]]; copyredenering: [[veyr-overtuigingskader]]; de vier keuzes: [[decisions]].

Drie dingen uit de briefing heb ik bewust níét gebouwd, met de reden gedateerd vastgelegd: de superlatieven (botsen met de `beslist` volume-as én zijn onbewijsbaar), de prijsvergelijking met naam genoemde concurrenten (art. VI.17 WER), en de levenslange garantie (art. 17 Richtlijn 2019/771 vereist naam en adres van de garant; hoofdstuk staat op `disabled: true`, concepttekst geleverd).

Twee eigen fouten rechtgezet. Een stille `themeFilesUpsert`-weigering kwam van een `default` op een `url`-setting; les: alleen de teruggelezen checksum bewijst een schrijfactie, de lege echo van de mutatie niet. En de platgeslagen bar bij reduced motion was scrollbaar maar niet toetsenbordbereikbaar; er staat nu een stop op, alleen wanneer de rij echt kan scrollen.

Niets gepubliceerd. Twee losse drafts, publicatiekandidaat nog te kiezen; drie onschadelijk gemaakte diagnosebestanden kan alleen Serhat in Admin verwijderen → [[open-questions]].

## [2026-09-06] build | Bewegingspas op de manifestsectie van FABLE

Serhats bewegingsbriefing uitgevoerd op `sections/veyr-manifesto.liquid` (draft `203734876494`). Zichtbare copy, links en claimregister niet aangeraakt. Meting en checksum: [[current-state]]; de twee keuzes die van mij zijn: [[decisions]].

Drie fouten die de meting opleverde en die ik heb hersteld: de Ken Burns schaalde omláág naar 0,57 doordat de factor als percentage in `calc()` belandde; de accentrand bleef hangen omdat op een hoog scherm alle vier de blokken boven de drempel 0,6 blijven en de observer dan nooit meer vuurt, dus komt de keuze nu uit een scroll-listener; en de introzin was op 768 px even groot als de kop. CLS uit de animaties is nul. Eén openstaande waarschuwing: 51 instellingen tegen een aanbevolen 40, direct gevolg van de eis dat elke kleur en timing instelbaar moet zijn. Niets gepubliceerd.

## [2026-09-06] build | Manifestsectie structureel herbouwd tot drie bedrijven

Serhat wees de bewegingspas van dezelfde dag af: beweging op dezelfde lijstlayout is decoratie, geen structuur. Terecht, en het staat als mijn eigen diagnose in [[creatieve-regie]]. De herbouw haalt zijn vorm uit bestaand materiaal — de boog uit [[veyr-merkkern]], het verhaalskelet uit [[veyr-overtuigingskader]] §3, peak-end uit [[consument-psychologie]] — niet uit smaak. Mechanisme, meting en checksum: [[current-state]]; de afweging: [[decisions]].

Vier eigen fouten die de meting ving en die ik heb hersteld: de eerste uitspraak stond op 36% dekking op het moment dat het podium vastklikte (scrollmapping herschreven), de regelbreedte maakte er een negenregelige toren van, `push` bestaat niet als Shopify-filter en zou pas op het echte thema stuk zijn gegaan, en ik zette `aria-hidden` op vervaagde uitspraken waardoor een schermlezer echte inhoud kwijt was afhankelijk van de scrollpositie. Ook drie meetfouten van mezelf: het "44% niets leesbaar" mat de hele pagina in plaats van de track, mijn opnamehelper gebruikte nog de oude mapping, en `scroll-behavior: smooth` in het thema maakte elke programmatische scroll geanimeerd waardoor de rail bevroren léék. Niets gepubliceerd.
