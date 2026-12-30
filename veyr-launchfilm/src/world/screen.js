// The monitor picture: plaster wall, Serhat's graffiti (original pixels), panther-shaped hole, search field.
import * as THREE from 'three';
import { SCREEN, GRAFFITI, SEARCH, PAL } from '../config.js';
import { rng, noise1, lerp } from '../util.js';

const PX = 10; // canvas pixels per unit
const CW = SCREEN.w * PX, CH = SCREEN.h * PX;
const toX = (u) => (u + SCREEN.w / 2) * PX, toY = (v) => (SCREEN.h / 2 - v) * PX;
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// art pixel (1280x640) -> panel units
export const artToPanel = (x, y) => [GRAFFITI.cx + (x / 1280 - 0.5) * GRAFFITI.w, GRAFFITI.cy + (0.5 - y / 640) * GRAFFITI.h];

// Split the original artwork into: letters + script, panther, and the filled silhouette of the panther.
// Nothing is redrawn; white paper becomes transparent, the panther is cut above the letters' outline.
const FEET = [[0, 219], [107, 217], [157, 214], [178, 211], [217, 207], [315, 207], [333, 212], [370, 214], [384, 208], [431, 203], [446, 199], [470, 192], [1280, 192]];
const footLine = (x) => { for (let i = 1; i < FEET.length; i++) if (x <= FEET[i][0]) { const [x0, y0] = FEET[i - 1], [x1, y1] = FEET[i]; return lerp(y0, y1, (x - x0) / (x1 - x0)); } return 192; };
export function splitGraffiti(img) {
  const w = img.width, h = img.height, src = cvs(w, h), g = src.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h), rest = g.createImageData(w, h), cat = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, r = d.data[i], gg = d.data[i + 1], b = d.data[i + 2];
    const lum = (r * 0.3 + gg * 0.59 + b * 0.11) / 255;
    const cream = Math.min(1, Math.max(0, (Math.min(r, gg) - b) / Math.max(40, lum * 255) * 255 - 7) / 7);
    const paper = lum * (1 - cream);
    const alpha = Math.min(1, Math.max(0, (0.93 - paper) / 0.8));
    const isCat = x > 60 && x < 462 && y > 66 && y < footLine(x);
    const out = isCat ? cat : rest, k = isCat ? 0 : cream * lum;
    out.data[i] = lerp(10, 255, k); out.data[i + 1] = lerp(10, 250, k); out.data[i + 2] = lerp(11, 233, k);
    out.data[i + 3] = alpha * 255;
  }
  const letters = cvs(w, h), panther = cvs(w, h), hole = cvs(w, h);
  letters.getContext('2d').putImageData(rest, 0, 0);
  panther.getContext('2d').putImageData(cat, 0, 0);
  // silhouette without the inner line work: blur + threshold
  const hg = hole.getContext('2d', { willReadFrequently: true });
  hg.filter = 'blur(5px)'; hg.drawImage(panther, 0, 0); hg.drawImage(panther, 0, 0); hg.filter = 'none';
  const hd = hg.getImageData(0, 0, w, h);
  // specks of wall enclosed by the silhouette belong to the hole: flood the outside, keep the rest
  const seen = new Uint8Array(w * h), stack = [0]; seen[0] = 1;
  while (stack.length) {
    const i = stack.pop(), x = i % w, y = (i / w) | 0;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx; if (!seen[j] && hd.data[j * 4 + 3] < 0.6 * 255) { seen[j] = 1; stack.push(j); }
    }
  }
  for (let j = 0; j < w * h; j++) hd.data[j * 4 + 3] = seen[j] ? 0 : 255;
  hg.putImageData(hd, 0, 0);
  const soft = cvs(w, h), sg = soft.getContext('2d', { willReadFrequently: true });
  sg.filter = 'blur(2.5px)'; sg.drawImage(hole, 0, 0); hd.data.set(sg.getImageData(0, 0, w, h).data);
  const cut = cvs(w, h), cd = g.createImageData(w, h);
  for (let i = 0; i < hd.data.length; i += 4) {
    const a = hd.data[i + 3] / 255, x = (i / 4) % w, y = Math.floor(i / 4 / w);
    const rough = noise1(x * 0.21 + y * 0.13, 5) * 0.09 + noise1(y * 0.27 - x * 0.08, 6) * 0.09; // broken edge
    hd.data[i] = 104; hd.data[i + 1] = 66; hd.data[i + 2] = 46; // bare brick in the broken edge
    hd.data[i + 3] = Math.min(1, Math.max(0, (a - 0.36 + rough) / 0.1)) * 255;
    cd.data[i + 3] = Math.min(1, Math.max(0, (a - 0.62 + rough * 0.6) / 0.08)) * 255;
  }
  hg.putImageData(hd, 0, 0); cut.getContext('2d').putImageData(cd, 0, 0);
  return { letters, panther, hole, cut };
}

function plaster() {
  const c = cvs(CW, CH), g = c.getContext('2d'), r = rng(11);
  g.fillStyle = '#CDC1AF'; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 260; i++) { // broad trowel fields
    const x = r() * CW, y = r() * CH, w = 120 + r() * 420, h = 40 + r() * 190, v = r();
    g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.8);
    g.fillStyle = v > 0.5 ? `rgba(244,236,222,${0.03 + r() * 0.05})` : `rgba(108,92,76,${0.02 + r() * 0.04})`;
    g.beginPath(); g.moveTo(-w / 2, -h / 2 + r() * 20); g.lineTo(w / 2, -h / 2 - r() * 20); g.lineTo(w / 2 - r() * 40, h / 2); g.lineTo(-w / 2 + r() * 40, h / 2); g.fill(); g.restore();
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(80,66,54,.16)' : 'rgba(255,250,240,.2)'; const s = 1 + r() * 3.4; g.fillRect(r() * CW, r() * CH, s, s); }
  g.lineCap = 'round'; // hairline cracks
  for (let k = 0; k < 7; k++) {
    let x = r() * CW, y = r() * CH, a = r() * 6.28; g.strokeStyle = 'rgba(70,56,46,.42)'; g.lineWidth = 1.4 + r() * 1.6; g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < 26; i++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke();
  }
  const v = g.createRadialGradient(CW / 2, CH * 0.45, CH * 0.35, CW / 2, CH * 0.5, CW * 0.72);
  v.addColorStop(0, 'rgba(60,40,30,0)'); v.addColorStop(1, 'rgba(60,40,30,.24)'); g.fillStyle = v; g.fillRect(0, 0, CW, CH);
  return c;
}

export const HOLE_PATCH = { u0: 40, u1: 480, v0: 52, v1: 232 }; // art pixels covered by the relief patch
export const CAT_PATCH = { u0: 60, u1: 462, v0: 66, v1: 222 }; // art pixels of the painted panther itself
export const TEXT = { size: 176, x: 232, base: 172 }; // lettering in the search field, canvas pixels

export function createScreen(ctx) {
  const { letters, panther, hole, cut } = splitGraffiti(ctx.assets.graffiti);
  const wall = plaster(), main = cvs(CW, CH), g = main.getContext('2d');
  const tex = new THREE.CanvasTexture(main); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const ax = toX(GRAFFITI.cx - GRAFFITI.w / 2), ay = toY(GRAFFITI.cy + GRAFFITI.h / 2), aw = GRAFFITI.w * PX, ah = GRAFFITI.h * PX;
  const r = rng(5), drips = [112, 126, 141, 232, 246, 292, 303, 398, 414].map((x) => ({ x, len: 14 + r() * 46, w: 2.6 + r() * 3 }));
  let key = '';
  // missing = panther-shaped hole, field = opacity of the search field, splash 1..0 = wet paint thrown out, dark = page still loading
  const draw = ({ missing, field, text, splash = 0, dark = 0 }) => {
    const k = [missing, field.toFixed(2), text, splash.toFixed(2), dark.toFixed(2)].join('|');
    if (k === key) return; key = k;
    const s = aw / 1280;
    g.globalAlpha = 1; g.clearRect(0, 0, CW, CH); g.drawImage(wall, 0, 0);
    if (missing) {
      g.save(); g.globalAlpha = 0.5; g.filter = 'blur(8px) brightness(0.3)'; g.drawImage(hole, ax, ay + 4, aw, ah); g.restore();
      g.drawImage(hole, ax, ay, aw, ah);
      g.globalCompositeOperation = 'destination-out'; g.drawImage(cut, ax, ay, aw, ah); g.globalCompositeOperation = 'source-over'; // see-through
    }
    g.drawImage(letters, ax, ay, aw, ah);
    if (missing) { // wet paint he left behind on the letters
      g.fillStyle = 'rgba(12,10,10,.95)';
      for (const d of drips) { g.beginPath(); g.roundRect(ax + d.x * s, ay + 204 * s, d.w, (d.len + 2) * s, d.w / 2); g.fill(); g.beginPath(); g.arc(ax + d.x * s + d.w / 2, ay + (206 + d.len) * s, d.w * 0.85, 0, 7); g.fill(); }
    }
    if (!missing) {
      g.drawImage(panther, ax, ay, aw, ah);
      if (splash > 0) {
        const q = rng(3), cx = ax + 260 * s, cy = ay + 150 * s; g.fillStyle = '#0A0A0B';
        for (let i = 0; i < 70; i++) { const a = q() * 6.28, d = (60 + q() * 300) * (1 - splash * 0.55), z = (2 + q() * 11) * splash; g.beginPath(); g.ellipse(cx + Math.cos(a) * d * 1.5, cy + Math.sin(a) * d, z * 1.6, z * 0.7, a, 0, 7); g.fill(); }
      }
    }
    if (dark > 0.004) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = dark; g.fillStyle = '#060507'; g.fillRect(0, 0, CW, CH); g.globalCompositeOperation = 'source-over'; } // the hole stays open
    if (field > 0.01) {
      const x = toX(SEARCH.cx - SEARCH.w / 2), y = toY(SEARCH.cy + SEARCH.h / 2), w = SEARCH.w * PX, h = SEARCH.h * PX;
      g.globalAlpha = field; g.fillStyle = '#0D0D0F'; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
      g.strokeStyle = `rgba(241,237,228,${lerp(0.22, 0.6, dark)})`; g.lineWidth = lerp(4, 6, dark); g.stroke();
      const mx = x + 118, my = y + h / 2 - 6; g.strokeStyle = PAL.ivory; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.arc(mx, my, 33, 0, 7); g.stroke(); g.beginPath(); g.moveTo(mx + 25, my + 25); g.lineTo(mx + 50, my + 50); g.stroke();
      g.fillStyle = '#FBF8F1'; g.font = `600 ${TEXT.size}px "Archivo"`; g.textBaseline = 'alphabetic'; g.fillText(text, x + TEXT.x, y + TEXT.base);
      g.globalAlpha = 1;
    }
    tex.needsUpdate = true;
  };
  // caret position after `text`, in panel units
  const caret = (text) => { g.font = `600 ${TEXT.size}px "Archivo"`; return SEARCH.cx - SEARCH.w / 2 + (TEXT.x + g.measureText(text).width) / PX + 1.6; };

  // Real displacement: the broken edge is pushed into the wall, the middle is cut away
  const P = HOLE_PATCH, pw = P.u1 - P.u0, ph = P.v1 - P.v0;
  const hm = cvs(pw, ph), hg = hm.getContext('2d', { willReadFrequently: true });
  hg.filter = 'blur(2.2px)'; hg.drawImage(hole, P.u0, P.v0, pw, ph, 0, 0, pw, ph); hg.filter = 'none';
  const hd = hg.getImageData(0, 0, pw, ph).data;
  const depth = (u, v) => { // u, v 0..1 across the patch
    const x = Math.min(pw - 1, Math.round(u * (pw - 1))), y = Math.min(ph - 1, Math.round(v * (ph - 1)));
    const a = hd[(y * pw + x) * 4 + 3] / 255;
    return a * (0.86 + 0.14 * noise1(x * 0.045 + y * 0.03, 3));
  };
  return { tex, draw, caret, depth, art: { letters, panther, hole, cut } };
}
