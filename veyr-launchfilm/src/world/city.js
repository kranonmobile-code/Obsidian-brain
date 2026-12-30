// The city that is secretly a keyboard. Every key is a tower.
//
// All towers live in ONE merged geometry. Every corner knows two positions: in the city (`position`) and on the
// keyboard (`aMorph`); the vertex shader mixes them with the numbers from keyState(). So nothing is stretched:
// ribs, window rows and chamfers are modelled for the city, retract into the wall and leave a clean keycap behind.
// Coordinates while modelling: y = height above the street, d = distance in front of the wall (0 = the keycap's own hull).
import * as THREE from 'three';
import { KEYS, KEY, KEY_BY_ID, BOARD, DESK_Y, PAL, ROW_Z, cityHeight } from '../config.js';
import { keyState, cityness, PRESS, SHOCKS, SHOCK_SPEED, SHOTS, takeOf, EV, rippleHeight, emblemHeat } from '../timeline.js';
import { TAU, clamp, lerp, inv, ss, smooth, rng, hash1, noise1, ease } from '../util.js';
import { poseAt } from '../acting.js';
import { Hard, quadPatch, ngonProfile, rectProfile, glyph } from './hard.js';

const { min, max, abs, sin, cos, round, floor, hypot, exp, PI } = Math;
const HB = KEY.board.h, IDX = Object.fromEntries(KEYS.map((k, i) => [k.id, i]));

// What a face is made of: second byte of aTag
const BODY = 0, GLASS = 1, LEGEND = 2, LAMP = 3, BEACON = 4, PAINT = 5, SEAM = 6, WIRE = 7, VOID = 8, HEAD = 9, TAIL = 10, SIGN = 11;
const STREET = 255, CAR = 254; // first byte of aTag when the part does not ride on a key

// The look takes every colour with green/red below 0.24 (linear, after the orange sun) for scarlet and saves it from the
// haze. That is reserved for butterflies, legends and lights, so brick and oxblood stay just above that line.
const COL = {
  graphite: '#3a332f', umber: '#43372f', ash: '#4b423b', dark: '#292422', black: '#1b1817',
  brick: '#4c322a', oxblood: '#432b26', stone: '#6b5d50', steel: '#5a524c', cream: '#d2c6b0', deck: '#332c28', kerb: '#4a413a', wood: '#5b4436',
};

// ---------------------------------------------------------------- the skyline, tower by tower: [facade, colour, roof, options]
// Low roofs where he lies, sits or leans; masts only where neither he nor the camera passes.
const SKY = {
  tick: ['deco', 'oxblood', 'spire', { tall: 9 }], 1: ['strip', 'dark', 'tank'], 2: ['grid', 'ash', 'sign'], 3: ['rib', 'umber', 'plant'], 4: ['brace', 'graphite', 'vents'],
  5: ['grid', 'umber', 'stairs'], 6: ['rib', 'graphite', 'flat'], 7: ['strip', 'umber', 'flat'], 8: ['stack', 'ash', 'flat'], 9: ['rib', 'umber', 'solar'], 0: ['grid', 'graphite', 'plant'],
  minus: ['strip', 'ash', 'tank'], equal: ['deco', 'graphite', 'mast', { tall: 7 }], back: ['slab', 'dark', 'hall'],
  tab: ['grid', 'dark', 'plant'], Q: ['strip', 'umber', 'solar'], W: ['brick', 'brick', 'tank'], E: ['rib', 'graphite', 'hero'], R: ['grid', 'umber', 'hero'], T: ['brace', 'ash', 'flat', { escape: 0 }],
  Y: ['rib', 'graphite', 'hero'], U: ['stack', 'umber', 'flat'], I: ['grid', 'graphite', 'flat'], O: ['strip', 'ash', 'solar'], P: ['brace', 'graphite', 'vents'], lbr: ['grid', 'umber', 'vents'], rbr: ['stack', 'graphite', 'plant'],
  caps: ['strip', 'dark', 'vents'], A: ['brick', 'brick', 'vents'], S: ['brick', 'brick', 'vents', { escape: 2 }], D: ['brick', 'brick', 'tank', { escape: 4 }], F: ['stack', 'graphite', 'plant'], G: ['grid', 'ash', 'tank', { escape: 4 }],
  H: ['strip', 'graphite', 'pad'], J: ['rib', 'umber', 'flat'], K: ['stack', 'graphite', 'solar'], L: ['grid', 'ash', 'stairs'], semi: ['rib', 'graphite', 'tank'], quote: ['strip', 'umber', 'stairs'], hash: ['brace', 'ash', 'tank'],
  lshift: ['brace', 'dark', 'mast', { tall: 8 }], lt: ['deco', 'graphite', 'spire', { tall: 8 }], Z: ['strip', 'ash', 'tank'], X: ['grid', 'umber', 'dishes'], C: ['brace', 'graphite', 'sign'], V: ['rib', 'umber', 'hero'], B: ['strip', 'graphite', 'tank'],
  N: ['stack', 'ash', 'plant'], M: ['grid', 'graphite', 'solar'], comma: ['rib', 'umber', 'vents'], dot: ['strip', 'graphite', 'stairs'], slash: ['grid', 'ash', 'plant'], rshift: ['slab', 'dark', 'hall'],
  lctrl: ['stack', 'dark', 'mast', { tall: 7 }], lwin: ['strip', 'dark', 'dishes'], lalt: ['brace', 'dark', 'crane'], space: ['slab', 'dark', 'hall'],
  ralt: ['grid', 'dark', 'sign'], rwin: ['strip', 'dark', 'mast', { tall: 8 }], menu: ['stack', 'dark', 'dishes'], rctrl: ['deco', 'dark', 'spire', { tall: 7 }],
};

// ---------------------------------------------------------------- one key as a frame to build on
class Tower {
  constructor(k) {
    const W = k.wU * 5, D = k.dU * 5, [facade, colour, roof, opt = {}] = SKY[k.id] || ['mono', 'black', 'emblem'];
    Object.assign(this, { k, facade, colour, roof, opt, i: IDX[k.id], h: cityHeight(k.id), rnd: rng(IDX[k.id] * 77 + 5), paw: PAWS[k.id] });
    this.m = k.iso ? [1.7, 1.9] : [(10 - KEY.city.base) / 2, (10 - KEY.city.top) / 2]; // gap between the cell and the wall, street and roof
    this.mb = [(10 - KEY.board.base) / 2, (10 - KEY.board.top) / 2];
    this.ch = facade === 'deco' ? 1.15 : facade === 'stack' ? 0.75 : k.iso ? 0.9 : 0.5; // chamfer of the vertical edges
    // corners counter-clockwise from the south-west: edge 0 faces south, 1 east, 2 north, 3 west
    const c = this.c = k.iso ? [[-W + 2.5, D], [W, D], [W, -D], [-W, -D], [-W, 0], [-W + 2.5, 0]] : [[-W, D], [W, D], [W, -D], [-W, -D]];
    this.t = c.map((p, i) => { const q = c[(i + 1) % c.length], l = hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
    this.n = this.t.map(([x, z]) => [-z, x]);
    this.sides = c.length * 2; // walls (even) and chamfers (odd)
  }
  // Outline with chamfered corners, m inside the cell: 2 points per edge
  outline(m, ch) {
    const { c, n, t } = this, N = c.length;
    const corner = (i) => { const a = n[(i + N - 1) % N], b = n[i]; return [c[i][0] - m * (a[0] + b[0]), c[i][1] - m * (a[1] + b[1])]; };
    return c.flatMap((_, i) => { const a = corner(i), b = corner((i + 1) % N); return [[a[0] + t[i][0] * ch, a[1] + t[i][1] * ch], [b[0] - t[i][0] * ch, b[1] - t[i][1] * ch]]; });
  }
  // Ring of the hull at height y, `inset` inside it. On the board: height yb, inset ib (default: hidden inside the keycap)
  ring(y, inset = 0, yb = (max(-1, y) * HB) / this.h, ib = 0.45) {
    const { x, z } = this.k, cut = (c, i) => max(0.05, c - 0.586 * i);
    const a = this.outline(lerp(...this.m, y / this.h) + inset, cut(this.ch, inset)), b = this.outline(lerp(...this.mb, yb / HB) + ib, cut(1.05, ib));
    return a.map((p, i) => [x + p[0], y, z + p[1], x + b[i][0], yb, z + b[i][1]]);
  }
  // Side j as a patch: P(x, y, d)
  wall(j) {
    const { h, sides } = this, a0 = this.ring(0), a1 = this.ring(h), e = j >> 1, u = this.n[e], v = this.n[(e + 1) % this.n.length];
    const q = j % 2 ? hypot(u[0] + v[0], u[1] + v[1]) : 1, N = j % 2 ? [(u[0] + v[0]) / q, (u[1] + v[1]) / q] : u, j1 = (j + 1) % sides;
    const half = (y) => { const k = y / h, f = (i) => lerp(a0[j][i], a1[j][i], k) - lerp(a0[j1][i], a1[j1][i], k); return hypot(f(0), f(2)) / 2; };
    const w = half(h / 2) * 2;
    const P = (x, y, d = 0) => {
      const s = x / w, k = y / h, f = (i) => lerp(lerp(a0[j][i], a1[j][i], k), lerp(a0[j1][i], a1[j1][i], k), s);
      return [f(0) + N[0] * d, y, f(2) + N[1] * d, f(3), f(4), f(5)];
    };
    return Object.assign(P, { w, h, half, N, j });
  }
}

// ---------------------------------------------------------------- facades
// Between the plinth (y0) and the crown (y1). Glass lies `rec` behind the hull; everything in front of it is geometry.
const FACADE = {
  rib: { bay: 0.92, pitch: 0.62, rec: 0.36, pw: 0.42, win: 2 }, // slender piers, two windows per bay
  strip: { bay: 0.8, pitch: 0.7, rec: 0.32, pw: 0.5, win: 1 }, // ribbon windows
  grid: { bay: 0.98, pitch: 0.92, rec: 0.46, pw: 0.3, win: 1 }, // deep concrete egg crate
  brace: { bay: 0.8, pitch: 0.58, rec: 0.34, pw: 0.4, win: 1 }, // big crosses over a fine grid
  stack: { bay: 0.9, pitch: 0.64, rec: 0.34, pw: 0.3, win: 2 }, // three volumes with dark gaps
  brick: { bay: 1.02, pitch: 0.9, rec: 0.3, pw: 0.42, win: 1 }, // punched windows with sills
  deco: { bay: 0.62, pitch: 0.66, rec: 0.34, pw: 0.22, win: 1 }, // stepped crown, close ribs
  slab: { bay: 1.9, pitch: 0.82, rec: 0.5, pw: 0.6, win: 3 }, // long halls: buttresses
};

function buildFacade(g, T, P, s, detail) {
  const { rec, pw } = s, { y0, y1, floors, pitch, n } = s, a = pw, b = P.w - pw;
  const X = (i) => lerp(a, b, i / n), Y = (i) => y0 + i * pitch;
  const inner = [...Array(max(0, n - 1))].map((_, i) => X(i + 1)), mid = [...Array(n)].map((_, i) => X(i + 0.5)), lines = [...Array(floors + 1)].map((_, i) => Y(i));
  const half = (f) => { const c = T.tint; g.set({ color: c.map((v) => v * f) }, () => {}); return c.map((v) => v * f); };
  const shade = (f, fn) => g.set({ color: half(f) }, fn);
  switch (T.facade) {
    case 'rib':
      shade(0.62, () => g.bands(P, { ys: lines, h: 0.24, d0: -rec, d1: -rec + 0.13, x0: a, x1: b, bevel: 0.03 }));
      if (detail) shade(0.5, () => g.ribs(P, { xs: mid, w: 0.07, d0: -rec, d1: -rec + 0.1, y0, y1, bevel: 0 }));
      g.ribs(P, { xs: inner, w: 0.27, d0: -rec, d1: 0.07, y0: y0 - 0.1, y1: y1 + 0.55, bevel: 0.08 });
      break;
    case 'strip':
      shade(0.45, () => g.ribs(P, { xs: detail ? inner : inner.filter((_, i) => i % 2), w: 0.06, d0: -rec, d1: -rec + 0.09, y0, y1, bevel: 0 }));
      for (const y of lines) g.plate(P, a, b, y - 0.17, y + 0.17, -rec, 0.03, { bevel: [0, 0.07], skip: 'lr' });
      break;
    case 'grid':
      shade(0.86, () => g.bands(P, { ys: lines, h: 0.3, d0: -rec, d1: -0.05, x0: a, x1: b, bevel: 0.05 }));
      g.ribs(P, { xs: inner, w: 0.26, d0: -rec, d1: 0, y0, y1, bevel: 0.05 });
      if (detail) shade(0.5, () => g.ribs(P, { xs: mid, w: 0.05, d0: -rec, d1: -rec + 0.07, y0, y1, bevel: 0 }));
      break;
    case 'brace': {
      shade(0.6, () => { g.bands(P, { ys: lines, h: 0.15, d0: -rec, d1: -rec + 0.12, x0: a, x1: b, bevel: 0.03 }); g.ribs(P, { xs: inner, w: 0.08, d0: -rec, d1: -rec + 0.09, y0, y1, bevel: 0 }); });
      const m = max(1, round((b - a) / (y1 - y0) * 2.2)), rows = max(1, round((y1 - y0) / ((b - a) / m))), H = (y1 - y0) / rows;
      for (let i = 0; i < m; i++) for (let j = 0; j < rows; j++) {
        const xa = lerp(a, b, i / m), xb = lerp(a, b, (i + 1) / m), ya = y0 + j * H, yb = ya + H;
        g.strut(P, xa, ya, xb, yb, 0.3, -rec, 0.06, 0.07); g.strut(P, xb, ya, xa, yb, 0.3, -rec, 0.1, 0.07);
        const cx = (xa + xb) / 2, cy = (ya + yb) / 2, r = 0.3;
        g.face([...Array(8)].map((_, q) => P(cx + cos((q + 0.5) * PI / 4) * r, cy + sin((q + 0.5) * PI / 4) * r, 0.13)));
      }
      for (let j = 0; j <= rows; j++) g.plate(P, a, b, y0 + j * H - 0.17, y0 + j * H + 0.17, -rec, 0.08, { bevel: [0, 0.05], skip: 'lr' });
      if (m > 1) g.ribs(P, { xs: [...Array(m - 1)].map((_, i) => lerp(a, b, (i + 1) / m)), w: 0.34, d0: -rec, d1: 0.08, y0, y1, bevel: 0.07 });
      break;
    }
    case 'stack':
      shade(0.62, () => g.bands(P, { ys: lines, h: 0.2, d0: -rec, d1: -rec + 0.12, x0: a, x1: b, bevel: 0.03 }));
      for (const [ya, yb] of s.blocks) {
        g.ribs(P, { xs: inner, w: 0.22, d0: -rec, d1: 0.02, y0: ya + 0.2, y1: yb - 0.2, bevel: 0.06 });
        for (const y of [ya + 0.15, yb - 0.15]) g.plate(P, a, b, y - 0.15, y + 0.15, -rec, 0.05, { bevel: [0, 0.05], skip: 'lr' });
      }
      break;
    case 'brick': {
      g.ribs(P, { xs: [a, ...inner, b], w: 0.5, d0: -rec, d1: 0, y0, y1, bevel: 0 });
      g.bands(P, { ys: lines, h: 0.42, d0: -rec, d1: -0.02, x0: a, x1: b });
      if (detail) g.set({ color: COL.stone }, () => { for (let i = 0; i < n; i++) for (let j = 0; j < floors; j++) g.plate(P, X(i + 0.5) - 0.33, X(i + 0.5) + 0.33, Y(j) + 0.15, Y(j) + 0.23, -0.05, 0.1, { skip: 'l' }); });
      g.set({ color: COL.stone }, () => g.plate(P, 0, P.w, y1 - 0.3, y1 - 0.14, 0, 0.12, { skip: 'lr' }));
      shade(0.8, () => g.ribs(P, { n: round(P.w / 0.42), w: 0.2, d0: 0.05, d1: 0.24, y0: T.h - 0.74, y1: T.h - 0.3, bevel: 0 })); // cornice brackets
      shade(1.18, () => { for (let y = 1.7, q = 0; y < y1 - 0.8; y += 0.92, q++) for (const e of [0, 1]) { const l = q % 2 ? 0.36 : 0.6; g.plate(P, e ? P.w - l : 0, e ? P.w : l, y, y + 0.62, 0, 0.055, { skip: e ? 'r' : 'l' }); } }); // quoins
      break;
    }
    case 'deco': {
      shade(0.55, () => g.bands(P, { ys: lines, h: 0.26, d0: -rec, d1: -rec + 0.1, x0: a, x1: b, bevel: 0.03 }));
      inner.forEach((x, i) => { const c = 1 - abs((i + 1) / n - 0.5) * 2; g.ribs(P, { xs: [x], w: 0.2, d0: -rec, d1: 0.02 + c * 0.12, y0, y1: y1 + 0.2 + c * 0.75, bevel: 0.06 }); });
      break;
    }
    case 'slab': {
      shade(0.6, () => g.bands(P, { ys: lines, h: 0.2, d0: -rec, d1: -rec + 0.14, x0: a, x1: b, bevel: 0.03 }));
      if (detail) shade(0.5, () => g.ribs(P, { xs: [...Array(n * 3)].map((_, i) => X((i + 0) / 3)).filter((_, i) => i % 3), w: 0.07, d0: -rec, d1: -rec + 0.1, y0, y1, bevel: 0 }));
      for (const x of inner) { // buttresses, stepping back twice
        g.plate(P, x - 0.24, x + 0.24, -2, y1 + 0.1, -rec, 0.05, { bevel: [0.07, 0], skip: 'b' });
        g.plate(P, x - 0.2, x + 0.2, -2, lerp(y0, y1, 0.55), 0.05, 0.34, { bevel: [0.05, 0], skip: 'b' });
      }
      break;
    }
  }
}

// ---------------------------------------------------------------- body of a tower
function buildTower(g, T, isNear) {
  const { h, i, facade } = T, base = new THREE.Color(COL[T.colour]).toArray();
  T.tint = base;
  const f = { ...FACADE[facade] }, tag = (kind, a = 128, b = 0) => [i, kind, a, b];
  const y0 = facade === 'slab' ? 1.9 : 1.45, crown = facade === 'deco' ? 1.5 : 0.95, y1 = h - crown;
  const hero = T.roof === 'hero', par = hero ? 0.07 : 0.24, dip = hero ? 0.16 : 0.32; // parapet above and deck below the nominal roof
  T.deck = h - dip;
  // the core: glass between plinth and crown, then crown, parapet and dished roof. On the board this skin IS the keycap.
  const floors = max(3, round((y1 - y0) / f.pitch)), pitch = (y1 - y0) / floors;
  const r0 = T.ring(-2.2, f.rec, -1, 0), r1 = T.ring(y1, f.rec, HB - 0.95, 0);
  const lit = round(255 * lerp(0.34, 0.62, T.rnd()));
  for (let j = 0; j < T.sides; j++) {
    const j1 = (j + 1) % T.sides, q = [r0[j], r0[j1], r1[j1], r1[j]], P = T.wall(j), wide = P.w > f.pw * 2 + 1.1;
    if (!wide) { g.set({ color: base, tag: tag(BODY, 128) }, () => g.face(q)); continue; }
    const n = max(1, round((P.w - 2 * f.pw) / f.bay)), cols = n * f.win, B = (P.w * cols) / (2 * (P.w - 2 * f.pw));
    const win = q.map((p, c) => { const y = p[1], l = hypot(q[1 - (c > 1 ? 3 - c : c)][0] - 0, 0) * 0 + (c > 1 ? hypot(q[2][0] - q[3][0], q[2][2] - q[3][2]) : hypot(q[1][0] - q[0][0], q[1][2] - q[0][2])) / 2; return [B * (c === 1 || c === 2 ? l : -l), P.half(y), (y - y0) / pitch + 64 * j]; });
    g.set({ color: base, tag: tag(GLASS, cols, lit) }, () => g.face(q, { win }));
    const s = { ...f, y0, y1, floors, pitch, n };
    if (facade === 'stack') { const a = lerp(y0, y1, 0.36), b = lerp(y0, y1, 0.7); s.blocks = [[y0, a], [a + 0.62, b], [b + 0.62, y1]]; }
    g.set({ color: base, tone: 0.05, tag: tag(BODY) }, () => { buildFacade(g, T, P, s, isNear(P)); buildPlinth(g, T, P, s); });
    T.style = s;
  }
  g.set({ color: base, tone: 0.04, tag: tag(BODY) }, () => {
    // corner piers wrap around the chamfers
    for (let j = 0; j < T.sides; j += 2) {
      const A = T.wall(j), C = T.wall((j + 1) % T.sides), B = T.wall((j + 2) % T.sides), pw = f.pw, wide = C.w > pw * 2 + 1.1;
      const runs = facade === 'stack' ? T.style.blocks.map(([a, b], q) => [q ? a : -2.2, b]) : [[-2.2, y1]];
      for (const [ya, yb] of runs) {
        const strip = (pts) => { const at = (y) => pts.map(([P, x, d]) => P(x, y, d)); g.loft([at(ya), at(yb)], { closed: false }); if (facade === 'stack') { g.face(at(yb)); g.face(at(ya).reverse()); } };
        if (wide) { strip([[A, A.w - pw, -f.rec], [A, A.w - pw, 0], [A, A.w, 0], [C, pw, 0], [C, pw, -f.rec]]); strip([[C, C.w - pw, -f.rec], [C, C.w - pw, 0], [C, C.w, 0], [B, pw, 0], [B, pw, -f.rec]]); }
        else strip([[A, A.w - pw, -f.rec], [A, A.w - pw, 0], [A, A.w, 0], [B, 0, 0], [B, pw, 0], [B, pw, -f.rec]]);
      }
    }
    // granite foot
    g.set({ color: base.map((v) => v * 0.7) }, () => g.loft([T.ring(-2.4, -0.14), T.ring(0.3, -0.14), T.ring(0.38, -0.02), T.ring(0.38, f.rec)]));
    if (facade === 'stack') for (const [, b] of T.style.blocks.slice(0, 2)) g.set({ color: base.map((v) => v * 0.35) }, () => g.loft([T.ring(b + 0.12, f.rec - 0.06), T.ring(b + 0.2, f.rec - 0.02), T.ring(b + 0.3, f.rec - 0.1), T.ring(b + 0.38, f.rec - 0.02), T.ring(b + 0.48, f.rec - 0.1)]));
  });
  // crown, parapet, roof
  const over = facade === 'deco' ? -0.02 : 0.09, B = HB;
  const c0 = r1, c1 = T.ring(y1, -over, B - 0.95, 0), c2 = T.ring(h - 0.3, -over, B - 0.6, 0), c3 = T.ring(h - 0.12, -over - 0.1, B - 0.4, 0), c4 = T.ring(h + par - 0.06, -over - 0.1, B - 0.3, 0);
  const c5 = T.ring(h + par, -over - 0.02, B - 0.04, 0.24), c6 = T.ring(h + par, 0.24, B, 0.5), c7 = T.ring(T.deck + 0.02, 0.3, B - 0.17, 0.95), c8 = T.ring(T.deck - 0.03, 1.25, B - 0.4, 1.8);
  g.set({ color: base, tone: 0.03, tag: tag(BODY) }, () => g.loft([c0, c1, c2, c3, c4, c5, c6]));
  g.set({ color: base, tag: tag(BODY, 90) }, () => g.loft([c6, c7]));
  g.set({ color: base, tag: tag(BODY, hero ? 235 : 78, 150) }, () => g.loft([c7, c8], { top: true })); // light concrete under the paint of the heroes
  // dark slots in the crown: plant rooms
  if (facade !== 'deco' && facade !== 'rib') g.set({ color: base, tag: tag(BODY) }, () => {
    for (let j = 0; j < T.sides; j += 2) { const P = T.wall(j); if (P.w < 3) continue; const n = max(1, round(P.w / 2.4)); for (let q = 0; q < n; q++) { const x = (P.w * (q + 0.5)) / n; g.vent(P, x - 0.8, x + 0.8, y1 + 0.22, h - 0.42, { n: 3, d0: over + 0.015, depth: 0.14, dark: 0.12 }); } }
  });
}

// Street level: pillars, lintel, awnings. The glass behind it is the lobby.
function buildPlinth(g, T, P, s) {
  const { rec, pw, y0, n } = s, a = pw, b = P.w - pw, m = max(1, round(n / 2)), rnd = T.rnd;
  g.plate(P, 0, P.w, y0 - 0.36, y0 - 0.02, -rec, 0.12, { bevel: [0, 0.05], skip: 'lr' });
  g.ribs(P, { xs: [...Array(max(0, m - 1))].map((_, i) => lerp(a, b, (i + 1) / m)), w: 0.36, d0: -rec, d1: 0.06, y0: -2, y1: y0 - 0.3, bevel: 0.06 });
  for (let i = 0; i < m; i++) if (rnd() < 0.55) {
    const x0 = lerp(a, b, i / m) + 0.16, x1 = lerp(a, b, (i + 1) / m) - 0.16, y = y0 - 0.38, o = 0.62, lo = y - 0.3;
    g.set({ color: rnd() < 0.5 ? COL.oxblood : COL.stone }, () => { // awning
      g.face([P(x0, lo, o), P(x1, lo, o), P(x1, y, 0.1), P(x0, y, 0.1)]); g.face([P(x0, lo - 0.1, o), P(x1, lo - 0.1, o), P(x1, lo, o), P(x0, lo, o)]);
      g.face([P(x0, lo - 0.1, o), P(x0, y - 0.1, 0.1), P(x1, y - 0.1, 0.1), P(x1, lo - 0.1, o)]);
      g.face([P(x0, lo, o), P(x0, y, 0.1), P(x0, y - 0.1, 0.1), P(x0, lo - 0.1, o)]); g.face([P(x1, lo - 0.1, o), P(x1, y - 0.1, 0.1), P(x1, y, 0.1), P(x1, lo, o)]);
    });
  }
}

// ---------------------------------------------------------------- what hangs on the walls
function buildEscape(g, T, j) { // fire escape: landings, rails, zigzag stairs
  const P = T.wall(j), s = T.style, w = 2.1, x0 = P.w / 2 - w / 2, x1 = x0 + w, o = 0.62, step = s.pitch * 2;
  g.set({ color: '#241f1d', tag: [T.i, BODY, 128, 110] }, () => {
    for (let y = s.y0 + step, k = 0; y < s.y1 - 0.4; y += step, k++) {
      g.plate(P, x0, x1, y - 0.05, y + 0.02, 0, o);
      for (const hh of [0.2, 0.42]) { g.plate(P, x0, x1, y + hh, y + hh + 0.035, o - 0.03, o, {}); for (const x of [x0, x1 - 0.03]) g.plate(P, x, x + 0.03, y + hh, y + hh + 0.035, 0, o, { skip: 'f' }); }
      for (let q = 0; q <= 5; q++) { const x = lerp(x0, x1 - 0.03, q / 5); g.plate(P, x, x + 0.03, y, y + 0.44, o - 0.03, o); }
      const a = k % 2 ? [x0 + 0.25, x1 - 0.25] : [x1 - 0.25, x0 + 0.25];
      for (const d of [0.16, 0.42]) g.strut(P, a[0], y - step + 0.02, a[1], y, 0.09, d, d + 0.03);
      for (let q = 1; q < 6; q++) { const x = lerp(a[0], a[1], q / 6), yy = lerp(y - step, y, q / 6); g.face([P(x - 0.09, yy, 0.42), P(x + 0.09, yy, 0.42), P(x + 0.09, yy, 0.18), P(x - 0.09, yy, 0.18)]); }
    }
  });
}
// Blade sign at right angles to the wall: a mark on top, bars below it. It says nothing, in no language.
// The mark is a ring, a diamond or a chevron; one shop has a paw.
function buildSign(g, T, j, x, y0, y1, seed) {
  const P = T.wall(j), r = rng(seed), o = 0.16, w = 0.6, t = 0.08, hue = floor(r() * 2), paw = seed === 6, mark = paw ? 3 : floor(r() * 3), lit = (f) => [T.i, LAMP, hue, f];
  g.set({ color: '#1d1918', tag: [T.i, BODY, 128, 90] }, () => {
    g.plate(P, x - t, x + t, y0, y1, o, o + w, { bevel: [0.03, 0] });
    for (const y of [y0 + 0.2, y1 - 0.2]) g.plate(P, x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0, o, { skip: 'f' });
  });
  for (const side of [-1, 1]) {
    const xx = x + side * (t + 0.004), cy = y1 - 0.36, cd = o + w / 2;
    const poly = (f) => { const pts = f.map(([d, y]) => P(xx, y, d)); g.face(side > 0 ? pts.reverse() : pts); };
    const quad = (d0, d1, a, b) => poly([[d0, a], [d1, a], [d1, b], [d0, b]]);
    const ring = (n, a0, R, q) => { for (let i = 0; i < n; i++) { const at = (k, e) => [cd + cos(a0 + (k / n) * TAU) * e, cy + sin(a0 + (k / n) * TAU) * e]; poly([at(i, R), at(i + 1, R), at(i + 1, q), at(i, q)]); } };
    const disc = (d, y, R) => poly([...Array(6)].map((_, i) => [d + cos((i / 6) * TAU) * R, y + sin((i / 6) * TAU) * R]));
    g.set({ tag: lit(22) }, () => {
      if (mark === 0) ring(10, 0, 0.21, 0.14); else if (mark === 1) ring(4, 0, 0.24, 0.14);
      else if (mark === 2) for (const q of [0, 0.16]) { poly([[cd - 0.2, cy + 0.12 - q], [cd, cy - 0.04 - q], [cd, cy + 0.04 - q], [cd - 0.2, cy + 0.2 - q]]); poly([[cd, cy - 0.04 - q], [cd + 0.2, cy + 0.12 - q], [cd + 0.2, cy + 0.2 - q], [cd, cy + 0.04 - q]]); }
      else { disc(cd, cy - 0.07, 0.125); for (const [a, b] of [[-0.17, 0.05], [-0.065, 0.13], [0.065, 0.13], [0.17, 0.05]]) disc(cd + a, cy + b, 0.05); }
    });
    const q = rng(seed + 50); // the same bars on both sides
    g.set({ tag: lit(15) }, () => { for (let y = cy - 0.42; y > y0 + 0.2; y -= 0.2) { const a = 0.1 + 0.16 * floor(q() * 2.4), b = a + 0.16 + q() * (w - 0.26 - a); if (q() < 0.16) y -= 0.16; quad(o + a, o + min(b, w - 0.1), y - 0.045, y + 0.045); } });
    g.set({ tag: lit(6) }, () => { quad(o + 0.045, o + 0.065, y0 + 0.08, y1 - 0.08); quad(o + w - 0.065, o + w - 0.045, y0 + 0.08, y1 - 0.08); });
  }
}
function buildClutter(g, T, j, count) { // air conditioners and downpipes
  const P = T.wall(j), s = T.style, r = T.rnd;
  g.set({ color: COL.steel, tone: 0.12, tag: [T.i, BODY, 128, 0] }, () => {
    for (let q = 0; q < count; q++) {
      const x = lerp(s.pw, P.w - s.pw, (floor(r() * s.n) + 0.5) / s.n), y = s.y0 + s.pitch * (1 + floor(r() * (s.floors - 1)));
      g.plate(P, x - 0.23, x + 0.23, y + 0.12, y + 0.42, -s.rec, 0.26, { bevel: 0.03 });
      g.vent(P, x - 0.16, x + 0.16, y + 0.18, y + 0.36, { n: 3, d0: 0.262, depth: 0.05, dark: 0.15 });
    }
    const x = r() < 0.5 ? s.pw * 0.5 : P.w - s.pw * 0.5;
    g.plate(P, x - 0.07, x + 0.07, -1, T.h - 1.1, 0, 0.13, { bevel: [0.03, 0], skip: 'bt' });
    for (let y = 1; y < T.h - 1.5; y += 1.7) g.plate(P, x - 0.11, x + 0.11, y, y + 0.09, 0, 0.16);
  });
}

// ---------------------------------------------------------------- roof life
// Built in roof space: origin = centre of the deck, +z = south. Shrinks into the keycap with cityness.
function onRoof(g, T, fn) {
  const { x, z } = T.k, d = T.deck, old = g.warp;
  g.warp = (a, b, c) => [a, b, c, x + (a - x) * 0.3, HB - 1.6 + (b - d) * 0.04, z + (c - z) * 0.3];
  g.at([x, d, z], fn); g.warp = old;
}
const lamp = (g, T, hue, power, fn) => g.set({ tag: [T.i, LAMP, hue, power] }, fn);
const beacon = (g, T, y, r = 0.12, x = 0, z = 0) => g.set({ tag: [T.i, BEACON, floor(T.rnd() * 255), 0] }, () => { g.cyl(r, r, r * 1.2, { sides: 6, y, x, z, top: false }); g.cone(r, r * 1.1, { sides: 6, y: y + r * 1.2, x, z }); });
function stairhead(g, T, x, z, ry = 0) {
  g.at([x, 0, z], () => {
    g.loft([[[-0.55, 0, 0.5], [0.55, 0, 0.5], [0.55, 0, -0.6], [-0.55, 0, -0.6]], [[-0.55, 1.05, 0.5], [0.55, 1.05, 0.5], [0.55, 0.55, -0.6], [-0.55, 0.55, -0.6]]]);
    g.set({ color: COL.steel }, () => g.loft([[[-0.64, 1.02, 0.62], [0.64, 1.02, 0.62], [0.64, 0.5, -0.7], [-0.64, 0.5, -0.7]], [[-0.64, 1.1, 0.62], [0.64, 1.1, 0.62], [0.64, 0.58, -0.7], [-0.64, 0.58, -0.7]]], { top: true }));
    lamp(g, T, 0, 60, () => g.face([[-0.2, 0.05, 0.51], [0.2, 0.05, 0.51], [0.2, 0.72, 0.51], [-0.2, 0.72, 0.51]]));
  }, { ry });
}
const pipeVent = (g, x, z, h, r = 0.13) => { g.cyl(r, r, h, { sides: 6, x, z, top: false }); g.cyl(r * 1.9, r * 1.2, r * 1.1, { sides: 6, x, z, y: h, bottom: true }); };
const goose = (g, x, z, h, r, ry = 0) => g.at([x, 0, z], () => g.pipe([[0, 0, 0], [0, h, 0], [r * 1.6, h + r * 1.6, 0], [r * 3.4, h + r * 1.6, 0], [r * 4.6, h + r * 0.2, 0]], r, { sides: 6 }), { ry });
function billboard(g, T, w, hh, ry, x = 0, z = 0) { // seen from behind: scaffold, struts, back of the panel
  g.at([x, 0, z], () => {
    const y = 0.75, col = '#2b2523';
    g.set({ color: col }, () => {
      for (let i = 0; i <= 4; i++) { const q = lerp(-w / 2 + 0.1, w / 2 - 0.1, i / 4); g.beam([q, 0, 0.12], [q, y + hh, 0.12], 0.09); g.beam([q, 0, 1.05], [q, y + hh * 0.72, 0.14], 0.07); g.beam([q, 0.03, 0.12], [q, 0.03, 1.05], 0.07); }
      for (let i = 0; i < 4; i++) { const a = lerp(-w / 2 + 0.1, w / 2 - 0.1, i / 4), b = lerp(-w / 2 + 0.1, w / 2 - 0.1, (i + 1) / 4); g.beam([a, y + 0.1, 0.13], [b, y + hh - 0.1, 0.13], 0.05); g.beam([b, 0.1, 1.0], [a, y + hh * 0.35, 0.6], 0.05); }
      for (const k of [0.05, 0.5, 0.95]) g.beam([-w / 2, y + hh * k, 0.1], [w / 2, y + hh * k, 0.1], 0.08);
    });
    g.set({ color: '#4a3f38', tone: 0.12 }, () => { const n = 6; for (let i = 0; i < n; i++) g.box([w / n - 0.03, hh, 0.06], { x: lerp(-w / 2, w / 2, (i + 0.5) / n), y }); });
    lamp(g, T, 1, 40, () => { for (let i = 0; i < 3; i++) { const q = lerp(-w / 2, w / 2, (i + 0.5) / 3); g.box([0.34, 0.07, 0.16], { x: q, y: y + hh + 0.16, z: -0.5 }); } });
    g.set({ color: col }, () => { for (let i = 0; i < 3; i++) { const q = lerp(-w / 2, w / 2, (i + 0.5) / 3); g.pipe([[q, y + hh, 0], [q, y + hh + 0.26, -0.1], [q, y + hh + 0.24, -0.5]], 0.03, { sides: 3 }); } });
  }, { ry });
}
function crane(g, T) { // tower crane, jib to the west
  const H = 8.5, w = 0.85;
  g.set({ color: '#6b4a24' }, () => {
    g.truss([0, 0, 0], [0, H, 0], w, { bays: 8, r: 0.045 });
    g.box([1.1, 0.24, 1.1], { y: H }); g.box([0.7, 0.7, 0.6], { chamfer: 0.1, y: H - 0.5, z: 0.75 });
    g.truss([0, H + 0.24, 0], [0, H + 2.3, 0], 0.6, { w1: 0.12, bays: 2, r: 0.04 });
    g.truss([0, H + 0.55, 0], [-10.5, H + 0.75, 0], 0.62, { w1: 0.4, bays: 13, legs: 3, r: 0.035 });
    g.truss([0, H + 0.55, 0], [4, H + 0.55, 0], 0.55, { bays: 5, legs: 3, r: 0.035 });
    for (const x of [-5.2, -9.5, 3.6]) g.beam([0, H + 2.25, 0], [x, H + 0.95, 0], 0.035);
    g.set({ color: COL.steel }, () => { g.box([1.0, 0.95, 0.8], { x: 3.5, y: H - 0.35 }); g.beam([-7.3, H + 0.5, 0], [-7.3, H - 3.4, 0], 0.03); g.box([0.3, 0.3, 0.2], { x: -7.3, y: H - 3.7 }); });
  });
  lamp(g, T, 0, 50, () => g.box([0.5, 0.28, 0.02], { y: H - 0.2, z: 1.07 }));
  beacon(g, T, H + 2.3); beacon(g, T, H + 1.0, 0.09, -10.4);
}
const ROOF = {
  flat(g, T) { pipeVent(g, 1.5, -1.5, 0.22, 0.1); g.box([0.8, 0.22, 0.6], { x: -1.3, z: -1.5, chamfer: 0.06 }); },
  hero() {}, emblem() {},
  vents(g) { pipeVent(g, 1.35, -1.4, 0.7); pipeVent(g, 0.8, -1.55, 0.5); goose(g, -1.5, -1.4, 0.5, 0.12); g.hvac([1.0, 0.62, 0.72], { fans: 1 }); g.at([1.45, 0, 0.4], () => g.box([0.7, 0.35, 1.0], { chamfer: 0.08, bevel: 0.06 })); },
  plant(g, T) {
    g.at([0.85, 0, -1.2], () => g.hvac([1.9, 1.0, 1.1]));
    g.set({ color: COL.steel }, () => { g.pipe([[-0.2, 0.45, -1.2], [-1.3, 0.45, -1.2], [-1.3, 0.45, 0.1], [-1.3, 0, 0.1]], [[-0.17, 0.2], [-0.17, -0.2], [0.17, -0.2], [0.17, 0.2]].reverse()); });
    pipeVent(g, 1.65, 0.1, 0.55); pipeVent(g, 1.65, 0.65, 0.8, 0.1); g.at([1.5, 0, 1.5], () => g.antenna(2.2, { r: 0.045 }));
  },
  tank(g, T) {
    g.set({ color: COL.wood, tone: 0.08 }, () => g.at([1.05, 0, -1.3], () => g.tank(0.82, 1.45, { leg: 0.95 })));
    stairhead(g, T, -1.2, -1.15); pipeVent(g, 1.7, 0.9, 0.5); g.at([-1.85, 0, 1.7], () => g.antenna(2.6, { r: 0.04 }));
  },
  stairs(g, T) { stairhead(g, T, 1.1, -1.1, 0.0); g.at([-1.2, 0, -1.3], () => g.hvac([1.2, 0.7, 0.9], { fans: 1 })); goose(g, 1.5, 0.6, 0.45, 0.13, PI / 2); g.set({ color: COL.steel }, () => g.at([-0.1, 0, -1.7], () => g.dish(0.42))); },
  solar(g) {
    for (let i = 0; i < 3; i++) g.at([-0.2 + i * 0.0, 0, -1.75 + i * 0.62], () => g.set({ color: '#15161a', tag: [g.s.tag[0], BODY, 128, 60] }, () => { g.face([[-1.5, 0.05, 0.2], [1.7, 0.05, 0.2], [1.7, 0.38, -0.2], [-1.5, 0.38, -0.2]]); g.face([[1.7, 0.05, 0.2], [-1.5, 0.05, 0.2], [-1.5, 0.38, -0.2], [1.7, 0.38, -0.2]]); }));
    pipeVent(g, 1.6, 0.9, 0.4, 0.1);
  },
  dishes(g, T) { g.set({ color: COL.stone }, () => { g.at([1.1, 0, -0.9], () => g.dish(0.85, { tilt: 0.5 }), { ry: -0.9 }); g.at([-1.1, 0, -1.4], () => g.dish(0.6, { tilt: 0.7 }), { ry: 0.6 }); }); g.at([1.7, 0, 0.9], () => g.antenna(3, { r: 0.05 })); g.box([0.9, 0.5, 0.7], { x: -1.4, z: 0.2, chamfer: 0.08 }); },
  sign(g, T) { billboard(g, T, 3.9, 2.1, 0.12, 0, -1.0); pipeVent(g, 1.6, 1.2, 0.45, 0.1); g.box([0.8, 0.45, 0.6], { x: -1.3, z: 0.9, chamfer: 0.06 }); },
  mast(g, T) { const h = T.opt.tall; g.box([2.6, 0.9, 2.4], { chamfer: 0.35, bevel: 0.15, z: -0.6 }); g.at([0, 0.9, -0.6], () => g.set({ color: COL.steel }, () => g.mast(h, { w: 1.1, r: 0.055 }))); beacon(g, T, 0.9 + h, 0.13, 0, -0.6); beacon(g, T, 0.9 + h * 0.735, 0.1, 0.1, -0.6); g.at([1.5, 0, 1.2], () => g.antenna(3.2, { r: 0.05 })); },
  spire(g, T) { // stepped crown with a needle
    const h = T.opt.tall, p = (w) => rectProfile(w, w, w * 0.22);
    g.at([0, 0, -0.35], () => {
      g.tower(p(3.4), [[0, 0], [1.1, 0.08], [1.1, 0.4], [1.9, 0.48], [1.9, 0.8], [2.6, 0.95], [3.6, 1.45]]);
      lamp(g, T, 1, 34, () => { for (let q = 0; q < 4; q++) g.at([0, 0, 0], () => { for (const x of [-0.7, 0, 0.7]) g.face([[x - 0.12, 0.25, 1.69], [x + 0.12, 0.25, 1.69], [x + 0.12, 0.95, 1.64], [x - 0.12, 0.95, 1.64]]); }, { ry: q * PI / 2 }); });
      g.set({ color: COL.steel }, () => g.at([0, 3.5, 0], () => g.antenna(h - 2.5, { r: 0.13, sides: 5 })));
      beacon(g, T, h + 1.0, 0.12);
    });
  },
  crane(g, T) { g.at([0.6, 0, -0.6], () => crane(g, T)); g.box([1.2, 0.6, 1.0], { x: -1.3, z: 1.0, chamfer: 0.08 }); },
  pad(g, T) { // the helipad of tower H: its H is the key's own legend
    const oct = (r, y) => ngonProfile(12, r).map(([x, z]) => [x, y, z]);
    g.set({ color: '#2a2522', tag: [T.i, BODY, 128, 150] }, () => g.loft([oct(2.15, 0), oct(2.2, 0.14), oct(2.12, 0.2)], { top: true }));
    g.set({ color: COL.cream }, () => g.loft([oct(2.0, 0.205), oct(1.86, 0.206)]));
    lamp(g, T, 1, 70, () => { for (let q = 0; q < 6; q++) { const a = (q / 6) * TAU; g.box([0.09, 0.07, 0.09], { x: cos(a) * 2.06, z: sin(a) * 2.06, y: 0.2 }); } });
  },
  hall(g, T) { // long low buildings: saw-tooth skylights, ducts, stairs
    const w = T.k.wU * 10 - 5.2, n = floor(w / 2.6);
    for (let i = 0; i < n; i++) {
      const x = lerp(-w / 2 + 1.3, w / 2 - 1.3, n > 1 ? i / (n - 1) : 0.5), wx = T.k.x + x, z = -0.95;
      if (T.k.id === 'space' && ((wx > -31 && wx < -12) || i % 5 === 4)) { if (i % 2) pipeVent(g, x, -1.4, 0.3, 0.1); continue; }
      if (i % 4 === 3) { g.at([x, 0, z], () => g.hvac([1.5, 0.8, 1.2], { fans: 1 })); continue; }
      g.loft([[[x - 1.0, 0, z + 0.85], [x + 1.0, 0, z + 0.85], [x + 1.0, 0, z - 0.85], [x - 1.0, 0, z - 0.85]], [[x - 1.0, 0.18, z + 0.85], [x + 1.0, 0.18, z + 0.85], [x + 1.0, 0.18, z - 0.85], [x - 1.0, 0.18, z - 0.85]]]);
      const a = [[x - 1.0, 0.18, z + 0.85], [x + 1.0, 0.18, z + 0.85], [x + 1.0, 0.18, z - 0.85], [x - 1.0, 0.18, z - 0.85], [x + 1.0, 0.95, z - 0.55], [x - 1.0, 0.95, z - 0.55]];
      lamp(g, T, 0, 22, () => { for (let q = 0; q < 3; q++) { const u = (k) => k / 3; g.face([[x - 0.95 + u(q) * 1.9, 0.22, z + 0.81], [x - 0.95 + (u(q + 1)) * 1.9 - 0.08, 0.22, z + 0.81], [x - 0.95 + (u(q + 1)) * 1.9 - 0.08, 0.92, z - 0.5], [x - 0.95 + u(q) * 1.9, 0.92, z - 0.5]]); } });
      g.face([a[0], a[1], a[4], a[5]].map(([p, q, r]) => [p, q - 0.03, r - 0.02])); g.face([a[2], a[3], a[5], a[4]]); g.face([a[1], a[2], a[4]]); g.face([a[3], a[0], a[5]]);
    }
  },
};

function buildRoof(g, T, near) {
  const { k, i, h } = T;
  g.set({ color: T.tint.map((v) => v * 1.1), tone: 0.06, tag: [i, BODY, 128, 0] }, () => onRoof(g, T, () => { ROOF[T.roof](g, T); if (near) paving(g, T); }));
  if (k.label) legend(g, T);
}
function paving(g, T) { // slabs with open joints on roofs that fill the frame
  const w = T.k.wU * 10 - 2 * T.m[1] - 0.7, d = 4.5, P = quadPatch([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2]);
  g.set({ color: COL.deck, tone: 0.14 }, () => g.panels(P, { cols: round(w / 0.75), rows: 6, gap: 0.05, d0: -0.01, d1: 0.035, bevel: 0.012 }));
}
// Raised letter on the roof. City: beside the roof life. Board: big, in the middle of the dish.
function legend(g, T) {
  const { k, i } = T, { x, z } = k, hero = T.roof === 'hero', pad = T.roof === 'pad', big = hero || pad;
  const s = hero ? 2.9 : pad ? 2.6 : 2.2, sb = 3.35, [hx, hz] = T.paw === undefined ? [0, 0] : [-cos(T.paw) * PAD, sin(T.paw) * PAD]; // in the middle of the pad of the print
  const cx = big ? hx : -0.55, cz = big ? hz : 0.72, y0 = pad ? 0.2 : big ? 0 : 0.03, old = g.warp;
  g.warp = (a, b, c) => { const u = (a - cx) / s, v = (c - cz) / s; return [x + a, T.deck - 0.03 + y0 + b, z + c, x + u * sb, HB - 0.4 + b * 1.1, z + v * sb]; };
  g.set({ color: COL.cream, tag: [i, LEGEND, 0, 0] }, () => g.letter(k.label, s, hero ? 0.27 : 0.13, { x: cx, z: cz, bevel: 0.05 })); // the heroes' letters stick out of the paint
  g.warp = old;
}
// Black paint: he leaves it behind where he strikes. The letter stands in the middle of the pad and stays readable.
const PAWS = { V: 0, E: PI / 2, Y: PI }, PAD = 0.5; // heading of the paw; how far the pad lies behind the centre of the roof
function pawPrint(g, T) {
  const { k, i, paw } = T, r = rng(i + 9), c = cos(paw), s = sin(paw), Y = T.deck;
  // surface of the dished keycap at x, z from its centre
  const dish = (x, z) => { const q = 3.45 - max(abs(x), abs(z)); return HB - (q < 0.95 ? 0.17 * max(0, q / 0.95) : lerp(0.17, 0.4, clamp((q - 0.95) / 0.85))); };
  const blob = (u, v, a, b, rot, n, thick) => { // u ahead, v to the left
    const at = (p, q) => [p * c - q * s, -p * s - q * c], [X, Z] = at(u, v), [bx, bz] = at((u + PAD) * 1.06, v * 1.06), win = [k.x + X, k.z + Z, 0];
    const ring = (q, y, yb) => [...Array(n)].map((_, m) => {
      const w = (m / n) * TAU, wob = 1 + 0.16 * (hash1(m * 3.1 + i + u * 7) - 0.5), p = cos(w) * a * q * wob, o = sin(w) * b * q * wob, [dx, dz] = at(p * cos(rot) - o * sin(rot), p * sin(rot) + o * cos(rot)), ex = bx + dx * 1.06, ez = bz + dz * 1.06;
      return [k.x + X + dx, Y + y, k.z + Z + dz, k.x + ex, dish(ex, ez) + yb, k.z + ez];
    });
    const R = [ring(1, -0.04, -0.02), ring(0.96, 0.05, 0.05), ring(0.7, 0.05 + thick, 0.05 + thick)];
    for (let q = 1; q < 3; q++) for (let m = 0; m < n; m++) { const o = (m + 1) % n; g.face([R[q - 1][m], R[q - 1][o], R[q][o], R[q][m]], { win: Array(4).fill(win) }); }
    g.face(R[2], { win: Array(n).fill(win) });
  };
  g.set({ color: '#050506', tag: [i, PAINT, 0, 0] }, () => {
    blob(-PAD, 0, 1.3, 1.62, 0, 13, 0.05); blob(-PAD - 0.75, 0.85, 0.62, 0.62, 0, 8, 0.045); blob(-PAD - 0.75, -0.85, 0.62, 0.62, 0, 8, 0.045);
    for (const [u, v, q] of [[0.95, 1.6, 0.42], [1.62, 0.58, 0.12], [1.62, -0.58, -0.12], [0.95, -1.6, -0.42]]) blob(u, v, 0.6, 0.43, q, 9, 0.07);
    for (let q = 0; q < 5; q++) { const a = r() * TAU, d = 2.0 + r() * 0.2; blob(cos(a) * d, sin(a) * d, 0.06 + r() * 0.07, 0.05 + r() * 0.06, a, 5, 0.02); }
  });
}

// ---------------------------------------------------------------- ENTER: the monolith
function buildEnter(g, T) {
  const { h, i } = T, base = new THREE.Color('#1d1a19').toArray(), B = HB, tag = (k, a = 128, b = 0) => [i, k, a, b];
  T.tint = base; T.deck = h - 0.18;
  const lip = -1.05; // the roof slab sticks out: an altar
  const yb = h - 1.55;
  g.set({ color: base, tag: tag(BODY, 128, 150), tone: 0.03 }, () => g.loft([T.ring(-2.4, 0.3, -1, 0), T.ring(yb, 0.3, B - 0.95, 0)]));
  // slab: soffit, glowing joint, fascia, bevel, rim, dish
  const S = (y, ins, y2, i2) => T.ring(y, ins, y2, i2), a = S(yb, 0.3, B - 0.95, 0), b = S(yb + 0.28, lip + 0.55, B - 0.9, 0), c = S(yb + 0.34, lip + 0.12, B - 0.8, 0), d = S(yb + 0.5, lip, B - 0.7, 0), e = S(h - 0.28, lip, B - 0.35, 0), f = S(h, lip + 0.26, B - 0.04, 0.24), r = S(h, lip + 0.62, B, 0.5), q = S(T.deck, lip + 0.74, B - 0.17, 0.95), v = S(T.deck, lip + 1.1, B - 0.4, 1.8);
  g.set({ color: base, tag: tag(BODY, 128, 120) }, () => g.loft([a, b, c, d, e, f, r]));
  const G = (ins, dy) => S(T.deck + dy, lip + ins, B - 0.4 + dy * 0.5, 1.8 + (ins - 1.1) * 0.3); // a groove runs round the emblem
  g.set({ color: base, tag: tag(BODY, 100, 205) }, () => { // dull: a glossy roof only mirrors the low sun
    g.loft([r, q, v, G(1.32, 0)]); g.set({ color: '#070606' }, () => g.loft([G(1.32, 0), G(1.36, -0.1), G(1.46, -0.1), G(1.5, 0)]));
    const [cx, cz] = [T.k.x + 1.25, T.k.z - 3]; g.fan(G(1.5, 0), [cx, T.deck, cz, cx, B - 0.4, cz]);
  });
  // walls: colossal slabs with open joints, light behind them only when he has pressed
  for (let j = 0; j < T.sides; j++) {
    const P = T.wall(j); if (P.w < 1) continue;
    const n = j % 2 ? 1 : max(1, round(P.w / 2.6)), rows = [[-2.4, 1.1], [1.1, 5.2], [5.2, 9.3], [9.3, yb]];
    g.set({ color: base, tag: tag(SEAM) }, () => { for (let m = 0; m <= n; m++) { const x = lerp(0, P.w, m / n); if (j % 2 && m) continue; g.face([P(max(0, x - 0.06), 0, -0.24), P(min(P.w, x + 0.06), 0, -0.24), P(min(P.w, x + 0.06), yb, -0.24), P(max(0, x - 0.06), yb, -0.24)]); } });
    g.set({ color: base, tone: 0.1, tag: tag(BODY, 128, 140) }, () => rows.forEach(([ya, yc], m) => { for (let u = 0; u < n; u++) g.plate(P, lerp(0, P.w, u / n) + 0.05, lerp(0, P.w, (u + 1) / n) - 0.05, ya + 0.04, yc - 0.04, -0.3, m ? 0 : 0.14, { bevel: 0.07 }); }));
  }
  g.set({ color: base, tag: tag(BODY, 128, 140) }, () => g.loft([T.ring(-2.4, -0.3), T.ring(0.34, -0.3), T.ring(0.5, -0.12), T.ring(0.5, 0.3)]));
  sign(g, T, 2, 'ENTER', { size: 2.9, y: 7.9 });
}
// Lit letters in front of wall j, on two rails: warm when nothing happens, scarlet when something comes close to the roof
function sign(g, T, j, word, { size, y, gap = 0.13, off = 0.34, depth = 0.42 }) {
  const P = T.wall(j), w = [...word].map((ch) => { const q = glyph(ch); return (q.x1 - q.x0) * size; }), total = w.reduce((a, b) => a + b, 0) + gap * size * (word.length - 1), old = g.warp;
  g.set({ color: '#161312', tag: [T.i, BODY, 128, 110] }, () => { for (const u of [0.24, 0.76]) g.plate(P, (P.w - total) / 2 - 0.3, (P.w + total) / 2 + 0.3, y + size * u - 0.09, y + size * u + 0.09, 0, off, { bevel: 0.03 }); });
  let x = (P.w - total) / 2;
  [...word].forEach((ch, i) => {
    const x0 = x + w[i] / 2; x += w[i] + gap * size;
    g.warp = (a, b, c) => { const q = P(x0 + a, y + size / 2 - c, off + b); return [q[0], q[1], q[2], q[3] + P.N[0] * (0.03 + b * 0.1), q[4], q[5] + P.N[1] * (0.03 + b * 0.1)]; };
    g.set({ color: COL.cream, tag: [T.i, SIGN, 0, 0] }, () => g.letter(ch, size, depth, { bevel: 0.07 }));
  });
  g.warp = old;
}
function createEmblem(ctx, U) { // the official emblem: sampled as it is, laid on the roof as a chrome inlay
  const tex = new THREE.Texture(ctx.assets.emblem);
  Object.assign(tex, { anisotropy: 8, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, premultiplyAlpha: true, needsUpdate: true });
  const m = ctx.look.mat({ color: '#ffffff', roughness: 0.3, metalness: 0, flat: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const u = { uEmblem: { value: tex }, uPulse: U.uPulse, uT: U.uT };
  patch(m, 'emblem', u, {
    vpars: 'varying vec2 vE; varying vec3 vEW;', vbegin: 'vE = uv; vEW = (modelMatrix * vec4(position, 1.)).xyz;',
    fpars: 'uniform sampler2D uEmblem; uniform float uPulse, uT; varying vec2 vE; varying vec3 vEW;',
    fcolor: /* glsl */`
      vec4 em = texture2D(uEmblem, vE); // premultiplied: rgb = ink * alpha
      float red = clamp((em.r - max(em.g, em.b)) / max(em.r, .001), 0., 1.) * em.a, ink = em.a * (1. - red);
      diffuseColor = vec4(vec3(.62, .60, .57), em.a);`,
    femit: /* glsl */`
      vec3 V = normalize(cameraPosition - vEW);
      float sheen = pow(.5 + .5 * sin(dot(vEW.xz, vec2(.52, .34)) + V.x * 9. + V.y * 5.), 6.);
      totalEmissiveRadiance = mix(vec3(.80, .74, .66), vec3(1.25, .98, .66), sheen) * (.42 + .5 * sheen);`,
    fout: /* glsl */`
      vec2 g1 = (vE - vec2(.289, .258)) * vec2(1., .97), g2 = (vE - vec2(.716, .258)) * vec2(1., .97);
      float halo = exp(-dot(g1, g1) * 210.) + exp(-dot(g2, g2) * 210.);
      outgoingLight = outgoingLight * ink + vec3(.533, .006, .0137) * uPulse * (red * 9. + halo * .32);`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 772 / 793).rotateX(-PI / 2), m);
  mesh.receiveShadow = true; mesh.renderOrder = 1; mesh.name = 'emblem';
  return mesh;
}

// ---------------------------------------------------------------- street level
function buildStreet(g, towers) {
  g.warp = (x, y, z) => [x, y, z, x, -1.6, z]; // sinks into the case when the city turns into a keyboard
  const B = (kind = BODY, a = 128, b = 0) => [STREET, kind, a, b], r = rng(404);
  for (const T of towers) { // pavement with a kerb, and the collar the tower slides through
    const { x, z } = T.k, ring = (m, y, c) => T.outline(m, c).map(([a, b]) => [x + a, y, z + b]);
    g.set({ color: COL.kerb, tone: 0.1, tag: B(BODY, 128, 130) }, () => g.loft([ring(0.92, -2, 0.5), ring(0.92, 0.13, 0.5), ring(0.98, 0.19, 0.48)]));
    g.set({ color: '#3a332e', tag: B(BODY, 128, 150) }, () => g.loft([ring(0.98, 0.19, 0.48), ring(1.24, 0.2, 0.44)]));
    g.set({ color: '#231f1d', tag: B(BODY, 128, 90) }, () => g.loft([ring(1.24, 0.2, 0.44), ring(1.27, 0.38, 0.44), ring(1.33, 0.44, 0.42), ring(1.48, 0.44, 0.4), ring(1.52, 0.38, 0.4), ring(1.52, 0.1, 0.4)]));
    g.set({ color: '#050404', tag: B(VOID) }, () => g.loft([ring(1.52, 0.1, 0.4), ring(3.1, 0.1, 0.3)]));
  }
  const lampPost = (x, z, dir, h = 1.75) => { // arm over the road
    g.set({ color: '#1c1816', tag: B(BODY, 128, 100) }, () => { g.cyl(0.085, 0.05, 0.22, { sides: 5, x, z, y: 0.18 }); g.pipe([[x, 0.3, z], [x, h, z], [x, h + 0.17, z + dir * 0.2], [x, h + 0.17, z + dir * 0.62]], 0.032, { sides: 4 }); g.box([0.12, 0.05, 0.32], { x, y: h + 0.13, z: z + dir * 0.7 }); });
    g.set({ tag: B(LAMP, 0, 190) }, () => g.box([0.09, 0.055, 0.24], { x, y: h + 0.075, z: z + dir * 0.7, bottom: true }));
  };
  for (const T of towers) {
    const { x, z, wU, dU, id } = T.k; if (id === 'ENTER') continue;
    const n = max(1, round(wU / 1.4));
    for (let i = 0; i < n; i++) { const c = x + ((i + 0.5) / n - 0.5) * wU * 10; lampPost(c + 2.6, z + 3.95, 1); lampPost(c - 2.6, z - 3.95, -1); }
    for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) for (const o of [0.35, 0.8]) g.set({ color: '#1c1816', tag: B(BODY, 128, 110) }, () => g.cyl(0.05, 0.045, 0.34, { sides: 5, x: x + a * (wU * 5 - 1.15 - o), z: z + b * 3.9, y: 0.18 }));
  }
  // zebra crossings at the alleys, dashes along the avenues; just above the film of water that the look lays over the road
  const MARK = 0.1;
  g.set({ color: '#a89b88', tag: B(BODY, 128, 120) }, () => {
    for (const [zi, row] of [[-15, 0], [-5, 1], [5, 2], [15, 3]]) {
      const ks = KEYS.filter((k) => k.row === row && !k.iso);
      ks.slice(1).forEach((k, i) => { if ((i + row) % 2) return; const x = k.x - k.wU * 5; for (let q = 0; q < 6; q++) { const z = zi - 0.8 + q * 0.32; if (x < 74) g.face([[x - 0.62, MARK, z + 0.09], [x + 0.62, MARK, z + 0.09], [x + 0.62, MARK, z - 0.09], [x - 0.62, MARK, z - 0.09]]); } });
      for (let x = -73; x < 73; x += 1.9) g.face([[x, MARK, zi + 0.03], [x + 0.75, MARK, zi + 0.03], [x + 0.75, MARK, zi - 0.03], [x, MARK, zi - 0.03]]);
    }
  });
  g.warp = null;
}
// Cables between two towers: every point knows how much of each tower's motion it follows
function buildCables(g, by) {
  const span = (A, ja, xa, ya, Bt, jb, xb, yb, sag, bulbs = 0) => {
    const P = by[A].wall(ja)(xa, ya, 0.05), Q = by[Bt].wall(jb)(xb, yb, 0.05), n = 9, L = (k) => [lerp(P[0], Q[0], k), lerp(P[1], Q[1], k) - sag * 4 * k * (1 - k), lerp(P[2], Q[2], k)];
    const M = (p) => [p[0], p[1], p[2], p[0], 1, by[A].k.z]; // inside a keycap on the board
    const tag = [by[A].i, WIRE, by[Bt].i, 0], w = (k) => [k, 0, 0], q = 0.028;
    g.set({ color: '#14110f', tag }, () => {
      for (let i = 0; i < n; i++) {
        const k0 = i / n, k1 = (i + 1) / n, a = L(k0), b = L(k1), dx = b[2] - a[2], dz = a[0] - b[0], l = hypot(dx, dz) || 1, s = [(dx / l) * q, (dz / l) * q];
        const c = (p) => [[p[0] - s[0], p[1] - q * 0.6, p[2] - s[1]], [p[0] + s[0], p[1] - q * 0.6, p[2] + s[1]], [p[0], p[1] + q, p[2]]].map(M), r0 = c(a), r1 = c(b);
        for (let m = 0; m < 3; m++) { const o = (m + 1) % 3; g.face([r0[m], r0[o], r1[o], r1[m]], { win: [w(k0), w(k0), w(k1), w(k1)] }); g.face([r0[m], r1[m], r1[o], r0[o]], { win: [w(k0), w(k1), w(k1), w(k0)] }); }
      }
    });
    for (let i = 1; i <= bulbs; i++) { // string of lights
      const k = i / (bulbs + 1), p = L(k), r = 0.06, y = p[1] - 0.11, v = [[p[0] + r, y, p[2]], [p[0], y, p[2] - r], [p[0] - r, y, p[2]], [p[0], y, p[2] + r]].map(M), up = M([p[0], y + r * 1.1, p[2]]), dn = M([p[0], y - r * 1.4, p[2]]);
      g.set({ tag: [by[A].i, WIRE, by[Bt].i, 90] }, () => { for (let m = 0; m < 4; m++) { const o = (m + 1) % 4; g.face([v[m], v[o], up], { win: Array(3).fill(w(k)) }); g.face([v[o], v[m], dn], { win: Array(3).fill(w(k)) }); } });
    }
  };
  // south faces are side 0, north faces side 4. The avenue at z = -5 is the canyon of S3: everything hangs above 7.2
  span('Y', 0, 1, 8.6, 'H', 4, 2, 8.2, 0.7, 9); span('T', 0, 3.4, 8.9, 'G', 4, 1.2, 7.8, 0.6); span('T', 0, 1, 7.9, 'G', 4, 3.6, 8.6, 0.55, 9);
  span('U', 0, 3, 9.8, 'J', 4, 3, 9.4, 0.6); span('R', 0, 4, 9.6, 'F', 4, 1, 8.9, 0.6, 9); span('E', 0, 1.2, 9.4, 'D', 4, 3.8, 8.6, 0.8); span('W', 0, 2, 9.4, 'S', 4, 2, 9.6, 0.8, 9);
  span('Q', 0, 2, 9, 'A', 4, 2.5, 9.4, 0.8); span('I', 0, 2, 10.6, 'K', 4, 2, 10, 0.7, 9); span('O', 0, 2, 9.2, 'L', 4, 2.4, 9.8, 0.7);
  // over the other avenues
  span('C', 4, 2, 9.5, 'F', 0, 1, 9.2, 0.8, 9); span('X', 4, 2, 10, 'D', 0, 2, 9.6, 0.8); span('B', 4, 2, 8.6, 'G', 0, 3, 8.8, 0.7, 9); span('N', 4, 2, 8.4, 'H', 0, 3, 9.6, 0.8);
  span('4', 0, 2, 10, 'E', 4, 2, 10.4, 0.9); span('6', 0, 2, 10.6, 'Y', 4, 2, 9.8, 0.9, 9); span('hash', 0, 2, 7.6, 'slash', 4, 1, 8, 0.7);
}

// ---------------------------------------------------------------- the keyboard case
function buildCase(g) {
  const { w, d } = BOARD, bot = DESK_Y + 0.05, F = (m, y, c) => rectProfile(w - 2 * m, d - 2 * m, c).map(([x, z]) => [x, y, z, x, y, z]);
  const L = (list) => g.loft(list.map(([m, y, c]) => F(m, y, c)));
  g.set({ color: '#201c1b', tag: [STREET, BODY, 128, 120] }, () => {
    L([[1.1, bot, 3.4], [0.35, bot + 0.45, 3.8], [0.35, bot + 1.15, 3.8], [0.5, bot + 1.2, 3.7]]); // lower shell
    g.set({ color: '#0b0a0a' }, () => L([[0.5, bot + 1.2, 3.7], [0.5, bot + 1.34, 3.7]])); // seam
    L([[0.5, bot + 1.34, 3.7], [0.1, bot + 1.42, 4.0], [0, bot + 1.6, 4.0], [0, 0.32, 4.0], [0.55, 0.85, 3.7], [2.55, 0.85, 2.6], [2.8, 0.6, 2.5], [2.8, -0.4, 2.5]]);
  });
  g.set({ color: '#161312', tag: [STREET, BODY, 128, 140] }, () => g.face(F(2.8, -0.4, 2.5)));
}

// ---------------------------------------------------------------- cars
const CARS = 46, PAINTS = ['#2b2725', '#3b2a24', '#8d8171', '#1d1c1e', '#5a5048', '#4a1a19', '#6e665d'];
function carGeometry() {
  const g = new Hard({ color: '#ffffff', tag: [CAR, BODY, 128, 90] }), L = 1.16, W = 0.5; // drives towards +x
  const sec = (x, w, y0, y1) => [[x, y0, w / 2], [x, y0, -w / 2], [x, y1, -w / 2], [x, y1, w / 2]];
  // body: bumper, bonnet, waist, boot
  g.loft([sec(-L / 2, W * 0.9, 0.1, 0.25), sec(-L * 0.4, W, 0.07, 0.27), sec(L * 0.36, W, 0.07, 0.25), sec(L / 2, W * 0.86, 0.1, 0.2)].map((r) => r.reverse()), { bottom: true, top: true });
  const roof = (y, x0, x1, w) => [[x0, y, w / 2], [x1, y, w / 2], [x1, y, -w / 2], [x0, y, -w / 2]];
  g.set({ color: '#0b0b0d', tag: [CAR, BODY, 128, 40] }, () => g.loft([roof(0.25, -L * 0.36, L * 0.2, W * 0.92), roof(0.405, -L * 0.24, L * 0.05, W * 0.74)]));
  g.set({ tag: [CAR, BODY, 128, 80] }, () => g.loft([roof(0.405, -L * 0.245, L * 0.055, W * 0.76), roof(0.425, -L * 0.23, L * 0.04, W * 0.7)], { top: true }));
  g.set({ color: '#050505', tag: [CAR, BODY, 128, 0] }, () => { for (const x of [-L * 0.29, L * 0.28]) for (const z of [-1, 1]) { const o = (a) => [x + cos(a) * 0.1, 0.1 + sin(a) * 0.1, z * W * 0.51], p = [...Array(8)].map((_, i) => o((i / 8) * TAU)); g.face(z > 0 ? p : p.reverse()); } });
  for (const z of [-1, 1]) {
    const q = (x, y0, y1, a, b) => (x > 0 ? [[x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b]] : [[x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a]]), a = z > 0 ? 0.09 : -0.2, b = z > 0 ? 0.2 : -0.09;
    g.set({ tag: [CAR, HEAD, 0, 0] }, () => g.face(q(L / 2 + 0.004, 0.13, 0.19, a, b)));
    g.set({ tag: [CAR, TAIL, 0, 0] }, () => g.face(q(-L / 2 - 0.004, 0.17, 0.23, a, b)));
  }
  return g;
}
// Traffic is dealt anew for every take: cuts hide it, and no car ends up under a paw that stands still
function dealCars() {
  const lanes = [-15, -5, 5, 15];
  return SHOTS.map((shot) => {
    const take = SHOTS.filter((s) => takeOf(s.id) === takeOf(shot.id)), start = take[0].start, end = Math.min(take[take.length - 1].end, Math.max(23, take[0].end));
    const r = rng(SHOTS.indexOf(take[0]) * 131 + 17), mid = (start + end) / 2, half = (end - start) / 2, feet = [];
    for (let t = start; t < end; t += 0.1) { const p = poseAt(t)?.paws || {}; for (const q of Object.values(p)) if (q && q[1] < 3) feet.push(q); }
    const cars = [];
    for (let i = 0, guard = 0; i < CARS && guard < 2000; guard++) {
      const parked = r() < 0.4, z0 = lanes[floor(r() * 4)], dir = r() < 0.5 ? 1 : -1, x = lerp(-72, 72, r()), v = parked ? 0 : dir * lerp(1.6, 4.2, r()), z = z0 + dir * (parked ? 0.72 : 0.38);
      const reach = abs(v) * half + 1.2;
      if (abs(x) + reach > 74 || feet.some((f) => abs(f[2] - z) < 4 && abs(f[0] - x) < reach + 5)) continue;
      if (cars.some((c) => abs(c.z - z) < 0.3 && abs(c.x - x) < 1.6 + (abs(c.v - v)) * half)) continue;
      cars.push({ x, z, dir, v, mid, parked, paint: floor(r() * PAINTS.length), jit: r() }); i++;
    }
    return cars;
  });
}
// S3: one driver drives up to the paw that blocks the avenue, brakes, and backs off in a hurry as soon as it lifts
const joke = (t) => {
  const stop = -30.2, v = 8, t1 = 5.6, T = 0.7, t0 = t1 - T, d = v * T * 0.5; // constant braking from t0 to t1
  const x = t < t0 ? stop + d + v * (t0 - t) : t < t1 ? stop + (d * (t1 - t) ** 2) / T ** 2 : stop;
  const r = max(0, t - 5.76), back = min(8 * r * r, 5.2 * r), nose = t < t0 ? 0 : t < t1 ? ss(0, 0.2, t - t0) : exp(-(t - t1) * 7) * cos((t - t1) * 20);
  return { x: x + back, yaw: sin(r * 8) * 0.13 * min(1, r * 4), brake: t > t0 && r === 0 ? 1 : 0, reverse: r > 0 ? 1 : 0, dive: nose * 0.07 };
};

// ---------------------------------------------------------------- shader
// On the desk the same skin wears other colours: ivory caps, taupe modifiers, a scarlet ENTER, dark legends
const lin = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const MODS = ['tick', 'back', 'tab', 'caps', 'lshift', 'rshift', 'lctrl', 'lwin', 'lalt', 'ralt', 'rwin', 'menu', 'rctrl'];
const GLSL = /* glsl */`
#define SCARLET vec3(.533, .006, .0137)
const float MOD[64] = float[64](${[...Array(64)].map((_, i) => (KEYS[i] && MODS.includes(KEYS[i].id) ? '1.' : '0.')).join(',')});
vec3 capColor(int k) { return k == ${IDX.ENTER} ? ${lin('#B3121D')} : mix(${lin('#E9DFCD')}, ${lin('#A3937F')}, MOD[k]); }
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
const VPARS = /* glsl */`
attribute vec3 aMorph, aWin; attribute vec4 aTag; attribute vec4 aCar;
uniform vec4 uKA[64], uKB[64], uShock[5]; uniform float uC, uT;
flat varying vec4 vTag, vKB; varying vec3 vWin, vW;
// GLSL twin of rippleHeight() in timeline.js
float ripple(vec2 p) {
  float h = 0.;
  for (int i = 0; i < 5; i++) {
    float a = uShock[i].z; if (a <= 0. || a > 3.2) continue;
    float d = distance(p, uShock[i].xy), q = (d - a * (i == 4 ? ${SHOCK_SPEED.toFixed(1)} : 46.)) / (3.2 + a * 2.);
    h += uShock[i].w * 1.5 * exp(-q * q) * cos(q * 2.4) * exp(-a * 1.5) * clamp(d / 5., 0., 1.);
  }
  return h;
}
vec3 cityPos() {
  int k = int(aTag.x + .5), kind = int(aTag.y + .5);
  if (k == ${CAR}) return position; // placed by its instance matrix
  if (k > 63) { vec3 p = mix(aMorph, position, uC); if (position != aMorph) p.y += ripple(p.xz) * uC; return p; }
  vec4 A = uKA[k];
  vec3 p = vec3(mix(aMorph.x, position.x, A.y), mix(aMorph.y, position.y, A.z) + A.x, mix(aMorph.z, position.z, A.y));
  if (kind == ${WIRE}) p.y += (uKA[int(aTag.z + .5)].x - A.x) * aWin.x + sin(aWin.x * 3.1416) * (uKB[k].w + uKB[int(aTag.z + .5)].w) * .5;
  if (kind == ${PAINT}) { float s = uKB[k].z; p.xz = mix(aWin.xy, p.xz, s); p.y -= (1. - smoothstep(0., .3, s)) * .6; }
  return p;
}`;
const FPARS = GLSL + /* glsl */`
flat varying vec4 vTag, vKB; varying vec3 vWin, vW; uniform float uC, uT; uniform vec4 uHit;`;
const FCOLOR = /* glsl */`
int kind = int(vTag.y + .5); vec3 cEmit = vec3(0.); float cRough = .86, cMetal = 0., cTilt = 0.; vec2 cSeed = vec2(0.);
int key = int(vTag.x + .5); float desk = key < 64 ? 1. - smoothstep(.35, .92, uC) : 0., night = smoothstep(.5, .96, uC); // the lights go out before the towers are gone
if (kind == ${BODY}) { diffuseColor.rgb *= mix(1., vTag.z / 128., uC); if (vTag.w > 0.) cRough = vTag.w / 255.; diffuseColor.rgb = mix(diffuseColor.rgb, capColor(key & 63), desk); cRough = mix(cRough, .55, desk); }
else if (kind == ${GLASS}) {
  float cols = vTag.z, u = vWin.x / vWin.y + cols * .5, v = vWin.z, edge = floor((v + 8.) / 64.); v -= edge * 64.;
  vec2 cell = floor(vec2(u, v)), f = vec2(u, v) - cell; cSeed = cell + vec2(vTag.x * 7.3 + edge * 31., vTag.x * 3.1);
  float a = h12(cSeed), b = h12(cSeed + 17.7), c = h12(cSeed + 41.3), d = h12(cSeed + 9.1);
  float on = step(a, vTag.w / 255.), level = mix(.34, 2.3, c * c) * mix(.55, 1.15, f.y);
  if (d > .7) level *= mix(1., .16, step(mix(.25, .8, b), f.y)); // a blind, half drawn
  vec3 warm = mix(vec3(1., .40, .10), vec3(1., .70, .36), b);
  if (v < 0.) { on = 1.; level = 1.5 * mix(1.1, .35, smoothstep(-2.4, 0., v)); warm = vec3(1., .56, .22); } // lobby
  cEmit = warm * level * on * night;
  cEmit = mix(cEmit, SCARLET * mix(2.5, 9., c), clamp(vKB.x, 0., 1.) * uC);
  diffuseColor.rgb = mix(mix(diffuseColor.rgb, capColor(key & 63), desk), vec3(.010, .009, .010), smoothstep(.35, .8, uC)); cRough = mix(.55, .2, night); cTilt = night;
}
else if (kind == ${LEGEND}) { cEmit = diffuseColor.rgb * .05 * uC * (1. - smoothstep(.04, .12, vKB.y)) + SCARLET * vKB.y * mix(1.6, 5., uC); diffuseColor.rgb = mix(mix(diffuseColor.rgb * .8, vec3(.012, .010, .010), desk), SCARLET * mix(1., .6, uC), smoothstep(.04, .12, vKB.y)); cRough = .6; }
else if (kind == ${LAMP}) { diffuseColor.rgb = vec3(.02); cEmit = (vTag.z < .5 ? vec3(1., .50, .17) : vec3(1., .74, .44)) * vTag.w / 24. * night; }
else if (kind == ${BEACON}) { diffuseColor.rgb = vec3(.05, .003, .004); cEmit = SCARLET * (.6 + 11. * pow(.5 + .5 * sin(uT * 3.4 + vTag.z * .0246), 6.)) * night; }
else if (kind == ${PAINT}) { cRough = .14; }
else if (kind == ${SEAM}) { diffuseColor.rgb = mix(vec3(.004), capColor(key & 63), desk); cEmit = SCARLET * (vKB.x * 14. + vKB.y * .7) * night; }
else if (kind == ${SIGN}) { diffuseColor.rgb = mix(diffuseColor.rgb * .25, vec3(.012, .010, .010), desk); cRough = .5; }
else if (kind == ${WIRE}) { cRough = .7; if (vTag.w > 0.) cEmit = vec3(1., .52, .17) * 2.4 * night; }
else if (kind == ${VOID}) { diffuseColor.rgb = vec3(.002); cRough = 1.; }
else if (kind == ${HEAD}) { diffuseColor.rgb = vec3(.1); cEmit = vec3(1., .80, .55) * 5. * vKB.x; }
else if (kind == ${TAIL}) { diffuseColor.rgb = vec3(.05, .004, .004); cEmit = SCARLET * (.8 + 9. * vKB.y) * vKB.x + vec3(1., .9, .75) * vKB.z * 1.6; }`;
const FEMIT = /* glsl */`
if (kind == ${BODY}) { // street light on the lower walls, and the red light from the windows of the tower that has just been hit
  vec3 q = vec3(uHit.x, clamp(vW.y, 0., 9.), uHit.y) - vW; float d2 = dot(q, q), lam = max(dot(inverseTransformDirection(normal, viewMatrix), q) / sqrt(d2), 0.);
  cEmit += diffuseColor.rgb * (vec3(1., .47, .16) * 1.15 * exp(-max(vW.y, 0.) * .42) * uC + SCARLET * uHit.z * 26. * (.08 + .92 * lam) / (4. + d2));
}
if (kind == ${SIGN}) { // only the faces shine, the sides catch a little of it
  float hot = smoothstep(.45, 1.1, vKB.y);
  cEmit = mix(vec3(1., .72, .42) * .6, SCARLET * (3. + 5. * vKB.y), hot) * mix(.16, 1., smoothstep(.55, .9, inverseTransformDirection(normal, viewMatrix).x)) * night;
}
totalEmissiveRadiance += cEmit;`;
const FAO = /* glsl */`
float cAO = mix(mix(.30, 1., smoothstep(-.5, 5.6, vW.y)), 1., uC); // in the city the look darkens the canyons itself
reflectedLight.indirectDiffuse *= cAO; reflectedLight.indirectSpecular *= cAO;`;

// Adds code to a material of the look, on top of whatever the look already patches in
function patch(m, name, uniforms, { vpars = '', vnormal = '', vbegin = '', fpars = '', fcolor = '', frough = '', fnormal = '', femit = '', fao = '', fout = '' }) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = function (s, r) {
    prev.call(this, s, r);
    Object.assign(s.uniforms, uniforms);
    const put = (k, chunk, code, before) => { if (!code) return; const at = `#include <${chunk}>`; if (!s[k].includes(at)) console.warn(`city: <${chunk}> not found in ${name}`); s[k] = s[k].replace(at, before ? `${code}\n${at}` : `${at}\n${code}`); };
    put('vertexShader', 'common', vpars); put('vertexShader', 'begin_vertex', vbegin);
    put('fragmentShader', 'common', fpars); put('fragmentShader', 'color_fragment', fcolor); put('fragmentShader', 'metalnessmap_fragment', frough);
    put('fragmentShader', 'normal_fragment_maps', fnormal); put('fragmentShader', 'emissivemap_fragment', femit); put('fragmentShader', 'aomap_fragment', fao, true); put('fragmentShader', 'opaque_fragment', fout, true);
  };
  m.customProgramCacheKey = () => `${key}|city-${name}`;
  return m;
}

// ---------------------------------------------------------------- assembly
export function createCity(ctx) {
  const group = new THREE.Group(); group.name = 'city';
  const N = KEYS.length, A = new Float32Array(256), B = new Float32Array(256), S = new Float32Array(20);
  const U = { uKA: { value: A }, uKB: { value: B }, uShock: { value: S }, uC: { value: 1 }, uT: { value: 0 }, uHit: { value: new THREE.Vector4() }, uPulse: { value: 0 } };
  const vbegin = 'transformed = cityPos(); vTag = aTag; vWin = aWin; vKB = int(aTag.x + .5) < 64 ? uKB[int(aTag.x + .5)] : aCar;';
  const world = '#ifdef USE_INSTANCING\nvW = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;\n#else\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;\n#endif';
  const mat = patch(ctx.look.mat({ color: '#ffffff', roughness: 0.86, vertexColors: true }), 'body', U, {
    vpars: VPARS, vbegin: `${vbegin}\n${world}`, fpars: FPARS, fcolor: FCOLOR, frough: 'roughnessFactor = cRough; metalnessFactor = cMetal;',
    fnormal: 'if (cTilt > 0.) normal = normalize(normal + (vec3(h12(cSeed + 3.), h12(cSeed + 5.), h12(cSeed + 7.)) - .5) * .09 * cTilt);', femit: FEMIT, fao: FAO,
  });
  const depth = patch(new THREE.MeshDepthMaterial(), 'depth', U, { vpars: VPARS, vbegin });
  const add = (geo, name, shadow = true) => {
    const m = new THREE.Mesh(geo, mat); m.name = name; m.customDepthMaterial = depth;
    m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m;
  };

  const towers = KEYS.map((k) => new Tower(k)), by = Object.fromEntries(towers.map((T) => [T.k.id, T]));
  const near = new Set(['V', 'B', 'N', 'E', 'R', 'T', 'Y', 'U', 'G', 'H', 'J', 'F', 'D', 'W', 'S']);
  const g = new Hard();
  for (const T of towers) {
    if (T.k.iso) { buildEnter(g, T); continue; }
    buildTower(g, T, (P) => near.has(T.k.id) || P.j !== 4);
    buildRoof(g, T, ['B', 'N', 'hash', 'rbr'].includes(T.k.id));
    if (T.opt.escape !== undefined) buildEscape(g, T, T.opt.escape);
  }
  // life on the walls of the canyon
  for (const [id, j, n] of [['T', 0, 3], ['Y', 0, 0], ['U', 0, 4], ['R', 0, 3], ['G', 4, 2], ['J', 4, 4], ['F', 4, 4], ['D', 4, 2], ['W', 0, 4], ['S', 4, 3], ['V', 2, 0], ['C', 2, 3], ['D', 2, 3], ['B', 2, 2]]) buildClutter(g, by[id], j, n);
  [['T', 0, 0.5, 4.6, 7.4], ['Y', 0, 4.4, 3.2, 6.8], ['G', 4, 0.6, 3.4, 6.6], ['H', 4, 4.2, 4.4, 8.2], ['F', 4, 4.3, 3.0, 6.2], ['R', 0, 0.6, 3.6, 7.4], ['D', 4, 0.6, 4.4, 7.6], ['W', 0, 4.3, 3.6, 7.2], ['U', 0, 4.4, 4.6, 7.8], ['J', 4, 0.5, 3.6, 6.4], ['S', 4, 4.2, 5, 8.6], ['Q', 0, 0.6, 4, 7.4], ['A', 4, 4.2, 4.2, 7.6]]
    .forEach(([id, j, x, y0, y1], q) => buildSign(g, by[id], j, x, y0, y1, q + 3));
  for (const id in PAWS) pawPrint(g, by[id]);
  buildCables(g, by);
  add(g.geometry(), 'towers');

  const st = new Hard();
  buildStreet(st, towers); buildCase(st);
  add(st.geometry(), 'street', false);

  const cg = carGeometry(), deals = dealCars(), cars = new THREE.InstancedMesh(cg.geometry({ plain: false }), mat, CARS + 1);
  const state = new THREE.InstancedBufferAttribute(new Float32Array((CARS + 1) * 4), 4);
  cars.geometry.setAttribute('aCar', state); cars.frustumCulled = false; cars.receiveShadow = true; cars.castShadow = false; cars.name = 'cars';
  cars.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array((CARS + 1) * 3), 3);
  group.add(cars);

  const emblem = createEmblem(ctx, U); group.add(emblem);
  group.userData.triangles = { towers: g.triangles, street: st.triangles, cars: cg.triangles * (CARS + 1) };

  const flash = (a) => (a < 0 ? 0 : a < 0.03 ? a / 0.03 : 1 - ss(0.12, 0.42, a));
  const tmp = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color() };
  // Cars ride on the ring waves and are thrown up by the front
  const hop = (x, z, t, seed) => {
    let y = 0, roll = 0, pitch = 0;
    for (const s of SHOCKS) {
      const d = hypot(x - s.x, z - s.z), a = t - s.t0 - d / s.speed; if (a < 0 || a > 1.4 || d > 70) continue;
      const v = s.amp * 7.5 * exp(-d * 0.035), g0 = 30, T = (2 * v) / g0, k = seed - 0.5;
      let b = a, w = v; for (let i = 0; i < 3 && b > (2 * w) / g0; i++) { b -= (2 * w) / g0; w *= 0.38; }
      if (b < (2 * w) / g0) y += w * b - (g0 / 2) * b * b;
      const e = exp(-a * 4.5) * min(1, v / 4); roll += sin(a * 21) * e * 0.5 * k; pitch += sin(a * 17 + k) * e * 0.3;
    }
    return [y, roll, pitch];
  };
  const place = (i, x, y, z, yaw, pitch, roll, c, lights) => {
    tmp.m.compose(tmp.p.set(x, y, z), tmp.q.setFromEuler(tmp.e.set(roll, yaw, pitch, 'YZX')), tmp.s.setScalar(max(1e-4, c)));
    cars.setMatrixAt(i, tmp.m); state.setXYZW(i, ...lights, 0);
  };

  function update(t) {
    const c = cityness(t), up = PRESS.ENTER.down;
    U.uC.value = c; U.uT.value = t;
    SHOCKS.forEach((s, i) => S.set([s.x, s.z, t - s.t0, s.amp], i * 4));
    U.uPulse.value = ss(15.7, 16.0, t) * emblemHeat(t) * (0.9 + 0.1 * sin(t * 8.5)) * lerp(1, 0.75, 1 - c) + flash(t - up) * 2.5;
    let hit = [0, 0, 0];
    KEYS.forEach((k, i) => {
      const s = keyState(k.id, t), p = PRESS[k.id], hc = cityHeight(k.id), e = KEY_BY_ID.ENTER;
      const wave = t - up - 0.08 - hypot(k.x - e.x, k.z - e.z) / SHOCK_SPEED, own = p ? t - p.down : -1;
      const f = max(flash(own), k.id === 'ENTER' ? 0 : flash(wave));
      if (p && own >= 0 && flash(own) > hit[2]) hit = [k.x, k.z, flash(own) * p.amp];
      const glow = k.id in PRESS && k.id !== 'ENTER' ? max(own < 0 ? 0 : clamp(own / 0.05) * exp(-own / 2.2), wave < 0 ? 0 : clamp(wave / 0.05) * lerp(0.16, 1, exp(-wave / 1.6))) : 0;
      let jolt = 0; for (const q of SHOCKS) { const a = t - q.t0 - hypot(k.x - q.x, k.z - q.z) / q.speed; if (a > 0 && a < 2.5) jolt += q.amp * exp(-a * 3.2) * sin(a * 16) * exp(-hypot(k.x - q.x, k.z - q.z) * 0.02) * 0.9; }
      A.set([s.y, (s.base - KEY.board.base) / (KEY.city.base - KEY.board.base), (s.h - HB) / (hc - HB), s.press], i * 4);
      B.set([f, k.id === 'ENTER' ? U.uPulse.value : glow, own > 0.02 ? 1 : 0, jolt], i * 4);
    });
    U.uHit.value.set(...hit, 0);

    const E = by.ENTER, sE = keyState('ENTER', t), k = E.k, a = lerp(0, 1.19, c), size = lerp(8.7, 10.8, c); // turns upright for the camera of S7
    emblem.position.set(k.x + 1.25, lerp(HB - 0.36, E.deck + 0.03, (sE.h - HB) / (E.h - HB)) + sE.y, k.z + lerp(-1.6, 0.5, c));
    emblem.rotation.set(0, a, 0); emblem.scale.set(size, 1, size);

    // traffic
    const si = SHOTS.findIndex((s) => t < s.end), deal = deals[si < 0 ? SHOTS.length - 1 : si];
    cars.visible = c > 0.02;
    if (cars.visible) {
      for (let i = 0; i <= CARS; i++) {
        const q = deal[i], j = i === CARS && t > 4.7 && t < 7.2 ? joke(t) : null;
        if (!q && !j) { place(i, 0, -50, 0, 0, 0, 0, 0, [0, 0, 0]); continue; }
        const x = j ? j.x : q.x + q.v * (t - q.mid), z = j ? -5.42 : q.z, [y, roll, pitch] = hop(x, z, t, j ? 0.8 : q.jit);
        const dir = j ? -1 : q.dir, lift = rippleHeight(x, z, t) * c;
        place(i, x, 0.07 + lift + y - (1 - c), z, dir > 0 ? 0 : PI + (j ? j.yaw : 0), pitch + (j ? -j.dive : 0), roll, c, j ? [1, j.brake, j.reverse] : [q.parked ? (q.jit > 0.7 ? 1 : 0.06) : 1, 0, 0]);
        tmp.c.set(j ? '#a3937c' : PAINTS[q.paint]); cars.instanceColor.setXYZ(i, tmp.c.r, tmp.c.g, tmp.c.b);
      }
      cars.instanceMatrix.needsUpdate = state.needsUpdate = cars.instanceColor.needsUpdate = true;
    }
  }
  update(0);
  return { group, update };
}
