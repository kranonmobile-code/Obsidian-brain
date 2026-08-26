# Second Brain — operating contract

<!-- second-brain-contract:start -->
- Project ID: `serhat-second-brain`
- Project root: this directory.
- Obsidian vault: `obsidian brain/`.
- Canonical facts: `obsidian brain/wiki/current-state.md`.
- Active plan: `obsidian brain/wiki/hot.md`.
- Knowledge map: `obsidian brain/wiki/index.md`.
- Canonical VEYR brand core: `obsidian brain/wiki/projects/veyr/veyr-merkkern.md`.
- Decision record: `obsidian brain/wiki/decisions.md`.
- Unresolved questions: `obsidian brain/wiki/open-questions.md`.
- Append-only history: `obsidian brain/wiki/log.md`.
- Source registry: `obsidian brain/wiki/sources.md`.
<!-- second-brain-contract:end -->

## Start here — one command, any agent

```bash
python tools/brain-boot.py
```

Run this first, every time, whatever tool you are. It assembles the contract,
the canonical owner paths, the measured facts, the active plan and the current
health thresholds from the files that own them, so it can never be a stale copy.
`--compact` prints the header only; `--json` is machine readable.

Only one harness ever injected this automatically. If your tool did not, that is
expected: run the command yourself before you read or change anything.

## Mandatory orientation

1. Read Current State first and inspect the **relevant `verified_scope`**; global `verified_at` is only the newest measurement anywhere in that note.
2. Read HOT for the active plan.
3. Route substantial/cross-domain work with `python tools/brain-context.py --query "<task>"`; open only its owners. Index is the manual fallback, not an extra encyclopedia to load by default.
4. Every VEYR task reads `veyr-merkkern.md` before task details. Its main belief, feeling-first method, volume axis and unmarked-product rule are `beslist`; public core terminology and the ritual as customer habit remain `voorstel` until Serhat decides them.
5. Before changing decided design read Decisions; before filling a gap read Open Questions.
6. Current State wins only for the scope and time it measured. Preserve conflicts and reverify mutable facts when they matter. MCP access is not automatic knowledge; disk is the fallback.

## Status and evidence

Lifecycle:

`idee → voorstel → beslist → in-draft → gepubliceerd → live-geverifieerd → vervangen`

Statuses are not interchangeable. A decision or accepted risk is not execution, proof or legal approval; a draft is not live; publication is not live verification. Never call an external/storefront change “done”.

| Class | Rule |
|---|---|
| **Owner declaration** — policy, price band, audience, brand direction, publication choice | Serhat’s dated declaration is the fact; never demand substantiation or label it unconfirmed |
| **Measurable external state** — plan, inventory, themes, orders, live copy | Remeasure the relevant live system; it goes stale |
| **Third-party fact** — material, resistance, supplier stock, law | Requires external evidence |
| **Derived analysis** — market/audience/concept reasoning | Cite source and date; revise with better evidence |

An owner can decide his policy; he cannot declare a supplier’s product property, legislation or platform state into truth.

## One fact, one owner

- A volatile fact is asserted in exactly one living note; other pages link to it.
- `fact_carrier: false` means a page quotes evidence/warnings and cannot prove current state.
- `updated:` is mandatory on fact-bearing pages.
- `tools/brain-check.py` measures drift, scoped freshness, route integrity and context health without API tokens. It runs on every platform; `tools/brain-check.ps1` is only a Windows wrapper around it. Its alarms are binding; diagnosis lives in `wiki/kennis/brein-architectuur.md`.
- Default retrieval excludes Log, archive, raw sources and historical/replaced notes unless the query explicitly asks for history/provenance.

## Verification and external changes

- Reverify the scopes a task actually uses: plans, inventory, themes, storefront, orders, account state and third-party capability. Owner declarations are recorded, not verified.
- Keep review, implementation, publication and live verification separate.
- Do not publish, send, purchase, delete externally or make another irreversible business change without explicit authority for that action.
- Never silently resolve a contradiction; record evidence, date and remaining uncertainty.

## Durable writeback

| New information | Owner |
|---|---|
| Verified fact | Correct project owner; also Current State if the operational snapshot changes |
| Decision | Dated row in Decisions with rationale/risk |
| VEYR core direction or feeling | `veyr-merkkern.md`; product positioning/logo/claim policy stay in `veyr-brand.md` |
| Current action or blocker | HOT; never history there |
| Significant session | One concise Log entry; Log remains append-only |
| New source | Immutable raw source + Sources registry + useful synthesis in its owner note |
| Replaced knowledge | Explicit status/supersession link; archive only wholly retired notes; never hard-delete durable knowledge |

Use meaningful wikilinks, not decorative graph density.

## Change safety — Git and the gates

This section is binding for **every** agent, not only the one whose entry file
you happen to be reading. Rationale and the wider harness policy live in
`wiki/kennis/github-ai-samenwerking.md`; the rules themselves live here because
that is the file all agents read.

- **The default branch takes changes only through a reviewed pull request.**
  Never commit or push to `main` directly. Create a small task branch, open a
  pull request, and let the checks run. This is not a preference: branch
  protection is unavailable on the current account tier, so the gate is
  procedural and depends on you honouring it. `tools/brain-preflight.py` refuses
  to pass on the default branch as a mechanical backstop, but the backstop is
  not the rule — you are.
- **Run the gate before you commit:** `python tools/brain-preflight.py --staged`.
  It audits the exact bytes in the Git index, not the mutable worktree. Use
  `--tracked` for a clean-clone or CI check. A green run is required; a red one
  is binding.
- **One coherent change per commit**, with a message that says what changed and
  what evidence supports it. Never rewrite history on a branch someone else may
  have checked out: no rebase, amend or force-push there.
- **Never use a destructive command to clean up after yourself.** `git reset
  --hard`, `git checkout -- .` and `git clean` discard uncommitted work that may
  not be yours. Commit first, then experiment.
- `python` must resolve to Python 3 on `PATH`; every tool in `tools/` is Python
  and runs on Windows, Linux and macOS alike.

A merge is transport, not proof. Green checks say the repository version passes
its own checks — never that a fact is current, that a decision is approved, or
that an external change is live.

## Collaboration and privacy

- One writer per note. Reread immediately before patching if another agent/app may have written.
- Never copy passwords, tokens, signed URLs or unnecessary identity/contact data into notes, prompts, logs or exports.
- Machine paths belong in `CLAUDE.local.md`, not portable knowledge.
- Do not duplicate existing private operational data unless the task strictly requires it.
