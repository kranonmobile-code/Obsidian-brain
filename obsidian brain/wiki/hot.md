---
tags:
  - core
  - hot
project_id: serhat-second-brain
knowledge_id: core-hot
type: active-plan
status: current
updated: 2026-09-22
fact_carrier: false
owner: Serhat
review_after: 2026-08-25
---

# 🔥 HOT — wat nu speelt

> [!danger] Plan, geen live bewijs
> VEYR is primair. Feiten en scoped freshness: [[current-state]]; merkbesturing: [[veyr-merkkern]]; voorgeschiedenis: [[hot-2026-08-22-pre-merkkern-overhaul]] en [[log]].

## Volgende uitkomsten

1. **Merkkern is beslecht (22-08).** `THE STRONGEST PRESENCE IN THE GAME.` blijft op Serhats keuze als scoped uitzondering in de huidige doeldrafthero; rest: publiek lexicon en uiteindelijke publicatiecopy bepalen → [[veyr-merkkern]] · [[veyr-brand]] · [[open-questions]].
2. **Trust en operatie sluiten:** bewijs/bevoegdheid, prijsanker, retour/levering/support, leverancier/SKU/sample en bedrijf/betaling/belasting in die volgorde → [[veyr-trust-remediation]] · [[veyr-materiaalbewijs]] · [[veyr-prijsarchitectuur]].
3. **Publicatiekeuze is gemaakt — Fable `203734876494` is sinds 12-09 15:37Z MAIN — nu de live QA sluiten:** volledige visuele, PDP-, cart- en checkout-controle van Fable als MAIN, en de acht launch-blockers van 24-08 hermeten op Fable. De oudere drafts `202653794638` en `202626138446` zijn UNPUBLISHED restanten → [[veyr-store]] · [[veyr-launch-audit-2026-08-24]] · [[current-state]].
4. **Dubbel intro en loadingscherm zijn live weg.** Serhat publiceerde Fable zelf op 12-09; de homepage-HTML van 21-09 toont alleen assetpad `t/31`, nul sporen van de oude intro, de loader en de linkvertraging, en de onskipbare intro. Oorzaak was de localStorage-vlag `veyr:intro:seen:v2` van de oude drie-scene intro plus het loadingscherm in `layout/theme.liquid`; beide zijn eruit. Nog open: visuele, PDP-, cart- en checkout-live-QA → [[current-state]] · [[veyr-store]]. En:
5. **Materiaalsectie én trust-bar beoordelen in de Shopify-preview van Fable.** De trust-bar onder de hero is op 09-09 dichter en sneller gezet: buren van opacity 0,06/0,43 naar 0,55 met blur als dieptecue, drum strakker (desktop buur ±445→±308 px), en een nieuw item elke 2,3 s in plaats van 4,9 s. Daarvoor zijn ook `veyr-hero.liquid` (alleen de snelheidsregelaars) en `templates/index.json` (alleen die twee waarden) aangeraakt → [[veyr-store]]. En: De sectie "Does it go green?" is op 08-09 herontworpen en byte-exact op draft `203734876494` gezet: één gecentreerde kolom, de foto als full-bleed metaalband in plaats van een kaart, rood nog exact één keer, en `EN 1.4404` uit de zichtbare copy omdat een normnummer naast een `unverified` 316L als certificering leest. Getoetst op 390/768/1280/1600 in een lokale reconstructie — **niet** in de Shopify-preview. Volgende poort: Serhat bekijkt de echte preview op zijn iPhone en beslist over de bandcrop en het beeld zelf; de renderbron blijft de zwakste schakel en verdient een echte macrofoto → [[veyr-store]] · [[current-state]].
6. **Productpagina's zijn compacter — Serhat beoordeelt de preview en kiest waar de regels wonen.** Op 10-09 is de verticale lege ruimte op de PDP gemeten in plaats van geschat: 390 px ging van 4.924 naar **4.640 px** hoog en van 534 naar **346 px** lege ruimte ≥12 px, 1280 px van 4.048 naar 3.844 px en van 364 naar 238 px. Van de vier gemarkeerde plekken bleek de vierde — het koopblok — **geen enkel gat ≥12 px** te hebben; daar is alleen aangetrokken. De regels staan bewust in een apart `assets/veyr-pdp-compact.css` (3 kB) omdat `sections/veyr-product-main.liquid` met 60 kB tegen Shopify's sectielimiet zit. Poort: Serhat bekijkt de echte preview op zijn iPhone en zegt of het compact genoeg is; daarna kan ik de regels desgewenst in de sectie zelf zetten → [[veyr-store]] · [[current-state]].
7. **De zwarte doos rond het intrologo is weg — en de echte oorzaak zit in de film.** Serhat zag een zichtbare zachte zwarte rechthoek achter het embleem in de kettingscene. Het PNG bleek al volledig transparant (84,8 % alpha 0); de plaat zat in `veyr-oi.css` en dekt bewust het **AI-getekende embleem dat in de film zelf staat** af. De ellips stond op `farthest-corner`, was op het midden van elke elementrand nog ~55 % zwart en werd daar hard afgesneden. Nu `closest-side` plus een hogere plaat: alphasprong over de rand van 0,49 naar ≤0,014 op vijf breedtes. Poort: Serhat bekijkt de intro op zijn iPhone. **Openstaand aan de bron:** zolang de film een vreemd embleem bevat blijft er een plaat nodig; een nieuwe kettingscene zonder embleem maakt die overbodig → [[veyr-store]] · [[veyr-visuals]].
8. **De intro vraagt nu duidelijk om een veeg en valt niet meer stil.** Serhat: de `SWIPE UP`-tekst was niet duidelijk genoeg en de film pauzeerde op het zwarte gat. Oorzaak: de navigatie liep per filmscene terwijl er maar vier tekstkaarten zijn, dus scene 3 en 5 waren haltes zonder boodschap; de aanwijzing verdween bovendien al na 22 % van de intro. Nu leidt `veyr-oi.js` de haltes af uit de `data-k` van de beats (0,1,2,4,6) — **vier vegen in plaats van zes** — en is de aanwijzing een hand die omhoog veegt, met chevrons, een contactrimpel en een lichtveeg langs de onderrand, zichtbaar tot de eindkaart. **12-09 erbij:** de landing was niet te volgen omdat de demping er even lang over deed ongeacht de afstand — de sprong door het zwarte gat speelde op 9,0×. Met een plafond in filmseconden per seconde is dat 1,8× geworden, en de schuifregelaar `Landingssnelheid` (standaard 2,4) staat nu in de sectie zodat Serhat het gevoel zelf kan bijstellen. **12-09 ook:** de intro is op Serhats verzoek onskipbaar gemaakt. Er waren drie uitgangen — de skip-knop, Escape, en een eindkaartknop die onzichtbaar al met de tabtoets aan te klikken was; alle drie dicht op de laatste na, die nu pas telt als die kaart in beeld staat. Poort: Serhat bekijkt de intro op zijn iPhone, zegt of het gebaar vanzelf spreekt en of het tempo nu klopt → [[veyr-store]] · [[current-state]].
9. **Nieuwe 15s site-intro naar film brengen:** het 12-keyframepakket (9:16, 1080×1920), de Seedance 2.5-prompt, timings en het zwarte aansluitframe zijn klaar. Volgende poort: Serhat beoordeelt eerst de stills; daarna pas genereren in CapCut, op het eerste volledig zwarte frame knippen en het bestaande `REMEMBER US → VEYR → juwelen omhoog`-slot terugplaatsen. Er is nog geen video, theme-inzet of publicatie → [[veyr-visuals]] · [[creatieve-regie]].
10. **AURELIS “Ball Court” kleurselector beoordelen vóór motion:** zeven 4:5-keyframes, de 14s Seedance 2.5-masterprompt, uploadvolgorde, tijdmapping en overdrachtszip staan klaar in `assets/visuals/aurelis-carousel/`. Volgende poort: Serhat beoordeelt eerst productvorm, kleurvolgorde, theatergevoel en zichtbaarheid van de zijballen; daarna pas Seedance genereren. De officiële mark moet in de definitieve video als exact motion-tracked overlay worden vastgezet. Er is nog geen video, sectiecode, theme-inzet of publicatie → [[veyr-visuals]].

11. **Ambassadorprogramma staat live op de winkel; alleen de Shopify-koppeling ontbreekt.** Drie pagina's op veyrjewelry.com: aanmelden (`/pages/ambassadors`), het dashboard van een ambassador (`/pages/ambassador-dashboard?k=<token>`) en Serhats beheer (`/pages/veyr-beheer`). Ze staan in het body-veld van de pagina, niet in het thema, omdat Supabase geen HTML mag serveren op zijn eigen domein; de functies leveren alleen data. Alles is op 22-09 in een echte browser doorlopen en de testdata is gewist. **Koppeling staat sinds 25-09 groen** (Serhat heeft de app vrijgegeven, geïnstalleerd en Klant-ID + Geheim ingevuld; verbinding en webhook-ondertekening allebei ✓). Daarna bleef "Goedkeuren + code maken" hangen op twee Shopify-velden die een winkel zonder abonnementen weigert; dat is in v6 gefixt en live bewezen. **Open, alleen Serhat:** (a) opnieuw op **Goedkeuren + code maken** klikken bij de openstaande aanvraag; **26-09:** op draft `204946178382` staat nu ook een homepagesectie die naar `/pages/ambassadors` doorverwijst — kop "No logo on the piece. Your name on the code.", tussen de categorieën en de FAQ. Staat op de draft, is **niet gepubliceerd**; publiceren blijft een aparte beslissing van Serhat, en bij publicatie wordt de 10% op de homepage publiek terwijl de programmaregels nog `voorstel` zijn. Stappen → [[veyr-ambassadors]] · `veyr-ambassadors/README.md`.


## 🔴 Hermeting 11-11 — de stand is: geen publiek, geen verkoop

Na 6,5 week stilte opnieuw gemeten. Dit verdringt alles wat hieronder staat.

1. **Het verkeer stort in en er is nooit een tweede order geweest.** 142 → 711 → 318 → **61** → **13** sessies per maand (juli t/m 11 november). Eén order ooit: `#1001` op 07-08, € 27,88. Van 1.245 sessies in 120 dagen kwamen er **13 van alle social samen** en 39 van Google; de rest is `direct` en is vrijwel zeker Serhat plus de bouwsessies → [[current-state]].
2. **Dit is geen conversieprobleem maar een bereikprobleem.** Met enkele tientallen echte bezoekers per maand is de conversie niet gemeten, alleen afwezig. Site-optimalisatie vóór bereik herhaalt de afgelopen drie maanden.
3. **De plannen bestaan al en zijn nooit uitgevoerd.** [[veyr-bereikplan]] (18-08), [[veyr-contentformule]] (19-08) en [[veyr-growth]] (22-08) staan alle drie nog op `voorstel`. Er is geen vierde plan nodig; er is uitvoering nodig.
4. **Ambassadors is het enige kanaal dat wérkt zonder publiek**, want het leent dat van anderen. Het staat live en werkt — maar er is nog nul ambassador behalve Serhat zelf.
5. 🚨 **Stille storing: er is geen enkele webhook geregistreerd.** `webhookSubscriptions` is leeg. Code `SERHAT10` is ACTIVE, maar een order ermee registreert **nul commissie** en niemand merkt het. Eén klik bij *Koppeling → Webhooks registreren* lost het op → [[veyr-ambassadors]].
6. **9 actieve producten zijn onzichtbaar** (geen `onlineStoreUrl`): Bar Pendant, Curb Bracelet 10, Franco 8, Gunmetal Box 7, Hammered Cuff 6, Paperclip Bracelet + Chain, Rope 6, Round Box 2.5. Onveranderd sinds de audit van 24-08 — bijna een derde van de catalogus.
7. **De intro kost meetbaar.** Een eerste mobiel bezoek haalt **32,8 MB binnen waarvan 29,6 MB video**, de scroll staat vergrendeld (`veyr-oi-lock`, `body{overflow:hidden}`) en het eerste scherm toont "SWIPE UP!" zonder juweel of product. Dát de intro er is en onskipbaar is, is Serhats beslissing van 12-09 en blijft staan; de 30 MB en de vergrendeling voor bezoekers die vanaf een ambassadorlink of social binnenkomen zijn dat niet.
8. **Twee oude blockers zijn wél weg:** `ZAEVR` staat alleen nog in een bestandsnaam, en er loopt geen countdown meer (alle `countdown_end` leeg).
9. Onbekend: theme `206910947662` "VEYR optimization review 15-10" — op 15-10 aangemaakt en binnen 16 minuten voor het laatst aangeraakt. Van Serhat? Een bureau? Een app? **Vraag open.**

## Beslissingen die Serhat nog bezit

| Keuze | Route |
|---|---|
| Welke kerntermen publiek worden en wanneer | [[veyr-merkkern]] · [[open-questions]] |
| Geldig prijsanker houden of vervangen | [[veyr-prijsarchitectuur]] |
| Publicatiehero kiezen en expliciet oudere richting vervangen | [[decisions]] · [[open-questions]] |
| Retourroute en publiek bedrijfsadres | [[veyr-trust-remediation]] · [[open-questions]] |

## Blockers

- 🚨 **De winkel staat publiek open en acht gemeten blockers zijn klantzichtbaar** (audit 24-08): onbruikbaar retourbeleid met live placeholders en zonder herroepingsrecht, geen bedrijfsidentificatie, resettende countdown boven de niet-bestaande code `ZAEVR`, doorstreepprijs op 94/94 varianten, `60-day returns` op elke PDP, `Lifelong warranty` in de intro, 9 producten alleen op het Copilot-kanaal, en vier tegenstrijdige leverbeloftes. **Eerste keuze: wachtwoordpoort aan of vandaag repareren** → [[veyr-launch-audit-2026-08-24]] · [[open-questions]].
- **Fable `203734876494` staat sinds 12-09 15:37Z live als MAIN** (door Serhat gepubliceerd, buiten de sessies om). De homepage-HTML is op 21-09 hermeten en schoon (geen dubbel intro, geen loader); visuele, PDP-, cart- en checkout-live-QA van Fable ontbreekt nog, en de acht launch-blockers van 24-08 zijn niet opnieuw gemeten op Fable.
- **Theme-divergentie is beslecht door de publicatie van Fable:** `202653794638` en `202626138446` zijn UNPUBLISHED restanten; alleen nog beslissen of ze weg mogen (Serhat, in de theme-editor). Werkdraft voor nieuwe wijzigingen: `204946178382` "Fable + Ambassadors 21-09" — MAIN is via de MCP niet beschrijfbaar.
- 🆕 **De werkdraft is verschoven en de vault liep achter.** De nieuwste draft is `203734876494` "Fable " (aangemaakt 04-09), niet `202653794638`. Alles wat sinds 04-09 in Fable is gebouwd stond tot 08-09 nergens in de vault; alleen de materiaalsectie is nu gemeten en gedocumenteerd → [[current-state]] · [[veyr-store]]. Sinds 12-09 is Fable zelf MAIN; de publicatiekeuze is daarmee door Serhat gemaakt. Nog nodig: de rest van Fable inventariseren, want alleen de op naam gemeten bestanden staan in [[current-state]].
- **Opruimen in de Fable-draft:** het tijdelijke Files-bestand `veyr-material-v2.txt` is op 09-09 door Claude verwijderd (`fileDelete` is niet geblokkeerd). Wat alleen Serhat kan opruimen zijn **themebestanden**: `themeFilesDelete` wordt door de MCP-veiligheidspolicy op naam geweigerd, ook mét toestemming. Dood maar nog aanwezig: de loaderbestanden, de oude-introbestanden en enkele probes (`veyr-write-test`, `veyr-write-probe`, `veyr-upsert-probe`, `veyr-mf-probe2`, `veyr-abc-probe.txt`, `veyr-mf-v3`). Puur cosmetisch: niets laadt ze nog.
- **Ambassadorprogramma: de koppeling staat, de webhooks nog niet.** Klant-ID en Geheim zijn op 25-09 ingevuld en de verbinding is groen; `orders/paid`, `refunds/create` en `orders/cancelled` staan nog op ✗ tot Serhat op "Webhooks registreren" klikt. Zonder die drie komt er geen commissie binnen → [[veyr-ambassadors]].
- **9 actieve producten niet op het Online Store-kanaal gepubliceerd** (o.a. Rope Bracelet, Hammered Cuff, Paperclip-lijn): dode PDP's; publiceren of bewust laten is een catalogusbeslissing → [[current-state]].
- `shopify_admin` blijft de oudere 18-08-snapshot. De launchaudit heeft op 24-08 `public_storefront`, policies, kortingen, kanaalpublicatie en delen van de catalogus hermeten, maar niet checkout-/betaalinstellingen of de volledige Admin-tellingen. Hermeet alleen de scope waarop een volgende taak werkelijk steunt.
- Levering, retourroute, bedrijfsidentiteit, privacy/cookies, IOSS/btw, betaalsetup en leverancier-/materiaalbewijs zijn operationeel niet gesloten.
- AURELIS zonder leveranciers-SKU is een geaccepteerd risico; de uiteindelijke publicatiehero blijft een open keuze, geen uitvoeringsfeit.

## Publicatiepoort

Theme-publicatie vereist afzonderlijk expliciet akkoord. Daarna volgt een schone live controle van homepage, policies, PDP, cart en checkout; pas die meting mag [[current-state]] als `live-geverifieerd` bijwerken.

## Brein-synchronisatie

De outer root en het portable Git-/multi-AI-harness zijn lokaal aangemaakt → [[github-ai-samenwerking]]. **Blocker:** de private GitHub-remote bevat volgens Serhats screenshot al één commit, maar deze machine/GitHub App heeft nog geen repositorycredential/toegang. Eerst authenticeren, dan fetch + inhoudelijk reconciliëren; nooit force-pushen. Tot die stap is de kennis lokaal geversioneerd maar niet remote gesynchroniseerd.
