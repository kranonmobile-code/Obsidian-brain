#!/usr/bin/env python3
"""Run the deterministic Second Brain checks as one portable command."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent


def execute(command: list[str]) -> tuple[int, str, str]:
    proc = subprocess.run(
        command,
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    return proc.returncode, proc.stdout, proc.stderr


def parse_json(label: str, output: str) -> dict[str, object]:
    try:
        return json.loads(output)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"{label} returned invalid JSON: {exc}") from exc


def index_tree() -> tuple[str | None, str | None]:
    code, out, err = execute(["git", "write-tree"])
    if code:
        return None, err.strip() or "git write-tree failed"
    return out.strip(), None


def worktree_matches_index() -> tuple[bool, str | None]:
    code, _, err = execute(["git", "diff", "--no-ext-diff", "--quiet", "--exit-code", "--"])
    if code not in {0, 1}:
        return False, err.strip() or "git diff failed"
    if code == 1:
        return False, "unstaged tracked changes exist"
    code, out, err = execute(["git", "ls-files", "--others", "--exclude-standard", "-z"])
    if code:
        return False, err.strip() or "git ls-files failed"
    if out:
        return False, "untracked non-ignored files exist"
    return True, None


def main() -> int:
    parser = argparse.ArgumentParser(description="Run retrieval, vault-health and Git/privacy checks.")
    scan = parser.add_mutually_exclusive_group()
    scan.add_argument("--tracked", action="store_true", help="audit the exact tracked Git index (for CI)")
    scan.add_argument("--staged", action="store_true", help="audit exact staged additions/modifications")
    args = parser.parse_args()

    failures: list[str] = []
    warnings: list[str] = []
    guarded_index = args.tracked or args.staged
    tree_before: str | None = None

    if guarded_index:
        tree_before, error = index_tree()
        matches, mismatch = worktree_matches_index()
        if error:
            failures.append(f"could not capture Git index: {error}")
        if not matches:
            failures.append(
                "worktree does not match the Git index; stage all intended files before an exact preflight"
                + (f" ({mismatch})" if mismatch else "")
            )
        if failures:
            for failure in failures:
                print(f"FAIL {failure}")
            return 1

    code, out, err = execute([sys.executable, "tools/brain-context.py", "--self-test"])
    try:
        router = parse_json("brain-context self-test", out)
        if code or router.get("failures"):
            failures.append(f"router regression failed ({len(router.get('failures', []))} findings)")
        else:
            print(f"PASS router: {router.get('passed')}/{router.get('cases')} golden queries")
    except RuntimeError as exc:
        failures.append(str(exc))
        if err:
            warnings.append("router stderr was non-empty")

    shell = "powershell.exe" if os.name == "nt" else shutil.which("pwsh")
    if shell:
        code, out, err = execute(
            [
                shell,
                "-NoProfile",
                "-ExecutionPolicy",
                "Bypass",
                "-File",
                "tools/brain-check.ps1",
                "-Json",
            ]
        )
        try:
            health = parse_json("brain-check", out)
            high = [item for item in health.get("alarms", []) if item.get("Sev") == "HOOG"]
            if code or not health.get("route_ok", False) or high:
                failures.append(
                    f"vault health failed (route_ok={health.get('route_ok')}, high_alarms={len(high)})"
                )
            else:
                medium = [item for item in health.get("alarms", []) if item.get("Sev") == "MIDDEL"]
                print(
                    f"PASS vault: {health.get('live_notes')} living notes, "
                    f"route_ok, {len(medium)} review/freshness warnings"
                )
        except RuntimeError as exc:
            failures.append(str(exc))
            if err:
                warnings.append("brain-check stderr was non-empty")
    else:
        failures.append("PowerShell unavailable; fail-closed vault structural check could not run")

    audit_command = [sys.executable, "tools/brain-git-audit.py", "--json"]
    if args.tracked:
        audit_command.insert(-1, "--tracked")
    elif args.staged:
        audit_command.insert(-1, "--staged")
    code, out, err = execute(audit_command)
    try:
        audit = parse_json("brain-git-audit", out)
        if code or audit.get("errors"):
            failures.append(f"Git/privacy audit failed ({len(audit.get('errors', []))} errors)")
            for item in audit.get("errors", []):
                location = item.get("file")
                if item.get("line") is not None:
                    location = f"{location}:{item['line']}"
                print(f"ERROR {item.get('rule')} {location}")
        else:
            print(
                f"PASS Git/privacy: {audit.get('files_checked')} files, "
                f"{len(audit.get('warnings', []))} warnings"
            )
            for item in audit.get("warnings", []):
                warnings.append(f"{item.get('rule')} {item.get('file')}")
    except RuntimeError as exc:
        failures.append(str(exc))
        if err:
            warnings.append("brain-git-audit stderr was non-empty")

    if guarded_index:
        tree_after, error = index_tree()
        matches, mismatch = worktree_matches_index()
        if error:
            failures.append(f"could not recapture Git index: {error}")
        elif tree_after != tree_before:
            failures.append("Git index changed during preflight")
        if not matches:
            failures.append(
                "worktree diverged from the Git index during preflight"
                + (f" ({mismatch})" if mismatch else "")
            )

    for warning in warnings:
        print(f"WARN {warning}")
    for failure in failures:
        print(f"FAIL {failure}")

    if failures:
        return 1
    print("PREFLIGHT OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
