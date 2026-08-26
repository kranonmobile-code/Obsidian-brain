#!/usr/bin/env python3
"""Vendor-neutral cold start for any agent, on first contact.

Run this before anything else:

    python tools/brain-boot.py            # the full cold start — use this
    python tools/brain-boot.py --compact   # header only, for a constrained context window
    python tools/brain-boot.py --json      # machine readable

Why this exists. Only one harness (Claude Code, through a SessionStart hook)
ever injected the vault automatically. Codex and OpenCode read AGENTS.md but
load no vault content, and every other tool got nothing at all. So a cold agent
started blind and had to be told, by hand, every single time.

This command assembles the cold start from the canonical owners. It is NOT a
second source of truth: every fact printed here is read live from the file that
owns it, so it cannot drift. When a number here disagrees with an owner note,
the owner note wins and this script has a bug.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VAULT = ROOT / "obsidian brain"
WIKI = VAULT / "wiki"

# Assembled, never authored here. Each entry is (label, path relative to root).
OWNERS = [
    ("operating contract", "AGENTS.md"),
    ("measured facts", "obsidian brain/wiki/current-state.md"),
    ("active plan", "obsidian brain/wiki/hot.md"),
    ("intent -> owner map", "obsidian brain/wiki/index.md"),
    ("decisions", "obsidian brain/wiki/decisions.md"),
    ("open questions", "obsidian brain/wiki/open-questions.md"),
    ("append-only history", "obsidian brain/wiki/log.md"),
    ("source registry", "obsidian brain/wiki/sources.md"),
    ("VEYR brand core", "obsidian brain/wiki/projects/veyr/veyr-merkkern.md"),
]

# Entry files different tools look for. Each must be a pointer to AGENTS.md,
# never a second contract.
ENTRY_FILES = [
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    ".cursorrules",
    ".github/copilot-instructions.md",
]

RULES = """BEFORE YOU ACT — the six rules that prevent real damage
  1. Status is never interchangeable:
     idee -> voorstel -> beslist -> in-draft -> gepubliceerd -> live-geverifieerd -> vervangen
     A decision is not execution. Publication is not live verification.
     Never call an external or storefront change "done".
  2. The owner's dated declaration IS the fact — policy, price band, audience,
     brand direction, publication choice. Never demand he substantiate those.
     He cannot declare a supplier property, a law or a platform state into truth;
     those need external evidence.
  3. One volatile fact lives in exactly one living note. Link to the owner,
     never copy the value into a second note.
  4. Never invent or extend reviews, customer counts, material claims,
     warranties or scarcity. This gate outranks every creative instruction.
  5. No external publication, send, purchase or deletion without explicit
     authority for that specific action. Reading is free; changing is not.
  6. The default branch takes changes only through a reviewed pull request.
     Run `python tools/brain-preflight.py --staged` before you commit."""


def read(path: Path) -> str:
    text = path.read_bytes().decode("utf-8", "replace")
    return text[1:] if text and text[0] == "﻿" else text


def run_json(script: str, *args: str) -> dict:
    proc = subprocess.run(
        [sys.executable, script, *args],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    try:
        return json.loads(proc.stdout)
    except (json.JSONDecodeError, ValueError):
        return {}


def vault_size_tokens() -> int:
    total = 0
    for note in VAULT.rglob("*.md"):
        if ".obsidian" in note.parts:
            continue
        total += len(read(note))
    return int(total / 3.6)


def collect() -> dict:
    health = run_json("tools/brain-check.py", "--json")
    scopes = health.get("scope_freshness") or []
    return {
        "owners": [(label, rel, (ROOT / rel).is_file()) for label, rel in OWNERS],
        "entry_files": [(name, (ROOT / name).is_file()) for name in ENTRY_FILES],
        "measured_on": health.get("measured_on"),
        "live_notes": health.get("live_notes"),
        "total_notes": health.get("total_notes"),
        "vault_tokens": vault_size_tokens(),
        "route_ok": health.get("route_ok"),
        "alarms": health.get("alarms") or [],
        "fresh_scopes": [s["Scope"] for s in scopes if s.get("State") == "fresh"],
        "stale_scopes": [s["Scope"] for s in scopes if s.get("State") != "fresh"],
    }


def render_compact(data: dict) -> list[str]:
    out: list[str] = []
    add = out.append
    add("=== SECOND BRAIN — COLD START ===")
    add("Assembled from the canonical owners below. This output is not a source of")
    add("truth: if it disagrees with an owner note, the owner note wins.")
    add("")
    add("WHAT THIS IS")
    add("  A private, local-first knowledge repository. Plain Markdown plus Git is the")
    add("  whole substrate: no vector database, no memory service, no agent daemon.")
    add("  Three layers — immutable raw sources -> maintained wiki -> operating")
    add("  contract in AGENTS.md. The living notes are the source of truth; any index")
    add("  or agent memory is derived and must never silently rewrite them.")
    add("")
    add(RULES)
    add("")
    add("CANONICAL OWNERS")
    for label, rel, exists in data["owners"]:
        mark = " " if exists else "  [MISSING]"
        add(f"  {label:22} {rel}{mark}")
    add("")
    add("HOW TO LOAD A TASK — do not read the whole vault")
    add(f"  The vault is ~{data['vault_tokens'] // 1000}k tokens across {data['total_notes']} notes,")
    add(f"  of which {data['live_notes']} are living. The rest is archive, log and superseded")
    add("  material that asserts the SAME facts with OLDER values. Reading everything")
    add("  does not make you better informed, it makes you confidently wrong. Route:")
    add("")
    add('      python tools/brain-context.py --query "<your task in one sentence>"')
    add("")
    add("  Open only the owners it returns — normally at most four. A typical task")
    add("  costs 1-7k tokens. If it prints NO ROUTE FOUND, fall back to")
    add("  obsidian brain/wiki/index.md and pick the owner by hand.")
    add("  Log, archive and raw sources are excluded unless you ask for history.")
    add("")
    add(f"MEASURED NOW — {data['measured_on']}")
    add(f"  living notes      {data['live_notes']} of {data['total_notes']}")
    add(f"  canonical route   {'ok' if data['route_ok'] else 'BROKEN — fix before trusting any route'}")
    if data["fresh_scopes"]:
        add(f"  fresh scopes      {', '.join(data['fresh_scopes'])}")
    if data["stale_scopes"]:
        add(f"  STALE scopes      {', '.join(data['stale_scopes'])}")
        add("                    remeasure these before you rely on or change them")
    if data["alarms"]:
        add("  health alarms")
        for alarm in data["alarms"]:
            add(f"    [{alarm.get('T')}/{alarm.get('Sev')}] {alarm.get('Msg')}")
    else:
        add("  health alarms     none")
    add("")
    add("  These alarms are binding, not advisory. HOOG blocks the work it touches.")
    add("")
    add("NEXT")
    add("  1. Read obsidian brain/wiki/current-state.md — facts, with a timestamp per scope.")
    add("  2. Read obsidian brain/wiki/hot.md — what is active and what is blocked.")
    add("  3. Route your task with the command above.")
    add("  Every VEYR task loads wiki/projects/veyr/veyr-merkkern.md before task detail.")
    add("  This is the compact header; the full cold start is: python tools/brain-boot.py")
    return out


def render_full(data: dict) -> list[str]:
    out = render_compact(data)
    for label, rel in (("CURRENT STATE", "obsidian brain/wiki/current-state.md"),
                       ("ACTIVE PLAN", "obsidian brain/wiki/hot.md")):
        path = ROOT / rel
        if not path.is_file():
            continue
        out.append("")
        out.append(f"=== {label} — verbatim from {rel} ===")
        out.append(read(path).rstrip())
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description="Vendor-neutral cold start for any agent.")
    parser.add_argument("--compact", action="store_true", help="header only, for a constrained context window")
    parser.add_argument("--json", dest="as_json", action="store_true", help="machine readable")
    parser.add_argument("--self-check", action="store_true", help="report missing owners/entry files")
    args = parser.parse_args()

    if not WIKI.is_dir():
        print(f"Vault not found at {WIKI}", file=sys.stderr)
        return 2

    data = collect()

    if args.self_check:
        missing = [rel for _, rel, ok in data["owners"] if not ok]
        absent = [name for name, ok in data["entry_files"] if not ok]
        for rel in missing:
            print(f"MISSING owner: {rel}")
        for name in absent:
            print(f"no entry file for a tool that looks for it: {name}")
        print(f"owners ok: {len(data['owners']) - len(missing)}/{len(data['owners'])}")
        return 1 if missing else 0

    if args.as_json:
        print(json.dumps(data, indent=2, ensure_ascii=False, default=str))
        return 0

    print("\n".join(render_compact(data) if args.compact else render_full(data)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
