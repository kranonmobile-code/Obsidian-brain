---
tags: [nachtwinkel, project]
project_id: serhat-second-brain
knowledge_id: nachtwinkel-hub
type: project
status: current
project_phase: bestelapp-gepubliceerd
updated: 2026-12-12
owner: Serhat
fact_carrier: true
lookup: true
authority_for:
  - nachtwinkel-navigation
  - nachtwinkel-product-architecture
  - nightcoins-loyalty-rules
---

# 🌙 Nachtwinkel Herentals — app

## Bestelervaring — 2026-12-12

Serhat heeft de opdracht uitgebreid naar eerste gebruik, dagelijks bestellen, uitzonderingssituaties en de beweging uit de tweede video. De twee officiële Appllama-skills zijn lokaal geïnstalleerd en de ontwerprichtlijnen toegepast op de bestaande webapp. De MCP-server is geconfigureerd. OAuth is nog niet afgerond en de online ontwerpbibliotheek is niet geraadpleegd. Bronbestanden en vastgezette versie staan in [[sources]].

**Gepubliceerd op uitdrukkelijk verzoek van Serhat.** De klantapp heeft een keuze voor afhalen of leveren, adrescontrole, optionele uitleg, actiecarrousel, zoeken met typefouten, een herhaalmandje, bestelstatus en geanimeerde navigatie. Admin, prijsberekening, betaaladapter en productieconfiguratie zijn ongewijzigd. De losse demo met zes situaties blijft apart.

**Live-geverifieerd op 12 december 2026** op [de winkel](https://nachtwinkel-herentals.vercel.app/). Beide productieadressen wezen naar `dpl_6g8eWvFJmw2HYgsDzGWxck8S3f3W` in Vercel-project `nachtwinkel-herentals`. Alle 39 bestanden kwamen byte voor byte overeen met het geteste pakket. In Chromium en WebKit laadden 72 producten in live modus, alle vijf tabs, 18 resultaten voor ‘redbul’, toevoegen en het mandje met bestelknop. Ook het aanmeldformulier van [de admin](https://nachtwinkel-herentals.vercel.app/admin) is gecontroleerd. Geen aanmelding, bestelling of betaling uitgevoerd. Een fysiek toestel, echte GPS, ingelogde herhaalbestelling en externe betaalterugkeer vallen buiten deze meting.

**Releasebasis** · de 36 bestanden van de vorige productieversie `dpl_Gu2sJztaUVnGBD1wNAchBJGcSQZ7` kwamen vóór publicatie overeen met de v4-basis. De nieuwe versie bouwt op Vercel vanuit een ingesloten `store.tar.gz` met SHA-256 `37a1c9277ecff569ba8e5134e37604f3200747514bb4e4981636abb713f303e1`. Build en productiechecksum gecontroleerd. Bij een volgende release deze versie als vertrekpunt nemen. Opnieuw bouwen vanuit alleen het oude Drive-pakket zou de wijzigingen overschrijven. Codepatch en testinstructies in `nachtwinkel-updates/nav-motion/README.md`.

## Eerdere navigatie-opdracht — 2026-12-08

Serhat vraagt de onderste paginaselector vloeiend te animeren zoals zijn referentievideo, met behoud van de bestaande iconen, kleur en huisstijl. Deze gerichte UI-opdracht is actief; de augustusplanning hieronder is historisch en bewijst geen actuele app- of launchstatus. De oudere zwart/wit/rood-werkbaseline wijkt af van de gecontroleerde appcode: de huidige navigatie gebruikt zwart en `#c8ff00`. Voor deze opdracht is de bestaande appstijl behouden.

**Gemeten bronbasis:** Vercel-project `nachtwinkel-herentals` onder team Serhat Sahin, productie-deployment `dpl_Gu2sJztaUVnGBD1wNAchBJGcSQZ7` = READY. Homepage: `https://nachtwinkel-herentals.vercel.app`; admin is een aparte pagina binnen dezelfde app. Het bouwpakket en vier relevante publiek geserveerde bestanden kwamen op 08-12 overeen. Receipt en pakketcontrole: `nachtwinkel-updates/nav-motion/README.md` op de repositoryroot. Dit zegt niets over correcte betalingen of alle bedrijfsflows.

**Status `in-draft`:** afgeronde codepatch met veerbeweging, vloeiende inkeping, opkomende neonknop en kleine iconanimaties. De vijf originele SVG's, labels en paginarouter zijn behouden. Onderbroken animaties, reduced motion, badge en navigatieroutes zijn met de echte appcode in DOM-tests gecontroleerd. Acht controleblokken groen; breedtes zijn gesimuleerde geometrie, geen browserrenderbewijs. Windows-browserbediening leverde onbruikbare venstergeometrie; visuele preview en fysieke iPhone-Safari-test staan nog open. Geen externe publicatie of wijziging van winkelgegevens.

**Volgende stap:** preview beoordelen, de weergave op iPhone controleren en daarna afzonderlijk over publicatie beslissen. Bronvideo en ongewijzigde SHA-256-receipt: `sources/nachtwinkel/nav-reference-2026-12-08.mov` en `.json` → [[sources]].



> **Historische planning 03-08: geparkeerd tot VEYR gelanceerd is** (beslissing 2026-08-03, [[decisions]]). Doel blijft: published vóór ±2 sep 2026 — haalbaarheid herbeoordelen na VEYR-launch ([[goals-2026]]).
> **Mastercontext ingested 2026-08-06**: `sources/nachtwinkel-mastercontext-2026-08-03.md` (v3 aug 2026) — het volledige product-, loyalty- en gameontwerp. Deze pagina is de distillatie; game-detail → [[nachtwinkel-game]].
> **Fase 0-prototype gebouwd 2026-08-06** (op Serhat's expliciete vraag, dezelfde dag): volledig speelbare demo van alle drie lagen in `nachtwinkel-prototype/` op de projectroot (index.html + styles.css + app.js, geen dependencies) — dubbelklik `index.html` of `node server.js` → localhost:8123. NightCoins/coupons gesimuleerd (prototype-regel §12.2); alle aannames in-app onder Profiel → "Over deze demo". Adversarieel gereviewd (20 subagents): 11 bevindingen gefixt, o.a. NC-tegoed-bank tegen capverlies en offline-pad voor achtergrond-gaps.
> **v2 (zelfde dag): gamified UI** met 19 Higgsfield-assets (Recraft V4.1; scène, upgrade-art, mascotte, currencies — in `nachtwinkel-prototype/assets/gen/`), mockup-patronen (HUD-pills, COLLECT, missiekaarten, daily login) en NW-maanlogo uit de vorige app-build. §11.3-verboden (Gems/Energy/24-7/NC-per-sec) bewust NIET overgenomen; economie identiek aan v1.

## In één alinea
Mobiele commerce- en loyalty-app voor de fysieke nachtwinkel (Fraikinstraat 16, 2200 Herentals; eerder geplande uren 18:00–02:00 — actuele uren bij launch nog OPEN (beslissing #13), en "24/7" uit conceptbeelden is géén feit; de app toont altijd de officieel bevestigde uren). Klanten ontdekken en bestellen producten, kiezen levering/afhaling, beheren NightCoins en wisselen coupons in. Mogelijk komt er een optionele game bij (werkbaseline: idle tycoon, genre **niet definitief** → [[nachtwinkel-game]]). Merkgevoel: lokaal, betrouwbaar, premium, donker, warm — NW-logo in zwart/wit/rood.

## Statuslegenda (uit de mastercontext — strikt hanteren)
**VAST** (niet stilzwijgend wijzigen) · **WERKBASELINE** (bruikbaar, nog te testen/balanceren) · **CONCEPT** (idee, geen spec) · **OPEN** (nog te beslissen) · **NIET DOEN** (expliciete grens). Bij tegenspraak: tekst in de mastercontext > conceptbeelden. Inconsistenties nooit stilzwijgend oplossen — melden of vragen.

## Architectuur: drie onafhankelijke lagen — VAST
| Laag | Wat | Status |
|---|---|---|
| **A. Commerce-app** | Producten, bestellen, deals, levering/afhaling, winkelinfo, profiel | VAST |
| **B. Loyaltyplatform** | NightCoins, transacties, missies/check-ins, coupons, fraudepreventie, kassavalidatie — moet ook **zonder game** werken | VAST |
| **C. Engagement/game** | Optioneel; mag gecontroleerd kleine NC-bedragen uitgeven | OPEN qua genre |

**Architectuurregel:** de game vervangen of verwijderen mag nooit NC-saldo, coupons, bestelgeschiedenis of hoofdapp breken.

## Commerce-app (laag A) — kern
- **Doelen (VAST):** snel tonen wat te koop/in promo is · kortst mogelijke bestelflow · lokale levering + afhaling · NC en voordelen zichtbaar · herhaalbezoek zonder dat de game de aankoopflow hindert.
- **Werkbaseline:** mobile-first, zwarte basis; vierkolomsgrid productkaarten (responsief); home met hero/dealbanners en 2+1-formules; deals-pagina; categorieën (dranken, energy, chips, snacks, chocolade, American/Japan candy, noodles, ijs); profiel met saldo/coupons/streak/badges; gratis levering in Herentals vanaf €30 (te bevestigen); POS-integratie gewenst.
- **Navigatie (OPEN):** eerder voorstel `Home · Shop · Game · Rewards · Profiel`; géén twee concurrerende navbalken — checkout altijd bereikbaar.

## NightCoins (laag B) — het loyaltyhart
- **Definitie (VAST):** échte loyaltypunten — accountgebonden, schaars, server-authoritative, niet vrij overdraagbaar, geen crypto, niet uitbetaalbaar als cash, ≠ ShopCash (virtueel gamegeld). Extern framen als "loyalty rewards"/"spelen en sparen", **nooit** "play-to-earn".
- **Verdienen (werkbaseline):** echt — QR-check-in kassa +15 NC (1×/dag), bestelling ≥€20 +30, afhalen +20, Deal van de Week +25. Via game — alleen expliciete, servergevalideerde claims (missies, weekly, mijlpalen, gecapte streak). **Nooit passief NC per seconde** — passief = ShopCash.
- **Game-only caps (richting, OPEN):** ±25–40 NC/dag, ±150–250 NC/week; definitief na marge-/fraude-/cohortsimulatie.
- **Rewardcatalogus (werkbaseline):** €1 korting = 100 NC (min €15) · €2 = 180 (min €25) · gratis levering = 200 (min €30) · blikje = 250 (min €20) · kleine chips = 300 (min €25) · 10% = 400 (max €5) · VIP Deal = 600 (1×/maand). Conceptbeeld-denominatie (1.000+) is **niet leidend**.
- **Couponflow (VAST als principe):** kiezen → voorwaarden tonen → bevestigen → atomaire NC-transactie → unieke QR → server-side kassavalidatie → direct `redeemed`, nooit herbruikbaar. Statussen: active/reserved/redeemed/expired/cancelled + auditlog.

### Harde grenzen — VAST / NIET DOEN
Geen alcohol/tabak/vape/leeftijdsgebonden producten als reward · geen kansmechanisme met echte waarde (geen lootbox, rad, scratchcard, mystery box) · random verrassingen alléén virtueel (ShopCash, boosts, skins, collectibles) · geen betaalde valuta → NC · geen onbeperkte NC-farming (tap/offline/rebirth/emulator/multi-account) · coupons éénmalig, tijdsgebonden en niet stapelbaar tenzij expliciet toegestaan, met duidelijke minimumvoorwaarden (geldigheidsduur zelf OPEN, beslissing #7) · alle echte waarde server-side · geen misleidende timers, valse schaarste of verborgen voorwaarden. Vóór release: worst-case-uitgifte, redemption, breakage, fraude- en margekost per cohort simuleren.

## Tech-richting — WERKBASELINE
React/Next.js + TypeScript + Supabase (auth/db/realtime/config) + Vercel; PWA of webview; geen Unity nodig; HTML/JS-prototype oké voor de core loop. **Prototype** mag localStorage gebruiken; **productie**: alles met echte waarde server-side (NC-ledger met aparte credit/debit-transacties, idempotente claim/redeem-endpoints, server timestamps, rate limits/anomaly detection, geen secrets in de client, remote config + feature flags voor de hele economie). Backenddomeinen: accounts, catalogus/orders, NC-ledger, rewards/eligibility, coupons+redemptionlog, missies/events/config, game saves, offline-earning timestamps, audit/fraudeflags, POS-integratie.

## Fasering — werkbaseline
- **Fase 0 — Conceptvalidatie:** 3 spelrichtingen prototypen (pure idle, collection-first, hybride shopbuilder) en testen met gamers én gewone klanten.
- **Fase 1 — Commerce + loyaltyfundament:** flows, account + NC-ledger, rewardcatalogus, coupons + kassascanner, QR/check-in.
- **Fase 2 — Game-MVP** (indien tycoon/hybride): zie [[nachtwinkel-game]].
- **Fase 3 — Meta/live ops:** album, weekly challenges, events, Reborn Tree, cosmetics.
- **Niet in MVP:** multiplayer/clans, trading, betaalde lootboxes, echte random prijzen, wereldkaart, meerdere premium currencies, leaderboards met echte prijzen.

## Kwaliteitslat (samengevat)
App nuttig zonder game · game leuk zonder NC · loyaltylaag financieel veilig bij extreme spelers · één merkgevoel. KPI's: retentie (D1/D7/D30), missie-completion, NC uitgegeven vs. ingewisseld, couponredemption + extra mandwaarde, marge-effect per cohort — **niet** blind op schermtijd optimaliseren.

> **Bewakingszin:** bouw eerst een uitstekende winkel- en loyalty-app; voeg daar een game aan toe die op zichzelf leuk is, gecontroleerd echte loyaliteit beloont en mensen laat terugkomen zonder hun vertrouwen of de winkelmarge op te offeren.

## ⚠️ Ingest-flags (2026-08-06)
1. **Bestaande basis-app vs. mastercontext:** de wiki wist "basis-app is al ontwikkeld (Codex/ChatGPT)", maar de mastercontext vermeldt die codebase nérgens — onduidelijk of het document greenfield aanneemt of erop voortbouwt. Bij heropstart eerst uitzoeken.
2. **Oude open vraag "spelconcept: wheel/scratch?"** is achterhaald: rad/kras met echte waarde staat nu expliciet op NIET DOEN; werkbaseline is idle tycoon (genre wel nog OPEN).
3. **Bestandsdatum:** het HTML-origineel heeft mtime 16-05-2026 terwijl de inhoud "versie 3 augustus 2026" zegt — inhoudsdatum aangehouden.
4. 14 open productbeslissingen die een AI **niet** zelf mag invullen → §15 van de bron; belangrijkste ook in [[open-questions]].

## Bij heropstart eerst
1. Verhouding bestaande codebase ↔ mastercontext bepalen (flag 1) + codebase reviewen;
2. Resterende interviewvragen ([[open-questions]] § Nachtwinkel);
3. Fase 0-conceptvalidatie plannen (genrekeuze!);
4. Minimale publiceerbare versie definiëren (MVP: commerce + loyalty zonder game? — past bij fasering);
5. Store-eisen checken (Apple/Google review-tijd meenemen).

## Gerelateerd
 [[veyr]] · [[hot]] · bron: `sources/nachtwinkel-mastercontext-2026-08-03.md`
