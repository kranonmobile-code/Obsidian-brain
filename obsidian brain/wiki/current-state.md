---
tags:
  - core
  - current-state
project_id: serhat-second-brain
knowledge_id: core-current-state
type: current-state
status: current
confidence: confirmed
updated: 2026-12-27
verified_at: 2026-12-27T16:22:00+01:00
verified_scopes:
  git_remote: 2026-08-24T08:40:47+02:00
  target_theme: 2026-12-27T12:55:00Z
  installed_apps: 2026-08-22
  shopify_admin: 2026-12-27T13:01:00Z
  public_storefront: 2026-08-24
  catalog: 2026-08-24
  policies: 2026-12-27T15:22:00Z
  discounts: 2026-12-27
  channel_publication: 2026-12-27
owner: Serhat
review_after: 2027-01-03
authority_for:
  - operational-snapshot
  - live-store-state
---

# 📍 CURRENT STATE — wat er nú echt is

> [!danger] Feiten, geen plan
> Lees dit vóór [[hot]]. `verified_at` is alleen de **nieuwste meting ergens** in deze notitie; vertrouw voor een taak op de relevante `verified_scope`. Detailbewijs, checksums en historische vergelijkingen: [[veyr-state-verificatie-2026-08-18-22]].

## Door Serhat verklaard

| Feit | Waarde | Verklaard |
|---|---|---|
| **Retourtermijn** | **14 dagen** | 2026-08-18 |
| **Levertijd** | **maximaal 7 dagen** | 2026-08-18 |
| **Gratis verzending** | EU vanaf **€60** na korting (was €30); de automatische 10 % vanaf €60 blijft | 2026-12-27 |
| **Prijsband** | **€20–40** reguliere collectie | 2026-08-18 |
| **Doelgroep** | beslist; exacte definitie alleen in [[veyr-doelgroep]] | 2026-08-18 |
| **Merkbesturing** | iedere VEYR-opdracht via [[veyr-merkkern]] en eerst *how should it feel?*; hoofdgedachte, volume-as en ongemarkeerd product zijn `beslist`; publiek lexicon blijft `voorstel` | 2026-08-22 |

## Private GitHub-repository — `git_remote` · 2026-08-24 08:40+02:00

> [!success] Eerste remote synchronisatie live geverifieerd
> De private repository `kranonmobile-code/Obsidian-brain` heeft `main` als default branch. De oorspronkelijke GitHub-rootcommit en de lokale baseline zijn zonder force-push via pull request samengebracht. Exacte commit-, tree-, API- en clean-clonebewijzen: [[github-sync-verification-2026-08-24]].

| Feit | Gemeten waarde | Status |
|---|---|---|
| Repository | private · niet gearchiveerd · default branch `main` | `live-geverifieerd` |
| Gesynchroniseerde baseline op `main` | mergecommit `5d1f2f57f1a7c634358342bb9899f3c4b3472666` uit PR [#1](https://github.com/kranonmobile-code/Obsidian-brain/pull/1) is een ancestor van de actuele `main`; beide eerdere rootgeschiedenissen blijven eveneens ancestors. De exacte HEAD is bewust geen zelfreferentieel canoniek feit en moet live worden opgevraagd | `live-geverifieerd` |
| CI en herstel | `Brain health / validate` = `success` op PR-head én mergecommit; een schone remote clone las dezelfde tree en slaagde voor 40/40 routertests, 59 living notes en 437 privacy-geaudite Git-blobs | `live-geverifieerd` |
| Branch protection | GitHub API gaf `403` met de melding dat deze functie voor de private repository een upgrade vereist; `main` is daarom niet technisch beschermd. PR + groene CI blijven een procedurele gate, geen platformafdwinging | `live-geverifieerd` op meetmoment |

## Shopify Admin — `shopify_admin` · hermeten 2026-12-27 13:01Z

| Feit | Gemeten waarde | Status |
|---|---|---|
| Winkel / plan | **veyrjewelry.com** (`nbiae0-3d.myshopify.com`) · EUR · Europe/Brussels · **Basic** (`shopifyPlus: false`, `partnerDevelopment: false`) | `live-geverifieerd` 23-12 |
| Orders / klanten | **1 / 7** | `live-geverifieerd` 23-12 |
| **Actieve producten** | **36** (13 armbanden, 16 kettingen, 5 ringen op de webshop; 2 armbanden niet) | `live-geverifieerd` 23-12 |
| Voorraad kettingen | alle 16 kettingproducten actief, op de webshop, getrackt en **9999** per variant op de eigen locatie (Serhats opdracht 23-12) | `live-geverifieerd` 23-12 |
| MAIN-theme | **`213452915022` “Kopie van Kopie van Kopie van VEYR main draft”** · aangemaakt 2026-12-25 03:25Z, buiten deze sessie gepubliceerd · **toont nog “€30”** (homepage, productpagina, voettekst, FAQ-blok) terwijl het systeem €60 rekent | `live-geverifieerd` 27-12 |
| Verzendtarieven | Europa: gratis vanaf €60, daaronder €4,99; “Faster shipping” €7,25 / €2,99; buiten Europa en Cyprus €17. Nagerekend met 7 proefwagens | `live-geverifieerd` 27-12 |
| Maten en foto's | alle 36 actieve producten noemen een maat of lengte; 122 van 132 varianten hebben hun eigen kleurfoto, de andere 10 hebben één kleur; productteksten, opties en FAQ zijn Engels | `live-geverifieerd` 27-12 |

> [!warning] `installed_apps` is **niet** hermeten — geen toegang
> `appInstallations` gaf `access denied` op de huidige MCP-token, dus de app-scope blijft bewust op de meting van 22-08 staan en het T2-alarm daarvoor blijft terecht rood. Dit is een toegangsgrens, geen meting. Alleen de Shopify Admin-UI of een token met de juiste scope kan dit sluiten.

## Doeldraft — `target_theme` · gemeten 2026-12-27 12:55Z

| Feit | Gemeten conclusie | Status |
|---|---|---|
| Actuele werkdraft | **`213561311566` “Kopie van Kopie van Kopie van Kopie van VEYR ma…”** · `UNPUBLISHED` · aangemaakt 2026-12-26 19:25:12Z · `processing: false` | `in-draft` |
| Gewijzigd op 27-12 (Serhats opdracht) | 35 bestanden, byte-gelijk teruggelezen: €60, Engels, maten, ambassadeursteksten, foto per kleur, voettekst met Legal notice en Contact information. Kern: `sections/veyr-stack-builder.liquid` (`e56d021c…`), `sections/veyr-product-main.liquid` (`c9aae15c…`), `snippets/card-gallery.liquid` (`e0109924…`), `templates/index.json` (`3e7fbd3d…`). Het werk van 22 en 23-12 zit erin. Wat en waarom: [[veyr-store]] | `in-draft` |
| Open bewijs | Serhats oordeel op zijn telefoon; de punten vóór publicatie in [[hot]]; zijn eigen publicatie; daarna een schone live controle | open |

Bron: `assets/visuals/veyr-stack-builder/theme/patches/2026-12-22-draft-213012382030.patch`, `…/2026-12-23-hele-draft-hersteld.patch` en `…/2026-12-27-teambonus-60-euro-maten-engels.patch`. MAIN is niet aangeraakt, niets gepubliceerd.

**Vervangen:** MAIN en doeldraft van 23/24-08 bestaan niet meer. Hun hero, loader, quick-add en checksums staan in [[veyr-state-verificatie-2026-08-18-22]]; die publicatie gebeurde buiten de Claude-sessies om.

## Kortingen en kanaalpublicatie — `discounts` · `channel_publication` · hermeten 2026-12-27 13:01Z

| Feit | Gemeten waarde | Status |
|---|---|---|
| Automatische kortingen, actief | vier: “10% off your order” (vanaf €60), “Free chain with your pendant”, en twee van bundel-apps (interne naam nog Nederlands; de klant ziet Engels) | `live-geverifieerd` 27-12 |
| Kortingscodes, actief | één ambassadeurscode (10 %); werkt sinds 27-12 naast de gratis ketting, de automatische 10 % en gratis verzending | `live-geverifieerd` 27-12 |
| Teambonus ambassadeurs | live met 13 / 30 / 10; 1 ambassadeur actief, 3 aanvragen wachten, 0 commissies, 0 webhooks ontvangen, 0 kostprijzen ingevuld | `live-geverifieerd` 27-12 |
| Koop X, krijg Y | **“Free chain with your pendant”** (`2332141814094`) is `ACTIVE` sinds 2026-12-23 02:45Z, zonder einddatum. Werkt ook in de huidige live winkel. Rekenregels: [[veyr-store]] | `live-geverifieerd` 27-12 |
| Niet op de webshop (`publishedAt: null`) | **2 van 36**: Rope Bracelet 6 en Paperclip Bracelet 2 | `live-geverifieerd` 27-12 |
| Betaalmethoden | kaarten, Bancontact, PayPal, Klarna, Apple Pay, Google Pay en Shop Pay staan aan; **iDEAL niet** | gemeten 23-12 |

Deze tabel vervangt rij 7 van de audit hieronder; van rij 3 is alleen de kortingscode opnieuw bekeken, niet de countdown. **Rij 1 en de `LEGAL_NOTICE`-sjabloon van rij 2 zijn opgelost** (27-12 15:22Z, `live-geverifieerd`): alle zes de policies zijn op Serhats opdracht vervangen door Engelse teksten met herroepingsrecht, modelformulier en €60; gelijk aan `assets/veyr-wetteksten/2026-12-27/`. Automatisch privacybeheer staat uit. **Nog open:** naam, straat, telefoon, KBO, btw en retouradres; Shopify's retourregel staat op 30 dagen. De verzendtekst noemt 5–10 werkdagen, tegenover de verklaarde maximaal 7 dagen.

## 🚨 Launch-audit — `public_storefront` · `policies` · 2026-08-24

> [!danger] De winkel is niet pre-launch, hij is publiek
> `onlineStore.passwordProtection.enabled: false` en `GET https://veyrjewelry.com/` geeft HTTP 200 met de volledige storefront. Alles hieronder is **nu klantzichtbaar**. 35-agent audit met onafhankelijke herverificatie per bevinding; volledige bewijsketen in [[veyr-launch-audit-2026-08-24]].

| # | Gemeten blocker | Bewijs (24-08) | Eigenaarbeslissing |
|---|---|---|---|
| 1 | **Retourbeleid onbruikbaar**: `[jouw e-mailadres]` en `[naam van de collectie invullen]` renderen live; geen herroepingsrecht, geen modelformulier, geen retouradres; voorwaarden "ongebruikt/originele verpakking/wij mogen weigeren" | `shopPolicies.REFUND_POLICY`, `updatedAt == createdAt` 2026-03-17 (nooit bewerkt); live pagina bevestigd | ja |
| 2 | **Geen bedrijfsidentificatie**: geen adres, KBO, btw-nummer of support-e-mail op de storefront; `LEGAL_NOTICE` is sjabloon met `[straat en huisnummer]` en staat niet in de footer | zelfde policyquery; footer uit MAIN-themebron | ja |
| 3 | **Countdown reset per pageload + code `ZAEVR` bestaat niet**: `codeDiscountNodes` = leeg, `codeDiscountNodeByCode("ZAEVR")` = null; sectie draait op `countdown_hours/minutes/seconds` | `veyr_bracelet_promo_H6btjx` in MAIN `templates/index.json` | nee |
| 4 | **Permanente doorstreepprijs op 28/28 producten, 94/94 varianten**; nooit een werkelijk gehanteerde referentieprijs | `products(status:active)`, elke variant `compareAtPrice > price` | ja |
| 5 | **PDP belooft 60-day returns** naast 14 dagen elders; staat pal naast de koopknop | `templates/product.json` MAIN, themeniveau (alle PDP's) | nee |
| 6 | **`Lifelong warranty on every piece`** in de scroll-intro zonder enige garantievoorwaarde | `veyr_scroll_intro.fact_text` in MAIN | nee |
| 7 | **9 van 28 producten niet op het Webshop-kanaal**, wel op het Copilot-kanaal; Chains is bovendien een handmatige collectie | `publishedAt: null` / `onlineStoreUrl: null` | nee |
| 8 | **Levertijdbelofte ≠ realiteit**: vier verschillende beloftes live; de enige echte order werd vanuit China gefulfild | `shopPolicies.SHIPPING_POLICY` + orderhistoriek | ja |

Weerlegd door herverificatie (niet als probleem registreren): de **cookiebanner bestaat wél** en is voor de EER geconfigureerd; de btw-conclusie "int nul btw" hield geen stand (`taxesIncluded: true`) — de echte openstaande vraag is KBO-/btw-registratie zelf; `18K Gold` als variantnaam op 14 producten is `high`, geen blocker; dubbele SKU en zonesindeling zijn `medium`/`low`.

Deze meting dekt storefront, policies, kortingen en kanaalpublicatie op 24-08. Zij zegt niets over betaal-/checkoutinstellingen of `shopify_admin`-tellingen; die blijven op hun oudere scope staan.

## Apps — `installed_apps` · 2026-08-22

**NeuroViz Jewelry AI Retouching** is geïnstalleerd met brede lees-/schrijfrechten voor producten en Shopify Admin, maar niet voor orders, klanten of betalingen. Saldo: **160 credits**; uitgegeven: **€0**. Eén testoutput staat alleen in de app; niets is naar een product geschreven. Beoordeling: [[productfotografie]].

## Publieke storefront — historische vergelijking 18-08 (**geen scope-eigenaar**)

> [!danger] Deze sectie bezit `public_storefront` niet meer
> De scope `public_storefront` heeft één eigenaar: de launch-auditsectie hierboven, gemeten op 24-08. Deze tabel is de 18-08-vergelijking en stond hier als tweede sectie met dezelfde scopenaam, waardoor de instructie "vertrouw op de relevante `verified_scope`" niet uitvoerbaar was. Drie rijen zijn door de 24-08-meting **weerlegd** en staan hieronder als weerlegd gemarkeerd in plaats van verwijderd.

| Klantzichtbare staat op 18-08 | Stand na de meting van 24-08 |
|---|---|
| ~~Geen reviews, sterren, verified-buyerclaim, countdown of valse timer~~ | **weerlegd voor de countdown:** `veyr_bracelet_promo_H6btjx` draait live in MAIN en reset per pageload boven de niet-bestaande code `ZAEVR` (blocker 3). De review-/sterrenclaims blijven wél verwijderd |
| ~~Retourtekst overal 14 dagen~~ | **weerlegd:** elke PDP belooft `60-day returns` naast 14 dagen elders (blocker 5); het retourbeleid zelf is nooit bewerkt (blocker 1) |
| Gratis verzending vanaf €30; levering door Europa | **deels weerlegd:** de shippingpolicy toont `gratis verzending vanaf [bedrag invullen]` terwijl de FAQ €30 noemt; vier tegenstrijdige leverbeloftes (blocker 8) |
| `316L`, water- en corrosieweerstand | **`unverified`** → [[veyr-materiaalbewijs]]; niet hermeten op 24-08 |
| `18K Gold` op 18 producten (copy, 18-08) | **open discrepantie:** de audit van 24-08 telt `18K Gold` als **variantnaam** op 14 producten en classificeert dat als `high`, geen blocker. 18 en 14 kunnen verschillende dingen tellen (copyvermelding versus variantnaam) en zijn met de vault alleen niet te beslechten. Eén hermeting nodig; het getal hoort daarna uitsluitend hier → [[open-questions]] |

## Catalogus — `catalog` · deels hermeten 2026-08-24

> [!warning] Twee meetmomenten in één scope
> De frontmatterstempel `catalog: 2026-08-24` dekt alleen wat op 24-08 werkelijk opnieuw is gemeten: **doorstreepprijs 28/28 producten en 94/94 varianten**, **`publishedAt: null` op 9 van 28**, en **42 afbeeldingen zonder alt-tekst op 6 gepubliceerde producten** — alle drie met bewijs in [[veyr-launch-audit-2026-08-24]]. Alles hieronder zonder eigen datum is de **18-08-snapshot** en is sindsdien niet hermeten.

28/28 producten hadden op 18-08 een hogere `compareAtPrice` (hermeten 24-08: 28/28 producten, 94/94 varianten); 7 producten stonden `taxable: false`; voorraadtracking stond uit op 9; alle varianten waren verkoopbaar; alt-tekst ontbrak bij AURELIS en Curb Chain 1.8 MM — die alt-tekstregel is op 24-08 achterhaald door de bredere meting van 42 afbeeldingen op 6 gepubliceerde producten. De overige waarden in deze alinea zijn 18-08-meetmomentfeiten, geen actuele voorraad- of referentieprijsbewijzen.

**AURELIS Tennis Bracelet — 4 MM:** 12 varianten, SKU overal `null`, `taxable: true`; koppeling tussen het BACL-rapport en deze SKU bleef onbevestigd. Risico geaccepteerd betekent niet opgelost.

## Routes

- Exact meetbewijs: [[veyr-state-verificatie-2026-08-18-22]]
- Herstel/publicatie: [[veyr-trust-remediation]]
- Bewijsstatus: [[veyr-materiaalbewijs]]
- Onopgeloste feiten: [[open-questions]]
