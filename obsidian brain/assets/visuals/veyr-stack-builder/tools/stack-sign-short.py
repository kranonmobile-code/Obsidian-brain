"""Serhats titelbeeld zonder de regel BUILD YOUR STACK. (23-12-2026). python stack-sign-short.py <stack-sign.png> <uit.png>

Haalt alleen die letters weg en schuift de rechter vlinder 110 px omhoog, zodat het beeld onder de 1+1 kan eindigen.
Letters, cijfers en vlinders zelf blijven ongewijzigd."""
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')); h, w = a.shape[:2]
uit = np.zeros_like(a); uit[..., :3] = (96, 74, 68)
uit[:760, :1540] = a[:760, :1540]                 # woorden, cijfers, linker vlinder
uit[:h - 110, 1540:] = a[110:, 1540:]             # rechter vlinder, 110 px hoger
s = a[770:, 1540:1660].copy(); uit[770 - 110:h - 110, 1540:1660] = 0  # de laatste letter en de punt
ys, _ = np.where(uit[..., 3] >= 8); uit = uit[:ys.max() + 9]
Image.fromarray(uit).save(sys.argv[2], optimize=True); print(uit.shape[1], 'x', uit.shape[0])
