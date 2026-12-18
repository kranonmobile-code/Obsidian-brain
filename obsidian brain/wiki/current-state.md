---
tags:
  - core
  - current-state
project_id: serhat-second-brain
knowledge_id: core-current-state
type: current-state
status: current
confidence: confirmed
updated: 2026-12-18
verified_at: 2026-12-18T21:13:54+01:00
verified_scopes:
  git_remote: 2026-08-24T08:40:47+02:00
  target_theme: 2026-12-18T19:33:25Z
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
| MAIN-theme | **`211644678478` “VEYR main draft”** · `MAIN` · laatst gewijzigd 2026-12-13 23:56:15Z. Daarmee staan de wijzigingen van 13-12 (AURELIS-zonsverloop, signature-rail) live. De vorige MAIN `204946178382` “Fable + Ambassadors 21-09” is nu `UNPUBLISHED` | `gepubliceerd`; rol hermeten 2026-12-14 00:42Z, live storefront niet visueel geverifieerd |

> [!success] Hermeting 2026-08-26 23:24Z — elke Admin-waarde ongewijzigd sinds 18-08
> Eén `productsCount`/`ordersCount`/`customersCount`/`shop`-query tegen de Admin API. Plan, valuta, tijdzone, 28 actieve producten, 1 draft, 0 gearchiveerd, 1 order en 2 klanten zijn identiek aan de 18-08-snapshot. De cijfers zijn dus niet gedrift; ze dragen nu alleen een verse stempel.

> [!danger] Het plan staat na 17 dagen nog steeds op Advanced
> [[decisions]] legt op 2026-08-09 vast dat het plan naar het goedkopere niveau moest. De hermeting van 26-08 toont **Advanced**, net als op 12-08, 13-08 en 18-08. Dit is een besluit dat al vier metingen lang niet is uitgevoerd, op een maandbudget van circa €1.000. Alleen Serhat kan dit in Shopify Billing omzetten.

> [!warning] `installed_apps` is **niet** hermeten — geen toegang
> `appInstallations` gaf `access denied` op de huidige MCP-token, dus de app-scope blijft bewust op de meting van 22-08 staan en het T2-alarm daarvoor blijft terecht rood. Dit is een toegangsgrens, geen meting. Alleen de Shopify Admin-UI of een token met de juiste scope kan dit sluiten.

## Doeldraft — `target_theme` · hermeten 2026-12-16 12:05Z

| Feit | Gemeten conclusie | Status |
|---|---|---|
| Actuele werkdraft | **`212485275982` “Kopie van VEYR main draft”** · `UNPUBLISHED` · aangemaakt 2026-12-14 00:26Z als kopie van de huidige MAIN | `in-draft` |
| Gewijzigd op 14-12 (Serhats opdracht) | Intro: “You found us!” en “It’s time!” staan in de lucht bovenaan (top 21% en 15,5% in plaats van 68% en 73%); AURELIS: “L’Original” ruim anderhalf keer zo groot. `sections/veyr-scroll-intro.liquid` (`45109b6c…`) en `assets/veyr-aurelis-3d.css` (`15cb3d39…`) byte-exact teruggelezen; vooraf waren beide ongewijzigd sinds de kopie. Headless QA op 393×680 en 1440×900 | `in-draft` |
| Gewijzigd op 16-12 (Serhats opdracht) | `/pages/ambassadors` toont in deze draft de ambassadeurssectie in plaats van de paginabody: 13 % marge, doorverwijsuitleg (30 % · 10 %), veld “Referred by an ambassador?” dat zich via `?ref=CODE` invult, dashboardlink na aanmelden. `sections/veyr-ambassador.liquid` (`e414e477…`), `templates/page.json` (`93bb85e7…`), `sections/main-page.liquid` (`2fd35ab7…`) byte-exact teruggelezen 12:05Z; vooraf gelijk aan de kopie. Preview 393 en 1440 px: sectie zichtbaar, oude body weg, geen horizontale overloop; verzending met onderschept netwerk stuurt `sponsor_code`; `/pages/ambassador-dashboard` ongewijzigd. MAIN `updatedAt` blijft 2026-12-13 23:56:15Z | `in-draft` |
| Gewijzigd op 16-12 (Serhats opdracht, AURELIS-sluiting) | De 3D-sluiting is opnieuw gebouwd naar Serhats foto's en video van 16-12. Nieuw: twee kastjes, een gepolijste klep met scharnierrol, een naad met knokkels, en pennen. Stenen en zettingen zijn byte-identiek aan v5. In de draft: GLB `veyr-aurelis-link-v6.glb`, bundel `veyr-aurelis-3d-bundle-v17.js` en 40 posters `…-v17.webp`, alle READY; GLB en bundel zijn op de CDN byte-gelijk aan de build. `templates/index.json` ging van `58df3660…` naar `d9bbbc73…` (alleen GLB, bundel en posters) en is teruggelezen om 13:31Z. Preview op 393 en 1280 px: tier A, live, nieuwe bestanden geladen, geen consolefouten. MAIN `updatedAt` blijft 2026-12-13 23:56:15Z | `in-draft` |
| Gewijzigd op 17-12 (Serhats opdrachten: “die sluiting is fout, het is 1 kant die de andere omringt”; palmen en rotsen mooier; “de onderkant van de achtergrondfoto komt niet overeen met waar het water begint”; 18-12: water vanachter als de spiegeling van de maanondergang, palmen en rotsen op mobiel naar het midden; 18-12 later: “Die maan weerkaatsing is iets te licht kleurig, mag wat donkerder” en over de sluiting “Het is 1 lang stuk verbonden aan 1 kant, die gaat dan onderdoor de andere kant en langs boven weer verbinden met zijn eigen deel”; 18-12 middag: “kan je die palmbomen en Rotsen cooler maken? Realistischer” en “Dat eerste lengtestuk van de clasp is gevuld. Een dun plaatje, niet zo 2 koordjes”; 18-12 namiddag: “Die begin lengte van die clasp … is nu zo slalom/niet recht … en die moet eigenlijk ook recht zijn zoals het eind deel”; 18-12 avond: “die sale ends mag weg en op die plek mag een mooie vak voor de kleur naam die is geselecteerd” en “die open clasp knop opvallender maken. Zodat hij harder te zien is en op een Betere plek”) | Sluiting v12 (model `sluiting_v12.py` bovenop `sluiting_v11.py`; baan van v10): twee open ramen; de klep ligt dicht verzonken tussen de rails van beide ramen, met klinknagel in raam A en lip in raam B. Het lange stuk is een dun, gevuld en recht plaatje (v10: twee draadjes; v11 had een knik) dat met een lus om de dwarsbalk van B hangt en in één rechte lijn schuin ONDER de dwarsbalk van A door naar twee knokkels aan de klinknagel loopt; daarvoor begint die dwarsbalk van A onderaan hoger (0,13 d in plaats van 0; bovenkant en bovenaanzicht gelijk); de klep gaat bovenlangs terug en haakt in B. Openen: klep ~100° omhoog, dan rijgt het lange stuk uit (B kantelt om zijn verre einde, klinknagel en klep zakken door raam A en glijden onder de dwarsbalk door) en gaat B met draad en klep weg; sluiten is dezelfde baan terug met klik. Baan botsingsvrij nagerekend in 401 standen (zijaanzicht, `check/kin_v24.py`); het plaatje over de volle breedte ook tegen de klep (`check/kin_plaat_v25.py`, 0 botsingen); het rechte plaatje tegen de kastjes en de klep over de hele animatie (`check/kin_recht_v26.py`, 0 botsingen vanaf 0,11 d). Klinknagel, lus, klep en animatie zijn gelijk aan v11. Knop “Open clasp / Close clasp”; sinds v24 (18-12 avond) groot met gouden rand, vaste gouden gloed en een lichtstreep die erover glijdt (open: karmijn), vaste breedte, en samen met 360° gecentreerd onder de lus: mobiel boven de maatrij (onder 360 px lager en 36 px hoog, zodat hij onder het draaivlak blijft), desktop onderaan. De aftelklok “Sale ends … ” is weg; op die plek (mobiel op de maatrij naast 19 CM tot de rechterrand, desktop gecentreerd onder het prijskaartje) staat een kleurvak met een steentje in de metaal- en steenkleur van de gekozen swatch, “Colorway” en de kleurnaam; op desktop staat de kleurnaam niet meer ook boven de swatches. De einddatum (`sale_ends` 2027-06-21) zet DEAL en de doorstreepte prijs nog stil uit, in Liquid en in de boot (elke minuut); de instelling `sale_label` is uit het schema en uit `templates/index.json`. De doorstreepte prijs komt nog steeds alleen uit Shopify (zie de AURELIS-deelmeting onder Catalogus). Decor (atlas v9, `decor_render_v9.py`): realistische kokospalmen met losse, afhangende blaadjes, gladde geringde stam, kokosnoten en dode bladen, en afgeronde verweerde keien met natte voet; zelfde plaatsing als atlas v7. Lucht met maanfoto. Horizon (bundel v19): het water begint op de onderrand van de foto, zonder band van gespiegelde foto ertussen, en de rotsen spiegelen in het water. Water: het verre water spiegelt de maanondergang in de kleuren van de foto (karmijn en kastanje, dan pruim); in bundel v21 donkerder en dieper rood (gedempte maangloed en spiegeling onder de rand, glinsterspoor zwakker, het gele zonnepad onder de maan grotendeels weg); vanaf het midden het ongewijzigde lila-grijs en leisteen vooraan. Mobiel: beide rotspartijen met palm ~0,14 naar binnen; desktop ongewijzigd. Stenen en zettingen byte-identiek aan v5. In Files, alle READY: GLB `veyr-aurelis-link-v12.glb` (`2e660dd0…`; alleen het lange stuk en kastje A verschillen van v11), bundel `veyr-aurelis-3d-bundle-v22.js` (`74516a56…`), rotsen `…-v9.webp`, `veyr-aurelis-lucht-maan-v1.webp`, 40 posters `…-v23.webp`; GLB en bundel op de CDN byte-gelijk aan de build, de webp's pixelgelijk van maat en alfa (de CDN codeert ze opnieuw). Vlak voor elke push hermeten (draft ongewijzigd door anderen). Teruggelezen (v24): `templates/index.json` `f02aac36…` (2026-12-18 19:24:05Z; van `ebbfcea1…`, alleen `sale_label` weg), `sections/veyr-aurelis-3d.liquid` `89eb8d02…`, `assets/veyr-aurelis-3d-boot.js` `67d4cf5f…` (19:24:04Z), `assets/veyr-aurelis-3d.css` `68df38f4…` (19:33:25Z). Headless Chrome op 320, 360 en 393 px en op 1024 en 1280 px (intro-overlay en cookiebanner alleen in de testbrowser verborgen, niet geaccepteerd): tier A, bundel v22, GLB v12 en rotsatlas v9 geladen, knop opent en sluit, open hangt het plaatje recht, geen aftelklok en geen “sale ends”-tekst meer, alle tien kleurnamen passen in het kleurvak, geen overlap tussen kleurvak, maten, knoppen, kleurbalk en kaartje, op mobiel geen overlap met het draaivlak, geen consolefouten. Twee reviewers (logica, layout) vonden vier kleine punten (geanimeerde schaduw, verspringen bij Open/Close, balk in het draaivlak onder 341 px, indrukeffect met een muis); alle vier verholpen en opnieuw gemeten. Niet getest op een echte telefoon. MAIN `updatedAt` blijft 2026-12-13 23:56:15Z | `in-draft` |
| Open bewijs | Serhats blik op een echte telefoon; publicatiekeuze; de draft pas publiceren nadat de teambonus-backend live is → [[veyr-ambassadeurs]] | open |

Bron: `assets/visuals/veyr-category-rail/theme/patches/2026-12-14-draft-212485275982.patch`, `…/2026-12-16-draft-212485275982-ambassadors.patch` `assets/visuals/aurelis-3d/theme/patches/2026-12-16-draft-212485275982-sluiting-v6.patch` `…/2026-12-17-draft-212485275982-sluiting-v9.patch` en `…/2026-12-17-draft-212485275982-horizon-v19.patch` en `…/2026-12-18-draft-212485275982-maanwater-v20.patch` en `…/2026-12-18-draft-212485275982-maan-sluiting-v21.patch` en `…/2026-12-18-draft-212485275982-plaat-decor-v22.patch` en `…/2026-12-18-draft-212485275982-plaat-recht-v23.patch`. Niets gepubliceerd.

### Historisch — werkdraft van 2026-12-13, inmiddels MAIN

| Feit | Gemeten conclusie | Status |
|---|---|---|
| Werkdraft van 13-12 | **`211644678478` “VEYR main draft”** · toen `UNPUBLISHED`, sinds 2026-12-13 23:56Z `MAIN` | vervangen door publicatie |
| Gewijzigd op 13-12 (Serhats opdracht) | AURELIS-3D-water: zonsverloop + zwarte uitloop (bundle `veyr-aurelis-3d-bundle-v16.js`); signature-rail: mist uit, vier nieuwe 2D-juwelen, mobiel thumbnailrail onderaan op de steen, grotere add-to-cart en details-tikzone, vaste kaarthoogte. Drie themebestanden byte-exact teruggelezen (`checksumMd5` = lokaal), bundle-md5 op de CDN = build; headless QA op 393 en 1440 zonder console-errors | `in-draft` |
| Open bewijs | Serhats beoordeling op een echte telefoon; volledige diff MAIN ↔ draft; expliciete publicatiekeuze; na publicatie een schone live controle | open |

Bron en checksums: `assets/visuals/veyr-category-rail/theme/patches/2026-12-13-draft-211644678478.patch`; watercode: `assets/visuals/aurelis-3d/web/patches/v18-zonsverloop-water.patch`. Niets gepubliceerd.

### Historisch — doeldraft van 2026-08-23/24 (niet hermeten; draft-ID vervangen)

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

**Deelmeting 2026-12-18 (alleen AURELIS, Admin GraphQL):** 20 varianten (10 kleuren × 17/19 CM), alle €39,99. Rond 19:10Z had `compareAtPrice` €89,99 op 12 varianten en was leeg op 8 (Silver-tone / Royal Blue; Gold-tone / Black, Red, Green; telkens beide maten). Op Serhats beslissing kregen die 8 om 20:12:52Z ook €89,99 (`productVariantsBulkUpdate`, geen userErrors; teruggelezen: **20/20 varianten €39,99 met `compareAtPrice` €89,99**). Dit is productdata en geldt meteen in de live winkel. In de draft toont het kaartje nu bij alle tien kleuren €89,99 doorgestreept (headless 393 px, elke kleur aangeklikt). Juridisch risico (art. VI.18 WER) bewust aanvaard → [[decisions]] · [[veyr-prijsarchitectuur]]. De productstempel `updatedAt` stond vlak ervoor al op 19:58:57Z, door een wijziging die niet van deze sessie komt; de varianten waren toen ongewijzigd. De rest van de catalogus is niet hermeten.

**Deelmeting 2026-08-23 (kanaalpublicatie):** 9 van 28 actieve producten hebben `publishedAt: null` op het Online Store-kanaal en zijn dus storefront-onzichtbaar met dode PDP's: Round Box Chain 2.5, Paperclip Chain 2, Bar Pendant Chain 58, Curb Bracelet 10, Franco Bracelet 8, Rope Bracelet 6, Gunmetal Box Bracelet 7, Paperclip Bracelet 2 en Hammered Cuff 6. De overige catalogusregels hierboven blijven de 18-08-snapshot.

## Routes

- Exact meetbewijs: [[veyr-state-verificatie-2026-08-18-22]]
- Herstel/publicatie: [[veyr-trust-remediation]]
- Bewijsstatus: [[veyr-materiaalbewijs]]
- Onopgeloste feiten: [[open-questions]]
