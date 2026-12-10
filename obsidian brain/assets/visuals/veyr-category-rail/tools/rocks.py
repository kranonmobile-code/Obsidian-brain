"""Prepare the stone bases for the VEYR category rail.

- Re-centres the pedestal stones (05, 06) on a 1280x720 canvas by shifting them
  right and filling the opened left strip with the mirrored empty right edge,
  feathered at the seam, so a CSS `object-fit: cover` crop always keeps the
  stone centred and the ground line at a fixed percentage.
- Extracts the amber crystals from 04 as a separate alpha layer so a jewel can
  sit *between* the stone and the crystals (depth mask).
"""
import numpy as np
from PIL import Image, ImageFilter

def recentre(src, centre_x, out):
    im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    h, w, _ = im.shape
    shift = int(round(w / 2 - centre_x))
    res = np.zeros_like(im)
    res[:, shift:] = im[:, : w - shift]
    filler = im[:, w - shift:][:, ::-1]          # empty right edge, mirrored
    res[:, :shift] = filler
    # feather the seam: crossfade filler -> real image over 60 px to the right of the seam
    f = 60
    ext = np.concatenate([filler, im[:, : w - shift]], axis=1)  # same as res
    edge = filler[:, -1:]                                        # filler colour at the seam
    for i in range(f):
        t = (i + 1) / f
        x = shift + i
        res[:, x] = im[:, i] * t + edge[:, 0] * (1 - t)
    Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(out, "WEBP", quality=86, method=6)
    print(out, "shift", shift)

recentre("bron/05-rots-sokkel-a.jpg", 477, "web/veyr-rail-rots-armbanden.webp")
recentre("bron/06-rots-sokkel-b.jpg", 494, "web/veyr-rail-rots-kettingen.webp")

# rings: stone with crystals is already centred (stone centre ~625 of 1280)
Image.open("bron/04-rots-kristallen.jpg").convert("RGB").save("web/veyr-rail-rots-ringen.webp", "WEBP", quality=86, method=6)

# crystal foreground: amber = strong red, clearly above blue
rgb = np.asarray(Image.open("bron/04-rots-kristallen.jpg").convert("RGB")).astype(np.float32)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
sat = (r - b)
m = np.clip((sat - 45) / 50, 0, 1) * np.clip((r - 70) / 60, 0, 1)
mask = Image.fromarray((m * 255).astype(np.uint8))
# close and slightly grow so the dark crystal edges are included, then feather
mask = mask.point(lambda v: 255 if v > 40 else 0)
# fill the darker crystal interiors: big closing, then shrink back to the silhouette
mask = mask.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MinFilter(25))
mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.6))
alpha = np.asarray(mask).astype(np.float32)
# keep only crystal zones, never the stone top in the middle where the jewel lands
zone = np.zeros_like(alpha)
for x0, y0, x1, y1 in [(170, 160, 470, 520), (760, 185, 1040, 515), (240, 540, 400, 690), (870, 550, 1040, 715), (1070, 455, 1240, 660)]:
    zone[y0:y1, x0:x1] = 1
zone = np.asarray(Image.fromarray((zone * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
alpha = alpha * zone
fg = np.dstack([rgb, alpha]).astype(np.uint8)
img = Image.fromarray(fg, "RGBA")
img.save("web/veyr-rail-rots-ringen-voorgrond.webp", "WEBP", quality=88, method=6, alpha_quality=90)
print("foreground coverage", round((alpha > 20).mean() * 100, 1), "%")
