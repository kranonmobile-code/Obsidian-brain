"""Meet de mediane steen- en metaalkleur op elke productfoto en elke render, met
hetzelfde masker, en reken per kanaal de absorptiecorrectie uit.

Maskers, binnen de eigen omhullende van het juweel:
  steen (gekleurd)  verzadiging > 0,35 in de voorste boog (onderste 45%)
  steen (zwart)     helderheid  < 0,22 in de voorste boog
  metaal            verzadiging < 0,14, helderheid > 0,45, niet de achtergrond

Beer-Lambert: mediaan_c ~ K * exp(-sigma_c * L). Met gelijke K volgt
  sigma_nieuw = sigma_oud + (ln m_render - ln m_foto) / L
met L de effectieve padlengte in mm. L ligt niet vast; 2,0 mm is de schatting
voor een steen van 4 mm, en de correctie wordt in stappen toegepast.
"""
import os, sys, json, math, colorsys
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HIER, '..', '..', 'aurelis-carousel', 'references')
PAREN = [
    (1, 'goud-helder', 'reference-08-gold-clear-bracelet.jpg'),
    (2, 'zilver-zwart', 'reference-06-black-bracelet.jpg'),
    (3, 'zilver-rood', 'reference-05-ruby-bracelet.jpg'),
    (4, 'zilver-ijsblauw', 'reference-04-cyan-bracelet.jpg'),
    (5, 'zilver-groen', 'reference-03-emerald-bracelet.jpg'),
    (6, 'zilver-helder', 'reference-02-white-silver-bracelet.jpg'),
    (7, 'zilver-koningsblauw', 'reference-07-royal-blue-bracelet.jpg'),
]
BG = (0xEB, 0xE7, 0xE4)


def lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def srgb(v):
    v = max(0.0, min(1.0, v))
    c = 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
    return int(round(c * 255))


def hexkleur(rgb):
    return '#%02X%02X%02X' % tuple(srgb(v) for v in rgb)


def mediaan(vals):
    s = sorted(vals)
    return s[len(s) // 2] if s else 0.0


def meet(im, soort):
    im = im.convert('RGB')
    W, H = im.size
    px = im.load()
    # omhullende: alles wat merkbaar van de achtergrond afwijkt
    xs, ys = [], []
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            r, g, b = px[x, y]
            if abs(r - BG[0]) + abs(g - BG[1]) + abs(b - BG[2]) > 40:
                xs.append(x); ys.append(y)
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    yv = y0 + 0.55 * (y1 - y0)          # voorste boog = onderste 45%
    steen, metaal = [], []
    for y in range(y0, y1, 1):
        for x in range(x0, x1, 1):
            r, g, b = px[x, y]
            if abs(r - BG[0]) + abs(g - BG[1]) + abs(b - BG[2]) <= 40:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if y >= yv:
                if soort == 'kleur' and s > 0.35 and v > 0.06:
                    steen.append((lin(r), lin(g), lin(b)))
                elif soort == 'zwart' and v < 0.22:
                    steen.append((lin(r), lin(g), lin(b)))
            if s < 0.14 and v > 0.45:
                metaal.append((lin(r), lin(g), lin(b)))
            elif soort == 'goud' and 0.2 < s < 0.75 and 0.08 < h < 0.16 and v > 0.4:
                metaal.append((lin(r), lin(g), lin(b)))
    m = lambda L, i: mediaan([p[i] for p in L])
    uit = {'n_steen': len(steen), 'n_metaal': len(metaal)}
    if steen:
        uit['steen'] = [m(steen, i) for i in range(3)]
    if metaal:
        uit['metaal'] = [m(metaal, i) for i in range(3)]
    return uit


resultaat = {}
for pos, naam, reffile in PAREN:
    soort = {1: 'goud', 2: 'zwart', 6: 'helder'}.get(pos, 'kleur')
    ref = Image.open(os.path.join(REF, reffile))
    r = Image.open(os.path.join(HIER, 'renders', f'cycles-{pos}-{naam}.png')).convert('RGBA')
    bg = Image.new('RGBA', r.size, BG + (255,)); bg.alpha_composite(r)
    ren = bg.convert('RGB').resize(ref.size, Image.LANCZOS)
    f, rr = meet(ref, soort), meet(ren, soort)
    resultaat[pos] = {'naam': naam, 'foto': f, 'render': rr}
    regel = f'{pos} {naam:22s}'
    if 'steen' in f and 'steen' in rr:
        regel += f'  steen foto {hexkleur(f["steen"])}  render {hexkleur(rr["steen"])}'
    if 'metaal' in f and 'metaal' in rr:
        regel += f'  | metaal foto {hexkleur(f["metaal"])}  render {hexkleur(rr["metaal"])}'
    print(regel)

json.dump(resultaat, open(os.path.join(HIER, 'kleurmeting.json'), 'w'), indent=1)
