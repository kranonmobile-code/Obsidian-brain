---
project_id: serhat-second-brain
type: visual-asset-pack
status: in-draft
updated: 2026-08-24
fact_carrier: false
---

# AURELIS tennis-ball carousel — stills + Seedance 2.5

## Resultaat

Zeven opeenvolgende 4:5-keyframes (1122×1402 px) voor de rechterhelft van een horizontale productselector. De camera, spot, vloer, ballschaal en bracelet-drape blijven bewust vrijwel gelijk; alleen de fysieke ballenrij schuift één positie door.

Volgorde: **wit/zilver → emerald green → cyan/light blue → ruby red → charcoal black → royal blue → champagne gold**.

Status: `in-draft`. Dit pakket bevat stills en regie, geen gegenereerde Seedance-video, geen themecode, geen publicatie en geen live-verificatie.

## Bestanden

| Bestand | Center-state | Productreferentie |
|---|---|---|
| `01-white-silver.png` | parelwit + clear/silver | Foto 2 |
| `02-emerald-green.png` | emerald green | Foto 3 |
| `03-cyan-blue.png` | cyan/lichtblauw | Foto 4 |
| `04-ruby-red.png` | ruby red | Foto 5 |
| `05-charcoal-black.png` | charcoal/zwart | Foto 6 |
| `06-royal-blue.png` | royal blue | Foto 7 |
| `07-champagne-gold.png` | champagne/ochre + clear/gold | Foto 8 |
| `00-contact-sheet.png` | overzicht 4+3 | alleen voor volgorde/compositie |
| `SEEDANCE-2.5-MASTER-PROMPT.txt` | volledige plakbare prompt | 14 s, 4:5, stil |
| `IMAGEGEN-PROMPT-SET.md` | gebruikte still-regie | bron- en variantmapping |
| `references/` | 10 ongewijzigde aangeleverde bronbeelden | stabiele lokale upload-/provenancebestanden |
| `official-veyr-logo-emblem-transparent.png` | byte-identieke kopie van de canonical mark | portable Seedance-/postproductie-upload |

> De contact sheet is alleen om de sequentie te beoordelen. Fijne schakels, prongs en sluitingen moeten altijd op de losse beelden op volledige resolutie worden gecontroleerd.

## Seedance-uploadvolgorde

Upload de assets exact in deze volgorde; de `@Image N`-nummers in de prompt hangen hiervan af.

1. `01-white-silver.png`
2. `02-emerald-green.png`
3. `03-cyan-blue.png`
4. `04-ruby-red.png`
5. `05-charcoal-black.png`
6. `06-royal-blue.png`
7. `07-champagne-gold.png`
8. `references/reference-02-white-silver-bracelet.jpg`
9. `references/reference-03-emerald-bracelet.jpg`
10. `references/reference-04-cyan-bracelet.jpg`
11. `references/reference-05-ruby-bracelet.jpg`
12. `references/reference-06-black-bracelet.jpg`
13. `references/reference-07-royal-blue-bracelet.jpg`
14. `references/reference-08-gold-clear-bracelet.jpg`
15. `official-veyr-logo-emblem-transparent.png` — officiële VEYR-mark, byte-identiek aan `assets/brand/veyr-logo-emblem-transparent.png`

`references/reference-01-drape-inspiration.jpg` en `references/reference-10-theatre-spotlight-layout.jpg` hoeven niet opnieuw naar Seedance: hun drape- en theaterfunctie zit al in de zeven keyframes. `reference-09-logo-user-reference.jpg` blijft uitsluitend provenance; Image 15 gebruikt de canonical transparante logofile uit `assets/brand/`.

## Aanbevolen Seedance-instellingen

- Model: **Seedance 2.5**, reference-to-video / omni-reference.
- Ratio: **4:5**; behoud de bronverhouding, niet automatisch naar 9:16 reframen.
- Duur: **14 seconden**.
- Audio: **uit**; de prompt herhaalt `no audio`.
- Resolutie: genereer direct op de hoogste resolutie die de gekozen route zonder extra risico aanbiedt. Controleer in Higgsfield eerst opnieuw of 14 s binnen de op dat moment getoonde Unlimited-band valt; die account-/modelstaat is veranderlijk.
- Geen preset die de scène, belichting of kleuren overschrijft.

Gebruik daarna de volledige tekst uit `SEEDANCE-2.5-MASTER-PROMPT.txt`.

## Tijdmapping voor de site

De prompt landt de zeven opties op hele seconden:

| Optie | Ankertijd |
|---|---:|
| white/silver | 0.0 s |
| emerald green | 2.0 s |
| cyan/light blue | 4.0 s |
| ruby red | 6.0 s |
| charcoal black | 8.0 s |
| royal blue | 10.0 s |
| champagne gold | 12.0–14.0 s |

Seedance-timestamps zijn regiepunten, geen frame-exacte montagegarantie. Zoek na generatie per kleur het beste stilstaande landingsframe, noteer de echte timecode en laat de site dáár pauzeren. Voor een robuuste interactieve selector:

1. knip de master in zes overgangssegmenten op de gemeten landingsframes;
2. speel het benodigde segment vooruit bij swipe rechts en achteruit bij swipe links;
3. pauzeer op het gemeten keyframe zodra de nieuwe optie actief is;
4. laat titel, prijs, kleurvakje en add-to-cart pas op dat landingsmoment omschakelen;
5. pre-load de twee aangrenzende segmenten zodat mobiel niet zwart flitst.

Voor een cyclische `gold → white`-wrap is een aparte korte overgang beter dan doen alsof Seedance 2.5 first=last exact sluit. Een 2.5-loop moet in montage worden gesloten of als afzonderlijke overgang worden gegenereerd en gemeten.

## Logo-productieregel

De stills tonen de bedoelde positie van de markering. Het officiële embleem is fijn lijnwerk; geen generatief videomodel garandeert daarvan mathematisch exacte geometrie over rollende frames. Gebruik daarom `veyr-logo-emblem-transparent.png` als motion-tracked overlay in de definitieve video. Laat het vlak met de tennisbal meedraaien en maskeer het door het balvilt, zodat het als print leest. De officiële overlay wint altijd van de door het model gerenderde previewmarkering.

De mark staat uitsluitend op de bal/communicatie, nooit op de bracelet of sluiting.

## Product-QC vóór sitegebruik

- Vergelijk elke center-bracelet op 100% met de eigen productfoto: steengrootte, prongs, linkdichtheid, metaaltoon en sluiting.
- Keur de video af zodra een schakel, clasp of steen tijdens beweging morpht, verdubbelt, smelt of van kleur wisselt.
- Gold moet **clear stones + gold metal** blijven; black moet **opaque black stones + silver metal** blijven.
- De ballen moeten rollen zonder slip; naden en logo's draaien mee met het vilt.
- Spotlight, vloer en camera moeten vast blijven; alleen de fysieke rij beweegt.
- Dit is source-based conceptwerk vanuit de aangeleverde productbeelden, maar geen fysiek samplebewijs. Gebruik de stills/video niet als bewijs van materiaal, afmetingen of andere producteigenschappen.

## Fallback bij productmorphing

Als één 14s-master te veel productdrift geeft, genereer zes aparte 4s-overgangen. Gebruik per run alleen het startkeyframe, eindkeyframe, de twee betrokken productfoto's en het officiële logo. Houd exact dezelfde camerablock aan. Knip elk segment op de beste twee landingsframes en gebruik de clips vooruit/achteruit. Dat kost meer renders, maar beperkt de productvorm die Seedance tegelijk moet onthouden.
