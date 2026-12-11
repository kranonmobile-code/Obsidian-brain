"""lookdev_blad.py - zet look-dev-renders (RGBA) naast elkaar op een donkere grond.

  python lookdev_blad.py <uit.jpg> <kolommen> <beeld1.png> [<beeld2.png> ...]

Elk beeld krijgt zijn bestandsnaam als onderschrift. De grond is het diepe
bordeaux-zwart van de sectie, zodat het metaal beoordeeld wordt in de kleur
waartegen het op de site staat.
"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

uit, kol, bestanden = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
beelden = [Image.open(b).convert('RGBA') for b in bestanden]
w = max(b.width for b in beelden)
h = max(b.height for b in beelden)
rij = (len(beelden) + kol - 1) // kol
LAB = 34
blad = Image.new('RGB', (kol * w, rij * (h + LAB)), (14, 8, 8))
try:
    font = ImageFont.truetype('arial.ttf', 22)
except Exception:
    font = ImageFont.load_default()
d = ImageDraw.Draw(blad)
for i, (b, naam) in enumerate(zip(beelden, bestanden)):
    x, y = (i % kol) * w, (i // kol) * (h + LAB)
    grond = Image.new('RGBA', b.size, (14, 8, 8, 255))
    grond.alpha_composite(b)
    blad.paste(grond.convert('RGB'), (x, y))
    d.text((x + 10, y + h + 5), os.path.splitext(os.path.basename(naam))[0], fill=(225, 210, 190), font=font)
blad.save(uit, quality=90)
print(uit, blad.size)
