"""Prepare the ambassador-section images from Serhat's supplied renders.

- Background: the stone/ember scene, portrait for phones and square for desktop,
  as lossy WebP (the section darkens it further in CSS).
- Chains: the render on pure black becomes a true alpha cutout. Alpha is taken
  from the brightest channel and the colour is un-premultiplied, so the links
  keep their metal colour instead of turning grey at the edges.

Usage: python prep-images.py <dir-with-19.jpg-20.jpg-21.jpg> <out-dir>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

src, out = Path(sys.argv[1]), Path(sys.argv[2])

bg_m = Image.open(src / "21.jpg").convert("RGB").resize((900, 1600), Image.LANCZOS)
bg_m.save(out / "veyr-amb-bg-portrait.webp", quality=72, method=6)
bg_d = Image.open(src / "19.jpg").convert("RGB").resize((1600, 1600), Image.LANCZOS)
bg_d.save(out / "veyr-amb-bg-square.webp", quality=72, method=6)

ch = np.asarray(Image.open(src / "20.jpg").convert("RGB")).astype(np.float32) / 255
ch = ch[180:1250]                                    # the chain band only
peak = ch.max(axis=2)
alpha = np.clip((peak - 0.035) / 0.30, 0, 1)         # black floor -> 0, metal -> 1
rgb = np.where(alpha[..., None] > 0, np.clip(ch / np.maximum(alpha[..., None], 1e-3), 0, 1), 0)
rgba = np.dstack([rgb, alpha]) * 255
img = Image.fromarray(rgba.astype(np.uint8), "RGBA").resize((1400, round(1400 * rgba.shape[0] / rgba.shape[1])), Image.LANCZOS)
img.save(out / "veyr-amb-chains.webp", quality=80, alpha_quality=85, method=6)
for f in sorted(out.glob("veyr-amb-*.webp")):
    print(f.name, Image.open(f).size, f.stat().st_size // 1024, "kB")
