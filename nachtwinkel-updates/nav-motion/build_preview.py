"""Build a standalone, offline navigation preview from the original app icons."""
from pathlib import Path
import argparse
import base64
import re

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('site', type=Path)
p.add_argument('output', type=Path)
a = p.parse_args()
source = Path(__file__).resolve().parent
html = (a.site / 'index.html').read_text(encoding='utf-8')
nav = re.search(r'<nav class="bottom-nav"[\s\S]*?</nav>', html).group()
css = (a.site / 'css/app.css').read_text(encoding='utf-8') + '\n' + (source / 'nav-motion.css').read_text(encoding='utf-8')
js = (source / 'nav-motion.js').read_text(encoding='utf-8')
logo = base64.b64encode((a.site / 'assets/logo.png').read_bytes()).decode()
page = '''<!doctype html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#000"><title>Nachtwinkel — navigatiepreview</title>
<style>__CSS__
body{min-height:100svh;background:#080808}.preview{width:100%;max-width:480px;margin:0 auto;min-height:100svh;padding:28px 24px 140px;background:#000}
.preview-logo{display:block;width:174px;height:auto;margin:0 auto 30px}.preview-kicker{font-size:10px;text-transform:uppercase;letter-spacing:.15em;color:#888;margin-bottom:12px}
.preview h1{font-size:30px;line-height:1.13;letter-spacing:-1px;margin-bottom:16px}.preview p{color:#999;font-size:14px;line-height:1.65}
.preview-stage{margin:26px 0 24px;border:1px solid #252525;border-radius:22px;padding:28px;background:radial-gradient(ellipse at top right,rgba(200,255,0,.08),transparent 70%),#101010}
.preview-current{color:var(--neon);font-size:26px;font-weight:750;margin-bottom:6px}.preview-desc{min-height:48px}.preview-controls{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.preview-controls button{border:1px solid #333;border-radius:12px;background:#151515;color:white;padding:13px 15px;font:600 12px inherit;cursor:pointer;min-height:44px}
.preview-controls button:first-child{background:var(--neon);border-color:var(--neon);color:#111;font-weight:750}.preview-note{font-size:11px!important;margin-top:16px}
@media(min-width:600px){.preview{border-left:1px solid #202020;border-right:1px solid #202020}}
</style></head><body><main class="preview"><img class="preview-logo" alt="Nachtwinkel Herentals" src="data:image/png;base64,__LOGO__">
<div class="preview-kicker">Navigatie · animatiepreview</div><h1>Jullie iconen.<br>Een vloeiendere beweging.</h1>
<p>Tik op de vijf tabbladen onderaan. De ronde knop komt omhoog en de inkeping beweegt mee.</p>
<div class="preview-stage"><div class="preview-current" id="current">Home</div><p class="preview-desc" id="description">Je winkel, producten en favorieten.</p></div>
<div class="preview-controls"><button type="button" id="play">Speel voorbeeld</button><button type="button" id="badge">Toon mandjebadge</button></div>
<p class="preview-note">Dit is een losse preview van de navigatie. Er worden geen bestellingen of accountgegevens geladen.</p>
</main>__NAV__<script>__JS__</script><script>
(function(){
const buttons=Array.from(document.querySelectorAll('.nav-item'));
const descriptions=['Je winkel, producten en favorieten.','De aanbiedingen van de winkel.','Snel naar jouw producten.','Je gekozen producten en bestelling.','Je account en NachtCoins.'];
let timers=[];const play=document.getElementById('play');
function stop(){timers.forEach(clearTimeout);timers=[];play.textContent='Speel voorbeeld';}
function select(i){buttons.forEach((b,j)=>b.classList.toggle('active',i===j));document.getElementById('current').textContent=buttons[i].querySelector('.nw-nav-label').textContent;document.getElementById('description').textContent=descriptions[i];}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{stop();select(i);}));
play.addEventListener('click',()=>{if(timers.length){stop();return;}play.textContent='Stop voorbeeld';[0,1,2,3,4,1,3,0].forEach((index,n)=>timers.push(setTimeout(()=>select(index),n*1100)));timers.push(setTimeout(stop,8800));});
document.getElementById('badge').addEventListener('click',function(){const badge=document.getElementById('cartBadge');const show=badge.style.display==='none';badge.style.display=show?'block':'none';badge.textContent='3';this.textContent=show?'Verberg mandjebadge':'Toon mandjebadge';});
})();</script></body></html>'''
page = page.replace('__CSS__', css).replace('__LOGO__', logo).replace('__NAV__', nav).replace('__JS__', js)
a.output.parent.mkdir(parents=True, exist_ok=True)
a.output.write_text(page, encoding='utf-8', newline='\n')
print('Standalone preview:', a.output)
