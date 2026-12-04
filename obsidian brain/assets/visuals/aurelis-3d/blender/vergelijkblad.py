"""Zet elke Cycles-render naast de productreferentie van dezelfde colorway.

Per kleur een los bestand (voor de reviewers, op volle resolutie) en één blad met
alle zeven rijen (voor Serhat). De render wordt op #EBE7E4 gelegd, de kleur van
de referentieachtergrond, en op dezelfde maat gebracht.
"""
import os, sys
from PIL import Image, ImageDraw

HIER = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HIER, '..', '..', 'aurelis-carousel', 'references')
PAREN = [
    (1, 'goud-helder',          'reference-08-gold-clear-bracelet.jpg',   'Gold-tone / Clear'),
    (2, 'zilver-zwart',         'reference-06-black-bracelet.jpg',        'Silver-tone / Black'),
    (3, 'zilver-rood',          'reference-05-ruby-bracelet.jpg',         'Silver-tone / Red'),
    (4, 'zilver-ijsblauw',      'reference-04-cyan-bracelet.jpg',         'Silver-tone / Ice Blue'),
    (5, 'zilver-groen',         'reference-03-emerald-bracelet.jpg',      'Silver-tone / Green'),
    (6, 'zilver-helder',        'reference-02-white-silver-bracelet.jpg', 'Silver-tone / Clear'),
    (7, 'zilver-koningsblauw',  'reference-07-royal-blue-bracelet.jpg',   'Silver-tone / Royal Blue'),
]
BG = (0xEB, 0xE7, 0xE4)


def band(im):
    """Bounding box van het juweel op een lichte achtergrond."""
    g = im.convert('L').point(lambda v: 255 if v < 205 else 0)
    bb = g.getbbox()
    return bb


uit = os.path.join(HIER, 'vergelijk')
os.makedirs(uit, exist_ok=True)
rijen = []
for pos, naam, reffile, label in PAREN:
    ref = Image.open(os.path.join(REF, reffile)).convert('RGB')
    rp = os.path.join(HIER, 'renders', f'cycles-{pos}-{naam}.png')
    if not os.path.exists(rp):
        print('ontbreekt', rp); continue
    r = Image.open(rp).convert('RGBA')
    bg = Image.new('RGBA', r.size, BG + (255,)); bg.alpha_composite(r)
    ren = bg.convert('RGB').resize(ref.size, Image.LANCZOS)
    W, H = ref.size
    # snijd beide op de band van de referentie, met marge
    bb = band(ref)
    y0, y1 = max(bb[1] - 40, 0), min(bb[3] + 40, H)
    a, b = ref.crop((0, y0, W, y1)), ren.crop((0, y0, W, y1))
    paar = Image.new('RGB', (W * 2 + 12, a.height + 28), (18, 18, 18))
    paar.paste(a, (0, 28)); paar.paste(b, (W + 12, 28))
    d = ImageDraw.Draw(paar)
    d.text((8, 7), f'{pos}  {label}  -  PRODUCTFOTO', fill=(230, 230, 230))
    d.text((W + 20, 7), 'CYCLES-RENDER VAN HET MODEL (N = 41, fotopose)', fill=(230, 230, 230))
    paar.save(os.path.join(uit, f'paar-{pos}-{naam}.png'))
    rijen.append(paar)
    print('paar', pos, naam, a.size)

if rijen:
    breed = max(r.width for r in rijen)
    blad = Image.new('RGB', (breed, sum(r.height for r in rijen) + 8 * len(rijen)), (18, 18, 18))
    y = 0
    for r in rijen:
        blad.paste(r, (0, y)); y += r.height + 8
    blad.save(os.path.join(uit, 'blad-alle-kleuren.png'))
    # een lichtere versie voor snelle weergave
    blad.resize((breed // 2, blad.height // 2), Image.LANCZOS).save(os.path.join(uit, 'blad-alle-kleuren-klein.png'))
    print('blad', blad.size)
