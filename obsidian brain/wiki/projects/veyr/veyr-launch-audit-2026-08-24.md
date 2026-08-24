---
tags: [veyr, audit, launch, compliance, verificatie]
project_id: serhat-second-brain
knowledge_id: veyr-launch-audit-2026-08-24
type: verification-evidence
status: current
confidence: confirmed-at-measurement
updated: 2026-08-24
fact_carrier: false
lookup: true
owner: Serhat
source_refs:
  - workflow wf_3fa5d67f-bb0 (35 agents, 630 tool calls, 5 lenzen + onafhankelijke verificatie per bevinding)
---

# VEYR — launchaudit 24 augustus 2026

> [!warning] Bewijsbijlage, geen eigenaar van de actuele staat
> De conclusie en scoped freshness staan in [[current-state]]. Elke bevinding hieronder is eerst gemeten door een auditlens en daarna door een **tweede, onafhankelijke agent hermeten** die hem mocht verwerpen. Alleen wat de hermeting overleefde staat als blocker.

## De kaderomslag

De vault behandelde dit als pre-launchwerk achter een publicatiepoort. Dat klopt niet meer: `onlineStore.passwordProtection.enabled = false` en `GET https://veyrjewelry.com/` geeft HTTP 200 met de volledige storefront. MAIN `202626138446` staat publiek sinds 2026-08-22 19:27:06Z. Elk punt hieronder is dus **live klantzichtbaar**, geen toekomstig risico.

## Blockers

### 1. Retourbeleid is juridisch en praktisch onbruikbaar

`shopPolicies.REFUND_POLICY` (id 56621597006) heeft `createdAt == updatedAt == 2026-03-17T20:35:05+01:00`: nooit bewerkt sinds aanmaak. Live gerenderd op `/policies/refund-policy`:

- `Neem dan contact met ons op via [jouw e-mailadres]` — placeholder, zichtbaar voor klanten;
- `Artikelen uit de collectie [naam van de collectie invullen] kunnen niet worden geretourneerd` — verklaart een naamloze collectie niet-retourneerbaar;
- het woord *herroeping(srecht)* komt nergens voor, ook niet in ToS of Legal Notice;
- geen retouradres, geen modelformulier (CRD bijlage I(B)), geen terugbetalingstermijn van 14 dagen, geen vermelding dat de standaard verzendkost wordt terugbetaald;
- voorwaarden `ongebruikt` / `in de originele verpakking` / `wij mogen retourzendingen weigeren`.

Gevolg: ontbrekende herroepingsinformatie verlengt de herroepingstermijn van 14 dagen naar **12 maanden + 14 dagen** (Richtlijn 2011/83/EU art. 10, WER VI.47 §2). De voorwaarden zelf misstaan het wettelijke recht (art. 14(2) staat hanteren-als-in-een-winkel toe met hoogstens een waardeverminderingsaftrek).

Dezelfde placeholder `[jouw e-mailadres]` staat ook in `SHIPPING_POLICY` (2×), `TERMS_OF_SERVICE` (1×) en `LEGAL_NOTICE` (2×); `LEGAL_NOTICE` toont bovendien `[straat en huisnummer]` en de shippingpolicy `gratis verzending vanaf [bedrag invullen]` terwijl de FAQ €30 noemt. Alle zes policies hebben `createdAt == updatedAt` 2026-03-17 — het zijn onbewerkte sjablonen.

Correctie op de eerste lens: er is wél een publiek bereikbaar e-mailadres via de footer-gelinkte FAQ; het probleem is dat het *retourbeleid zelf* — het document dat de informatie moet dragen — naar een placeholder wijst.

### 2. Geen bedrijfsidentificatie op de storefront

Geen handelsnaam, geografisch adres, KBO-nummer, btw-nummer of supportadres op enige klantzichtbare plek. `CONTACT_INFORMATION` en `LEGAL_NOTICE` zijn sjablonen en staan **niet** in de footer (footer is themegecodeerd: Chains, Bracelets, Rings, All jewelry, Contact, FAQ & sizing, Shipping, Returns, Best sellers, Search, Cart, Privacy, Terms). `/pages/contact` heeft een lege body; alleen het themeformulier rendert.

Verplicht op grond van e-Commercerichtlijn art. 5 (WER XII.6) en CRD art. 6(1)(b)-(c) (WER VI.45). Dit is ook wat een betaalprovider als eerste controleert.

### 3. Valse countdown boven een niet-bestaande kortingscode

`veyr_bracelet_promo_H6btjx` staat actief in MAIN `templates/index.json` met `countdown_hours: 6`, `countdown_minutes: 44`, `countdown_seconds: 17` — een **duur**, geen einddatum, dus de teller herstart bij elke pageload. Tekst: `Use code ZAEVR / For −25% / Ends in … / first 100 people!`.

`codeDiscountNodes(first:30)` geeft `[]`; `codeDiscountNodeByCode("ZAEVR")` geeft `null`. De enige echte korting is een automatische `10% korting als 60€`. Elke bezoeker die de code intikt, wordt geweigerd.

Twee onafhankelijke problemen tegelijk: een per-se verboden praktijk (Richtlijn 2005/29/EG bijlage I punt 7, WER VI.100 7°) en een gebroken koopflow op het hoogste intentiemoment.

### 4. Permanente doorstreepprijs zonder referentieprijs

28/28 actieve producten, 94/94 varianten hebben `compareAtPrice > price`, vanaf productaanmaak. Voorbeelden: Polished Serpentine Bracelet €24,99/€41,65; Fractured Serpentine €24,99/€54,99; AURELIS €39,99/€89,99. Er is één order in de historiek, tegen de verlaagde prijs — er bestaat dus geen enkele prijs die 30 dagen werkelijk is gehanteerd. Omnibus (2019/2161, WER VI.18) eist precies die referentie.

### 5. PDP belooft 60 dagen retour

`templates/product.json` in MAIN bevat een themeniveau `trust_line`/`acc_shipping` met **60-day returns**, direct naast de koopknop, terwijl elke andere plek 14 dagen zegt. Op de PDP wordt het contract gesloten; de voor de consument gunstigste lezing bindt.

### 6. `Lifelong warranty on every piece`

`veyr_scroll_intro.fact_text` in MAIN. Een commerciële garantie bindt de verkoper op de geadverteerde voorwaarden en moet inhoud, duur, garant en procedure vermelden. Er bestaat geen garantiepagina. De Liquid heeft al een `{%- if … != blank -%}`-guard, dus leegmaken volstaat technisch.

### 7. Negen producten alleen op het verkeerde kanaal

9 van 28 actieve producten hebben `publishedAt: null` / `onlineStoreUrl: null` op het Webshop-kanaal, maar zijn wél gepubliceerd op het **Microsoft Copilot**-kanaal — ze kunnen dus extern opduiken met een dode bestemming. Het betreft o.a. de hele zware-armbandlaag (Curb 10 MM, Franco 8 MM, Gunmetal Box 7 MM) plus Round Box Chain, Paperclip Chain, Bar Pendant Chain, Rope Bracelet, Paperclip Bracelet, Hammered Cuff. Publiceren alleen volstaat niet: `Chains` is een **handmatige** collectie, dus drie ketens moeten daar apart in.

### 8. Levertijdbelofte tegenover fulfilmentrealiteit

Vier verschillende beloftes staan tegelijk live (homepage `7 DAYS MAX`, shippingpolicy `1–3 werkdagen verwerking` + `5–10 werkdagen levering`, tariefnamen, FAQ). De enige echte order is vanuit China gefulfild. De striktste belofte is de minst haalbare; bij structurele overschrijding ontstaat art. 18 CRD-ontbindingsrecht.

## Weerlegd of afgezwakt door de hermeting

| Eerste bevinding | Uitkomst |
|---|---|
| "Geen cookiebanner terwijl TikTok/Snapchat-kanalen draaien" | **Verworpen** — banner bestaat en is voor België/EER geconfigureerd |
| "De winkel int nul btw" | **Verworpen als blocker** — `taxesIncluded: true`; de echte vraag is de KBO-/btw-registratiestatus zelf |
| "`18K Gold` als variantnaam op 14 producten" | feiten sterker dan gesteld, maar **high**, geen blocker |
| "Zones: UK/Noorwegen/Noord-Macedonië in EU-zone" | **medium** |
| "Dubbele SKU op Polished Serpentine 15 CM" | **low** (enige dubbele SKU in de catalogus) |
| "Drie tegenstrijdige leverbeloftes" (ops-lens) | **high**, samengevoegd met blocker 8 |

## Medium — na de blockers

Gewicht 0 kg op alle varianten en geen HS-code/land van oorsprong (douane); overlappende verzendtarieven precies op €30; 42 afbeeldingen zonder alt-tekst op 6 gepubliceerde producten; privacybeleid is Shopify's Engelse standaardsjabloon op een Nederlandstalige Belgische winkel; een redirect stuurt de oude *Cubed Serpentine Bracelet*-URL naar het ketting-product; twee thema's dragen dezelfde naam en er is geen snapshot van de gepubliceerde MAIN.

## Routes

- Actuele conclusie: [[current-state]] · actieve plan en poorten: [[hot]]
- Claim- en publicatiepoort: [[veyr-trust-remediation]] · prijsanker: [[veyr-prijsarchitectuur]]
- Openstaande eigenaarskeuzes: [[open-questions]]
