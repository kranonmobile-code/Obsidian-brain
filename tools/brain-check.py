#!/usr/bin/env python3
"""Deterministic health measurement of the second brain, on every platform.

Measures T1..T10 and R1 from "obsidian brain/wiki/kennis/brein-architectuur.md".
Costs zero API tokens: everything is file measurement and regex.

This is a faithful port of tools/brain-check.ps1. The PowerShell version only
runs where PowerShell exists, which locked the health gate to Windows and
forced GitHub Actions onto a windows-latest runner. Python is already the
required interpreter for the router and the preflight, so the same measurement
now runs on Windows, Linux, macOS, CI and remote Claude Code sessions.

Usage:
  python tools/brain-check.py                 # full report
  python tools/brain-check.py --brief         # max 6 lines, for the SessionStart hook
  python tools/brain-check.py --json          # machine readable
  python tools/brain-check.py --scope catalog # raise a task-relevant stale scope to HOOG

Scope rule: only LIVING notes count for fact spreading.
Living = wiki/**.md, excluding archief/ and log.md.
Sources (sources/) are immutable and never count as fact carriers.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent.parent
VAULT = ROOT / "obsidian brain"
WIKI = VAULT / "wiki"

LIFECYCLE = (
    "idee",
    "voorstel",
    "beslist",
    "in-draft",
    "gepubliceerd",
    "live-geverifieerd",
    "vervangen",
)

SEV_ORDER = {"HOOG": 0, "MIDDEL": 1, "LAAG": 2}

# .NET [int] and [math]::Round use banker's rounding; Python's round() does the
# same, so the two implementations agree on every measured value.


def to_int(value: float) -> int:
    return int(round(value))


def round1(value: float) -> float:
    return round(value, 1)


def read_utf8_strict(path: Path) -> str:
    text = path.read_bytes().decode("utf-8")  # raises UnicodeDecodeError on invalid UTF-8
    if text and text[0] == "﻿":
        return text[1:]
    return text


def rel_posix(path: Path, base: Path) -> str:
    return str(PurePosixPath(path.relative_to(base).as_posix()))


def has_path_segment(path: Path, base: Path, segment: str) -> bool:
    """Separator-agnostic replacement for the Windows-only '*\\segment\\*' test."""
    return segment in path.relative_to(base).parts[:-1]


def unique_ci(values: list[str]) -> list[str]:
    """PowerShell's Select-Object -Unique compares strings case-insensitively."""
    seen: set[str] = set()
    out: list[str] = []
    for value in values:
        key = value.casefold()
        if key not in seen:
            seen.add(key)
            out.append(value)
    return out


class Note:
    __slots__ = (
        "name",
        "path",
        "modified",
        "raw",
        "is_live",
        "tokens",
        "updated",
        "verified",
        "review",
        "no_facts",
        "lookup",
        "body_links",
        "foot_links",
    )

    def __init__(self, name: str, path: Path, modified: datetime, raw: str, is_live: bool):
        self.name = name
        self.path = path
        self.modified = modified
        self.raw = raw
        self.is_live = is_live
        self.tokens = to_int(len(raw) / 3.6)
        self.updated = _first_group(r"(?m)^updated:\s*(\S+)", raw)
        self.verified = _first_group(r"(?m)^verified_at:\s*(\S+)", raw)
        self.review = _first_group(r"(?m)^review_after:\s*(\S+)", raw)
        # fact_carrier: false = this note QUOTES facts as evidence (diagnosis,
        # audit, tombstone) instead of ASSERTING them. It does not count in T1.
        self.no_facts = re.search(r"(?m)^fact_carrier:\s*false\s*$", raw) is not None
        # lookup: true = reference material you open selectively, not part of the
        # fixed reading path. Such notes are allowed to be large.
        self.lookup = re.search(r"(?m)^lookup:\s*true\s*$", raw) is not None

        # Link examples inside code fences or HTML comments are not graph edges.
        link_raw = re.sub(r"<!--.*?-->", "", raw, flags=re.S)
        link_raw = re.sub(r"(?ms)^[ \t]*```.*?^[ \t]*```[ \t]*$", "", link_raw)
        link_raw = re.sub(r"(?ms)^[ \t]*~~~.*?^[ \t]*~~~[ \t]*$", "", link_raw)
        idx = link_raw.rfind("## Gerelateerd")
        if idx >= 0:
            body, foot = link_raw[:idx], link_raw[idx:]
        else:
            body, foot = link_raw, ""
        self.body_links = unique_ci([m.group(1).strip() for m in re.finditer(r"\[\[([^\]\|#]+)", body)])
        self.foot_links = unique_ci([m.group(1).strip() for m in re.finditer(r"\[\[([^\]\|#]+)", foot)])


def _first_group(pattern: str, text: str) -> str:
    match = re.search(pattern, text)
    return match.group(1) if match else ""


class Report:
    def __init__(self) -> None:
        self.alarms: list[dict[str, str]] = []

    def add(self, t: str, sev: str, msg: str, detail: str = "") -> None:
        self.alarms.append({"T": t, "Sev": sev, "Msg": msg, "Detail": detail})

    def sorted_alarms(self) -> list[dict[str, str]]:
        return sorted(self.alarms, key=lambda a: (SEV_ORDER[a["Sev"]], a["T"]))


DATE_RX = re.compile(r"^\d{4}-\d{2}-\d{2}$")
FULL_TS_RX = re.compile(
    r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,7})?)?(?:Z|[+-]\d{2}:\d{2})$"
)


def read_verification_stamp(value: str, today: datetime, now_utc: datetime) -> tuple[str, float | None]:
    """Return (state, age_hours) for a date-only or full ISO-8601 stamp."""
    if DATE_RX.match(value):
        try:
            stamp = datetime.strptime(value, "%Y-%m-%d")
        except ValueError:
            return "invalid", None
        age = round1((today.date() - stamp.date()).total_seconds() / 3600)
        state = "future" if stamp.date() > today.date() else "valid"
        return state, age
    if FULL_TS_RX.match(value):
        try:
            stamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return "invalid", None
        if stamp.tzinfo is None:
            stamp = stamp.replace(tzinfo=timezone.utc)
        age = round1((now_utc - stamp).total_seconds() / 3600)
        return ("future" if age < 0 else "valid"), age
    return "invalid", None


def collect_notes(report: Report) -> tuple[list[Note], list[Path]]:
    all_md = sorted(
        p
        for p in VAULT.rglob("*.md")
        if p.is_file() and not has_path_segment(p, VAULT, ".obsidian")
    )
    notes: list[Note] = []
    encoding_errors: list[str] = []
    for path in all_md:
        try:
            raw = read_utf8_strict(path)
        except UnicodeDecodeError:
            encoding_errors.append(str(path))
            continue
        is_live = (
            WIKI in path.parents
            and not has_path_segment(path, VAULT, "archief")
            and path.name != "log.md"
        )
        notes.append(Note(path.stem, path, datetime.fromtimestamp(path.stat().st_mtime), raw, is_live))
    if encoding_errors:
        report.add("ENC", "HOOG", f"{len(encoding_errors)} bestand(en) zijn geen geldige UTF-8", ", ".join(encoding_errors))
    return notes, all_md


def measure_t1(notes: list[Note], by_name: dict[str, Note], report: Report) -> list[dict[str, object]]:
    """T1 fact spreading: a volatile fact belongs in exactly ONE living note."""
    neg_claim = (
        r"\b(niet|níét|geen|nooit|onbewezen|onbevestigd|ongetest|unverified"
        r"|contradicted|onderbouwd|verboden|claimruimte|weghalen|schrappen)\b"
    )
    ctx_plan = r"(Shopify|\bplan\w*\b|Billing|abonnement|tarief)"
    active_rx = r"\b28\s*(actieve\s*)?producten\b"
    cs = by_name.get("current-state")
    if cs:
        m = re.search(r"(?m)^\|\s*\*\*Actieve producten\*\*\s*\|\s*\*\*(\d+)\*\*", cs.raw)
        if m:
            active_rx = r"\b" + re.escape(m.group(1)) + r"\s*(actieve\s*)?producten\b"

    # The theme-ID guard used to be '\b20(1|2)\d{10}\b', which demands thirteen
    # digits. Every real Shopify theme ID has twelve, so the guard matched zero
    # of the ~100 IDs in the vault and T1 reported "0 copies = healthy" as a
    # measurement artefact. Deriving the guarded IDs from Current State, exactly
    # like the active-product count above, is also more precise than any digit
    # pattern: it guards the IDs Current State actually owns and leaves dated
    # records of other draft themes alone.
    theme_rx = r"\b20\d{10}\b"
    if cs:
        owned = sorted(set(re.findall(r"\b20\d{10}\b", cs.raw)))
        if owned:
            theme_rx = r"\b(?:" + "|".join(re.escape(t) for t in owned) + r")\b"

    volatile = [
        {"Key": "shopify-plan", "Owner": "current-state", "Rx": r"\bAdvanced\b|\bBasic\b", "Ctx": ctx_plan},
        {"Key": "retourtermijn", "Owner": "current-state", "Rx": r"\b(14|60)[- ]?(dag|dagen|day|days)\b"},
        {"Key": "actieve-producten", "Owner": "current-state", "Rx": active_rx},
        {"Key": "theme-ids", "Owner": "current-state", "Rx": theme_rx},
        {"Key": "materiaalclaim", "Owner": "veyr-brand", "Rx": r"\b316L\b|\bwaterproof\b|\bimplant[- ]grade\b", "Neg": neg_claim},
        {"Key": "social-proof", "Owner": "current-state", "Rx": r"\b1[.,]200\b|\b4[.,]9\s*/\s*5\b"},
        {"Key": "orders", "Owner": "current-state", "Rx": r"#1001"},
    ]

    rows: list[dict[str, object]] = []
    for spec in volatile:
        rx = re.compile(spec["Rx"], re.I)
        ctx = re.compile(spec["Ctx"], re.I) if spec.get("Ctx") else None
        neg = re.compile(spec["Neg"], re.I) if spec.get("Neg") else None
        hits: list[str] = []
        for note in notes:
            if not note.is_live or note.no_facts or note.name == spec["Owner"]:
                continue
            count = 0
            for line in re.split(r"\r?\n", note.raw):
                if not rx.search(line):
                    continue
                if ctx and not ctx.search(line):
                    continue
                if neg and neg.search(line):
                    continue
                count += len(rx.findall(line))
            if count:
                hits.append(f"{note.name}({count})")
        rows.append({"Feit": spec["Key"], "Eigenaar": spec["Owner"], "Kopieen": len(hits), "Waar": ", ".join(hits)})
        if hits:
            report.add("T1", "HOOG", f"{spec['Key']}: {len(hits)} driftkopie(en) buiten {spec['Owner']}", ", ".join(hits))
    return rows


def read_scope_values(cs: Note | None) -> dict[str, str]:
    if not cs:
        return {}
    front = re.match(r"\A(?:﻿)?---\r?\n(?P<fm>.*?)\r?\n---(?:\r?\n|$)", cs.raw, re.S)
    if not front:
        return {}
    block = re.search(
        r"(?ms)^verified_scopes:\s*\r?\n(?P<rows>(?:^ {2}[A-Za-z0-9_-]+:\s*[^\r\n]*\r?\n?)+)",
        front.group("fm"),
    )
    if not block:
        return {}
    return {
        m.group("name"): m.group("value")
        for m in re.finditer(r"(?m)^ {2}(?P<name>[A-Za-z0-9_-]+):\s*(?P<value>\S+)\s*$", block.group("rows"))
    }


def measure_t2(cs: Note | None, requested: list[str], today: datetime, now_utc: datetime, report: Report):
    scope_limits = {
        # git_remote was declared in Current State but checked by nothing, so
        # `--scope git_remote` passed silently without measuring anything. A Git
        # remote does not go stale as fast as a storefront, hence a week.
        "git_remote": 168,
        "target_theme": 72,
        "installed_apps": 72,
        "shopify_admin": 72,
        "public_storefront": 72,
        "catalog": 72,
        "policies": 72,
        "discounts": 72,
        "channel_publication": 72,
    }
    unknown = [name for name in requested if name not in scope_limits]
    if unknown:
        report.add(
            "T2",
            "HOOG",
            f"onbekende --scope naam: {', '.join(unknown)}",
            "bekende scopes: " + ", ".join(scope_limits),
        )

    cs_age: float | None = None
    global_problem: str | None = None
    if cs and cs.verified:
        state, cs_age = read_verification_stamp(cs.verified, today, now_utc)
        if state != "valid":
            global_problem = state
    elif cs:
        global_problem = "missing"
    if global_problem:
        report.add("T2", "HOOG", f"current-state verified_at is {global_problem}", f"verified_at={cs.verified if cs else ''}")

    scope_values = read_scope_values(cs)
    rows: list[dict[str, object]] = []
    stale: list[str] = []
    missing: list[str] = []
    invalid: list[str] = []
    future: list[str] = []

    for name, limit in scope_limits.items():
        if name not in scope_values:
            missing.append(name)
            rows.append({"Scope": name, "Value": None, "AgeHours": None, "LimitHours": limit, "State": "missing"})
            continue
        value = scope_values[name]
        state, age = read_verification_stamp(value, today, now_utc)
        if state == "invalid":
            invalid.append(name)
            rows.append({"Scope": name, "Value": value, "AgeHours": None, "LimitHours": limit, "State": "invalid"})
            continue
        if state == "future":
            resolved = "future"
            future.append(name)
        elif age is not None and age > limit:
            resolved = "stale"
            stale.append(name)
        else:
            resolved = "fresh"
        rows.append({"Scope": name, "Value": value, "AgeHours": age, "LimitHours": limit, "State": resolved})

    problems = list(dict.fromkeys(stale + missing + invalid + future))
    if problems:
        requested_problem = [s for s in problems if s in requested]
        structural = list(dict.fromkeys(missing + invalid + future))
        severity = "HOOG" if (requested_problem or structural) else "MIDDEL"
        if structural:
            msg = "verified_scope ontbreekt, is ongeldig of ligt in de toekomst: " + ", ".join(structural)
        elif requested_problem:
            msg = "gevraagde verified_scope is stale, ontbreekt of is ongeldig: " + ", ".join(requested_problem)
        else:
            msg = "verified_scopes vragen herverificatie: " + ", ".join(problems)
        detail = ", ".join(f"{r['Scope']}={r['State']} age={r['AgeHours']}h" for r in rows if r["State"] != "fresh")
        report.add("T2", severity, msg, detail)

    return cs_age, rows, stale, missing, invalid, future


def measure_links(notes: list[Note], all_md: list[Path], report: Report) -> None:
    note_targets = [(rel_posix(p, VAULT)[:-3], p.stem) for p in all_md]
    file_targets = [
        (rel_posix(p, VAULT), p.name) for p in sorted(VAULT.rglob("*")) if p.is_file()
    ]

    def resolve(target: str) -> str:
        normalized = target.strip().replace("\\", "/").lstrip("/")
        extension = PurePosixPath(normalized).suffix
        if extension and extension.lower() != ".md":
            if "/" in normalized:
                hits = [1 for rel, _ in file_targets if rel == normalized]
            else:
                hits = [1 for _, base in file_targets if base == normalized]
        else:
            if normalized.lower().endswith(".md"):
                normalized = normalized[:-3]
            if "/" in normalized:
                hits = [1 for rel, _ in note_targets if rel == normalized]
                if not hits and not normalized.startswith("wiki/"):
                    with_wiki = "wiki/" + normalized
                    hits = [1 for rel, _ in note_targets if rel == with_wiki]
            else:
                hits = [1 for _, base in note_targets if base == normalized]
        if len(hits) == 1:
            return "ok"
        return "ambiguous" if len(hits) > 1 else "missing"

    broken_live: list[str] = []
    broken_other: list[str] = []
    seen: set[tuple[str, str]] = set()
    for note in notes:
        for link in list(note.body_links) + list(note.foot_links):
            state = resolve(link)
            key = (str(note.path), link)
            if state != "ok" and key not in seen:
                seen.add(key)
                row = f"{note.name}>{link}[{state}]"
                (broken_live if note.is_live else broken_other).append(row)
    if broken_live:
        report.add("LINK", "HOOG", f"{len(broken_live)} ontbrekende of ambigue wikilink(s) vanuit levende notities", ", ".join(broken_live))
    if broken_other:
        report.add("LINK", "MIDDEL", f"{len(broken_other)} ontbrekende of ambigue wikilink(s) vanuit bron/archief", ", ".join(broken_other))


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic vault-health report.")
    parser.add_argument("--brief", action="store_true", help="max 6 lines, for the SessionStart hook")
    parser.add_argument("--json", dest="as_json", action="store_true", help="machine readable")
    parser.add_argument("--scope", action="append", default=[], help="raise a task-relevant stale scope to HOOG")
    args = parser.parse_args()

    if not WIKI.is_dir():
        print(f"Vault niet gevonden op {WIKI}", file=sys.stderr)
        return 2

    today = datetime.now()
    now_utc = datetime.now(timezone.utc)
    requested = [s.strip() for s in args.scope if s and s.strip()]

    report = Report()
    notes, all_md = collect_notes(report)
    by_name = {n.name: n for n in notes}
    live = [n for n in notes if n.is_live]

    t1_rows = measure_t1(notes, by_name, report)
    cs = by_name.get("current-state")
    cs_age, scope_rows, stale, missing, invalid, future = measure_t2(cs, requested, today, now_utc, report)

    # ---------------------------------------------------- T3 review_after past
    t3: list[dict[str, object]] = []
    for note in live:
        if not note.review:
            continue
        try:
            review_date = datetime.fromisoformat(note.review)
        except ValueError:
            continue
        if review_date.date() < today.date():
            t3.append({"Notitie": note.name, "ReviewAfter": note.review, "DagenOver": (today.date() - review_date.date()).days})
    if t3:
        report.add("T3", "MIDDEL", f"{len(t3)} notitie(s) over reviewdatum heen", ", ".join(f"{r['Notitie']} +{r['DagenOver']}d" for r in t3))

    # ---------------------------------------------------- T4 footer edges
    eb = sum(len(n.body_links) for n in live)
    ef = sum(len(n.foot_links) for n in live)
    foot_pct = round1(100 * ef / (eb + ef)) if (eb + ef) > 0 else 0
    if foot_pct > 20:
        report.add("T4", "MIDDEL", f"{foot_pct}% van de edges is ceremonieel (grens 20%)", f"body {eb} / voettekst {ef}")

    # ---------------------------------------------------------- T5 log size
    log_file = WIKI / "log.md"
    t5kb = 0.0
    t5avg = 0
    t5n = 0
    log_raw = ""
    if log_file.is_file():
        log_raw = log_file.read_text(encoding="utf-8-sig")
        t5kb = round1(log_file.stat().st_size / 1024)
        t5n = len(re.findall(r"(?m)^## \[\d{4}-\d{2}-\d{2}\]", log_raw))
        if t5n:
            t5avg = to_int(len(log_raw) / t5n)
        if t5kb > 40:
            report.add("T5", "MIDDEL", f"log.md is {t5kb} KB (grens 40); comprimeren", f"{t5n} entries, gem. {t5avg} tekens")
        elif t5avg > 600:
            report.add("T5", "LAAG", f"log-entries gem. {t5avg} tekens (grens 600)", "")

    # ------------------------------------------------------- T6 note size
    t6 = sorted([n for n in live if not n.lookup and n.tokens > 4000], key=lambda n: -n.tokens)
    t6lk = sorted([n for n in live if n.lookup and n.tokens > 4000], key=lambda n: -n.tokens)
    if t6:
        report.add("T6", "LAAG", f"{len(t6)} notitie(s) in het vaste leespad boven 4.000 tokens", ", ".join(f"{n.name} {n.tokens}" for n in t6))

    # ----------------------------------------------------- T7 missing updated
    t7 = sorted([n for n in live if not n.updated], key=lambda n: n.name)
    if t7:
        report.add("T7", "MIDDEL", f"{len(t7)} levende notitie(s) zonder updated:, dus niet citeerbaar als feitenbron", ", ".join(n.name for n in t7))
    t7_temporal: list[str] = []
    for note in live:
        if note.updated:
            valid = False
            if DATE_RX.match(note.updated):
                try:
                    updated_date = datetime.strptime(note.updated, "%Y-%m-%d")
                    valid = True
                except ValueError:
                    valid = False
            if not valid:
                t7_temporal.append(f"{note.name}:updated=invalid")
            elif updated_date.date() > today.date():
                t7_temporal.append(f"{note.name}:updated=future")
        if note.verified:
            state, _ = read_verification_stamp(note.verified, today, now_utc)
            if state != "valid":
                t7_temporal.append(f"{note.name}:verified_at={state}")
    if t7_temporal:
        report.add("T7", "HOOG", f"{len(t7_temporal)} ongeldige of toekomstige metadatawaarde(n)", ", ".join(t7_temporal))

    # ------------------------------------------------ T8 orphans
    in_body: dict[str, int] = {}
    for note in live:
        for link in note.body_links:
            in_body[link] = in_body.get(link, 0) + 1
    t8 = sorted(
        [n for n in live if n.name not in in_body and (today - n.modified).total_seconds() / 86400 > 30],
        key=lambda n: n.name,
    )
    if t8:
        report.add("T8", "LAAG", f"{len(t8)} levende notitie(s) zonder inkomende body-link en >30 dagen ongebruikt", ", ".join(n.name for n in t8))

    # ------------------------------------------------ R1 canonical VEYR route
    route_issues: list[str] = []
    kernel_path = WIKI / "projects" / "veyr" / "veyr-merkkern.md"
    if not kernel_path.is_file():
        route_issues.append("canonical kernel missing")
    else:
        try:
            kernel_raw = read_utf8_strict(kernel_path)
        except UnicodeDecodeError:
            kernel_raw = ""
            route_issues.append("canonical kernel is not valid UTF-8")
        if not re.search(r"(?m)^knowledge_id:\s*veyr-brand-core\s*$", kernel_raw):
            route_issues.append("knowledge_id is not veyr-brand-core")
        if not re.search(r"(?m)^updated:\s*\S+", kernel_raw):
            route_issues.append("updated is missing")
        status_match = re.search(r"(?m)^status:\s*(\S+)", kernel_raw)
        if not status_match or status_match.group(1) not in LIFECYCLE:
            route_issues.append("status is missing or outside lifecycle")
        if not re.search(r"(?m)^\s+-\s+central-belief\s*$", kernel_raw):
            route_issues.append("authority_for central-belief missing")
        if not re.search(r"(?m)^\s+-\s+intended-feeling\s*$", kernel_raw):
            route_issues.append("authority_for intended-feeling missing")
        kernel_tokens = to_int(len(kernel_raw) / 3.6)
        if kernel_tokens > 2000:
            report.add("R1", "MIDDEL", f"VEYR kernel is {kernel_tokens} tokens (grens 2000)", str(kernel_path))

    for note in notes:
        if not note.is_live or note.path == kernel_path:
            continue
        block = re.search(r"(?ms)^authority_for:\s*\r?\n(?P<rows>(?:^ {2}-\s*[^\r\n]+\r?\n?)+)", note.raw)
        if block and re.search(r"(?m)^\s+-\s+(central-belief|intended-feeling)\s*$", block.group("rows")):
            route_issues.append("duplicate central authority in " + note.name)

    route_files = {
        "AGENTS.md": ROOT / "AGENTS.md",
        "CLAUDE.md": ROOT / "CLAUDE.md",
        "index.md": WIKI / "index.md",
        "veyr.md": WIKI / "projects" / "veyr" / "veyr.md",
        "load-vault-context.py": ROOT / ".claude" / "hooks" / "load-vault-context.py",
    }
    for label, path in route_files.items():
        if not path.is_file():
            route_issues.append(f"route file missing: {label}")
            continue
        try:
            route_raw = read_utf8_strict(path)
        except UnicodeDecodeError:
            route_issues.append(f"route file invalid UTF-8: {label}")
            continue
        if "veyr-merkkern" not in route_raw:
            route_issues.append(f"kernel route missing in {label}")
        if label == "load-vault-context.py" and "Project routing: VEYR work must next load" not in route_raw:
            route_issues.append("conditional hook route missing")
    if route_issues:
        report.add("R1", "HOOG", f"VEYR canonical route has {len(route_issues)} issue(s)", ", ".join(route_issues))

    # ------------------------------------------------ T10 analysis surplus
    t10 = None
    if log_file.is_file():
        types = [m.group(1).lower() for m in re.finditer(r"(?m)^## \[\d{4}-\d{2}-\d{2}\]\s*(\w+)", log_raw)]
        if len(types) >= 4:
            last = types[-3:]
            builds = sum(1 for t in last if t == "build")
            t10 = f"{builds}/{len(last)}"
            if builds == 0:
                report.add(
                    "T10",
                    "MIDDEL",
                    f"analyse-overschot: geen enkele 'build' in de laatste {len(last)} logregels",
                    "reeks: " + ", ".join(last) + " -- meten en documenteren voelt productief maar levert de klant niets",
                )

    # ------------------------------------------- T9 maintenance round overdue
    stamp = Path(__file__).resolve().parent / ".last-loops"
    if stamp.exists():
        t9 = round1((today - datetime.fromtimestamp(stamp.stat().st_mtime)).total_seconds() / 86400)
    else:
        t9 = 999
    if t9 > 7:
        tekst = "nog nooit gedraaid" if t9 >= 999 else f"{t9} dagen geleden"
        report.add("T9", "LAAG", f"onderhoudsronde {tekst}; draai tools/brain-loops.ps1", "loops B (compressor), C (benutting), E (linksnoeier)")

    measure_links(notes, all_md, report)

    # ------------------------------------------------------------------ output
    sorted_alarms = report.sorted_alarms()

    if args.as_json:
        print(
            json.dumps(
                {
                    "measured_on": today.strftime("%Y-%m-%dT%H:%M:%S"),
                    "live_notes": len(live),
                    "total_notes": len(notes),
                    "foot_pct": foot_pct,
                    "log_kb": t5kb,
                    "cs_age_hours": cs_age,
                    "scope_freshness": scope_rows,
                    "stale_scopes": stale,
                    "missing_scopes": missing,
                    "invalid_scope_timestamps": invalid,
                    "future_scope_timestamps": future,
                    "route_ok": len(route_issues) == 0,
                    "route_issues": route_issues,
                    "alarms": sorted_alarms,
                },
                indent=2,
                ensure_ascii=False,
            )
        )
        return 0

    if args.brief:
        if not sorted_alarms:
            print(f"brain-check: schoon ({len(live)} levende notities)")
            return 0
        high = [a for a in sorted_alarms if a["Sev"] == "HOOG"]
        print(f"brain-check {today.strftime('%Y-%m-%d')}: {len(sorted_alarms)} alarm(en), {len(high)} hoog")
        for alarm in sorted_alarms[:5]:
            print(f"  [{alarm['T']}/{alarm['Sev']}] {alarm['Msg']}")
        if len(sorted_alarms) > 5:
            print(f"  ... +{len(sorted_alarms) - 5} meer; draai tools/brain-check.py voor het volledige rapport")
        return 0

    print("===================================================================")
    print(f" BRAIN-CHECK  {today.strftime('%Y-%m-%d %H:%M')}")
    print(f"  levende notities: {len(live)}   totaal in vault: {len(notes)}")
    print(f"  graph: {eb} body-edges + {ef} voettekst-edges = {foot_pct}% ceremonieel")
    print(f"  log.md: {t5kb} KB, {t5n} entries, gem. {t5avg} tekens")
    if cs_age is not None:
        print(f"  current-state verified_at: {cs_age} u oud")
    if scope_rows:
        print("  verified scopes: " + ", ".join(f"{r['Scope']}={r['State']}" for r in scope_rows))
    if t10:
        print(f"  T10 build-ratio laatste logregels: {t10}")
    print("===================================================================")
    print()
    print("--- ALARMEN ---")
    if not sorted_alarms:
        print("  geen")
    for alarm in sorted_alarms:
        print(f"[{alarm['T']}/{alarm['Sev']}] {alarm['Msg']}")
        if alarm["Detail"]:
            print(f"        {alarm['Detail']}")
    print()
    print("--- T1 FEITENSPREIDING (0 kopieen = gezond) ---")
    for row in sorted(t1_rows, key=lambda r: -int(r["Kopieen"])):
        print(f"  {str(row['Feit']):20} eigenaar={str(row['Eigenaar']):16} kopieen={row['Kopieen']}  {row['Waar']}")
    if scope_rows:
        print()
        print("--- T2 VERIFIED SCOPES ---")
        for row in scope_rows:
            print(f"  {str(row['Scope']):22} {str(row['State']):8} age={row['AgeHours']}h limit={row['LimitHours']}h")
    if t3:
        print()
        print("--- T3 REVIEW VERSTREKEN ---")
        for row in t3:
            print(f"  {row['Notitie']} ({row['ReviewAfter']}) +{row['DagenOver']}d")
    if t6lk:
        print()
        print("--- naslagwerken (lookup: true, groot mag) ---")
        for note in t6lk:
            print(f"  {note.name} {note.tokens}")
    if t6:
        print()
        print("--- T6 TE GROOT VOOR HET VASTE LEESPAD ---")
        for note in t6:
            print(f"  {note.name} {note.tokens}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
