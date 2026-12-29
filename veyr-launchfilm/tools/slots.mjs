// Measures where and when each jewel placeholder is really visible: renders every step with and without
// a glowing jewel and compares the pixels, so occlusion and haze are included. Writes out/slots.json.
// node tools/slots.mjs [--step 3]
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from './build.mjs';
import { open } from './browser.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const step = +(process.argv[process.argv.indexOf('--step') + 1] || 3) || 3, W = 216, H = 384, FRAMES = 900, FPS = 30;
const { browser, page } = await open(await bundle('src/main.js', 'out/slots/page.html'));
await page.evaluate(([w, h]) => {
  const f = window.__film; f.resize(w, h);
  Object.assign(f.look.settings || {}, { bloom: false, grain: false, reflections: false });
  const M = f.parts.desk.M, mats = { A: [M.slotA], B: [M.slotB], C: [M.slotC] };
  f.parts.panther.group.traverse((o) => { if (o.isMesh && /collar|ring/i.test(o.name)) mats.C.push(o.material); });
  const gl = document.querySelector('canvas'), c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
  const shot = (t) => { f.renderTime(t, { sub: 1, shutter: 0 }); g.drawImage(gl, 0, 0); return g.getImageData(0, 0, w, h).data; };
  window.__measure = (t) => {
    const base = shot(t), out = {};
    for (const k of Object.keys(mats)) {
      const old = mats[k].map((m) => [m.emissive.clone(), m.emissiveIntensity]); mats[k].forEach((m) => { m.emissive.set('#00ff00'); m.emissiveIntensity = 30; });
      const lit = shot(t); mats[k].forEach((m, i) => { m.emissive.copy(old[i][0]); m.emissiveIntensity = old[i][1]; });
      let n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let i = 0, p = 0; i < base.length; i += 4, p++) if (Math.abs(lit[i + 1] - base[i + 1]) + Math.abs(lit[i] - base[i]) + Math.abs(lit[i + 2] - base[i + 2]) > 60) { const x = p % w, y = (p / w) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      out[k] = n >= 14 ? [x0 / w, y0 / w, (x1 - x0 + 1) / w, (y1 - y0 + 1) / w, n] : null;
    }
    return out;
  };
}, [W, H]);
const res = { A: {}, B: {}, C: {} }, t0 = Date.now();
for (let f = 0; f < FRAMES; f += step) {
  const m = await page.evaluate((t) => window.__measure(t), f / FPS);
  for (const k in m) if (m[k]) res[k][f] = m[k].map((v) => +v.toFixed(4));
  if (f % 90 === 0) console.log(`${f}/${FRAMES}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
await browser.close();
const LABEL = { A: 'cuff', B: 'ketting', C: 'ring' };
const slots = Object.entries(res).map(([id, boxes]) => {
  const spans = [];
  for (const f of Object.keys(boxes).map(Number)) { const l = spans.at(-1); if (l && f - l[1] <= step * 2) l[1] = f; else spans.push([f, f]); }
  return { id, label: LABEL[id], spans: spans.filter(([a, b]) => b - a >= 6).map(([a, b]) => [+(a / FPS).toFixed(2), +((b + step) / FPS).toFixed(2)]), boxes };
});
writeFileSync(resolve(ROOT, 'out/slots.json'), JSON.stringify({ step, slots }));
for (const s of slots) console.log(s.id, s.label, s.spans.map(([a, b]) => `${a}-${b}`).join('  '));
