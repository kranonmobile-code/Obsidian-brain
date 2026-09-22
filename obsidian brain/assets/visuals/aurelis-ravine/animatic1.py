"""Eén-kleur-animatic van 10 s volgens de nieuwe tijdlijn, om knipper en
filmplakker te testen: leeg 0-1 | opkomst 1-3,5 | rust 3,5-6 | zinken 6-9 | leeg 9-10."""
import subprocess, sys
from PIL import Image
import imageio_ffmpeg
U = "/root/.claude/uploads/6cc9b0f7-bd11-54f1-a95b-e1f779231cd8/%s-image.png"
W, H, FPS = 1280, 720, 24
L = lambda k: Image.open(U % k).convert("RGB").resize((W, H), Image.LANCZOS)
LEEG, SPLASH = L("9bf47222"), L("73a88fe2")
kleur, uit = sys.argv[1], sys.argv[2]
K = L(kleur)
# (van, tot, beeld_a, beeld_b): lineaire blend; buiten een vak geldt de laatste 'b'
keys = [(1.0, 1.5, LEEG, SPLASH), (1.5, 3.5, SPLASH, K),          # opkomst
        (6.0, 8.2, K, SPLASH), (8.2, 9.0, SPLASH, LEEG)]           # zinken (helling)
def fr(t):
    c = LEEG
    for a, b, va, vb in keys:
        if t >= b: c = vb
        elif t >= a: return Image.blend(va, vb, (t - a) / (b - a))
    return c
p = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "rawvideo",
    "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-", "-c:v", "libx264",
    "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", uit], stdin=subprocess.PIPE)
for i in range(10 * FPS): p.stdin.write(fr(i / FPS).tobytes())
p.stdin.close(); p.wait()
