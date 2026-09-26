# -*- coding: utf-8 -*-
"""Bouwt de nieuwe veyr-trust-strip: zeven geanimeerde iconen in de drum.

De iconen brengen hun eigen kleur, gradienten, filters en animaties mee. De oude
strip-CSS dwong 'fill:none; stroke:currentColor' af op elk pad en zou ze slopen;
die regels gaan eruit. Ids worden per render-variant uniek gemaakt, zodat twee
instanties op een pagina elkaars gradientverwijzingen niet kapen.
"""
import io, re, sys

PREVIEW = "preview.html"
SRC = "strip-orig.liquid"
OUT = "veyr-trust-strip.liquid"

# slotvolgorde in de drum -> icoon-id in de preview
SLOTS = ["v-full-voltage", "v-presence", "v-daily-rotation", "v-stainless-steel",
         "v-free-shipping", "v-returns", "v-tracked-delivery"]

h = io.open(PREVIEW, encoding="utf-8").read()
raw = re.findall(r"<svg\b.*?</svg>", h, re.S)
byid = {}
for s in raw:
    m = re.search(r'<svg[^>]*\bid="([^"]+)"', s)
    byid[m.group(1)] = s
missing = [k for k in SLOTS if k not in byid]
if missing: sys.exit("ontbrekende iconen: " + ", ".join(missing))

def uniek(svg, base):
    """Elke id krijgt het Liquid-achtervoegsel {{ icon_uid }}; alle verwijzingen mee."""
    ids = re.findall(r'id="([^"]+)"', svg)
    # langste eerst, anders vervangt 'v-returns' ook binnen 'v-returns-chrome'
    for i in sorted(set(ids), key=len, reverse=True):
        # Volgorde is bindend. De CSS-selector eerst, met een lookahead die '{' NIET
        # bevat: anders raakt hij naderhand ook 'url(#id{{ icon_uid }})' en staat het
        # achtervoegsel er twee keer, waarna geen enkele gradient meer oplost.
        svg = re.sub(r'#%s(?=[\s.,:])' % re.escape(i), '#%s{{ icon_uid }}' % i, svg)
        svg = svg.replace('id="%s"' % i, 'id="%s{{ icon_uid }}"' % i)
        svg = svg.replace('url(#%s)' % i, 'url(#%s{{ icon_uid }})' % i)
        svg = re.sub(r'aria-labelledby="([^"]*)"',
                     lambda m: 'aria-labelledby="%s"' % " ".join(
                         w + "{{ icon_uid }}" if w in ids else w for w in m.group(1).split()),
                     svg)
    # de vaste afmetingen weg: de CSS van de strip bepaalt de grootte
    svg = re.sub(r'\s(width|height)="\d+"', '', svg, count=2)
    return svg

icons = {k: uniek(byid[k], k) for k in SLOTS}
io.open("icons-transformed.json", "w", encoding="utf-8").write(
    __import__("json").dumps({k: len(v) for k, v in icons.items()}, indent=1))
print("zeven iconen getransformeerd:")
for k in SLOTS:
    n_id = len(re.findall(r'\{\{ icon_uid \}\}', icons[k]))
    print("  %-22s %5d bytes, %2d id-verwijzingen gesuffixt" % (k, len(icons[k]), n_id))

# ---- assembleren ----
shell = io.open("shell.liquid", encoding="utf-8").read()
for k in SLOTS:
    tag = "{{ICON:%s}}" % k
    if tag not in shell: sys.exit("placeholder ontbreekt: " + tag)
    shell = shell.replace(tag, icons[k])
if "{{ICON:" in shell: sys.exit("er staat nog een placeholder in")
io.open(OUT, "w", encoding="utf-8", newline="").write(shell)

import hashlib, gzip
b = io.open(OUT, "rb").read()
print("\n%s  %d bytes  md5 %s" % (OUT, len(b), hashlib.md5(b).hexdigest()))
print("gzip: %d bytes (wat de bezoeker werkelijk over de lijn krijgt)" % len(gzip.compress(b, 9)))

# ---- poorten ----
import collections, re as _re0
fouten = []
if b.count(b"<svg") != 7: fouten.append("aantal svg != 7")
# het commentaarblok BESCHRIJFT wat verwijderd is; toets de code, niet de documentatie
code = _re0.sub(r"\{%-?\s*comment\s*-?%\}.*?\{%-?\s*endcomment\s*-?%\}", "", b.decode("utf-8"), flags=_re0.S)
if "fill: none" in code or "stroke: currentColor" in code:
    fouten.append("oude stroke-override staat nog in de code")
if "veyrStripStroke" in code or "veyrStripPulse" in code:
    fouten.append("botsende strip-animatie staat nog in de code")
for need in [b"--veyr-strip-r: 300px", b"--veyr-strip-r: 190px", b"default: 16", b"default: 14",
             b"14.3%", b"85.7%", b"--veyr-strip-h: 104px", b"--veyr-strip-h: 84px"]:
    if need not in b: fouten.append("gemeten waarde kwijt: " + need.decode())
# elke id moet gesuffixt zijn
import re as _re
txt = b.decode("utf-8")
naakt = [i for i in _re.findall(r'id="([^"]+)"', txt) if "{{ icon_uid }}" not in i]
if naakt: fouten.append("ongesuffixte ids: " + ", ".join(naakt[:5]))
verw = _re.findall(r'url\(#([^)]+)\)', txt)
if "{{ icon_uid }}{{ icon_uid }}" in txt:
    fouten.append("dubbel achtervoegsel: %d keer" % txt.count("{{ icon_uid }}{{ icon_uid }}"))
naakt2 = [u for u in verw if "{{ icon_uid }}" not in u]
if naakt2: fouten.append("ongesuffixte url(#) verwijzingen: " + ", ".join(naakt2[:5]))
# elke gradient die gebruikt wordt moet bestaan
gedef = set(_re.findall(r'id="([^"]+)\{\{ icon_uid \}\}"', txt))
gebruikt = set(_re.findall(r'url\(#([^{]+)\{\{ icon_uid \}\}\)', txt))
weg = gebruikt - gedef
if weg: fouten.append("verwijzing naar niet-bestaande def: " + ", ".join(sorted(weg)[:5]))

if len(gebruikt) == 0: fouten.append("geen enkele url(#) verwijzing gevonden")
print("\nPOORTEN")
for f in fouten: print("  FOUT  " + f)
if not fouten:
    print("  alle poorten groen: 7 svg, geen stroke-override, geen botsende animatie,")
    print("  alle gemeten waarden intact, %d ids gesuffixt, %d verwijzingen opgelost" % (len(gedef), len(gebruikt)))
sys.exit(1 if fouten else 0)
