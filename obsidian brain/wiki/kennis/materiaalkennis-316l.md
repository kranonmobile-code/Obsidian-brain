---
tags:
  - kennis
  - materiaal
  - 316L
  - PVD
  - juwelen
aliases:
  - Materiaalkennis 316L
  - 316L vs zilver
  - PVD-coating
  - Wat is 316L
project_id: serhat-second-brain
knowledge_id: knowledge-material-316l
type: kennisbank
status: current
confidence: graded
updated: 2026-09-05
verified_at: 2026-09-04
fact_carrier: false
lookup: true
owner: Serhat
review_after: 2026-12-05
source_refs:
  - sources/veyr-316l-materiaalgids-2026-09-04.md
retrieval_terms:
  - 1.4404
  - roestvrij staal
  - nikkelafgifte
  - REACH
  - EN 1811
  - sterling
  - verguld
  - rhodineren
  - chirurgisch staal
  - 316LVM
authority_for:
  - material-class-knowledge
not_authority_for:
  - material-evidence
  - publication-copy-policy
  - product-claims
  - live-store-state
---

# 🔩 Materiaalkennis — 316L, PVD en de alternatieven

> [!abstract] Wat deze pagina is — en wat niet
> Dit is **materiaalklasse-kennis**: wat de legeringen en coatings *zijn*, per bewering gegradeerd met bron en raadpleegdatum **2026-09-04**. Ze zegt **niets** over wat VEYR's leverancier werkelijk levert — die bewijsstand heeft één eigenaar: [[veyr-materiaalbewijs]]. Wat op de storefront gezegd mag worden (de negen exacte strings) bezit [[veyr-brand]] samen met de gedateerde rij in [[decisions]]. Deze pagina autoriseert dus **nooit** een storefrontclaim; ze levert de kennis om claims te toetsen. Aanleiding: de gedeelde AI-gids [[veyr-316l-materiaalgids-2026-09-04]], die zonder bronnen kwam.

**Graden.** VERIFIED = primaire bron gelezen (norm- of wettekst, producentdatasheet, peer-reviewed of EU-rapport) · PLAUSIBLE = alleen secundaire bron of zoeksnippet van een geblokkeerde primaire bron · UNVERIFIED = niets gevonden · CONTRADICTED = bron zegt het tegendeel. Alle URL's geraadpleegd 2026-09-04; ECHA, Nickel Institute, ASTM en enkele retailers blokkeerden (403/captcha) — daar staat "snippet".

## 1 · De bron en haar fouten

| Bewering in de gids | Oordeel | Wat er werkelijk staat |
|---|---|---|
| Samenstelling Cr 16–18 %, Ni 10–14 %, Mo 2–3 %, C ≤ 0,03 % | VERIFIED | Correct, ASTM-bereik (§2) |
| Passieve chroomoxidehuid; molybdeen tegen chloride | VERIFIED | Correct mechanisme (§2) |
| Zilver wordt zwart door Ag₂S | VERIFIED | Correct (§5) |
| "Chirurgisch staal / medische graad" | **CONTRADICTED** als productclaim | "Surgical steel" heeft geen formele definitie; implantaatstaal is een aparte, strakkere spec (316LVM / UNS S31673, Ni 13–15 %, S ≤ 0,01 %, hersmolten; ASTM F138/F139, ISO 5832-1). De gids erkent dat zelf in haar §4 en noemt 316L daarna tóch "chirurgisch". Wikipedia https://en.wikipedia.org/wiki/Surgical_stainless_steel · Carpenter BioDur 316LS https://www.carpentertechnology.com/alloy-finder/biodur-316ls · LGC/EC-rapport 2003 https://ec.europa.eu/docsroom/documents/13044/attachments/1/translations/en/renditions/native |
| "Hypoallergeen" | Term zonder norm | Verboden woord in de vault (§3) |
| "Nikkel zit moleculair zo vast dat het niet vrijkomt" | Mechanisme fout | Nikkel komt wél vrij, in zeer kleine hoeveelheden; de passieve film beperkt de *snelheid* (§3) |
| "100 % waterproof, ook zee en zwembad" | **CONTRADICTED** als absolutum | Langdurige chloride-onderdompeling kan 316L doen putten (§4) |
| PVD "3 tot 10+ jaar" | UNVERIFIED | Geen norm, studie of merk noemt een getal (§6) |
| "VEYR: Very Efficient, Yet Reliable" | Verzinsel van de auteur | De naam is eigendom van [[veyr-brand]] |
| 904L "extreem hard, 220–250 HV" | UNVERIFIED, waarschijnlijk fout | 904L wordt gekozen om corrosieweerstand, niet om hardheid |
| "Onverwoestbaar, krasvast, verkleurt nooit, onderhoudsvrij, nul retouren" | UNVERIFIED | Geen bron; staal krast en coatings slijten (§7) |

## 2 · Wat 316L is

Austenitisch chroom-nikkel-molybdeenstaal, **EN 1.4404 / UNS S31603**; de "L" staat voor *low carbon* (≤ 0,030 %).

| Element | ASTM A240 | EN 10088 (1.4404) | Graad · bron (2026-09-04) |
|---|---|---|---|
| Chroom | 16,0–18,0 % | 16,5–18,5 % | VERIFIED — Sandmeyer datasheet https://www.sandmeyersteel.com/wp-content/uploads/316-316l-317l-spec-sheet.pdf · Metalcor http://www.metalcor.de/en/datenblatt/12/ · thyssenkrupp https://www.thyssenkrupp-materials.co.uk/stainless-steel-316l-14404.html |
| Nikkel | 10,0–14,0 % | 10,0–13,0 % | idem |
| Molybdeen | 2,00–3,00 % | 2,00–2,50 % | idem |
| Koolstof | ≤ 0,030 % | ≤ 0,030 % | idem; lage C garandeert weerstand tegen interkristallijne corrosie, ook gelast (thyssenkrupp) |
| Zwavel | ≤ 0,03 % | — | idem; zwavelgehalte bepaalt de nikkelafgifte (§3) |

**Waarom het niet roest.** Roestvast staal bevat minstens 10,5 % chroom, dat aan lucht een onzichtbare chroomoxidefilm vormt — VERIFIED, Euro Inox *The Safe Choice* https://worldstainless.org/wp-content/uploads/2025/02/TheSafeChoice_EN.pdf. Die film **herstelt zich** na een kras, maar alleen in oxiderende omstandigheden (zuurstof nodig) — VERIFIED in principe; "binnen fracties van een seconde" is UNVERIFIED — Nova Trading https://nova-trading.com/en/article/why-doesnt-stainless-steel-rust. **Molybdeen** verbetert de weerstand tegen chloride-put- en spleetcorrosie (PREN = Cr + 3,3 Mo + 16 N) en maakt 316L beter dan 304 in chloridehoudende omgevingen — VERIFIED, Sandmeyer (URL hierboven). Een film die zich herstelt is niet hetzelfde als "kan niet putten" — zie §4.

| Materiaal | Toestand | Hardheid | Graad · bron |
|---|---|---|---|
| 316L | gegloeid | **≈ 150–220 HV** (typisch 160–190; één meting 174 HV) | VERIFIED — Sandmeyer HRB 81 typisch / 95 max; Metalcor ≤ HB 215; Xometry 150–220 HV https://www.xometry.com/resources/materials/316-stainless-steel/ ; *Materials* 2024 https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11466304/ |
| 316L | koudvervormd (kettingdraad) | harder, maar per ketting onbekend | — |
| Sterling 925 | gegoten / gegloeid | **≈ 60–80 HV** | VERIFIED — Fischer-Bühner, Santa Fe Symposium 2003 (60–70 HV as-cast) https://santa-fe-symposium.squarespace.com/s/2003-An-Update-on-Hardening-of-Sterling-Silver-Alloys.pdf · Argentium Guild (75 HV) http://argentiumguild.blogspot.com/2011/05/hardness-why-it-matters.html |
| Sterling 925 | verhard | ≈ 110–150 HV | PLAUSIBLE — idem (tot ca. 140 HV via warmtebehandeling) |

Verdedigbare zin: gegloeid 316L is ruwweg twee tot drie keer harder dan gegloeid sterling. Niet verdedigbaar: "krasvast" — de "200–240 HV" uit de gids is de bovenkant van de band, niet het typische cijfer, en de hardheid van een concrete ketting hangt af van de koudvervorming.

## 3 · Nikkelafgifte en REACH

- **Wet.** REACH Bijlage XVII, punt 27 (Verordening 552/2009): kettingen, armbanden, ringen, horlogekasten en andere artikelen in langdurig huidcontact mogen maximaal **0,5 µg/cm²/week** nikkel afgeven; piercingstaafjes 0,2; een niet-nikkelcoating moet die limiet minstens **twee jaar normaal gebruik** garanderen; testmethode zijn de CEN-normen (EN 1811, met EN 12472 slijtagesimulatie voor gecoate artikelen) — VERIFIED https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32009R0552
- **Literatuur voor de klasse.** Zwavelarm 316L (S < 0,007 %) geeft in kunstzweet (pH 4,5) **< 0,03 µg/cm²/week** af; vernikkeld metaal ≈ 100 — VERIFIED, Haudrechy e.a., *Contact Dermatitis* 1994, DOI 10.1111/j.1600-0536.1994.tb01997.x · LGC/EC-rapport 2003 (URL §1): "no evidence of the potential to elicit nickel contact dermatitis" voor zwavelarm 304, 316L en 430. Euro Inox (URL §2): < 0,05 en 0 % reacties in de klinische test; het herzwavelde 303 zit rond 0,5 met 14 % reacties. Nickel Institute: nikkelhoudend rvs geeft te weinig af voor allergie — PLAUSIBLE (snippet) https://nickelinstitute.org/science/human-health-fact-sheets/fact-sheet-3-nickel-and-metallic-alloys/
- **De afwerking verandert het resultaat.** Galvanische stappen kunnen nikkelafgifte uit 316L oproepen; PVD aangebracht *zonder* de passieve laag te verwijderen gaf géén nikkelafgifte — VERIFIED, Emanuele e.a., *Heliyon* 2024 https://www.cell.com/heliyon/fulltext/S2405-8440(24)13156-8 . Daarom telt alleen een test per artikel, niet de legeringsnaam. Dat een geassembleerd of gecoat artikel hoger uitkomt dan kaal legeringsmateriaal is dus verwacht.
- **VEYR.** Het gemeten cijfer, de uitleg waarom 0,88 géén norm is, de vier gedekte zinnen en de open SKU-koppeling staan uitsluitend in [[veyr-materiaalbewijs]]. Deze pagina herhaalt ze niet.
- **Verboden woorden blijven verboden:** *hypoallergeen* (geen norm), *nikkelvrij* (de legering bevat 10–14 % nikkel), *loodvrij* (weerlegd door het rapport in [[veyr-materiaalbewijs]]). Eerlijk alternatief: gemeten getal + limiet + normnaam, zonder vermenigvuldiger.

## 4 · Water, zweet, zwembad, zee

| Omgeving | Wat de bronnen zeggen | Graad · bron |
|---|---|---|
| Zweet, regen, douche | 316L presteert goed in zoet water, zelfs met veel chloride; uitstekend in maritieme *atmosfeer* (geen onderdompeling) | VERIFIED — Sandmeyer (URL §2) |
| Zwembad | 316 verkozen boven 304 om vlekken, put- en spleetcorrosie; vrij chloor verhoogt het risico; richtwaarde 316 tot ± 1 000 ppm chloride (pH 6–8,5); spanningscorrosie in zwembadatmosfeer is een bekend probleem voor 304/316 | PLAUSIBLE (snippet) — Nickel Institute https://nickelinstitute.org/media/1805/stainlesssteelinswimmingpoolbuidlings_12010_.pdf · https://nickelinstitute.org/media/1705/ign-4-25-02.pdf · Penflex (tot ± 2 000 ppm; vrij chloor tot 4 ppm) https://www.penflex.com/news/chloride-chlorine-levels-and-stainless-steel-alloy-selection/ |
| Zee | Zeewaterchloriden tasten de passieve film van 316L aan; putcorrosie aangetoond | VERIFIED — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8004253/ · https://www.sciencedirect.com/science/article/pii/S0010938X2500366X . Zeewater ≈ 19 g/L chloride (algemene referentiewaarde, niet herverifieerd) ligt ver boven de richtwaarden |

**Eerlijke grens.** Zweten, regen, douchen en kort contact met zwembad of zee: goed. Lang en herhaald onderdompelen in gechloreerd of zout water — vooral aan spleten: schakels, sluitingsveren, steenzettingen — geeft voor élk 300-serie rvs een reëel put- en spleetcorrosierisico. "100 % waterproof" is geen eigenschap die een norm voor een ketting definieert. De string `WATERPROOF` is eigenaarscopy, geen bewijs ([[veyr-brand]]), en wordt niet opgerekt naar "100 %", "zwembadbestendig" of "zeewaterbestendig". Verzorgingsregel die de string vernauwt in plaats van verbreedt: **afspoelen en drogen na het zwemmen.**

## 5 · Zilver 925, verzilverd/verguld messing, massief goud

- **Zilver 925** (92,5 % Ag + 7,5 % Cu). Zilver reageert met zwavelverbindingen (H₂S) tot zwart zilversulfide: 2 Ag + H₂S → Ag₂S + H₂; vocht versnelt het, droge lucht niet; poetsen verwijdert de laag én telkens wat zilver — VERIFIED, Compound Interest https://www.compoundchem.com/2013/12/16/removing-tarnish-silver/ · Progold, SFS 2007 https://www.progold.com/PG_Resources/PG_Documents/Innovation/SFS2007_GB.pdf . Zacht (§2), dus krast en vervormt makkelijker; "buigt snel" is consistent maar niet als bron gevonden. Argentium 935/960: niet onderzocht — geen graad.
- **Galvanisch verguld/verzilverd.** Enige gecodificeerde drempels zijn Amerikaans: 16 CFR § 23.3 — "gold electroplate" ≥ **0,175 µm** fijngoud (≥ 10 kt), "heavy gold electroplate" ≥ **2,5 µm**, gold-filled ≥ 1/20 van het gewicht; § 23.4 vermeil = sterling + ≥ 2,5 µm — VERIFIED https://www.law.cornell.edu/cfr/text/16/23.3 · https://www.law.cornell.edu/cfr/text/16/23.4 . Geen EU-wettelijke laagdiktedrempel gevonden. "Flash" < 0,175 µm is voor incidenteel dragen; 1 µm ≈ 1–2 jaar (oorbellen), 2 µm ≈ 1–3 jaar (kettingen), 3 µm ≈ 2–3 jaar (ringen/armbanden) — PLAUSIBLE, Finematter https://finematter.com/en-us/articles/replating-gold-microns/ · finishing.com https://www.finishing.com/348/21.shtml . "Slijt in maanden" klopt voor flash en dun (< 0,5 µm) modeplating, niet voor 2–3 µm; de "3–12 maanden voor alle galvanisch vergulden" uit de gids is te grof. Het "< 1–3 µm" voor verzilverd is consistent met deze drempels — PLAUSIBLE.
- **Gerhodineerd witgoud.** De rhodiumlaag slijt, "een natuurlijk proces" (Minitials, URL onder); het interval "1–3 jaar" uit de gids is UNVERIFIED — geen juwelier noemt een vast interval.
- **Massief goud.** Prijsvloer in §8; geen onderhoudsbronnen verzameld.

| Onderhoud (NL/BE, 2026-09-04) | Prijs gevonden | Bron |
|---|---|---|
| Rhodineren | v.a. €20 · standaard €45 · v.a. €75 | Baldev https://baldev.nl/prijslijst-sieraden-reparaties · Minitials https://www.minitials.com/nl/blog/wat-is-rhodineren/ · Rikkoert https://www.rikkoert.nl/sieraden-reparaties |
| Rhodineren, België | geen gepubliceerde prijs; op offerte | Jewel's Keyser https://jewelskeyser.be/nl/juwelenreparatie.html · De Gouden Ram https://www.degoudenram.be/hersteldienst.html |
| Professioneel reinigen / polijsten | v.a. €17,50 · v.a. €20 | Rikkoert · Baldev (URL's hierboven) |
| Poetsdoek zilver | €9,99 · Hagerty mini €2,50 (snippet) | Lucardi https://www.lucardi.nl/product/poetsmiddel---poetsdoek-voor-zilveren-sieraden-43505.html · https://www.kristallicht.nl/diversen/hagerty-mini-zilverpoetsdoek-detail |
| Sluiting vervangen | v.a. €15,50 (zilver) · €70 (goud) | Rikkoert (URL hierboven) |

Tijdkost van poetsen: geen bron geeft minuten — niet kwantificeren.

## 6 · PVD

- **Wat het is.** *Physical Vapour Deposition*: een deklaag in vacuüm afgezet. De horloge-industrie ontwikkelde het historische goudprocedé — een dunne laag **titaannitride (TiN)** met daarop een flash goud, zeer slijtvast; harde onderlagen geven betere slijtweerstand dan galvanisch vergulden — VERIFIED, Vorobyova e.a., *Materials* 2023 https://pmc.ncbi.nlm.nih.gov/articles/PMC10381906/
- **Merkuitspraak.** Longines: PVD tot ± 1 µm dik; TiN "extremely hard"; het "will look and feel like gold years to come" — maar **geen getal**; zwart PVD niet aan herhaalde stoten blootstellen — VERIFIED als merkuitspraak https://www.longines.com/en-nl/universe/blog/understanding-pvd
- **Hardheid.** TiN 2 000–3 000 HV tegenover galvanisch hardgoud 90–200 HK — PLAUSIBLE, Providence Metallizing https://providencemetallizing.com/feeds/blog/pvd-coating-vs-gold-plating
- **Marketingtaal ≠ fysica.** "Moleculaire fusie" en "verankerd in de kristalstructuur" staan niet in de review; het is een dunne, harde deklaag met goede hechting. "3 tot 10+ jaar" — UNVERIFIED. "Milieuvriendelijk": de review zegt dat PVD giftige baden (Cr(VI), cyanide) deels vervangt, maar "a complete substitution with PVD coatings is not feasible" — geen groene claim zonder LCA.
- **VEYR: coatingprocedé onbekend.** Nergens in de vault staat of de goudkleurige stukken PVD of galvanisch zijn, met welke onderlaag, welk karaat of welke dikte — dat is de open vraag in [[open-questions]] ("basismetaal per SKU; is '18K bonded gold' technisch juist?"). Daarom blijft het woord **"PVD" uit alle storefrontcopy** tot er een leveranciersspecificatie ligt. En omdat `18K Gold` volgens [[veyr-brand]] evidence-`contradicted` is, mag PVD-kennis die string nooit versterken met "real", "solid" of "750".

## 7 · Wat faalt in de praktijk

| Wat faalt | Bewijs | Graad · bron (2026-09-04) |
|---|---|---|
| Sluitingen en veren | Garanties dekken "faulty mechanisms, or clasps" en "chains snapping"; vervangen kost v.a. €15,50; veermoeheid van de karabijnsluiting is de routinefout | VERIFIED (garantietekst) CRAFTD https://craftdlondon.com/pages/warranty · Rikkoert (§5) · PLAUSIBLE Motek https://mymotek.com/blogs/motek-jewelry-case-studies/how-to-repair-a-clasp-on-a-bracelet-or-necklace-a-complete-guide |
| Krassen | Vitaly sluit "scratches that come with normal wear and tear" uit; CRAFTD dekt alleen krassen "beyond surface-level wear" — staal krast dus | VERIFIED (garantieteksten) Vitaly https://vitalycustomersupport.gorgias.help/en-US/lifetime-warranty-policy-324802 |
| Coatingslijtage | ± 1 µm dik; een harde klap kan erdoorheen en het staal deuken; randen en contactpunten slijten eerst | VERIFIED Longines (§6) · PLAUSIBLE Momentum https://momentumwatch.com/blogs/momentum-blog/ion-plating-vs-pvd-gold-plating-watches |
| Verkleuring van geplateerde afwerking | JAXXON dekt fading/discoloration **365 dagen**; Vitaly behandelt glansverlies als normale slijtage | VERIFIED (garantieteksten) https://jaxxon.com/products/cuban-link-chain-5mm-silver |
| Putcorrosie in spleten | na zout of chloor | §4 |

**Waarom "lifetime" alleen een garantieterm is.** Geen norm of studie definieert een levensduur voor een ketting. Merken die "lifetime" zeggen, definiëren het als *garantievoorwaarde met uitsluitingen* — fabricagefout, breuk, soms verkleuring; nooit krassen, verlies of misbruik (CRAFTD, Vitaly); het is geen materiaaleigenschap. Twojeys (ES) noemt daarentegen de wettelijke drie jaar én de rechtspersoon https://twojeys.com/pages/warranty . Juridisch: Richtlijn (EU) 2019/771 art. 17 — een commerciële garantie bindt de garant op de **geadverteerde** voorwaarden (gunstigere reclame wint), moet op duurzame drager komen met naam en adres van de garant, procedure, goederen en voorwaarden, en laat de tweejarige wettelijke conformiteit (art. 10) onverlet — VERIFIED https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0771 . Of VEYR een garantie wil is een eigenaarsbeslissing voor [[decisions]]; de blockers eromheen staan in [[veyr-trust-remediation]]. Nooit schrijven: "onverwoestbaar", "verkleurt nooit", "onderhoudsvrij", "nul retouren".

## 8 · Marktprijzen per materiaalklasse (waargenomen 2026-09-04)

> [!warning] Prijzen verouderen — hercontrole vóór elk publiek gebruik
> Listingprijzen incl. btw, excl. verzending, zoals getoond op 2026-09-04. Meerdere zijn actieprijzen of zoeksnippets van geblokkeerde pagina's (Pandora, bol, Amazon, Trendjuwelier, Treasure). VEYR's eigen prijsband staat alleen in [[current-state]]; anker- en Omnibusregels in [[veyr-prijsarchitectuur]].

| Klasse | Typisch | Spreiding | Ankers (URL) |
|---|---|---|---|
| **925 zilver** gourmet/cuban heren, BE/NL ketenjuwelier | **≈ €90–170** (4–6 mm, 50–55 cm) | €59–250 | Lucardi bestseller €89,99; actie €104,99–118,99 https://www.lucardi.nl/sieraden-en-horloges/kettingen/schakelketting/heren/zilver · ZINZI €59,95–169,95 https://www.zinzi.nl/kettingen/schakelketting/-/gourmet · Thomas Sabo v.a. €69 / €105 / €139 https://www.thomassabo.com/EU/en_BE/men/by-category/basic-necklaces · Pandora €59 (snippet) https://nl.pandora.net/nl/kettingen/halskettingen/halsketting-met-platte-gourmetschakels/398283.html · Treasure €210 (snippet) https://www.treasurejuwelier.nl/kettingen/heren_zilver_schakelketting_gourmet-schakel |
| **Goudkleurig / verguld mode** | **≈ €20–40** | €13–65 | Zalando €12,99–64,95 https://www.zalando.nl/herenketting/_goud/ · Amazon Malinsi rvs 5 mm €19,95 (snippet) https://www.amazon.nl/Malinsi-Ketting-Heren-Compleet-Kettingen/dp/B0D1YLJ5ZJ · bol ≈ €17–19 (snippet) https://www.bol.com/nl/nl/f/ketting-ketting-mannen-ketting-heren-mannen/9300000044125975/ — basismetaal vaak niet vermeld |
| **316L / PVD-staal**, DTC-concurrenten | **≈ €55–85** (4–8 mm gold-PVD cuban) | €38–100 standaard · €90–220 designer | CRAFTD Cuban Gold 4 mm €56,24 (compare-at €74,99) https://eu.craftdlondon.com/products/cuban-gold · Vitaly €38,50 / €52,50 (reg. €55 / €75), designer €87,50–154 https://www.vitalydesign.eu/collections/chains · Northskull $145 (was $245) https://northskull.com/mens/necklaces.html |
| **Massief 14 kt** | **vanaf ≈ €800** (dun, 1–1,5 mm) | €1 300–2 000 bij 2–4 mm heren | Juwelier Emo €819 https://juwelieremo.nl/product/14-karaat-geelgouden-ketting-gourmet-schakel-1-2-mm-breed-50-cm/ · Mokieno €1 347,50 https://mokieno.nl/14-karaat-gouden-gourmet-heren-ketting · Lucardi €1 599,99 https://www.lucardi.nl/sieraden-en-horloges/kettingen/heren/14-karaat-goud · Treasure €1 981 (snippet) https://www.treasurejuwelier.nl/kettingen/heren/14-karaat-goud |

**Vergelijken: klassen, geen concurrenten.** Een vergelijking van materiaalklassen met bron en datum is geen vergelijkende reclame zolang geen concurrent "uitdrukkelijk of impliciet" herkenbaar is. Noem je er wél een, dan gelden alle acht voorwaarden van art. VI.17 WER — objectief, controleerbaar, representatief, niet kleinerend — VERIFIED https://etaamb.openjustice.be/nl/wet-van-21-december-2013_n2013011649.html · Richtlijn 2006/114/EG art. 4 https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32006L0114 . Toon altijd de basis: breedte, lengte, datum.

## 9 · Wat we hieruit wél en niet op de site mogen zeggen

> [!danger] De bevoegdheid ligt elders
> De negen exacte strings en het verbod op synoniemen en versterkingen staan in [[veyr-brand]] en [[decisions]]; de bewijsstatus per claim in [[veyr-materiaalbewijs]]. Elke zin hieronder die verder gaat dan die strings is een **nieuwe claim** die een gedateerde eigenaarsbeslissing vraagt; elke zin die over een VEYR-product gaat, vraagt bovendien de SKU-koppeling die daar nog open staat.

**Wél — als klassekennis, met de bron ernaast:**
- samenstelling en normnaam van 316L; molybdeen tegen chloride-putcorrosie; een passieve film die zich herstelt;
- zilver wordt zwart door Ag₂S en poetsen verwijdert zilver;
- hardheidsbanden als getallen — nooit "krasvast";
- de REACH-limiet en EN 1811 als wet; literatuurwaarden voor zwavelarm 316L;
- "'Surgical steel' heeft geen definitie; implantaatstaal is een aparte gecertificeerde spec — wij noemen ons staal niet zo";
- verzorging: zweet, regen, douche prima; na zwembad of zee afspoelen en drogen (vernauwt `WATERPROOF`, verbreedt niet);
- gedateerde prijsbanden per klasse met basis en datum; onderhoudskosten met bron.

**Niet — met de reden:**
- "100 % waterproof", zwembad- of zeewaterbestendig (§4);
- hypoallergeen, nikkelvrij, loodvrij, huidvriendelijk (§3);
- chirurgisch, medical grade, implantaat (§1);
- krasvast, onverwoestbaar, verkleurt nooit, onderhoudsvrij (§2, §7);
- "3–10+ jaar" of enige levensduur in jaren (§6);
- "PVD" tot de leveranciersspecificatie er is (§6);
- solid, real, pure, 750 bij `18K Gold`; certified, lab-tested, REACH-backed buiten de gedekte zinnen in [[veyr-materiaalbewijs]];
- vermenigvuldigers ("× onder de limiet") — getal en limiet noemen, lezer laten rekenen;
- lifetime of garantie zonder garantiedocument (§7);
- concurrentnamen of hun prijzen en kwaliteit zonder gedateerd bewijs (§8);
- groene claims over PVD zonder LCA (§6).

## Gerelateerd

- [[veyr-materiaalbewijs]] — enige eigenaar van wat VEYR's bewijs werkelijk dekt.
- [[veyr-brand]] — copybeleid en de negen strings; [[decisions]] — de gedateerde beslissing erachter.
- [[veyr-trust-remediation]] — blockers en risicoacceptaties waarin materiaalcopy landt.
- [[veyr-prijsarchitectuur]] — prijsankers, Omnibus en referentieprijs.
- [[consument-psychologie]] — waarom bewijs trucs verslaat.
- [[kennisgrenzen]] — deze pagina is de laag *afgeleid uit externe bronnen*, niet *gemeten aan VEYR-producten*.
