#!/usr/bin/env python3
"""Fail-closed Git/privacy audit for the portable Second Brain.

The script never prints suspected secret values. It reports only a rule name,
repository-relative path and line number. It uses only the Python standard
library and can scan tracked files or all non-ignored commit candidates.
"""

from __future__ import annotations

import argparse
import fnmatch
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
GITHUB_OBJECT_LIMIT = 100 * 1024 * 1024
# The 14.29 MB AURELIS bundle slipped in under the old 20 MB warning, and a
# warning never fails the gate anyway. Largest legitimate tracked blob today
# is 4.1 MB, so 5 MB warns with zero false positives and 10 MB is an error.
LARGE_FILE_WARNING = 5 * 1024 * 1024
LARGE_FILE_ERROR = 10 * 1024 * 1024


FORBIDDEN_GLOBS = (
    "CLAUDE.local.md",
    ".claude/settings.local.json",
    ".claude/launch.json",
    ".claude/skills/open-edit/**",
    ".agents/skills/open-edit/**",
    ".codex-tmp/**",
    ".env",
    ".env.*",
    "**/*.pem",
    "**/*.key",
    "**/id_rsa",
    "**/id_ed25519",
    "**/__pycache__/**",
    "**/*.pyc",
    "obsidian brain/.obsidian/workspace*.json",
    "obsidian brain/.obsidian/plugins/**",
    "cut/**",
    "opt/**",
    "obsidian brain/assets/**/*.zip",
    "obsidian brain/assets/backups/**",
    "recept-*.json",
    "obsidian brain/assets/backups/shopify-products-backup-2026-08-12.json",
    "tools/.last-loops",
    "tools/classified.csv",
    "tools/stage-cleanup.ps1",
)


SECRET_PATTERNS = (
    ("private-key", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("github-token", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})\b")),
    ("openai-api-key", re.compile(r"\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}\b")),
    ("anthropic-api-key", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{20,}\b")),
    ("shopify-token", re.compile(r"\bshp(?:at|ca|pa|ss)_[A-Za-z0-9]{20,}\b", re.IGNORECASE)),
    ("slack-token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{20,}\b")),
    ("aws-access-key", re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b")),
    # The MCP servers this project actually connects to hand out these shapes:
    # Google/Gmail keys, Supabase anon/service JWTs and Stripe-style keys were
    # not covered by the patterns above.
    ("google-api-key", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("jwt", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b")),
    ("stripe-key", re.compile(r"\b[sr]k_(?:live|test)_[A-Za-z0-9]{20,}\b")),
    (
        "bearer-header",
        re.compile(r"(?i)\bauthorization\s*[:=]\s*[\"']?bearer\s+[A-Za-z0-9._~+/-]{20,}"),
    ),
    (
        "credential-assignment",
        re.compile(
            r"(?i)\b(?:api[_-]?key|access[_-]?token|auth[_-]?token|password|secret)\b"
            r"\s*[:=]\s*[\"']?[A-Za-z0-9+/=_-]{24,}"
        ),
    ),
    (
        "signed-url",
        re.compile(r"(?i)[?&](?:x-amz-signature|signature|access_token)=[A-Za-z0-9%+/=_-]{20,}"),
    ),
)


ABSOLUTE_PATH_PATTERNS = (
    # Plain text uses ``C:\Users\`` while JSON escapes every slash as
    # ``C:\\Users\\``. Accept one or two backslashes at each boundary.
    re.compile(r"(?i)\b[A-Z]:(?:\\\\|\\)Users(?:\\\\|\\)"),
    re.compile(r"(?<![A-Za-z0-9])/(?:Users|home)/[A-Za-z0-9._-]+/"),
)


PORTABLE_TEXT_SUFFIXES = {
    ".css", ".html", ".js", ".json", ".md", ".mjs", ".ps1", ".py",
    ".sh", ".toml", ".txt", ".yaml", ".yml",
}


def run_git(*args: str) -> bytes:
    proc = subprocess.run(
        ["git", *args],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    if proc.returncode:
        raise RuntimeError(proc.stderr.decode("utf-8", "replace").strip() or "git command failed")
    return proc.stdout


def git_names(mode: str) -> list[str]:
    if mode == "tracked":
        raw = run_git("ls-files", "-z")
    elif mode == "staged":
        raw = run_git("diff", "--cached", "--name-only", "--diff-filter=ACMRT", "-z")
    else:
        raw = run_git("ls-files", "--cached", "--others", "--exclude-standard", "-z")
    names = []
    for item in raw.split(b"\0"):
        if not item:
            continue
        names.append(item.decode("utf-8", "surrogateescape"))
    return sorted(set(names))


def index_entries() -> dict[str, tuple[str, str]]:
    """Return stage-zero index mode/blob pairs without checking files out."""
    raw = run_git("ls-files", "--stage", "-z")
    entries: dict[str, tuple[str, str]] = {}
    for item in raw.split(b"\0"):
        if not item:
            continue
        try:
            metadata, raw_name = item.split(b"\t", 1)
            mode, object_id, stage = metadata.decode("ascii").split()
        except (ValueError, UnicodeDecodeError) as exc:
            raise RuntimeError("could not parse Git index metadata") from exc
        name = raw_name.decode("utf-8", "surrogateescape")
        if stage != "0":
            raise RuntimeError(f"unmerged Git index entry: {name}")
        if name in entries:
            raise RuntimeError(f"duplicate Git index entry: {name}")
        entries[name] = (mode, object_id)
    return entries


def read_index_blobs(object_ids: list[str]) -> dict[str, bytes]:
    """Read exact index blobs in one cat-file batch, bypassing checkout filters."""
    ordered = list(dict.fromkeys(object_ids))
    if not ordered:
        return {}
    proc = subprocess.run(
        ["git", "cat-file", "--batch"],
        cwd=ROOT,
        input="".join(f"{object_id}\n" for object_id in ordered).encode("ascii"),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    if proc.returncode:
        raise RuntimeError(proc.stderr.decode("utf-8", "replace").strip() or "git cat-file failed")

    output = proc.stdout
    cursor = 0
    blobs: dict[str, bytes] = {}
    for requested in ordered:
        newline = output.find(b"\n", cursor)
        if newline < 0:
            raise RuntimeError("truncated git cat-file header")
        header = output[cursor:newline].decode("ascii", "replace")
        cursor = newline + 1
        parts = header.split()
        if len(parts) != 3 or parts[1] != "blob":
            raise RuntimeError(f"unexpected git object for index blob {requested}")
        try:
            size = int(parts[2])
        except ValueError as exc:
            raise RuntimeError("invalid git cat-file size") from exc
        end = cursor + size
        if end >= len(output) or output[end:end + 1] != b"\n":
            raise RuntimeError("truncated git cat-file payload")
        blobs[requested] = output[cursor:end]
        cursor = end + 1
    if cursor != len(output):
        raise RuntimeError("unexpected trailing git cat-file output")
    return blobs


def materialize_exact_index(names: list[str], base: Path) -> list[Path]:
    """Materialize requested paths from exact index blobs into a private temp tree."""
    entries = index_entries()
    missing = [name for name in names if name not in entries]
    if missing:
        raise RuntimeError("index entries disappeared during audit: " + ", ".join(missing))

    unsupported = [name for name in names if entries[name][0] not in {"100644", "100755"}]
    if unsupported:
        raise RuntimeError("unsupported Git index mode: " + ", ".join(unsupported))

    blobs = read_index_blobs([entries[name][1] for name in names])
    paths: list[Path] = []
    for name in names:
        relative_path = Path(name)
        if relative_path.is_absolute() or ".." in relative_path.parts:
            raise RuntimeError(f"unsafe Git index path: {name}")
        path = base / relative_path
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(blobs[entries[name][1]])
        paths.append(path)
    return paths


def paths_for(names: list[str], base: Path) -> list[Path]:
    paths = []
    for name in names:
        path = base / name
        if path.is_file():
            paths.append(path)
    return sorted(set(paths))


def fallback_paths() -> list[Path]:
    excluded_dirs = {".git", ".codex-tmp", "__pycache__", "node_modules", "cut", "opt"}
    paths: list[Path] = []
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [name for name in dirs if name not in excluded_dirs]
        for name in files:
            paths.append(Path(base) / name)
    return sorted(paths)


def relative(path: Path, base: Path = ROOT) -> str:
    return path.relative_to(base).as_posix()


def matches_forbidden(path: str) -> bool:
    lower = path.lower()
    return any(fnmatch.fnmatch(lower, pattern.lower()) for pattern in FORBIDDEN_GLOBS)


def looks_binary(path: Path) -> bool:
    try:
        with path.open("rb") as handle:
            sample = handle.read(8192)
    except OSError:
        return True
    return b"\0" in sample


def audit_rule_self_check() -> bool:
    """Keep the machine-path rule honest for plain text and JSON escaping."""
    windows_plain = "C:" + "\\" + "Users" + "\\" + "example" + "\\file.txt"
    windows_json = '{"path":"C:' + "\\\\" + "Users" + "\\\\" + 'example\\\\file.txt"}'
    samples = (
        windows_plain,
        windows_json,
        "/home/example/file.txt",
    )
    return all(any(pattern.search(sample) for pattern in ABSOLUTE_PATH_PATTERNS) for sample in samples)


def audit(paths: list[Path], base: Path = ROOT) -> dict[str, object]:
    errors: list[dict[str, object]] = []
    warnings: list[dict[str, object]] = []

    for path in paths:
        rel = relative(path, base)
        if matches_forbidden(rel):
            errors.append({"rule": "forbidden-portable-path", "file": rel, "line": None})

        try:
            size = path.stat().st_size
        except OSError:
            errors.append({"rule": "unreadable-file", "file": rel, "line": None})
            continue

        if size >= GITHUB_OBJECT_LIMIT:
            errors.append({"rule": "github-object-limit", "file": rel, "line": None})
        elif size >= LARGE_FILE_ERROR:
            errors.append({"rule": "oversized-git-object", "file": rel, "line": None})
        elif size >= LARGE_FILE_WARNING:
            warnings.append({"rule": "large-git-object", "file": rel, "line": None})

        if looks_binary(path):
            continue

        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue

        for line_number, line in enumerate(text.splitlines(), start=1):
            for name, pattern in SECRET_PATTERNS:
                if pattern.search(line):
                    errors.append({"rule": name, "file": rel, "line": line_number})

            if path.suffix.lower() in PORTABLE_TEXT_SUFFIXES and rel != "tools/brain-git-audit.py":
                if any(pattern.search(line) for pattern in ABSOLUTE_PATH_PATTERNS):
                    errors.append({"rule": "machine-absolute-path", "file": rel, "line": line_number})

    return {
        "files_checked": len(paths),
        "errors": errors,
        "warnings": warnings,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit portable Git candidates without printing secrets.")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--tracked", action="store_true", help="scan files already tracked by Git")
    group.add_argument("--staged", action="store_true", help="scan only staged additions/modifications")
    parser.add_argument("--json", action="store_true", help="emit JSON")
    args = parser.parse_args()

    mode = "tracked" if args.tracked else "staged" if args.staged else "candidates"
    if mode == "candidates":
        try:
            report = audit(paths_for(git_names(mode), ROOT))
        except (FileNotFoundError, RuntimeError):
            report = audit(fallback_paths())
    else:
        # Never audit staged/tracked names against the mutable worktree or
        # checkout filters. Capture the index tree before even enumerating
        # names, then reject a concurrent ``git add`` anywhere in the scan.
        try:
            with tempfile.TemporaryDirectory(prefix="brain-git-index-") as temp_dir:
                snapshot = Path(temp_dir)
                tree_before = run_git("write-tree").strip()
                names = git_names(mode)
                paths = materialize_exact_index(names, snapshot)
                report = audit(paths, snapshot)
                tree_after = run_git("write-tree").strip()
                if tree_before != tree_after:
                    report["errors"].append(
                        {"rule": "index-changed-during-audit", "file": ".git/index", "line": None}
                    )
        except (FileNotFoundError, OSError, RuntimeError) as exc:
            print(f"Could not materialize the exact Git index: {exc}", file=sys.stderr)
            return 2
    if not audit_rule_self_check():
        report["errors"].append(
            {"rule": "audit-rule-self-test", "file": "tools/brain-git-audit.py", "line": None}
        )
    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(
            f"Git/privacy audit: {report['files_checked']} files, "
            f"{len(report['errors'])} errors, {len(report['warnings'])} warnings"
        )
        for finding in [*report["errors"], *report["warnings"]]:
            location = finding["file"]
            if finding["line"] is not None:
                location += f":{finding['line']}"
            level = "ERROR" if finding in report["errors"] else "WARN"
            print(f"{level} {finding['rule']} {location}")

    return 1 if report["errors"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
