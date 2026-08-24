---
tags:
  - veyr
  - store
  - trust
  - procedure
project_id: serhat-second-brain
knowledge_id: veyr-trust-remediation
type: procedure
status: active
confidence: mixed
fact_carrier: false
updated: 2026-08-22
evidence_at: 2026-08-18T23:55Z
refuted_at: 2026-08-24
owner: Serhat
review_after: 2026-08-25
---

# 🛡️ VEYR — trust- en publicatieherstel

> [!danger] Dit is de herstelprocedure, niet het bewijs van de live toestand
> Begin bij [[current-state]]. De locaties hieronder zijn op `evidence_at` gemeten. Hercontroleer de doeltheme-preview vlak vóór publicatie en de publieke site vlak erna.
> Verouderde tekst die hieronder wordt geciteerd (zoals `60-day`) staat er als **te verwijderen storefrontstring**, nooit als geldend beleid. De geldende retourtermijn, levertijd en overige actuele waarden staan uitsluitend in [[current-state]].

> [!danger] Weerlegd op 2026-08-24 — twee groene klassen staan opnieuw live
> De voortgangstabel hieronder is de meting van 18-08 op het toen live thema. Sinds 22-08 is een ander thema MAIN, en de audit van 24-08 meet twee van die groene klassen opnieuw als klantzichtbaar → [[veyr-launch-audit-2026-08-24]] · [[current-state]]:
>
> | Klasse | Status 18-08 | Gemeten 24-08 |
> |---|---|---|
> | Retourtermijn tegenstrijdig | 🟢 consistent 14 dagen | 🔴 **`60-day returns` op elke PDP** (`templates/product.json`, themeniveau) naast 14 dagen elders; het retourbeleid zelf is nooit bewerkt en toont live placeholders |
> | Valse urgentie / countdown | 🟢 niet aangetroffen | 🔴 **countdown resets per pageload** boven kortingscode `ZAEVR`, die aantoonbaar niet bestaat (`codeDiscountNodeByCode` = null) |
> | Doorstreepte prijs | 🔴 28 van 28 | 🔴 **28/28 producten, 94/94 varianten**, nooit een werkelijk gehanteerde referentieprijs |
> | Variantnaam `18K Gold` | 🔴 18 producten | 🟠 audit telt **14 producten** als variantnaam en classificeert `high`, geen blocker — open discrepantie, zie [[current-state]] |
>
> De zin "beschrijft een probleem dat is opgelost" hieronder geldt daarmee **niet** voor `60-day`. Deze notitie blijft `fact_carrier: false`: de live stand staat uitsluitend in [[current-state]].

> [!success] Voortgang gemeten 18-08 — historische tabel, zie de weerlegging hierboven
> Hermeting op veyrjewelry.com (het live thema is intussen `202140418382`, een ander dan waarop de kaart hieronder is gemaakt):
>
> | Klasse | Status 13-08 | Status 18-08 |
> |---|---|---|
> | Reviewclaims (`1.200`, `4,9/5`, "verified buyer") | 🔴 live | 🟢 **weg** |
> | Retourtermijn tegenstrijdig | 🔴 `60-day` naast `14-day` | 🟢 **consistent 14 dagen, 4×** |
> | Valse urgentie / countdown | 🔴 | 🟢 **niet aangetroffen** |
> | Materiaalclaim `316L` | 🔴 ×9 | 🟠 ×8, nog steeds onbewezen |
> | `Water resistant` / `Corrosion-resistant` | — | 🟠 ×2 elk, nieuw gemeten |
> | Variantnaam `18K Gold` | niet gemeten | 🔴 **18 producten, nieuw gevonden** |
> | Doorstreepte prijs op alles | 🔴 | 🔴 28 van 28 |
>
> **De kaart met negen `60-day`-vindplaatsen hieronder is daarmee historisch.** Ze is gemaakt op een thema dat niet meer live is en beschrijft een probleem dat is opgelost. Bewaard als bewijs van de route, niet als werklijst.
>
> Wat resteert, gewogen op werkelijke schade: [[veyr-risicoladder]]. Opbouwvolgorde: [[veyr-vertrouwensladder]].

> [!warning] Staande claimuitzondering sinds 22-08
> Serhat heeft een exacte lijst materiaal-, gebruiks- en kwaliteitscopy voortaan toegestaan zonder nieuw per-SKU-bewijs; [[veyr-brand]] bezit de actuele lijst en [[decisions]] de gedateerde risicoacceptatie. Daarmee is ontbrekend bewijs voor die exacte strings geen **draftblocker** meer. Het blijft wel een bewijs- en compliancerisico: `publication_authority = owner_authorized` mag nooit als `evidence_status = verified` worden gelezen.

## Bekende probleemklassen

| Probleem | Feitelijke basis | Vereiste uitkomst |
|---|---|---|
| Storefront toont nog een vervangen retourtermijn naast de geldende | Live scan in [[current-state]]; het beleid zelf is beslist, dit is dus een **uitvoeringsfout**, geen open beleidsvraag | Overal uitsluitend de vastgelegde retourtermijn uit [[current-state]] — in policy, theme en checkout |
| Policy-placeholders | Live scan in [[current-state]] | Geen invulvelden meer; definitieve tekst operationeel en juridisch nagekeken |
| Niet-onderbouwde reviewclaims | Live scan + ordertelling | Alleen bewijsbare social proof |
| Niet-onderbouwde materiaal-/duurzaamheidsclaims | Live scan; samples/documentatie ontbreken | Buiten Serhats exacte staande claimlijst: verwijderen of per SKU bewijzen. Binnen die lijst: alleen als `owner_authorized + unverified/contradicted`, zonder lab-/certificeringsframing; bewijs later verbeteren zonder de risicoacceptatie als bewijs te herschrijven |
| “Worldwide shipping” | Alleen in draft; Shopify-zone dekte niet de hele wereld | Claim en werkelijke verzendzones exact laten overeenkomen |
| AURELIS zonder SKU | Admin API in [[current-state]] | Leveranciersmapping, echte voorraad en referentieprijs onderbouwen of product niet verkoopbaar maken |

## Kaart van de negen te verwijderen `60-day`-vermeldingen

Gemeten op 13-08 via gerenderde `shopify-section`-wrappers in het thema dat toen live stond (`201758441806`); welk thema nú live is, staat in [[current-state]]. Elke regel hieronder is een vindplaats van verouderde tekst die moet wijken voor de vastgelegde retourtermijn.

| # | Waar zichtbaar | Technische vindplaats | Wijzigroute |
|---|---|---|---|
| 1 | Announcement | `veyr_live_bar`, blok `lb_returns` | Theme editor → VEYR Live Bar → returns-tekst |
| 2 | Hero trustregel | `veyr_hero` → `trust_2` | Theme editor → VEYR Hero → Trust item 2 |
| 3–4 | USP-ticker, tweemaal | `sections/veyr-trust-ticker.liquid` | Code editor; zoek exact op `60-day` |
| 5 | Balk boven reviews | `sections/veyr-reviews.liquid`, `veyr-rv__trustbar` | Code editor |
| 6 | Footer op alle pagina’s | `sections/footer-group.json` → `custom_liquid_647F3K` | Theme editor → Footer → Custom Liquid |
| 7–9 | PDP icoonrij, trustregel en shipping-accordion | `sections/veyr-product-main.liquid`; `veyr-pdp__shipicon-dot`, `veyr-pdp__trust`, `veyr-acc__body` | Code editor |

Bij de announcement stond ook “Free & easy”, terwijl de werktekst in [[veyr-policies-14d]] retourverzending bij de klant legt. De retourtermijn zelf is beslist; wie de retourkost draagt is dat niet. Kies pas nieuwe copy nadat dat operationele punt bevestigd is.

## Veilige uitvoeringsvolgorde

1. **Verifieer de werkelijkheid opnieuw:** live theme-ID, doeltheme-ID, huidige policies, verzendzones, checkoutkosten en plan.
2. **Beslis de resterende operationele policyfeiten:** retouradres, retourkost, verzenddekking, gratis-verzenddrempel, verwerkingstijd, tracking, btw/douane en antwoordtermijn. Retourtermijn en maximale levertijd zijn al vastgelegd — neem die over uit [[current-state]] in plaats van ze opnieuw te bepalen. Meet daarnaast de werkelijke verwerkings- en levertijd bij Fullfiz: de vastgelegde maximale levertijd is beslist beleid, maar mag pas als klantbelofte in de storefront staan wanneer fulfilment aantoonbaar binnen die termijn levert.
3. **Laat de definitieve juridische tekst beoordelen.** Het beleid in [[veyr-policies-14d]] is beslist, maar de tekst is nog niet juridisch nagekeken en dus niet plak- of publicatieklaar.
4. **Maak een nieuwe rollbackkopie** als het huidige live thema intussen veranderde. De gemeten rollback `202070065486` is alleen een snapshot van 13-08.
5. **Werk één doeltheme bij** en scan de volledige preview op desktop en mobiel. Controleer themeblokken, policies, checkout, footer en PDP’s.
6. **Review en publiceren zijn twee aparte beslissingen.** Publiceer alleen na expliciete go.
7. **Live-verifieer in een schone sessie:** geen preview-cookie, meerdere productpagina’s, policies, cart en checkout. Werk daarna pas [[current-state]] bij met nieuw tijdstip en bron.

## Handmatige checkpoints voor Serhat

- Shopify → Settings → Plan: bevestig welk plan werkelijk actief en gefactureerd is.
- Bevestig KBO/btw-status en welke bedrijfsgegevens publiek mogen/moeten staan.
- Bevestig de nog openstaande operationele retour- en verzendbeloften (kost, adres, dekking, drempel, tracking) vóór policytekst wordt gebruikt; de retourtermijn en de maximale levertijd staan al vast in [[current-state]]. Controleer wel of fulfilment die maximale levertijd aantoonbaar haalt vóór ze als belofte op de site komt.
- Koppel AURELIS aan een echte Fullfiz-SKU en voorraadbron, of heroverweeg verkoopbaarheid.
- Bestel samples en verzamel leveranciersbewijs om de bewijsstatus van materiaalclaims te verbeteren. Dit blijft vereist voor `verified`, lab-/certificeringscopy en iedere claim buiten Serhats exacte lijst; het blokkeert de staand geautoriseerde risicocopy niet.
- Geef afzonderlijk akkoord voor publicatie; een preview-review is geen publicatiebevel.

## Actieve risicoacceptaties

[[decisions]] bewaart expliciete keuzes rond bestaande reviewclaims, “Worldwide shipping”, AURELIS, gefaseerde cleanup en sinds 22-08 de exacte staand toegestane materiaal-/kwaliteitscopy. Deze blijven zichtbaar als **bewuste risicoacceptaties**. Ze gelden niet als:

- bewijs dat een claim klopt;
- juridisch of platformakkoord;
- toestemming voor Claude om een claim buiten de exact gedateerde lijst, scope of positie uit te breiden;
- een automatisch geslaagde launch- of publicatiepoort.

De exacte 22-08-lijst hoeft niet bij iedere draft opnieuw als copybeslissing te worden gevraagd. Bij iedere publicatie legt Claude wel de actuele feiten, alle zichtbare occurrences en het risico voor; publicatie zelf vereist afzonderlijk expliciet akkoord. Een nieuwe string, synoniem, versterking of ruimere scope vereist een nieuwe eigenaarbeslissing.

## Gerelateerd

[[hot]] · [[veyr-store]] · [[veyr-policies-fix]] · [[open-questions]] · [[veyr-roadmap]]
