# Nachtwinkel Herentals · bestelervaring en navigatie

Op 12 december 2026 is de klantapp gepubliceerd. De wijzigingen zijn gebouwd op het oorspronkelijke pakket van het bestaande Vercel-project. De actuele releasebasis en livecontrole staan in de [projectnotitie](../../obsidian%20brain/wiki/projects/nachtwinkel/nachtwinkel.md).

## Basis en toepassing

Gebaseerd op `nachtwinkel-site-v4.tar.gz`, SHA-256 `3896b79610e37dd6e53b3247eefdd08088ffbdfc1634f7646e9054383e386ef9`, uit de op 2026-12-08 gecontroleerde productie-deployment `dpl_Gu2sJztaUVnGBD1wNAchBJGcSQZ7`. `index.html`, `css/app.css`, `js/app.js` en `sw.js` zijn ook met de publiek geserveerde bestanden vergeleken (gelijk na normalisatie van regeleinden).

Pas toe op een uitgepakt sitepakket:

```sh
python nachtwinkel-updates/nav-motion/apply.py /path/to/site
```

Gebruik een nieuwe werkkopie voor iedere andere patchversie. Het script weigert onbekende klantcode. Het schrijft `index.html`, `js/app.js`, `sw.js`, `css/shop.css`, `css/nav-motion.css` en `js/nav-motion.js`. De applicatie blijft een webapp. De geïnstalleerde ontwerpvaardigheden van [Appllama](https://github.com/Appllama/appllama-skills/tree/7682d2c38224e35366029dfac57e22d64d17f9f8) sturen onder meer de tikdoelen, contextuele uitleg, foutafhandeling en navigatie. De online bibliotheek vereist nog aanmelding.

## Wat de klant ziet

- De openingsstatus en afhaal- of leverkeuze staan bovenaan. De klant kan vooraf een adres controleren. Een afgewezen locatie heeft een afhaaloptie. De uitleg kan worden overgeslagen en volgt de gastinstelling.
- Acties staan in een veegbare rij. De zoekfunctie ondersteunt samengevoegde woorden, kleine typefouten en herstel na het wissen van een zoekterm. Bij een hoeveelheidswijziging blijven de overige productkaarten staan.
- Een lopende bestelling krijgt een statusknop. De laatste voltooide bestelling kan via een controlevenster het bestaande mandje aanvullen. Daarbij gelden de prijzen en beschikbaarheid uit de geladen catalogus. De winkel controleert de bestelling nog steeds via de bestaande API. Geen betaling of leeftijdsbevestiging wordt hergebruikt.
- De navigatie volgt de vijf bestaande tabs met een veerbeweging, uitsparing en eigen iconen. Bij verminderde beweging gaat de selectie meteen naar de eindstand. De klant behoudt de positie per tab en keert na afronding terug naar de bestelstatus.
- De winkelinstellingen, admin, prijsregels, betaaladapter en configuratie blijven intact. De blokkering van dubbele tikken geldt voor één open appvenster. Een netwerkfout nadat de server de bestelling heeft ontvangen vraagt nog controle van de orderhistoriek.

## Zelfstandige demo en tests

Voer deze opdrachten vanuit de map met de patch uit. De tests gebruiken Node met jsdom 26.1.0, Playwright 1.56.1, Chromium en WebKit. De Playwright-tests onderscheppen alle verzoeken, blokkeren externe domeinen en gebruiken de bestaande lokale demo-adapter.

```sh
python build_demo.py /path/to/site /path/to/demo.html
python build_preview.py /path/to/site /path/to/nav.html
node verify.cjs /path/to/site /path/to/original
node mobile.cjs /path/to/site /path/to/test-output
node engine.cjs /path/to/original /path/to/site /path/to/test-output
node demo-test.cjs /path/to/demo.html /path/to/test-output
```

Open de volledige demo en kies rechtsboven **Demo · kies situatie**. De zes situaties gebruiken tijdelijke fictieve gegevens. Een andere situatie kiezen begint opnieuw. Adres, GPS en betaling zijn simulaties. Voor een adres binnen de testzone werkt `Teststraat 1`. Met `Buiten 1` verschijnt de afhaaloptie. Externe productfoto's worden in de offline demo vervangen door de bestaande terugvaliconen. Het losse navigatievoorbeeld toont alleen de tabbeweging.

## Testbewijs op 12 december 2026

Acht controles op de oorspronkelijke navigatie-elementen, cache en onderbroken animaties. Tien mobiele Chromium-scenario's met breedtes van 320 tot 480 px, navigatie, gastbestelling, ongeldige invoer, dubbel tikken, offline herstel, gesloten winkel, leverminimum, voorraadverschil en herhalen. WebKit op 390 px met nagebootste schermranden van 47 en 34 px, snel wisselen, typefout, teruggaan, mandje en verminderde beweging. De zelfstandige demo is als lokaal bestand getest met alle zes situaties en zonder HTTP-verkeer.

In twee lokale Chromium-metingen kostte een artikel toevoegen bij 73 demoproducten mediaan 22,3 en 35,1 ms voor de wijziging, tegenover 3,4 en 4,8 ms erna. Per run gaat het om elf gemeten herhalingen na drie opwarmrondes, van klik tot synchrone layout. Dat meet geen downloadtijd, tijd tot schermweergave of snelheid op een fysiek toestel.

Mobiele Safari met toetsenbord en schermranden, echte locatiepermissies, productfoto's, een testaccount en de terugkeer van de betaalprovider in een testomgeving blijven relevante controles. De standalone HTML is uitsluitend een demo. Gebruik het gecontroleerde sitepakket voor integratie.
