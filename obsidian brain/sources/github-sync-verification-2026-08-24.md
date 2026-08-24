---
tags:
  - source
  - github
  - git-sync
project_id: serhat-second-brain
knowledge_id: source-github-sync-verification-2026-08-24
type: source-receipt
status: current
confidence: directly-measured
updated: 2026-08-24
captured_at: 2026-08-24T08:29:49+02:00
fact_carrier: false
lookup: true
owner: Serhat
---

# GitHub remote-syncreceipt — 2026-08-24

> [!info] Immutable, gesaneerde meting
> Deze receipt legt de eerste remote synchronisatie vast zonder GitHub-token, credentialresponse, e-mailadres of machinepad. Latere GitHub-staat moet opnieuw worden gemeten; actuele conclusies leven uitsluitend in [[current-state]].

## Scope

- Repository: `kranonmobile-code/Obsidian-brain`
- Gemeten via: Git smart-HTTP, GitHub REST API `2022-11-28` en een schone single-branch clone
- Eerste remote meting: 2026-08-24, Europe/Brussels
- Definitieve API-meting: `2026-08-24T08:29:49+02:00`

## Voor de reconciliatie

| Object | Waarde |
|---|---|
| Remote `main` | `dbde1500d63a18d4497fec06fbdc97e9492eafcf` · één rootcommit · bericht `Initial commit` |
| Remote tree | exact één normaal bestand: `README.md`, mode `100644`, 83 bytes, blob `dfaa8fde33bc4521b58d7971e6765a91b1017e20` |
| Remote inhoud | repositorytitel plus één algemene omschrijving; geen unieke operationele kennis |
| Lokale baseline | `134d780a15a63717995224b10f1d14f56d83b274` · afzonderlijke rootcommit |
| Relatie | geen merge-base; beide histories hadden vooraf exact één commit |

De remote tree bevatte geen secretpatterns, gevoelige bestandsnamen, executable, symlink, gitlink/submodule of oversized object. Een onafhankelijke read-only agent bevestigde dezelfde uitkomst.

## Reconciliatie en publicatie

| Stap | Bewijs |
|---|---|
| Concurrente duurzame logwriteback behouden | `1d98bdf01268030709d3d7b6912e041287fd4b99` |
| Histories lokaal samengebracht | `ee3e178d78251086828a54001ff9b9707943ac09`; parents `1d98bdf…` en `dbde150…` |
| Enig add/add-conflict | `README.md`; uitgebreide lokale handleiding behouden en remote naam verwerkt als `Obsidian Brain — Serhat Second Brain` |
| Remote branch | `sync/first-remote-reconcile` wees bytegelijk naar `ee3e178…` |
| Pull request | [#1 — Establish portable second brain and reconcile initial history](https://github.com/kranonmobile-code/Obsidian-brain/pull/1) |
| PR-check | `Brain health / validate` · `completed` · `success` |
| Merge naar `main` | `5d1f2f57f1a7c634358342bb9899f3c4b3472666` · gemerged `2026-08-24T06:27:59Z` |
| `main`-check | `Brain health / validate` · `completed` · `success` · [workflowjob](https://github.com/kranonmobile-code/Obsidian-brain/actions/runs/32697448573/job/97342154796) |

De tree van remote `main` na de merge was exact `73ae4426bcf2116b254281f49b94782f91b79f36`, gelijk aan de vooraf gecontroleerde reconciliatietree. Er is geen force-push gebruikt.

## Herstel- en privacytest

Een nieuwe single-branch clone van de gepushte reconciliatiebranch las HEAD `ee3e178d78251086828a54001ff9b9707943ac09` terug en draaide de tracked preflight:

```text
PASS router: 40/40 golden queries
PASS vault: 59 living notes, route_ok, 1 review/freshness warnings
PASS Git/privacy: 437 files, 0 warnings
PREFLIGHT OK
```

De enige freshnesswaarschuwing betrof de oudere, taak-onafhankelijke `shopify_admin`-scope. Zowel de lokale als GitHub-`main`-check gaf verder groen.

## Branch-protectionbeperking

`GET /repos/kranonmobile-code/Obsidian-brain/branches/main/protection` retourneerde op het meetmoment HTTP `403` met de boodschap:

```text
Upgrade to GitHub Pro or make this repository public to enable this feature.
```

De repository bleef aantoonbaar `private`, `main` bleef de default branch en `archived` was `false`. Publiek maken is geen afgeleide toestemming of advies. Tot een eventuele accountwijziging is de PR-/groene-CI-poort een teamprocedure en geen technisch afgedwongen branchregel.

## Bewuste grenzen

- Geen credentialinhoud, token, author-e-mailadres of lokaal pad opgeslagen.
- De reconciliatiebranch is niet verwijderd; externe deletie vereist afzonderlijke expliciete bevoegdheid.
- Deze GitHub-publicatie wijzigde geen Shopify-theme, storefront, product, order, bericht of andere zakelijke live staat.
