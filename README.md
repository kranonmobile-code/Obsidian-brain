# Obsidian Brain — Serhat Second Brain

Private, local-first knowledge repository for Serhat, VEYR and the parked Nachtwinkel project. Obsidian is the human interface; ordinary Markdown and Git are the portable substrate for Codex, Claude Code, OpenCode and future agents.

This repository deliberately does **not** depend on a paid memory MCP, a vector database or an autonomous agent daemon. The living notes are the source of truth. Search indexes, execution state and agent memory are derived layers that must never silently rewrite them.

## Start here

Any agent, any vendor, first contact — one command:

```bash
python tools/brain-boot.py
```

It assembles the operating contract, the canonical owner paths, the measured
facts, the active plan and the health thresholds from their owners. Nothing in
its output is authored there, so it cannot drift.


| Reader | Entry point |
|---|---|
| Human in Obsidian | Open `obsidian brain/` as the vault, then open [[Project Home]] or `wiki/index.md` |
| Codex | Reads `AGENTS.md` from the Git root |
| OpenCode | Reads the same root `AGENTS.md` |
| Claude Code | Reads `CLAUDE.md`, which imports `AGENTS.md` |

The mandatory knowledge path is:

```text
wiki/current-state.md
  -> wiki/hot.md
  -> tools/brain-context.py --query "<task>"
  -> only the returned canonical owners
```

For every VEYR task, `wiki/projects/veyr/veyr-merkkern.md` is loaded before task details.

## Useful commands

```bash
# Route a task to a small, authority-aware context pack
python tools/brain-context.py --query "<task>"

# Retrieval regression suite
python tools/brain-context.py --self-test

# Deterministic vault-health report
python tools/brain-check.py --json

# Full repository preflight: routing, health and Git/privacy audit
python tools/brain-preflight.py

# Immediately before a commit, audit the exact bytes in the Git index
python tools/brain-preflight.py --staged
```

```powershell
# Windows only: after installing the skill declared in skills-lock.json, expose it to Claude locally
powershell -NoProfile -ExecutionPolicy Bypass -File tools/setup-local-adapters.ps1
```

Every gate is Python, so the identical measurement runs on Windows, Linux, macOS, GitHub Actions
and remote Claude Code sessions; `python` must resolve to Python 3 on `PATH`. `tools/brain-check.ps1`
remains as a thin wrapper so previously documented PowerShell invocations keep working.
All checks are local and require no model API. GitHub Actions runs the same preflight on proposed changes.
The exact `--staged`/`--tracked` modes fail if non-ignored worktree files differ from the index, so an unstaged repair cannot accidentally make an unsafe staged commit look healthy.

## Repository model

- `AGENTS.md` and `CLAUDE.md` are the stable operating contract.
- `obsidian brain/wiki/` contains maintained synthesis and canonical owners.
- `obsidian brain/sources/` contains immutable provenance.
- `obsidian brain/archief/` and `wiki/log.md` preserve history but are excluded from default retrieval.
- `obsidian brain/assets/` contains selected canonical evidence and brand assets.
- `tools/` contains the deterministic router, health loops and preflight harness.
- `skills-lock.json` records the external project-skill source/hash; installed vendor skill code stays local under `.agents/skills/`. The setup script creates any agent-specific local link without duplicating it in Git.
- Bundled Obsidian-format skills and their license/provenance are documented in `THIRD_PARTY_NOTICES.md`.
- Large render intermediates, local plugin state, credentials and machine paths remain local through `.gitignore`.

The full synchronization and agent architecture is owned by `obsidian brain/wiki/kennis/github-ai-samenwerking.md`. The proposed Brand Brain view is mapped in `obsidian brain/wiki/projects/veyr/veyr-brand-brain-map.md`; it is a navigation layer, not a duplicate folder tree.

## Safe multi-agent workflow

1. Start from an up-to-date `main` and create a small task branch.
2. Route the task and read only its canonical owners.
3. Parallel agents may research or verify read-only.
4. Exactly one writer changes a given living note or shared checkout.
5. Meaning-changing promotion, external publication and other side effects keep an explicit approval gate.
6. Stage the intended diff, then run `python tools/brain-preflight.py --staged` before committing.
7. Commit one coherent change; use a pull request when another reviewer or agent is involved.

Git transports changes and preserves history. A Git merge alone is not evidence that a fact is current, that a decision is approved, or that an external change is live.
