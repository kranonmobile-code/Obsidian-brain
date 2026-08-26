---
tags: [veyr, store, policies, draft]
project_id: serhat-second-brain
knowledge_id: veyr-policies-14d
type: policy-draft
status: draft
policy_status: "retourtermijn en levertijd beslist — waarden in current-state"
execution_status: uitvoering-open
fact_carrier: false
updated: 2026-08-18
owner: Serhat
decision_ref: "2026-08-09 — retourtermijn vastgelegd; de termijn zelf staat in current-state"
supersedes: veyr-policies-fix
do_not_publish: true
sensitivity: internal
review_after: 2026-09-08
---

# VEYR policies — werkdocument retour, verzending, terms en privacy

> [!danger] Weerlegd op 2026-08-24 — de uitvoering is opnieuw open
> Op 18-08 mat ik `14-day returns on unworn items` vier keer consistent op het toen live thema, zonder `60-day`. Sinds 22-08 is een ander thema MAIN en meet de audit van 24-08 **`60-day returns` op elke PDP** (`templates/product.json`, themeniveau) naast 14 dagen elders. Het `REFUND_POLICY`-document zelf heeft `updatedAt == createdAt` 2026-03-17 en is dus **nooit bewerkt**: het toont live de placeholders `[jouw e-mailadres]` en `[naam van de collectie invullen]`, zonder herroepingsrecht, modelformulier of retouradres → [[veyr-launch-audit-2026-08-24]] · [[current-state]].
>
> Het **beleid** is beslist (de termijn is Serhats verklaring, zie [[current-state]]); de **uitvoering op MAIN is opnieuw open** — consistent met `execution_status: uitvoering-open` in de frontmatter van deze pagina.
>
> Wat deze pagina nog moet leveren is de **juridische tekst**: de wettelijke informatieplichten bij afstandsverkoop, wie de retourkosten draagt, waar het pakket fysiek heen gaat, en het modelformulier voor herroeping. Zonder die drie is de termijn wel juist maar het beleid nog niet compleet. Zie [[veyr-vertrouwensladder]] sport 3 — dat is de beslissing die deze pagina blokkeert.

> [!danger] Concept — niet publiceren en niet als juridisch feit citeren
> Het **beleid** achter de retourtermijn en de maximale levertijd is beslist; hun waarden staan uitsluitend in [[current-state]] en worden vandaaruit overgenomen, niet hier herhaald.
> De **tekst op deze pagina** is dat niet. Identiteit, wettelijke formulering, verzenddekking, kosten en drempels, het feitelijke retourproces, btw/invoer en privacyverwerking staan nog open, en geen zin hier is juridisch nagekeken. Citeer deze pagina dus nooit als juridisch feit of als klantbelofte. `do_not_publish` blijft staan; volg [[veyr-trust-remediation]] vóór elke theme- of policypublicatie.

## Doel en scope

Deze pagina bewaart de structuur en verificatiepoort voor VEYR’s refund-, shipping-, terms- en privacyteksten. Ze bevat bewust geen privécontactgegevens en geen onbewezen klantbeloften. Concrete identiteit staat alleen in de beveiligde admin of de lokale privébron met source-ID `veyr-private-policy-source-2026-08-13`; kopieer die waarden nooit automatisch naar de portable vault.

> [!success] Herstelroute bevestigd — verhuisd, niet verdwenen (18-08)
> De back-up `before-memory-architecture-20260814-170000` bestaat gewoon; hij is op 18-08 **verplaatst** van de projectroot naar `obsidian-brain-backups\` naast het project. Reden: in de projectroot spiegelde hij 34 wiki-notities, waardoor elke zoekactie iedere notitie tweemaal vond — de zwaarste ophaalvervuiling uit [[brein-architectuur]]. Het exacte pad staat in `CLAUDE.local.md` onder source-ID `memory-architecture-backup-2026-08-14`. De herstelroute naar de volledige pre-redactieversie is dus intact.

Deze pagina is de enige actieve opvolger; [[veyr-policies-fix]] is een tombstone en mag niet worden uitgevoerd.

## Verificatiematrix

Beslist beleid staat in [[current-state]] en hoeft hier niet opnieuw bevestigd te worden; de matrix hieronder bewaakt alleen wat nog open is.

| Onderdeel | Wat eerst feitelijk bevestigd moet zijn | Geldige bron | Status |
|---|---|---|---|
| Juridische verkoper | Handels-/juridische naam, registratie- en btw-status | Beveiligde admin en officiële registratie | open |
| Publiek contact | Zakelijke e-mail en eventueel telefoonnummer | Beveiligde admin; expliciete keuze van Serhat | open |
| Publiek en retouradres | Welk adres wettelijk moet/mag worden getoond en waar retouren werkelijk aankomen | Juridische controle + fulfilmentafspraak | open |
| Retourrecht | Startmoment, melding, uitzonderingen, staat van product, retourkosten, terugbetaling en annulering | Belgische/EU-review + werkelijk proces | termijn: beslist (waarde in [[current-state]]); overige punten: open |
| Verzenddekking | Landen/zones waarin checkout werkelijk werkt | Shopify Markets/zones + schone checkouttest | open |
| Verzendkosten | Tarieven en eventuele gratis drempel per zone | Shopify-config + fulfilmentafspraak | open |
| Verwerking en levering | Werkelijke processingrange, en of fulfilment de vastgelegde maximale levertijd aantoonbaar haalt | Fullfiz-data + testorder/tracking | maximale levertijd: beslist (waarde in [[current-state]]); haalbaarheid en processing: open |
| Tracking en problemen | Wanneer tracking komt en proces bij vertraging, verlies of fout adres | Getest operationeel proces | open |
| Btw, douane en invoer | Wie int/betaalt wat per bestemming; IOSS-status | Accountant/adviseur + checkout-/supplierdata | open |
| Betaling en contract | Werkende provider, betaalmethoden, contractmoment en terugbetaling | Shopify Payments/provider + juridische review | open |
| Privacy en cookies | Verwerkingsdoelen, grondslagen, processors, bewaartermijnen, rechten en consent | Werkelijke app-/pixelinventaris + juridische review | open |

## Veilige placeholders voor een toekomstige versie

Gebruik tot verificatie uitsluitend semantische placeholders; zet ze nooit als zichtbare storefronttekst live:

- `{{business_legal_name}}`
- `{{business_registration_and_vat}}`
- `{{business_email}}`
- `{{public_business_address}}`
- `{{return_address}}`
- `{{phone_if_explicitly_public}}`
- `{{verified_shipping_zones}}`
- `{{verified_shipping_rates_and_thresholds}}`
- `{{verified_processing_window}}`
- `{{verified_delivery_estimates}}`
- `{{verified_tracking_process}}`
- `{{verified_returns_process}}`
- `{{verified_duties_and_tax_treatment}}`
- `{{verified_privacy_processors_and_retention}}`

## Inhoudsstructuur voor de uiteindelijke policies

### Refund / returns

De definitieve tekst moet apart en ondubbelzinnig uitleggen: de retourtermijn, hoe de klant meldt, welke producten uitgezonderd zijn, vereiste productstaat, retourkosten, retouradres, inspectie, wijze en termijn van terugbetaling, beschadigde/verkeerde artikelen en annuleringen. De retourtermijn is beslist beleid: neem de waarde letterlijk over uit [[current-state]] en formuleer ze nergens opnieuw. Neem geen gratis retour of antwoordtermijn op zonder bewijs.

### Shipping

De definitieve tekst moet alleen zones, kosten/drempels, verwerking, leveringsramingen, tracking en douane/btw noemen die in checkout én fulfilment zijn bevestigd. “Worldwide” en “geen douanekosten” blijven verboden zolang [[open-questions]] ze open laat. De maximale levertijd is wél beslist beleid (waarde in [[current-state]]), maar mag pas als klantbelofte in de storefront staan wanneer fulfilment aantoonbaar binnen die termijn levert.

### Terms

De definitieve tekst moet aansluiten op de werkelijke verkoper, prijzen, provider, bestelbevestiging, levering, retouren, aansprakelijkheid en toepasselijke consumentenregels. Geen gegenereerde clausule wordt bindend verklaard zonder juridische beoordeling.

### Privacy en cookies

De definitieve tekst moet de werkelijke gegevensstromen en apps beschrijven. Pixels en niet-essentiële cookies gaan pas live na een passende consentoplossing. Noem geen processor, bewaartermijn of doorgifte die niet uit de app-/accountconfiguratie is vastgesteld.

## Publicatiepoort

Publicatie mag pas wanneer alle punten hieronder aantoonbaar zijn afgevinkt:

1. Serhat bevestigt de publieke bedrijfsidentiteit en het retouradres.
2. Shopify-zones, tarieven en checkout zijn per beoogde markt getest.
3. Fullfiz bevestigt verwerking, tracking, retourroute en probleemafhandeling.
4. Betaling, btw/douane en privacy-/cookieflow zijn feitelijk geïnventariseerd.
5. Een bevoegde Belgische/EU-review bevestigt de uiteindelijke tekst.
6. Alle placeholders zijn verdwenen en iedere klantbelofte staat in de claimsledger van [[veyr-trust-remediation]].
7. Drafttheme en policies zijn samen getest; daarna volgt afzonderlijke publicatiegoedkeuring en live-verificatie.

## Gerelateerd

[[decisions]] · [[veyr-store]]
