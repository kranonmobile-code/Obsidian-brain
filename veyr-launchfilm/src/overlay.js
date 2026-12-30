// Draws one transparent overlay frame for the slots version (tools/overlay.mjs)
import black from '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2';
import semi from '@fontsource/archivo/files/archivo-latin-600-normal.woff2';
import { shotAt } from './timeline.js';
const font = async (n, s, w) => { const f = new FontFace(n, `url(${s})`, { weight: w }); await f.load(); document.fonts.add(f); };
window.__ready = Promise.all([font('Archivo Black', black, '400'), font('Archivo', semi, '600')]).then(() => true);
const c = document.querySelector('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d'); let D;
window.__init = (d) => { D = d; };
const boxAt = (s, f) => { // interpolate between measured frames
  const a = f - (f % D.step), b = a + D.step, A = s.boxes[a], B = s.boxes[b], k = (f - a) / D.step;
  if (A && B) return A.slice(0, 4).map((v, i) => v + (B[i] - v) * k); return A && k < 0.67 ? A.slice(0, 4) : null;
};
const chip = (text, x, y, size = 30, fill = 'rgba(10,10,11,.78)', ink = '#F1EDE4') => { g.font = `600 ${size}px Archivo`; const w = g.measureText(text).width + size; g.fillStyle = fill; g.fillRect(x, y, w, size * 1.6); g.fillStyle = ink; g.textBaseline = 'middle'; g.fillText(text, x + size / 2, y + size * 0.84); return w; };
const NAME = { A: 'CUFF', B: 'KETTING', C: 'RING' };
window.__draw = (f) => {
  g.clearRect(0, 0, 1080, 1920); const t = f / 30, s = shotAt(t);
  const w = chip(`00:${String(Math.floor(t)).padStart(2, '0')}:${String(f % 30).padStart(2, '0')}`, 40, 1810, 34); chip(`${s.id}  ${s.name}`, 48 + w, 1810, 34);
  let row = 0;
  for (const q of D.slots) {
    const b = boxAt(q, f); if (!b) continue; const [x, y, bw, bh] = b.map((v) => v * 1080), p = 10, x0 = Math.max(6, x - p), y0 = Math.max(6, y - p), x1 = Math.min(1074, x + bw + p), y1 = Math.min(1914, y + bh + p), k = Math.min(46, (x1 - x0) / 3, (y1 - y0) / 3);
    for (const [col, lw] of [['rgba(10,10,11,.65)', 9], ['#F4F6F7', 4]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (const [cx, cy, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.moveTo(cx + dx * k, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * k); } g.stroke(); }
    const label = `SLOT ${q.id}  ${NAME[q.id]}`, ly = y0 > 270 ? y0 - 58 : Math.min(1850, y1 + 12); g.font = '600 28px Archivo'; chip(label, Math.min(Math.max(6, x0), 1066 - g.measureText(label).width - 28), ly, 28, '#F4F6F7', '#0A0A0B');
    const [a, e] = q.spans.find(([a, e]) => t >= a - 0.1 && t <= e + 0.1) || []; if (a !== undefined) chip(`${q.id}  ${a.toFixed(1).replace('.', ',')} tot ${e.toFixed(1).replace('.', ',')} s`, 40, 1756 - 50 * row++, 26);
  }
  return c.toDataURL('image/png');
};
