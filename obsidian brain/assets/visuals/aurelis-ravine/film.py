#!/usr/bin/env python3
"""film.py - plakt één-kleur-renders aaneen tot een doorlopende film.

Elke render begint en eindigt op leeg water, dus de naad valt op leeg water en
een korte crossfade maakt hem onzichtbaar. Volgorde = volgorde van de argumenten.

  python3 film.py uit.mp4 XFADE_S lege-plaat.png render1.mp4 render2.mp4 ...
"""
import subprocess, sys
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe()

def dur(p):
    r = subprocess.run([FF, "-i", p], capture_output=True, text=True).stderr
    for l in r.splitlines():
        if "Duration:" in l:
            hh, mm, ss = l.split("Duration:")[1].split(",")[0].strip().split(":")
            return int(hh) * 3600 + int(mm) * 60 + float(ss)

def actie(p, plate, marge=0.4):
    """[begin, einde] van de actie: eerste en laatste frame met >10% aanwezigheid."""
    import slice as S
    fps = S.probe(p); sig = S.presence(p, plate)
    lo, hi = min(sig), max(sig); dr = lo + 0.10 * (hi - lo)
    idx = [i for i, v in enumerate(sig) if v > dr]
    if not idx: return 0.0, len(sig) / fps
    return max(idx[0] / fps - marge, 0.0), min(idx[-1] / fps + marge, len(sig) / fps)

def main():
    uit, xf, plate, ins = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4:]
    if len(ins) < 2: sys.exit("minstens twee renders")
    sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
    knip = [actie(p, plate) for p in ins]
    d = [b - a for a, b in knip]
    for p, (a, b) in zip(ins, knip): print("  %-24s %5.2f-%5.2f  (%.2fs)" % (p, a, b, b - a))
    args = ["-y", "-loglevel", "error"]
    for p in ins: args += ["-i", p]
    # inkorten, gelijke fps/afmeting afdwingen, dan een keten van xfades
    fc = "".join("[%d:v]trim=start=%.3f:end=%.3f,setpts=PTS-STARTPTS,fps=30,"
                 "scale=1280:720:flags=lanczos,setsar=1,format=yuv420p[v%d];" % (i, a, b, i)
                 for i, (a, b) in enumerate(knip))
    prev, off = "v0", 0.0
    for i in range(1, len(ins)):
        off += d[i - 1] - xf
        nxt = "x%d" % i if i < len(ins) - 1 else "out"
        fc += "[%s][v%d]xfade=transition=fade:duration=%.3f:offset=%.3f[%s];" % (prev, i, xf, off, nxt)
        prev = nxt
    fc = fc.rstrip(";")
    args += ["-filter_complex", fc, "-map", "[out]", "-c:v", "libx264", "-crf", "19",
             "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", uit]
    r = subprocess.run([FF] + args, capture_output=True, text=True)
    if r.returncode: sys.exit("ffmpeg: " + r.stderr[-800:])
    print("film: %s  %.2fs uit %d renders (xfade %.2fs)" % (uit, sum(d) - xf * (len(ins) - 1), len(ins), xf))

if __name__ == "__main__":
    main()
