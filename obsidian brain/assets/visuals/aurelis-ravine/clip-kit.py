#!/usr/bin/env python3
"""clip-kit.py - maakt van een map opkomst-clips de bouwstenen voor de
bracelet-chooser sectie.

Werkwijze (gemeten 25-09, zie aurelis-ravine-pipeline.md):
Het videomodel levert per kleur een clip `leeg water -> opkomst -> zweven`. Het
kan GEEN bevroren ankerframe leveren en reproduceert de referentie niet exact,
dus twee clips beginnen niet op hetzelfde beeld. De naad wordt daarom in de
montage gelegd, op leeg water, met een dissolve - daar is geen harde rand die
hem verraadt.

Per clip meten we de aanwezigheid van de armband tegen het EIGEN eerste frame
van die clip. Dat is robuust: elke clip is zijn eigen referentie, en we hoeven
niet te hopen dat het model een gedeelde plaat reproduceert.

  python3 clip-kit.py scan   <map>                 meet alles, maakt contactvellen
  python3 clip-kit.py cut    <map>                 in/out/poster per kleur
  python3 clip-kit.py switch <map> KLEUR-A KLEUR-B  een overgang, met gemeten naad
  python3 clip-kit.py film   <map> [kleur ...]      de doorlopende film

Nodig: pip install imageio-ffmpeg pillow
"""
from __future__ import annotations
import argparse, json, os, re, subprocess, sys

try:
    import imageio_ffmpeg
    from PIL import Image, ImageChops, ImageStat, ImageDraw
except ImportError:
    sys.exit("ontbreekt: pip install imageio-ffmpeg pillow")

FF = imageio_ffmpeg.get_ffmpeg_exe()
AW, AH = 320, 180                 # analyseresolutie
ZONE = (0.34, 0.24, 0.98, 0.84)   # waar de armband kan hangen
UI_MS = 900                       # doelduur van een wisselclip op de site
VIDEO = (".mp4", ".mov", ".webm", ".m4v")


def run(args):
    r = subprocess.run([FF, "-y", "-loglevel", "error"] + args,
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg: " + r.stderr[-700:])


def probe(path):
    """Duur uit de container, fps door frames te tellen - de fps-tag kan liegen."""
    r = subprocess.run([FF, "-i", path], capture_output=True, text=True).stderr
    dur, wh = None, None
    for l in r.splitlines():
        if "Duration:" in l:
            hh, mm, ss = l.split("Duration:")[1].split(",")[0].strip().split(":")
            dur = int(hh) * 3600 + int(mm) * 60 + float(ss)
        if "Video:" in l and wh is None:
            # 'SAR 1:1 DAR 16:9' bevat ook cijfers; neem het veld direct na de
            # pixelformaat-token, dat is de echte resolutie
            m = re.search(r",\s*(\d{3,5})x(\d{3,5})\b", l)
            if m: wh = (int(m.group(1)), int(m.group(2)))
    n = sum(1 for _ in raw_frames(path, 16, 9))
    return dur, (n / dur if dur else 24.0), n, wh


def raw_frames(path, w, h):
    p = subprocess.Popen([FF, "-loglevel", "error", "-i", path,
                          "-vf", "scale=%d:%d" % (w, h), "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n = w * h * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield Image.frombytes("RGB", (w, h), b)
    p.stdout.close(); p.wait()


def diff(a, b, box=None):
    if box: a, b = a.crop(box), b.crop(box)
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def analyse(path):
    """Aanwezigheid van de armband en beweging van het hele kader, per frame."""
    fr = list(raw_frames(path, AW, AH))
    if len(fr) < 8: sys.exit("te kort: " + path)
    box = (int(ZONE[0]*AW), int(ZONE[1]*AH), int(ZONE[2]*AW), int(ZONE[3]*AH))
    base = fr[0]                                  # eigen leeg frame
    pres = [diff(f, base, box) for f in fr]
    mov = [diff(fr[i], fr[i+1]) for i in range(len(fr)-1)]
    mov.append(mov[-1] if mov else 0.0)   # opvullen met de buur, niet met 0:
                                          # anders wint het laatste frame altijd
    return fr, pres, mov


def vensters(pres, mov, fps):
    """Opkomstbegin, zweefbegin en het stilste zweeffframe."""
    lo, hi = min(pres), max(pres)
    span = max(hi - lo, 1e-9)
    n = len(pres)
    rise = next((i for i, v in enumerate(pres) if v > lo + 0.10 * span), 0)
    # Zweefbegin = het eerste frame waarna de aanwezigheid een halve seconde lang
    # boven 70% blijft. Alleen 'boven de drempel' is te bros: een opspattende
    # waterkroon haalt die drempel ook, en dan begint het zweven veel te vroeg -
    # of, als de aanwezigheid blijft klimmen, veel te laat.
    drempel, houd = lo + 0.70 * span, max(int(fps * 0.5), 1)
    hover = n - 1
    for i in range(n - houd):
        if all(pres[j] >= drempel for j in range(i, i + houd)):
            hover = i; break
    staart = [i for i in range(hover, n)]
    stilst = min(staart, key=lambda i: mov[min(i, len(mov)-1)]) if staart else n-1
    return {"rise_i": max(rise - int(fps*0.25), 0), "hover_i": hover,
            "still_i": stilst, "pres_lo": lo, "pres_hi": hi}


def contactvel(path, uit, n=8):
    dur, fps, cnt, wh = probe(path)
    W, H = 320, 180
    sheet = Image.new("RGB", (W*4, (H+16)*2), "black"); dr = ImageDraw.Draw(sheet)
    for k in range(n):
        t = k * dur / n
        run(["-ss", "%.3f" % t, "-i", path, "-frames:v", "1",
             "-vf", "scale=%d:%d" % (W, H), "_ck.png"])
        sheet.paste(Image.open("_ck.png"), ((k % 4)*W, (k//4)*(H+16)+16))
        dr.text(((k % 4)*W+4, (k//4)*(H+16)+3), "%.1fs" % t, fill="white")
    sheet.save(uit)
    if os.path.exists("_ck.png"): os.unlink("_ck.png")


def clips_in(map_):
    out = []
    for f in sorted(os.listdir(map_)):
        if f.lower().endswith(VIDEO) and not f.startswith(("in-", "out-", "film-", "switch-")):
            out.append(os.path.join(map_, f))
    if not out: sys.exit("geen video's gevonden in " + map_)
    return out


def naam(path):
    return re.sub(r"[^a-z0-9]+", "-", os.path.splitext(os.path.basename(path))[0].lower()).strip("-")


# ------------------------------------------------------------------ scan
def cmd_scan(a):
    werk = os.path.join(a.map, "_kit"); os.makedirs(werk, exist_ok=True)
    man = {}
    print("%-26s %7s %6s %10s %8s %8s %8s" %
          ("clip", "duur", "fps", "afmeting", "opkomst", "zweef", "rust"))
    for p in clips_in(a.map):
        dur, fps, cnt, wh = probe(p)
        fr, pres, mov = analyse(p)
        v = vensters(pres, mov, fps)
        k = naam(p)
        man[k] = {"bestand": os.path.basename(p), "dur": dur, "fps": fps,
                  "afmeting": list(wh) if wh else None,
                  "rise_s": v["rise_i"]/fps, "hover_s": v["hover_i"]/fps,
                  "still_s": v["still_i"]/fps,
                  "leeg_vs_eind": diff(fr[0], fr[-1]),
                  "rust_beweging": mov[min(v["still_i"], len(mov)-1)]}
        print("%-26s %6.2fs %6.1f %10s %7.2fs %7.2fs %7.2fs" %
              (k[:26], dur, fps, "%dx%d" % wh if wh else "?",
               v["rise_i"]/fps, v["hover_i"]/fps, v["still_i"]/fps))
        contactvel(p, os.path.join(werk, "blad-%s.png" % k))
    json.dump(man, open(os.path.join(werk, "manifest.json"), "w"), indent=1)
    print("\n%d clips. Contactvellen en manifest.json in %s/" % (len(man), werk))
    print("Hernoem de bestanden naar de kleurnaam voordat je 'cut' draait;")
    print("de bestandsnaam wordt de naam van de webassets.")


# ------------------------------------------------------------------- cut
def cmd_cut(a):
    werk = os.path.join(a.map, "_kit"); os.makedirs(werk, exist_ok=True)
    ENC = {"mp4":  ["-c:v","libx264","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart"],
           "webm": ["-c:v","libvpx-vp9","-crf","34","-b:v","0","-row-mt","1"]}
    for p in clips_in(a.map):
        dur, fps, cnt, wh = probe(p)
        fr, pres, mov = analyse(p)
        v = vensters(pres, mov, fps)
        k = naam(p)
        t0, t1 = v["rise_i"]/fps, v["hover_i"]/fps
        if t1 - t0 < 0.2:
            print("  %-22s OVERGESLAGEN: geen bruikbare opkomst" % k); continue
        if t1 - t0 > 0.6 * dur:
            print("  %-22s LET OP: opkomst beslaat %.0f%% van de clip - waarschijnlijk"
                  " meer dan een kleur in beeld, controleer het contactvel"
                  % (k, 100*(t1-t0)/dur))
        ratio = (a.ui_ms/1000.0) / (t1 - t0)
        for ext, enc in ENC.items():
            run(["-ss","%.3f"%t0,"-to","%.3f"%t1,"-i",p,
                 "-vf","setpts=%.5f*PTS,fps=30"%ratio,"-an"] + enc +
                [os.path.join(werk,"in-%s.%s"%(k,ext))])
            run(["-ss","%.3f"%t0,"-to","%.3f"%t1,"-i",p,
                 "-vf","reverse,setpts=%.5f*PTS,fps=30"%ratio,"-an"] + enc +
                [os.path.join(werk,"out-%s.%s"%(k,ext))])
        run(["-ss","%.3f"%(v["still_i"]/fps),"-i",p,"-frames:v","1","-q:v","2",
             os.path.join(werk,"poster-%s.jpg"%k)])
        print("  %-22s in/out %.2f-%.2fs -> %dms   poster @%.2fs (beweging %.2f)" %
              (k, t0, t1, a.ui_ms, v["still_i"]/fps, mov[min(v["still_i"],len(mov)-1)]))
    print("\nklaar in %s/" % werk)


# ---------------------------------------------------------------- switch
def bouw_overgang(links, rechts, uit, dissolve):
    run(["-i",links,"-i",rechts,"-filter_complex",
         # volgorde bindend: trim -> setpts -> fps, anders verliest xfade zijn tijdbasis
         "[0:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p[x];"
         "[1:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p[y];"
         "[x][y]xfade=transition=fade:duration=%.2f:offset=%.2f[out]"
         % (dissolve, max(_dur(links) - dissolve, 0.0)),
         "-map","[out]","-c:v","libx264","-crf","19","-pix_fmt","yuv420p",
         "-movflags","+faststart","-an", uit])


def _dur(p):
    d, _, _, _ = probe(p); return d


def meet_naad(pad, rond, venster=0.6):
    """Grootste sprong per 0,1 s rond het naadmoment, en de normale beweging."""
    def f(t):
        run(["-ss","%.3f"%t,"-i",pad,"-frames:v","1","-vf","scale=%d:%d"%(AW,AH),"_nk.png"])
        return Image.open("_nk.png").convert("RGB")
    piek, prev, t = 0.0, f(max(rond-venster,0)), max(rond-venster,0)+0.1
    while t < rond + venster:
        cur = f(t); piek = max(piek, diff(prev,cur)); prev = cur; t += 0.1
    d, _, _, _ = probe(pad)
    rustig, prev, t = [], f(0.05), 0.15
    while t < min(0.6, d):
        cur = f(t); rustig.append(diff(prev,cur)); prev = cur; t += 0.1
    if os.path.exists("_nk.png"): os.unlink("_nk.png")
    return piek, (sum(rustig)/len(rustig) if rustig else 0.0)


def cmd_switch(a):
    werk = os.path.join(a.map, "_kit")
    L = os.path.join(werk, "out-%s.mp4" % a.van)
    R = os.path.join(werk, "in-%s.mp4" % a.naar)
    for f in (L, R):
        if not os.path.exists(f): sys.exit("ontbreekt: %s - draai eerst 'cut'" % f)
    uit = os.path.join(werk, "switch-%s-naar-%s.mp4" % (a.van, a.naar))
    bouw_overgang(L, R, uit, a.dissolve)
    piek, rustig = meet_naad(uit, _dur(L) - a.dissolve/2)
    print("%s\n  dissolve %.2fs   naadpiek %.2f   normale beweging %.2f   verhouding %.1fx"
          % (uit, a.dissolve, piek, rustig, piek/max(rustig,1e-9)))
    print("  vuistregel: onder 2x is de naad onzichtbaar, boven 4x zie je hem.")


# ------------------------------------------------------------------ film
def cmd_film(a):
    werk = os.path.join(a.map, "_kit")
    orde = a.volgorde or [naam(p) for p in clips_in(a.map)]
    delen = [os.path.join(werk, "in-%s.mp4" % k) for k in orde]
    for f in delen:
        if not os.path.exists(f): sys.exit("ontbreekt: %s - draai eerst 'cut'" % f)
    tussen = [os.path.join(werk, "out-%s.mp4" % k) for k in orde]
    reeks, prev = [], None
    for k in orde:
        if prev: reeks.append(os.path.join(werk, "out-%s.mp4" % prev))
        reeks.append(os.path.join(werk, "in-%s.mp4" % k))
        prev = k
    uit = os.path.join(werk, "film.mp4")
    tmp = os.path.join(werk, "_ketting.txt")
    with open(tmp, "w") as fh:
        for p in reeks: fh.write("file '%s'\n" % os.path.abspath(p))
    run(["-f","concat","-safe","0","-i",tmp,"-c:v","libx264","-crf","19",
         "-pix_fmt","yuv420p","-movflags","+faststart","-an",uit])
    os.unlink(tmp)
    print("%s  (%d delen, volgorde: %s)" % (uit, len(reeks), " -> ".join(orde)))


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("scan");  s.add_argument("map"); s.set_defaults(fn=cmd_scan)
    c = sub.add_parser("cut");   c.add_argument("map")
    c.add_argument("--ui-ms", type=int, default=UI_MS); c.set_defaults(fn=cmd_cut)
    w = sub.add_parser("switch"); w.add_argument("map"); w.add_argument("van")
    w.add_argument("naar"); w.add_argument("--dissolve", type=float, default=0.35)
    w.set_defaults(fn=cmd_switch)
    f = sub.add_parser("film"); f.add_argument("map")
    f.add_argument("volgorde", nargs="*"); f.set_defaults(fn=cmd_film)
    a = ap.parse_args(); a.fn(a)


if __name__ == "__main__":
    main()
