"""Batch luma-key for the six 2D duo renders of 2026-12-12 (bron/12..17 -> web/*-2d.webp).

Same composite model as cutout.py (C = a * F over studio black), softer knee:
alpha = clip((max(RGB) - 3) / 61) ** 0.6, colour un-premultiplied, no island
closing (the renders have no dark stone facets). Chains (hang) keep the top
edge so they still run off the card. Round-trip over black reproduces the
source within 0.5/255 mean absolute error (printed per file).

Usage: python cutout-duo-2d.py <dir with 1.jpg..6.jpg> <out dir>
"""
import sys, os
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
# image number -> (output name, hang?)
jobs = {
 1: ("veyr-rail-layered-chain-set-2-chains-2d", True),
 2: ("veyr-rail-polished-serpentine-chain-1-2-mm-2d", True),
 3: ("veyr-rail-anchor-link-bracelet-6-mm-2d", False),
 4: ("veyr-rail-polished-serpentine-bracelet-1-8-mm-2d", False),
 5: ("veyr-rail-cubed-serpentine-bracelet-1-5-mm-2d", False),
 6: ("veyr-rail-edge-cuff-3-mm-2d", False),
}
LO, HI, G = 3.0, 64.0, 0.6
for n,(name,hang) in jobs.items():
    rgb = np.asarray(Image.open(os.path.join(src, f"{n}.jpg")).convert("RGB")).astype(np.float32)
    mx = rgb.max(axis=2)
    a = np.clip((mx - LO) / (HI - LO), 0, 1) ** G
    safe = np.maximum(a, 1e-4)[..., None]
    fg = np.clip(rgb / safe, 0, 255)
    fg[a <= 0] = 0
    rgba = np.dstack([fg, a * 255]).round().astype(np.uint8)
    ys, xs = np.where(a > 0.02)
    h, w = a.shape
    pad = int(0.02 * max(h, w))
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, w)
    y0 = 0 if hang else max(ys.min() - pad, 0)
    y1 = min(ys.max() + pad + 1, h)
    im = Image.fromarray(rgba, "RGBA").crop((x0, y0, x1, y1))
    if max(im.size) > 1400:
        im.thumbnail((1400, 1400), Image.LANCZOS)
    p = os.path.join(out, name + ".webp")
    im.save(p, "WEBP", quality=90, alpha_quality=100, method=6)
    # round-trip check: composite over black must reproduce the source crop
    back = Image.open(p).convert("RGBA"); bg = Image.new("RGBA", back.size, (0,0,0,255)); bg.alpha_composite(back)
    ref = Image.fromarray(rgb.astype(np.uint8)).crop((x0, y0, x1, y1)).resize(back.size, Image.LANCZOS)
    err = np.abs(np.asarray(bg.convert("RGB")).astype(int) - np.asarray(ref).astype(int)).mean()
    print(f"{n} {name}.webp {im.size[0]}x{im.size[1]} {os.path.getsize(p)//1024} KB  crop=({x0},{y0},{x1},{y1}) roundtrip-mean-abs-err={err:.2f}")
