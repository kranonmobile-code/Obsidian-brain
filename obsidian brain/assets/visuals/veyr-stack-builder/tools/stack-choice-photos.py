"""Maakt de keuzefoto's van "Build your stack." uit Serhats eigen foto's (22-12-2026).

Gebruik:  python stack-choice-photos.py <map met Pendants/ en Base-chains/> <uitvoermap>

- Bron: 26 PNG's met transparante achtergrond (source-ID veyr-optiefotos-2026-12-22).
- Alleen bijsnijden op de glazen bol of het kussen, een schone rand en verkleinen:
  480 x 480 voor een pendant, 720 x 454 voor een basisketting. Niets aan het juweel.
- Let op: in de map is zilver 02 en 04 verwisseld ten opzichte van goud.

Nodig: Pillow, numpy.
"""
import sys, os
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
# foto -> product; zilver 02 en 04 zijn omgewisseld (nagekeken naast de previewlagen)
PEN = {'iced-pistol': 'frostline', 'rifle': 'openframe', 'revolver': 'longview', 'pave-pistol': 'facet', 'classic-pistol': 'crosshatch', 'mac': 'arc-mag', 'uzi': 'microline'}
CHA = {'gold': {'01': 'curb-5mm', '02': 'curb-1-8mm', '03': 'round-box', '04': 'cubed-serpentine', '05': 'polished-serpentine', '06': 'paperclip'}}
CHA['silver'] = {**CHA['gold'], '02': 'cubed-serpentine', '04': 'curb-1-8mm'}
jobs = [(f'{src}/Pendants/{p}-{m}.png', f'{n}-{m}', (480, 480)) for p, n in PEN.items() for m in ('gold', 'silver')]
jobs += [(f'{src}/Base-chains/chain-{k}-{m}.png', f'{n}-{m}', (720, 454)) for m in CHA for k, n in CHA[m].items()]
def run(j):
    f, name, size = j; a = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
    al = a[..., 3]; al = np.clip((al - 6) * 255 / (246 - 6), 0, 255)          # 253 binnenin wordt dekkend, losse waas verdwijnt
    ys, xs = np.where(al > 40); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    pre = np.dstack([a[..., :3] * al[..., None] / 255, al]); pre = pre[box[1]:box[3], box[0]:box[2]]
    ch = [np.asarray(Image.fromarray(pre[..., c]).resize(size, Image.LANCZOS)) for c in range(4)]
    A = np.clip(ch[3], 0, 255); rgb = np.dstack(ch[:3]) / np.maximum(A, 1)[..., None] * 255; rgb[A < 1] = 0
    im = Image.fromarray(np.clip(np.dstack([rgb, A]) + .5, 0, 255).astype(np.uint8), 'RGBA'); p = f'{out}/veyr-stack-choice-{name}.webp'
    im.save(p, 'WEBP', quality=84, alpha_quality=92, method=6); return name, box, round((box[2]-box[0])/(box[3]-box[1]), 4), os.path.getsize(p)
with ThreadPoolExecutor(8) as ex: r = list(ex.map(run, jobs))
for x in r: print(x)
print(len({x[0] for x in r}), 'foto\'s,', round(sum(x[3] for x in r)/1024), 'KB samen')
