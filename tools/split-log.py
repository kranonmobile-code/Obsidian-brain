#!/usr/bin/env python3
"""split-log.py - rotate verbose log entries without losing history.

The active log keeps every original header plus a pointer. Full text moves to a
new, immutable part archive. Existing archives are never overwritten. Writes are
UTF-8 without BOM, line endings follow the file that is already on disk, and the
active log is replaced atomically with a recoverable backup after validation.

Usage:
  python tools/split-log.py
  python tools/split-log.py --execute

This is the single implementation. It replaced the PowerShell original on
2026-09-07 for the same reason brain-check did on 2026-08-24: the prescribed fix
for a binding T5 alarm has to be reachable from every platform, and a .ps1 is
not reachable from the Linux and macOS sessions that do most of the work.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import os
import re
import sys
import uuid

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VAULT = os.path.join(REPO, "obsidian brain")
WIKI = os.path.join(VAULT, "wiki")
LOG = os.path.join(WIKI, "log.md")
ARCHIEF = os.path.join(VAULT, "archief")

ENTRY_RX = re.compile(r"(?m)^## \[(\d{4}-\d{2}-\d{2})\]([^\r\n]*)")
COUNT_RX = re.compile(r"(?m)^## \[\d{4}-\d{2}-\d{2}\]")
POINTER_RX = re.compile(r"Volledige tekst:\s*\[\[log-detail-")


def read_utf8(path: str) -> str:
    with open(path, encoding="utf-8", newline="") as fh:
        text = fh.read()
    return text.lstrip("﻿")


def write_new_utf8(path: str, text: str) -> None:
    """Create-only write: refuses to clobber an existing archive part."""
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o644)
    with os.fdopen(fd, "wb") as fh:
        fh.write(text.encode("utf-8"))


def sha256(path: str) -> str:
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def unique_part_path(month: str) -> str:
    part = 1
    while True:
        suffix = "" if part == 1 else f"-part{part}"
        candidate = os.path.join(ARCHIEF, f"log-detail-{month}{suffix}.md")
        if not os.path.exists(candidate):
            return candidate
        part += 1


def unique_backup_path(now: dt.datetime) -> str:
    stamp = now.strftime("%Y%m%d-%H%M%S")
    n = 1
    while True:
        suffix = "" if n == 1 else f"-{n}"
        candidate = os.path.join(ARCHIEF, f"log-pre-rotation-{stamp}{suffix}.bak")
        if not os.path.exists(candidate):
            return candidate
        n += 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--execute", action="store_true",
                    help="actually rotate; without it this is a dry run")
    ap.add_argument("--min-days", type=int, default=0,
                    help="minimum age in days before an entry may be rotated")
    ap.add_argument("--min-chars", type=int, default=600,
                    help="only entries longer than this are candidates")
    ap.add_argument("--target-kb", type=int, default=40,
                    help="the T5 threshold the projection must reach")
    ap.add_argument("--include-today", action="store_true",
                    help="allow rotating entries written today (off by default)")
    args = ap.parse_args()

    if args.target_kb < 10:
        print("target-kb moet minstens 10 zijn", file=sys.stderr)
        return 2
    if not os.path.isfile(LOG):
        print("log.md niet gevonden", file=sys.stderr)
        return 2

    now = dt.datetime.now()
    today = now.date()
    initial_hash = sha256(LOG)
    raw = read_utf8(LOG)

    # Follow the file that is on disk. The PowerShell original hardcoded CRLF,
    # which rewrote every line of an LF checkout and buried the real change.
    nl = "\r\n" if "\r\n" in raw else "\n"

    matches = list(ENTRY_RX.finditer(raw))
    if not matches:
        print("geen logentries herkend", file=sys.stderr)
        return 2

    preamble = raw[: matches[0].start()]
    entries = []
    for i, m in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(raw)
        full = raw[m.start():end]
        try:
            date = dt.date.fromisoformat(m.group(1))
        except ValueError:
            date = dt.date.min
        entries.append({
            "index": i,
            "maand": m.group(1)[:7],
            "kop": m.group(0).rstrip(),
            "volledig": full,
            "tekens": len(full),
            "ouderdom": (today - date).days,
            "is_pointer": bool(POINTER_RX.search(full)),
            "splits": False,
            "doel_stem": None,
        })

    selected = []
    for e in entries:
        if e["is_pointer"]:
            continue
        if e["tekens"] <= args.min_chars:
            continue
        if args.include_today:
            if e["ouderdom"] < args.min_days:
                continue
        elif e["ouderdom"] <= args.min_days:
            continue
        selected.append(e)

    if not selected:
        non_pointers = sum(1 for e in entries if not e["is_pointer"])
        long_entries = sum(1 for e in entries if e["tekens"] > args.min_chars)
        print(f"Geen veilige rotatiekandidaten gevonden. entries={len(entries)}; "
              f"nonPointers={non_pointers}; long={long_entries}; "
              f"keepToday={not args.include_today}; minDays={args.min_days}")
        return 0

    for e in selected:
        e["splits"] = True

    months = {}
    for e in selected:
        months.setdefault(e["maand"], []).append(e)

    target_by_month = {}
    reserved = set()
    for month in sorted(months):
        target = unique_part_path(month)
        while target in reserved:            # two months never collide, but be exact
            target = unique_part_path(month)
        reserved.add(target)
        target_by_month[month] = target
        stem = os.path.splitext(os.path.basename(target))[0]
        for e in months[month]:
            e["doel_stem"] = stem

    archive_texts = {}
    for month, group in months.items():
        target = target_by_month[month]
        stem = os.path.splitext(os.path.basename(target))[0]
        header = nl.join([
            "---",
            "tags: [archief, log-detail]",
            "project_id: serhat-second-brain",
            f"knowledge_id: {stem}",
            "type: log-detail",
            "status: historical",
            "fact_carrier: false",
            "lookup: true",
            f"updated: {today.isoformat()}",
            "---",
            "",
            f"# Logdetail {month} - {stem}",
            "",
            "> [!info] Immutable detail archive. The active [[log]] keeps every "
            "original header and points here.",
            "",
            "---",
            "",
        ])
        body = (nl + nl).join(e["volledig"].rstrip()
                              for e in sorted(group, key=lambda x: x["index"]))
        archive_texts[target] = header + body + nl

    parts = [preamble.rstrip(), nl + nl]
    for e in sorted(entries, key=lambda x: x["index"]):
        if e["splits"]:
            parts.append(f"{e['kop']}{nl}{nl}Volledige tekst: [[{e['doel_stem']}]]{nl}{nl}")
        else:
            parts.append(e["volledig"].rstrip())
            parts.append(nl + nl)
    new_log = "".join(parts).rstrip() + nl

    projected = len(new_log.encode("utf-8"))
    new_count = len(COUNT_RX.findall(new_log))
    if new_count != len(entries):
        print("entry count changed during projection", file=sys.stderr)
        return 3
    for e in selected:
        target = target_by_month[e["maand"]]
        if e["volledig"].rstrip() not in archive_texts[target]:
            print(f"archive projection mist entry {e['index']}", file=sys.stderr)
            return 3
        if f"Volledige tekst: [[{e['doel_stem']}]]" not in new_log:
            print(f"pointer projection mist entry {e['index']}", file=sys.stderr)
            return 3

    before_kb = os.path.getsize(LOG) / 1024
    print("===================================================================")
    print(f" SPLIT-LOG  {now.strftime('%Y-%m-%d %H:%M')}")
    print(f"  modus: {'UITVOEREN' if args.execute else 'DRY-RUN'}")
    print(f"  voor: {before_kb:.1f} KB, {len(entries)} entries")
    print(f"  selectie: {len(selected)} lange, niet-gesplitste entries")
    print(f"  projectie: {projected / 1024:.1f} KB, {new_count} entries; "
          f"target <= {args.target_kb} KB")
    print("===================================================================")
    for month in sorted(months):
        target = target_by_month[month]
        print(f"  nieuw archief: {os.path.relpath(target, REPO)} "
              f"({len(months[month])} entries)")
    for e in selected:
        print(f"    rotate: {e['kop'][:96]}  ({e['tekens']} tekens)")

    if projected > args.target_kb * 1024:
        print("Projectie blijft boven target-kb; verruim de veilige selectie expliciet.",
              file=sys.stderr)
        return 3
    if not args.execute:
        print("DRY-RUN. Draai opnieuw met --execute.")
        return 0

    if sha256(LOG) != initial_hash:
        print("log.md veranderde na preflight; afgebroken wegens andere writer",
              file=sys.stderr)
        return 4

    os.makedirs(ARCHIEF, exist_ok=True)
    for target, text in archive_texts.items():
        write_new_utf8(target, text)

    temp_log = os.path.join(WIKI, f".log-rotation-{uuid.uuid4().hex}.tmp")
    with open(temp_log, "wb") as fh:
        fh.write(new_log.encode("utf-8"))
    temp_check = read_utf8(temp_log)
    if (len(COUNT_RX.findall(temp_check)) != len(entries)
            or len(temp_check.encode("utf-8")) > args.target_kb * 1024):
        os.unlink(temp_log)
        print("temp-log validatie faalde; originele log is niet vervangen",
              file=sys.stderr)
        return 4

    backup = unique_backup_path(now)
    os.replace(LOG, backup)
    os.replace(temp_log, LOG)

    final = read_utf8(LOG)
    final_count = len(COUNT_RX.findall(final))
    if final_count != len(entries):
        print(f"post-commit entry count fout; herstelbaar via {backup}", file=sys.stderr)
        return 5

    print(f"backup: {os.path.relpath(backup, REPO)}")
    print(f"log.md nu: {os.path.getsize(LOG) / 1024:.1f} KB, {final_count} entries, "
          "UTF-8 zonder BOM")
    print("Controleer met python tools/brain-check.py.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
