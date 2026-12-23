"""Maakt de beelden van de homepagesectie "Build your stack." uit de uitgeknipte PNG's.

Gebruik:  python stack-images.py <map met de PNG's> <uitvoermap> [lege-paspop.jpg]

- Previewlaag: het hele 3:4-canvas (1728 x 2304) blijft staan, alleen onzichtbare
  matruis (alfa < 6) verdwijnt. Daarom past een nieuw uitknipsel op dat canvas
  zonder uitlijnwerk; een PNG rechtstreeks in de theme editor zetten mag ook.
- Keuzefoto: tijdelijke vierkante uitsnede van 480 px. Sinds 22-12-2026 vervangen door
  Serhats eigen foto's; die komen uit stack-choice-photos.py.

Nodig: Pillow, numpy, opencv-python-headless.
"""
import glob
import os
import sys
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np
from PIL import Image

# naam in Shopify -> begin van de bestandsnaam (goud, zilver)
PENDANTS = {
    'frostline': ('18FB7316', '3BBC8F53'),
    'facet': ('9F7CBF9E', '69055B54'),
    'crosshatch': ('88DBAABD', 'F9AB8DE4'),
    'arc-mag': ('3B326CE7', '6B2B6B04'),
    'microline': ('95C42893', '81ED8F8A'),
    'longview': ('6AAE7857', '7DD10442'),
    'openframe': ('8BD85F73', '134DD82C'),
}
CHAINS = {
    'curb-5mm': ('95096BFF', 'CE2B4A51'),
    'curb-1-8mm': ('8ADC63EA', 'C2563226'),
    'cubed-serpentine': ('B73279CB', '155B4D89'),
    'round-box': ('A2F35662', '15778B49'),
    'polished-serpentine': ('8E8B6E4C', '2C10A0F4'),
    'paperclip': ('F08297F1', '68E9F0CC'),
}
CHOICE = 480


def source(folder, prefix):
    hits = [f for f in glob.glob(os.path.join(folder, '**', '*.png'), recursive=True) if os.path.basename(f).upper().startswith(prefix)]
    assert len(hits) == 1, f'{prefix}: {len(hits)} bestanden gevonden'
    return hits[0]


def layer(path, target):
    pixels = np.array(Image.open(path).convert('RGBA'))
    pixels[pixels[..., 3] < 6] = 0
    Image.fromarray(pixels).save(target, 'WEBP', quality=90, alpha_quality=100, method=6)


def frame(kind, alpha):
    """Middelpunt en zijde van de uitsnede, in pixels van het uitknipsel."""
    if kind == 'pendant':  # de hanger zelf, onder de ketting
        ys, xs = np.where(alpha[1330:])
        points = np.stack([xs, ys + 1330], 1).astype(np.float32)
        (cx, cy), radius = cv2.minEnclosingCircle(cv2.convexHull(points))
        return cx, cy, 2 * radius / 0.90
    side = 860  # onderste boog van de ketting
    return 864, np.where(alpha)[0].max() - side * 0.22, side


def choice(kind, path, target):
    cutout = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    cx, cy, side = frame(kind, cutout[..., 3] > 40)
    k = CHOICE / side
    image = cutout.astype(np.float32) / 255.0
    image[..., :3] *= image[..., 3:4]
    if k < 1:
        image = cv2.GaussianBlur(image, (0, 0), 0.42 / k)
    move = np.array([[k, 0, CHOICE / 2 - cx * k], [0, k, CHOICE / 2 - cy * k]], np.float32)
    out = cv2.warpAffine(image, move, (CHOICE, CHOICE), flags=cv2.INTER_LINEAR)
    alpha = out[..., 3:4]
    out[..., :3] = np.where(alpha > 1e-3, out[..., :3] / np.maximum(alpha, 1e-3), 0)
    out = np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8)
    Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGRA2RGBA)).save(target, 'WEBP', quality=88, alpha_quality=95, method=5)


def main(folder, out, bust=None):
    os.makedirs(out, exist_ok=True)
    jobs = []
    for kind, pieces in (('pendant', PENDANTS), ('chain', CHAINS)):
        for name, prefixes in pieces.items():
            for metal, prefix in zip(('gold', 'silver'), prefixes):
                path = source(folder, prefix)
                jobs.append((layer, path, os.path.join(out, f'veyr-stack-{kind}-{name}-{metal}.webp')))
                jobs.append((choice, kind, path, os.path.join(out, f'veyr-stack-choice-{name}-{metal}.webp')))
    if bust:
        Image.open(bust).convert('RGB').save(os.path.join(out, 'veyr-stack-bust.webp'), 'WEBP', quality=88, method=6)
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda job: job[0](*job[1:]), jobs))
    print(len(jobs) + bool(bust), 'beelden in', out)


if __name__ == '__main__':
    main(*sys.argv[1:4])
