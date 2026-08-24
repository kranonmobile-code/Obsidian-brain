# Loop G — werkelijkheidsdiff

> Draai deze loop **zodra T2 vuurt** in `brain-check.ps1`, en altijd vóór een externe wijziging.

## Waarom deze loop bestaat

Op 18-08 bleek de vault vijf dagen achter te lopen op de werkelijkheid: er was een **ander live thema**
gepubliceerd (`202140418382`) en er waren **elf producten** bijgekomen. `brain-check` had dat niet gezien.

Dat is geen bug maar een ontwerpgrens: **T1–T9 meten of het brein intern klopt, niet of het met de
buitenwereld overeenkomt.** T2 zei alleen "de snapshot is oud" — waar en nutteloos, want het alarm
vuurde vijf dagen zonder dat iemand hermat.

Loop G maakt van dat passieve alarm een uitvoerbare handeling. Kosten: één API-call.

## De vaste query

Altijd deze query, zodat twee metingen vergelijkbaar zijn:

```graphql
query {
  shop {
    name
    myshopifyDomain
    primaryDomain { host }
    plan { displayName }
    currencyCode
  }
  actief: productsCount(query: "status:active") { count }
  drafts: productsCount(query: "status:draft") { count }
  orders: ordersCount { count }
  customers: customersCount { count }
  themes(first: 15) {
    nodes { id name role updatedAt }
  }
}
```

Daarna de storefront zelf ophalen op `https://veyrjewelry.com` en tellen welke claims er staan —
de HTML is de waarheid, niet het thema-bestand.

## De diff-checklist

Vergelijk elk veld met de tabel in `wiki/current-state.md` en noteer **alleen wat afwijkt**:

| Veld | Waar het vandaan komt | Waarom het ertoe doet |
|---|---|---|
| `plan.displayName` | shop | bepaalt kosten en beschikbare functies |
| `themes` met `role: MAIN` | themes | **de belangrijkste.** Verandert stilletjes en maakt élke theme-analyse ongeldig |
| aantal actief / draft | productsCount | nieuwe producten dragen ongecontroleerde copy en claims |
| orders / customers | counts | het enige echte gedragssignaal dat we hebben |
| claimtellingen op de storefront | live HTML | claims kruipen terug bij elke themewissel |
| variantnamen met materiaalwoorden | producten | `18K Gold`, `316L`, `Sterling` — materiaalclaims verstopt in optienamen |

## Wat je erna doet

1. Wijkt er iets af → werk `wiki/current-state.md` bij met **nieuwe `verified_at`** en zet erbij wat er veranderde.
2. Raakt de wijziging een claim of een policy → ook [[veyr-trust-remediation]] bijwerken.
3. Is er niets veranderd → alleen `verified_at` verzetten. Dat is een geldige uitkomst en kost één regel.
4. Eén korte logregel; niet meer dan twee zinnen.

## Wat deze loop níét doet

Hij ziet geen **visuele** regressie. Een thema kan dezelfde teksten dragen en er toch stuk uitzien op
een telefoon. Daarvoor blijft de front-end-QC uit `wiki/kennis/werkwijze.md` nodig: renderen op
390 / 820 / 1440 px en de DOM opmeten.
