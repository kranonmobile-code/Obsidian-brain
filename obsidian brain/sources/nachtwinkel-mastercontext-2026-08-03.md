# Nachtwinkel Herentals — mastercontext voor app, loyalty en game

> **BRON — immutabel.** Tekstextractie van `nachtwinkel-herentals_1.html` (origineel: `sources/nachtwinkel-mastercontext-2026-08-03.html`), gedeeld door Serhat op 2026-08-06. Documentversie: 3 augustus 2026. Niet wijzigen; gedistilleerd in [[nachtwinkel]] en [[nachtwinkel-game]].

**Versie:** 3 augustus 2026
**Doel:** dit document kan integraal aan een andere AI, designer, developer of productpartner worden gegeven.
**Belangrijkste waarschuwing:** een idle tycoon is momenteel de best uitgewerkte spelrichting, maar is **nog geen definitieve genrekeuze**. De commerce-app en het loyaltysysteem moeten zelfstandig werken en mogen technisch of economisch niet afhankelijk zijn van één gamegenre.

---

## 1. Statuslegenda

Gebruik deze statussen strikt bij verdere uitwerking:

- **VAST:** fundamentele projectkeuze; niet stilzwijgend wijzigen.
- **WERKBASELINE:** concreet eerder uitgewerkt en bruikbaar voor prototypes, maar nog te testen en te balanceren.
- **CONCEPT:** mogelijke richting of visueel idee; geen goedgekeurde productspecificatie.
- **OPEN:** beslissing moet nog genomen worden.
- **NIET DOEN:** expliciete grens of afgewezen richting.

Wanneer waarden elkaar tegenspreken, geldt de tekstuele werkbaseline in dit document boven de gegenereerde conceptbeelden. Een AI mag inconsistenties niet zelf verbergen: meld de aanname of vraag om een beslissing.

---

## 2. Project in één alinea

**Nachtwinkel Herentals** wordt een mobiele commerce- en loyalty-app voor de fysieke winkel in Herentals. Klanten moeten er producten kunnen ontdekken en bestellen, deals zien, levering of afhaling kiezen, hun profiel en NightCoins beheren en coupons inwisselen. In dezelfde app komt mogelijk een optionele, verticale game waarin de speler een virtuele Nachtwinkel Herentals uitbouwt. De voorlopig uitgewerkte richting is **Nachtwinkel Herentals Tycoon**: tikken, automatiseren, offline inkomsten, upgrades, missies, collecties en prestige via **Night Reborn**. Door gecontroleerde activiteiten kan de game een kleine hoeveelheid echte loyaltypunten opleveren. De game is dus een engagementmotor voor de winkel, geen casino, geen cashgame en geen onbeperkt play-to-earn-systeem.

De gewenste ervaring:

> "Ik open de app voor een deal, bestelling of beloning, maar blijf terugkomen omdat mijn virtuele nachtwinkel groeit, er altijd een haalbaar volgend doel is en mijn voortgang soms een echt voordeel bij Nachtwinkel Herentals oplevert."

---

## 3. Merk, winkel en realistische wereld

### 3.1 Merkidentiteit — VAST

- Merknaam: **Nachtwinkel Herentals**.
- Voorlopige gamenaam: **Nachtwinkel Herentals Tycoon**.
- Mogelijke korte naam van het gametabblad: **NightShop Tycoon** of eenvoudig **Game**.
- Kernlogo: zwart vlak met **NW** in wit/rood en de naam Nachtwinkel Herentals.
- Merkgevoel: lokaal, betrouwbaar, premium, donker, warm en herkenbaar; niet goedkoop, schreeuwerig of generiek.
- De app is in de eerste plaats een nuttig winkelproduct. De game ondersteunt herhaalbezoek, loyaliteit en merkbinding.

### 3.2 Fysieke winkelcontext — relevant voor app en game

- Locatie: Fraikinstraat 16, 2200 Herentals.
- De winkel is een lang, smal handelspand. Eerdere ruimtelijke context: ongeveer 3 m breed vooraan, 2,1 m achteraan en 13 m diep.
- Gewenste fysieke uitstraling: warm luxe, zwart en donker hout, witte plafonds/muren, grijze tegels en warme verlichting.
- Bekende indelingsrichting:
  - links glazen frigo's;
  - rechts donkere houten rekken voor chips en snacks;
  - midden een diepvries of ijsvitrine;
  - achteraan een L-vormige kassa en gesloten wand voor gereglementeerde producten;
  - een premium vitrine nabij de ingang.
- Productfocus: frisdrank, energy drinks, chips, chocolade, snoep, American/Japanese candy, noodles, ijs en snacks. De bredere winkel kan andere toegelaten categorieën hebben, maar die hoeven niet allemaal in de game.
- Eerdere geplande openingsuren waren **18:00–02:00**. De "OPEN 24/7"-teksten in conceptbeelden zijn sfeerbeelden en mogen niet als feit in de productie-app worden overgenomen. De app moet altijd de actuele, officieel bevestigde uren tonen.

### 3.3 Wereld van de game — WERKBASELINE

De virtuele winkel moet herkenbaar voortbouwen op de echte winkel, maar mag idealiseren en uitbreiden. Typische objecten:

- kassa en kassier;
- chipsrek;
- snoeprek/candy wall;
- drankenfrigo en energy wall;
- noodle corner;
- ijsdiepvries;
- neon gevelbord;
- voorraadrek/stockroom;
- delivery scooter;
- premium vitrine;
- verlichting, beveiliging en personeel;
- klanten met mandjes, afhaalbestellingen en leveringen.

Gebruik in productie alleen eigen generieke verpakkingen of correct gelicentieerde merkmaterialen. De fictieve verpakkingen en merkachtige teksten in conceptart zijn placeholders.

---

## 4. Productarchitectuur: drie lagen die los van elkaar moeten blijven

### Laag A — Commerce-app — VAST

Het functionele hart: producten, bestellen, deals, levering/afhaling, winkelinfo en profiel.

### Laag B — Loyaltyplatform — VAST

De gedeelde laag voor NightCoins, transacties, missies/check-ins, coupons, voorwaarden, fraudepreventie en kassavalidatie. Deze laag moet ook zonder game bruikbaar blijven.

### Laag C — Engagement/game — OPEN qua genre

Een optionele ervaring die merkbinding en terugkeer verhoogt en via gecontroleerde regels een kleine hoeveelheid NightCoins kan uitgeven. De huidige werkbaseline is een idle/shop tycoon, maar een hybride shopbuilder, collectiegame of missiegedreven managementspel blijft mogelijk.

**Architectuurregel:** vervanging of verwijdering van de game mag nooit het NightCoins-saldo, coupons, bestelgeschiedenis of hoofdapp breken.

---

## 5. De hoofdapp

### 5.1 Primaire doelen — VAST

1. Snel tonen wat er te koop en in promotie is.
2. Bestellen zo kort en duidelijk mogelijk maken.
3. Lokale levering en afhaling ondersteunen.
4. NightCoins en beschikbare voordelen zichtbaar maken.
5. Herhaalbezoek stimuleren zonder dat de game de aankoopflow hindert.

### 5.2 Bekende commercefuncties — WERKBASELINE

- Mobile-first ontwerp.
- Moderne zwarte basis met duidelijke productfoto's.
- Productkaarten in een compacte **vierkolomsgrid** waar de schermbreedte dat leesbaar toelaat; responsief terugschalen op kleinere schermen.
- Home met hero/dealbanners, tijdelijke promoties en formules zoals **2+1**.
- Deals-pagina.
- Categorieën, onder andere:
  - dranken;
  - energy drinks;
  - chips;
  - snacks;
  - chocolade, met repen en pralines;
  - American candy;
  - Japan candy;
  - noodles;
  - ijs en aanverwante impulscategorieën.
- Profiel met saldo, coupons, streak/status, badges en relevante bestelgegevens.
- Productafbeeldingen via beheerbare image-URL's of een media-opslag.
- Gratis levering binnen Herentals vanaf een eerder gebruikte werkgrens van **€30**. Dit blijft commercieel te bevestigen.
- Integratie met het kassasysteem/POS voor punten en couponredemptie is gewenst.

### 5.3 Navigatie — OPEN, maar met heldere scheiding

Een eerder voorstel voor de app was:

**Home · Shop · Game/Tycoon · Rewards · Profiel**

De conceptbeelden tonen binnen de game:

**Home · Upgrades · Missies · Rewards · Album · Profiel**

Voorkom twee concurrerende navigatiebalken. Een productdesigner moet beslissen welke gamefuncties een lokale subnavigatie krijgen. Bestellen, winkelmand en checkout moeten altijd gemakkelijk bereikbaar blijven.

---

## 6. Loyaltyprogramma: NightCoins

### 6.1 Definitie — VAST

**NightCoins (NC)** zijn de echte loyaltypunten van Nachtwinkel Herentals. Ze kunnen onder voorwaarden worden ingeruild voor echte kortingen, levering of geselecteerde niet-gereglementeerde producten.

NightCoins zijn:

- accountgebonden;
- schaars en economisch begrensd;
- server-authoritative;
- transparant te verdienen;
- niet vrij overdraagbaar;
- geen cryptomunt;
- niet rechtstreeks uitbetaalbaar als cash;
- niet hetzelfde als de virtuele ShopCash van de game.

Gebruik extern liever de term **loyalty rewards** of **spelen en sparen** dan "play-to-earn". "Play-to-earn" wekt de verkeerde verwachting van onbeperkte financiële verdiensten.

### 6.2 Manieren om NightCoins te verdienen — WERKBASELINE

Via echte interacties:

- QR-scan/check-in aan de kassa: eerder voorbeeld **+15 NC**, maximaal één keer per dag.
- Bestelling vanaf €20: eerder voorbeeld **+30 NC**.
- Bestelling afhalen: eerder voorbeeld **+20 NC**.
- Deal van de Week kopen: eerder voorbeeld **+25 NC**.
- Eventuele normale puntenopbouw bij aankopen, alleen als de marges en POS-integratie dat toelaten.

Via de game:

- voltooien van dagelijkse missies;
- wekelijkse challenge;
- account- of levelmijlpalen;
- bepaalde generatorlevels, bijvoorbeeld 100/250/500;
- een gecontroleerde Night Reborn-mijlpaal;
- collectie- of badgebeloningen;
- dagelijkse login/streak, binnen een harde uitgiftelimiet.

**Cruciaal:** passieve gameproductie mag nooit rechtstreeks NightCoins per seconde opleveren. Passieve productie is **ShopCash**. NightCoins worden alleen toegekend via expliciete, servergevalideerde claims en limieten.

### 6.3 Werkcatalogus voor echte rewards — WERKBASELINE, niet definitief geprijsd

| Reward | Eerdere kosten | Voorwaarde |
|---|---:|---|
| €1 korting | 100 NC | vanaf €15 |
| €2 korting | 180 NC | vanaf €25 |
| Gratis levering | 200 NC | vanaf €30 |
| Gratis blikje frisdrank | 250 NC | vanaf €20 |
| Gratis kleine chips | 300 NC | vanaf €25 |
| 10% korting | 400 NC | maximaal €5 korting |
| VIP Deal Coupon | 600 NC | maximaal 1× per maand |

Deze waarden zijn een vroeg economisch model. De conceptafbeelding met 1.000/1.800/2.500 NC gebruikt een andere denominatie en is **niet leidend**. De uiteindelijke schaal mag veranderen, maar het reële kostenniveau en de verdieningssnelheid moeten samen worden gesimuleerd.

### 6.4 Couponflow — VAST als principe

1. Gebruiker kiest een reward.
2. App toont prijs, minimum aankoop, uitgesloten categorieën, vervaldatum en andere voorwaarden.
3. Gebruiker bevestigt de omzetting van NightCoins.
4. Backend reserveert of verbrandt de punten in één atomaire transactie.
5. Er wordt een unieke coupon/QR-code aangemaakt.
6. Kassasysteem of beveiligde scanner valideert de coupon server-side.
7. Couponstatus verandert onmiddellijk naar **redeemed**.
8. Dezelfde code kan nooit opnieuw worden gebruikt.

Benodigde statussen: **active, reserved, redeemed, expired, cancelled**. Bewaar een auditlog van uitgifte, statuswissels, kassamoment en eventuele terugboeking.

### 6.5 Economische en veiligheidsgrenzen — VAST

- Geen alcohol, tabak, vape of andere leeftijdsgebonden/gereglementeerde producten als game- of loyaltyreward.
- Geen random kansmechanisme met een coupon, product of andere echte waarde als mogelijke prijs.
- Geen lootbox, rad, scratchcard of mystery box met echte waarde.
- Verrassingsleveringen mogen alleen virtuele beloningen geven: ShopCash, tijdelijke boosts, skins, stickers of collectibles.
- Geen betaalde valuta die kan worden omgezet in NightCoins.
- Geen onbeperkte NightCoin-farming door tappen, offline tijd, rebirths, emulatoren of nieuwe accounts.
- Coupons zijn eenmalig, tijdsgebonden, niet stapelbaar tenzij expliciet toegestaan en hebben duidelijke minimumvoorwaarden.
- Alle echte waardetransacties zijn server-side; nooit vertrouwen op localStorage of alleen het toestel.
- Gebruik geen misleidende timers, valse schaarste of verborgen voorwaarden.

Vroeg veiligheidskader voor **game-only** uitgifte:

- bijvoorbeeld maximaal **25–40 NC per dag**;
- bijvoorbeeld maximaal **150–250 NC per week**;
- echte aankopen of fysieke winkelacties kunnen apart worden beloond;
- precieze caps zijn OPEN en moeten volgen uit marge-, fraude- en cohortsimulaties.

Een oud streakvoorbeeld was dag 1–7: **5, 7, 10, 12, 15, 20, 35 NC plus een cosmetic box**. Dit is alleen een concept en botst mogelijk met de dag/weekcaps zodra missies worden meegerekend. Niet implementeren zonder herbalancering.

### 6.6 Loyalty-economie die vóór release berekend moet worden

Voor elk kanaal moeten minstens deze waarden bekend zijn:

- gemiddelde NC-uitgifte per actieve gebruiker per dag/week;
- maximaal mogelijke NC-uitgifte bij perfect spelen;
- gemiddelde tijd tot elke reward;
- verwacht redemptionpercentage;
- werkelijke winkelkost en gemiste marge per reward;
- extra omzet door minimum aankoop;
- breakage/ongebruikte coupons;
- fraudekost en supportkost;
- totale liability van uitstaande NightCoins.

De juiste vraag is niet alleen "hoeveel punten voelt leuk?", maar ook: "wat kost een zeer actieve cohort in het slechtste realistische geval?"

---

## 7. Wat de game moet bereiken, ongeacht het genre

### 7.1 Productfunctie — VAST

De game moet:

- een reden geven om kort en regelmatig terug te keren;
- de winkelwereld en productcategorieën herkenbaar maken;
- progressie, verzameling en persoonlijke trots creëren;
- kleine, gecontroleerde loyaltybeloningen mogelijk maken;
- fysieke winkelacties logisch verbinden met digitale voortgang;
- leuk genoeg zijn zonder echte coupons als lokmiddel;
- de bestelervaring nooit blokkeren of vertragen.

### 7.2 Niet onderhandelbare ontwerpprincipes — VAST

- Verticale, mobile-first ervaring voor bediening met één hand.
- Binnen vijf seconden begrijpen wat de primaire actie is.
- Zeer duidelijke feedback op elke actie.
- Gelaagde progressie: seconden, minuten, dagen, weken en maanden.
- Grindy en langdurig, maar nooit uitzichtloos of puur tijdrekken.
- Gratis speelbaar; geen pay-to-win en geen betaalde lootboxes.
- Echte waarde voorspelbaar en gecontroleerd; variabele beloningen alleen virtueel.
- Nieuwe systemen geleidelijk tonen via progressive disclosure.
- Premium polish: dit mag niet voelen als een goedkope webtemplate of generieke AI-game.

### 7.3 Genrebeslissing — OPEN

De idle tycoon heeft sterke voordelen:

- natuurlijke match met een winkel die "blijft draaien";
- eenvoudige korte sessies;
- veel herkenbare upgrades;
- offline terugkeerhaak;
- lange exponentiële progressie en prestige;
- makkelijk uit te breiden met events en collecties.

Risico's:

- inflatie en cijfers kunnen de echte loyaltyvaluta verwarren;
- pure idle gameplay kan oppervlakkig worden;
- zware balanceer- en contentbehoefte;
- vier of vijf currencies maken de app onnodig complex;
- een te "gamey" interface kan gewone winkelklanten afschrikken.

Sterke alternatieven:

1. **Light shopbuilder:** ruimtes en rekken plaatsen, klantstromen verbeteren, korte orders bedienen.
2. **Collection-first game:** producten/cards verzamelen, sets voltooien, dagelijkse opdrachten.
3. **Mission/streak layer:** geen volwaardige gamewereld, wel korte winkelmissies, badgeprogressie en events.
4. **Hybride — aanbevolen onderzoeksrichting:** de eenvoudige offline groei van een tycoon combineren met shopbuilding, missies en een sterk album, met minder currencies en minder eindeloos tappen.

Beoordeel elk concept op: plezier zonder coupon, begrijpelijkheid voor niet-gamers, herhaalbaarheid, onderhoudskosten, misbruikbestendigheid, contentcapaciteit, merkfit en effect op winkelomzet.

---

## 8. Voorlopige gameblauwdruk: Nachtwinkel Herentals Tycoon

Alles in dit hoofdstuk is een **WERKBASELINE** zolang het genre niet definitief gekozen is.

### 8.1 Spelersfantasie

De speler begint met een bijna lege mini-nachtwinkel en groeit uit tot "Night Boss": meer rekken, betere frigo's, sneller personeel, drukke events, leveringen, zeldzame collecties en uiteindelijk een prestige-reset waarmee volgende runs sterker starten.

### 8.2 Kernloop

**Tik/open winkel → verdien ShopCash → koop upgrade → automatiseer → claim offline omzet → voltooi missies → verzamel content → doe Night Reborn → groei sneller**

### 8.3 De eerste drie minuten

1. De winkel is donker of gesloten. Tekst: **"Tik om Nachtwinkel Herentals te openen."**
2. Eerste tik: licht aan, deurbel/kassageluid, eerste klant, munt- of geldpopup.
3. Na ongeveer tien taps kan het eerste chipsrek worden gekocht.
4. De speler ziet direct dat dit rek passief geld maakt.
5. Binnen ongeveer dertig seconden volgt een duidelijk volgend doel, bijvoorbeeld de frigo.
6. Binnen twee à drie minuten is de basisautomatisering voelbaar.
7. Pas daarna verschijnen album, events, delivery en Night Reborn stap voor stap.

Geen lange teksttutorial. De UI, highlight en eerste beloningen leren het spel.

### 8.4 Currencies

#### ShopCash — VAST binnen de tycoon

- Alleen virtueel gamegeld.
- Verkregen via taps, klanten, generators, missies, events en offline earnings.
- Gebruikt voor upgrades, personeel en winkeluitbreiding.
- Mag oplopen van tientallen naar miljoenen, miljarden en verder.
- Mag nooit in echte euro's worden ingewisseld.

#### NightCoins — VAST als aparte loyaltylaag

- Echte loyaltywaarde.
- Alleen via expliciete claims/mijlpalen en servervalidatie.
- Nooit per seconde produceren.
- Blijft bestaan na Night Reborn.

#### Reborn Tokens — WERKBASELINE

- Alleen prestigevaluta.
- Verdiend via Night Reborn.
- Gebruikt voor permanente spelboosts.
- Niet inwisselbaar voor echte producten of geld.

#### Gems en Energy — CONCEPT/OPEN

Ze komen voor in meerdere beelden, maar zijn nooit als noodzakelijke kernvaluta vastgelegd. De voorkeur is om ze in het MVP **niet** toe te voegen tenzij elk een unieke, bewezen functie heeft. Extra valuta verhogen verwarring, casino-associaties en balanceerlast.

### 8.5 Startupgrades en wiskundige baseline

| Upgrade | Basisprijs | Groeifactor | Basiseffect |
|---|---:|---:|---|
| Chipsrek | 10 ShopCash | 1,07 | +0,18 ShopCash/sec |
| Kassa | 45 | 1,09 | +0,65 ShopCash/tap |
| Drankenfrigo | 60 | 1,075 | +0,95 ShopCash/sec |
| Snoeprek | 180 | 1,08 | +2,60 ShopCash/sec |
| Verlichting | 300 | 1,12 | +3% algemene productie |
| Kassier | 750 | 1,13 | +4,5 ShopCash/sec en automatisering |

Latere upgrades: Energy Drink Wall, American Candy-rek, Noodles Corner, Ice Cream Freezer, Delivery Scooter, Neon Gevelbord, Security Camera, Stockroom en premium vitrine.

Volgende prijs bij `owned = k`:

```text
cost_next = base_cost × growth^owned
```

Kosten van `n` upgrades vanaf `k` reeds gekochte exemplaren:

```text
bulk_cost = b × r^k × (r^n − 1) / (r − 1)
```

Maximaal koopbaar bij beschikbaar geld `c`:

```text
max_buy = floor(
  log(c × (r − 1) / (b × r^k) + 1) / log(r)
)
```

Gebruik deze gesloten formules in plaats van lange loops. Rond server en client op exact dezelfde manier af om prijsverschillen en exploits te voorkomen.

### 8.6 Milestones — WERKBASELINE

- Level 10: ×1,5
- Level 25: ×2
- Level 50: ×2
- Level 100: ×3
- Level 250: ×5
- Level 500: ×8

Nog te beslissen: zijn deze multipliers cumulatief of vervangen ze de vorige multiplier? Dit heeft een enorm effect op de curve en moet expliciet in tests worden vastgelegd.

### 8.7 Offline inkomsten — WERKBASELINE

- Startlimiet: **4 uur**.
- Start-efficiëntie: **70%** van normale productie.
- Via upgrades/permanente progressie uitbreidbaar tot ongeveer **12 uur**.
- Bij terugkomst: één heldere claim, berekening en zichtbaar effect.
- Gebruik server timestamps en caps; vertrouw niet op de toestelklok.
- Zachte FOMO: **"Je opslag is vol; claim om opnieuw te verzamelen."** Geen dreigtaal en geen verloren opgebouwde beloning door een nepdeadline.

### 8.8 Missies

#### Dagelijks

- Richting: drie compacte kerntaken per dag.
- Voorbeelden: klanten bedienen, taps, omzet claimen, één categorie upgraden, virtuele producten verkopen.
- Beloningen: vooral ShopCash/XP/collectieprogressie; slechts een kleine gecapte NightCoinbonus.

#### Wekelijks

- Langere doelen over meerdere sessies.
- Voorbeelden: 5.000 virtuele energy drinks verkopen, level 25 bereiken, 50 upgrades kopen, drie dagen claimen.
- Eerdere rewardrichting: **50–100 NC**, badge, skin of grote ShopCashbonus. Dit moet binnen de loyaltycaps worden herberekend.

#### Real-life missies

- QR aan de kassa scannen;
- bestelling vanaf een bepaald bedrag;
- bestelling afhalen;
- Deal van de Week kopen.

Real-life missies worden bevestigd door backend/POS, nooit alleen door een knop in de game.

### 8.9 Events

- **Rush Hour:** circa 5 minuten, ongeveer 2× klanten.
- **Friday Night Rush:** vrijdagse merkactivatie, eerdere richting +25% ShopCash en speciale missies.
- **Energy Night:** circa 15 minuten, Energy Wall +50%.
- **Delivery Madness:** deliveryproductie tijdelijk 2×.
- **Neon Boost:** ongeveer 10 minuten, alle rekken +20%.

Events moeten echte gameplayvariatie of andere prioriteiten creëren, niet alleen een andere banner met hetzelfde tappen.

### 8.10 Collecties en album

Naam: **NightShop Album**.

Mogelijke sets:

- Chips Collection;
- Energy Drink Collection;
- American Candy Collection;
- Japan Candy Collection;
- Noodles Collection;
- Golden Product Cards;
- Herentals Badges;
- Neon Skins;
- speciale seizoenssets.

Setbeloningen zijn bij voorkeur cosmetisch of virtueel. Kleine NightCoinbeloningen kunnen alleen als eenmalige, servergevalideerde milestone binnen de caps. Een alcoholset is hoogstens age-gated en decoratief; nooit gekoppeld aan gratis alcohol of aan gameplay die minderjarigen naar alcohol stuurt.

### 8.11 Night Reborn / prestige

Spelerstekst:

> "Sluit je oude winkel. Start opnieuw met ervaring, reputatie en permanente boosts."

Eerste voorwaarden volgens de huidige baseline:

- bereik level 25;
- verdien 1.000.000 lifetime ShopCash;
- ontgrendel het Neon Gevelbord.

Reset bij rebirth:

- ShopCash;
- upgradelevels;
- winkeluitbreidingen;
- personeelslevels;
- tijdelijke boosts.

Blijft behouden:

- NightCoins;
- ongebruikte coupons;
- badges;
- skins;
- collecties;
- Reborn Tokens;
- permanente boosts.

Werkformule:

```text
total_reborn_tokens = floor((lifetime_shopcash / 1_000_000)^0.35)
new_tokens = max(0, total_reborn_tokens − previously_awarded_tokens)
```

De tweede regel is essentieel om dezelfde lifetime-omzet niet onbeperkt opnieuw te belonen.

Recente werkbaseline: **+12% permanente productie per Reborn Token**. Een ouder concept gebruikte +25% voor de eerste rebirth; dat is niet de huidige leidende waarde.

Mogelijke Reborn Tree:

- **Omzet:** +10% alles, +15% frigo, +15% snacks, +20% eventinkomsten.
- **Klanten:** +10% klanten/minuut, +5% VIP-kans, langere Rush, snellere wachtrij.
- **Loyalty:** +5% missieprogressie, één streakbescherming per maand, +5% weekly reward en een zeer kleine extra NC-mijlpaal.

De loyaltytak mag geen onbeperkte echte waarde exponentieel laten meegroeien. Bonussen op NC moeten hard gecapt en serverconfigurable zijn.

---

## 9. Psychologie, motivatie en "dopamine"

### 9.1 Wat ermee bedoeld wordt

"Dopamine activeren" is in dit project een korte term voor anticipatie, duidelijke feedback, haalbare doelen, verrassing, progressie en de drang om een bijna voltooid doel af te maken. Dopamine is geen knop die de app letterlijk meet. De lat is **zeer aantrekkelijk en bevredigend**, niet schadelijk, misleidend of casinoachtig.

### 9.2 Vijf gelijktijdige progressielussen

| Tijdlaag | Spelersvraag | Voorbeelden |
|---|---|---|
| Seconden | "Wat gebeurt er als ik nu tik?" | geldpopup, kassageluid, haptic, klantanimatie |
| Minuten | "Welke upgrade haal ik in deze sessie?" | chipsrek, frigo, automatie, korte missie |
| Dag | "Wat ligt er klaar wanneer ik terugkom?" | offline claim, drie missions, streak, check-in |
| Week | "Wat kan ik deze week afmaken?" | Friday Rush, weekly challenge, collectie-set |
| Maand/lang | "Hoe sterk en compleet wordt mijn account?" | Night Reborn, badges, skins, album, winkelgroei |

Als één tijdlaag ontbreekt, voelt de game óf leeg op korte termijn óf zinloos op lange termijn.

### 9.3 Psychologische principes die bewust worden gebruikt

1. **Directe feedback:** de actie en reactie horen vrijwel samen te vallen. Gebruik animatie, getal, geluid en optioneel lichte haptic feedback.
2. **Goal-gradient:** een duidelijke balk en "nog 3" maken het doel concreet en versnellen inzet nabij voltooiing.
3. **Open lussen/Zeigarnik-effect:** toon bijna voltooide missies, ontbrekende albumslots en volgende unlocks. Niet overdrijven met tientallen rode badges.
4. **Endowed progress:** geef de eerste stap of kaart snel, zodat een nieuwe gebruiker niet op nul naar een leeg systeem kijkt.
5. **Competentie:** een rebirth moet aantoonbaar sneller voelen; de speler ervaart meesterschap in plaats van alleen grotere cijfers.
6. **Autonomie:** laat regelmatig kiezen tussen bijvoorbeeld frigo, snacks, personeel, delivery of collectiepad.
7. **Anticipatie en variatie:** zeldzame klanten, verrassingsleveringen en drops houden sessies fris, maar random rewards blijven uitsluitend virtueel.
8. **Collectiedrang:** zichtbare lege slots, setbonussen en zeldzaamheid creëren lange doelen.
9. **Zachte verliesaversie:** een offline cap en streak herinneren aan terugkomen, maar er is vergeving, streak protection en geen agressief verlies.
10. **Progressive disclosure:** album, events en prestige verschijnen pas wanneer de speler de basis begrijpt.
11. **Peak-end:** eindig korte sessies met een claim, unlock, bijna behaalde missie of helder volgend doel.
12. **Herkenning:** echte nachtwinkelobjecten en lokale Herentals-identiteit geven meer emotionele waarde dan generieke fantasy-items.

### 9.4 Variabele beloningen: wel en niet

**Wel:** een virtuele verrassingslevering kan ShopCash, een korte multiplier, skin, sticker of collectible bevatten. Zeldzame virtuele varianten mogen een spannende reveal krijgen.

**Niet:** een random mechanisme dat echte korting, gratis product, alcohol, cashwaarde of extra NightCoins met materiële waarde uitkeert. Echte rewards moeten voorspelbaar, verdienbaar en duidelijk geprijsd zijn.

### 9.5 Grinddoel

De game mag grindy zijn, maar het grind moet bestaan uit **zichtbare optimalisatie en groei**, niet uit lege wachttijd.

Gewenst ritme:

- eerste betekenisvolle feedback: onmiddellijk;
- eerste upgrade: binnen ongeveer 30–60 seconden;
- eerste passieve productie: binnen één à twee minuten;
- eerste duidelijke keuze: binnen vijf minuten;
- normale terugkeersessie: ongeveer 2–5 minuten;
- vrijwillige event- of optimalisatiesessie: ongeveer 10–15 minuten;
- altijd één haalbaar kort doel en één zichtbaar lang doel;
- een plateau moet naar een strategie, milestone of rebirth leiden, niet naar dagen niets doen.

De late game mag weken of maanden duren. De speler moet oude fases na een rebirth merkbaar sneller doorlopen en vervolgens nieuwe beslissingen krijgen.

### 9.6 FOMO-grens — VAST

Toegestaan:

- "Je offline opslag is vol."
- "Friday Night Rush eindigt over twee uur."
- echte kalender-events met een eerlijke eindtijd;
- één vriendelijke herinnering aan een claim of vervallende coupon.

Niet toegestaan:

- valse aftelklokken;
- steeds opnieuw verlengde "laatste kans";
- verlies van verdiende echte waarde door een verborgen deadline;
- schuldgevoel, schaamte of dreigende copy;
- spamnotificaties;
- een streak die maanden werk vernietigt na één gemiste dag.

### 9.7 Kernzin voor elke designer

> Maak de game verslavend in progressie, niet gevaarlijk in echte beloningen.

---

## 10. Contentstrategie en live content

### 10.1 Contentpijlers

1. **Winkelgroei:** rekken, frigo's, personeel, voorraad, delivery en uitstraling.
2. **Productwerelden:** chips, drinks, energy, candy, noodles, ijs en importproducten.
3. **Klanten en verhalen:** terugkerende klanttypes, VIP's, rushes en korte humoristische situaties.
4. **Collecties:** kaarten, skins, badges, zeldzame producten en Herentals-sets.
5. **Lokale identiteit:** Nachtwinkel Herentals-logo, gevel, straatgevoel, vrijdagavond en afhaal/delivery.
6. **Echte winkelkoppeling:** QR, Deal van de Week, afhalen, bestelling en events.

### 10.2 Contentcadans

- Dagelijks: drie missies, offline claim, kleine voortgang.
- Wekelijks: één hoofdchallenge en Friday Night Rush.
- Maandelijks/seizoensmatig: nieuwe set, skin, badge of thematische eventreeks.
- Winkelgestuurd: actuele deal of categorie kan een tijdelijk virtueel thema krijgen, zonder gereglementeerde producten als beloning.

### 10.3 Contentkwaliteit

- Elke nieuwe asset moet de winkelwereld uitbreiden of een gameplayfunctie duidelijker maken.
- Vermijd tientallen bijna identieke, betekenisloze reskins.
- Schrijf kort, direct en begrijpelijk Nederlands.
- Productnamen in de game mogen speels zijn, maar mogen geen echte merken nabootsen zonder toestemming.
- Gebruik alcohol/tabak/vape niet als speelse grindcontent voor een breed of mogelijk jong publiek.

### 10.4 Social en competitie — CONCEPT, niet MVP

Mogelijke latere functies:

- deelbare winkelkaart of "Night Boss"-profiel;
- seizoensleaderboard op virtuele prestaties;
- vrienden/referrals;
- gezamenlijke lokale eventdoelen.

Echte rewards mogen niet afhangen van een kansrijke of pay-to-win competitie. Rankings moeten niet noodzakelijk zijn om normale NightCoins te verdienen.

---

## 11. Visuele richting en analyse van de 15 conceptbeelden

### 11.1 Gewenste stijl — VAST

- donkere charcoal/zwarte basis;
- luxury gold bevels en warme highlights;
- subtiele rode neon glow;
- hoog contrast en duidelijke randen;
- gepolijste 2D–3D/isometrische mobile-game-look;
- gezellige warme winkelverlichting tegenover een donkere nacht;
- grote, tastbare CTA's;
- herkenbare winkelassets;
- consistente NW-branding;
- premium en speels, maar geen goedkope casino-uitstraling.

### 11.2 Wat de beelden bruikbaar demonstreren

- Een winkelvloer als centraal "levend" hoofdscherm.
- Day-1 versus advanced-stage progressie.
- Grote centrale Collect/Claim-knop binnen duimbereik.
- Missiekaarten met progressiebalk en directe "Ga naar"-actie.
- NightShop Album met categorieën, ontbrekende slots en setbeloningen.
- Daily login, offline earnings, weekly challenge en Friday Night Rush als duidelijke modals/cards.
- Assetfamilies voor frigo's, rekken, kassa, scooter, neonbord, personeel, klanten, producten en boosticons.
- Een herkenbare NW-kassier/mascotte en diverse klanten.
- Een rewardshop met coupongeneratie en QR-redemption.

### 11.3 Wat niet letterlijk mag worden overgenomen

- Miljoenen NightCoins en "NightCoins per seconde". Dit vernietigt de echte loyalty-economie.
- Gems en Energy als automatisch vereiste currencies.
- Plusknoppen die lijken op IAP-aankopen terwijl microtransacties niet de strategie zijn.
- "24/7" als officiële winkelbelofte zonder bevestiging.
- Willekeurige, onderling inconsistente bedragen, levels, timers en unlocks.
- Een coupon die in het ene beeld 24 uur en in een ander voorbeeld 7 dagen geldig is; dit is OPEN.
- Merknabootsende verpakkingen zonder rechten.
- Kleine of onduidelijke teksten die op een echt telefoonscherm niet leesbaar zijn.
- Te veel gelijktijdige badges, currencies en CTA's.

### 11.4 Productiebar voor UI en art

- De UI moet op een kleiner iPhone-scherm leesbaar en met één duim bedienbaar zijn.
- Primaire touch targets circa 44×44 pt of groter.
- Kleur mag nooit de enige informatiedrager zijn.
- Tekst, iconen, getallen en termen moeten overal consistent zijn.
- Animaties ondersteunen de hiërarchie en mogen de checkout of appperformance niet vertragen.
- Geen typfouten, AI-artefacts, vervormde logos of onleesbare productlabels in productieassets.
- De winkel moet levendig ogen zonder dat belangrijke UI verdwijnt in visuele drukte.

---

## 12. Technische richting

### 12.1 Eerdere aanbevolen stack — WERKBASELINE

- React/Next.js;
- TypeScript;
- Supabase voor auth, database en realtime/configuratie;
- Vercel voor webdeployment;
- PWA of webview-integratie voor de mobiele app;
- geen Unity nodig voor het eerste MVP;
- een eenvoudige HTML/JS-prototypeversie is aanvaardbaar voor het testen van de core loop.

Deze stack is een aanbeveling, geen vast contract. Belangrijker is de scheiding tussen commerce, loyalty en game.

### 12.2 Prototype versus productie

**Prototype:** ShopCash, levels en demo-progressie mogen lokaal in localStorage worden bewaard om snel te testen.

**Productie:** NightCoins, coupons, echte missies, check-ins, aankoopbevestiging, relevante timers en alle waardevolle claims moeten server-side staan. Een lokale save mag nooit de bron van waarheid zijn voor echte waarde.

### 12.3 Minimale backenddomeinen

- gebruikers/account en toestemming;
- productcatalogus, voorraadindicatie, deals en orders;
- NightCoin-ledger met elke credit/debit als aparte transactie;
- rewardcatalogus en eligibilityregels;
- coupons en redemptionlog;
- missies, events en remote configuratie;
- game save/checkpoints;
- offline-earning timestamp en cap;
- audit/fraudeflags;
- POS/scannerintegratie.

### 12.4 Beveiligingsregels

- Idempotente claim- en redeem-endpoints.
- Unieke event-id per beloning om dubbele claims te blokkeren.
- Server timestamps; detecteer klokmanipulatie.
- Rate limits en anomaly detection op QR, missies, nieuwe accounts en toestelwissels.
- Saldo nooit enkel als veranderbaar getal bewaren; gebruik een controleerbaar ledger.
- Geen geheime sleutels in de client.
- Couponcontrole moet ook omgaan met netwerkfouten zonder dubbele verzilvering.
- Adminacties en handmatige correcties worden gelogd.

### 12.5 Configuratie en balans

Upgradekosten, inkomsten, caps, missies, eventmultipliers en rewardprijzen moeten remote configureerbaar en versieerbaar zijn. Gebruik feature flags en cohorttests. NightCoin-economie mag nooit ongemerkt veranderen door een clientupdate of een visuele redesign.

---

## 13. Waar de lat ligt

### 13.1 Productbar

- De app moet nuttig zijn als de game tijdelijk uitstaat.
- De game moet leuk zijn als NightCoins tijdelijk uitstaan.
- De loyaltylaag moet financieel veilig zijn als een kleine groep extreem actief speelt.
- De volledige ervaring moet als één merk voelen, niet als webshop plus los minigamepakket.

### 13.2 Kwaliteitsbar

De ambitie is een commerciële premium mobile experience die visueel kan concurreren met echte idle/tycoon-games, maar eenvoudiger en lokaler aanvoelt. Geen standaardtemplate, geen onafgewerkte prototype-iconen en geen schermen die alleen in een AI-mockup mooi zijn.

### 13.3 Funbar

Een testgebruiker moet zonder uitleg:

1. binnen vijf seconden de primaire actie vinden;
2. binnen één minuut een duidelijke verbetering voelen;
3. na drie minuten begrijpen waarom terugkomen zin heeft;
4. steeds weten wat het volgende korte en lange doel is;
5. na een week nog nieuwe systemen of doelen zien;
6. een rebirth als versnelling ervaren, niet als straf.

### 13.4 Economische bar

- Geen enkel pad naar echte value is onbeperkt.
- Worst-case issuance en redemption zijn vooraf gesimuleerd.
- Een coupon stimuleert bij voorkeur extra marge/omzet via een minimum aankoop.
- Het systeem kan snel worden begrensd zonder bestaand verdiend saldo willekeurig af te nemen.
- Een visueel grote reward mag financieel klein en beheersbaar blijven.

### 13.5 Ethische bar

- Geen gokken met echte waarde.
- Geen verslavingsdruk gebaseerd op angst of verlies.
- Geen alcohol, tabak of vape als reward.
- Geen misleidende prijs, schaarste of timer.
- Geen betaalmechaniek die minderjarigen of kwetsbare spelers naar spending duwt.
- Streaks en notificaties motiveren, maar respecteren het leven van de gebruiker.

### 13.6 Meetlat/KPI's

Meet minstens:

- onboarding completion;
- tijd tot eerste upgrade;
- D1, D7 en D30-retentie;
- sessiefrequentie en sessieduur;
- offline-claimpercentage;
- daily/weekly mission completion;
- gebruik van album en rebirth;
- NightCoins uitgegeven versus ingewisseld;
- tijd tot eerste coupon;
- couponredemption en extra winkelmandwaarde;
- orders/appbezoeken met en zonder game-interactie;
- abuse-, fout- en supportpercentage;
- marge-effect per reward/cohort.

Optimaliseer niet blind op schermtijd. De echte business-KPI is duurzame loyaliteit en rendabele winkelactiviteit.

---

## 14. MVP en fasering

### Fase 0 — Conceptvalidatie

- Test drie spelrichtingen: pure idle tycoon, collection-first en hybride light shopbuilder.
- Maak klikbare of speelbare prototypes.
- Laat zowel gamers als gewone winkelklanten zonder uitleg testen.
- Meet begrip, plezier, terugkeerintentie en verwarring rond NightCoins.

### Fase 1 — Commerce + loyaltyfundament

- product/deal/homeflows;
- account en NightCoins-ledger;
- rewardcatalogus;
- coupongeneratie en kassascanner;
- servervalidatie en admincontrole;
- eenvoudige QR/check-in.

### Fase 2 — Game-MVP indien tycoon/hybride gekozen

- verticale winkelvloer;
- tappen en ShopCash;
- zes basisupgrades;
- passieve en offline inkomsten;
- dagelijkse missies;
- eenvoudige streak;
- gecontroleerde NightCoin-milestones;
- Night Reborn v1;
- analytics en remote balansconfiguratie.

### Fase 3 — Meta en live ops

- NightShop Album;
- wekelijkse challenges;
- Friday Night Rush en andere events;
- Reborn Tree;
- cosmetics, badges en meer winkelassets.

### Niet in het eerste MVP

- multiplayer/clans;
- trading van punten of items;
- betaalde lootboxes;
- echte random prijzen;
- ingewikkelde wereldkaart;
- meerdere premium currencies;
- alcohol/tabak/vape-beloningen;
- zwaar competitieve leaderboards met echte prijzen.

---

## 15. Open beslissingen die een andere AI niet zelf mag invullen

1. Wordt het pure idle tycoon, hybride shopbuilder/idle, collection-first of iets anders?
2. Wat is de finale appnavigatie en hoe opent/sluit de game?
3. Wat is de definitieve NightCoin-denominatie en rewardcatalogus?
4. Hoeveel NC mag game-only per dag/week maximaal opleveren?
5. Welke acties bij echte aankopen geven NC en hoe worden marges beschermd?
6. Zijn Gems en Energy volledig geschrapt? Voorlopige voorkeur: ja voor MVP.
7. Is couponvaliditeit 24 uur, 7 dagen of afhankelijk van reward?
8. Welke categorieën worden uitgesloten naast alcohol/tabak/vape?
9. Worden milestone-multipliers cumulatief?
10. Gebruikt Night Reborn lifetime earnings, current-run earnings of een hybride curve?
11. Welke POS/kassakoppeling wordt gebruikt?
12. Wordt de NW-kassier de vaste mascotte en hoe volwassen moet de art direction zijn?
13. Welke actuele openingsuren, leverzone en gratis-leveringsgrens gelden bij launch?
14. Komen social sharing, referrals of leaderboards ooit in scope?

---

## 16. Samengevatte instructie voor een andere AI

Kopieer desgewenst deze sectie samen met de rest van het document:

```text
Je werkt aan Nachtwinkel Herentals: een mobile-first commerce-app met bestellen,
deals, lokale levering/afhaling, een veilig loyaltyprogramma met NightCoins en
mogelijk een ingebouwde game.

Behandel de app, het loyaltyplatform en de game als drie aparte lagen. NightCoins
hebben echte winkelwaarde en zijn daarom schaars, accountgebonden, server-side,
gecapte loyaltypunten. ShopCash is uitsluitend virtueel gamegeld. Reborn Tokens
zijn uitsluitend permanente prestigevaluta. Voeg Gems of Energy niet toe zonder
expliciete goedkeuring.

De huidige gamewerkbaseline is Nachtwinkel Herentals Tycoon: een verticale,
één-hand idle/shopbuilder met tappen, herkenbare winkelupgrades, passief en offline
inkomen, missies, events, collecties en Night Reborn. Dit genre is nog niet
definitief. Bescherm daarom alle kernsystemen tegen genre-lock-in en vergelijk ook
een hybride light shopbuilder/idle of collection-first richting.

De ervaring moet premium, donker en warm zijn: charcoal/black, luxury gold,
subtiele rode neon, warme winkelverlichting en gepolijste 2D–3D/isometrische art.
Ze moet dopamine-rijk en grindy zijn via directe feedback, progressiebalken,
haalbare doelen, offline claims, collecties, events en prestige, maar nooit via
misleiding of gokken met echte waarde.

Random verrassingen mogen alleen virtuele ShopCash, boosts, skins, stickers of
collectibles geven. Geef nooit alcohol, tabak, vape, cashwaarde of een echte coupon
via kans. Laat NightCoins nooit passief per seconde groeien en laat betaalde
valuta nooit converteren naar NightCoins. Echte coupons zijn servergevalideerd,
éénmalig, transparant en hebben duidelijke voorwaarden.

Gebruik conceptbeelden alleen als moodboard. Hun miljoenen NightCoins, Gems,
Energy, 24/7-claims, prijzen en timers zijn geen productspecificaties. Vraag of
markeer een aanname wanneer je een open beslissing raakt. De kwaliteitslat is een
commerciële premium app/game, geen template of mockup die alleen visueel werkt.
```

---

## 17. Eén zin die het project bewaakt

> Bouw eerst een uitstekende winkel- en loyalty-app; voeg daar een game aan toe die op zichzelf leuk is, gecontroleerd echte loyaliteit beloont en mensen laat terugkomen zonder hun vertrouwen of de winkelmarge op te offeren.
