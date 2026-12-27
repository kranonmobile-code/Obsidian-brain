"""Maakt Serhats 1+1-beeld klaar voor de winkel (23-12-2026). python stack-sign.py <bron.png> <uit.png>

Alleen bijsnijden op de vorm zelf (8 px rand). Aan het beeld verandert niets. De doorzichtige punten krijgen de
kleur van de dichtstbijzijnde rand: in de bron zijn ze grijs, en dat grijs kan bij verkleinen in de randen trekken.
"""
import sys
import numpy as np
from PIL import Image
i = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(i)
ys, xs = np.where(a[..., 3] >= 8); r = 8
a = a[ys.min() - r:ys.max() + r + 1, xs.min() - r:xs.max() + r + 1].copy()
rgb = a[..., :3].astype(np.float32); vol = a[..., 3] > 200; oud = rgb.copy(); klaar = vol.copy(); rgb[~klaar] = 0
for _ in range(24):  # de randkleur schuift per ronde een punt naar buiten
    som = np.zeros_like(rgb); n = np.zeros(klaar.shape, np.float32)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
        k = np.roll(klaar, (dy, dx), (0, 1)); som += np.roll(rgb, (dy, dx), (0, 1)) * k[..., None]; n += k
    nieuw = ~klaar & (n > 0); rgb[nieuw] = som[nieuw] / n[nieuw][:, None]; klaar |= nieuw
rgb[~klaar] = (96, 74, 68)
doorzichtig = a[..., 3] < 8; uit = a.copy(); uit[..., :3][doorzichtig] = rgb[doorzichtig].astype(np.uint8); uit[..., 3][doorzichtig] = 0
Image.fromarray(uit).save(sys.argv[2], optimize=True); print(uit.shape[1], 'x', uit.shape[0])
v = a[..., 3] >= 8; print('zichtbare punten gewijzigd:', int((uit[v] != a[v]).sum()))
