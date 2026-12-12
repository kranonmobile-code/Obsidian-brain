"""Bundle a single-file, in-memory demo. Never load the production configuration."""
import argparse
import base64
import re
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('site', type=Path)
p.add_argument('output', type=Path)
args = p.parse_args()
root = args.site
read = lambda file: (root / file).read_text(encoding='utf-8')
html = read('index.html')
html = re.sub(r'<link [^>]+>', '', html)
html = re.sub(r'<script src="[^"]+"></script>', '', html)
html = html.replace('<head>', '''<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">''')
html = html.replace('<title>', '<title>Demo · ')
css = '\n'.join(read('css/' + n + '.css') for n in ('app','nav-motion','shop'))
html = html.replace('</head>', '<style>' + css + '''
.header .demo-pill {color:var(--neon); border-color:var(--border-2); background:var(--bg-card); border-radius:9px; top:0; left:auto; right:16px; height:24px; padding:0 10px; font-size:10px}
.header:has(.demo-pill:not([hidden])) {padding-top:calc(26px + var(--safe-t))}
#demoChoices {max-width:min(360px,92vw); margin:auto; padding:24px 18px; border:1px solid var(--border-2); color:white; background:#101010; border-radius:20px}
#demoChoices::backdrop {background:#000c}
#demoChoices button, #demoChoices a {display:block; text-decoration:none; text-align:center; font-weight:700; color:#fff; font-size:14px; background:#222; border-radius:12px; border:0; width:100%; padding:14px; margin-top:8px; cursor:pointer}
#demoChoices p {font-size:14px; line-height:1.55; color:#bbb; margin:12px 0 20px}
#demoChoices button {background:var(--neon);color:black}
.loc-sheet .loc-map {height:112px;min-height:112px}
.loc-sheet .sheet-body > .form-note {display:none}
</style></head>''')
html = html.replace('data-act="demo-info" hidden>Demo-modus', 'onclick="document.getElementById(&quot;demoChoices&quot;).showModal()" hidden>Demo · kies situatie ↓')
html = html.replace('</body>', '''<dialog id="demoChoices">
<h2>Test de bestelapp</h2>
<p>Alleen testgegevens. Een andere situatie kiezen begint opnieuw. Er gaat niets naar de winkel. Gebruik fictieve gegevens. De kaart, locatie en betalingen zijn gesimuleerd.</p>
<a href="?demo=start#home">Nieuwe klant</a>
<a href="?demo=repeat#home">Vaste klant</a>
<a href="?demo=progress#home">Bestelling in voorbereiding</a>
<a href="?demo=closed#home">Winkel gesloten</a>
<a href="?demo=stock#cart">Voorraad gewijzigd</a>
<a href="?demo=only#home">Enkel afhalen</a>
<button onclick="this.parentNode.close()">Verder testen</button>
</dialog></body>''')
scripts = [read('js/'+name+'.js') for name in ('core','seed','api-local','api','map','legal','nav-motion')]
scripts.append(r"""
(function(){
  const data = Object.create(null);
  NW.store = { get:(k,f) => k in data ? JSON.parse(data[k]) : f, set:(k,v) => {data[k]=JSON.stringify(v); return true;}, remove:k=>delete data[k] };
  const mode = new URLSearchParams(location.search).get('demo');
  for (const product of NW.SEED.products) {
    if (/^https?:/i.test(product.image_url)) product.image_url = null;
  }
  const first=NW.SEED.products[0], second=NW.SEED.products[1];
  if(mode==='stock'){first.stock=1;NW.store.set('nw_cart',{[first.id]:3});}
  if(mode==='closed') NW.SEED.settings.status_mode='closed';
  if(mode==='only') NW.SEED.settings.delivery_enabled=false;
  NW.store.set('nw_checkout',{full_name:'Demo',phone:'0450000000'});
  const boot = NW.boot;
  NW.boot = async () => {
    const api=await boot();
    if(mode==='repeat' || mode==='progress'){
      await api.signInGuest({full_name:'Demo', phone:'0450000000'});
      const get=api.getMyOrders.bind(api);
      const fixture={id:'demo',number:1000,created_at:new Date().toISOString(),method:'pickup',
        status:mode==='repeat'?'completed':'preparing',total_cents:first.price_cents+second.price_cents,
        items:[{product_id:first.id,name:first.name,qty:1},{product_id:second.id,name:second.name,qty:1}]};
      api.getMyOrders=async()=>[...await get(),fixture];
    }
    return api;
  };
  const center=()=>({lat:Number(NW.SEED.settings.store_lat)||51.1802599,lng:Number(NW.SEED.settings.store_lng)||4.8350929});
  NW.pickerMap=async(el,opts)=>{
    el.innerHTML='<div class="loc-map-msg">Testkaart · vul Teststraat 1 in voor levering of Buiten 1 voor buiten de zone.</div>';
    return {remove(){}, place(lat,lng){opts.onMove(lat,lng,false);}};
  };
  NW.geocode=async o=>({...center(),...(/buiten/i.test(o.street)?{lat:50}:{}),exact:true});
  NW.locate=async()=>({...center(),acc:5});
  NW.reverseGeocode=async()=>({label:'Teststraat 1'});
  window.open=()=>null;
  document.addEventListener('click',e=>{
    if(e.target.closest('a:not(#demoChoices a):not([data-act]), [data-act="admin"]')) e.preventDefault();
    if(e.target.closest('[data-act="admin"]')) e.stopImmediatePropagation();
  },true);
})();
""")
app = read('js/app.js')
assert app.startswith('// nw-store-')
app = re.sub(r".*navigator\.serviceWorker\.register\(.*", '', app)
app = app.replace('navigator.onLine === false', 'false').replace('navigator.onLine !== false', 'true')
app = app.replace("window.addEventListener('offline'", "window.addEventListener('demo-offline'")
scripts.append(app)
html = html.replace('</body>', '\n'.join('<script>\n'+s.replace('</script',r'<\/script')+'\n</script>' for s in scripts)+'\n</body>')
for source in (root/'assets').rglob('*'):
    if source.is_file() and source.suffix in ('.png','.jpg'):
        rel = source.relative_to(root).as_posix()
        if rel in html:
            mime = 'png' if source.suffix == '.png' else 'jpeg'
            uri = 'data:image/' + mime + ';base64,' + base64.b64encode(source.read_bytes()).decode()
            html = html.replace(rel,uri)
assert 'src="config.js"' not in html and 'createSupabaseApi = ' not in html
args.output.write_text(html,encoding='utf-8',newline='\n')
