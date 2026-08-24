---
tags: [veyr, store, seo]
project_id: serhat-second-brain
knowledge_id: veyr-product-seo
type: procedure
status: current
updated: 2026-08-24
fact_carrier: false
lookup: true
owner: Serhat
authority_for:
  - product-seo-principles
---

# 🔎 VEYR — Product-SEO & catalogus-optimalisatie

> De toenmalige productcatalogus is geanalyseerd en geoptimaliseerd op **2026-08-12** (16 actieve producten + 2 set-drafts; lege draft overgeslagen). Uitvoering via Shopify MCP (GraphQL, controle-query achteraf). De back-up van die oude staat blijft als restricted-local-recoverybron `shopify-products-backup-2026-08-12` buiten Git; [[sources]] registreert hem. De SEO- en copyprincipes hieronder zijn herbruikbaar; historische voorraad-, publicatie- en productaantallen zijn géén toekomstige standaard. Voor actuele feiten wint [[current-state]].

> [!important] Actuele claimroute — vervangt de oude blanketregel
> De verwijderingen hieronder zijn uitvoeringshistorie van 12-08. Sinds Serhats besluit van 22-08 mag alleen de exacte risicocopy uit [[veyr-brand]] worden voorgesteld zonder nieuw SKU-bewijs. Dat is publicatiecopybeleid, geen promotie naar `verified`; bewijswaarheid blijft bij [[veyr-materiaalbewijs]] en een theme publiceren blijft een aparte bevoegdheid.

## Kritieke fixes (verkoop-blokkerend — gevonden én opgelost)
1. **5 "actieve" producten stonden op géén enkel verkoopkanaal gepubliceerd** (Bold Curb Chain, Anchor Link, Diamond Link, Shadow Link, Edge Cuff). De activatie van 09-08 zette alleen status ACTIVE — kanaalpublicatie ontbrak, dus onzichtbaar op site én social. → Gepubliceerd op alle 6 kanalen (Webshop, POS, Shop, Inbox, TikTok, Snapchat Ads). PDP's geverifieerd live (HTTP 200).
2. **Historische workaround:** alle 8 nieuwe producten + 2 sets stonden op voorraad 0 met policy DENY en werden toen op 9999 gezet. **Niet herhalen als catalogusstandaard:** nieuwe producten vereisen een echte voorraadbron of een expliciet bevestigde fulfilment-/oversellpolicy; 9999 is geen bewijs van beschikbaarheid.

## Trust-fixes (per beslissing 2026-08-03: geen niet-onderbouwde claims)
- Variantlabel **"Pure 18K bonded Gold" → "18K Gold"** op 6 oude producten — in één keer via het gedeelde color-pattern-metaobject (`1710179549518`). Labels nu overal: Silver / 18K Gold / Gold / Black.
- **316L · waterproof · tarnish resistant · no green marks · "shower and sleep in it" · "stainless steel" volledig uit alle beschrijvingen** (Rubycrab, Fractured, Polished/Structured/Cubed Chain). Vervangen door eerlijke copy: *silver-tone*, *mirror-polished*, *18K gold finish* (platingkleur, geen basismetaal-claim). Ná sample-verificatie via Fullfiz mogen bevestigde claims terug — dan zijn ze een conversie-troef.

## SEO-laag (was volledig leeg — nu overal ingevuld)
| Element | Standaard (voortaan zo aanhouden) |
|---|---|
| Meta title | `{Product} {maat} – {keyword} \| VEYR`, ≤60 tekens (bv. *"Cubed Serpentine Chain 1.5 MM – Men's Silver Chain \| VEYR"*) |
| Meta description | 130–155 tekens: benefit + kleur/maat + twee harde beloftes (verzendbelofte · retourtermijn). **Retourtermijn: neem het cijfer letterlijk over uit [[current-state]]**, nooit uit het geheugen — een verlopen termijn in een meta description is een publieke fout. **Verzenddrempel: [[current-state]] bezit die waarde niet;** de gratis-verzenddrempel per zone staat nog `open` in [[veyr-policies-14d]] en de zone-indeling klopt niet overal (zie het Cyprus-punt in [[log]]). Verifieer de drempel dus eerst in de Shopify-verzendconfiguratie, of laat de verzendbelofte uit de meta description weg |
| Beschrijving | `<p><strong>Hook.</strong></p>` + 2–3 zinnen benefit-led + `<ul>` met **Width/Size/Length · Finish · Wear it** (stylingtip + cross-sell naar ander VEYR-piece). Schone HTML — geen ChatGPT-`data-*`-attributen, geen emoji-koppen |
| Alt-teksten | `{Product} – men's {type}[, maat]`, kleurneutraal bij gemengde galerijen. 45 lege alts ingevuld; nieuwe producten hadden ze al |
| Tags | lowercase systeem: type (`chain`/`bracelet`/`ring`/`set`) + `necklace` bij chains + `men` + kleuren (`silver`/`gold`/`black`) + stijl (`subtle`/`everyday`/`statement`/`cuff`/`layered`/`claddagh`). Rommel weg: `Juwelier`, `Stainless steel`, `Silver jewelry`, bracelet-tags op chains |
| productType | Chain / Bracelet / Ring / Set (was leeg op de 8 oude producten) |
| Category (taxonomy) | chains → Halskettingen (`aa-6-8`) · bracelets → Armbanden (`aa-6-3`) · ringen → Ringen (`aa-6-9`). **De Bracelets-collectie is een smart collection op deze category** — categorie goed zetten = automatische collectie-opname. Chains/Rings/Best sellers zijn handmatige collecties |
| Optienamen | **Color / Size / Length** (EN) — NL-restanten (Kleur/lengte/Maat/maat/size) overal vervangen; Rubycrab "18 cm" → "18 CM" |

## Data-fixes
- SKU-typo Structured Serpentine Chain (gold): `YX44935B0W` → `YX44935B0W0` (fulfilment-mapping).
- Cubed Serpentine Bracelet: compare-at **€34,99 op alle 6 varianten** (5 misten er een → inconsistente sale-badges per maat).
- Sets (drafts) volledig voorbereid: SEO + voorraad + kanalen staan klaar → activeren na samples = één statuswissel.
- **12-08 (2e ronde, via catalogus-fotoscan):** Fractured Serpentine Bracelet SKU's gezet (YS44923I0W0/B0W0, 18 CM) — visueel gematcht op de catalogus ([[veyr-catalog]]) · **Rubycrab 3 MM → 5 MM** gecorrigeerd in titel/SEO/beschrijving/alts (catalogus: 5 mm breed; "3 CM" = verlengketting, de bron van de fout).

## Collectie-uitbreiding 2026-08-12 — 10 nieuwe concepten
Gap-analyse catalogus ↔ store ([[veyr-catalog]]) → 10 designs die elk een écht gat vullen, aangemaakt als **DRAFT** met de volledige SEO-standaard hierboven (meta's, alt-teksten, tags, productType, categorie, EN-optienamen, compare-at, voorraad 9999). Beelden: **GPT Image 2** (OpenAI, 2K/high, 7 credits/stuk) image-to-image op de catalogusfoto's in de burgundy-luxury stijl — 21 generaties, 17 goedgekeurd, **147 credits** (balans 1.685). Overzicht: `assets/producten-2026-08-12/`.
| Product | SKU-basis | Kleuren | Prijs / anker |
|---|---|---|---|
| Round Box Chain - 2.5 MM | YX44952 | Silver · 18K Gold · Black | €24,99 / €34,99 |
| Paperclip Chain - 2 MM | YX48444 | Silver · 18K Gold | €24,99 / €34,99 |
| Curb Chain - 1.8 MM | YX44925 | Silver · 18K Gold | €22,99 / €32,99 |
| Bar Pendant Chain - 58 CM | YX44940 | Silver · 18K Gold | €19,99 / €29,99 |
| Curb Bracelet - 10 MM | NS92077 | Silver | €29,99 / €42,99 |
| Franco Bracelet - 8 MM | NS92076 | Silver | €29,99 / €42,99 |
| Rope Bracelet - 6 MM | NS92062 | Silver | €27,99 / €38,99 |
| Gunmetal Box Bracelet - 7 MM | NS92093 | Gunmetal | €27,99 / €38,99 |
| Paperclip Bracelet - 2 MM | YS48446–48 | Silver · 18K Gold × 15/18/20 CM | €24,99 / €34,99 |
| Hammered Cuff - 6 MM | YZ44950 | Silver · 18K Gold | €27,99 / €38,99 |
**Logica achter de selectie:** breedte-ladder compleet maken (1,2 → 1,8 → 2,5 → 5 MM chains), texturen toevoegen die er nog niet waren (paperclip, rope, franco, hammered), en twee **cross-sell-paren** creëren (Paperclip chain ↔ bracelet, Curb chain 5 MM ↔ Curb bracelet 10 MM) voor "Complete the look".
**Fotoreceptuur die werkte:** GPT Image 2 accepteert de supplier-foto als `image`-referentie; vormbehoud afdwingen met een expliciete CRITICAL-regel per schakeltype (link shape, weave density, clasp). Voor macro-crop-referenties (diagonale ketting) rendert het model de ketting standaard te klein — de fix die 4/4 werkte: *"photographed from directly above, arranged in a large sweeping S-curve that fills most of the square frame, both ends running out of frame"*. Voor armbanden/cuffs volstaat "laid as an open circle seen from above exactly like the reference".
**Vóór activatie:** samples ter bevestiging (zelfde regel als de sets) + Serhat's go. ⚠️ **Prijscheck bij activatie:** de bedragen hierboven zijn draftvoorstellen van 12-08, geen actuele prijzen. Bar Pendant Chain (€19,99) valt **onder** de canonieke prijsband in [[current-state]]; herprijs of laat expliciet goedkeuren vóór activatie. Toets alle tien opnieuw aan de prijsband van dat moment.

### Fotoronde 2 — leisteen-standaard (zelfde dag, na Serhat's feedback)
De eerste ronde (burgundy marmer) is **volledig vervangen**: geen sluitingen in beeld, te glad/donker, één camerahoek. Nieuwe reeks van **22 beelden** volgens de standaard in [[productfotografie]]: ruwe leisteen, één warm scherend licht, **sluiting + tag als held**, 4 camerahoeken (laag 3/4 · top-down flat-lay · extreme macro · on-body) en **6 lifestyle-shots** (hals + pols, anonieme crop, zwart hemd, bordeaux achtergrond). Werkwijze: 3 calibratiebeelden tegen Serhat's referenties → recept bevestigd → productie in 2 batches → 1 hergeneratie (paperclip-lifestyle: schakels lazen als kabel i.p.v. paperclip). 23 generaties, **161 credits** (balans 1.524). Oude media verwijderd, nieuwe gekoppeld inclusief per-kleur variantbeelden; 10/10 producten geverifieerd READY op 2048×2048. Overzicht: `assets/producten-2026-08-12/VEYR-fotos-v2-slate-2026-08-12.png`.
**Nieuwe truc die het verschil maakte:** GPT Image 2 accepteert **twee referentiebeelden tegelijk** — "neem het kettinglichaam uit referentie 1 en de sluiting + tag uit referentie 2". Zo komt de sluiting in beeld ook bij producten waarvan de catalogusfoto alleen de ketting toont.

### Fotoronde 3 — selectie van 16 producten (2026-08-13)

Zestien toen geselecteerde actieve producten zijn opnieuw gefotografeerd in de leisteen-standaard: **37 beelden** (close-up macro's met sluiting, 4 camerahoeken, 7 on-body). Dit is een historische batchomvang, geen actueel producttotaal; daarvoor geldt [[current-state]]. Oude burgundy-media verwijderd, nieuwe gekoppeld met alt-teksten en per-kleur variantbeelden. Vooraf gered: de gedeelde **kleurswatch-metaobjecten** (Silver / 18K Gold) verwezen naar media van de Structured Serpentine Chain — eerst omgehangen naar de nieuwe beelden, daarna pas opgeruimd, anders waren de swatches in het thema stuk gegaan.
**Twee adversariële QC-rondes** (12 + 11 onafhankelijke agents, volle resolutie tegen de catalogusreferentie):
| Ronde | Geïnspecteerd | FAIL | Resultaat |
|---|---|---|---|
| 1 | 36 | 21 | 15 direct goedgekeurd |
| 2 (na herstel) | 21 | 11 | **10 extra goedgekeurd en geplaatst** |
**Eindstand: 25 van de 37 beelden zijn door de QC-lat.** De 11 die nog falen staan met hun oorspronkelijke (ronde-1) beeld op de site — dat is bewust: geen beeld vervangen dat niet geverifieerd is.
**Blijft openstaan** (elk nog één herstelronde nodig, oorzaak telkens het sluiting-knooppunt): Polished Chain goud · Structured Chain zilver + goud · Bold Curb zilver · Polished Bracelet zilver · Structured Bracelet goud · Fractured Bracelet zilver · Diamond Link · Shadow Link · Bold Open Band goud · lifestyle Rubycrab.
**Kosten deze ronde:** 63 generaties ≈ 441 credits.

## Restpunten
- ⚠️ **Plan-conflict:** de laatste API-meting en de bewaarde keuze in [[decisions]] wijzen niet naar hetzelfde Shopify-plan. [[current-state]] draagt de laatst gemeten plannaam, maar markeert die zelf als `conflicterend` — dat is dus géén bevestigd plan. Alleen Billing/Admin kan bevestigen wat werkelijk wordt gefactureerd. Neem in SEO- of kostenwerk nooit een plannaam over uit deze notitie.
- ~~Fractured zonder SKU's~~ → **✅ opgelost 12-08**: visueel gemapt op YS44922–24 via de catalogus-fotoscan; 18 CM-SKU's gezet. Optioneel: Size-optie 15/18/20 CM toevoegen zoals bij de andere serpentine-bracelets.
- ~~Lege draft “Untitled 25Mar” verwijderen~~ → `vervangen`; op de verificatie van 13-08 was die weg. Zie [[current-state-2026-08-13-pre-cleanup]] voor de oorspronkelijke blocker.
- Dubbele collecties **best-sellers** vs **best-sellers-1** (elk 4 producten; verschil: Polished Chain vs Structured Chain) — checken welke de homepage-sectie voedt, andere verwijderen.
- Historische compare-at-bedragen (€41,65 / €58,32 / €54,99 = −40%/−54%) — EU Omnibus-advies blijft staan: één geloofwaardige launch-aanbieding → [[veyr-store]].
- **Cubed Serpentine Chain prijs €22,89** wijkt af van de €24,99-lijn (zelfde serpentine-familie) — bewust of restje van een oude sale?
- Producttitels bewust ongemoeid gelaten (03-08 genormaliseerd; merkbeslissing).
