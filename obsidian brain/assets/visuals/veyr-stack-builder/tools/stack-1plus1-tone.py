"""Maakt van de twee renders van stack-1plus1-scene.py de beelden neon uit en neon aan, met gloed (23-12-2026).

Gebruik:  python stack-1plus1-tone.py <uit.exr> <aan.exr> <uitvoerprefix>   (leest de .npy naast elke .exr)

Daarna voor de winkel: bijsnijden op het bord, verkleinen tot 920 x 561 en opslaan als webp met kwaliteit 70 en
alpha_quality 100. Met een lagere alpha_quality krijgt de groene gloed zichtbare ringen.
De webversies staan in ../theme/assets/. Nodig: Pillow, numpy.
"""
import sys, numpy as np
from PIL import Image
def blur(x, s):  # gaussian by FFT-free separable convolution
    r = int(s * 3) + 1; k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    p = np.pad(x, r); p = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, p); p = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 1, p); return p[r:-r, r:-r]
def lees(p):
    a = np.load(p.replace('.exr', '.npy')); return a[..., :3], np.clip(a[..., 3], 0, 1)
def toon(x):  # filmic shoulder, keeps saturation of the green
    x = np.maximum(x, 0); y = x * (1 + x / 9) / (1 + x * .62); return np.where(y <= .0031308, y * 12.92, 1.055 * np.power(np.maximum(y, 1e-6), 1 / 2.4) - .055).clip(0, 1)
off, aoff = lees(sys.argv[1]); on, aon = lees(sys.argv[2]); W = on.shape[1]
def rechte(rgb, a): return rgb / np.maximum(a, 1e-4)[..., None]
o1 = np.dstack([toon(rechte(off, aoff)), aoff])
bron = np.maximum(on[..., 1] - np.maximum(on[..., 0], on[..., 2]) * 1.0, 0); bron = np.clip(bron - .45, 0, 3) * 1.6
gl = sum(k * blur(bron, W * s) for k, s in ((.30, .006), (.42, .018), (.55, .05)))
gl = 1 - np.exp(-gl * 1.15); kleur = np.array([.10, 1.0, .40], np.float32)
yy, xx = np.mgrid[0:on.shape[0], 0:W]; rand = np.clip(np.minimum.reduce([xx, W - 1 - xx, yy, on.shape[0] - 1 - yy]) / (W * .07), 0, 1); gl = gl * rand * rand * (3 - 2 * rand)
basis, a = toon(rechte(on, aon)), aon
ag = gl * .85  # glow over the picture, as light: screen on the metal, plain colour outside it
rgbm = 1 - (1 - basis) * (1 - kleur * ag[..., None]); A = a + (1 - a) * ag
rgb = (rgbm * a[..., None] + kleur * ((1 - a) * ag)[..., None]) / np.maximum(A, 1e-4)[..., None]
o2 = np.dstack([rgb, A])
for n, o in (('uit', o1), ('aan', o2)):
    Image.fromarray((np.clip(o, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{sys.argv[3]}-{n}.png')
    bg = np.array([5, 5, 5], np.float32) / 255; c = o[..., :3] * o[..., 3:] + bg * (1 - o[..., 3:]); Image.fromarray((c.clip(0, 1) * 255).astype(np.uint8)).save(f'{sys.argv[3]}-{n}-zwart.png')
