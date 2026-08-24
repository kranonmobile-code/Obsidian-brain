#!/usr/bin/env python3
"""
make-cut.py - de VEYR-videofabriek.

WAAROM DIT BESTAAT
  Bij een langestaartverdeling win je niet door zorgvuldiger te zijn maar door
  meer pogingen te doen. De beperkende factor is dus niet inspiratie maar de
  KOSTPRIJS PER POGING. Een video die 90 minuten kost geeft je ~50 pogingen per
  kwartaal; een video van 20 minuten geeft er 200. Dit script is de hefboom.

WAT HET DOET
  Bouwt uit een recept een afgewerkte 9:16-video op 1080x1920, en DWINGT
  DAARBIJ DE MERKCODE AF uit wiki/projects/veyr/veyr-contentformule.md:
    1. product minimaal 2 seconden aaneengesloten
    2. laatste beat is het product, stil
    3. totale duur tussen 15 en 25 seconden
    4. geen beat korter dan 0,4 s
    5. eerste beat minstens 1 s (stabiel openingsvenster)
    6. alles wordt naar 1080x1920 geschaald en bijgesneden

  Je kunt dus geen video renderen die de code breekt zonder het expliciet te
  overrulen. Dat is het punt: de standaard zit in de machine, niet in het hoofd.

GEBRUIK
  python tools/make-cut.py --nieuw recept.json      # startrecept schrijven
  python tools/make-cut.py --recept recept.json     # controleren en renderen
  python tools/make-cut.py --recept r.json --snel   # 480p proefrender

RECEPT
  {
    "uit": "cut/veyr-01.mp4",
    "audio": {"src": "muziek.mp3", "in": 12.0, "gain_db": -3},
    "beats": [
      {"rol": "hook",    "src": "...clip3b-flyaway.mp4",  "in": 0.4, "dur": 2.0},
      {"rol": "product", "src": "...shot1-weave-macro.mp4","in": 0.5, "dur": 3.5},
      {"rol": "drager",  "src": "...clip1-uitkomst.mp4",   "in": 1.0, "dur": 4.0},
      {"rol": "wereld",  "src": "...clip4-verder.mp4",     "in": 0.5, "dur": 3.5},
      {"rol": "product", "src": "...shot2-clasp-macro.mp4","in": 0.8, "dur": 3.0}
    ]
  }

Zet op elke product- en drager-beat het veld "metaal": "zilver" of "goud".
De fabriek weigert een video waarin die twee door elkaar lopen.

Rollen: hook · product · drager · wereld · slot. Alleen 'product' telt voor de
2-secondenregel; de laatste beat moet 'product' zijn.
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

W, H = 1080, 1920
FPS = 24
ROLLEN = {"hook", "product", "drager", "wereld", "slot"}

STARTRECEPT = {
    "uit": "cut/veyr-proef.mp4",
    "audio": None,
    "beats": [
        {"rol": "hook", "src": "VUL_IN.mp4", "in": 0.0, "dur": 2.0, "metaal": "zilver"},
        {"rol": "product", "src": "VUL_IN.mp4", "in": 0.0, "dur": 4.0, "metaal": "zilver"},
        {"rol": "drager", "src": "VUL_IN.mp4", "in": 0.0, "dur": 5.0, "metaal": "zilver"},
        {"rol": "wereld", "src": "VUL_IN.mp4", "in": 0.0, "dur": 4.0},
        {"rol": "product", "src": "VUL_IN.mp4", "in": 0.0, "dur": 3.0, "metaal": "zilver"},
    ],
}


def duur_van(pad):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", pad],
        capture_output=True, text=True)
    try:
        return float(out.stdout.strip())
    except Exception:
        return 0.0


def metaaltint(pad, start, dur):
    """Schat of het metaal in een beat warm (goud) of koel (zilver) is.

    Meet NIET het gemiddelde van het hele frame - dat wordt gedomineerd door de
    omgeving, en een warme kaarslicht-scene maakt elk metaal 'goud'. Metaal is
    het HELDERSTE deel van het beeld, dus we middelen alleen de bovenste 3% van
    de pixels op helderheid. Daar is zilver neutraal (R~B) en goud duidelijk
    warm (R veel groter dan B).
    """
    t = start + dur / 2.0
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", str(t), "-i", pad, "-frames:v", "1",
         "-vf", "scale=96:171", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True)
    buf = out.stdout
    if len(buf) < 3000:
        return None, 0
    px = [(buf[i], buf[i + 1], buf[i + 2]) for i in range(0, len(buf) - 2, 3)]
    px.sort(key=lambda c: c[0] + c[1] + c[2], reverse=True)
    top = px[:max(20, len(px) // 33)]          # helderste ~3%
    n = len(top)
    r = sum(c[0] for c in top) / n
    g = sum(c[1] for c in top) / n
    b = sum(c[2] for c in top) / n
    if (r + g + b) / 3 < 60:
        return None, 0                          # nergens echt licht metaal
    warmte = r - b
    if warmte > 40:
        return "goud", int(warmte)
    if warmte < 22:
        return "zilver", int(warmte)
    return None, int(warmte)


def controleer(recept):
    """Geeft (fouten, waarschuwingen) terug. Fouten blokkeren de render."""
    fouten, waarsch = [], []
    beats = recept.get("beats") or []
    if not beats:
        return ["recept bevat geen beats"], []

    for i, b in enumerate(beats, 1):
        if b.get("rol") not in ROLLEN:
            fouten.append("beat %d: onbekende rol %r (kies uit %s)" % (i, b.get("rol"), ", ".join(sorted(ROLLEN))))
        src = b.get("src", "")
        if not src or not Path(src).exists():
            fouten.append("beat %d: bron niet gevonden: %s" % (i, src))
            continue
        dur = float(b.get("dur", 0))
        if dur < 0.4:
            fouten.append("beat %d: %.2fs is korter dan 0,4s en leest als een flits" % (i, dur))
        bron_dur = duur_van(src)
        if float(b.get("in", 0)) + dur > bron_dur + 0.05:
            fouten.append("beat %d: in %.2f + dur %.2f valt buiten de bron (%.2fs)" % (i, float(b.get("in", 0)), dur, bron_dur))

    totaal = sum(float(b.get("dur", 0)) for b in beats)
    if totaal < 15:
        fouten.append("totale duur %.1fs ligt onder de 15s uit het sjabloon" % totaal)
    elif totaal > 25:
        fouten.append("totale duur %.1fs ligt boven de 25s uit het sjabloon" % totaal)

    langste_product = max((float(b.get("dur", 0)) for b in beats if b.get("rol") == "product"), default=0)
    if langste_product < 2.0:
        fouten.append("geen enkele product-beat haalt 2s aaneengesloten (langste: %.1fs) - productfidelity is de visuele lock" % langste_product)

    if beats[-1].get("rol") != "product":
        fouten.append("de laatste beat is '%s' en moet 'product' zijn - de video eindigt stil op het product" % beats[-1].get("rol"))

    # OPENINGSVENSTER (perceptieregel 1, onderzoek 19-08)
    # Een mens haalt de gist van een beeld binnen ~20 ms, maar op een telefoon
    # arriveert frame 0 tijdens of vlak na een duimveeg: bewegend beeld, verplaatste
    # blik. Bouw daarom geen perfect frame 0 maar een STABIEL OPENINGSVENSTER van
    # ~10 frames (333 ms bij 30 fps) zonder snit, zodat de opening ook werkt als de
    # kijker pas op frame 8 echt kijkt. Een eerste beat korter dan 1 s heeft dat niet.
    if beats and float(beats[0].get("dur", 0)) < 1.0:
        fouten.append("beat 1 duurt %.2fs; de opening heeft minstens 1s nodig voor een stabiel kijkvenster van ~333 ms"
                      % float(beats[0].get("dur", 0)))

    # waarschuwingen: niet blokkerend
    eerste = beats[0]
    if eerste.get("rol") != "hook":
        waarsch.append("beat 1 is '%s'; het sjabloon begint met een hook waarin de beweging al bezig is" % eerste.get("rol"))
    for b in beats:
        src = b.get("src", "")
        if Path(src).exists():
            out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                                  "-show_entries", "stream=width", "-of", "default=nw=1:nk=1", src],
                                 capture_output=True, text=True)
            try:
                if int(out.stdout.strip()) < 1080:
                    waarsch.append("%s is smaller dan 1080px en wordt opgeschaald - detail komt niet terug" % Path(src).name)
            except Exception:
                pass
    if not recept.get("audio"):
        waarsch.append("geen audio in het recept; een zakelijk account mag alleen de commerciele bibliotheek gebruiken, dus neem eigen geluid op")

    # METAALCOHERENTIE
    # Zilver en goud door elkaar leest als twee verschillende producten. Het veld
    # "metaal" in de beat is LEIDEND en zet je zelf; automatisch kleur meten is
    # hier te broos gebleken (warm kaarslicht in de achtergrond maakt zilver warm).
    # De meting draait wel mee, maar alleen als zachte hint.
    opgegeven = {}
    for i, b in enumerate(beats, 1):
        m = (b.get("metaal") or "").lower()
        if m in ("zilver", "goud"):
            opgegeven.setdefault(m, []).append(i)
        elif b.get("rol") in ("product", "drager"):
            waarsch.append("beat %d heeft geen veld \"metaal\": zet 'zilver' of 'goud' zodat coherentie bewaakt kan worden" % i)
    if len(opgegeven) > 1:
        omschrijving = " / ".join("%s in beat %s" % (k, ",".join(map(str, v))) for k, v in sorted(opgegeven.items()))
        fouten.append("metaal wisselt binnen de video: %s - dat leest als twee verschillende producten" % omschrijving)

    # zachte hint: spreekt de meting het opgegeven veld tegen?
    for i, b in enumerate(beats, 1):
        m = (b.get("metaal") or "").lower()
        if m not in ("zilver", "goud") or not Path(b.get("src", "")).exists():
            continue
        gemeten, warmte = metaaltint(b["src"], float(b.get("in", 0)), float(b.get("dur", 0)))
        if gemeten and gemeten != m:
            waarsch.append("beat %d staat als %s maar meet als %s (warmte %+d) - controleer het beeld zelf" % (i, m, gemeten, warmte))

    return fouten, sorted(set(waarsch))


def render(recept, snel=False):
    beats = recept["beats"]
    uit = Path(recept.get("uit") or "cut/veyr.mp4")
    uit.parent.mkdir(parents=True, exist_ok=True)
    w, h = (608, 1080) if snel else (W, H)

    cmd = ["ffmpeg", "-y", "-v", "error", "-stats"]
    for b in beats:
        cmd += ["-i", b["src"]]
    audio = recept.get("audio")
    if audio:
        cmd += ["-i", audio["src"]]

    delen, labels = [], []
    for i, b in enumerate(beats):
        lab = "v%d" % i
        delen.append(
            "[%d:v]trim=start=%s:duration=%s,setpts=PTS-STARTPTS,"
            "scale=%d:%d:force_original_aspect_ratio=increase,"
            "crop=%d:%d,fps=%d,setsar=1[%s]"
            % (i, b.get("in", 0), b["dur"], w, h, w, h, FPS, lab))
        labels.append("[%s]" % lab)
    delen.append("%sconcat=n=%d:v=1:a=0[vout]" % ("".join(labels), len(beats)))

    maps = ["-map", "[vout]"]
    if audio:
        ai = len(beats)
        totaal = sum(float(b["dur"]) for b in beats)
        delen.append("[%d:a]atrim=start=%s:duration=%.3f,asetpts=PTS-STARTPTS,volume=%sdB,afade=t=out:st=%.2f:d=1.0[aout]"
                     % (ai, audio.get("in", 0), totaal, audio.get("gain_db", 0), max(0, totaal - 1.0)))
        maps += ["-map", "[aout]", "-c:a", "aac", "-b:a", "192k"]

    cmd += ["-filter_complex", ";".join(delen)] + maps
    cmd += ["-c:v", "libx264", "-preset", "medium" if not snel else "veryfast",
            "-crf", "20" if not snel else "28", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", str(uit)]

    r = subprocess.run(cmd)
    if r.returncode != 0:
        print("ffmpeg faalde")
        return None
    return uit


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--recept")
    ap.add_argument("--nieuw")
    ap.add_argument("--snel", action="store_true")
    ap.add_argument("--forceer", action="store_true", help="render ondanks codefouten")
    a = ap.parse_args()

    if a.nieuw:
        Path(a.nieuw).write_text(json.dumps(STARTRECEPT, indent=2, ensure_ascii=False), encoding="utf-8")
        print("startrecept geschreven naar %s" % a.nieuw)
        return

    if not a.recept:
        ap.print_help()
        return

    recept = json.loads(Path(a.recept).read_text(encoding="utf-8"))
    fouten, waarsch = controleer(recept)

    totaal = sum(float(b.get("dur", 0)) for b in recept.get("beats", []))
    print("=" * 66)
    print(" MAKE-CUT   %d beats, %.1fs totaal" % (len(recept.get("beats", [])), totaal))
    print("=" * 66)
    for w in waarsch:
        print("  let op : %s" % w)
    for f in fouten:
        print("  FOUT   : %s" % f)

    if fouten and not a.forceer:
        print("\nNiet gerenderd. De merkcode is niet gehaald. Pas het recept aan,")
        print("of gebruik --forceer als je bewust afwijkt.")
        sys.exit(1)

    uit = render(recept, a.snel)
    if uit:
        print("\nklaar: %s  (%.1f MB)" % (uit, os.path.getsize(uit) / 1048576))
        print("controleer met: python tools/shot-inventory.py")


if __name__ == "__main__":
    main()
