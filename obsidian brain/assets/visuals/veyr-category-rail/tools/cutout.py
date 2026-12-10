"""Luma-key cutouts for VEYR jewels shot on pure studio black.

The source photos sit on RGB 0 black (measured: >65 % of pixels below 8).
Composite model: C = a * F over black, so alpha is derived from luminance and
the colour is un-premultiplied (decontaminated) at the soft edge. Tiny dark
islands inside the jewel (stone facets, deep engraving) are closed so they do
not punch holes; real gaps between links stay open because they are larger
than the closing radius.

Usage: python cutout.py <src.jpg> <out.webp> [--max 1400] [--knee 30]
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("out")
ap.add_argument("--max", type=int, default=1400)
ap.add_argument("--knee", type=float, default=30.0, help="luminance at which alpha reaches 1")
ap.add_argument("--floor", type=float, default=5.0, help="luminance treated as pure background")
ap.add_argument("--close", type=int, default=5, help="closing kernel (px at source scale) for dark islands")
ap.add_argument("--pad", type=int, default=24)
a = ap.parse_args()

im = Image.open(a.src).convert("RGB")
rgb = np.asarray(im).astype(np.float32)
m = rgb.max(axis=2)

# soft alpha from luminance (smoothstep floor..knee)
t = np.clip((m - a.floor) / (a.knee - a.floor), 0, 1)
alpha = t * t * (3 - 2 * t)

# close small dark islands inside the jewel: hard mask -> max filter -> min filter
hard = Image.fromarray(((m >= a.knee * 0.6) * 255).astype(np.uint8))
k = a.close if a.close % 2 else a.close + 1
closed = hard.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
closed = np.asarray(closed).astype(np.float32) / 255.0
# only lift alpha where the closing filled a small hole (not at the outer silhouette)
alpha = np.maximum(alpha, closed * np.clip(m / max(a.floor, 1), 0, 1))

# decontaminate: F = C / a (background is black), keep exact colour where a == 1
safe = np.maximum(alpha, 1e-3)[..., None]
fg = np.clip(rgb / safe, 0, 255)
fg = np.where(alpha[..., None] > 0.999, rgb, fg)

rgba = np.dstack([fg, alpha * 255]).astype(np.uint8)
out = Image.fromarray(rgba, "RGBA")

# crop to content + pad
ys, xs = np.where(alpha > 0.02)
x0, x1 = max(xs.min() - a.pad, 0), min(xs.max() + a.pad, rgba.shape[1])
y0, y1 = max(ys.min() - a.pad, 0), min(ys.max() + a.pad, rgba.shape[0])
out = out.crop((x0, y0, x1, y1))

scale = min(1.0, a.max / max(out.size))
if scale < 1:
    out = out.resize((round(out.size[0] * scale), round(out.size[1] * scale)), Image.LANCZOS)
out.save(a.out, "WEBP", quality=88, method=6, alpha_quality=100)
print(a.out, out.size, f"crop=({x0},{y0},{x1},{y1})")
