---
tags:
  - core
  - hot
project_id: serhat-second-brain
knowledge_id: core-hot
type: active-plan
status: current
updated: 2026-12-27
fact_carrier: false
owner: Serhat
review_after: 2027-01-03
---

# 🔥 HOT — wat nu speelt

> [!danger] Plan, geen live bewijs
> VEYR is primair. Feiten en scoped freshness: [[current-state]]; merkbesturing: [[veyr-merkkern]]; voorgeschiedenis: [[hot-2026-08-22-pre-merkkern-overhaul]] en [[log]].

## Volgende vijf uitkomsten

1. **Merkkern is beslecht (22-08).** `THE STRONGEST PRESENCE IN THE GAME.` blijft op Serhats keuze als scoped uitzondering in de huidige doeldrafthero; rest: publiek lexicon en uiteindelijke publicatiecopy bepalen → [[veyr-merkkern]] · [[veyr-brand]] · [[open-questions]].
2. **Trust en operatie sluiten:** bewijs/bevoegdheid, prijsanker, retour/levering/support, leverancier/SKU/sample en bedrijf/betaling/belasting in die volgorde → [[veyr-trust-remediation]] · [[veyr-materiaalbewijs]] · [[veyr-prijsarchitectuur]].
3. **De nieuwste draft live zetten — Serhat doet dat zelf, liefst snel:** tot dan zegt de live site “€30” terwijl de checkout €60 vraagt → [[current-state]]. De draft is op 27-12 bijgewerkt en getest → [[veyr-store]]. De zes Engelse wetteksten staan sinds 27-12 live. Eerst (a) de ontbrekende bedrijfsgegevens invullen (`assets/veyr-wetteksten/2026-12-27/ontbreekt-nog.md`) en een testmail naar het supportadres sturen, (b) kijken op zijn eigen telefoon. Daarna de teambonus afmaken in `/pages/veyr-beheer`: webhooks registreren, orders synchroniseren, kostprijzen invullen (`assets/veyr-ambassadors/kostprijs-werklijst-2026-12-27.csv`) en over drie aanvragen beslissen. Overige keuzes: [[open-questions]].
4. **Nieuwe 15s site-intro naar film brengen:** het 12-keyframepakket (9:16, 1080×1920), de Seedance 2.5-prompt, timings en het zwarte aansluitframe zijn klaar. Volgende poort: Serhat beoordeelt eerst de stills; daarna pas genereren in CapCut, op het eerste volledig zwarte frame knippen en het bestaande `REMEMBER US → VEYR → juwelen omhoog`-slot terugplaatsen. Er is nog geen video, theme-inzet of publicatie → [[veyr-visuals]] · [[creatieve-regie]].
5. **AURELIS “Ball Court” kleurselector beoordelen vóór motion:** zeven 4:5-keyframes, de 14s Seedance 2.5-masterprompt, uploadvolgorde, tijdmapping en overdrachtszip staan klaar in `assets/visuals/aurelis-carousel/`. Volgende poort: Serhat beoordeelt eerst productvorm, kleurvolgorde, theatergevoel en zichtbaarheid van de zijballen; daarna pas Seedance genereren. De officiële mark moet in de definitieve video als exact motion-tracked overlay worden vastgezet. Er is nog geen video, sectiecode, theme-inzet of publicatie → [[veyr-visuals]].

## Beslissingen die Serhat nog bezit

| Keuze | Route |
|---|---|
| Welke kerntermen publiek worden en wanneer | [[veyr-merkkern]] · [[open-questions]] |
| Geldig prijsanker houden of vervangen | [[veyr-prijsarchitectuur]] |
| Publicatiehero kiezen en expliciet oudere richting vervangen | [[decisions]] · [[open-questions]] |
| Retourroute en publiek bedrijfsadres | [[veyr-trust-remediation]] · [[open-questions]] |

## Blockers

- 🚨 **De winkel staat publiek open en acht gemeten blockers zijn klantzichtbaar** (audit 24-08): onbruikbaar retourbeleid met live placeholders en zonder herroepingsrecht, geen bedrijfsidentificatie, resettende countdown boven de niet-bestaande code `ZAEVR`, doorstreepprijs op 94/94 varianten, `60-day returns` op elke PDP, `Lifelong warranty` in de intro, 9 producten alleen op het Copilot-kanaal, en vier tegenstrijdige leverbeloftes. **Eerste keuze: wachtwoordpoort aan of vandaag repareren** → [[veyr-launch-audit-2026-08-24]] · [[open-questions]].
- **MAIN en werkdraft zijn sinds augustus vervangen**; welke themes het nu zijn staat uitsluitend in [[current-state]]. De auditpunten van 24-08 zijn op het nieuwe MAIN niet opnieuw gemeten: hermeet ze vóór iemand erop steunt.
- **Rope Bracelet en Paperclip Bracelet staan niet op het Online Store-kanaal** en zijn dus niet bestelbaar; publiceren of bewust laten is een catalogusbeslissing → [[current-state]].
- Levering, retourroute, bedrijfsidentiteit, privacy/cookies, IOSS/btw, betaalsetup en leverancier-/materiaalbewijs zijn operationeel niet gesloten.
- AURELIS zonder leveranciers-SKU is een geaccepteerd risico; de uiteindelijke publicatiehero blijft een open keuze, geen uitvoeringsfeit.

## Publicatiepoort

Theme-publicatie vereist afzonderlijk expliciet akkoord. Daarna volgt een schone live controle van homepage, policies, PDP, cart en checkout; pas die meting mag [[current-state]] als `live-geverifieerd` bijwerken.

## Brein-synchronisatie

De eerste private-GitHubsync is uitgevoerd en live geverifieerd: de oorspronkelijke remote rootcommit en de lokale baseline zijn zonder force-push samengebracht via PR [#1](https://github.com/kranonmobile-code/Obsidian-brain/pull/1), syncmerge `5d1f2f57…` blijft een ancestor van `main`, beide CI-runs waren groen en een schone clone slaagde voor de tracked preflight → [[current-state]] · [[github-sync-verification-2026-08-24]] · [[github-ai-samenwerking]]. De gezondheidspoort is sinds 24-08 platformonafhankelijk: `tools/brain-check.py` is de enige implementatie, de SessionStart-hook is Python en CI draait op `ubuntu-latest`, dus elke AI op elk platform meet hetzelfde → [[brein-architectuur]] · [[decisions]]. **Resterende infrastructuurkeuze:** GitHub weigert branch protection voor deze private repository op het huidige accountniveau, dus `main` is niet technisch beschermd. De regel zelf staat sinds 25-08 niet meer alleen hier maar in `AGENTS.md` onder *Change safety*, waar élke agent hem leest, en `tools/brain-preflight.py` weigert nu mechanisch op de default branch. Aanleiding: een agent las de regel hier en pushte op 25-08 alsnog rechtstreeks naar `main` → [[decisions]] · [[github-ai-samenwerking]]. De reconciliatiebranch blijft remote bestaan en wordt alleen op expliciete verwijderopdracht opgeruimd.
