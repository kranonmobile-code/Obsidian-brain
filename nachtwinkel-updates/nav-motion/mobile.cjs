// Isolated Chromium integration tests. No production config, API, payment or map requests.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(process.argv[2]);
const dest = path.resolve(process.argv[3]);
fs.mkdirSync(dest, {recursive:true});
const errors = [];
let passed = 0;
const pass = label => {passed++; console.log('PASS', label);};
async function fixture(browser, width=390, variant='normal', video=false) {
  const size = {width, height:width===320 ? 640 : 844};
  const page = await browser.newPage({viewport:size, deviceScaleFactor:1, isMobile:true, hasTouch:true,
    serviceWorkers:'block', locale:'nl-BE', timezoneId:'Europe/Brussels', ...(video?{recordVideo:{dir:dest,size}}:{})});
  page.setDefaultTimeout(3800);
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message.slice(0,200)); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url()), file = url.pathname.slice(1) || 'index.html';
    if(url.host !== 'test.invalid') return route.abort();
    const js = body => route.fulfill({contentType:'text/javascript',body});
    if(file === 'config.js') return js('window.NW_CONFIG={};window.variant=' + JSON.stringify(variant));
    if(file === 'js/api.js') return js(fs.readFileSync(path.join(root,file),'utf8')+'\n('+harness.toString()+')();');
    return route.fulfill({path:path.join(root,file)}).catch(()=>route.abort());
  });
  await page.goto('https://test.invalid/');
  await page.locator('#boot').waitFor({state:'detached'});
  page.shot = name => page.screenshot({path:path.join(dest,name+'.png')});
  page.tab = name => page.locator('.nav-item[data-page='+name+']').tap();
  return page;
}
function harness(){
  const boot = NW.boot;
  window.calls = 0;
  NW.boot = async () => {
    const api = await boot();
    const catalog=api.getCatalog.bind(api), place=api.placeOrder.bind(api);
    api.getCatalog=async()=>{
      const c=await catalog();
      if(variant==='closed') Object.assign(c.settings,{status_mode:'closed',delivery_enabled:false,guest_checkout:false});
      if(variant==='minimum') c.settings.delivery_min_cents=5000;
      if(variant==='empty') {c.banners=[]; c.zones=[];}
      if(variant==='low') c.products[0].stock=1;
      if(variant==='gone') c.products[0].active=false;
      return c;
    };
    api.placeOrder=async order=>{window.calls++; await new Promise(r=>setTimeout(r,150)); return place(order)};
    if(variant==='return' || variant==='live'){
      await api.signInGuest({full_name:'Demo',phone:'0450000000'});
      const c=await catalog();
      api.getMyOrders=async()=>[{status:variant==='live'?'preparing':'completed',id:'example',method:'pickup',number:1101,
        created_at:new Date().toISOString(),items:[{product_id:c.products[0].id,qty:2,name:c.products[0].name},
        {product_id:999999,qty:1,name:'Oud product'}]}];
    }
    return api;
  };
  NW.pickerMap=async()=>{throw new Error('test map unavailable')};
}
async function test(browser){
  for(const width of [320,375,390,430,480]){
    const p = await fixture(browser,width);
    await p.shot('home-'+width);
    const geometry = await p.evaluate(()=>{
      const nav=document.querySelector('.bottom-nav');
      return {viewport:innerWidth, scroll:document.body.scrollWidth, width:nav.clientWidth,
        controls:[...nav.querySelectorAll('.nav-item')].map(b=>[b.clientWidth,b.clientHeight]),
        after:document.querySelector('#productGrid').getBoundingClientRect().top};
    });
    assert.equal(geometry.viewport,width);
    assert.equal(geometry.scroll,width);
    assert(geometry.controls.every(([w,h])=>w>=44 && h>=44));
    await p.tap('.nw-search');
    await p.fill('#searchInput','redbul');
    await p.waitForTimeout(500);
    assert.match(await p.locator('#searchOut').innerText(),/Red Bull/i);
    await p.shot('results-'+width);
    await p.locator('#searchOut [data-act="add"]').first().tap();
    assert.equal(await p.locator('#cartBadge').innerText(),'1');
    await p.fill('#searchInput','zzzzzxxx');
    await p.tap('[data-act="reset-search"]');
    assert(await p.locator('#searchOut .search-tags').isVisible());
    await p.tap('.search-head .sheet-close');
    await p.waitForTimeout(430);
    await p.tap('#miniCart');
    await p.waitForTimeout(560);
    await p.shot('cart-'+width);
    assert(await p.evaluate(()=>document.querySelector('#cartCta').getBoundingClientRect().bottom<=document.querySelector('.bottom-nav').getBoundingClientRect().top+.5));
    assert(await p.evaluate(()=>document.body.scrollWidth===innerWidth));
    await p.context().close();
    pass(width+' px: home, tolerant search, add, clear, mini-cart, no CTA overlap');
  }
  {
    const p=await fixture(browser,390,'normal',true);
    await p.waitForTimeout(420);
    for(const key of ['deals','categories','cart','profile','home']) {await p.tab(key); await p.waitForTimeout(720);}
    await p.tap('[data-act="how"]'); await p.waitForTimeout(500); await p.shot('onboarding');
    await p.tap('[data-act="browse"]');await p.waitForTimeout(850);
    const button=p.locator('#productGrid [data-act="add"]').first();
    await button.tap(); await p.waitForTimeout(500);
    const y=await p.evaluate(()=>scrollY);
    await p.tab('deals'); await p.waitForTimeout(530); await p.tab('home'); await p.waitForTimeout(540);
    assert(Math.abs(y-await p.evaluate(()=>scrollY))<3);
    await p.tap('#miniCart');await p.waitForTimeout(660);
    await p.context().setOffline(true); await p.waitForTimeout(120);
    assert(await p.locator('#cartCta [data-act="retry-shop"]').isVisible());
    assert.equal(await p.evaluate(()=>calls),0);
    await p.context().setOffline(false); await p.waitForTimeout(480);
    await p.tap('#cartCta [data-act="checkout"]');
    assert(await p.locator('[name=full_name]').first().evaluate(n=>n.classList.contains('invalid')));
    assert.match(await p.innerText('.nw-field-error'),/naam/);
    await p.fill('#cartContent [name=full_name]','Demo');
    await p.fill('#cartContent [name=phone]','123');
    await p.tap('#cartCta [data-act="checkout"]');
    assert.match(await p.innerText('.nw-field-error'),/gsm-nummer/);
    await p.fill('#cartContent [name=phone]','0450000000');
    await p.evaluate(()=>{const b=document.querySelector('#cartCta button'); b.click(); b.disabled=false; b.click()});
    await p.waitForTimeout(850);
    assert.equal(await p.evaluate(()=>calls),1);
    if(await p.locator('[data-act="demo-pay"][data-v=paid]').isVisible()) await p.tap('[data-act="demo-pay"][data-v=paid]');
    await p.waitForSelector('#successScreen.active');
    await p.waitForTimeout(600);
    await p.tap('[data-act="success-close"]'); await p.waitForTimeout(460);
    assert(await p.locator('#storeStrip [data-act="orders"]').isVisible());
    assert.equal(await p.evaluate(()=>scrollY),0);
    await p.shot('order-status');
    const video=p.video();
    await p.context().close();
    await video.saveAs(path.join(dest,'journey.webm'));
    pass('dismissible help, tab scroll restoration, offline, retry, guest, validation, double submit, local success and order shortcut');
  }
  {
    const p=await fixture(browser,390,'minimum');
    await p.tap('#storeStrip [data-v=delivery]');
    await p.shot('delivery');
    await p.tap('.nw-address');
    await p.waitForTimeout(480);
    assert.equal(await p.inputValue('[data-form=loc-addr] [name=postal_code]'),'2200');
    await p.fill('[data-form=loc-addr] [name=street]','Demo');
    await p.goBack(); await p.waitForTimeout(420);
    await p.tap('.nw-address'); await p.waitForTimeout(430);
    assert.equal(await p.inputValue('[data-form=loc-addr] [name=street]'),'');
    await p.goBack(); await p.waitForTimeout(420);
    await p.locator('#productGrid [data-act=add]').first().evaluate(n=>n.click());
    await p.tap('#miniCart');
    assert.match(await p.innerText('#cartCta'),/voor levering/i);
    await p.tap('#cartContent [data-v=pickup]');
    assert(await p.locator('#cartCta [data-act=checkout]').isVisible());
    await p.context().close();
    pass('address entry without GPS, cancellation restores data, minimum delivery amount, switch to pickup');
  }
  {
    const p=await fixture(browser,320,'closed');
    await p.shot('closed');
    assert(await p.locator('#storeStrip [data-v=delivery]').isDisabled());
    await p.locator('#productGrid [data-act=add]').first().evaluate(n=>n.click());
    await p.tap('#miniCart');
    assert(await p.locator('#cartCta button').isDisabled());
    await p.context().close();
    pass('closed and pickup only, no checkout even when login is required');
  }
  {
    const p=await fixture(browser,390,'return');
    await p.locator('#productGrid [data-act=add]').first().evaluate(n=>n.click());
    await p.tap('[data-act=repeat]'); await p.waitForTimeout(440);
    await p.shot('repeat');
    assert.match(await p.innerText('.nw-repeat'),/Niet beschikbaar/);
    await p.tap('[data-act=repeat-add]');
    assert.equal(await p.innerText('#cartBadge'),'2');
    assert.equal(await p.evaluate(()=>calls),0);
    await p.tab('home'); await p.tap('[data-act=repeat]');
    assert.equal(await p.locator('[data-act=repeat-add]').count(),0);
    await p.context().close();
    pass('reorder tops up, skips missing product, cannot duplicate or submit');
  }
  {
    const p=await fixture(browser,390,'empty');
    assert.equal(await p.locator('#banners .hero-banner').count(),0);
    assert(await p.locator('#storeStrip [data-v=delivery]').isDisabled());
    await p.evaluate(()=>{NW.store.set('nw_cart',{[NW.SEED.products[0].id]:3});window.variant='low';window.dispatchEvent(new Event('online'))});
    await p.reload();await p.waitForSelector('.nw-mode');
    await p.evaluate(()=>{window.variant='low';window.dispatchEvent(new Event('online'))});
    await p.tab('cart'); await p.tap('[data-act=fix-stock]');
    assert.equal(await p.innerText('#cartBadge'),'1');
    await p.evaluate(()=>{window.variant='gone';window.dispatchEvent(new Event('online'))});
    await p.waitForSelector('.nw-removed');
    assert(await p.locator('#cartBadge').isHidden());
    await p.context().close();
    pass('no banners or zones, lower stock correction, removed product warning');
  }
  assert.deepEqual(errors,[]);
  console.log(passed+' browser scenarios passed');
}
(async()=>{
  const browser=await chromium.launch();
  try {await test(browser);}
  catch(e) {
    for(const ctx of browser.contexts()) for(const p of ctx.pages()) {
      if(p.shot) await p.shot('failure').catch(()=>{});
      await ctx.close();
    }
    throw e;
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
