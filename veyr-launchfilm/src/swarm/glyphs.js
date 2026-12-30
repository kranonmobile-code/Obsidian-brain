// Where butterflies sit: evenly spread, progressively ordered points inside a glyph, the emblem and the URL.
// Farthest point ordering: every prefix of the list is again an even filling, so one list serves all densities.
import { rng } from '../util.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// Exact euclidean distance to the nearest zero pixel (Felzenszwalb), in pixels
function distanceField(mask, w, h) {
  const INF = 1e12, f = new Float64Array(Math.max(w, h)), d = new Float64Array(w * h);
  const v = new Int32Array(Math.max(w, h)), z = new Float64Array(Math.max(w, h) + 1);
  for (let i = 0; i < w * h; i++) d[i] = mask[i] ? INF : 0;
  const pass = (n, get, set) => {
    for (let i = 0; i < n; i++) f[i] = get(i);
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + f[v[k]]); }
  };
  for (let x = 0; x < w; x++) pass(h, (y) => d[y * w + x], (y, r) => (d[y * w + x] = r));
  for (let y = 0; y < h; y++) pass(w, (x) => d[y * w + x], (x, r) => (d[y * w + x] = r));
  for (let i = 0; i < w * h; i++) d[i] = Math.sqrt(d[i]);
  return d;
}

// Reading direction of the pen per letter, in glyph units (cap height 1, x from the left edge)
const STROKES = {
  V: [[[0.05, 1], [0.53, 0]], [[0.53, 0], [1.02, 1]]],
  E: [[[0.14, 1], [0.14, 0]], [[0.1, 0.88], [0.85, 0.88]], [[0.1, 0.5], [0.8, 0.5]], [[0.1, 0.12], [0.88, 0.12]]],
  Y: [[[0.05, 1], [0.55, 0.42]], [[1.05, 1], [0.55, 0.42]], [[0.55, 0.42], [0.55, 0]]],
  R: [[[0.14, 0], [0.14, 1]], [[0.14, 0.9], [0.6, 0.88]], [[0.6, 0.88], [0.8, 0.68]], [[0.8, 0.68], [0.5, 0.42]], [[0.45, 0.4], [0.9, 0]]],
};
function penOrder(ch, x, y) {
  const s = STROKES[ch];
  if (!s) return x;
  const len = s.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])), tot = len.reduce((a, b) => a + b, 0);
  let best = 1e9, out = 0, run = 0;
  s.forEach(([a, b], i) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k);
    if (d < best) { best = d; out = (run + k * len[i]) / tot; }
    run += len[i];
  });
  return out;
}

const cache = {};
// n points for one letter of "Archivo Black". Returns Float32Array of [x, y, size, order] in glyph units
// (cap height = 1, x = 0 at the left edge of the ink) and the ink width.
export function glyphPoints(ch, n, { grid = 170, fill = 2.15, inset = 0.36 } = {}) {
  const key = ch + n; if (cache[key]) return cache[key];
  const pad = 4, c = canvas(Math.ceil(grid * 1.5) + pad * 2, grid + pad * 2), g = c.getContext('2d', { willReadFrequently: true });
  g.font = '1000px "Archivo Black"';
  const m = g.measureText(ch), px = grid / m.actualBoundingBoxAscent, left = -m.actualBoundingBoxLeft;
  const inkW = (m.actualBoundingBoxRight - left) * px;
  g.setTransform(px, 0, 0, px, pad - left * px, pad + grid); g.fillStyle = '#fff'; g.fillText(ch, 0, 0);
  const w = c.width, h = c.height, im = g.getImageData(0, 0, w, h).data, mask = new Uint8Array(w * h);
  let area = 0;
  for (let i = 0; i < w * h; i++) { mask[i] = im[i * 4 + 3] > 127 ? 1 : 0; area += mask[i]; }
  const edge = distanceField(mask, w, h);
  const gap = Math.sqrt((area / n) * 1.1547), size = gap * fill; // wingspan in pixels
  const pts = farthest(edge, w, h, n, size * inset, ch.charCodeAt(0));
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i], e = edge[Math.round(y) * w + Math.round(x)];
    const gx = (x - pad) / grid, gy = (pad + grid - y) / grid;
    out[i * 4] = gx; out[i * 4 + 1] = gy;
    out[i * 4 + 2] = (size * Math.min(1.12, 0.8 + 0.32 * (e / size))) / grid;
    out[i * 4 + 3] = penOrder(ch, gx, gy);
  }
  return (cache[key] = { points: out, width: inkW / grid, n });
}

// Farthest point sampling on the pixels that lie at least `inset` inside the shape
function farthest(edge, w, h, n, inset, seed) {
  const r = rng(seed * 7919 + n), cand = [];
  let lim = inset;
  const max = edge.reduce((a, b) => Math.max(a, b), 0);
  lim = Math.min(lim, max * 0.8);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (edge[y * w + x] >= lim) cand.push(x, y);
  const m = cand.length / 2, d = new Float32Array(m).fill(1e9), out = [];
  let cur = Math.floor(r() * m);
  for (let k = 0; k < n; k++) {
    const cx = cand[cur * 2], cy = cand[cur * 2 + 1];
    out.push([cx + (r() - 0.5) * 0.9, cy + (r() - 0.5) * 0.9]);
    let best = -1, bi = 0;
    for (let i = 0; i < m; i++) {
      const dx = cand[i * 2] - cx, dy = cand[i * 2 + 1] - cy, q = dx * dx + dy * dy;
      if (q < d[i]) d[i] = q;
      if (d[i] > best) { best = d[i]; bi = i; }
    }
    cur = bi;
  }
  return out;
}

// n points spread evenly over a grey-scale mask (systematic sampling of the cumulative weight).
// weight(i) = 0..1 per pixel; emit(k, x, y, i) gets sub-pixel positions.
export function systematic(w, h, weight, n, seed, emit) {
  const r = rng(seed); let sum = 0;
  for (let i = 0; i < w * h; i++) sum += weight(i);
  const step = sum / n; let next = step * r(), acc = 0, k = 0;
  // serpentine rows keep neighbouring samples apart evenly
  for (let y = 0; y < h; y++) for (let c = 0; c < w; c++) {
    const x = y % 2 ? w - 1 - c : c, i = y * w + x; acc += weight(i);
    while (next < acc && k < n) { emit(k++, x + r(), y + r(), i); next += step; }
  }
  return k;
}

// The official emblem from its alpha channel. Points come back in emblem units: x -0.5..0.5 over the ink
// width, y with the same scale, plus tone (the metal's own shading) and hot = the two red marks.
export function emblemPoints(img, n) {
  const w = img.width, h = img.height, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let i = 0; i < w * h; i++) {
    a[i] = d[i * 4 + 3] / 255;
    if (a[i] > 0.5) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  const s = 1 / (x1 - x0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, out = new Float32Array(n * 4);
  // wings are wider than a pixel, so pixels at the very edge of a line count less: the line stays sharp
  systematic(w, h, (i) => (a[i] < 0.35 ? 0 : a[i] * a[i]), n, 4242, (k, x, y, i) => {
    const hot = d[i * 4] - d[i * 4 + 1] > 60 ? 1 : 0;
    out[k * 4] = (x - cx) * s; out[k * 4 + 1] = (cy - y) * s; out[k * 4 + 2] = a[i]; out[k * 4 + 3] = hot;
  });
  return { points: out, aspect: (y1 - y0) * s };
}

// "jewelry.com" exactly where the monitor draws it. layout: { font, text, skip, x, base, px } in canvas pixels,
// px = pixels per unit. Returns per letter a list of [x, y] in units, y up, relative to the text origin (x, base).
export function urlPoints({ font, text, skip, px }, perLetter) {
  const k = 2, c = canvas(2600, 480), g = c.getContext('2d', { willReadFrequently: true }), pad = 40, base = 320;
  g.font = font; const adv = [...text].map((_, i) => g.measureText(text.slice(0, i)).width).concat(g.measureText(text).width);
  const out = [];
  for (let i = skip; i < text.length; i++) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    g.setTransform(k, 0, 0, k, 0, 0); g.font = font; g.fillStyle = '#fff'; g.fillText(text[i], pad, base / k);
    const w = 460, h = c.height, d = g.getImageData(0, 0, w, h).data, pts = new Float32Array(perLetter * 2);
    systematic(w, h, (q) => (d[q * 4 + 3] > 127 ? 1 : 0), perLetter, 900 + i, (n, x, y) => { pts[n * 2] = (adv[i] + x / k - pad) / px; pts[n * 2 + 1] = (base - y) / k / px; });
    out.push({ ch: text[i], pts, x0: adv[i] / px, x1: adv[i + 1] / px });
  }
  return out;
}
