"""Controleert of de basiskettingen vrij blijven van de pendantkettingen in "Build your stack."

Gebruik:  python stack-gap.py <map met de lagen> [naam=hoogtecorrectie ...]

- De map bevat de uitvoer van stack-images.py: veyr-stack-pendant-*.webp en
  veyr-stack-chain-*.webp. Een nieuw uitknipsel erbij zetten kan ook als PNG,
  met dezelfde naamopbouw (bijvoorbeeld veyr-stack-chain-rope-gold.png).
- Hoogtecorrectie: de waarde van "Height correction" in de theme editor, in
  procenten. Voorbeeld: paperclip-silver=-1.2
- Uitkomst per ketting: kleinste afstand tot de dichtste pendant op een
  paspop van 1500 breed, omgerekend naar een telefoon van 390 breed. Vanaf
  ongeveer 3 px op de telefoon ogen de kettingen los van elkaar.

De plaatsing hieronder is die van assets/veyr-stack-builder.css. Verandert ze
daar of via de schaal/hoogte in de theme editor, pas ze dan ook hier aan.

Nodig: Pillow, numpy, opencv-python-headless.
"""
import glob
import os
import sys

import cv2
import numpy as np
from PIL import Image

W, H = 1500, 2000
# midden, bovenkant en breedte van de laag, in procenten van de paspopfoto
PLACE = {'pendant': (49.97, 20.48, 63.18), 'chain': (50.03, 17.0, 41.0)}
PHONE = 465 / W  # breedte van de paspopfoto op een scherm van 390 x 740


def layer(path, kind, nudge=0.0):
    """Zet een laag op zijn plaats en geeft terug welke pixels juweel zijn."""
    cx, top, width = PLACE[kind]
    alpha = Image.open(path).convert('RGBA').getchannel('A')
    w = round(width / 100 * W)
    h = round(w * alpha.height / alpha.width)
    piece = np.asarray(alpha.resize((w, h), Image.LANCZOS)) > 0.35 * 255
    x, y = round(cx / 100 * W - w / 2), round((top + nudge) / 100 * H)
    out = np.zeros((H, W), bool)
    rows = min(h, H - y)
    out[y:y + rows, x:x + w] = piece[:rows]
    return out


def pieces(folder, kind):
    found = {}
    for path in sorted(glob.glob(os.path.join(folder, f'veyr-stack-{kind}-*'))):
        if path.lower().endswith(('.webp', '.png')):
            found[os.path.splitext(os.path.basename(path))[0].split(f'{kind}-', 1)[1]] = path
    return found


def main(folder, *corrections):
    nudge = {name: float(value) for name, value in (c.split('=') for c in corrections)}
    pendants = {name: layer(path, 'pendant', nudge.get(name, 0)) for name, path in pieces(folder, 'pendant').items()}
    chains = pieces(folder, 'chain')
    assert pendants and chains, 'geen lagen gevonden'
    worst = None
    for name, path in chains.items():
        chain = layer(path, 'chain', nudge.get(name, 0))
        away = cv2.distanceTransform((~chain).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        gap, near = min((float(away[p].min()), n) for n, p in pendants.items())
        overlap = sum(int((p & chain).sum()) for p in pendants.values())
        worst = min(worst or (gap, name), (gap, name))
        print(f'{name:28s} {gap:5.1f} / {W}   telefoon {gap * PHONE:4.1f} px   dichtst bij {near}' + (f'   OVERLAP {overlap} px' if overlap else ''))
    print(f'{len(chains) * len(pendants)} combinaties, kleinste afstand {worst[0]:.1f} / {W} ({worst[1]})')


if __name__ == '__main__':
    main(*sys.argv[1:])
