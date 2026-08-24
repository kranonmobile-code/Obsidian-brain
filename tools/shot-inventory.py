#!/usr/bin/env python3
"""
shot-inventory.py - inventariseert al het VEYR-videomateriaal op schijf.

Waarom: voor we nieuwe content maken moeten we weten wat er al ligt. Een shot die
je al hebt is gratis; een shot die je opnieuw genereert kost credits en tijd.

Leest met ffprobe: resolutie, duur, fps, codec, bitrate, en of er geluid op staat.
Beoordeelt daarna of een bestand bruikbaar is voor verticale content (9:16).

Gebruik:
    python tools/shot-inventory.py                 # vault-assets naar scherm
    python tools/shot-inventory.py --root D:/media # voeg een lokale mediamap toe
    python tools/shot-inventory.py --md             # markdown-tabel voor de vault
"""
import argparse
import json
import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_ROOT = REPO_ROOT / "obsidian brain" / "assets"
EXTS = {".mp4", ".mov", ".webm", ".m4v"}


def probe(path: Path):
    """Vraag ffprobe om de technische kern van een bestand."""
    cmd = [
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(path),
    ]
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        if out.returncode != 0:
            return None
        return json.loads(out.stdout)
    except Exception:
        return None


def fps_of(stream):
    raw = stream.get("avg_frame_rate") or "0/0"
    try:
        num, den = raw.split("/")
        return round(int(num) / int(den), 2) if int(den) else 0.0
    except Exception:
        return 0.0


def classify(w, h, dur):
    """Bruikbaarheid voor verticale content. 9:16 = 0.5625."""
    if not w or not h:
        return "ONLEESBAAR"
    ratio = w / h
    if abs(ratio - 0.5625) < 0.02:
        base = "VERTICAAL - direct bruikbaar"
    elif ratio < 0.9:
        base = "portret, bijna 9:16 - croppen"
    elif abs(ratio - 1.0) < 0.05:
        base = "vierkant - croppen naar 9:16"
    else:
        base = "LIGGEND - alleen als detail of met blur-rand"
    if dur and dur < 1.0:
        base += " (zeer kort)"
    return base


def main():
    parser = argparse.ArgumentParser(description="Inventory local VEYR video without storing machine paths.")
    parser.add_argument("--root", action="append", type=Path, default=[], help="additional local media root")
    parser.add_argument("--md", action="store_true", help="emit a Markdown table")
    args = parser.parse_args()

    roots = [DEFAULT_ROOT, *args.root]
    rows = []
    for root in roots:
        if not root.exists():
            continue
        for p in sorted(root.rglob("*")):
            if p.suffix.lower() not in EXTS or not p.is_file():
                continue
            info = probe(p)
            if not info:
                rows.append({"naam": p.name, "map": str(p.parent), "fout": "ffprobe faalde"})
                continue
            v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), None)
            a = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
            fmt = info.get("format", {})
            w = int(v.get("width", 0)) if v else 0
            h = int(v.get("height", 0)) if v else 0
            dur = float(fmt.get("duration", 0) or 0)
            rows.append({
                "naam": p.name,
                "map": p.parent.name,
                "pad": str(p),
                "w": w, "h": h,
                "dur": round(dur, 2),
                "fps": fps_of(v) if v else 0,
                "codec": v.get("codec_name", "?") if v else "?",
                "mb": round(int(fmt.get("size", 0)) / 1048576, 1),
                "audio": bool(a),
                "afgekeurd": p.name.upper().startswith("AFGEKEURD"),
                "oordeel": classify(w, h, dur),
            })

    goed = [r for r in rows if not r.get("fout")]
    if args.md:
        print("| Bestand | Map | Resolutie | Duur | fps | Geluid | Oordeel |")
        print("|---|---|---|---|---|---|---|")
        for r in sorted(goed, key=lambda x: (x["afgekeurd"], -x["dur"])):
            naam = ("~~%s~~" % r["naam"]) if r["afgekeurd"] else r["naam"]
            print("| %s | %s | %dx%d | %.1fs | %s | %s | %s |" % (
                naam, r["map"], r["w"], r["h"], r["dur"], r["fps"],
                "ja" if r["audio"] else "**nee**", r["oordeel"]))
        return

    print("=" * 78)
    print(" VEYR SHOT-INVENTARIS   %d bestanden" % len(rows))
    print("=" * 78)
    bruikbaar = [r for r in goed if not r["afgekeurd"]]
    afgekeurd = [r for r in goed if r["afgekeurd"]]
    stil = [r for r in bruikbaar if not r["audio"]]
    vert = [r for r in bruikbaar if r["oordeel"].startswith("VERTICAAL")]
    print("  bruikbaar: %d   afgekeurd-gemarkeerd: %d" % (len(bruikbaar), len(afgekeurd)))
    print("  al 9:16:   %d   zonder geluidsspoor: %d" % (len(vert), len(stil)))
    print("  totaal:    %.1f MB" % sum(r["mb"] for r in goed))
    print()
    for r in sorted(bruikbaar, key=lambda x: -x["dur"]):
        print("  %-52s %5dx%-5d %6.1fs %5s fps  %-6s %s" % (
            r["naam"][:52], r["w"], r["h"], r["dur"], r["fps"],
            "STIL" if not r["audio"] else "geluid", r["oordeel"]))
    if afgekeurd:
        print("\n  --- eerder afgekeurd, bewaard als les ---")
        for r in afgekeurd:
            print("  %-52s %s" % (r["naam"][:52], r["oordeel"]))


if __name__ == "__main__":
    main()
