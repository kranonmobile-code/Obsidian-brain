// The cream brush lines of the graffiti panther, painted on the coat of the 3D one: hip, flank, shoulder, the V below his neck, cheeks.
// One soft mask (red = cream line, green = dark line), drawn once and cut sharp in the shader. Both sides of the animal share it.
import { spline } from '../util.js';
import { PAINT } from './model.js';
import { J } from './skeleton.js';
import { sub, cross, norm } from './math.js';

// p: control points, w: greatest width, m: where along the stroke it is thickest. Pointed at both ends.
// Body: side view of the bind pose, x towards the head, y up.
const BODY = [
  { p: [[-13.6, 2.6], [-17.2, -0.6], [-19.3, -5.0], [-20.0, -10.6]], w: 1.25, m: 0.42 }, // back of the thigh
  { p: [[0.6, 2.7], [-5.6, 1.9], [-10.8, -0.4], [-13.4, -4.4]], w: 1.35, m: 0.6 }, // hip
  { p: [[7.0, -7.0], [4.2, -2.9], [0.4, -0.7], [-4.6, 0.3]], w: 1.2, m: 0.45 }, // ribs
  { p: [[-6.6, -3.6], [-11.6, -6.0], [-14.8, -9.6], [-19.0, -16.4]], w: 1.35, m: 0.5 }, // thigh
  { p: [[-2.4, -7.6], [-7.4, -9.0], [-10.4, -11.6], [-13.6, -15.6]], w: 1.0, m: 0.5 }, // knee
  { p: [[3.2, 2.2], [7.6, -1.4], [9.2, -6.6], [10.2, -12.0], [13.6, -18.4]], w: 1.35, m: 0.42 }, // shoulder, down into the foreleg
  { p: [[8.4, 4.4], [10.6, 0.2], [12.9, -4.0], [14.3, -8.2]], w: 1.45, m: 0.52 }, { p: [[14.3, -8.2], [14.9, -3.4], [16.0, 0.4], [18.4, 4.6]], w: 1.35, m: 0.5 }, // the V
  { p: [[20.2, -3.0], [18.3, -6.4], [17.2, -9.6], [16.7, -13.4]], w: 1.0, m: 0.45 }, // chest
];
// Head: unrolled round its centre. First number = way round from the nose, in units at the skin; second = height.
const R = 4.8, deg = (a) => (a * Math.PI * R) / 180;
const HEAD = [
  { p: [[deg(97), 2.1], [deg(88), 0.3], [deg(77), -1.35], [deg(50), -1.95]], w: 0.62, m: 0.45 }, // cheek
  { p: [[deg(122), 2.6], [deg(114), 0.2], [deg(101), -2.0], [deg(84), -3.3]], w: 0.62, m: 0.45 }, // jaw line
];
const DARK = [{ p: [[0, -1.2], [0, -1.7], [0, -2.6]], w: 0.24, m: 0.6 }]; // from nose to lip

// layout of the mask, in pixels
const W = 1536, H = 1536, B = { k: 28, x: -23, y: 7, u: 24, v: 24 }, K = { k: 88, x: 0, y: 5, u: 60, v: 760 }; // k = pixels per unit, (x, y) = top left corner, (u, v) = its place
const EMPTY = [(W - 4) / W, 4 / H];
const at = (R0, x, y) => [R0.u + (x - R0.x) * R0.k, R0.v + (R0.y - y) * R0.k];

export function lineMask(THREE) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighten';
  const SOFT = 9; // pixels on either side of the edge
  const stroke = (s, R0, ch) => {
    const n = 48, keys = s.p.map((q, i) => [i / (s.p.length - 1), q]), c = [];
    for (let i = 0; i <= n; i++) c.push(at(R0, ...spline(keys, i / n)));
    const nor = c.map((_, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const half = (k) => 0.5 * s.w * R0.k * Math.sin(Math.PI * (k < s.m ? (0.5 * k) / s.m : 0.5 + (0.5 * (k - s.m)) / (1 - s.m))) ** 0.85;
    for (let o = SOFT; o >= -SOFT; o--) { // from the outside in: a small distance field
      const v = Math.round(255 * (0.5 - (0.5 * o) / (SOFT + 1))), hw = (i) => Math.max(0, half(i / n) + o);
      g.fillStyle = ch ? `rgb(0,${v},0)` : `rgb(${v},0,0)`; g.beginPath();
      for (let i = 0; i <= n; i++) g.lineTo(c[i][0] + nor[i][0] * hw(i), c[i][1] + nor[i][1] * hw(i));
      for (let i = n; i >= 0; i--) g.lineTo(c[i][0] - nor[i][0] * hw(i), c[i][1] - nor[i][1] * hw(i));
      g.fill();
    }
  };
  for (const s of BODY) stroke(s, B, 0); for (const s of HEAD) stroke(s, K, 0); for (const s of DARK) stroke(s, K, 1);
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

// place of every corner of every triangle in the mask
export function lineUV({ V, F }, extra = 0) {
  const uv = new Float32Array((F.length + extra) * 6);
  for (let i = 0; i < uv.length; i += 2) { uv[i] = EMPTY[0]; uv[i + 1] = EMPTY[1]; }
  F.forEach(([a, b, c, paint, part], f) => {
    if (paint !== PAINT.skin) return;
    const q = [V[a], V[b], V[c]], leg = /^[FH][LR]$/.test(part);
    if (part === 'head') { q.forEach((p, i) => { const [x, y, z] = sub(p, J.head), m = at(K, deg((Math.atan2(Math.abs(z), x) * 180) / Math.PI), y); uv[f * 6 + i * 2] = m[0] / W; uv[f * 6 + i * 2 + 1] = m[1] / H; }); return; }
    if (part !== 'trunk' && !leg) return;
    const s = leg ? (part[1] === 'R' ? 1 : -1) : Math.sign(q[0][2] + q[1][2] + q[2][2]), n = norm(cross(sub(q[1], q[0]), sub(q[2], q[0])));
    if (n[2] * s < (part === 'trunk' && q[0][0] > 15 ? 0.45 : 0.12)) return; // only where the side view sees it
    q.forEach((p, i) => { const m = at(B, p[0], p[1]); uv[f * 6 + i * 2] = m[0] / W; uv[f * 6 + i * 2 + 1] = m[1] / H; });
  });
  return uv;
}
