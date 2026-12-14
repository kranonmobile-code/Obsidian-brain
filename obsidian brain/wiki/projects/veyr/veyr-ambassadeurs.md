---
tags:
  - veyr
  - ambassadeurs
  - commissie
project_id: serhat-second-brain
knowledge_id: veyr-ambassador-program
type: werkplan
status: voorstel
confidence: research-backed
updated: 2026-12-14
verified_at: 2026-12-14T01:42:06+01:00
owner: Serhat
review_after: 2026-12-28
authority_for:
  - ambassador-program
---

# 🤝 VEYR — ambassadeursprogramma

> [!abstract] Waarom deze pagina
> Het programma draaide sinds 21-09 in de themes en in een eigen Supabase-backend, maar had geen eigen notitie: de router vond niets voor "ambassadeur" of "commissie". Deze pagina is de eigenaar van hoe het programma nu staat en van het voorstel om er een systeem met teambonus van te maken (Serhats vraag van 14-12).

## Wat er nu draait — gemeten 2026-12-14

Gelezen in Supabase (`amb_config`, alleen configuratie, geen persoonsgegevens) en in de broncode van de edge function `veyr-ambassadors` (v6).

| Onderdeel | Gemeten | Status |
|---|---|---|
| Backend | Supabase-project `veyr-ambassadors`: aanmelden, codes, Shopify-orderwebhook, commissies, uitbetalingen naar IBAN, adminpagina | `gepubliceerd` |
| Commissiebasis | **`netto_omzet`, 10%**: 10% van de productomzet excl. btw, na klantkorting | `gepubliceerd` |
| Klantkorting per code | 10% | `gepubliceerd` |
| Wachttijd / minimum | `wachttijd_dagen` = 14 / **€1** | `gepubliceerd` |
| Kostprijzen | `amb_variant_costs` is leeg en **geen enkele actieve variant** heeft in Shopify een *Cost per item* | gemeten |
| Aantallen | 4 aanmeldingen, 0 commissies, 0 uitbetalingen | gemeten |
| Teambonus / sponsors | Bestaat niet: geen sponsorveld, geen niveaus | gemeten |

> [!warning] Pagina en backend zeggen twee verschillende dingen
> De aanmeldpagina belooft *"a 10% share of the **margin**"* en een minimum van **€10**. De backend rekent op **netto-omzet** en betaalt vanaf **€1**. Netto-omzet is ruimer dan marge, dus vandaag krijgt een ambassadeur méér dan de pagina zegt. Zolang er 0 commissies zijn kost dat niets; vóór de eerste uitbetaling moeten pagina en backend hetzelfde zeggen.

De backend kan al rekenen op marge (`commissie_basis = marge`): marge = productomzet excl. btw na korting − *Cost per item* van de variant in Shopify. Een vaste marge per product vraagt dus alleen dat de Fullfilz-kost per variant in Shopify staat.

## Voorstel — teambonus met een vaste bovengrens

Serhat, 14-12: ambassadeurs krijgen **13% van de winstmarge**, mogen zelf ambassadeurs aanbrengen, en wie iemand aanbracht verdient een deel van diens verdiensten.

> [!success] Beslist 2026-12-14: **13% · 30% · 10%**
> Serhat koos de aanbevolen verhouding hieronder → [[decisions]]. Nog niet ingebouwd; de regel “teambonus alleen in een maand met eigen verkoop” blijft een voorstel.

### De regels

1. **Verkoper:** 13% van de marge van elke betaalde order met zijn code.
2. **Sponsor** (wie de verkoper aanbracht): een vast deel van wat de verkoper verdient.
3. **Tweede lijn** (wie de sponsor aanbracht): een kleiner vast deel van wat de verkoper verdient.
4. **Daaronder niets.** Drie niveaus, nooit meer. Daardoor ligt de totale kost per order vast, hoe groot het team ook wordt.
5. Teambonus wordt pas opeisbaar als de order definitief is (na de wachttijd hierboven), net als de commissie. Een retour schrapt alle drie.

### Twee verhoudingen naast elkaar

Aannames, tot de echte Fullfilz-bedragen er zijn: 10% klantkorting, 21% btw, **€6 Fullfilz-kost per stuk** (catalogus: inkoop $1,00–6,18 per stuk, mediaan rond $1,50; verzending staat niet in de catalogus), betaalkost 2,5% + €0,25.

| Order van €24,99 | Serhats verhouding 13% · 10% · 1% | **Aanbevolen 13% · 30% · 10%** |
|---|---|---|
| Marge (€18,59 excl. btw − €6) | €12,59 | €12,59 |
| Verkoper | €1,64 | €1,64 |
| Sponsor | €0,16 | **€0,49** |
| Tweede lijn | €0,02 | **€0,16** |
| Totaal naar ambassadeurs | €1,82 (14,4% van de marge) | €2,29 (**18,2%** van de marge) |
| VEYR houdt over, na betaalkost | €9,96 | €9,48 |

Bij €39,99 wordt dat €3,09 / €0,93 / €0,31 met de aanbevolen verhouding; VEYR houdt €18,27 over.

Waarom 30% en 10% in plaats van 10% en 1%:

- **Met 10% en 1% is de teambonus symbolisch.** Een sponsor verdient 16 cent per verkoop van zijn rekruut, de tweede lijn 2 cent. Dat is geen reden om iemand aan te brengen en het kost wel administratie per order.
- **De bovengrens blijft laag.** Hoe groot het team ook wordt, per order gaat er maximaal 18,2% van de marge naar ambassadeurs. Op een ambassadeursorder zijn er geen advertentiekosten, dus VEYR verdient er meer aan dan aan een order uit advertenties.
- **Verkopen blijft het meeste opleveren.** Wie zelf verkoopt, verdient altijd ruim drie keer meer dan zijn sponsor aan dezelfde order. Dat houdt het systeem bij verkopen en weg van werven.
- **De grootste kost is de klantkorting, niet de commissie.** 10% korting op €24,99 kost €2,50, meer dan alle drie de niveaus samen.
- **13% van de marge is iets minder dan wat er nu staat.** Nu: 10% van de netto-omzet = €1,86 op dezelfde order; voorstel: €1,64.

## Grenzen die het legaal houden

Een **piramidesysteem** is in België verboden als de deelnemer *tegen betaling* kans maakt op een vergoeding die eerder uit het aanbrengen van nieuwe deelnemers komt dan uit verkoop (art. VI.100, 14° WER voor consumenten; dezelfde regel bestaat tussen ondernemingen). Een systeem waarin alleen echte verkopen geld opleveren valt daar niet onder, als het zo blijft:

- **Gratis instappen**: geen inschrijfgeld, geen starterspakket, geen verplichte aankoop, ooit.
- **Alleen verkopen tellen**: niets voor een aanmelding zelf. Eigen bestellingen tellen niet (staat al in de voorwaarden).
- **Teambonus alleen in een maand waarin je zelf iets verkocht.** Houdt de nadruk op verkopen. (Voorgesteld, nog niet beslist.)
- **Geen inkomensbeloftes** bij het werven: geen "verdien €500 per maand". Dat raakt ook de trust-regel.
- **Publiek heet het "teambonus"**, nooit "piramide".

**Fiscaal:** VEYR moet een **fiche 281.50** indienen voor elke ambassadeur die in een jaar meer dan **€250** ontvangt (drempel sinds KB 10-04-2022, circulaire 2022/C/96). De ambassadeur geeft het zelf aan. Of iemand die er regelmatig van leeft zelfstandige moet worden, is een vraag voor de boekhouder: niet nagekeken.

## Bouwstand — 2026-12-14

Gebouwd en getest op branch `claude/ambassador-teambonus` (commits `34d82c9`, `57feb46`), **niets uitgerold**. De live functie is nog v6, de database ongewijzigd, de pagina's ongewijzigd.

| Stap | Waar | Stand |
|---|---|---|
| Teambonus per order: tot twee extra rijen (niveau 1 en 2), zelfde wachttijd, refund verlaagt, annulering zet op nul, ontbrekende kostprijs houdt vast, uitbetaalde rij wordt nooit herschreven | edge function `veyr-ambassadors` | in-draft (code), 48/48 tests |
| Sponsor vastleggen: uitnodigingslink `?ref=CODE` of code invullen; alleen een actieve ambassador telt | `/signup` + aanmeldpagina | in-draft |
| Beheer: beide percentages in Instellingen, sponsor en teamgrootte per ambassador, knop "Sponsor instellen" die een kring weigert | `/admin` | in-draft |
| Database: `sponsor_id`, `niveau`, `bron_commissie_id`, één rij per order én niveau, percentages starten op 0 | migratie `20261214000000` | in-draft; twee keer gedraaid tegen een Postgres-kopie van de live constraints |
| Aanmeldpagina en dashboard: 13 % marge, teambonus, uitnodigingsveld, teamblok met alleen aantallen | body van de Shopify-pagina's (`veyr-ambassadors/shopify-pages/`) | in-draft; gerenderd op 393 px met een nagebootste backend |
| Fullfilz-kost per stuk (inkoop + verzending) als *Cost per item* op elke variant | Shopify-producten | **ontbreekt**: alle 32 actieve producten hebben geen kostprijs |

> [!warning] De pagina's zitten niet in het thema
> Gemeten 14-12: `/pages/ambassadors` en `/pages/ambassador-dashboard` hebben geen eigen sjabloon; hun inhoud staat in het body-veld van de pagina. De themasectie `veyr-ambassador.liquid` in de draft wordt door geen enkele live pagina gebruikt. Een themawijziging verandert daar dus niets.

**Volgorde van uitrollen, elk met Serhats akkoord:**

1. Migratie op de live database (additief, percentages op 0: verandert nog niets aan wat iemand verdient).
2. Beide functies uitrollen (`veyr-ambassadors` en `veyr`).
3. Fullfilz-kosten in Shopify zetten. Zonder die kosten komt elke commissie op `nazien`.
4. In het beheer: basis `marge`, 13 %, teambonus 30 en 10.
5. Pas dan de twee pagina-bodies bijwerken (`pageUpdate`), zodat de pagina niets belooft wat de backend nog niet betaalt.

## Open

- De echte Fullfilz-kost per product, inclusief verzending. Pas dan zijn de bedragen hierboven echte cijfers.
- De btw-status van VEYR: zonder btw-plicht stijgt de marge op €24,99 naar €16,49 en de verkoper krijgt €2,14.
- Of de regel "zelf iets verkocht" erin komt.
- Twee eigenaarsnotities: deze en de oudere `veyr-ambassadors.md` op de niet-samengevoegde branch van 26-09. Bij het samenvoegen blijft er één over; die oudere wijst intussen naar deze beslissing.
- De minimumuitbetaling: de oude pagina zegt €10, `amb_config` zegt €1. De nieuwe pagina verwijst naar het dashboard, dat het echte bedrag uit de backend toont.

Verwant: [[veyr-prijsarchitectuur]] · [[current-state]] · [[veyr]]
