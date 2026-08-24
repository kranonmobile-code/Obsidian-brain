---
tags: [veyr, catalog, supplier]
project_id: serhat-second-brain
knowledge_id: veyr-supplier-catalog
type: supplier-catalog
status: current
updated: 2026-08-22
verified_at: 2026-08-12
review_after: 2026-09-12
fact_carrier: true
lookup: true
owner: Serhat
authority_for:
  - supplier-catalog
  - supplier-sku-mapping
  - catalog-product-state
---

# 📦 VEYR — Supplier-catalogus (analyse)

> Bron: `Men's Jewelry catalog-25 (version 1).xlsx` (geanalyseerd 2026-08-03, geverifieerd tegen de ruwe data). Productfoto's zitten als embedded afbeeldingen in de Excel — openen in Excel om te bekijken. **Supplier = Fullfiz**, bestellen/vragen via WhatsApp (outsourcing agent) — [[decisions]] 2026-08-03.

## Overzicht (werkelijke aantallen)
| Sheet | SKU's | Prijsrange* | Bijzonderheden |
|---|---|---|---|
| Men's Necklace | **26** | $1,51 – $3,66 | Alle modellen met tag/pendant; lengte **55 cm** (58 cm pendant-modellen); chain widths 1–2,5 mm + **één** 5 mm (YX44951) |
| Men's Bracelet | **62** | $1,00 – $5,07 | YS-serie 15/18/20 cm · **NS-serie 20/21/22/23 cm** · bangles inner 6,5 cm (3–6 mm) |
| Men's Ring | **70** | $1,22 – $2,89 | Bands (YJ) 4/5/8 mm alleen **US 7–9**; signets (TR) tot 25 mm in US 7–11 |
| Men's Layers Necklace | **9 sets** | $3,49 – $4,25 | 2-laags sets (55+58 cm) |
| Men's Layer's Bracelet | **39 sets** | $2,48 – $6,18 | **2- én 3-delige** sets (13 designs × 3 lengtes); 3-delig kost $5,52–6,18 |

\* Valuta aangenomen USD — bevestigen. Sheets bevatten honderden extra picture-only rijen zonder data (necklace 28–254, bracelet 64–211) — **vraag supplier of dat echte producten zijn met ontbrekende specs**.
**Totaal: ±158 individuele SKU's + 48 sets** — compacte catalogus, geen oneindige keuze.

## Platings (kleuren)
18K Gold · **White Gold (= onze zilver-look, 12 necklace-SKU's)** · 14K Gold · Silver · IP Black · Gun Black · Mix. IP (ion plating) suggereert stainless steel als basis, maar **het basismetaal is nergens bevestigd**. De bewijsstatus blijft daarom `unverified`; publicatiebevoegdheid voor Serhats exacte risicocopy staat afzonderlijk in [[veyr-brand]]. De live site noemde varianten "Pure 18K bonded Gold" — *bonded* wordt niet door de catalogus ondersteund → op 2026-08-12 vervangen door Silver / 18K Gold / Gold / Black ([[veyr-seo]]).

## Koppeling met de live store ✅ (visueel geverifieerd 2026-08-12)
Alle embedded catalogus-foto's zijn uit de Excel geëxtraheerd, per rij aan SKU's gekoppeld en visueel gematcht met de Shopify-producten. **Naslagwerk: gelabelde contactsheets in `assets/catalog/` (7 PNG's + `mapping.json`)** — voortaan is de catalogus doorzoekbaar zonder Excel te openen.
- **Bevestigd:** Polished Serpentine = YX44917 (chain, flat snake) / YS44918–20 (bracelet, kleine 7×2,5-tag) · **Cubed = box chain**: YX44929 / YS44931–33 · **Structured = twinkle-textuur**: YX44935 / YS44936–38 · Bold Curb = YX44951 · Anchor = NS92055 · Diamond = NS92075 (11 mm ruiten) · Shadow = NS92090 (donkere kabel) · Edge Cuff = YZ44956 · Rubycrab = NS92085 (schakels 1-op-1 herkend in de AI-restyle).
- **Fractured Serpentine Bracelet eindelijk gemapt** (had géén SKU's): het is de ronde snake met lange 12×3-staafje-tag = **YS44922 (15 CM) / YS44923 (18 CM) / YS44924 (20 CM)**, chain width 1,5 mm. In Shopify op 12-08 de 18 CM-SKU's gezet (YS44923I0W0 silver / YS44923B0W0 gold — "most popular"-maat, consistent met Rubycrab). Het product heeft geen maat-optie; 15/20 CM zijn beschikbaar als Serhat een Size-optie wil toevoegen. (De andere ongebruikte serpentine, YS44926–28, is een curb chain — geen match.)
- **Rubycrab-specs gecorrigeerd:** catalogus zegt breedte **5 mm** (de "3 CM" in de sheet is de verlengketting — bron van de oude "3 MM"-fout). Titel/SEO/beschrijving/alts op 12-08 naar 5 MM gezet; de handle blijft `…-3-mm` (URL-stabiliteit).

## Gap-analyse catalogus ↔ store (2026-08-12)
Ontdubbeld op **design** (niet op SKU — platings en lengtes zijn varianten van hetzelfde design): catalogus heeft **12 chain-designs** (26 SKU's) en **36 bracelet-designs** (62 SKU's). Daarvan stond respectievelijk 4 en 15 in de store.
**10 nieuwe concepten aangemaakt** (details + prijzen: [[veyr-seo]]): Round Box Chain 2.5 MM (YX44952, 3 kleuren) · Paperclip Chain 2 MM (YX48444) · Curb Chain 1.8 MM (YX44925) · Bar Pendant Chain 58 CM (YX44940) · Curb Bracelet 10 MM (NS92077) · Franco Bracelet 8 MM (NS92076) · Rope Bracelet 6 MM (NS92062) · Gunmetal Box Bracelet 7 MM (NS92093) · Paperclip Bracelet 2 MM (YS48446–48) · Hammered Cuff 6 MM (YZ44950).
**Bewust NIET toegevoegd** (bijna-klonen van wat er staat, of dubbele lengtes — vermijdt keuze-overload en kannibalisatie):
| Design | Waarom niet |
|---|---|
| YS44922 / YS44924 | Zijn de 15 en 20 CM van de **Fractured Serpentine Bracelet** — geen nieuw product; toevoegen als Size-optie op het bestaande product |
| NS92059 (7 mm cable) | Bijna identiek aan Anchor Link 6 MM (NS92055) |
| NS92091 (8 mm gunmetal cable) | Bijna identiek aan Shadow Link 10 MM (NS92090) |
| NS92079 (5 mm franco) | Smallere versie van Franco 8 MM (NS92076) — bolder wint |
| NS92067 (6 mm plat panel), NS92096 (5 mm gunmetal rope) | Zwakkere leesbaarheid, weinig onderscheidend naast de gekozen 10 |
| YS44926–28 (dunne curb-armband) | 4e dunne armband naast Polished/Cubed/Structured/Fractured |
| YX44921 (1,5 mm snake), YX44939/41/42 (bar-pendant-varianten) | Vierde serpentine-chain resp. drie bijna-identieke pendant-kettingen — één (YX44940) volstaat |
| YZ44947/48/49 (vlakke cuffs 3,5–5 mm) | Naast Edge Cuff 3 MM + nieuwe Hammered Cuff 6 MM is dit dubbelop |
Zeg het als je alsnog een van deze wil — beelden + productdata zijn met dezelfde receptuur in ±10 min te maken.

## Marge-realiteit
Bij €24,99 verkoopprijs: productkost $1–5 → **bruto marge ±80–95% vóór verzending**. ⚠️ Verzendkost per stuk/bestelling en levertijd naar EU onbekend — bepaalt de échte marge én de belofte op de site. Bundels: 3-delige sets ($5,52–6,18) à €34,99 = nog steeds ±84% bruto — hoogste orderwaarde-kans ("Better together").

## ⚠️ Maten-realiteit vs. plan
| Plan (master-brief) | Realiteit catalogus | Gevolg |
|---|---|---|
| Kettingen 51/56/61 cm selector | Vrijwel alles **55 cm** vast (58 cm pendants) | Selector onhaalbaar → "55 cm — our everyday length" als feature framen, of 2e supplier |
| Armbanden 7/7,5/8/8,5" | YS: 15/18/20 cm (5,9/7,1/7,9") · NS: 20–23 cm (7,9–9,1") | **Wel haalbaar** door YS+NS te combineren: 18/20/21/22 cm ≈ 7,1/7,9/8,3/8,7" |
| Chains 3–5 mm kern, statement 6 mm+ | Necklaces zijn 1–2,5 mm + één 5 mm; **geen plain chains** (alles tag/pendant) | Voor plain 3–5 mm chains (zoals hero-visual & live "Structured Serpentine Chain"-look): **2e supplier nodig** → open beslissing [[decisions]] |
| Ringen "duidelijke maten" | Bands alleen US 7–9; signets US 7–11 | EU-conversie tonen; grote maten alleen signet |

## 80/20 launch-selectie — ✅ IN SHOPIFY ALS DRAFTS (2026-08-06)
10 nieuwe producten aangemaakt als **concept** (klant ziet niets), gemapt op catalogus-SKU's, met prijsanker (compare-at):
| Product | SKU-serie | Prijs / anker | Bijzonder |
|---|---|---|---|
| Bold Curb Chain - 5 MM | YX44951 I/B/H | €29,99 / €44,99 | enige statement-chain; Silver/18K/Black |
| Anchor Link Bracelet - 6 MM | NS92055 A/D | €24,99 / €34,99 | 22 cm |
| Diamond Link Bracelet - 11 MM | NS92075A | €29,99 / €42,99 | boldste piece |
| Shadow Link Bracelet - 10 MM | NS92090E | €27,99 / €38,99 | Gun Black |
| Edge Cuff - 3 MM | YZ44956 I/B/H | €24,99 / €34,99 | open cuff, inner 6,5 cm |
| Open Band Ring - 4 MM | YJ44943 I/B ×US7-9 | €17,99 / €24,99 | open achterkant |
| Bold Open Band Ring - 8 MM | YJ44945 I/B ×US7-9 | €19,99 / €27,99 | |
| Claddagh Ring | TR24065 A/D ×US7-11 | €19,99 / €29,99 | handen+hart+kroon — rijmt op embleem |
| Layered Chain Set - 2 Chains | EMNN001 I/B | €34,99 / €49,99 | ⚠️ géén foto (supplier-foto toont "VACIER"-gravure!) |
| Everyday Bracelet Duo | EMBR002 I/B ×15/18/20 | €29,99 / €42,99 | |
Labels eerlijk gehouden: "Silver / 18K Gold / Black / Gold" (geen "bonded"). **Activeren pas na**: (1) Higgsfield-restyling van alle beelden in huisstijl, (2) sample-check via Fullfiz. ⚠️ De VACIER-vondst bewijst dat supplier-foto's geleend zijn van andere merken — **nooit** publiek gebruiken.

## Sample-order (kritiek pad — [[veyr-roadmap]] week 1)
**Via de Fullfiz-agent (WhatsApp):** van élke launch-SKU één sample bestellen (±$30–60 + verzending, express) en meteen uitvragen: MOQ, verzendkost/-tijd EU, basismetaal, "bonded gold"-bevestiging, private label. Bij aankomst testen: gewicht, sluiting, afwerking, verkleuring (douchetest), huidreactie (**EU REACH nikkel-limiet!**), verpakking, werkelijke levertijd, tracking. Fotografeer/film alles als source of truth voor [[veyr-content]]. **Zonder sample of leveranciersbron geen `verified`, geteste of gecertificeerde productclaim.** Dit blokkeert Serhats exact geautoriseerde risicocopy niet automatisch, maar verandert de bewijsstatus niet en geeft geen publicatiebevoegdheid voor een theme.

## Gerelateerd
[[veyr]] · [[veyr-store]] · [[open-questions]]
