"""Pakt de Cycles-rotspassen in twee web-atlassen (links boven, rechts onder).
basis: RGBA (kleur met zonlicht, alfa); gloed: grijs (randlicht + aders).
Randkleur wordt in het transparante gebied doorgetrokken (geen donkere zoom bij filteren).
gebruik: python rotsen_pak.py <rotsenmap> <uitmap> [hoogte=640]"""
import sys, json, os, numpy as np
from PIL import Image, ImageFilter
src, uit = sys.argv[1], sys.argv[2]
H = int(sys.argv[3]) if len(sys.argv) > 3 else 640
meta = json.load(open(os.path.join(src, 'rotsen.json')))
os.makedirs(uit, exist_ok=True)

def laad(n, p):
    im = Image.open(os.path.join(src, f'rots-{n}-{p}.png'))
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
for n in ('links', 'rechts'):
    b = laad(n, 'basis'); g = laad(n, 'gloed')
    a = b[..., 3]
    rgb = doortrekken(b[..., :3], a)
    gl = g[..., :3].max(-1)           # max: gekleurd randlicht telt volledig mee
    rijen.append((rgb, a, gl))
W = max(r[0].shape[1] for r in rijen)
basis = np.zeros((2 * H, W, 4), np.float32); gloed = np.zeros((2 * H, W), np.float32)
uv = {}
for i, (n, (rgb, a, gl)) in enumerate(zip(('links', 'rechts'), rijen)):
    w = rgb.shape[1]; y0 = i * H
    basis[y0:y0 + H, :w, :3] = rgb; basis[y0:y0 + H, :w, 3] = a
    gloed[y0:y0 + H, :w] = gl
    # uv-rechthoek in de atlas (three: v = 0 onderaan, flipY standaard aan)
    uv[n] = {'u0': 0.0, 'u1': w / W, 'v0': 1 - (y0 + H) / (2 * H), 'v1': 1 - y0 / (2 * H),
             'breedte_m': meta[n]['breedte_m'], 'hoogte_m': meta[n]['hoogte_m'], 'voet_m': meta[n]['voet_m']}
Image.fromarray((np.clip(basis, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(
    os.path.join(uit, 'veyr-aurelis-rotsen-basis.webp'), quality=88, method=6, alpha_quality=90)
Image.fromarray((np.clip(gloed, 0, 1) * 255 + 0.5).astype(np.uint8), 'L').convert('RGB').save(
    os.path.join(uit, 'veyr-aurelis-rotsen-gloed.webp'), quality=86, method=6)
json.dump(uv, open(os.path.join(uit, 'rotsen-atlas.json'), 'w'), indent=1)
print('ATLAS', W, 2 * H, {k: os.path.getsize(os.path.join(uit, k)) for k in os.listdir(uit) if k.startswith('veyr-aurelis-rotsen')})
print(json.dumps(uv))
