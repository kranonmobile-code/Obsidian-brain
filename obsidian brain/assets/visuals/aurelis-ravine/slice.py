#!/usr/bin/env python3
"""slice.py - knipt een enkele 30s ravijn-render in de webassets.

Zoekt de scharnierframes zelf op: het moment waarop de armband volledig onder
water is, is het frame dat het minst van de lege plaat verschilt. Daar ligt de
knip, en daar sluit elke uitgang op elke ingang aan.

  python3 slice.py <render.mp4> <lege-plaat.png> [uit-map]
"""
import os, subprocess, sys
from PIL import Image
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
AW, AH = 160, 90                      # analyseresolutie
ZONE = (0.40, 0.30, 0.94, 0.78)       # armbandzone x0,y0,x1,y1 in fracties
# De rechterrand is bewust uitgesloten: daar hangt het meeste blad, en zodra
# dat meebeweegt is het ruis. Gemeten 22-09 met een gesimuleerde bladzwaai van
# 6 px: ruis 4,5% van het armbandsignaal op de oude zone, 3,4% op deze.
UI_MS = 900                           # doelduur van een wissel op de site

def run(args):
    r = subprocess.run([FF, "-y", "-loglevel", "error"] + args,
                       capture_output=True, text=True)
    if r.returncode: sys.exit("ffmpeg: " + r.stderr[-600:])

def probe(path):
    """Echte fps = gedecodeerde frames / containerduur. De fps-tag in de
    container kan liegen (JXP: tag 24,06, werkelijk 60 tbr), tellen niet."""
    r = subprocess.run([FF, "-i", path], capture_output=True, text=True).stderr
    dur = None
    for l in r.splitlines():
        if "Duration:" in l:
            hh, mm, ss = l.split("Duration:")[1].split(",")[0].strip().split(":")
            dur = int(hh) * 3600 + int(mm) * 60 + float(ss)
    n = sum(1 for _ in frames(path, 16, 9))
    return n / dur if dur else 24.0

def frames(path, w, h):
    """Decodeert naar ruwe rgb24 en levert per frame een bytes-object."""
    p = subprocess.Popen([FF, "-loglevel", "error", "-i", path,
                          "-vf", "scale=%d:%d" % (w, h), "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n = w * h * 3
    while True:
        buf = p.stdout.read(n)
        if len(buf) < n: break
        yield buf
    p.stdout.close(); p.wait()

def presence(render, plate):
    """Per frame: hoeveel wijkt de armbandzone af van de lege plaat."""
    base = Image.open(plate).convert("RGB").resize((AW, AH), Image.LANCZOS).tobytes()
    x0, y0 = int(ZONE[0]*AW), int(ZONE[1]*AH)
    x1, y1 = int(ZONE[2]*AW), int(ZONE[3]*AH)
    idx = [(y*AW + x)*3 for y in range(y0, y1) for x in range(x0, x1)]
    out = []
    for buf in frames(render, AW, AH):
        s = 0
        for i in idx:
            s += abs(buf[i]-base[i]) + abs(buf[i+1]-base[i+1]) + abs(buf[i+2]-base[i+2])
        out.append(s / (len(idx) * 3.0))
    return out

def hinges(sig, fps):
    """Lokale minima onder het middenniveau, minstens 1,5s uit elkaar."""
    lo, hi = min(sig), max(sig)
    drempel = lo + (hi - lo) * 0.35
    gap, cand, i = int(fps * 1.5), [], 0
    while i < len(sig):
        if sig[i] <= drempel:
            j = i
            while j < len(sig) and sig[j] <= drempel: j += 1
            blok = sig[i:j]
            cand.append(i + blok.index(min(blok)))
            i = j
        else: i += 1
    uit = []
    for c in cand:
        if not uit or c - uit[-1] >= gap: uit.append(c)
    return uit

def main():
    if len(sys.argv) < 3: sys.exit(__doc__)
    render, plate = sys.argv[1], sys.argv[2]
    out = sys.argv[3] if len(sys.argv) > 3 else "web"
    namen_arg = sys.argv[4].split(",") if len(sys.argv) > 4 else None
    os.makedirs(out, exist_ok=True)

    fps = probe(render)
    sig = presence(render, plate)
    dur = len(sig) / fps
    h = hinges(sig, fps)
    print("render: %.2fs, %.2f fps, %d frames" % (dur, fps, len(sig)))
    print("scharnieren op: " + ", ".join("%.2fs" % (f/fps) for f in h))

    # Een segment loopt van scharnier tot vlak voor het volgende scharnier.
    randen = h + [len(sig)]
    namen = namen_arg or ["01-zilver-helder", "02-zilver-zwart", "03-zilver-rood",
             "04-zilver-ijsblauw", "05-zilver-groen", "06-zilver-koningsblauw",
             "07-goud-helder"]
    manifest = []
    for k in range(len(h)):
        t0 = h[k] / fps
        t1 = min(randen[k+1] / fps, dur)
        naam = namen[k] if k < len(namen) else "%02d-extra" % (k+1)
        seg = sig[h[k]:randen[k+1]]
        smax, smin = max(seg), min(seg)
        if smax < min(sig) + 0.30 * (max(sig) - min(sig)):
            continue                           # leeg water aan kop of staart
        # plateau: alle frames binnen 10% van de segmentpiek; rust = het midden
        plat = [i for i, v in enumerate(seg) if v >= smin + 0.90 * (smax - smin)]
        rust = (h[k] + plat[len(plat)//2]) / fps
        rust_start = (h[k] + plat[0]) / fps
        # aanloop: eerste frame waar de aanwezigheid 10% boven het minimum komt
        rise = next((i for i, v in enumerate(seg) if v > smin + 0.10 * (smax - smin)), 0)
        t0 = (h[k] + max(rise - int(fps * 0.15), 0)) / fps
        plateau_ok = (sig[int(rust * fps)] - smin) / max(smax - smin, 1e-9)

        # poster: het rustframe
        run(["-ss", "%.3f" % rust, "-i", render, "-frames:v", "1",
             "%s/%s-poster.jpg" % (out, naam), "-q:v", "3"])

        # IN: aanloop -> begin van het plateau, versneld naar de UI-duur
        seg = rust_start - t0
        ratio = (UI_MS / 1000.0) / seg
        for ext, enc in (("mp4", ["-c:v","libx264","-crf","20","-pix_fmt","yuv420p",
                                  "-movflags","+faststart"]),
                         ("webm", ["-c:v","libvpx-vp9","-crf","34","-b:v","0",
                                   "-row-mt","1"])):
            run(["-ss","%.3f"%t0,"-to","%.3f"%rust_start,"-i",render,
                 "-vf","setpts=%.5f*PTS,fps=30"%ratio,"-an"] + enc +
                ["%s/%s-in.%s" % (out,naam,ext)])
            run(["-ss","%.3f"%t0,"-to","%.3f"%rust_start,"-i",render,
                 "-vf","reverse,setpts=%.5f*PTS,fps=30"%ratio,"-an"] + enc +
                ["%s/%s-uit.%s" % (out,naam,ext)])
        # UIT-echt: het werkelijke zinken, plateau-einde -> volgende scharnier,
        # alleen als het een helling is. Een klif (>40% weg in 0,1 s) is een
        # fade en wordt geweigerd; dan blijft de omgekeerde opkomst de UIT.
        uit_echt = None
        if k + 1 < len(h):
            pe = (h[k] + plat[-1]) / fps                      # plateau-einde
            nh = h[k + 1] / fps
            zseg = sig[int(pe * fps):h[k + 1]]
            w10 = max(1, int(fps * 0.1))
            klif = max((zseg[i] - zseg[i + w10]) for i in range(max(len(zseg) - w10, 1))) \
                   / max(smax - smin, 1e-9) if len(zseg) > w10 else 1.0
            if nh - pe >= 0.5 and klif <= 0.40:
                zr = (UI_MS / 1000.0) / (nh - pe)
                for ext, enc in (("mp4", ["-c:v","libx264","-crf","20","-pix_fmt","yuv420p",
                                          "-movflags","+faststart"]),
                                 ("webm", ["-c:v","libvpx-vp9","-crf","34","-b:v","0","-row-mt","1"])):
                    run(["-ss","%.3f"%pe,"-to","%.3f"%nh,"-i",render,
                         "-vf","setpts=%.5f*PTS,fps=30"%zr,"-an"] + enc +
                        ["%s/%s-uit-echt.%s" % (out,naam,ext)])
                uit_echt = (pe, nh)
            print("    zink %5.2f-%5.2f  steilste val %3.0f%%/0,1s -> %s"
                  % (pe, nh, klif * 100, "ECHT ZINK gebruikt" if uit_echt else "klif, omkering blijft"))
        manifest.append((naam, t0, rust, t1, seg))
        print("  %-22s in %5.2f-%5.2f (%.2fs -> %dms)  poster @%5.2fs  plateau %.0f%%"
              % (naam, t0, rust_start, seg, UI_MS, rust, plateau_ok * 100))

    with open("%s/manifest.txt" % out, "w") as fh:
        fh.write("bron: %s (%.2fs @ %.2ffps)\n\n" % (render, dur, fps))
        for naam,t0,rust,t1,seg in manifest:
            fh.write("%-18s in=%s-in.mp4 uit=%s-uit.mp4 poster=%s-poster.jpg "
                     "bron=%.2f-%.2f\n" % (naam,naam,naam,naam,t0,rust))
    n = len(manifest)
    print("\n%d kleur(en) -> %d clips + %d poster(s) in %s/" % (n, n * 4, n, out))
    if n > 1:
        print("elke UIT sluit aan op elke IN: %d overgangen uit een render." % (n * (n - 1)))

if __name__ == "__main__":
    main()
