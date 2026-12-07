"""Apply the navigation enhancement to an extracted Nachtwinkel site package.

Only index.html, sw.js and the two new presentation assets are written.
No config, backend, original icon geometry, routing or customer data is changed.
"""
from pathlib import Path
import argparse
import hashlib
import shutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('site', type=Path)
args = parser.parse_args()
site = args.site.resolve()
assets = Path(__file__).resolve().parent
html_path = site / 'index.html'
sw_path = site / 'sw.js'
html = html_path.read_text(encoding='utf-8')
sw = sw_path.read_text(encoding='utf-8')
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
fingerprint = hashlib.sha256((assets / 'nav-motion.css').read_bytes() + (assets / 'nav-motion.js').read_bytes()).hexdigest()[:12]
import re
sw = re.sub(r"const VERSION = '[^']+';", "const VERSION = 'nw-v4-nav-" + fingerprint + "';", sw, count=1)
if "'css/nav-motion.css'" not in sw:
    sw = sw.replace('const CORE = [', "const CORE = ['css/nav-motion.css', 'js/nav-motion.js', ", 1)
for source, target in [('nav-motion.css', 'css/nav-motion.css'), ('nav-motion.js', 'js/nav-motion.js')]:
    shutil.copyfile(assets / source, site / target)
html_path.write_text(html, encoding='utf-8', newline='\n')
sw_path.write_text(sw, encoding='utf-8', newline='\n')
print('Applied navigation motion: original router, icons and app configuration retained.')
