# Nachtwinkel: navigatie met vloeiende inkeping

Status: **in-draft**, 2026-12-08. Niet gepubliceerd.

Op Serhats opdracht krijgt de onderste paginaselector de beweging uit zijn referentievideo: de vorige knop zakt terug, de nieuwe knop komt omhoog en een gebogen inkeping volgt de selectie. De bestaande vijf SVG-iconen, labels en neongroene/zwart-huisstijl blijven behouden. Deals, Categorieën en Mandje krijgen eigen korte iconbewegingen.

## Basis en toepassing

Gebaseerd op `nachtwinkel-site-v4.tar.gz`, SHA-256 `3896b79610e37dd6e53b3247eefdd08088ffbdfc1634f7646e9054383e386ef9`, uit de op 2026-12-08 gecontroleerde productie-deployment `dpl_Gu2sJztaUVnGBD1wNAchBJGcSQZ7`. `index.html`, `css/app.css`, `js/app.js` en `sw.js` zijn ook met de publiek geserveerde bestanden vergeleken (gelijk na normalisatie van regeleinden).

Pas toe op een uitgepakt sitepakket:

```sh
python nachtwinkel-updates/nav-motion/apply.py /path/to/site
```

De patch schrijft alleen twee nieuwe assets, voegt hun verwijzingen aan `index.html` toe en vernieuwt de serviceworkercache. `js/app.js`, bestaande SVG-geometrie, admin, backend en configuratie blijven byte-identiek. De classwijzigingen van de bestaande router sturen de animatie via een MutationObserver; een aflopende veeranimatie ondersteunt snelle onderbrekingen. Reduced motion schakelt direct naar de eindstand. De navigatiehoogte en ruimte voor mini-cart/checkout worden gezamenlijk verhoogd.

## Preview en controle

```sh
python nachtwinkel-updates/nav-motion/build_preview.py /path/to/site /path/to/preview.html
```

De zelfstandige HTML-preview bevat de daadwerkelijke CSS/JS en originele iconen, zonder backendverbinding. Open het bestand en tik op de tabs, of kies `Speel voorbeeld`.

Regressiecontrole vereist Node en `jsdom@26.1.0` (alleen testafhankelijkheid):

```sh
node nachtwinkel-updates/nav-motion/verify.cjs /path/to/patched-site /path/to/original-site
```

Als jsdom elders is geïnstalleerd, kan `NW_JSDOM_PATH` naar die module wijzen. Acht controleblokken zijn geslaagd: oorspronkelijke iconen/router/config/admin; cachevernieuwing; DOM-layoutfixtures van 320/375/390/430/480 px, onderbroken animaties op 30 fps, resize/reduced-motion; en de echte appcode met lokale demo-backend voor directe URL, alle routes, Back-event, product toevoegen, badge en mini-cart.

Dit is **DOM- en animatiestatuscontrole, geen bewijs van browserrendering of fysieke iPhone-Safari-QA**. De Windows-browserbesturing gaf onbruikbare screenshot-/venstergeometrie. Visuele beoordeling van de preview en een iPhone-test blijven open vóór publicatie. Geen live deployment of Google Drive-bestand is gewijzigd.
