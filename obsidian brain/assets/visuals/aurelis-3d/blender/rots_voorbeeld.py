import sys, numpy as np
from PIL import Image
d = sys.argv[1]; tint = np.array([1.0, 0.14, 0.2])
out = []
for n in ('links', 'rechts'):
    b = np.asarray(Image.open(f'{d}/rots-{n}-basis.png').convert('RGBA')).astype(float) / 255
    g = np.asarray(Image.open(f'{d}/rots-{n}-gloed.png').convert('RGBA')).astype(float) / 255
    a = b[..., 3:4]
    lum = g[..., :3].mean(-1, keepdims=True)
    col = b[..., :3] * (0.8 + 0.6 * tint) + tint * lum * 1.6
    bg = np.zeros_like(col); bg[...] = [0.16, 0.02, 0.03]
    c = col * a + bg * (1 - a)
    out.append(np.clip(c, 0, 1))
h = max(o.shape[0] for o in out)
im = np.concatenate([np.pad(o, ((0, h - o.shape[0]), (0, 20), (0, 0))) for o in out], 1)
Image.fromarray((im * 255).astype('uint8')).save(f'{d}/voorbeeld.jpg', quality=90)
