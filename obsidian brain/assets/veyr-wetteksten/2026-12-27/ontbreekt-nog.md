# Wat nog ontbreekt in de wettelijke teksten (27-12-2026)

**Stand 27-12, 16:22 uur:** alle zes de teksten staan live in Shopify. Ze zijn klaar op wat hieronder staat na. Ik heb niets ingevuld dat ik niet zeker weet. Dit is geen juridisch advies: laat de teksten één keer nakijken, bijvoorbeeld door een ondernemersloket, UNIZO of een jurist.

## 1. Gegevens die de wet verplicht en die alleen jij kent

| Gegeven | Wet | Waar invullen |
|---|---|---|
| Voornaam en familienaam (een eenmanszaak heeft geen aparte rechtspersoon) | WER VI.45 §1, XII.6 | [Policies](https://admin.shopify.com/store/nbiae0-3d/settings/legal): Legal notice en Contact information |
| Straat, nummer en gemeente | WER VI.45 §1, XII.6 | zelfde twee teksten (nu staat er geen volledig adres) |
| Telefoonnummer | WER VI.45 §1 | zelfde twee teksten, plus de herroepingstekst in Refund policy |
| Ondernemingsnummer (KBO) | WER VI.45 §1, III.74, XII.6 | zelfde twee teksten |
| Btw-nummer, als je btw-plichtig bent | WER XII.6 | zelfde twee teksten |
| Retouradres | nodig om iets te kunnen terugsturen | Refund policy en het antwoord op elke retourmail |

Regels om toe te voegen zodra je de gegevens hebt, in Contact information onder "Trade name: VEYR":
`Business owner:` / `Address:` / `Phone:` / `Enterprise number:` / `VAT number:`

Heb je nog geen KBO-inschrijving? Die moet er zijn vóór je verkoopt (WER III.49).

## 2. Verplicht sinds 2026 en nog niet in de winkel

1. **Online herroepingsknop** (WER VI.61/2, van kracht sinds 14-08-2026).
   - De wet vraagt een goed zichtbare functie "withdraw from the contract here", daarna een knop "confirm withdrawal", en meteen een bevestiging per e-mail met inhoud, datum en uur.
   - Gratis eerste stap in Shopify: zet self-serve retouren én annuleringen aan, zet de annuleertermijn op "Until item is fulfilled", en zet in de footer een link "Withdraw from contract here" naar de bestellingen in het klantaccount. De inloglink staat nu uit in de winkel, dus zonder die link vindt niemand het. Shopify zegt zelf dat dit alleen niet genoeg hoeft te zijn.
   - Zekerder: een app die precies deze twee stappen heeft. Er bestaan apps met een gratis plan. Ik heb er geen getest.
   - Werkt de knop? Vervang dan `refund_policy.html` door `refund_policy_met_knop.html` en zet het juiste adres op de plaats van `@@URL@@`. Niet eerder.
2. **Officiële EU-melding over de wettelijke garantie** (WER VI.45 §1 12°, van kracht sinds 27-09-2026).
   - Dit is een vaste afbeelding van de Europese Commissie, in kleur, met een link naar europa.eu/youreurope/guarantees. Ze moet zichtbaar zijn vóór de koper betaalt.
   - De afbeelding is nog niet gedownload; daarvoor is jouw akkoord nodig. Het adres staat in `bronnen.md`.
3. **Orderbevestiging per e-mail**: ze moet de koopvoorwaarden, het herroepingsrecht, het modelformulier en de garantie bevatten (WER VI.46 §7). Aan te passen in Shopify, Settings > Notifications > Order confirmation.

Zolang de koper niet juist over het herroepingsrecht is ingelicht, loopt zijn termijn tot 12 maanden langer (WER VI.48).

## 3. Instellingen die nu niet kloppen met de teksten

- Retourtermijn in Shopify staat op **30 dagen**; je belofte is 14. Aan te passen in [Policies](https://admin.shopify.com/store/nbiae0-3d/settings/legal), Return and cancellation rules.
- Je privé-Gmail is nog het winkeladres. Klanten zien het in mails. Uit de wetteksten is het sinds 27-12 weg. Aan te passen in [General](https://admin.shopify.com/store/nbiae0-3d/settings/general) en bij het afzenderadres in Settings > Notifications. Test eerst of een mail naar support@veyrjewelry.com echt aankomt.
- De footer van de draft linkt sinds 27-12 naar Legal notice en Contact information. Op de live site komt dat er pas bij als je de draft publiceert.
- **Tien landen kunnen waarschijnlijk niet bestellen.** Er is een verzendtarief voor Australië, Canada, Hongkong, Israël, Japan, Maleisië, Nieuw-Zeeland, Singapore, Zuid-Korea en de Verenigde Arabische Emiraten, maar ze zitten in geen enkele actieve markt. Volgens Shopify kan zo'n bezoeker wel kijken, maar niet afrekenen. Wil je daar verkopen, voeg ze dan toe in Settings > Markets. De verzendtekst klopt in beide gevallen.
- Opgelost op 27-12: de homepage van de draft vraagt niet meer om "unworn", originele verpakking of een reden.

## 4. Vragen waarop de teksten nu een aanname gebruiken

- **Vertrekken pakjes uit België of uit China?** Uit China komen btw en invoerrechten erbij (IOSS). De koper mag in de EU niet verrast worden door extra kosten. De teksten zeggen hier niets over binnen de EU.
- **Ben je btw-plichtig of vrijgesteld?** Daarom staat er "total prices, including any VAT that applies".
- **Verkoop naar het VK en Noorwegen**: daar kunnen eigen btw-regels voor de verkoper gelden. Niet nagekeken.
- **Gratis retour ook buiten Europa?** De tekst zegt ja, omdat je belofte geen uitzondering noemt.
- **Alleen de hanger terug, wat met de gratis ketting?** Nog niet beslist. De tekst zegt alleen dat de klant terugkrijgt wat hij betaalde.
- **Ambassadeurs**: de nieuwe ambassadeurspagina en de privacytekst beloven dat gegevens gewist worden als iemand vertrekt, behalve wat je voor de boekhouding moet bewaren. Ik zag geen automatische wissing in de code: dat moet je dus zelf doen.
- **Hoe snel is "Faster shipping"?** De klant betaalt er €7,25 of €2,99 voor, maar nergens staat een termijn. De teksten noemen er dus geen.
- **Doorstreepte prijzen**: 96 van de 124 varianten hebben een hogere "vergelijk"-prijs. De wet (WER VI.18) zegt: de doorstreepte prijs moet de laagste prijs zijn die je in de 30 dagen vóór de korting echt vroeg. Of dat bij jou zo is, kon ik niet nakijken; Shopify toont geen prijsgeschiedenis.
- **Fabrikant op de productpagina**: de EU-regels voor productveiligheid (GPSR, art. 19) vragen naam en adres van de fabrikant, en van een verantwoordelijke in de EU als de fabrikant daarbuiten zit. Dat staat er nu niet. Alleen via secundaire bronnen nagekeken.

## 5. Wat eraan komt

- **1 januari 2027**: je bent verplicht mee te werken als een klant naar de Consumentenombudsdienst stapt. Volgens legalnews.be en UNIZO kost elk ontvankelijk dossier de ondernemer 250 euro. Het koninklijk besluit zelf heb ik niet gelezen.
- **1 september 2027**: nieuwe regels over verboden bedingen (WER VI.83). Een levertijd "slechts ter indicatie" mag dan uitdrukkelijk niet meer. De nieuwe teksten gebruiken dat al niet.
