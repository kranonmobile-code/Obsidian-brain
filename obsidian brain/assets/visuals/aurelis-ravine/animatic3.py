"""Drie animatics van 10s die precies de driedeling volgen, om de knipper en
de aansluiting tussen de renders te testen voordat er een echte bestaat."""
import subprocess, sys
from PIL import Image, ImageChops, ImageStat
import imageio_ffmpeg
U = "/root/.claude/uploads/6cc9b0f7-bd11-54f1-a95b-e1f779231cd8/%s-image.png"
W, H, FPS = 1280, 720, 24
L = lambda k: Image.open(U % k).convert("RGB").resize((W, H), Image.LANCZOS)
LEEG, SPLASH = L("9bf47222"), L("73a88fe2")
K = {"helder":L("aeaafb3c"),"zwart":L("3f7ede48"),"rood":L("a15021ae"),
     "ijsblauw":L("2381c076"),"groen":L("18401abe"),"koningsblauw":L("c7953579"),
     "goud":L("4fc730ce")}

def build(naam, start, wissels, dur=10.0):
    """wissels: lijst van (t_uit, nieuw). Elke wissel: 0,5 fade->splash,
    0,35 splash, 0,6 fade->nieuw. Bij start=LEEG is de eerste een rijs."""
    keys, cur = [], start
    for t, nieuw in wissels:
        keys += [(t, t+0.5, cur, SPLASH), (t+0.5, t+0.85, SPLASH, SPLASH),
                 (t+0.85, t+1.45, SPLASH, nieuw)]
        cur = nieuw
    def fr(t):
        c = start
        for a, b, v, n in keys:
            if t >= b: c = n
            elif t >= a: return Image.blend(v, n, (t-a)/(b-a))
        return c
    exe = imageio_ffmpeg.get_ffmpeg_exe()
    p = subprocess.Popen([exe,"-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24",
        "-s","%dx%d"%(W,H),"-r",str(FPS),"-i","-","-c:v","libx264","-crf","20",
        "-pix_fmt","yuv420p","-movflags","+faststart", naam], stdin=subprocess.PIPE)
    n = int(dur*FPS)
    for i in range(n): p.stdin.write(fr(i/FPS).tobytes())
    p.stdin.close(); p.wait()
    return fr((n-1)/FPS), fr(0)

# R1: leeg -> helder -> zwart -> rood         (3 rijzen)
# R2: rood -> ijsblauw -> groen               (2 wissels, start op rood)
# R3: groen -> koningsblauw -> goud           (2 wissels, start op groen)
r1_last, _ = build("R1.mp4", LEEG,      [(1.2,K["helder"]),(4.3,K["zwart"]),(7.4,K["rood"])])
r2_last, r2_first = build("R2.mp4", K["rood"], [(1.0,K["ijsblauw"]),(5.0,K["groen"])])
r3_last, r3_first = build("R3.mp4", K["groen"],[(1.0,K["koningsblauw"]),(5.0,K["goud"])])

def diff(a, b):
    st = ImageStat.Stat(ImageChops.difference(a, b)); return sum(st.mean)/3
print("naadcontrole (gem. pixelverschil, 0 = identiek):")
print("  laatste frame R1  vs eerste frame R2  %.3f" % diff(r1_last, r2_first))
print("  laatste frame R2  vs eerste frame R3  %.3f" % diff(r2_last, r3_first))
