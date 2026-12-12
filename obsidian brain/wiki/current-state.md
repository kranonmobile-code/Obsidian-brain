---
tags:
  - core
  - current-state
project_id: serhat-second-brain
knowledge_id: core-current-state
type: current-state
status: current
confidence: confirmed
updated: 2026-12-12
verified_at: 2026-12-12T18:55:58+01:00
verified_scopes:
  git_remote: 2026-08-24T08:40:47+02:00
  target_theme: 2026-12-12
  installed_apps: 2026-08-22
  shopify_admin: 2026-08-26T23:24:02Z
  public_storefront: 2026-08-24
  catalog: 2026-08-24
  policies: 2026-08-24
  discounts: 2026-08-24
  channel_publication: 2026-08-24
owner: Serhat
review_after: 2026-08-29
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

## Shopify Admin — `shopify_admin` · hermeten 2026-08-26 23:24Z

| Feit | Gemeten waarde | Status |
|---|---|---|
| Winkel / plan | **veyrjewelry.com** (`nbiae0-3d.myshopify.com`) · EUR · Europe/Brussels · **Advanced** (`shopifyPlus: false`, `partnerDevelopment: false`) | `live-geverifieerd` 26-08 23:24Z |
| Orders / klanten | **1 / 2** | `live-geverifieerd` 26-08 23:24Z |
| **Actieve producten** | **28** | `live-geverifieerd` 26-08 23:24Z |
| Drafts / gearchiveerd | **1 / 0** | `live-geverifieerd` 26-08 23:24Z |
| MAIN-theme | **`204946178382` “Fable + Ambassadors 21-09”** is MAIN (themelijst hermeten 2026-12-12 17:46Z). Het eerdere MAIN `202626138446` staat `UNPUBLISHED`. Wanneer en door wie de wissel gebeurde, staat niet in deze meting | `gepubliceerd` volgens de themelijst; de storefront van dit MAIN is op 12-12 niet visueel of via cart/checkout gecontroleerd |

> [!success] Hermeting 2026-08-26 23:24Z — elke Admin-waarde ongewijzigd sinds 18-08
> Eén `productsCount`/`ordersCount`/`customersCount`/`shop`-query tegen de Admin API. Plan, valuta, tijdzone, 28 actieve producten, 1 draft, 0 gearchiveerd, 1 order en 2 klanten zijn identiek aan de 18-08-snapshot. De cijfers zijn dus niet gedrift; ze dragen nu alleen een verse stempel.

> [!danger] Het plan staat na 17 dagen nog steeds op Advanced
> [[decisions]] legt op 2026-08-09 vast dat het plan naar het goedkopere niveau moest. De hermeting van 26-08 toont **Advanced**, net als op 12-08, 13-08 en 18-08. Dit is een besluit dat al vier metingen lang niet is uitgevoerd, op een maandbudget van circa €1.000. Alleen Serhat kan dit in Shopify Billing omzetten.

> [!warning] `installed_apps` is **niet** hermeten — geen toegang
> `appInstallations` gaf `access denied` op de huidige MCP-token, dus de app-scope blijft bewust op de meting van 22-08 staan en het T2-alarm daarvoor blijft terecht rood. Dit is een toegangsgrens, geen meting. Alleen de Shopify Admin-UI of een token met de juiste scope kan dit sluiten.

## Doeldraft — `target_theme` · quick-add 2026-08-23 19:59Z; statement-only hero 2026-08-24

> [!warning] Deelmeting 2026-12-12 — themelijst en homepage-template van de nieuwste draft
> De waarschuwing en de tabel hieronder zijn de 24-08-stand en zijn voor "actuele werkdraft" achterhaald. Op 12-12 gemeten via de Admin API:
> - de meest recent bijgewerkte draft is **`211644678478` “VEYR AURELIS 3D draft 03-12”**, `UNPUBLISHED`;
> - een kopie `211788628302` is sinds 05-12 niet meer gewijzigd;
> - het MAIN-theme staat in de Shopify Admin-tabel hierboven.
>
> Op die draft kregen zes producten in de Your Signature-rail een 2D-cutout. `templates/index.json` ging van `a2cec098…` naar `99a5c218…`; die md5 is op de server teruggelezen. Status: `in-draft`, niets gepubliceerd. Detail en bewijs: `assets/visuals/veyr-category-rail/README.md`.

> [!warning] MAIN en doeldraft verschillen
> MAIN `202626138446` bevat de oudere Market Takeover/lower-third-hero. Draft `202653794638` bevat inmiddels **zowel** de quick-add-bestsellersectie als de op 24-08 byte-exact teruggelezen statement-only hero. De eerdere fork “hero alleen in MAIN / quick-add alleen in `…638`” is daarmee voor deze twee doelwijzigingen vervangen. Open blijven een volledige remote diff, de expliciete publicatiekeuze en live QA na een eventuele publicatie → [[open-questions]].

| Feit | Gemeten conclusie | Status |
|---|---|---|
| Actuele werkdraft | **`202653794638` “Kopie van Kopie van VEYR scroll-intro draft 21-08”** · `UNPUBLISHED` · `processing: false` · `processingFailed: false` | `in-draft` |
| Bestsellers/quick-add | Vier curated kaarten (Curb Chain 1.8 · Bold Curb 5 · Polished Serpentine Bracelet 1.8 · Diamond Link Bracelet 11) met claimregels uit het owner-register, aparte variantcue, sectie-scoped bottom sheet op de theme-eigen cartflow; `SAVE %`/doorstreepprijs/roterende labels verwijderd; byte-exact teruggelezen, QA op 320/390/768/1280 zonder console-errors | `in-draft` |
| Hero in deze draft | **statement-only (24-08)**: film + uitsluitend `WE'RE TAKING OVER.` (Instrument Serif) en `THE STRONGEST PRESENCE IN THE GAME.` (gespatieerd), onderaan verankerd. Overlay/scrim, eyebrow, SHOP VEYR-CTA, VEYR PROMISE-bar, wordmark en trust strip zijn verwijderd op eigenaarsinstructie | `in-draft` |
| Hero/loader in MAIN `202626138446` | Desktop Market Takeover + Promise Pop-up Bar; mobiel uitsluitend lower-third-reveal; Voltage Bloom + Thinking Orb | `gepubliceerd`; MAIN en live bereikbaarheid zijn bevestigd, maar hero en loader zijn niet volledig visueel live-geverifieerd |
| Open bewijs | volledige remote diff tussen MAIN en draft `202653794638`; fysieke iPhone-Safari-gevoelstest; screenshots van hero en quick-add; expliciete publicatiekeuze; na eventuele publicatie een schone homepage/PDP/cart/checkout-verificatie | open |

Checksums en QA-detail: [[veyr-state-verificatie-2026-08-18-22]]. Er is door Claude-sessies niets gepubliceerd; de publicatie van `202626138446` gebeurde buiten deze sessies om.

## 🚨 Launch-audit — `public_storefront` · `policies` · `discounts` · `channel_publication` · 2026-08-24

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

**Deelmeting 2026-08-23 (kanaalpublicatie):** 9 van 28 actieve producten hebben `publishedAt: null` op het Online Store-kanaal en zijn dus storefront-onzichtbaar met dode PDP's: Round Box Chain 2.5, Paperclip Chain 2, Bar Pendant Chain 58, Curb Bracelet 10, Franco Bracelet 8, Rope Bracelet 6, Gunmetal Box Bracelet 7, Paperclip Bracelet 2 en Hammered Cuff 6. De overige catalogusregels hierboven blijven de 18-08-snapshot.

**Deelmeting 2026-12-10 (kanaalpublicatie, alleen twee ringen):** Serhat heeft opdracht gegeven om **Two-Tone Knot Ring** en **Engraved Scroll Ring** op het Online Store-kanaal te zetten. Dat is via `publishablePublish` gebeurd.

| Wat | Bron | Uitkomst |
|---|---|---|
| Kanaalpublicatie | Admin, `publishedOnPublication` | `true` voor beide |
| Productpagina | Storefront, `/products/<handle>.js` | `200`, beschikbaar, €24,99 |
| Collectie *rings* | Storefront | **5** producten |

Vóór publicatie stonden beide ringen alleen op de kanalen Meta en Copilot. De productteksten bevatten geen waterproof- of hypoallergeen-claim.

De rest van de catalogus en de 9 hierboven genoemde onzichtbare producten zijn **niet** hermeten.

## Routes

- Exact meetbewijs: [[veyr-state-verificatie-2026-08-18-22]]
- Herstel/publicatie: [[veyr-trust-remediation]]
- Bewijsstatus: [[veyr-materiaalbewijs]]
- Onopgeloste feiten: [[open-questions]]
