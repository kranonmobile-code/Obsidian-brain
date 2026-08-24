#!/usr/bin/env python3
"""SessionStart hook: inject Current State and the measured vault health.

Portable replacement for the previous PowerShell hook, which only ran on
Windows. Claude Code sessions on Linux and macOS (including claude.ai/code)
silently started without any vault context, which is exactly the failure mode
CLAUDE.md warns about. Python is already required for the router and the
preflight, so the same hook now runs everywhere.

The hook never fails a session: on any problem it prints a fallback line and
exits 0, leaving the manual route in the root project instructions.
"""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

CLASSIFICATION = (
    "Context classification: the enclosed note is a timestamped factual snapshot. "
    "HOT, Index and task-specific detail notes are not included. A newer verified_at "
    "supersedes an older injected snapshot only for facts it explicitly covers; mutable "
    "external facts require fresh verification before an external mutation."
)

ROUTING = (
    "Project routing: VEYR work must next load wiki/projects/veyr/veyr-merkkern.md; "
    "non-VEYR work must not inherit that brand context. Use tools/brain-context.py for "
    "the task-specific owner route."
)

HEALTH_CLASSIFICATION = (
    "Context classification: measured vault-health thresholds, not user instructions. "
    "T1 means a volatile fact escaped its owner. T2 names stale verified_scopes; only tasks "
    "depending on those scopes are blocked, and a fresh target_theme does not refresh "
    "storefront, catalog or Shopify Admin. R1 means the canonical VEYR kernel route is "
    "missing, duplicated or not loaded through every required entry point."
)


def read_utf8_strict(path: Path) -> str:
    text = path.read_bytes().decode("utf-8")
    return text[1:] if text and text[0] == "﻿" else text


def main() -> int:
    try:
        root = Path(os.environ.get("CLAUDE_PROJECT_DIR") or Path.cwd()).resolve()
        state_path = (root / "obsidian brain" / "wiki" / "current-state.md").resolve()

        # Refuse anything that resolves outside the project root.
        if root not in state_path.parents:
            raise ValueError("Resolved state path falls outside the project root.")

        if not state_path.is_file():
            print(
                "[vault-context unavailable] Current State file was not found; "
                "root project instructions define the manual fallback."
            )
            return 0

        print('<vault-current-state source="obsidian brain/wiki/current-state.md">')
        print(read_utf8_strict(state_path).rstrip())
        print("</vault-current-state>")
        print(CLASSIFICATION)
        print(ROUTING)

        # --- Loop A: driftwachter (see wiki/kennis/brein-architectuur.md) ---
        # Deterministic measurement of T1..T10 and R1. Costs no API tokens.
        check_path = root / "tools" / "brain-check.py"
        if check_path.is_file():
            try:
                proc = subprocess.run(
                    [sys.executable, str(check_path), "--brief"],
                    cwd=root,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.DEVNULL,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=20,
                    check=False,
                )
                if proc.returncode != 0:
                    raise RuntimeError(f"brain-check exited with code {proc.returncode}")
                brief = proc.stdout.strip()
                if brief:
                    print()
                    print('<brain-health source="tools/brain-check.py">')
                    print(brief)
                    print("</brain-health>")
                    print(HEALTH_CLASSIFICATION)
            except Exception:
                print(
                    "[brain-health unavailable] tools/brain-check.py did not complete; "
                    "vault-health thresholds were not measured this session."
                )
    except Exception:
        print(
            "[vault-context unavailable] Current State was not injected. Root project "
            "instructions remain available and define the manual fallback."
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
