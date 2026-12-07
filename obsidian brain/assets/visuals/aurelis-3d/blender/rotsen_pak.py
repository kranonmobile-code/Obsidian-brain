"""Pakt de Cycles-rotspassen in twee web-atlassen, één rij per partij
(v2: links, rechts, ver; v1 had alleen links en rechts).
basis: RGBA (kleur met zonlicht, alfa).
gloed: grijs (randlicht + aders, de site kleurt het in de colorway).
zon:   grijs (v2: warm tegenlicht van de lage zon, de site kleurt het in de
       luchtgloed). Een apart bestand: in één RGB-WebP lopen twee kanalen door
       de chroma-subsampling in elkaar over, en verliesvrij werd het ~4x groter.
Randkleur wordt in het transparante gebied doorgetrokken (geen donkere zoom bij filteren).
gebruik: python rotsen_pak.py <rotsenmap> <uitmap> [hoogtes=640 of 800,640,360] [partijen=links,rechts,ver]
(één hoogte per rij: de verre groep staat in de mist en heeft minder pixels nodig)"""
import sys, json, os, numpy as np
from PIL import Image
src, uit = sys.argv[1], sys.argv[2]
NAMEN = (sys.argv[4] if len(sys.argv) > 4 else 'links,rechts,ver').split(',')
HS = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '640').split(',')]
HS = (HS * len(NAMEN))[:len(NAMEN)] if len(HS) == 1 else HS
meta = json.load(open(os.path.join(src, 'rotsen.json')))
os.makedirs(uit, exist_ok=True)


def laad(n, p, H):
    pad = os.path.join(src, f'rots-{n}-{p}.png')
    if not os.path.exists(pad):
        return None
    im = Image.open(pad)
    w = round(im.width * H / im.height)
    return np.asarray(im.convert('RGBA').resize((w, H), Image.LANCZOS)).astype(np.float32) / 255


def box(x, r):
    # gescheiden kaderfilter via cumulatieve som (twee keer = bijna Gauss)
    for _ in range(2):
        for ax in (0, 1):
            x = np.swapaxes(x, 0, ax)
            p = np.pad(x, [(r + 1, r)] + [(0, 0)] * (x.ndim - 1), mode='edge')
            c = np.cumsum(p, 0, dtype=np.float64)
            x = ((c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)).astype(np.float32)
            x = np.swapaxes(x, 0, ax)
    return x


def doortrekken(rgb, a):
    # premultiplied vervagen en terugdelen: kleur van de rand vloeit naar buiten
    out = rgb.copy(); acc = (a > 0.5).astype(np.float32)
    pm = rgb * a[..., None]
    for r in (2, 6, 16, 40):
        pa = box(pm, r); aa = box(a, r)
        vul = (acc < 0.5) & (aa > 1e-4)
        out[vul] = pa[vul] / aa[vul][:, None]
        acc = np.maximum(acc, (aa > 1e-4).astype(np.float32))
    return out


rijen = []
for n, H in zip(NAMEN, HS):
    b = laad(n, 'basis', H); g = laad(n, 'gloed', H); z = laad(n, 'zon', H)
    a = b[..., 3]
    rgb = doortrekken(b[..., :3], a)
    gl = g[..., :3].max(-1)           # max: gekleurd randlicht telt volledig mee
    zl = z[..., :3].max(-1) if z is not None else np.zeros_like(gl)
    rijen.append((rgb, a, gl, zl))
HT = sum(HS)
W = max(r[0].shape[1] for r in rijen)
basis = np.zeros((HT, W, 4), np.float32); gloed = np.zeros((HT, W), np.float32)
zon = np.zeros((HT, W), np.float32)
y0 = 0
uv = {}
for n, H, (rgb, a, gl, zl) in zip(NAMEN, HS, rijen):
    w = rgb.shape[1]
    basis[y0:y0 + H, :w, :3] = rgb; basis[y0:y0 + H, :w, 3] = a
    gloed[y0:y0 + H, :w] = gl
    zon[y0:y0 + H, :w] = zl
    # uv-rechthoek in de atlas (three: v = 0 onderaan, flipY standaard aan)
    uv[n] = {'u0': 0.0, 'u1': w / W, 'v0': 1 - (y0 + H) / HT, 'v1': 1 - y0 / HT,
             'breedte_m': meta[n]['breedte_m'], 'hoogte_m': meta[n]['hoogte_m'], 'voet_m': meta[n]['voet_m']}
    y0 += H
Image.fromarray((np.clip(basis, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(
    os.path.join(uit, 'veyr-aurelis-rotsen-basis.webp'), quality=88, method=6, alpha_quality=90)
for naam, kanaal in (('gloed', gloed), ('zon', zon)):
    Image.fromarray((np.clip(kanaal, 0, 1) * 255 + 0.5).astype(np.uint8), 'L').convert('RGB').save(
        os.path.join(uit, f'veyr-aurelis-rotsen-{naam}.webp'), quality=86, method=6)
json.dump(uv, open(os.path.join(uit, 'rotsen-atlas.json'), 'w'), indent=1)
print('ATLAS', W, HT, {k: os.path.getsize(os.path.join(uit, k)) for k in os.listdir(uit) if k.startswith('veyr-aurelis-rotsen')})
print(json.dumps(uv))
