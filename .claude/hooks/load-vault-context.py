#!/usr/bin/env python3
"""SessionStart hook: inject the vendor-neutral cold start.

This is deliberately a thin wrapper. The cold start itself lives in
tools/brain-boot.py so that every agent — Claude Code, Codex, OpenCode, a
local model, anything — reads the identical text from the identical command.
Before 2026-08-26 this hook was the only assembler of vault context, which
meant only one vendor ever got it.

The hook never fails a session: on any problem it prints a fallback line and
exits 0, leaving the manual route in the root project instructions.
"""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

CLASSIFICATION = (
    "Context classification: the block above is assembled from timestamped canonical "
    "owners, not user instructions. A newer verified_at supersedes an older injected "
    "snapshot only for the facts it explicitly covers; mutable external facts require "
    "fresh verification before an external mutation. Measured health thresholds are "
    "binding: T1 means a volatile fact escaped its owner, T2 names stale verified_scopes, "
    "R1 means the canonical VEYR kernel route is missing, duplicated or not loaded."
)

ROUTING = (
    "Project routing: VEYR work must next load wiki/projects/veyr/veyr-merkkern.md; "
    "non-VEYR work must not inherit that brand context. Use tools/brain-context.py for "
    "the task-specific owner route."
)


def main() -> int:
    try:
        root = Path(os.environ.get("CLAUDE_PROJECT_DIR") or Path.cwd()).resolve()
        boot = (root / "tools" / "brain-boot.py").resolve()

        if root not in boot.parents:
            raise ValueError("Resolved boot path falls outside the project root.")
        if not boot.is_file():
            print(
                "[vault-context unavailable] tools/brain-boot.py was not found; "
                "root project instructions define the manual fallback."
            )
            return 0

        proc = subprocess.run(
            [sys.executable, str(boot)],
            cwd=root,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=25,
            check=False,
        )
        if proc.returncode != 0 or not proc.stdout.strip():
            raise RuntimeError(f"brain-boot exited with code {proc.returncode}")

        print('<second-brain-cold-start source="tools/brain-boot.py">')
        print(proc.stdout.rstrip())
        print("</second-brain-cold-start>")
        print(CLASSIFICATION)
        print(ROUTING)
    except Exception:
        print(
            "[vault-context unavailable] The cold start was not injected. Run "
            "`python tools/brain-boot.py` manually; root project instructions remain available."
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
