// Compare identical scripted basket changes, then check WebKit tab navigation and safe areas.
const {chromium,webkit} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const dir = path.resolve(process.argv[4]);
async function fixture(browser,folder){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(7500);
  await page.route('**/*',route=>{
    const url=new URL(route.request().url()), name=url.pathname.slice(1)||'index.html';
    if(url.host!=='test.invalid')return route.abort();
    if(name==='config.js')return route.fulfill({contentType:'text/javascript',body:'window.NW_CONFIG={}'});
    return route.fulfill({path:path.resolve(folder,name)}).catch(()=>route.abort());
  });
  await page.goto('https://test.invalid/');
  await page.locator('#boot').waitFor({state:'detached'});
  return page;
}
async function bench(browser,folder){
  const page=await fixture(browser,folder);
  const measure=await page.evaluate(()=>{
    const grid=document.querySelector('#productGrid');
    const card=grid.querySelector('.product-card');
    const times=[];
    const one=()=>{const t=performance.now();
      grid.querySelector('[data-act=add],[data-act=inc]').click();
      void grid.offsetHeight;
      times.push(performance.now()-t);
      grid.querySelector('[data-act=dec]').click();
      void grid.offsetHeight;
    };
    for(let i=0;i<14;i++)one();
    return {products:grid.childElementCount,reused:grid.contains(card),medianMs:times.slice(3).sort((a,b)=>a-b)[5]};
  });
  await page.close();
  return measure;
}
(async()=>{
  const browser=await chromium.launch();
  try{
    const before=await bench(browser,process.argv[2]);
    const after=await bench(browser,process.argv[3]);
    assert(after.reused);
    console.log(JSON.stringify({before,after}));
  } finally {await browser.close();}
  const safari=await webkit.launch();
  try{
    const p=await fixture(safari,process.argv[3]);
    await p.addStyleTag({content:':root {--safe-b:34px!important;--safe-t:47px!important}'});
    const tap=target=>p.locator('.nav-item[data-page='+target+']').tap();
    await p.waitForTimeout(500);
    await p.screenshot({path:path.join(dir,'webkit.png')});
    for(const key of ['profile','deals','categories','cart','home'])await tap(key);
    await p.waitForTimeout(850);
    assert.equal(await p.locator('[aria-current=page]').getAttribute('data-page'),'home');
    const h=await p.locator('.bottom-nav').evaluate(n=>n.getBoundingClientRect().height);
    assert.equal(h,126);
    await p.tap('.nw-search');await p.fill('#searchInput','redbuul');
    await p.waitForTimeout(450);
    assert.match(await p.innerText('#searchOut'),/Red Bull/i);
    await p.locator('#searchOut [data-act=add]').first().tap();
    await p.goBack();await p.waitForTimeout(500);
    await p.tap('#miniCart');await p.waitForTimeout(600);
    await p.screenshot({path:path.join(dir,'webkit-cart.png')});
    assert.equal(await p.innerText('#cartBadge'),'1');
    assert(await p.evaluate(()=>document.querySelector('#cartCta').getBoundingClientRect().bottom<=document.querySelector('.bottom-nav').getBoundingClientRect().top+.5));
    await p.emulateMedia({reducedMotion:'reduce'});
    await tap('categories');
    assert.equal(await p.locator('.nav-item.active').evaluate(b=>b.style.getPropertyValue('--nw-lift')),'1.0000');
    console.log('PASS WebKit: 390px, safe areas 47/34, rapid switches, typo, back, cart, reduced motion');
  }finally{await safari.close();}
})().catch(e=>{console.error(e.message.slice(-600));process.exitCode=1;});
