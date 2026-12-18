"""Luma-key for the four 2D renders of 2026-12-13 (bron/3..6 -> web/*-2d.webp).
Same model as cutout-duo-2d.py: C = a * F over studio black,
alpha = clip((max(RGB) - 3) / 61) ** 0.6, colour un-premultiplied.
Optional island closing (cutout.py) for dark engraving that must not punch holes.
Round-trip over black is printed per file."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
jobs = {
 3: ("veyr-rail-open-band-ring-4-mm-2d", 0),
 4: ("veyr-rail-bold-open-band-ring-8-mm-2d", int(sys.argv[3]) if len(sys.argv) > 3 else 0),
 5: ("veyr-rail-rubycrab-silver-bracelet-3-mm-2d", 0),
 6: ("veyr-rail-claddagh-ring-2d", 0),
}
LO, HI, G = 3.0, 64.0, 0.6
for n, (name, close) in jobs.items():
    rgb = np.asarray(Image.open(os.path.join(src, f"{n}.jpg")).convert("RGB")).astype(np.float32)
    mx = rgb.max(axis=2)
    a = np.clip((mx - LO) / (HI - LO), 0, 1) ** G
    if close:
        # dark engraving (dimples) inside the metal: close the solid mask and
        # lift alpha to 1 there, but never on near-black background pixels
        solid = Image.fromarray(((a >= 0.95) * 255).astype(np.uint8))
        k = close if close % 2 else close + 1
        closed = np.asarray(solid.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))).astype(np.float32) / 255
        a = np.maximum(a, closed * (mx >= 15))
    safe = np.maximum(a, 1e-4)[..., None]
    fg = np.clip(rgb / safe, 0, 255)
    fg[a <= 0] = 0
    rgba = np.dstack([fg, a * 255]).round().astype(np.uint8)
    ys, xs = np.where(a > 0.02)
    h, w = a.shape
    pad = int(0.02 * max(h, w))
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, w)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, h)
    im = Image.fromarray(rgba, "RGBA").crop((x0, y0, x1, y1))
    if max(im.size) > 1400:
        im.thumbnail((1400, 1400), Image.LANCZOS)
    p = os.path.join(out, name + ".webp")
    im.save(p, "WEBP", quality=90, alpha_quality=100, method=6)
    back = Image.open(p).convert("RGBA"); bg = Image.new("RGBA", back.size, (0, 0, 0, 255)); bg.alpha_composite(back)
    ref = Image.fromarray(rgb.astype(np.uint8)).crop((x0, y0, x1, y1)).resize(back.size, Image.LANCZOS)
    err = np.abs(np.asarray(bg.convert("RGB")).astype(int) - np.asarray(ref).astype(int)).mean()
    print(f"{n} {name}.webp {im.size[0]}x{im.size[1]} {os.path.getsize(p)//1024} KB crop=({x0},{y0},{x1},{y1}) close={close} roundtrip={err:.2f}")
