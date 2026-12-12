const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const url=require('node:url').pathToFileURL(path.resolve(process.argv[2])).href;
(async()=>{const browser=await chromium.launch();
try{
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'nl-BE'});
p.setDefaultTimeout(4500);
const e=[];
p.on('pageerror',err=>e.push(err.message));
p.on('request',req=>{if(/^https?:/.test(req.url()))e.push('External request')});
p.on('console',s=>{if(s.type()==='error')console.log(s.text().slice(0,120))});
await p.goto(url);
await p.waitForSelector('.nw-mode');
await p.waitForTimeout(600);
await p.screenshot({path:path.resolve(process.argv[3],'standalone.png')});
await p.tap('#demoPill');
await p.tap('[href*=repeat]');
await p.waitForSelector('[data-act=repeat]');
await p.tap('[data-act=repeat]');
await p.tap('[data-act=repeat-add]');
assert.equal(await p.innerText('#cartBadge'),'2');
await p.tap('#demoPill');await p.tap('[href*=start]');await p.tap('[data-v=delivery]');await p.tap('[data-act=loc-address]');
await p.fill('.loc-addr [name=street]','Buiten 1');await p.tap('.loc-addr button[type=submit]');
await p.waitForTimeout(500);await p.screenshot({path:path.resolve(process.argv[3],'outside.png')});await p.tap('[data-act=instead-pickup]');await p.waitForTimeout(450);
assert.equal(await p.getAttribute('#storeStrip [data-v=pickup]','aria-pressed'),'true');
await p.tap('#storeStrip [data-v=delivery]'); await p.tap('.nw-address');await p.fill('.loc-addr [name=street]','Teststraat 1');await p.tap('.loc-addr button[type=submit]');
await p.tap('[data-act=loc-confirm]');await p.waitForTimeout(430);
assert.match(await p.innerText('.nw-address'),/wijzigen/);
for(const [mode,sel] of [['progress','.nw-next'],['closed','.nw-notice'],['stock','[data-act=fix-stock]'],['only','[data-v=delivery]:disabled']]){
 await p.tap('#demoPill');await p.tap('[href*='+mode+']');await p.waitForSelector(sel);
}
assert.deepEqual(e,[]);
console.log('PASS isolated file demo, 6 modes, add and re-order, two simulated addresses, zero HTTP requests');
}finally{await browser.close()}})().catch(e=>{console.error(e.message.slice(-650));process.exitCode=1;});
