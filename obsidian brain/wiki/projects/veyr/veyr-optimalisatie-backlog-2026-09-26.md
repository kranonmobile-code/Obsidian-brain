---
tags: [veyr, audit, backlog, optimalisatie, compliance]
project_id: serhat-second-brain
knowledge_id: veyr-optimalisatie-backlog-2026-09-26
type: verification-evidence
status: current
confidence: confirmed-at-measurement
updated: 2026-09-26
fact_carrier: false
lookup: true
owner: Serhat
source_refs:
  - workflow wf_9a3b3e26-b48 (25 agents, 991 tool calls, 12 scopes + adversariële verificatie per scope + volledigheidscriticus)
---

# VEYR — optimalisatiebacklog 26 september 2026

> [!warning] Bewijsbijlage, geen eigenaar van de actuele staat
> De actuele operationele stand en scoped freshness horen in [[current-state]]; beslissingen in [[decisions]]; het actieve plan in [[hot]]. Elke bevinding hieronder is eerst door een meetagent vastgesteld en daarna door een **tweede agent aangevallen die hem mocht verwerpen**. Wat de verificatie niet overleefde staat onder *Weerlegd* en mag niet als probleem worden geregistreerd.

> [!danger] Drie soorten blokkade, niet één
> De audit leverde 43 items met `blokkeert_launch: true`. Dat getal is onbruikbaar zolang het drie onverenigbare soorten door elkaar haalt. **Deel B loopt nu al**, ongeacht of er ooit iets gepusht wordt — dat is de belangrijkste conclusie van deze audit.

## Wat er gemeten is

| | |
|---|---|
| Meetmoment | 2026-09-26, 03:30–06:30 CEST |
| Scopes | 12 meetscopes, elk met eigen adversariële verifier, plus één volledigheidscriticus |
| Omvang | 25 agents · 991 tool-calls · 792 vastgestelde feiten · 177 driftpunten · 374 ruwe optimalisaties |
| Samengevoegd tot | 38 beslissingen — twaalf clusters waarin dezelfde fout als 12, 30 of 10 losse rijen was gerapporteerd |
| Karakter | volledig read-only: geen mutatie, geen publicatie, geen themewissel, geen push |

## A. Wat de publicatie van de draft blokkeert

> [!note] Stap 0
> De eigenaar zegt zelf dat `204946178382` "Fable + Ambassadors 21-09" niet klaar is en heeft geen publicatietoestemming gegeven. Niets hieronder is een publicatiebesluit; publicatie zelf is de laatste stap en is niet van een agent.

1. Beoordeel PR #7 en de fable-branch — er bestaan drie onverenigde vaultversies; zelf schrijven maakt een vierde.
2. Lees de vier bestanden die de push dráágt: `templates/index.json` van de draft (866 bytes verschil, bijgewerkt 01:32Z vannacht), `sections/veyr-product-main.liquid` (60 KB, rendert elke PDP), de twee reviewsecties (54 KB) en `templates/collection.json`. Zonder die lezing is elke uitspraak over wat de push meeneemt een ondergrens.
3. Repareer het materiaalclaim-complex in de draft — het is byte-identiek in MAIN én draft (md5 `80b6f945…`), dus het reist mee. Fix vóór de push, niet erna.
4. Beslis het ambassadeursprogramma, en doe de Supabase-meting dáárvoor.
5. Zet `templateSuffix` op `/pages/ambassadors` pas ná dat besluit — die handeling wist de implementatie die nu IBAN's aanneemt.
6. Meet de draft daarna tegen de 22-pagina-nulmeting, zodat bekend is wat er verandert.

## B. Wat legaal verkopen blokkeert — dit staat NU aan

Tien items, actief op het theme dat vandaag live is (`203734876494` "Fable "). Dit deel heeft voorrang op deel A, want het loopt al.

| # | Blokkade |
|---|---|
| 1 | Geen ondernemingsnummer, btw-nummer of volledige bedrijfsidentificatie; `LEGAL_NOTICE` en `CONTACT_INFORMATION` staan in geen enkel menu |
| 2 | `REFUND_POLICY` zonder herroepingsrecht, modelformulier, retouradres en 14-dagen terugbetalingstermijn, mét de onwettige eis 'originele verpakking' plus een weigeringsrecht |
| 3 | De wettelijke tweejarige conformiteitsgarantie staat in geen enkele policy — terwijl de tekst gesourced klaarligt in een ongepubliceerde pagina |
| 4 | 29 van 29 producten met doorstreepprijs zonder aantoonbare prijsgeschiedenis (Omnibus, art. VI.18 WER) |
| 5 | `waterproof`, `skin-safe`, `surgical-grade` en `medical-implant` op elke PDP plus de announcement bar |
| 6 | Nieuwsbrief- en contactformulier zonder consent of privacylink; privacyverklaring dekt de IBAN-verwerking niet |
| 7 | 'Free EU shipping over €30' — onwaar voor EU-lidstaat Cyprus, wél waar voor niet-EU GB, NO en MK |
| 8 | 9 actieve producten gesyndiceerd naar Copilot en Meta met een **404** als bestemming |
| 9 | Een disclosure-instructie voor ambassadeurs die de betaalde relatie niet onthult |
| 10 | Een publiek indexeerbare beheerpagina met een onbeoordeeld endpoint erachter |

## C. Wat alleen verbetering is

Geen blokkade, hoort niet in een blockerlijst: de 44 alt-teksten, AURELIS' lege seo-velden en tags, de variant-beeldkoppeling, `srcset` en `loading`, collectie-alt-teksten, de SKU-conventie en de dubbele SKU, smart collections voor Chains en Rings, Layered Chain Set in een collectie, de blogartikelen, het menu, de dunne productbeschrijvingen, de opruiming van dode code en verweesde secties, de Tesseract-sjablonen en de mobiele master voor AURELIS Ravine.

> Zonder deze splitsing leest de lijst als 43 gelijkwaardige noodgevallen en verliest zij precies het gezag dat de tien echte items nodig hebben.

## De 38 samengevoegde beslissingen

| # | Impact | Wie | Inspanning | Beslissing |
|---|---|---|---|---|
| 1 | `kritiek` 🔒 | **Serhat beslist** | uren | Voeg alle materiaalclaim-items samen tot één themawijziging op story_body_1 en spec_badges |
| 2 | `kritiek` 🔒 | **Serhat beslist** | uren | Behandel de 10 onzichtbare producten als één besluit in plaats van zes losse rijen |
| 3 | `kritiek` 🔒 | **Serhat beslist** | uren | Maak van de doorstreepprijs één beslissing over 29 producten met één bewijsvraag ervoor |
| 4 | `kritiek` 🔒 | **Serhat beslist** | dagen | Behandel het ambassadeursprogramma als één poort, niet als dertig losse bevindingen |
| 5 | `kritiek` 🔒 | **Serhat beslist** | minuten | Zet templateSuffix niet op /pages/ambassadors: dat wist de implementatie die nu IBAN's aanneemt |
| 6 | `kritiek` 🔒 | Claude | uren | Meet de Supabase-backend read-only: drie routes, authenticatie, opslag en bedrageenheid |
| 7 | `kritiek` 🔒 | Claude | minuten | Stel vast of er al ambassadeursaanmeldingen met IBAN in de opslag staan |
| 8 | `kritiek` 🔒 | **Serhat voert uit** | uren | Voeg de bedrijfsidentificatie samen tot één blok: KBO, btw, adres, telefoon, footer |
| 9 | `kritiek` 🔒 | **Serhat voert uit** | uren | Voeg de retourbeleid-tekortkomingen samen tot één herschrijving van REFUND_POLICY |
| 10 | `hoog` 🔒 | Claude | uren | Voeg de verzenddrempel samen tot één tekstronde over alle gemeten vindplaatsen |
| 11 | `hoog` 🔒 | **Serhat beslist** | uren | Voeg de levertijdbelofte samen tot één getal over minstens zes vindplaatsen |
| 12 | `kritiek` 🔒 | **Serhat voert uit** | uren | Meet één schone checkout per zone, inclusief de stapeling van drie kortinglagen |
| 13 | `kritiek` 🔒 | Claude | minuten | Lees wat er in templates/index.json van de draft is veranderd sinds MAIN |
| 14 | `hoog` 🔒 | Claude | uren | Lees de zes nooit-geopende templates en veyr-collection-boost op claimtekst |
| 15 | `kritiek` 🔒 | Claude | minuten | Lees sections/veyr-reviews.liquid en reviews-v2.liquid op het gepubliceerde theme |
| 16 | `hoog` 🔒 | Claude | uren | Lees sections/veyr-product-main.liquid volledig; dat bestand rendert elke productpagina |
| 17 | `hoog` | **Serhat beslist** | uren | Voeg de taalbeslissing samen tot één eigenaarsbesluit met drie gevolgen |
| 18 | `hoog` | Claude | uren | Voeg de alt-tekstitems samen op 44 van 106 met de meetmethode in de regel |
| 19 | `midden` | **Serhat beslist** | minuten | Voeg de dubbele Best sellers-collectie samen tot één besluit ná één meting |
| 20 | `hoog` | **Serhat beslist** | uren | Voeg de opruiming van slapende claimsecties samen: minstens tien secties in beide themes |
| 21 | `hoog` | Claude | uren | Voeg de variant-naar-beeldkoppeling samen: 11 producten, niet alleen AURELIS |
| 22 | `hoog` | **Serhat beslist** | uren | Beslis het AURELIS Royal Blue-pakket als één half afgemaakte wijziging |
| 23 | `hoog` | Claude | uren | Voeg de vault-writeback samen tot één pass en schrijf de scope bij elk getal |
| 24 | `hoog` | Claude | minuten | Herlokaliseer elke writeback op stringmatch en nooit op regelnummer |
| 25 | `kritiek` | **Serhat beslist** | uren | Beoordeel PR #7 en de fable-branch vóór er één vaultcorrectie wordt geschreven |
| 26 | `hoog` | Claude | uren | Splits de blockerlijst in HOT in drie kolommen: publicatie, verkoop-legaal, verbetering |
| 27 | `hoog` 🔒 | **Serhat voert uit** | minuten | Meet de EER-cookiebanner en de consentroute vanaf een Belgisch IP |
| 28 | `hoog` | **Serhat voert uit** | minuten | Vraag de vier ontbrekende leesscopes aan: privacy, users, apps en payments |
| 29 | `kritiek` 🔒 | **Serhat beslist** | minuten | Wijs de tien of meer AI Business DNA-suggesties expliciet af vóór iemand ze accepteert |
| 30 | `kritiek` 🔒 | **Serhat voert uit** | minuten | Zet een gebruikslimiet op SERHAT10 of stel vast dat onbeperkt hergebruik bedoeld is |
| 31 | `kritiek` 🔒 | Claude | uren | Stel vast of er prijsgeschiedenis bestaat vóór de Omnibus-beslissing valt |
| 32 | `hoog` 🔒 | **Serhat voert uit** | minuten | Verifieer dat support@veyrjewelry.com werkelijk mail ontvangt en gelezen wordt |
| 33 | `midden` | Claude | uren | Meet HS-code en land van oorsprong op alle 102 varianten in plaats van een steekproef |
| 34 | `hoog` 🔒 | **Serhat beslist** | minuten | Beslis of /pages/veyr-beheer publiek en indexeerbaar mag blijven |
| 35 | `hoog` | **Serhat beslist** | uren | Publiceer de Quality-pagina nadat haar inhoud tegen het materiaalbewijs is gelegd |
| 36 | `hoog` | **Serhat beslist** | minuten | Herbevestig de deadline in goals-2026: 2 september is 24 dagen verstreken |
| 37 | `midden` | Claude | minuten | Zoek de twee gezagsbronnen die live themecode citeert maar die niet bestaan |
| 38 | `hoog` 🔒 | extern bewijs | uren | Voeg de affiliate-disclosureregel samen met het claimbeleid voor ambassadeurs |

🔒 = door de audit als launchblokkerend aangemerkt; lees dat samen met de A/B/C-splitsing hierboven.

### Toelichting per beslissing

#### 1. Voeg alle materiaalclaim-items samen tot één themawijziging op story_body_1 en spec_badges

`kritiek` · Vertrouwen & legaal · uren · **Serhat beslist**

Acht scopes rapporteren hetzelfde defect als minstens twaalf losse rijen: policies-legaal (story_body_1 + FAQ), theme-diff (story_body_1, spec_badges 'Skin-safe', 'does not rust'), storefront-live ('Waterproof' op 22 pagina's, 'does not react to skin' op 4 PDP's), catalog ('Water resistant' op AURELIS), vertrouwen-claims (de surgical-grade-zin), merkkern-doctrine (product.json), groei-seo (AURELIS-PDP + Chains-meta) en de kanalen-verificatie (announcement bar '316L stainless steel', header 'Waterproof'). Het is één string in templates/product.json op themaniveau, byte-identiek in MAIN 203734876494 én in de te pushen draft (md5 80b6f945533a01616314a657c81290d9), plus drie satellieten: de FAQ-pagina, de Chains-collectie-SEO en de announcement bar. Eén wijziging sluit twaalf rijen; twaalf rijen leveren twaalf halve wijzigingen. Gemerkte formulering: 'Vervang story_body_1 en de spec_badges-default door gehedgde tekst, en haal dezelfde claims uit de FAQ-pagina, de Chains-collectie-SEO en de announcement bar — in de draft én op MAIN.'

#### 2. Behandel de 10 onzichtbare producten als één besluit in plaats van zes losse rijen

`kritiek` · Catalogus · uren · **Serhat beslist**

Catalog, kanalen-publicatie, storefront-live, groei-seo, vertrouwen-claims en apps-account-kosten rapporteren elk hun eigen versie: 'publiceren of naar DRAFT', 'van Copilot en Meta afhalen', 'beslis over de 10', 'publiceer of schrap de 9'. Gemeten vandaag: 10 producten niet op de webshop (9 ACTIVE + 1 DRAFT), 19 wel, en published_status:unavailable = 0 — dus ze staan wél op Copilot en Meta terwijl hun 9 PDP's HTTP 404 geven. Dat is één beslissing met één mechanisme (autoPublish staat true op de twee AI-kanalen en false op de zes andere) en één afgeleid gevolg (publiceren heelt de navigatie voor 6 van de 9 via de slimme Bracelets-collectie). Gemerkte formulering: 'Beslis per product: publiceren op de webshop of terug naar DRAFT — en repareer in dezelfde handeling de autoPublish-asymmetrie, zodat het volgende product de fout niet herhaalt.'

#### 3. Maak van de doorstreepprijs één beslissing over 29 producten met één bewijsvraag ervoor

`kritiek` · Vertrouwen & legaal · uren · **Serhat beslist**

Vier scopes voeren een eigen prijsankerrij met een eigen noemer (94/96, 100/102, 75/77, 28/28) en theme-diff voert 'Limited offer while stock lasts' als vijfde, losse rij terwijl die regel exact door compare_at > price wordt getriggerd. Gemeten: 29 van 29 producten hebben een verlaagde prijs (28/28 actief, 19/19 gepubliceerd) — dus de blootstelling is de hele catalogus en de noemerdiscussie is irrelevant voor het besluit. Eén beslissing, één voorwaarde: de prijsgeschiedenis is niet uit product{} te halen, dus zonder die meting is er geen aantoonbare laagste 30-dagenprijs. Gemerkte formulering: 'Beslis of de compareAtPrice op alle 29 producten blijft of verdwijnt, nadat is vastgesteld of er ergens prijsgeschiedenis bestaat; de schaarsteregel in veyr-product-main.liquid volgt automatisch dezelfde beslissing.'

#### 4. Behandel het ambassadeursprogramma als één poort, niet als dertig losse bevindingen

`kritiek` · Vertrouwen & legaal · dagen · **Serhat beslist**

Theme-diff (6 rijen), storefront-live (8), merkkern-doctrine (8), vertrouwen-claims (4), kanalen-publicatie (3) en vault-hygiene voeren samen circa dertig rijen over hetzelfde programma, met onderling tegengestelde adviezen: theme-diff wil templateSuffix zetten, theme-diff wil óók de pagina-body bewaren, storefront-live wil noindex, vertrouwen-claims wil depubliceren. Vier van die rijen dragen bovendien een severity die op een bodySummary van 150 tekens rust en door de verificatie is weerlegd. Het is één programma met één poort: bestaat het met Serhats instemming, ja of nee. Gemerkte formulering: 'Beslis of het ambassadeursprogramma blijft bestaan. Bij ja: één eigenaarsnotitie, één gedateerde beslissingsrij, juridisch nagekeken voorwaarden, privacydekking voor de IBAN-verwerking, een gecontroleerd endpoint en één implementatie in plaats van twee. Bij nee: drie pagina's depubliceren en de code uit de draft halen.'

#### 5. Zet templateSuffix niet op /pages/ambassadors: dat wist de implementatie die nu IBAN's aanneemt

`kritiek` · Techniek & performance · minuten · **Serhat beslist**

Twee scopes adviseren tegengesteld en één van de twee is gevaarlijk. Theme-diff rij 1 zegt 'wijs templateSuffix toe, de feature is niet aangesloten'; de verificatie weerlegde dat door de pagina te renderen: de default page-template toont de pagina-body, die een volledig werkende aanmeldimplementatie bevat die sinds 2026-09-22 echte IBAN's en zelfgekozen kortingscodes naar de live Supabase-functie stuurt. Suffix zetten is dus niet de redding maar de handeling die de nu werkende implementatie stil verwijdert — wat theme-diff rij 2 zelf al zag, waarmee de twee rijen elkaar tegenspreken. Deze regel hoort bovenaan de checklist te staan als verbod, niet halverwege als taak.

#### 6. Meet de Supabase-backend read-only: drie routes, authenticatie, opslag en bedrageenheid

`kritiek` · Techniek & performance · uren · Claude

Dit is de grootste niet-gemeten oppervlakte van de hele audit en vijf scopes lieten hem bewust open, terwijl deze sessie read-only Supabase-tools heeft (list_edge_functions, get_edge_function, list_tables, get_advisors, query_logs) op project wfjajusprumtfeepjzhy. Onbekend en elk afzonderlijk beslissend: of /veyr-ambassadors/signup ongeauthenticeerde POSTs aanneemt; of /veyr-ambassadors/admin een GET of een setup-actie zonder sleutel accepteert (het verschil tussen een nette poort en een open beheerpaneel met uitbetalingsdata); of /veyr/me een token uit de URL-query accepteert; of de IBAN versleuteld ligt; of er rate limiting is; en of bedragen in euro's of centen worden geschreven — bij centen staat elk saldo honderd keer te hoog op de pagina waar iemand zijn eigen geld leest. Eén agent, read-only, geen mutatie, een half uur.

#### 7. Stel vast of er al ambassadeursaanmeldingen met IBAN in de opslag staan

`kritiek` · Vertrouwen & legaal · minuten · Claude

Dit ene feit bepaalt de categorie van het hele probleem en niemand heeft het gemeten. Nul aanmeldingen betekent een pre-launch opruiming die met depubliceren is opgelost. Eén of meer aanmeldingen betekent dat er sinds 2026-09-22 financiële persoonsgegevens van derden liggen onder een privacyverklaring die de verwerking niet benoemt, met een publiek bereikbaar beheerendpoint ernaast — dan is depubliceren niet genoeg en gaat er een meldings- en bewaartermijnvraag open. Meetbaar met één read-only list_tables plus een count, zonder één rij te lezen die persoonsgegevens bevat.

#### 8. Voeg de bedrijfsidentificatie samen tot één blok: KBO, btw, adres, telefoon, footer

`kritiek` · Vertrouwen & legaal · uren · **Serhat voert uit**

Policies-legaal voert vier rijen, storefront-live vier, groei-seo één en vertrouwen-claims één — samen tien rijen voor één ontbrekend blok gegevens dat op drie plekken moet landen. De verificatie wees bovendien uit dat de premisse per rij verschilt: het straatadres en een gsm-nummer staan al publiek onderaan de Engelse privacypolicy, de handelsnaam staat in drie policies, en alleen LEGAL_NOTICE draagt nog echte placeholders ('[straat en huisnummer]', '[jouw e-mailadres]' 2x, 'Postcode en plaats: 2200' zonder gemeente) terwijl CONTACT_INFORMATION lege labels heeft voor telefoon, btw en ondernemingsnummer. Gemerkte formulering: 'Vul één keer handelsnaam, geografisch adres, KBO, btw en supportadres in, zet dat blok in CONTACT_INFORMATION, in LEGAL_NOTICE en in de footer, en beslis in dezelfde handeling of het woonadres en privé-gsm publiek blijven of door een zakelijk alternatief worden vervangen.'

#### 9. Voeg de retourbeleid-tekortkomingen samen tot één herschrijving van REFUND_POLICY

`kritiek` · Vertrouwen & legaal · uren · **Serhat voert uit**

Policies-legaal voert vier losse rijen (herroepingsrecht/modelformulier/retouradres, 'originele verpakking', 14-dagentermijn, heenverzendkosten), storefront-live drie en vertrouwen-claims één, terwijl het één document is dat op 2026-09-02 al ís bewerkt — de placeholders zijn weg en de 14 dagen en gratis retour staan erin. Wat ontbreekt hangt samen en moet in één tekst: het woord herroeping komt in geen enkele policy voor, het modelformulier uit bijlage I(B) ontbreekt, er is geen retouradres, de terugbetalingstermijn van 14 dagen na de melding staat er niet, de standaard heenverzendkost wordt niet toegezegd, de wettelijke tweejarige conformiteitsgarantie wordt nergens genoemd, en de eis 'ongebruikt, in de originele verpakking' plus een weigeringsrecht botst met het dwingende minimum. Bonus die niemand meenam: de garantietekst bestaat al geschreven en gesourced in templates/page.quality.json blok c6 — verplaatsen, niet schrijven.

#### 10. Voeg de verzenddrempel samen tot één tekstronde over alle gemeten vindplaatsen

`hoog` · Vertrouwen & legaal · uren · Claude

Vier scopes tellen vier verschillende aantallen vindplaatsen (4, 8, 24 en 33) en de verificaties wezen uit dat alle vier fout zijn: de grens tussen publiek en niet-publiek werd niet getrokken (9 van de 28 product-metas horen bij onzichtbare producten, 1 bij een draft), en drie vindplaatsen werden gemist (de FAQPage-JSON-LD, de Organization-JSON-LD en de announcement bar). Belangrijker dan het aantal: het echte defect is niet €29,99 tegen €30 — dat is één cent in het voordeel van de klant — maar dat 'Free EU shipping over €30' onwaar is voor EU-lidstaat Cyprus (€17,00 vlak, geen drempel) en wél waar voor niet-EU GB, NO en MK. Gemerkte formulering: 'Kies één bedrag en één geografische formulering, tel de vindplaatsen één keer uit met de publiek/niet-publiek-grens erbij, en corrigeer ze in één ronde inclusief de twee JSON-LD-blokken en de announcement bar.'

#### 11. Voeg de levertijdbelofte samen tot één getal over minstens zes vindplaatsen

`hoog` · Vertrouwen & legaal · uren · **Serhat beslist**

Vijf scopes voeren een eigen levertijdrij en spreken elkaar tegen over het aantal en de aard: policies-legaal zegt vier beloftes, de verificatie zegt minstens vijf, vertrouwen-claims verklaart de tegenspraak weg als verwerkingstijd versus levertijd (terecht), en theme-diff voert 'Ships in 1–3' naast 'Delivery 5–10' als tegenspraak binnen één bestand op. Het echte, onbetwiste feit dat maar één scope noemt: 1–3 verwerking plus 5–10 levering is tot 13 werkdagen, tegenover Serhats verklaarde maximum van 7 dagen — en de policy van 02-09 is de latere eigenaarsverklaring, dus de vaultwaarde is verouderd en niet de site. Daarnaast leven 'Levering in 4–9 werkdagen' in de checkout-tariefbeschrijving en 'Delivered within 10 days' in page.quality. Gemerkte formulering: 'Stel de werkelijke Fullfiz-doorlooptijd vast, kies één verwerkingsbereik en één leverbereik, en zet die overal inclusief de tariefbeschrijving en page.quality — werk daarna current-state bij met de nieuwste verklaring.'

#### 12. Meet één schone checkout per zone, inclusief de stapeling van drie kortinglagen

`kritiek` · Conversie · uren · **Serhat voert uit**

Twaalf scopes en nul checkoutmetingen. Niemand heeft een product in de cart gelegd. Daardoor is onbekend: welk tarief werkelijk wordt aangeboden onder €29,99, op exact €30,00 (waar drie tarieven overlappen) en in de International-zone; of een bezoeker in Turkije of de Palestijnse gebieden — in de markt 'EU' maar in geen enkele zone — überhaupt kan afrekenen; hoe de btw wordt weergegeven bij taxesIncluded=true met een USD-markt; en wat er gebeurt als de actieve, ongelimiteerde code SERHAT10 (10%) bovenop de automatische '10% korting als 60€' bovenop de compareAtPrice op alle 29 producten komt. Die laatste stapeling is drie permanente kortinglagen die geen enkele scope samen heeft gezien, en ze raakt zowel de marge als de Omnibus-beoordeling.

#### 13. Lees wat er in templates/index.json van de draft is veranderd sinds MAIN

`kritiek` · Proces & Git · minuten · Claude

De hele audit gaat over de draft die gepusht gaat worden, en het bestand dat de homepage bepaalt is in geen enkele scope vergeleken: MAIN 12.460 bytes tegenover draft 13.326 bytes, draft bijgewerkt 2026-09-26T01:32:17Z — dus enkele uren vóór de audit. Theme-diff las beide index.json-bestanden maar meldde alleen wat er niet meer in staat (countdown, Lifelong warranty), en de verificatie stelde vast dat de draft-homepage is gewijzigd en dat niemand heeft gekeken wát er veranderd is. Dat is 866 bytes verschil op het bestand dat de eerste schermvulling van de te publiceren winkel beschrijft, inclusief de claim_keys 'waterproof' en 'tarnish-resistant' op de bestsellerkaarten en de ambassadeurs-CTA.

#### 14. Lees de zes nooit-geopende templates en veyr-collection-boost op claimtekst

`hoog` · Vertrouwen & legaal · uren · Claude

Drie scopes verklaren expliciet dat zij templates/collection.json, cart.json, page.json, 404.json, search.json en article.json niet hebben gelezen, en de verificaties stellen vast dat er in precies die hoek claimtekst leeft: sections/veyr-collection-boost.liquid (bijgewerkt in dezelfde seconde als templates/collection.json op 2026-09-07) draagt een eigen claimstrip met 'Daily wear', 'Clean finish / Silver-tone / gold' en '€30+ / Free EU shipping', plus CSS die de doorstreepprijs op collectiepagina's naar opacity 0.48 zet. De collectiepagina is na de homepage het meestbezochte template en is in geen enkele scope gemeten. Zolang dit niet gelezen is, is elke uitspraak 'de claim staat op N plaatsen' een ondergrens.

#### 15. Lees sections/veyr-reviews.liquid en reviews-v2.liquid op het gepubliceerde theme

`kritiek` · Vertrouwen & legaal · minuten · Claude

54 KB reviewcode staat op het live MAIN-theme (22.603 en 32.256 bytes, beide bijgewerkt 2026-09-04) bij één order, en geen enkele scope heeft de inhoud gelezen — twee scopes zeggen expliciet dat ze het niet deden. De vault noemt veyr-reviews.liquid als vindplaats 5 van de negen '60-day'-locaties én als de historische woonplaats van de '1.200 / 4,9 / verified buyer'-fabricatie. Tegelijk bestaat er een onopgeloste tegenspraak: de vault meldt die claims als verwijderd op 18-08, PR #7 meet ze op 02-09 hardcoded op elke PDP. Eén bestand lezen beslecht of de zwaarste trustbevinding van het project dood is of één klik in de theme-editor van terugkeer verwijderd.

#### 16. Lees sections/veyr-product-main.liquid volledig; dat bestand rendert elke productpagina

`hoog` · Vertrouwen & legaal · uren · Claude

60.231 bytes en in twee scopes alleen gericht doorzocht op patronen, in de andere niet geopend, terwijl het de PDP rendert van alle 19 zichtbare producten. Wat er al uit is gekomen bij gericht zoeken: hardcoded 'Limited offer while stock lasts', 'Waterproof', 'Tarnish resistant', 'the same standard used in medical implants and marine equipment', 'Shower, swim, sweat', 'No green rings', een spec_badges-default met 'Skin-safe', en verweesde rating-CSS op de regels 686-717 en 1239-1249. Elk gericht zoekpatroon leverde een nieuwe claim op, wat betekent dat het onvolledig doorzochte deel vermoedelijk meer bevat. Dit is het enige bestand waar 'wat ziet een koper op het beslismoment' volledig in staat.

#### 17. Voeg de taalbeslissing samen tot één eigenaarsbesluit met drie gevolgen

`hoog` · SEO & vindbaarheid · uren · **Serhat beslist**

Policies-legaal, apps-account-kosten, groei-seo en storefront-live voeren elk een eigen taalrij, waarvan één op blocker-niveau en één als SEO-item, en de verificatie wees uit dat veyr-brand.md de keuze al bezit ('Helder, modern Engels', gedateerde eigenaarsverklaring van 22-08) — dus het is geen eigenaarloos conflict maar één openstaand gevolg. Gemeten: alleen 'en' is gepubliceerd; nl/fr/de/it/es bestaan met published=false; de Belgische web presence declareert toch de/fr/it/es als alternate locales; vier van de zes policies zijn Nederlands en de vijfde Engels; en het enige Nederlands dat een klant ziet staat in de checkout-tariefnamen. Gemerkte formulering: 'Bevestig Engels als storefronttaal of publiceer nl, en laat daaruit volgen: (a) welke taal de policies krijgen, (b) of de vier onuitgegeven locales worden opgeruimd of vertaald, (c) of de checkout-tariefnamen mee verhuizen.'

#### 18. Voeg de alt-tekstitems samen op 44 van 106 met de meetmethode in de regel

`hoog` · SEO & vindbaarheid · uren · Claude

Catalog en groei-seo rapporteren onafhankelijk hetzelfde getal (44 lege alts op 106 media, op dezelfde 6 producten: AURELIS 12, Bold Curb 10, Cubed Serpentine Chain 8, Polished Serpentine Bracelet 7, Curb Chain 5, Rubycrab 2) tegenover 42 in de vault, en beide bieden een andere verklaring voor het verschil van 2. De verificatie voegde het beslissende feit toe dat de audit als urgentieargument gebruikte en dat onjuist is: alle 44 bestonden al vóór 24-08 (nieuwste createdAt 2026-08-18T23:12:12Z), dus er is in 38 dagen geen enkel alt-loos beeld toegevoegd en 42 was een telfout, geen groei. Gemerkte formulering: 'Schrijf alt-tekst voor de 44 lege alts op 6 live producten, en leg het getal weg als 44 van 106 gemeten over de volledige media-connection — zonder het verslechteringsargument, want dat is weerlegd.'

#### 19. Voeg de dubbele Best sellers-collectie samen tot één besluit ná één meting

`midden` · SEO & vindbaarheid · minuten · **Serhat beslist**

Catalog, kanalen-publicatie, groei-seo, storefront-live en veyr-seo voeren elk een eigen rij, met drie verschillende productaantallen (elk 4 / 4 tegen 5 / drie keer een andere samenstelling) en geen enkele scope heeft de vraag beantwoord die de vault sinds 09-08 stelt: welke van de twee voedt de homepagesectie. De live navigatie draagt 'Most worn' naar /#veyr-bestsellers, dus die vraag is met één lezing van templates/index.json te sluiten — hetzelfde bestand dat om andere redenen toch gelezen moet worden. Gemerkte formulering: 'Stel eerst vast welke collectie de bestsellersectie voedt, verwijder dan de andere; beide dragen nu byte-identieke seo.title en seo.description op zes kanalen.'

#### 20. Voeg de opruiming van slapende claimsecties samen: minstens tien secties in beide themes

`hoog` · Vertrouwen & legaal · uren · **Serhat beslist**

Theme-diff voert één rij voor de verweesde Ball Court-sectie (78.964 bytes) en vertrouwen-claims een tweede rij voor zes andere, terwijl de verificaties samen minstens tien tot dertien slapende VEYR-secties in MAIN én in de draft vaststelden: veyr-reviews, veyr-reviews-v2, veyr-hot-deal-bar (12.752 B, urgentiebalk), veyr-bracelet-promo (20.240 B, de ZAEVR-countdown), veyr-daily-wear-test, veyr-standard-comparison, veyr-316l-education-premium_5, veyr-316l-science-compact, veyr-trust-ticker, veyr-proof-divider, veyr-why, veyr-lookbook, veyr-categories-carousel, plus vier probe-snippets en assets/veyr-abc-probe.txt. Het risico is niet het gewicht maar dat vier van deze secties al definitief zijn afgekeurd en elk met één klik in de theme-editor terug is. Gemerkte formulering: 'Verwijder alle slapende VEYR-secties uit MAIN en uit de draft in één ronde, met de volledige lijst erbij in plaats van een steekproef.'

#### 21. Voeg de variant-naar-beeldkoppeling samen: 11 producten, niet alleen AURELIS

`hoog` · Conversie · uren · Claude

Catalog voert dit als een AURELIS-item met impact kritiek en 'kost geen nieuw beeldmateriaal', en beide delen zijn weerlegd: de 12 bestandsnamen dekken exact 6 colorways en Royal Blue heeft nul beelden, dus 12 beelden op 7 kleuren mappen kan niet zonder nieuw materiaal of zonder Royal Blue te schrappen. En het probleem is breder: 11 producten met 35 varianten hebben variants{media} leeg, waarvan 6 live met 25 varianten, met Polished Serpentine Bracelet als tweede geval waar het echt uitmaakt (twee afwerkingen te kiezen, nul variantbeelden, zeven beelden zonder alt). Gemerkte formulering: 'Koppel variantbeelden op de 6 live producten die het missen, en beslis eerst het AURELIS Royal Blue-pakket als geheel: beeld, copy en prijsregime samen, of Royal Blue eruit vóór de push.'

#### 22. Beslis het AURELIS Royal Blue-pakket als één half afgemaakte wijziging

`hoog` · Conversie · uren · **Serhat beslist**

Vier scopes rapporteren dit als vier losse rijen — 'six signature colorways' moet zeven, 2 varianten zonder compareAtPrice, 5 varianten op inventoryPolicy CONTINUE, geen variantbeeld — en één verificatie zag dat het één samenhangende wijziging is: Royal Blue is later toegevoegd zonder copy, zonder beeld, zonder prijsregime en met een afwijkend voorraadbeleid, op het duurste live product. Een vijfde gevolg dat niemand samenvoegde: op de live MAIN-homepage staat de Royal Blue-swatch als 'Not available' met option_value "" en option_position 0 terwijl beide varianten availableForSale zijn op €39,99 — een omzetbug die vandaag geld kost en waarvoor geen enkele scope een MAIN-fix voorstelt, omdat iedereen hem als eigenschap van de draft rapporteerde.

#### 23. Voeg de vault-writeback samen tot één pass en schrijf de scope bij elk getal

`hoog` · Vault-hygiëne · uren · Claude

Elf van de twaalf scopes voeren eigen vault-hygiene-rijen op current-state, en zij corrigeren deels dezelfde regels met deels verschillende getallen — precies het patroon dat zij zelf als defect rapporteren. Eén pass, met de gemeten stand: MAIN 203734876494 'Fable ', werkdraft 204946178382, plan Basic, 3 klanten, 8 kanalen (niet 6), 19 gepubliceerde producten, 10 niet, 28 actief, 1 draft, 102 varianten, 44 van 106 lege alts, alleen 'en' gepubliceerd, 4 actieve kortingen. Twee waarschuwingen die deze pass moet respecteren: de regels '28 actieve producten' en '9 van 28 wel op Copilot' zijn gemeten JUIST en mogen niet worden 'gecorrigeerd', en elk getal moet zijn scope meekrijgen (alle statussen / actief / gepubliceerd), want vier van de vijf tegenstrijdigheden in deze audit zijn scopeverwarring en geen drift.

#### 24. Herlokaliseer elke writeback op stringmatch en nooit op regelnummer

`hoog` · Proces & Git · minuten · Claude

Drie onafhankelijke verificaties stelden vast dat de regelverwijzingen in de audit systematisch mislopen: in tools/brain-check.py schuiven alle citaten 7 tot 12 regels op (de volatile-lijst staat op 233-241, niet 230-247; de social-proofregex op 239, niet 246), in current-state.md staat het MAIN-theme op regel 64 en niet 60 en blocker 5 op 101 en niet 104, hot.md heeft geen item 41, en veyr-visuals.md heeft de aangehaalde regel als heading op 212. De worktree is schoon, dus er is geen andere versie om het aan toe te schrijven. Omdat vrijwel elke writeback-instructie in deze audit aan zo'n nummer hangt, is dit de goedkoopste manier om te voorkomen dat een correctie in de verkeerde regel landt.

#### 25. Beoordeel PR #7 en de fable-branch vóór er één vaultcorrectie wordt geschreven

`kritiek` · Proces & Git · uren · **Serhat beslist**

Er bestaan drie onverenigde vaultversies (current-state 14.147 / 48.522 / 29.474 bytes) en PR #7 staat 24 dagen open met 35 commits en 40 bestanden, mergeable_state clean, met precies de correcties die deze audit als nieuw rapporteert: Fable als MAIN, een aparte themes-scope, de verwijderde 4,9/5-1.200-klantenfabricatie en tools/split-log.py. Nu zelf current-state herschrijven maakt een vierde versie in plaats van één. Eén waarschuwing die de vault-hygienescope fout had: een three-way merge draait bestanden die de andere kant nooit aanraakte niet terug, dus brain-check.py en brain-boot.py blijven staan — het echte risico zit in de zes bestanden die beide kanten bewerkten (AGENTS.md, current-state, hot, log, index, veyr-store).

#### 26. Splits de blockerlijst in HOT in drie kolommen: publicatie, verkoop-legaal, verbetering

`hoog` · Vault-hygiëne · uren · Claude

De audit levert 43 items met blokkeert_launch=true over twaalf scopes, en dat getal is onbruikbaar omdat het drie onverenigbare soorten blokkades door elkaar haalt: dingen die verhinderen dat de draft gepusht mag worden, dingen die vandaag al verhinderen dat er legaal verkocht mag worden op het theme dat nu live staat, en dingen die alleen beter zijn. Zonder die splitsing leest de lijst als 43 gelijkwaardige noodgevallen en verdwijnt het onderscheid dat het meest kost: de tweede categorie is nu al actief, ongeacht of er ooit iets gepusht wordt. Drie scopes rapporteren bovendien blockers die inmiddels op themaniveau zijn opgelost (60-day, Lifelong warranty, ZAEVR-countdown) — overalarm misstuurt prioriteiten even hard als onderalarm.

#### 27. Meet de EER-cookiebanner en de consentroute vanaf een Belgisch IP

`hoog` · Vertrouwen & legaal · minuten · **Serhat voert uit**

Drie scopes laten dit open en elk om een andere reden: policies-legaal kreeg 'Access denied for privacySettings field' (ontbrekende scope read_privacy_settings), storefront-live kon het niet zien omdat de egress via een US-proxy loopt (server-timing country=US, edge=IAD), en de verificatie stelde vast dat er in het geserveerde document helemaal geen bannermachinerie zit — geen consent-script, geen window.Shopify.customerPrivacy. De vault beweert sinds 24-08 dat de banner bestaat en voor de EER is geconfigureerd; die bewering is met deze token bevestigbaar noch weerlegbaar en de indirecte aanwijzing gaat de andere kant op. Dit is een van de scherpste AVG-eisen en hij staat op een 33 dagen oude aanname. Eén meting vanaf een Belgisch IP plus de ontbrekende scope sluit hem.

#### 28. Vraag de vier ontbrekende leesscopes aan: privacy, users, apps en payments

`hoog` · Proces & Git · minuten · **Serhat voert uit**

Vier metingen zijn structureel onmogelijk met de huidige token en dat blokkeert bij elke audit opnieuw dezelfde vier antwoorden: privacySettings (cookiebanner en consentconfiguratie), appInstallations (de app-inventaris, abonnementen, credits en kosten per app — nu vier metingen lang rood), shopifyPaymentsAccount (transactiepercentage, payoutschema, activatie) en read_users (staffaccounts en accounteigenaar). De verificatie wees bovendien uit dat de read_users-weigering niet door de plandowngrade komt maar door een ontbrekende scope, dus het is oplosbaar zonder terug naar Advanced. Zolang deze vier dicht zijn, blijven kosten, consent en betalingen permanente blinde vlekken die als 'niet gemeten' in elk rapport terugkomen.

#### 29. Wijs de tien of meer AI Business DNA-suggesties expliciet af vóór iemand ze accepteert

`kritiek` · Vertrouwen & legaal · minuten · **Serhat beslist**

Eén scope vond dit en niemand voegde het samen met de claimbevindingen, terwijl het dezelfde klasse is met een groter oppervlak: minstens 25 shopify--knowledge-base-fact-metaobjecten (de scope telde 10, de verificatie haalde 25 met de paginalimiet bereikt) van 2026-09-13 stellen 'premium 316L stainless steel', 'Sustainable Materials' en de tagline 'Clean silver essentials for modern men' voor. Ze staan alle op published=false, dus ze zijn nog geen probleem — maar één klik maakt ze merkfeit, en de geïnstalleerde Copilot- en Meta-kanalen dragen ze buiten de eigen storefront uit. De verificatie voegde toe dat ze óók beleidsclaims bevatten die niemand citeerde: '14 days to return any item for a full refund', 'No restocking fee' en 'delivery time is guaranteed up to 7 days'. Enkele suggesties verwijzen naar live veyrjewelry.com-URL's, dus Shopify's AI heeft de storefront gelezen.

#### 30. Zet een gebruikslimiet op SERHAT10 of stel vast dat onbeperkt hergebruik bedoeld is

`kritiek` · Kosten · minuten · **Serhat voert uit**

Twee scopes vonden deze code onafhankelijk en niemand voegde hem samen met het ambassadeursprogramma waar hij duidelijk bij hoort: DiscountCodeBasic 'Ambassador serhat sahin (SERHAT10)', 10%, status ACTIVE sinds 2026-09-25T23:45:49Z, endsAt null, usageLimit null, appliesOncePerCustomer false. Dat is permanent en onbeperkt hergebruik door iedereen die hem ziet, aangemaakt enkele uren voor de audit, op de winkel waar de publieke ambassadeurspagina belooft dat iedere gebruiker 10% korting krijgt. De verificatie legde het scherpere gevolg bloot: de aanmeldfunctie munt zelf codes uit een zelfgekozen code_word van 3 tot 12 tekens, dus de Supabase-functie heeft schrijfrechten op Shopify-kortingen — een autorisatievraag die niemand stelde, en zonder botsing- of reservenamencontrole.

#### 31. Stel vast of er prijsgeschiedenis bestaat vóór de Omnibus-beslissing valt

`kritiek` · Vertrouwen & legaal · uren · Claude

Dit is de enige ontbrekende meting die de duurste beslissing van de audit blokkeert en drie scopes noemen hem alleen als toegangsgrens. Uit product{} is prijsgeschiedenis principieel niet te halen; de Omnibus-verplichting vraagt juist de laagste prijs van de voorafgaande 30 dagen. Mogelijke bronnen die niemand probeerde: de Shopify-eventlog per variant (ProductVariant.events bestaat en accepteert een created_at-filter, bewaartermijn één jaar), Shopify-analytics, of Serhats eigen gedateerde verklaring dat de referentieprijs nooit is gehanteerd. Zonder dit antwoord is 'verwijderen of houden' een gok, en met dit antwoord is het een besluit van vijf minuten.

#### 32. Verifieer dat support@veyrjewelry.com werkelijk mail ontvangt en gelezen wordt

`hoog` · Vertrouwen & legaal · minuten · **Serhat voert uit**

Drie policies en de FAQ sturen elke retouraanvraag naar dit adres en drie andere bronnen noemen kranonmobile@gmail.com; geen enkele scope kon vaststellen dat de eerste mailbox bestaat. Dat is één test van één minuut die bepaalt of het retourproces een route heeft of in het niets verdwijnt — en een retouraanvraag die nergens aankomt is erger dan geen retourbeleid, juist omdat de policy nu gratis retour belooft. In dezelfde handeling: kies één adres en zet dat overal, want twee supportadressen naast elkaar is precies wat de doelgroepnotitie als vertrouwensverlies beschrijft.

#### 33. Meet HS-code en land van oorsprong op alle 102 varianten in plaats van een steekproef

`midden` · Techniek & performance · uren · Claude

Eén scope leidde dit af uit shop.features.harmonizedSystemCode=false en de verificatie wees uit dat dat de verkeerde bewijsklasse is: het is een beschikbaarheidsvlag, niet een merchantinstelling. Op itemniveau gemeten op 20 van 102 inventoryItems: harmonizedSystemCode én countryCodeOfOrigin allebei null, en dat tweede veld noemt geen enkele bevinding, terwijl een EU-douaneaangifte het naast de HS-code nodig heeft. Er wordt naar minstens 14 niet-EU-bestemmingen verzonden en veyr-prijsarchitectuur baseert haar hele DDP-margeberekening op tariefpost 7117. Voltooi de telling en stel vast of de vlag op Basic überhaupt aan kan en of Fulfiz de douanedata aanlevert.

#### 34. Beslis of /pages/veyr-beheer publiek en indexeerbaar mag blijven

`hoog` · Vertrouwen & legaal · minuten · **Serhat beslist**

Vier scopes voeren dit als vier rijen met vier verschillende severities, waarvan drie op een bodySummary van 150 tekens rusten en door de verificatie zijn weerlegd: de gate is niet de toegangscontrole, de sleutel gaat naar een serverzijdige edge function en er staat geen geheim in de publieke HTML. Wat overleeft en wél gemeten is: de pagina staat isPublished=true, zij staat in sitemap_pages_1.xml naast /pages/ambassadors en /pages/ambassador-dashboard, en geen van de drie draagt een noindex. De beheeringang van de winkel is dus bij zoekmachines aangemeld. Dat is één handeling (noindex plus uit de sitemap, of depubliceren) en geen vier rijen — en het onderliggende risico, of de admin-route zonder sleutel antwoordt, hangt aan de Supabase-meting hierboven.

#### 35. Publiceer de Quality-pagina nadat haar inhoud tegen het materiaalbewijs is gelegd

`hoog` · Vertrouwen & legaal · uren · **Serhat beslist**

Vier scopes raken dit aan en één verificatie legde de scherpste zin van de hele audit bloot die niemand als item opschreef: dezelfde push levert zowel de absolute claim als de gesourcede weerlegging ervan, met de eerlijke versie uitgeschakeld en de absolute versie live. templates/page.quality.json (7.828 bytes) bevat de correct gehedgde materiaaltekst ('our material words are a description, not a certificate', 'It did not test the alloy grade, water resistance or tarnish'), de tweejarige wettelijke garantie mét bron, en BACL 2602R48448E met 0,14 tegen de REACH-limiet 0,5 — en de pagina staat op isPublished=false. Twee dingen eerst: de pagina draagt een vierde levertijd ('Delivered within 10 days') en een concurrentenprijsvergelijking van 4 september zonder opgeslagen bron.

#### 36. Herbevestig de deadline in goals-2026: 2 september is 24 dagen verstreken

`hoog` · Vault-hygiëne · minuten · **Serhat beslist**

Twee scopes noemen dit en één rapporteert het als blocker, terwijl de verificatie vaststelde dat het om het einde van een abonnementsvenster gaat en niet om een launchbelofte — dus de premisse is veranderd, niet de belofte gebroken. Dat maakt het niet minder urgent: hot.md en veyr-roadmap prioriteren nog op die datum, hot.md staat 32 dagen over zijn eigen review_after, en de vraag 'beschermt dit het launchpad?' is zonder geldige datum niet te beantwoorden. Dit is een eigenaarsverklaring die alleen Serhat kan herzien, en tot dat gebeurt is elke prioriteitsbeslissing in deze audit ongeankerd.

#### 37. Zoek de twee gezagsbronnen die live themecode citeert maar die niet bestaan

`midden` · Vault-hygiëne · minuten · Claude

Twee scopes vonden dit onafhankelijk: sections/veyr-manifesto.liquid citeert 'veyr-overtuigingskader par. 3' en 'director_2026_09_05 par. 3' als gezag voor publieke copy, en een grep over de hele wiki geeft nul treffers voor beide. Live code die naar niet-bestaande eigenaars verwijst, is door geen enkele latere sessie na te trekken — en juist de wettelijke-garantieregel die op MAIN rendert hangt aan zo'n verwijzing. Opties: het bestand bestaat op een branch en moet in de vault landen (PR #7 voegt veyr-overtuigingskader.md toe, dus dat is de eerste plek om te kijken), of de verwijzing is verzonnen en moet uit de code. Beide uitkomsten zijn informatief; de huidige toestand is dat niemand het weet.

#### 38. Voeg de affiliate-disclosureregel samen met het claimbeleid voor ambassadeurs

`hoog` · Vertrouwen & legaal · uren · extern bewijs

Twee scopes vonden dezelfde live instructie ('Say it is your ambassador code, that is all the disclosure we ask for') en één voegde er een tweede gat aan toe dat logisch bij dezelfde tekst hoort: de voorwaarden verbieden 'claims about the products we have not made ourselves' maar noemen niet wat VEYR wél beweert, dus een ambassadeur kan niet weten dat 18K Gold onder eigenaarstoestemming valt en dat synoniemen, superlatieven en bewijsversterkers verboden blijven. Eén tekstblok lost beide op. Dat een code noemen geen betaalde relatie onthult is bovendien een derdenfeit dat juridische toetsing vraagt — en bij een programma dat commissie betaalt, draagt de opdrachtgever het risico van onvoldoende gemarkeerde reclame van zijn ambassadeurs.

## De lange staart

Nog 264 losse items die de samenvoeging overleefden, gesorteerd op impact. Deze zijn nog niet geclusterd — behandel ze pas na de 38 hierboven.


**`kritiek` · Creatief & content**

- [ ] Leg de 12 intro-stills als contactsheet voor en vraag één go/no-go — *minuten, **Serhat beslist**, scope `creatief-pipeline`*
- [ ] Lokaliseer of hermaak het REMEMBER US-slot vóór de intro wordt gegenereerd — *uren, **Serhat voert uit**, scope `creatief-pipeline`*

**`kritiek` · Kosten**

- [ ] Zet een gebruikslimiet op SERHAT10 en maak hem één keer per klant — *minuten, **Serhat voert uit**, scope `apps-account-kosten`*
- [ ] Bevestig in de Higgsfield-UI of 15 s binnen Unlimited valt vóór je genereert — *minuten, **Serhat voert uit**, scope `creatief-pipeline`*

**`kritiek` · Proces & Git**

- [ ] Zet autoPublish aan op de Webshop-publication, of bouw een publicatiecheck in het productproces — *minuten, **Serhat beslist**, scope `kanalen-publicatie`*
- [ ] Meet de draft 204946178382 tegen deze 22-pagina-nulmeting voor je publiceert — *uren, Claude, scope `storefront-live`*

**`kritiek` · SEO & vindbaarheid**

- [ ] Vul de homepage-metadescription en OG-description (nu volledig leeg) — *minuten, Claude, scope `groei-seo`*
- [ ] Beslis of Nederlands de storefronttaal voor BE/NL wordt — *uren, **Serhat beslist**, scope `groei-seo`*

**`kritiek` · Techniek & performance**

- [ ] Beslis welke ambassadeursimplementatie blijft: de themasectie of de pagina-body — *uren, **Serhat beslist**, scope `theme-diff`*
- [ ] Beveilig het publieke /signup-endpoint voordat het echte IBAN's ontvangt — *uren, Claude, scope `theme-diff`*
- [ ] Controleer of de beheer-iframe ambassadeursinvoer escapet — *uren, **Serhat voert uit**, scope `storefront-live`*
- [ ] Verifieer serverzijdig of de ambassador-setup- en admin-route zonder sleutel antwoorden — *uren, Claude, scope `vertrouwen-claims`*

**`kritiek` · Vault-hygiëne**

- [ ] Geef het ambassadeursprogramma en de Supabase-backend een eigenaar-notitie — *uren, Claude, scope `storefront-live`*
- [ ] Voeg golden queries voor de kennislaag toe aan brain-context --self-test — *uren, Claude, scope `kennis-inventaris`*
- [ ] Beslis per kernnotitie welke van de drie versies wint — *uren, **Serhat beslist**, scope `vault-hygiene`*
- [ ] Corrigeer plan, MAIN-theme, doeldraft en klantenaantal in current-state — pas na de merges — *uren, Claude, scope `vault-hygiene`*
- [ ] Herschrijf de vijf uitkomsten in hot.md rond de Fable-lijn — *uren, Claude, scope `vault-hygiene`*

**`kritiek` · Vertrouwen & legaal**

- [ ] Beslis vóór de push wat er met de doorstreepprijs op 94 van 96 live varianten gebeurt — *uren, **Serhat beslist**, scope `catalog`*
- [ ] Vervang de vier sjabloonplaceholders in LEGAL_NOTICE door echte waarden — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Schrap de absolute materiaalclaim uit story_body_1 vóór het draftthema live gaat — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Verwijder de drie ononderbouwde materiaalclaims uit de gepubliceerde FAQ-pagina — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Beslis de storefronttaal: publiceer nl (en fr) of vertaal de policies naar Engels — *dagen, **Serhat beslist**, scope `policies-legaal`*
- [ ] Corrigeer 'Free shipping from €30 (EU)': Cyprus betaalt €17 en krijgt nooit gratis — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Laat de ambassadeursvoorwaarden nakijken voordat de pagina zichtbaar wordt — *dagen, **Serhat beslist**, scope `theme-diff`*
- [ ] Breid de privacyverklaring uit met IBAN-, naam-, e-mail- en handleverwerking — *uren, **Serhat voert uit**, scope `theme-diff`*
- [ ] Herschrijf 'does not rust, tarnish, or react to skin' naar een claim die je kunt dragen — *uren, extern bewijs, scope `theme-diff`*
- [ ] Zet de pagina VEYR beheer op unpublished tot er een echte serverside poort is — *minuten, **Serhat voert uit**, scope `kanalen-publicatie`*
- [ ] Registreer dat de ambassadeur-oppervlakte al live staat op het huidige MAIN-thema — *minuten, Claude, scope `kanalen-publicatie`*
- [ ] Beslis en documenteer de KBO-/btw-registratiestatus voor de launch — *dagen, **Serhat beslist**, scope `storefront-live`*
- [ ] Herschrijf het retourbeleid naar herroepingsrecht in plaats van 'ongebruikt' — *uren, Claude, scope `storefront-live`*
- [ ] Los de drievoudige retour-tegenstrijdigheid tussen PDP, FAQ en beleid op — *uren, Claude, scope `storefront-live`*
- [ ] Vervang 'It does not rust, tarnish, or react to skin' door een onderbouwde formulering — *uren, extern bewijs, scope `storefront-live`*
- [ ] Vraag de leverancier een nikkelafgifte- en materiaalrapport (EN 1811) voor 316L — *dagen, extern bewijs, scope `storefront-live`*
- [ ] Hernoem de variant '18K Gold' naar 'Goudkleurig / 18K-gold finish' — *uren, **Serhat voert uit**, scope `storefront-live`*
- [ ] Bewijs of verwijder de doorstreepprijzen voor de Omnibus-regel — *uren, **Serhat beslist**, scope `storefront-live`*
- [ ] Vervang de gedeelde x-amb-key door echte authenticatie voor het beheerpaneel — *dagen, **Serhat beslist**, scope `storefront-live`*
- [ ] Breid het privacybeleid uit met de IBAN- en commissieverwerking — *uren, Claude, scope `storefront-live`*
- [ ] Verwijder de surgical-grade/medical-implant-zin van elke live productpagina — *minuten, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Haal /pages/veyr-beheer publiek offline tot de toegang serverzijdig bewezen dicht is — *minuten, **Serhat voert uit**, scope `vertrouwen-claims`*
- [ ] Leg het ambassadeursprogramma juridisch vast vóór de eerste ambassadeur post — *dagen, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Werk het privacybeleid bij vóór er nog één ambassadeur bankgegevens invult — *uren, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Publiceer de quality-pagina — het goedkoopste echte vertrouwenssignaal staat op onzichtbaar — *uren, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Beslis het prijsanker: 94 van 96 varianten dragen nog een verzonnen referentieprijs — *uren, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Markeer de launchaudit van 24-08 als gemeten op een vervangen theme — *minuten, Claude, scope `vault-hygiene`*
- [ ] Zet als eerste open vraag: welke van de acht blockers is live op Fable MAIN — *minuten, Claude, scope `vault-hygiene`*
- [ ] Schrap 'Silver-Tone Steel' uit de Chains-collectie op drie plaatsen — *minuten, Claude, scope `groei-seo`*
- [ ] Bekrachtig of trek het Ambassadors-programma terug voor er meer aanmeldingen komen — *minuten, **Serhat beslist**, scope `merkkern-doctrine`*

**`hoog` · Catalogus**

- [ ] Herstel de plating-codering op Polished Serpentine Bracelet: 3 gouden varianten dragen een zilvercode — *uren, extern bewijs, scope `catalog`*
- [ ] Zet Layered Chain Set in een collectie of accepteer dat het onvindbaar blijft — *minuten, Claude, scope `catalog`*
- [ ] Zet Bar Pendant Chain, Paperclip Chain en Round Box Chain in de Chains-collectie vóór publicatie — *minuten, Claude, scope `kanalen-publicatie`*
- [ ] Maak Chains en Rings smart collections op hun taxonomiecategorie — *minuten, Claude, scope `groei-seo`*

**`hoog` · Conversie**

- [ ] Geef de twee AURELIS Royal Blue-varianten dezelfde compareAtPrice-behandeling als de andere twaalf — *minuten, **Serhat beslist**, scope `catalog`*
- [ ] Verwijder de placeholder-copy 'You found us! / Tap me / Swipe up!' van de homepage — *minuten, Claude, scope `storefront-live`*
- [ ] Bouw het schaal-op-tafel-diagram als Tesseract-scène in plaats van te filmen — *uren, Claude, scope `creatief-pipeline`*
- [ ] Beslis de verzenddrempel vóór je 33 publieke velden herschrijft — *minuten, **Serhat beslist**, scope `groei-seo`*
- [ ] Trek de vijf prijzen onder €20 in de verklaarde band €20-40 — *minuten, **Serhat beslist**, scope `groei-seo`*

**`hoog` · Creatief & content**

- [ ] Neem het merkgeluid op met de telefoon — 0 van 22 clips heeft audio — *uren, **Serhat voert uit**, scope `creatief-pipeline`*
- [ ] Vervang de statische eindkaart door merking ín de scène met Tesseract — *uren, Claude, scope `creatief-pipeline`*
- [ ] Bouw één herbruikbaar .tsrct-typografiesjabloon op 1080x1920 — *uren, Claude, scope `creatief-pipeline`*
- [ ] Beslecht het resolutieconflict: 1080x1920 als lat versus Seedance 2.5 op 720p — *minuten, **Serhat beslist**, scope `creatief-pipeline`*
- [ ] Geef de 5 producten met één foto een sluiting- en on-body-beeld — *dagen, Claude, scope `groei-seo`*
- [ ] Beslis of de persoonlijke code een nieuwe drager van THE MARK mag zijn — *uren, **Serhat beslist**, scope `merkkern-doctrine`*
- [ ] Beslis over de live manifesto-eyebrow 'Noticed, not loud.' die voorstel heet — *minuten, **Serhat beslist**, scope `merkkern-doctrine`*

**`hoog` · Kosten**

- [ ] Zoek uit wat "Section Store Discount" en "bundel deal" nu werkelijk weggeven — *uren, **Serhat voert uit**, scope `apps-account-kosten`*
- [ ] Vraag de Basic-maandlast en het transactiepercentage op in Shopify Billing — *minuten, extern bewijs, scope `apps-account-kosten`*
- [ ] DETOUR — stel de €300-500 ad-test uit tot de trust-blockers weg zijn — *minuten, **Serhat beslist**, scope `groei-seo`*

**`hoog` · Proces & Git**

- [ ] Doe één schone checkouttest per zone vóór de push van het draftthema — *uren, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Gebruik de channels-query als kanaalinventaris, nooit de publications-query — *minuten, Claude, scope `kanalen-publicatie`*
- [ ] Beperk de schrijfrechten van de Claude-connector of accepteer ze bewust — *uren, **Serhat beslist**, scope `apps-account-kosten`*
- [ ] Hermeet de live storefront na publicatie voordat je hem geverifieerd noemt — *uren, Claude, scope `storefront-live`*
- [ ] Automatiseer deze outside-in check als herhaalbaar script in tools/ — *dagen, Claude, scope `storefront-live`*
- [ ] Maak één claimledger met per live oppervlak de exacte string en twee assen — *uren, Claude, scope `vertrouwen-claims`*
- [ ] Fetch de vijf ongefetchte branches en leg de merge-base per branch vast — *minuten, Claude, scope `vault-hygiene`*
- [ ] Meet de Fable-draft op deze SEO-punten vóór publicatie — *uren, Claude, scope `groei-seo`*
- [ ] Schrijf één logregel terug voor de hele Fable-periode 05-09 tot 26-09 — *uren, Claude, scope `merkkern-doctrine`*

**`hoog` · SEO & vindbaarheid**

- [ ] Schrijf alt-tekst voor 44 afbeeldingen op 6 live producten — *uren, Claude, scope `catalog`*
- [ ] Geef AURELIS een seo.title en seo.description — *minuten, Claude, scope `catalog`*
- [ ] Publiceer Nederlands of ruim de vijf onafgewerkte talen op — *uren, **Serhat beslist**, scope `apps-account-kosten`*
- [ ] Geef de homepage een echte title en meta description — *minuten, Claude, scope `storefront-live`*
- [ ] Zet og:description en og:image op de homepage — *minuten, Claude, scope `storefront-live`*
- [ ] Ruim het duplicaat /collections/best-sellers op — *minuten, **Serhat voert uit**, scope `storefront-live`*
- [ ] Beslis over een Nederlandse storefront met hreflang — *dagen, **Serhat beslist**, scope `storefront-live`*
- [ ] Vul seo.title, seo.description en tags van AURELIS (enige lege product) — *minuten, Claude, scope `groei-seo`*
- [ ] Installeer het gratis Google & YouTube-kanaal en dien de feed in — *uren, **Serhat voert uit**, scope `groei-seo`*
- [ ] Zet één Pinterest-businessaccount op met domeinverificatie — *uren, **Serhat voert uit**, scope `groei-seo`*
- [ ] Kies één Best sellers-collectie en verwijder de duplicaat-URL — *minuten, **Serhat beslist**, scope `groei-seo`*

**`hoog` · Techniek & performance**

- [ ] Controleer vóór de push dat de Fable-draft niet naar de 9 onzichtbare producten linkt — *minuten, Claude, scope `catalog`*
- [ ] Los de twee locaties zonder verzendtarieven op — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Escape of verwijder de ruwe metafielddump in het ambassadeursdashboard — *minuten, Claude, scope `theme-diff`*
- [ ] Leg vast of de ambassadeursbedragen in euro's of in centen staan — *uren, Claude, scope `theme-diff`*
- [ ] Geef AURELIS Ravine een mobiele master of verklein de twee bestaande — *dagen, **Serhat voert uit**, scope `theme-diff`*
- [ ] Leg als Tesseract-basisregel vast: altijd een bodemrect op #0A0A0B — *minuten, Claude, scope `creatief-pipeline`*
- [ ] Leg de Linux-exportketen vast: external-ffmpeg-command voor H.264 — *minuten, Claude, scope `creatief-pipeline`*

**`hoog` · Vault-hygiëne**

- [ ] Herschrijf de sectie '80/20 launch-selectie' in veyr-catalog.md: 9 van 10 zijn live — *minuten, Claude, scope `catalog`*
- [ ] Leg de kanaalset met TikTok en Snapchat Ads vast in één eigenaarsnotitie — *minuten, Claude, scope `catalog`*
- [ ] Werk current-state blockers 1, 5 en 8 bij met de meting van 26-09 — *uren, Claude, scope `policies-legaal`*
- [ ] Registreer in current-state dat de storefront Engels-only is — *minuten, Claude, scope `policies-legaal`*
- [ ] Noteer dat de vault-guardrail 'geen gratis retour of antwoordtermijn zonder bewijs' is overtreden — *minuten, Claude, scope `policies-legaal`*
- [ ] Schrijf het ambassadeursprogramma en AURELIS Ravine in de vault — *uren, Claude, scope `theme-diff`*
- [ ] Leg de storefrontnavigatie en de paginalijst vast als eigenaarsnotitie — *uren, Claude, scope `kanalen-publicatie`*
- [ ] Lees de app-lijst één keer uit de Admin-UI en leg hem vast — *minuten, **Serhat voert uit**, scope `apps-account-kosten`*
- [ ] Markeer de 24-08 themaniveau-bevindingen als vervangen — *uren, Claude, scope `storefront-live`*
- [ ] Werk de blocker-status per blocker bij met de meting van 26-09 — *uren, Claude, scope `storefront-live`*
- [ ] Registreer de scope storefront-live opnieuw met datum 2026-09-26 — *minuten, Claude, scope `storefront-live`*
- [ ] Geef elke kennis-notitie retrieval_terms en authority_for — *uren, Claude, scope `kennis-inventaris`*
- [ ] Neem Loop G (werkelijkheidsdiff) op in de loop-tabel van brein-architectuur — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Documenteer brain-boot.py in de kennislaag en werk het sessie-ritueel bij — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Maak één getallenkaart met alle numerieke drempels uit de craft-notities — *uren, Claude, scope `kennis-inventaris`*
- [ ] Bundel de VERIFIED-LOCAL ffmpeg-commando's in één commandoboek — *uren, Claude, scope `kennis-inventaris`*
- [ ] Port brain-loops.ps1 naar Python zodat de onderhoudsloops overal draaien — *dagen, Claude, scope `kennis-inventaris`*
- [ ] Markeer de user-level craft-skills als machine-gebonden en noteer de fallback — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Werk de skills-inventaris in werkwijze.md bij met de Tesseract-skills — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Voeg een techniek-intentietabel toe aan index.md naast de notitietabel — *uren, Claude, scope `kennis-inventaris`*
- [ ] Trek de vervallen reviewuitzondering uit veyr-store.md en uit CLAUDE.md Hard Rule 1 — *minuten, Claude, scope `vertrouwen-claims`*
- [ ] Herschrijf current-state en veyr-trust-remediation op de Fable-werkelijkheid — *uren, Claude, scope `vertrouwen-claims`*
- [ ] Draai shot-inventory.py met --root op de echte mediamap en ververs de bibliotheek — *minuten, **Serhat voert uit**, scope `creatief-pipeline`*
- [ ] Maak één kennisnotitie die de motion-graphics-route bezit — *uren, Claude, scope `creatief-pipeline`*
- [ ] Splits target_theme in main_theme en target_draft, of neem PR#7's themes-scope over — *uren, Claude, scope `vault-hygiene`*
- [ ] Sluit de plan-conflictrij in decisions met een gedateerde regel — *minuten, Claude, scope `vault-hygiene`*
- [ ] Stuur veyr-trust-remediation en veyr-store naar het juiste theme — *minuten, Claude, scope `vault-hygiene`*
- [ ] Laat T1 ook de vorige eigenaarswaarden bewaken, niet alleen de huidige — *uren, Claude, scope `vault-hygiene`*
- [ ] Voeg een stale-literal-scan toe voor de 44 fact_carrier:false-notities — *uren, Claude, scope `vault-hygiene`*
- [ ] Leg het ambassadorsprogramma vast in een eigen vaultnotitie — *uren, Claude, scope `groei-seo`*
- [ ] Geef het Ambassadors-programma een eigen vaultnotitie als eigenaar — *uren, Claude, scope `merkkern-doctrine`*
- [ ] Vervang de oude theme-ID's in decisions, hot en current-state door Fable — *uren, Claude, scope `merkkern-doctrine`*

**`hoog` · Vertrouwen & legaal**

- [ ] Bevestig of 'Water resistant' binnen je geautoriseerde stringlijst valt of WATERPROOF moet worden — *minuten, **Serhat beslist**, scope `catalog`*
- [ ] Vraag Fullfiz de SKU-mapping voor AURELIS en koppel het BACL-rapport — *dagen, extern bewijs, scope `catalog`*
- [ ] Stem de variantnamen af op de hedging die de beschrijvingen al gebruiken — *uren, **Serhat beslist**, scope `catalog`*
- [ ] Beslis of het woonadres en het privé-gsm publiek mogen blijven staan — *minuten, **Serhat beslist**, scope `policies-legaal`*
- [ ] Zet consent en een privacylink op het nieuwsbriefformulier in de footer — *uren, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Haal de 24-uursbelofte van de contactpagina of maak er een proces achter — *minuten, **Serhat beslist**, scope `policies-legaal`*
- [ ] Benoem de verzendlanden in SHIPPING_POLICY: 41 landen over twee zones — *uren, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Zeg wie douane en invoer-btw betaalt voor de vijftien niet-EU-bestemmingen — *uren, extern bewijs, scope `policies-legaal`*
- [ ] Vul de contactpagina of laat de FAQ er niet meer naar verwijzen — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Maak één leverbelofte van '1-3 werkdagen' en '5-10 werkdagen' — *minuten, **Serhat beslist**, scope `theme-diff`*
- [ ] Beslis of Microsoft Copilot en Meta AI überhaupt verkoopkanalen mogen zijn — *minuten, **Serhat beslist**, scope `kanalen-publicatie`*
- [ ] Herzie de verzendbelofte in de meta description van 5 collecties — *minuten, **Serhat beslist**, scope `kanalen-publicatie`*
- [ ] Hernoem of herbouw de markt "EU": hij bevat VK, Noorwegen en Noord-Macedonië — *uren, **Serhat beslist**, scope `apps-account-kosten`*
- [ ] Breng de 10 verzendlanden zonder markt onder of stop ernaar te verzenden — *uren, **Serhat beslist**, scope `apps-account-kosten`*
- [ ] Beslis of TikTok en Snapchat Ads vóór launch geïnstalleerd blijven staan — *uren, **Serhat beslist**, scope `apps-account-kosten`*
- [ ] Leg vast dat Copilot en Meta AI de catalogus aan AI-vlakken leveren — *uren, Claude, scope `apps-account-kosten`*
- [ ] Corrigeer de onjuiste bewaarbelofte op de beheerpagina — *minuten, Claude, scope `storefront-live`*
- [ ] Maak de commissiebasis bepaalbaar of stap over op omzetpercentage — *uren, **Serhat beslist**, scope `storefront-live`*
- [ ] Kies één verzenddrempel-formulering: 'vanaf €30' of 'boven €30' — *uren, Claude, scope `storefront-live`*
- [ ] Zet GDPR-informatie bij het contactformulier en het nieuwsbriefveld — *uren, Claude, scope `storefront-live`*
- [ ] Hernoem `18K Gold` naar de precieze finishomschrijving op 19 producten / 35 varianten — *uren, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Los de watertegenstrijdigheid op: WATERPROOF naast "zout en chloor tasten elk staal aan" — *minuten, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Kies één levertijd en zet die overal — nu staan er twee in één PDP-sectie — *uren, **Serhat voert uit**, scope `vertrouwen-claims`*
- [ ] Vraag Fullfiz één keer om het legeringscertificaat en een corrosietest — *minuten, extern bewijs, scope `vertrouwen-claims`*
- [ ] Koppel het BACL-rapport aan AURELIS of schrijf op dat het nul SKU's dekt — *uren, extern bewijs, scope `vertrouwen-claims`*
- [ ] Zet het reviewverificatiebeleid op de site vóór de eerste review of ambassadeurspost — *uren, **Serhat beslist**, scope `vertrouwen-claims`*
- [ ] Haal 'twee klanten' uit drie notities en vervang het door een link — *minuten, Claude, scope `vault-hygiene`*
- [ ] Kies één uitbetaalmoment: 14 dagen na order of na de retourtermijn — *minuten, **Serhat beslist**, scope `merkkern-doctrine`*
- [ ] Herschrijf de commissie naar een bedrag dat de ambassadeur zelf kan narekenen — *uren, **Serhat beslist**, scope `merkkern-doctrine`*
- [ ] Herbevestig of schrap de hero-superlatief nu hij live op Fable staat — *minuten, **Serhat beslist**, scope `merkkern-doctrine`*
- [ ] Laat de affiliate-disclosureregel toetsen aan BE- en EU-recht — *dagen, extern bewijs, scope `merkkern-doctrine`*
- [ ] Geef ambassadeurs de exacte toegestane claimlijst mee — *minuten, Claude, scope `merkkern-doctrine`*

**`midden` · Catalogus**

- [ ] Voeg de 3 ontbrekende chains toe aan de Chains-collectie of maak hem slim — *minuten, Claude, scope `catalog`*
- [ ] Geef AURELIS tags zodat het in filters en aanbevelingen meedoet — *minuten, Claude, scope `catalog`*
- [ ] Kies één beleid voor voorraadtracking over de hele catalogus — *uren, **Serhat beslist**, scope `catalog`*
- [ ] Maak Chains en Rings smart collections op taxonomy-categorie, zoals Bracelets — *minuten, Claude, scope `kanalen-publicatie`*

**`midden` · Conversie**

- [ ] Geef de 2 live producten met één enkele afbeelding een tweede en derde beeld — *uren, Claude, scope `catalog`*
- [ ] Trek de prijsvloer op naar je verklaarde band of verklaar de band opnieuw — *minuten, **Serhat beslist**, scope `catalog`*
- [ ] Ruim de tariefladder op: €4,99, €2,99 en €7,25 met overlappende drempels — *uren, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Vul de leeggemaakte PDP-specs of haal de spectabel weg — *uren, **Serhat voert uit**, scope `theme-diff`*
- [ ] Maak de klantaccountlink zichtbaar in storefront en checkout — *minuten, **Serhat voert uit**, scope `apps-account-kosten`*
- [ ] Voeg een zichtbaar telefoonnummer of vervangend contactkanaal toe — *minuten, **Serhat beslist**, scope `storefront-live`*
- [ ] Repareer de dode gratis-verzendmeter op de cartpagina — *minuten, Claude, scope `vertrouwen-claims`*
- [ ] Ruim de drie overlappende tarieven tussen €29,99 en €30,00 op — *minuten, Claude, scope `groei-seo`*
- [ ] Verdiep de 16 dunste productbeschrijvingen zonder nieuwe claims — *uren, Claude, scope `groei-seo`*
- [ ] Zet klantaccounts aan als de e-mailflow echt de vierde funnelstap wordt — *minuten, **Serhat beslist**, scope `groei-seo`*

**`midden` · Creatief & content**

- [ ] Beslis over de Quality-pagina: publiceren of themasectie opruimen — *minuten, **Serhat beslist**, scope `kanalen-publicatie`*
- [ ] DETOUR — knip de vijf vaste series terug tot twee tot er 50 posts zijn — *minuten, **Serhat beslist**, scope `groei-seo`*
- [ ] Beslis of 'Ambassadors' publieke kernterm wordt binnen de drie-termenlimiet — *minuten, **Serhat beslist**, scope `merkkern-doctrine`*

**`midden` · Kosten**

- [ ] Verwijder de Printful-app: nul voorraad, nul functie, wel een dataroute — *minuten, **Serhat voert uit**, scope `apps-account-kosten`*
- [ ] Herbeoordeel de automatische 10% boven €60 tegen de prijsband van €20-40 — *minuten, **Serhat beslist**, scope `apps-account-kosten`*
- [ ] Zet de US-markt uit of geef haar een verdedigbaar tarief — *minuten, **Serhat beslist**, scope `groei-seo`*

**`midden` · Proces & Git**

- [ ] Noteer dat de Rubycrab alt-correctie van 12-08 opnieuw verwaterd is — *minuten, Claude, scope `catalog`*
- [ ] Voeg een kanaalpublicatiecheck toe aan brain-check.py als achtste drempel — *uren, Claude, scope `kanalen-publicatie`*
- [ ] Gebruik het claimregister van veyr-material.liquid als standaard voor elke nieuwe sectie — *uren, Claude, scope `vertrouwen-claims`*
- [ ] Open een pull request voor de Tesseract-commit en leg hem vast in log en decisions — *minuten, Claude, scope `vault-hygiene`*

**`midden` · SEO & vindbaarheid**

- [ ] Geef elke Ravine-kleurstaat zijn eigen alt-tekst — *uren, Claude, scope `theme-diff`*
- [ ] Publiceer collecties op Copilot en Meta, of trek de producten daar terug — *minuten, **Serhat beslist**, scope `kanalen-publicatie`*
- [ ] Controleer live of veyrjewelry.com/de en /fr echt bestaan — *minuten, Claude, scope `apps-account-kosten`*
- [ ] Vul de Product-JSON-LD aan met returns, shipping en variant-offers — *uren, Claude, scope `storefront-live`*
- [ ] Controleer of de 16 homepage-afbeeldingen met alt='' echt decoratief zijn — *uren, Claude, scope `storefront-live`*
- [ ] Publiceer drie evergreen artikelen op de lege News-blog — *uren, Claude, scope `groei-seo`*

**`midden` · Techniek & performance**

- [ ] Uniformeer de optienamen: Colorway naar Color en Size na Color — *uren, Claude, scope `catalog`*
- [ ] Beslis of de barcodes/GTIN's nodig zijn nu TikTok en Snapchat Ads live staan — *uren, extern bewijs, scope `catalog`*
- [ ] Verplaats Cyprus naar de Domestic-zone of hernoem beide zones eerlijk — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Valideer de IBAN op BE-prefix en mod-97 in plaats van alleen op lengte — *uren, Claude, scope `theme-diff`*
- [ ] Verifieer live of menu-URL's werkelijk een /nl-prefix uitleveren — *minuten, extern bewijs, scope `kanalen-publicatie`*
- [ ] Pagineer /collections/all of laad de rasterafbeeldingen lui — *uren, Claude, scope `storefront-live`*
- [ ] Geef de twee homepage-afbeeldingen zonder width en height expliciete afmetingen — *minuten, Claude, scope `storefront-live`*
- [ ] Breid srcset uit: slechts 8 van 36 homepage-afbeeldingen hebben er een — *uren, Claude, scope `storefront-live`*
- [ ] Download Instrument Serif en Instrument Sans als TTF naar de werkmap — *minuten, Claude, scope `creatief-pipeline`*
- [ ] Schaal de AURELIS-keyframes naar 1080x1350 voor Tesseract-werk — *minuten, Claude, scope `creatief-pipeline`*
- [ ] Port brain-loops naar Python zodat het T9-alarm buiten Windows te sluiten is — *uren, Claude, scope `vault-hygiene`*

**`midden` · Vault-hygiëne**

- [ ] Werk de noemers bij: 96 actieve varianten, 102 totaal, 106 afbeeldingen — *minuten, Claude, scope `catalog`*
- [ ] Leg de collectiestructuur vast als gemeten fact met één eigenaar — *minuten, Claude, scope `catalog`*
- [ ] Sluit de rij Verzenddekking in de verificatiematrix met de gemeten 41 landen — *uren, Claude, scope `policies-legaal`*
- [ ] Verleng of herzie review_after in veyr-policies-14d en herschrijf de danger-callout — *uren, Claude, scope `policies-legaal`*
- [ ] Vervang hot.md-item 3 en 5 door de werkelijke publicatievraag — *minuten, Claude, scope `theme-diff`*
- [ ] Leg de ambassadeursvoorwaarden vast als voorstel in open-questions, niet als beslist — *uren, Claude, scope `theme-diff`*
- [ ] Corrigeer in de launchaudit dat "de enige echte korting" weerlegd is — *minuten, Claude, scope `apps-account-kosten`*
- [ ] Herschrijf in veyr-store.md dat de besparing van ±€330/maand gerealiseerd is — *minuten, Claude, scope `apps-account-kosten`*
- [ ] Voeg aan de auditroutine toe: channels naast publications uitvragen — *minuten, Claude, scope `apps-account-kosten`*
- [ ] Registreer de Tesseract-skill als bron in sources.md met licentie en provenance — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Documenteer split-log.ps1 en fix-footers.ps1 in de kennislaag — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Geef de buisdoorsnede-regel en de keyframe-val elk één eigenaar — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Geef de negen kennis-notities zonder review_after een reviewdatum — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Ruim de 19 verstreken reviewdata op, beginnend bij de twee drempel-eigenaars — *uren, Claude, scope `kennis-inventaris`*
- [ ] Registreer dat publicatie opnieuw buiten de poort om is gebeurd — *minuten, Claude, scope `vertrouwen-claims`*
- [ ] Voeg een routeringsroute toe voor creatieve-pipelinetaken in brain-context.py — *uren, Claude, scope `creatief-pipeline`*
- [ ] Registreer de vier nieuwe capaciteitsgrenzen van Tesseract als kennisgrens — *minuten, Claude, scope `creatief-pipeline`*
- [ ] Vervang de 28-producten-kopieën in vier notities door een verwijzing — *minuten, Claude, scope `vault-hygiene`*
- [ ] Corrigeer de plan-waarschuwing in veyr-seo en veyr-roadmap — *minuten, Claude, scope `vault-hygiene`*
- [ ] Dateer de drift-diagnose in brein-architectuur als 18-08-meting — *minuten, Claude, scope `vault-hygiene`*
- [ ] Breid T1 uit met klantenaantal, variantenaantal en MAIN-rol — *uren, Claude, scope `vault-hygiene`*
- [ ] Corrigeer AGENTS.md: vijf tools zijn PowerShell, niet Python — *minuten, Claude, scope `vault-hygiene`*
- [ ] Herstel de tabelbreuk en de twee verdwaalde beslisrijen in decisions.md — *minuten, Claude, scope `vault-hygiene`*
- [ ] Laat alleen veyr-brand de ongemarkeerd-productregel beweren — *minuten, Claude, scope `merkkern-doctrine`*
- [ ] Zet symboolpositie 3 tot 6 in veyr-merkkern of geef die authority weg — *uren, Claude, scope `merkkern-doctrine`*
- [ ] Los de tegenspraak op over de hero-vraag tussen merkdoctrine en open-questions — *minuten, Claude, scope `merkkern-doctrine`*

**`midden` · Vertrouwen & legaal**

- [ ] Stem de producttitel van Rubycrab af op de eigen SEO en beschrijving — *minuten, **Serhat beslist**, scope `catalog`*
- [ ] Zet de wettelijke uiterste leveringstermijn van 30 dagen in SHIPPING_POLICY — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Herstel de datumtegenspraak in PRIVACY_POLICY — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Voeg bewaartermijnen en benoemde verwerkers toe aan de privacyverklaring — *uren, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Noem België expliciet als toepasselijk recht in TERMS en LEGAL_NOTICE — *uren, extern bewijs, scope `policies-legaal`*
- [ ] Zet het contractmoment en 'prijzen inclusief btw' in de algemene voorwaarden — *uren, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Herweeg de publicatie van AURELIS op acht kanalen tegen zijn geaccepteerde bewijsrisico — *minuten, **Serhat beslist**, scope `kanalen-publicatie`*
- [ ] Maak de taal van de juridische stack consistent — *uren, **Serhat beslist**, scope `storefront-live`*
- [ ] Verwijder de dode countdown-code uit het live thema — *minuten, Claude, scope `storefront-live`*
- [ ] Maak "Tracked delivery" waar of haal het uit de hero-truststrip — *uren, **Serhat voert uit**, scope `vertrouwen-claims`*
- [ ] Zet de verzendbelofte in 33 velden op het besliste, gemeten bedrag — *uren, Claude, scope `groei-seo`*
- [ ] DETOUR — hernoem de STEEL TEST-serie vóór er één video bestaat — *minuten, **Serhat beslist**, scope `groei-seo`*

**`laag` · Catalogus**

- [ ] Maak de kale 'Gold' op Anchor Link Bracelet gelijk aan de rest — *minuten, Claude, scope `catalog`*
- [ ] Beslis over de lege 'Home page'-collectie — *minuten, **Serhat beslist**, scope `catalog`*

**`laag` · Conversie**

- [ ] Corrigeer de verwijzing in TERMS §7 naar de echte policytitel en maak het een link — *minuten, **Serhat voert uit**, scope `policies-legaal`*
- [ ] Voeg de retourtermijn toe aan de meta description van Layered Chain Set — *minuten, Claude, scope `groei-seo`*

**`laag` · Creatief & content**

- [ ] Heroverweeg 'THE STRONGEST PRESENCE IN THE GAME' als vergelijkende claim — *minuten, **Serhat beslist**, scope `storefront-live`*
- [ ] Beslis of 'Jewelry, shaped with intent.' kernterm of alleen positionering is — *minuten, **Serhat beslist**, scope `merkkern-doctrine`*

**`laag` · Kosten**

- [ ] Noteer dat rapportage niet verloren is gegaan bij de downgrade — *minuten, Claude, scope `apps-account-kosten`*

**`laag` · Proces & Git**

- [ ] Herstel open-edit of haal hem uit skills-lock.json — *minuten, Claude, scope `creatief-pipeline`*
- [ ] Ruim de drie gemergede remote branches op of documenteer waarom ze blijven — *minuten, **Serhat beslist**, scope `vault-hygiene`*
- [ ] DETOUR — beslis of het Snapchat Ads-kanaal blijft of eruit gaat — *minuten, **Serhat beslist**, scope `groei-seo`*

**`laag` · SEO & vindbaarheid**

- [ ] Zet alt-tekst op de 3 collectie-afbeeldingen en beslis over de 3 collecties zonder beeld — *minuten, Claude, scope `catalog`*
- [ ] Zet og:image op https in plaats van http op de PDP's — *minuten, Claude, scope `storefront-live`*
- [ ] Geef de lege frontpage-collectie SEO-velden of verwijder haar — *minuten, Claude, scope `groei-seo`*
- [ ] Trek de handle-notatie gelijk of laat hem bewust met rust — *minuten, **Serhat beslist**, scope `groei-seo`*

**`laag` · Techniek & performance**

- [ ] Ruim de dode PDP-resten op: rating-CSS, lege videosectie, ongebruikte statusregel — *minuten, Claude, scope `theme-diff`*
- [ ] Zet de hardcoded dashboardstrings terug in sectie-instellingen — *uren, Claude, scope `theme-diff`*
- [ ] Zet een loading-attribuut op de vier homepage-afbeeldingen die het missen — *minuten, Claude, scope `storefront-live`*
- [ ] Stop de decoratieve de/fr/es/it-opzet tot er echte vertalingen zijn — *minuten, **Serhat beslist**, scope `groei-seo`*

**`laag` · Vault-hygiëne**

- [ ] Corrigeer de spelling Fullfiz naar Fulfiz in de durende notities — *minuten, Claude, scope `apps-account-kosten`*
- [ ] Werk het golden-querygetal in brein-architectuur bij van 40/40 naar de gemeten stand — *minuten, Claude, scope `kennis-inventaris`*
- [ ] Zet de verlopen review_after-datums recht op de drie creatieve eigenaren — *minuten, Claude, scope `creatief-pipeline`*
- [ ] Zet updated: gelijk aan de nieuwste wijziging in current-state, hot en decisions — *minuten, Claude, scope `vault-hygiene`*
- [ ] Geef Project.md en Project Home.md een route of archiveer ze — *minuten, Claude, scope `vault-hygiene`*
- [ ] Hernoem een van de twee README.md's in assets zodat wikilinks eenduidig zijn — *minuten, Claude, scope `vault-hygiene`*
- [ ] Draai de onderhoudsronde (loops B, C, E) en stempel tools/.last-loops — *uren, Claude, scope `vault-hygiene`*
- [ ] Vul de tweede voorstel-uitzondering aan in de Merkbesturing-rij — *minuten, Claude, scope `merkkern-doctrine`*

**`laag` · Vertrouwen & legaal**

- [ ] Schrap de Amerikaanse CCPA-passage uit de privacyverklaring — *minuten, **Serhat beslist**, scope `policies-legaal`*
- [ ] Zet de sms-marketingconsent bij checkout uit of ga hem gebruiken — *minuten, **Serhat voert uit**, scope `apps-account-kosten`*

## Nameting 26-09 (avond) — de vier bronnen die de audit niet had gelezen

Vier agents, elk met een verifier die mocht verwerpen (`wf_1bc6de20-349` ging verloren bij een containerherstart; `wf_36acf59b-385` voltooide). Van de 27 gelezen risico's overleefden er 33 na correctie, en **24 bevindingen zijn weerlegd**.

**Beslecht:** de verzonnen social proof rendert nergens (zes routes, nul treffers in geserveerde HTML) — maar de preset in `veyr-reviews.liquid` regel 752-753 zet `4.9` en `1,200+` met één klik terug in `index.json`. **Nieuw en zwaarder dan gerapporteerd:** MAIN draagt 18 ongebruikte `veyr-`secties, waarvan `veyr-daily-wear-test.liquid` een tweede exemplaar van de afgekeurde trustbar bevat en `veyr-316l-science-compact.liquid` normaanduidingen (`ASTM G48 / ISO 9227`, `ASTM A240 / A276`) citeert die het eigen claimregister verbiedt. **Kritiek:** `/pages/quality` geeft 404, dus de nuance bij de harde PDP-claims is voor niemand bereikbaar. **Nieuw risico in de draft:** zeven `<desc>`-teksten noemen `Tiffany-blue`, `enamel` en `cherry-burgundy` — concurrentnaam plus onautoriseerde materiaalbeschrijving in screenreader-tekst, plus `aria-hidden` weg op alle zeven icoonspans.

De ambassadeurs-backend bleek beter gebouwd dan de audit vermoedde: webhook-HMAC over de ruwe body vóór `JSON.parse` met constant-tijd-vergelijking, secrets in Vault achter `SECURITY DEFINER`-RPC's met ingetrokken `EXECUTE`, dubbel afgesloten datalaag, `security_invoker=true` op de enige view die e-mail en IBAN samenbrengt, replay-bescherming op een databasegarantie, `citext` voor case-insensitieve uniciteit, echte mod-97-IBAN-validatie, gehashte IP's en `numeric` voor geld. De vier openstaande zwaktes staan in [[current-state]] onder `ambassador_backend`.

## Weerlegd — niet als probleem registreren

De verificatiepassen verwierpen deze bevindingen. Ze staan hier zodat een volgende sessie ze niet opnieuw als nieuw ontdekt.

- **Layered Chain Set: 'Welke bron die 2 beelden hebben is met de Admin API niet vast te stellen' — VACIER-blokkade mogelijk geschonden, severity high** — Wel vast te stellen. product(15980362531150){media{...on MediaImage{createdAt image{url width height}}}} geeft hf_20260805_230326_a589426b-....png en hf_20260805_230326_ca3bdb75-....png, 2048x2048, createdAt 2026-08-05T23:09:52Z. …
- **44 alt-loze beelden: 'Het was 42 op 24-08 en is opgelopen naar 44, dus zonder ingreep verslechtert dit bij elke nieuwe upload'** — Alle 44 bestonden al vóór de audit van 24-08. createdAt per batch: AURELIS 12x 2026-08-12T21:02:08Z, Curb Chain 5x 2026-08-15T16:25:06Z, Polished Serpentine Bracelet 7x 2026-08-18T23:01:06Z, Rubycrab 2x 2026-08-18T23:03:37Z, …
- **De 9 onzichtbare ACTIVE producten: 'Daar hangen 18 varianten en 18 afbeeldingen aan'** — 19 varianten en 20 afbeeldingen. Per product (variants/media): Bar Pendant 2/3, Curb Bracelet 1/2, Franco 1/1, Gunmetal Box 1/1, Hammered Cuff 2/3, Paperclip Bracelet 6/2, Paperclip Chain 2/3, Rope 1/1, Round Box 3/4. Som 19 en …
- **'Elke getrackte variant staat op exact 9999, 19997, 29996, 59994, 99999 of 139986 — allemaal veelvouden van 9999/99999 per variant'** — Variant- en productniveau vermengd. Op variantniveau bestaan maar drie waarden in de hele catalogus: 9999, 19997 en 99999. 29996, 59994, 139986 (en 199998, dat de lijst niet noemt) zijn product-totalInventory: AURELIS …
- **'Het zijn 4 producten die buiten de Chains-collectie vallen, niet 3. De vault mist het enige live product zonder collectie.' (severity high, …** — De vault-vraag is juist binnen haar eigen scope. productType=Chain telt 8 producten; de Chains-collectie (ruleSet=null, handmatig) bevat 5; ontbrekend zijn precies 3: Bar Pendant Chain 58, Paperclip Chain 2, Round Box Chain 2.5. …
- **'Geen enkele notitie legt vast op welke verkoopkanalen de catalogus staat' / 'Nieuw gemeten en nergens in de vault aanwezig' (severity high) + de …** — De vault legt het wel vast. obsidian brain/wiki/projects/veyr/veyr-seo.md:23: 'Gepubliceerd op alle 6 kanalen (Webshop, POS, Shop, Inbox, TikTok, Snapchat Ads). PDP's geverifieerd live (HTTP 200).' En …
- **'Geen notitie legt de collectiestructuur vast (aantal, dubbelen, regels)' — nieuw gemeten** — Op alle drie onderdelen weerlegd. veyr-seo.md:39 legt vast dat Bracelets een smart collection op de taxonomiecategorie is en dat Chains/Rings/Best sellers handmatig zijn. veyr-seo.md:86 legt de dubbele best-sellers vs …
- **Chains-collectie SEO: 'De string STAINLESS STEEL valt binnen de staande toestemming van 22-08'** — De live string is niet STAINLESS STEEL. collections(first:25){seo} op gid://shopify/Collection/685783384398 geeft seo.title 'Men's Chains – Silver-Tone Steel | VEYR' en seo.description 'Silver-tone steel, clean finishes...'. …
- **Optimalisatie 'Koppel de 12 AURELIS-afbeeldingen aan de 7 colorways ... kost geen nieuw beeldmateriaal' (impact kritiek)** — Onuitvoerbaar zoals geformuleerd. De 12 bestandsnamen dekken exact 6 colorways x 2 shots: 01-goud-heldere-stenen / 02-zilver-zwarte-stenen / 03-zilver-rode-stenen / 04-zilver-blauwe-stenen / 05-zilver-groene-stenen / …
- **'In de rest van de catalogus is de conventie consistent I=Silver en B=18K Gold (YX44951, YX44940, YS44931, YS44936, YZ44950, YS48446 — 6 producten)'** — Zowel ondergeteld als overgesteld. Er zijn twee leverancierscoderingen. I/B(+H voor Black) staat op 18 producten: 16 Y-prefix (YX44940/44925/44929/44935/44951/44952/48444/44917, YS44923/44931-33/44936-38/48446-48, YZ44950/44956, …
- **'Sluit de openstaande 18K Gold-vraag met het gemeten antwoord: 20 / 19 ACTIVE / 14 live'** — De getallen kloppen (ik reproduceerde 20/19/14 exact) maar sluiten de vault-vraag niet. current-state:125 zet een COPY-telling (18, 18-08) tegen een VARIANTNAAM-telling (14, 24-08) en vraagt om beide zijden. Het scope meet alleen …
- **'alle 102 varianten hebben availableForSale=true'** — Niet reproduceerbaar op catalogusniveau. productVariantsCount(query:"available_for_sale:true")=102 EN productVariantsCount(query:"available_for_sale:false")=102 EN ("-available_for_sale:true")=102 — het filter is geen geldige …
- **'De Help-kolom linkt /pages/contact en /pages/faq, niet de policies' — onderbouwing van de optimisatie 'Link de wettelijke kennisgeving en de …** — Feitelijk fout. De Help-kolom rendert uit het {% else %}-blok vier links: Contact, 'FAQ & sizing', /policies/shipping-policy én /policies/refund-policy. Ernstiger: de scope heeft nooit gemeten of linklists['footer-shop'] en …
- **'de checkout-tariefbeschrijving `Levering in 4–9 werkdagen` ... deze vindplaats staat niet in de vault'** — Onwaar. veyr-launch-audit-2026-08-24.md:75 noemt 'tariefnamen' expliciet als één van de vier leverbeloftes. De exacte string is nieuw, de bron­klasse is al geregistreerd.
- **Blocker 8: 'Het AANTAL klopt nog, de SAMENSTELLING niet' — nog steeds vier leverbeloftes.** — Niet vastgesteld, en tot stand gekomen via een categoriefout. De vier van de vault (veyr-launch-audit:75) zijn alle vier live klantteksten, waaronder homepage `7 DAYS MAX`. De scope heeft die homepage nooit gemeten en verving hem …
- **'Maak de gratis-verzenddrempel waar: €29,99 versus de beloofde €30 ... dit is twintig minuten werk met vier vindplaatsen.'** — De teller is de helft van de werkelijkheid en de inspanningsschatting hangt eraan. Ik meet minstens acht vindplaatsen van de €30-drempel: SHIPPING_POLICY, FAQ-pagina, footer trust strip ('Free shipping over €30'), trust_line, …
- **'Voeg de wettelijke conformiteitsgarantie van twee jaar toe aan de voorwaarden' — inspanning 'uren', wie 'extern-bewijs-nodig'.** — Twee keer fout. (1) Een dwingend wettelijk minimum vereist geen derdenbewijs; je stelt het vast, je onderbouwt het niet. (2) De tekst bestaat al, geschreven en gesourced, in exact het thema dat gepusht gaat worden: …
- **'De exacte legering en nikkelafgifte van VEYR's stukken zijn niet gemeten en vergen de leveranciersspecificatie' en daarop 'DE HUIDCLAIM IS ... …** — Onjuist zoals gesteld. De nikkelafgifte IS gemeten: geaccrediteerd BACL-rapport 2602R48448E van 30-03-2026, 0,14 · 0,14 · 0,13 µg/cm²/week tegen de REACH-limiet 0,5, EN 12472:2020 + EN 1811:2023 — obsidian …
- **Blocker 2 'GROTENDEELS BEVESTIGD ... geen support-e-mail op de storefront'.** — De scope bevestigt een vaultclaim die de vault zelf al had gecorrigeerd. veyr-launch-audit-2026-08-24.md:41 staat er letterlijk: 'er is wél een publiek bereikbaar e-mailadres via de footer-gelinkte FAQ'. Het werkelijke …
- **De placeholderboekhouding: alleen LEGAL_NOTICE wordt als resterend sjabloon gemeld.** — Onvolledig tegen de eigen inventaris van de vault. veyr-launch-audit-2026-08-24.md:39 registreert `[jouw e-mailadres]` óók in SHIPPING_POLICY (2×) en TERMS_OF_SERVICE (1×), plus `[bedrag invullen]`. Ik meet vandaag nul vierkante …
- **De policytitels als bewijs voor de taalincoherentie: 'CONTACT_INFORMATION met Engelse labels onder een Nederlandse titel `Contact`', 'PRIVACY_POLICY …** — ShopPolicy.title is per schema de *vertaalde* titel en de query gaf URLs met `?locale=nl` terug. Met en=primary en nl=published:false bewijst dit Adminveld niet wat een bezoeker ziet; daarvoor is een outside-in fetch nodig die …
- **'De opt-outlink werkt ook echt: https://veyrjewelry.com/nl/pages/data-sharing-opt-out correspondeert met de pagina ... isPublished = true.'** — Een storefrontfeit beweerd uit een Adminrecord. De URL hangt aan locale `nl`, die published=false is. Datzelfde geldt voor élke main-menu-URL: Home '/nl', Catalog '/nl/collections/all', Contact '/nl/pages/contact'. Of /nl/ …
- **'RETOURTERMIJN IS NU OVERAL 14 DAGEN — zes vindplaatsen, nul tegenspraak.'** — Onderschat en te gerust. Minstens acht vindplaatsen: voeg toe templates/index.json lb_returns ('14 days to change your mind — try it at home'), veyr_seo_faq q2 ('14 days after delivery. Email support@veyrjewelry.com') en …
- **'de onwettige voorwaarde in de originele verpakking' als derde-partijfeit met confidence high.** — Te hard geformuleerd voor een betwiste lezing. Art. 14(2) CRD geeft de verkoper een waardeverminderingsaftrek; het verbiedt niet elke uitspraak over productstaat. De verdedigbare claim is dat het gebruik als …
- **Optimisation: 'Verplaats de 44 KB nieuwe juweeliconen naar een asset of sprite' - impact hoog, because '44 KB reist als niet-cachebare, …** — The 44 KB is a raw-byte figure presented as a transport cost. Measured: the 7 gradient SVGs are 44,414 raw bytes but 5,104 bytes under gzip -9, and veyrjewelry.com serves the document with content-encoding: br (curl -I with …
- **Optimisation 1: 'zonder suffix rendert Shopify de default templates/page.json en verschijnen het inschrijfformulier en het dashboard niet; de nieuwe …** — 'Lege standaardpagina' is refuted by rendering it. Under the draft preview the default page template renders the page body, which already contains a complete working ambassador sign-up implementation (veyr-amb x50, required …
- **Optimisation: 'Schrijft ze centen, dan staan alle vier saldotegels ... er honderd keer te hoog' and 'Dit is met het thema alleen niet te beslissen.'** — Only three of the four tiles are money: t.uitbetaalbaar, t.in_wacht and t.uitbetaald pass through | times: 100 | round | money, while the fourth renders {{ t.orders }}, a plain count that a unit mismatch cannot affect. And the …
- **Optimisation: 'Haal de WATERPROOF-badge van de homepage-bestsellerkaart of onderbouw hem' - impact kritiek, blokkeert_launch true, justified only by …** — It quotes half of the register it cites. The same bs.liquid comment block states publication_authority: owner_authorized_2026_08_22, and veyr-trust-remediation.md records the standing exception in terms: 'Daarmee is ontbrekend …
- **Optimisation: 'Controleer en sluit de publiek gepubliceerde pagina /pages/veyr-beheer' - impact kritiek, blokkeert_launch true, 'een beheeroppervlak …** — Critical severity was assigned to an unmeasured claim, which the brief forbids. I fetched the page (HTTP 200, 162,403 B). The gate is not the access control: the operator types a key which is put in sessionStorage and sent to …
- **Drift: veyr-trust-remediation.md 'still points a reader at a file that cannot hold copy' (sections/veyr-trust-ticker.liquid)** — This is not a drift finding. The map's rows 3-4 were measured on 2026-08-13 against theme 201758441806, which the note names explicitly, and the note labels the whole map historical twice ('De kaart met negen 60-day-vindplaatsen …
- **Drift: 'veyr-store.md line 109 describing a PDP first viewport that stacked rating + verified-aantal' treated as a claim to confirm, severity high** — That bullet is a dated 14-08 audit of theme 202048012622 ('Kopie van Kopie van Kopie van Project 1'), a theme outside the Fable line entirely, and the note already brackets the text as '(citaat van de toen aangetroffen …
- **Citations: 'hot.md item 3 and item 41 (theme-divergentie)'; 'veyr-visuals.md line 213'; 'templates/page.ambassador.json is 127 B'** — hot.md has no item 41 - the numbered outcomes run 1 to 5 (lines 22-26) and theme-divergentie is a bullet in the Blockers list. veyr-visuals.md's Ball Court entry is a '##' heading at line 212, not a line-213 table row. And the …
- **Evidence chain for 'the other 192 structural files and all 301 assets/blocks/locales files present in both are byte-identical by md5' (cited as 'comm …** — The cited artefacts do not support the claim. /tmp/.../scratchpad/main-ab.txt and draft-ab.txt are exactly 250 lines each - one truncated first:250 page - and their diff produces a pure pagination artefact: 'MAIN-only: …
- **DRIFT (high) + OPTIMISATION (hoog, conversie): "Het hoofdmenu is nog het ongewijzigde Shopify-startermenu Home/Catalog/Contact en bevat NUL …** — Textbook case of the failure mode the brief warned about: an Admin API object treated as a storefront fact. The Menu resource is measured correctly (main-menu = Home/Catalog/Contact, zero COLLECTION items — I reproduced this …
- **FACT (high): "GEEN ENKEL menu-item verwijst naar een collectie. ... alle 5 gevulde collecties (Bracelets 10 zichtbaar, Chains 5, Rings 3, Best …** — First sentence confirmed against menus(first:20); second sentence refuted by the live fetch. Bracelets, Chains and Rings are linked from header, drawer and footer. Only best-sellers and best-sellers-1 carry no live link (a "Most …
- **FACT (high): "De FAQ-pagina ... staat in geen enkel menu — noch hoofdmenu noch footer. Zij is alleen via een directe link of een themalink …** — True of the Menu resource, false as a customer-visibility statement. The live footer Help block renders "FAQ & sizing" -> https://veyrjewelry.com/pages/faq on every page fetched. Same Admin-object-as-storefront-fact error.
- **FACT (high): "catalog was null op alle 6, want de legacy-kanaalpublications hebben geen Catalog."** — The causal clause is false. Read via publication(id:) or via product.resourcePublications.publication.catalog, every one of the 8 publications returns a real AppCatalog: Webshop AppCatalog/172915032398 ("Channel Catalog …
- **FACT (high) + OPTIMISATION (hoog, proces-git): "MEETVAL 2: resourcePublicationsV2 EN resourcePublicationsCount laten de app-catalog-publications weg" …** — The numbers reproduce exactly on Anchor Link Bracelet 15980361777486 (v1=8, v2=6, resourcePublicationsCount=6, availablePublicationsCount=6), but the stated mechanism is backwards. The schema for resourcePublicationsV2 reads: "By …
- **FACT (high): "Het enige DRAFT-product is Everyday Bracelet Duo (15980362596686). Het staat op NUL publications — ook niet op Copilot of Meta, ondanks …** — Confuses publication membership with publication status. publication(340523549006).includedProducts(query:"status:draft") returns Everyday Bracelet Duo, and so does publication(358538215758) (Copilot). It is a member of the …
- **FACTS and OPTIMISATIONS treating Copilot and Meta as one identical bloc ("Beide AI-kanalen tonen alle 28 ACTIVE producten", "autoPublish TRUE op …** — True at published level (Channel.productsCount = 28 for both; productsCount(query:"published_status:358538215758-published") = 28 and "369424630094-published" = 28, independently confirming it), but the two channels are not …
- **DRIFT (medium) + OPTIMISATION (hoog, catalogus): "Los de smart-collection-lek op: Bracelets toont 10 van 17 leden ... een gat tussen wat de collectie …** — No visitor ever sees 17. The live collection page renders "10 items" and "See 10 items" and lists exactly 10 products (Polished Serpentine, Rubycrab, Structured Serpentine, Cubed Serpentine, Fractured, Edge Cuff, Shadow Link, …
- **OPTIMISATION (kritiek, blokkeert_launch): "Controleer of Ambassador dashboard publiek mag staan en of er persoonsgegevens in zitten ... Als er …** — Asking the question is legitimate; assigning it kritiek/blokkeert_launch on the basis of a bodySummary containing inline CSS is not. I answered it: unauthenticated GET /pages/ambassador-dashboard (HTTP 200) renders only "This …
- **FACT (afgeleide-analyse, confidence high): "Alles wat in die pagina staat — inclusief eventuele codes of ambassadeurgegevens — is voor iedere …** — The general principle about client-side gates is sound, but the concrete alarm is refuted by measurement and was labelled confidence "high" without a fetch. Unauthenticated GET /pages/veyr-beheer (HTTP 200) renders only a …
- **FACT (low confidence, correctly hedged but left open): "alle menu-item-URL's kwamen terug met een /nl-prefix ... als het wél de uitgeleverde URL is, …** — Settled and closed: every link in the live HTML is unprefixed (https://veyrjewelry.com/collections/bracelets, /pages/contact, /search, /pages/faq). The /nl in the Admin response is an admin-locale artefact. shopLocales reproduces …
- **DRIFT (medium): "'Elk 4' en 'verschil Polished vs Structured' zijn beide achterhaald" (veyr-seo.md:86).** — Half right, stated as wholly right. "Elk 4" is refuted (best-sellers 4, best-sellers-1 5). But "verschil: Polished Chain vs Structured Chain" is still literally accurate: Polished Serpentine Chain 1.2 is unique to best-sellers …


> De volledige lijst van 150 weerlegde bevindingen staat in het workflowtranscript `wf_9a3b3e26-b48`; hierboven de 45 met de meeste kans op herontdekking.

## Wat geen agent mag doen

### Eigenaarsverklaringen — nooit om onderbouwing vragen, nooit als onbevestigd labelen

De prijsband · de retourtermijn · gratis retourverzending · de maximale levertijd · de verzenddrempel · het publicatiebesluit per product · de merkrichting · de storefronttaal.

> Twee scopes overtraden dit al: één rapporteerde de gratis retour als vertrouwensinbreuk terwijl `REFUND_POLICY` van 02-09 hem als eigenaarsbeleid vastlegt, en één rapporteerde de Engelse storefront als eigenaarloos conflict terwijl [[veyr-brand]] hem gedateerd bezit.

> De enige nuance die wél geldt: een eigenaar kan zijn beleid beslissen, maar geen producteigenschap van een leverancier, geen wetgeving en geen platformstaat waar verklaren — dus *'waterproof mag blijven'* is geen eigenaarsbesluit dat de claim waar maakt.

### Handelingen die Serhats gezag vereisen

- Elke publicatie of depublicatie van een theme of pagina
- Elke schrijfactie op MAIN — dat is een wijziging aan een live externe winkel
- Het bestaan, het commissiepercentage, het uitbetalingsmoment en de minimumleeftijd van het ambassadeursprogramma
- Of zijn woonadres en privé-gsm publiek blijven
- De KBO- en btw-registratie
- Het accepteren of afwijzen van de AI Business DNA-suggesties
- Of Copilot, Meta, TikTok en Snapchat Ads gesanctioneerde kanalen zijn
- Het verwijderen van een van de twee Best sellers-collecties
- Het depubliceren of publiceren van de Quality-pagina
- De deadline in [[goals-2026]]
- Welke van de drie vaultversies per notitie wint, en of PR #7 gemerged wordt
- Elk verwijderen van een theme, collectie, product of remote branch — dat is onomkeerbaar

> [!danger] Twee bijzondere gevallen
> De beheersleutel van het ambassadeursprogramma is een **credential** en hoort niet in een notitie, prompt, log of export.
> `templateSuffix` zetten op `/pages/ambassadors` is geen technische handeling maar een **verwijdering van de nu werkende implementatie**.

## Openstaande metingen

Wat deze audit niet kon sluiten, met de reden. Elk item is een taak voor één agent of één handeling van Serhat.

- [ ] Prijsgeschiedenis is niet meetbaar via de Admin API met read-only queries. Ik kan dus niet aantonen of een compareAtPrice ooit een werkelijk gehanteerde prijs was — alleen dat hij nu hoger staat dan de prijs. De …
- [ ] Ik heb geen enkele mutation aangeroepen en geen bestand geschreven of gewijzigd. Alle genoemde correcties zijn voorstellen, geen uitgevoerde wijzigingen.
- [ ] publication.catalog.title kwam in mijn queries niet aan de orde omdat publication.name wél waarden gaf (Webshop, Point of Sale, Shop, Inbox, TikTok, Snapchat Ads); de orchestrator meldde dat catalog.title null teruggaf. …
- [ ] Ik heb niet gemeten wat een schone bezoeker werkelijk ziet. onlineStoreUrl is niet-null op 19 producten, maar dat bewijst publicatiestatus, geen gerenderde pagina. Theme-, template- en sectiegedrag valt buiten mijn …
- [ ] Herkomst en rechten van afbeeldingen zijn niet vast te stellen via de Admin API. Ik kan alt-tekst, status en aantal meten, niet of een beeld een supplier-foto is. Dat raakt direct de VACIER-vraag op Layered Chain Set.
- [ ] Metafields, translations, product-category-taxonomie buiten category{id name} en collectie-sortering op productniveau heb ik niet gemeten; die vielen buiten de opgedragen veldenlijst.
- [ ] De alt-telling van pagina 2 en 3 (Polished Serpentine Bracelet 7/7 en Rubycrab 2/4) rust op de eerste sweep; mijn tweede, onafhankelijke media-query bevestigde alleen pagina 1 node-exact omdat het MCP-tool de …
- [ ] Ik heb niet gemeten of de 9 onzichtbare producten in de nieuwste Fable-draft (theme 204946178382) voorkomen. Dat vraagt theme-assets lezen, wat buiten scope catalog valt — maar het is de pre-pushcheck die ik hierboven …
- [ ] De btw-vraag kan ik niet afronden: taxable=false op 20 varianten is gemeten, maar of dat fout is hangt af van de KBO-/btw-registratiestatus, die in de vault een open vraag is en niet in de Admin API staat.
- [ ] `privacySettings` is GEWEIGERD door tokenscope: "Access denied for privacySettings field. Required access: read_privacy_settings access scope." Ik kon de cookiebanner (enabled/autoManaged), de …
- [ ] `MarketPriceInclusions` heeft niet de veldnamen inclusiveDuties/inclusiveTaxes die ik probeerde; de validator wees ze af en ik heb de juiste namen niet opgezocht. Ik kon dus NIET vaststellen of de Amerikaanse markt …
- [ ] Themabestanden zijn SELECTIEF gelezen, niet volledig. Per thema haalde ik templates/product.json, locales/en.default.json, locales/nl.json en config/settings_data.json op, plus voor het draftthema ook …
- [ ] De twee themaresultaten waren te groot voor de context (82.498 en 82.524 tekens) en zijn door de tool naar bestanden weggeschreven. Ik heb ze NIET integraal gelezen; ik heb ze gericht doorzocht met grep en jq op …
- [ ] Ik heb de 8 andere ongepubliceerde thema's niet onderzocht. Als een daarvan ooit MAIN wordt, is deze audit er niet op van toepassing.
- [ ] Ik heb GEEN gerenderde storefront opgehaald — geen enkele HTTP-fetch, alleen de read-only Admin API en lokale bestanden. Alles hierboven is document- en configuratiestaat. Wat een schone bezoeker werkelijk ziet …
- [ ] De bodies van de pagina's `VEYR beheer`, `Ambassador dashboard` en `Your Privacy Choices` heb ik niet opgehaald; van die laatste stelde ik alleen vast dat ze bestaat en isPublished true is, waarmee de opt-outlink in de …
- [ ] Of de wettelijke minimumbeweringen in dit rapport (CRD art. 6/10/13/14/18, GDPR art. 13, Richtlijn 2019/771, REACH bijlage XVII post 27, WER VI.47) precies zo in Belgisch recht doorwerken, heb ik NIET extern nagekeken. …
- [ ] Retourtermijn (14 dagen), maximale levertijd (7 dagen), gratis retour en de gratis-verzenddrempel zijn EIGENAARSVERKLARINGEN van Serhat. Ik heb ze niet ter onderbouwing bevraagd en doe dat ook niet; ik heb alleen …
- [ ] Ik heb geen enkele pagina gerenderd of gescreenshot: er is geen preview-URL of storefront-HTML opgehaald. Alles hier is themabron plus Admin-API-metadata. Niets in dit rapport is live-geverifieerd voor wat een schone …
- [ ] Van de 192 structurele en 301 assets/blocks/locales-bestanden die in beide themes identiek zijn, leun ik op md5-gelijkheid, niet op inhoudelijke review. Specifiek niet gelezen: templates/collection.json, cart.json, …
- [ ] sections/veyr-reviews.liquid (22.603 B) en sections/veyr-reviews-v2.liquid (32.256 B) bestaan in beide themes maar worden door templates/index.json niet aangeroepen. Ik heb ze niet gelezen, dus of er gefabriceerde …
- [ ] Van de drie ambassadeursgerelateerde pagina's las ik alleen bodySummary (150 tekens), niet de volledige body. Wat de inline implementaties precies beweren en wat de .gate op /pages/veyr-beheer beschermt, kan ik daarom …
- [ ] Ik heb het Supabase-project, de edge function veyr-ambassadors en het metafield veyr.ambassador niet geopend. Authenticatie-eisen, rate limiting, opslagformaat, bedrageenheid en de werkelijke programmaconfiguratie zijn …
- [ ] Binaire assets kon ik alleen op grootte en md5 vergelijken, niet visueel. De zeven nieuwe juweeliconen zitten inline in het snippet en zijn dus wel als broncode gemeten, maar niet als gerenderd beeld op echte …
- [ ] Ik heb niet gecontroleerd of de draft zonder Liquid-fouten rendert. Dat vraagt een preview-fetch, wat buiten read-only valt zoals opgedragen.
- [ ] publications gaf catalog.title null voor alle zes publicaties (meting van de orchestrator); ik heb dat niet verder uitgezocht, het valt buiten theme-diff.
- [ ] Geen HTTP GET van de storefront uitgevoerd — de opdracht beperkt mij tot read-only GraphQL en lokale bestanden. Daarom is niets in deze rapportage live-geverifieerd op wat een schone bezoeker werkelijk ziet: geen …
- [ ] De volledige page-body van veyr-beheer en ambassador-dashboard bewust niet opgehaald (AGENTS.md: nooit wachtwoorden, tokens of onnodige identiteitsgegevens in output kopiëren). Daardoor is niet gemeten of er credentials …
- [ ] publications(first:25) laat app-catalog-publications weg (6 in plaats van 8). Ik heb via channels acht kanalen gevonden en de twee ontbrekende publications direct per ID opgevraagd, maar ik kan niet uitsluiten dat er …
- [ ] Themaniveau valt buiten deze scope en is niet gelezen: welke sectie welke collectie uitleest, of de navigatie in het Fable-thema hardgecodeerde links bevat naast de menus-API, en of de draft 204946178382 andere menu- of …
- [ ] Channel.productsCount en de products-connectie filteren standaard op status:active. De cijfers 19 en 28 zijn dus actieve producten; ik heb geen kanaalcijfer voor drafts, behalve de directe meting dat Everyday Bracelet …
- [ ] Externe zichtbaarheid op Copilot, Meta, TikTok en Snapchat is een derdenfeit. Shopify zegt alleen wat het doorgeeft, niet wat het platform publiceert; dat is alleen op die platforms zelf te meten.
- [ ] Geen ordertoewijzing per kanaal gemeten (welke van de 8 kanalen de enige order voortbracht). Dat valt onder de orderscope, niet onder kanaalpublicatie, en ik heb die bewust niet aangeraakt.
- [ ] appInstallations is geweigerd, exact: {"message":"access denied","path":["appInstallations"]}. Ook de minimale vorm appInstallations(first:5){edges{node{id}}} gaf hetzelfde. Gevolg: de app-inventaris, elk app-abonnement …
- [ ] shop.accountOwner en staffMembers zijn geweigerd, exact: "Access denied for staffMembers field." en "Access denied for accountOwner field. Required access: `read_users` access scope. Also: The app must be a finance …
- [ ] shopifyPaymentsAccount is geweigerd, exact: "Access denied for shopifyPaymentsAccount field. Required access: the `read_shopify_payments` or the `read_shopify_payments_accounts` access scope." Gevolg: …
- [ ] shop.features.usingShopifyBalance is geweigerd, exact: "Access denied for usingShopifyBalance field." De hele eerste shop-query faalde hierop en is zonder dat veld opnieuw uitgevoerd.
- [ ] shop.storefrontAccessTokens is geweigerd, exact: "Access denied for storefrontAccessTokens field." Gevolg: bestaande storefront-tokens van private apps zijn niet in te zien, dus een eventuele oude headless-toegang …
- [ ] giftCardsCount is geweigerd, exact: "Access denied for giftCardsCount field. Required access: `read_gift_cards` access scope." features.giftCards staat wel op true, dus de mogelijkheid bestaat; of er cadeaubonnen in …
- [ ] financeAppAccessPolicy is geweigerd, exact: "Access denied for financeAppAccessPolicy field. Required access: `read_financial_kyc_information` access scope or `read_users` access scope."


> 108 toegangsgrenzen gemeten; hierboven de 40 meest blokkerende.
