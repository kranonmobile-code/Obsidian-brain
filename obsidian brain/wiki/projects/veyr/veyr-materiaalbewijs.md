---
tags:
  - veyr
  - trust
  - materiaal
  - bewijs
project_id: serhat-second-brain
knowledge_id: veyr-material-evidence
type: bewijsregister
status: current
confidence: document-backed
updated: 2026-08-22
verified_at: 2026-08-18
owner: Serhat
review_after: 2026-11-18
---

# 🔬 VEYR — materiaalbewijs

> [!abstract] Waarom deze pagina bestaat
> Dit is de **enige** notitie die bezit wat het beschikbare derdenbewijs werkelijk over materiaal ondersteunt. Elke andere pagina linkt hierheen voor `evidence_status`. Serhats afzonderlijke beslissing over welke exacte risicocopy hij toch toestaat staat in [[veyr-brand]] en [[decisions]]; die `publication_authority` verandert de meetresultaten op deze pagina niet. Tot 18-08 was er geen enkel derdenbewijs en gold "silver-tone only" als noodrem. Er is nu een geaccrediteerd labrapport — maar het bewijst iets anders dan wat de storefront beweerde.

## Het bewijsstuk

| | |
|---|---|
| **Rapport** | BACL (Bay Area Compliance Laboratories Corp.), nr. **2602R48448E**, 30 maart 2026 |
| **Aanvrager** | Shenzhen Star Artcrafts Co., Ltd. — Guangming, Shenzhen, China |
| **Monster** | "Stainless Steel Tennis Chains With Clear CZ", kleur zilver, toepassing: volwassenen |
| **Testperiode** | 16–25 maart 2026 |
| **Bron in de vault** | `sources/veyr-bacl-testreport-2602R48448E/` (9 pagina's, immutabel) |
| **Gevonden** | 18-08 in `tmp/` van de projectroot — ongeregistreerd, nooit verwerkt |

Getest zijn 13 metalen onderdelen afzonderlijk plus de steen: hele ketting, strass-basis en -connector, en alle onderdelen van beide vouwsluitingen.

## Wat het bewijst

| Test | Norm | Resultaat | Limiet | Oordeel |
|---|---|---|---|---|
| **Nikkelafgifte** | EN 12472:2020 + **EN 1811:2023** | **0,14 · 0,14 · 0,13** µg/cm²/week (drie parallelmonsters) | **0,5** (REACH Bijlage XVII, punt 27) | ✅ **3,6× onder de wettelijke limiet** |
| Loodgehalte | REACH Annex XVII, Entry 63 | N.D. · N.D. · 16 · N.D. · 37 mg/kg | 500 mg/kg | ✅ Pass |
| Cadmium (metaal) | REACH Annex XVII, Entry 23 | N.D. in alle vijf groepen | 100 mg/kg | ✅ Pass |
| Cadmium (steen) | idem, niet-metaal | N.D. | 100 mg/kg | ✅ Pass |

## Wat we hiermee wél mogen zeggen

> [!success] Deze formuleringen zijn gedekt door het rapport
> - *"Nikkelafgifte gemeten op 0,14 µg/cm²/week — ruim onder de REACH-limiet van 0,5 µg/cm²/week. Geaccrediteerd labrapport, EN 1811:2023."*
> - *"Voldoet aan REACH Annex XVII voor nikkel, lood en cadmium."*
> - *"Cadmium niet aantoonbaar."*
> - *"Getest door een onafhankelijk laboratorium, rapport 2602R48448E."*

> [!danger] Correctie 18-08 — noem 0,88 nooit "de norm"
> Deze pagina stelde eerst dat 0,14 "ongeveer zes keer onder de norm van 0,88" lag. **Dat was fout en het was mijn fout.**
>
> - **0,5 µg/cm²/week** is de wettelijke limiet (REACH Bijlage XVII, punt 27, langdurig huidcontact; 0,2 voor piercings).
> - **0,88** is géén norm maar de **beslisdrempel van EN 1811 inclusief meetonzekerheid**: een uitslag tot en met 0,88 mág als PASS worden gerapporteerd tegen die limiet van 0,5.
>
> Wie 0,88 "de EU-limiet" noemt, rekt de wettelijke norm met 76% op in eigen voordeel. De juiste verhouding is **0,14 tegen 0,5 = 3,6× lager**. Gebruik bij voorkeur helemaal geen vermenigvuldiger: noem het gemeten getal en de limiet, en laat de lezer rekenen. Anders wordt de enige claim die we wél mogen voeren zélf een misleidende handelspraktijk.

**Nikkelafgifte is precies de claim die telt.** Nikkel is de dominante oorzaak van contactallergie bij sieraden; daar gaat de Europese wetgeving over. Een gemeten waarde met normnaam en getal is inhoudelijk sterker én eerlijker dan het woord "hypoallergeen", dat geen gedefinieerde betekenis heeft. Dit is bewijs in plaats van belofte — precies waar de koper uit [[veyr-doelgroep]] op afgaat.

## Wat het uitdrukkelijk NIET bewijst

> [!danger] Deze claims blijven ongedekt door dit bewijs
> | Claim | Waarom niet gedekt |
> |---|---|
> | **316L** | Het lab heeft **geen legeringsanalyse** gedaan. "Stainless Steel" is de omschrijving die de *aanvrager* meestuurde; het lab testte "silvery metal". Er is geen enkele meting die 316L onderscheidt van 304 of een ander staal |
> | **Waterproof** | Niet getest. Er staat geen enkele water-, zout- of corrosietest in het rapport |
> | **Tarnish resistant** | Niet getest |
> | **"Loodvrij"** | **Overclaim.** Lood is wél aangetoond: 16 mg/kg in één groep, 37 mg/kg in een andere. Ruim onder de limiet van 500, maar niet nul. Zeg "onder de REACH-limiet", nooit "loodvrij" |
> | **"Hypoallergeen"** | Ongedefinieerde term zonder norm. Gebruik het gemeten nikkelcijfer |

### Twee bevindingen die aandacht vragen

**1 · De stenen zijn glas, geen zirkonia.** De productnaam zegt *"Clear CZ"*, maar het lab identificeert onderdeel (14) als **"Transparent glass (rhinestone)"**. CZ (kubisch zirkoniumdioxide) en glasstrass zijn verschillende materialen met een verschillende prijs. Elke VEYR-tekst die "CZ" of "zirkonia" zegt bij dit product is daarmee een materiaalmisomschrijving. → [[open-questions]]

**2 · Gemengd getest, met een risico-overdracht.** Het rapport vermeldt tweemaal dat onderdelen op verzoek van de aanvrager **samengevoegd** zijn getest, en dat bij een niet-homogeen monster de werkelijke waarden kunnen afwijken — *"the applicant shall undertake all differences and risk"*. De uitslagen liggen ver genoeg onder de limiet (0,14 tegen 0,5) om die marge te dragen, maar het is geen meting per onderdeel.

## Dekking — waar geldt dit voor

> [!warning] Nog niet gekoppeld aan een SKU
> Het rapport gaat over tennisketting-producten van Shenzhen Star Artcrafts. De referentiefoto's tonen tennisarmbanden en -kettingen die sterk lijken op de **AURELIS Tennis Bracelet** uit [[current-state]] — het product dat daar juist is aangemerkt als actief zonder herleidbare leveranciers-SKU.
>
> Dat maakt dit rapport de eerste concrete kans om die koppeling te leggen. Nodig: bevestiging dat AURELIS bij deze leverancier en dit artikel hoort. **Zolang die koppeling ontbreekt, geldt het bewijs voor géén enkele SKU op de site.** Dit rapport dekt bovendien alleen tennisketting-producten — de rest van de catalogus is er niet door gedekt.

## Wat dit verandert

1. **De materiaalblocker is deels doorbroken.** [[hot]] en [[veyr-trust-remediation]] noemden "wacht op samples of leveranciersdocumentatie". De documentatie is er — voor één productfamilie, voor drie stoffen.
2. **De claimstrategie kan om.** Niet vijf onbewezen USP's, maar één gemeten getal met een normnaam erbij. Dat is sterker bij de doelgroep én het overleeft toetsing.
3. **Dit rapport verifieert 316L, waterproof of tarnish-copy niet.** Serhat heeft het gebruik van een exacte claimlijst op 22-08 als zakelijke risicoacceptatie toegestaan; dat maakt deze termen `owner_authorized`, niet report-backed of `verified`.
4. **Vraag de leverancier het ontbrekende op:** legeringscertificaat (316L of niet), en of er een corrosie-/zoutneveltest bestaat. Dat kan de bewijsstatus later veranderen, maar is onder de staande eigenaarbeslissing geen voorwaarde om de exact geautoriseerde risicocopy in een draft te plaatsen.

## Materiaalklasse versus productbewijs

Wat 316L, PVD, sterling zilver en verguld messing *als klasse* zijn — samenstelling, passieve chroomoxidehuid, nikkelafgifte in de literatuur, wat slijt en wat het elders kost — staat sinds 05-09 gegradeerd en met externe bronnen in [[materiaalkennis-316l]]. Die kennis bewijst niet wat VEYR's leverancier levert en is geen productbewijs; deze pagina blijft de enige eigenaar van de productbewijsstatus.

## Gerelateerd

- [[veyr-brand]] — bezit de actuele eigenaarregel voor copy; deze pagina blijft eigenaar van de afzonderlijke bewijsstatus.
- [[materiaalkennis-316l]] — materiaalklasse-kennis met bronnen; geen productbewijs.
