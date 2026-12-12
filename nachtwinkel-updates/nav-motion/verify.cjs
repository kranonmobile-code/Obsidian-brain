/* DOM integration regression checks. These do not claim browser rendering or iPhone QA. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require(process.env.NW_JSDOM_PATH || 'jsdom');
const site = path.resolve(process.argv[2]);
const baseline = path.resolve(process.argv[3]);
const read = (file, root = site) => fs.readFileSync(path.join(root, file), 'utf8');
const navOnly = (html) => html.match(/<nav class="bottom-nav"[\s\S]*?<\/nav>/)[0];
const result = [];
const note = (text) => { result.push(text); console.log('PASS ' + text); };
assert.equal(navOnly(read('index.html')), navOnly(read('index.html', baseline)));
for (const file of ['css/app.css', 'config.js', 'admin.html', 'js/admin.js', 'js/api.js', 'js/api-local.js', 'js/api-supabase.js', 'js/core.js', 'js/legal.js', 'js/map.js']) {
  assert.equal(read(file), read(file, baseline), file + ' was changed');
}
note('Original five SVGs, labels, cart badge, backend config, API, core and admin are byte-identical.');
assert.match(read('sw.js'), /'css\/shop.css'/);
assert.match(read('sw.js'), /'css\/nav-motion.css', 'js\/nav-motion.js'/);
assert.notEqual(read('sw.js').match(/const VERSION = (.*);/)[1], read('sw.js', baseline).match(/const VERSION = (.*);/)[1]);
note('Service worker includes both new assets and a distinct content-based version.');
async function harness(width, hash = '', reduce = false, fullApp = false) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => { if (!/navigation|HTMLCanvasElement/.test(e.message)) errors.push(e.message); });
  const dom = new JSDOM(read('index.html'), { url: 'http://localhost:8133/' + hash, pretendToBeVisual: true, runScripts: 'outside-only', virtualConsole });
  const w = dom.window, doc = w.document, nav = doc.querySelector('.bottom-nav');
  const buttons = [...nav.querySelectorAll('.nav-item')];
  const originalIcons = buttons.map(b => b.querySelector('svg').innerHTML);
  let navWidth = width, time = 1, next = 1, queue = new Map(), resize, mediaChange;
  Object.defineProperty(nav, 'clientWidth', { get: () => navWidth });
  Object.defineProperty(nav, 'clientHeight', { get: () => 126 }); // 92 + 34 px safe-area fixture
  nav.getBoundingClientRect = () => ({ left: 0, width: navWidth, top: 718, bottom: 844, height: 126 });
  buttons.forEach((b, i) => { b.getBoundingClientRect = () => ({ left: i * navWidth / 5, width: navWidth / 5 }); });
  const media = { matches: reduce, addEventListener: (_, fn) => { mediaChange = fn; } };
  w.matchMedia = () => media;
  w.ResizeObserver = class { constructor(fn) { resize = fn; } observe() {} };
  w.requestAnimationFrame = fn => { const id = next++; queue.set(id, fn); return id; };
  w.cancelAnimationFrame = id => queue.delete(id);
  w.scrollTo = () => {};
  const flush = async () => { await Promise.resolve(); await Promise.resolve(); };
  function frames(n = 90, step = 1000 / 60) {
    for (let i = 0; i < n && queue.size; i++) { time += step; const tasks = [...queue.values()]; queue.clear(); tasks.forEach(fn => fn(time)); }
  }
  if (!fullApp) doc.getElementById('boot').remove();
  w.eval(read('js/nav-motion.js'));
  if (fullApp) {
    w.NW_CONFIG = {}; // Test only: the real site config is not evaluated or changed.
    for (const script of ['core', 'seed', 'api-local', 'api-supabase', 'api', 'map', 'legal', 'app']) w.eval(read('js/' + script + '.js'));
    await new Promise(resolve => setTimeout(resolve, 460));
  }
  await flush();
  async function select(i) {
    if (fullApp) buttons[i].click();
    else buttons.forEach((button, j) => button.classList.toggle('active', i === j));
    await flush();
  }
  function settled(i) {
    assert.equal(doc.querySelectorAll('.nav-item[aria-current="page"]').length, 1);
    assert.equal(buttons[i].getAttribute('aria-current'), 'page');
    buttons.forEach((button, j) => assert.equal(Number(button.style.getPropertyValue('--nw-lift')), i === j ? 1 : 0));
    assert.equal(queue.size, 0, 'No perpetual idle animation loop');
    assert.equal(nav.querySelectorAll('.nw-nav-surface').length, 1);
    assert.deepEqual(buttons.map(b => b.querySelector('.nw-nav-symbol').innerHTML), originalIcons);
    const edge = nav.querySelector('.nw-nav-edge').getAttribute('d');
    assert(!/NaN|undefined|Infinity/.test(edge));
    assert.equal(nav.querySelector('.nw-nav-surface').getAttribute('viewBox'), '0 0 ' + navWidth + ' 126');
  }
  return { w, dom, doc, buttons, media, errors, frames, flush, select, settled, queue,
    resize: value => { navWidth = value; resize(); },
    reduce: value => { media.matches = value; mediaChange(); } };
}
(async function () {
  for (const width of [320, 375, 390, 430, 480]) {
    const h = await harness(width);
    h.settled(0);
    for (const index of [4, 1, 3, 0, 2]) { await h.select(index); h.frames(); h.settled(index); }
    for (const index of [0, 4, 2, 3, 1, 4]) { await h.select(index); h.frames(3); }
    h.frames(140, 1000 / 30); h.settled(4);
    h.resize(480); h.settled(4);
    await h.select(0); h.frames(2); h.reduce(true); h.settled(0);
    await h.select(3); h.settled(3);
    assert.deepEqual(h.errors, []);
    h.dom.window.close();
    note(width + ' px layout fixture: all tabs, rapid interruption, 30 fps, resize, reduced-motion; spring settles.');
  }
  const h = await harness(390, '#profile', false, true);
  h.settled(4);
  assert(h.doc.getElementById('page-profile').classList.contains('active'));
  for (const index of [1, 2, 3, 0]) {
    await h.select(index); h.frames(); h.settled(index);
    assert(h.doc.getElementById('page-' + h.buttons[index].dataset.page).classList.contains('active'));
  }
  h.w.history.replaceState({}, '', '#deals');
  h.w.dispatchEvent(new h.w.PopStateEvent('popstate'));
  await h.flush(); h.frames(); h.settled(1);
  const add = h.doc.querySelector('#productGrid [data-act="add"]');
  assert(add, 'Demo catalog supplies an actual add button');
  add.click(); await h.flush();
  const mini = h.doc.getElementById('miniCart');
  assert.equal(mini.hidden, false);
  mini.click(); await h.flush(); h.frames(); h.settled(3);
  assert(Number(h.doc.getElementById('cartBadge').textContent) > 0);
  assert.deepEqual(h.errors, []);
  h.dom.window.close();
  note('Original app in local demo: #profile entry, five routes, Back event, adding product, badge and mini-cart navigation.');
  console.log(JSON.stringify({ passed: result.length, scope: 'DOM + animation-state integration; no browser paint or physical iPhone assertion' }));
})().catch(e => { console.error(e); process.exit(1); });
