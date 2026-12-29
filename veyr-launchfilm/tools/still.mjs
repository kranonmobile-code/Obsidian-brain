// Renders stills and a contact sheet.
// node tools/still.mjs --t 0,0.5,1.2 [--w 270 --h 480] [--sub 1] [--entry src/main.js] [--out out/stills] [--cols 6] [--eval "js using film"]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { bundle } from './build.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const a = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((s) => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ') || true]; }));
let ts = String(a.t ?? '0,1,2,3').split(',').map(Number);
if (a.range) { const [x, y, d] = a.range.split(',').map(Number); ts = []; for (let t = x; t < y - 1e-6; t += d) ts.push(+t.toFixed(4)); }
const w = +(a.w || 270), h = +(a.h || 480), out = resolve(ROOT, a.out || 'out/stills');
mkdirSync(out, { recursive: true });
const file = await bundle(a.entry || 'src/main.js', `${a.out || 'out/stills'}/page.html`);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) console.log('[page]', m.type(), m.text().slice(0, 1500)); });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.goto('file://' + file);
await p.evaluate(() => window.__ready);
await p.evaluate(([w, h]) => window.__film.resize(w, h), [w, h]);
if (a.eval) await p.evaluate((s) => new Function('film', s)(window.__film), a.eval);
const files = [];
for (const t of ts) {
  const t0 = Date.now();
  const data = await p.evaluate(([t, sub]) => { window.__film.renderTime(t, { sub }); return document.querySelector('canvas').toDataURL('image/png'); }, [t, +(a.sub || 1)]);
  const f = `${out}/${(a.name || 't')}${t.toFixed(3).padStart(7, '0')}.png`;
  writeFileSync(f, Buffer.from(data.split(',')[1], 'base64'));
  files.push(f);
  if (a.time) console.log(t, Date.now() - t0, 'ms');
}
await b.close();
if (!a.nosheet) {
  const cols = +(a.cols || Math.min(6, files.length));
  execFileSync('montage', [...files.flatMap((f, i) => ['-label', String(ts[i]), f]), '-tile', `${cols}x`, '-geometry', '+4+4', '-background', '#111', '-fill', '#ddd', '-pointsize', '14', `${out}/sheet.png`]);
  console.log(`${out}/sheet.png`);
}
