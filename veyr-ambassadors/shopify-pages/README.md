# Shopify-pagina's

Alles wat een mens te zien krijgt staat op **veyrjewelry.com**, niet op Supabase.
Reden, gemeten op 2026-09-22: Supabase herschrijft `content-type: text/html` naar
`text/plain` met `x-content-type-options: nosniff` op `*.supabase.co`. Een browser
toont dan de broncode in plaats van de pagina. De functies leveren daarom alleen data.

De inhoud van deze bestanden staat in het **body-veld** van een Shopify-pagina, niet in
een themabestand. Daardoor is er geen themapublicatie nodig: de pagina rendert met het
standaard `page`-sjabloon van het actieve thema.

| Bestand | Pagina | ID | Wat |
|---|---|---|---|
| `ambassadors.html` | `/pages/ambassadors` | `gid://shopify/Page/749354647886` | aanmelden; POST naar `…/veyr-ambassadors/signup` (JSON, CORS) |
| `ambassador-dashboard.html` | `/pages/ambassador-dashboard?k=<token>` | `gid://shopify/Page/749381615950` | cijfers van één ambassador; GET `…/veyr/me.json?k=` |
| `veyr-beheer.html` | `/pages/veyr-beheer` | `gid://shopify/Page/749395509582` | Serhats beheer; haalt de HTML van `…/veyr-ambassadors/admin` op met de sleutel als header en rendert die in een iframe |

Bijwerken gaat met `pageUpdate` (veld `body`), niet via de thema-editor: de rich-text
editor van Shopify kan `<script>` en `<style>` strippen.

De themasectie `theme/sections/veyr-ambassador.liquid` blijft in de repo als alternatief
voor wie de pagina later tóch in het thema wil; die is niet nodig om het te laten werken.
