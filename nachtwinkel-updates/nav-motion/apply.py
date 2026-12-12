"""Build the customer UI in a working copy of the verified Nachtwinkel v4 package."""
from pathlib import Path
import argparse
import hashlib
import shutil
from storefront import enhance

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('site', type=Path)
args = parser.parse_args()
site = args.site.resolve()
assets = Path(__file__).resolve().parent
html_path = site / 'index.html'
sw_path = site / 'sw.js'
html = html_path.read_text(encoding='utf-8')
sw = sw_path.read_text(encoding='utf-8')
app_path = site / 'js/app.js'
script = enhance(app_path.read_text(encoding='utf-8'))
css_hook = '<link rel="stylesheet" href="css/app.css">'
js_hook = '<script src="js/app.js"></script>'
css_tag = '<link rel="stylesheet" href="css/nav-motion.css">'
js_tag = '<script src="js/nav-motion.js"></script>'
if css_hook not in html or js_hook not in html or 'class="bottom-nav"' not in html:
    raise SystemExit('Unexpected site structure; review this package before applying.')
if "const VERSION = " not in sw or "const CORE = [" not in sw:
    raise SystemExit('Unexpected service worker; review before applying.')
if css_tag not in html:
    html = html.replace(css_hook, css_hook + '\n' + css_tag, 1)
if js_tag not in html:
    html = html.replace(js_hook, js_tag + '\n' + js_hook, 1)
if 'id="nwNetwork"' not in html:
    html = html.replace('  <main>', '  <main>\n    <div id="nwNetwork" role="status" hidden></div>')
    html = html.replace('<div class="delivery-strip" id="storeStrip"></div>', '<div id="storeStrip"></div>')
    html = html.replace('<div id="banners"></div>', '<div id="banners" role="region" aria-label="Acties"></div>\n      <div id="nwDots" hidden></div>')
    for section in ['<div class="neon-marquee" id="marquee" aria-hidden="true"></div>',
                    '<div class="trust-row" id="trustRow"></div>']:
        html = html.replace('      ' + section + '\n', '')
        html = html.replace('      <div id="dealsRowBlock">', '      ' + section + '\n      <div id="dealsRowBlock">')
    html = html.replace(css_tag, css_tag + '\n<link rel="stylesheet" href="css/shop.css">')
fingerprint = hashlib.sha256(script.encode() + html.encode() + (assets / 'shop.css').read_bytes() + (assets / 'nav-motion.css').read_bytes() + (assets / 'nav-motion.js').read_bytes()).hexdigest()[:12]
import re
sw = re.sub(r"const VERSION = '[^']+';", "const VERSION = 'nw-v4-nav-" + fingerprint + "';", sw, count=1)
if "'css/nav-motion.css'" not in sw:
    sw = sw.replace('const CORE = [', "const CORE = ['css/nav-motion.css', 'js/nav-motion.js', ", 1)
if "'css/shop.css'" not in sw:
    sw = sw.replace("const CORE = [", "const CORE = ['css/shop.css', ", 1)
for source, target in [('nav-motion.css', 'css/nav-motion.css'), ('nav-motion.js', 'js/nav-motion.js'), ('shop.css','css/shop.css')]:
    shutil.copyfile(assets / source, site / target)
html_path.write_text(html, encoding='utf-8', newline='\n')
sw_path.write_text(sw, encoding='utf-8', newline='\n')
app_path.write_text(script, encoding='utf-8', newline='\n')
print('Applied storefront and navigation. Build ' + fingerprint)
