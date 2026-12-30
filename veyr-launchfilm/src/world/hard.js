// Hard-surface modelling kit. Real low-poly geometry, collected face by face into ONE merged buffer.
//
//   const g = new Hard({ color: '#3a322e' });
//   g.box([8, 3, 5], { chamfer: 0.4, bevel: 0.3 });                     // stands on y = 0
//   g.at([10, 0, 0], () => g.mast(9, { w: 1.2 }), { ry: 0.3 });         // nested transforms
//   g.set({ color: '#c7ccd1' }, () => g.pipe([[0, 0, 0], [0, 4, 0], [3, 4, 0]], 0.3));
//   const wall = quadPatch([-4, 0, 2], [4, 0, 2], [3, 9, 2], [-3, 9, 2]); // work ON a surface
//   g.plate(wall, 1, 3, 1, 4, 0, -0.4, { bevel: 0.1 });                 // d1 < d0 is an inset, d1 > d0 a raised plate
//   g.ribs(wall, { n: 5, w: 0.3, d1: 0.3 });  g.vent(wall, 4, 7, 1, 3);  g.panels(wall, { cols: 4, rows: 6 });
//   mesh = new THREE.Mesh(g.geometry(), look.mat({ color: '#fff', vertexColors: true }));
//
// Conventions
// - y up, every part stands on y = 0 of its own frame and is centred in x and z.
// - Outlines ("profiles") are lists of [x, z], counter-clockwise seen from above. Faces are counter-clockwise seen from outside.
// - A point is [x, y, z] and goes through the transform stack, or [x, y, z, bx, by, bz]: already in final space, with the
//   position of the same point in a second state of the model. That one ends up in the attribute `aMorph` (see city.js).
// - `tag` (4 bytes) and `win` (3 floats per corner) are free channels for your own shader: attributes `aTag` and `aWin`.
import * as THREE from 'three';

const { PI, cos, sin, tan, hypot, max, min, abs, round, floor } = Math, TAU = PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;
const mixP = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const rgb = (c) => (Array.isArray(c) ? c : new THREE.Color(c).toArray());
const hash = (n) => { const s = sin(n * 12.9898 + 4.1414) * 43758.5453; return s - floor(s); };

// ---------------------------------------------------------------- profiles
export const rectProfile = (w, d, c = 0) => {
  const x = w / 2, z = d / 2;
  return c > 0 ? [[-x + c, z], [x - c, z], [x, z - c], [x, -z + c], [x - c, -z], [-x + c, -z], [-x, -z + c], [-x, z - c]] : [[-x, z], [x, z], [x, -z], [-x, -z]];
};
export const ngonProfile = (n, r, a0 = PI / n) => [...Array(n)].map((_, i) => [cos(a0 + (i / n) * TAU) * r, -sin(a0 + (i / n) * TAU) * r]);
// Every edge moves inwards by d (negative = outwards), corners stay mitred
export function insetProfile(p, d) {
  const n = p.length, N = p.map((a, i) => { const b = p[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  return p.map((a, i) => { const u = N[(i + n - 1) % n], v = N[i], k = d / max(0.2, 1 + u[0] * v[0] + u[1] * v[1]); return [a[0] - (u[0] + v[0]) * k, a[1] - (u[1] + v[1]) * k]; });
}

// ---------------------------------------------------------------- patches: a wall as a sheet of paper
// P(x, y, d): x and y in units along the width and the height, d = distance along the outward normal
export function quadPatch(bl, br, tr, tl) {
  const w = (hypot(...sub(br, bl)) + hypot(...sub(tr, tl))) / 2, h = (hypot(...sub(tl, bl)) + hypot(...sub(tr, br))) / 2;
  const n = norm(cross(sub(tr, bl), sub(tl, br)));
  const P = (x, y, d = 0) => add(mixP(mixP(bl, br, x / w), mixP(tl, tr, x / w), y / h), n, d);
  return Object.assign(P, { w, h });
}

export class Hard {
  constructor({ color = '#888888', warp = null, tone = 0, tag = [0, 0, 0, 0] } = {}) {
    this.pos = []; this.mor = []; this.nor = []; this.col = []; this.tags = []; this.wins = []; this.idx = [];
    this.count = 0; this.faces = 0; this.m = null; this.warp = warp;
    this.s = { color: rgb(color), ao: 1, tone, tag };
  }

  // ---- state: colour, ao (0..1, baked into the colour), tone (random brightness per face), tag
  set(state, fn) {
    const old = this.s;
    this.s = { ...old, ...state };
    if (state.color) this.s.color = rgb(state.color);
    fn(this); this.s = old;
    return this;
  }
  // ---- transform: move to p, turn (rx, ry, rz in radians), scale
  at(p, fn, { rx = 0, ry = 0, rz = 0, scale = 1 } = {}) {
    const old = this.m, s = Array.isArray(scale) ? scale : [scale, scale, scale];
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(...s));
    this.m = old ? old.clone().multiply(m) : m;
    fn(this); this.m = old;
    return this;
  }
  point(p) {
    if (p.length > 3) return p;
    let [x, y, z] = p;
    if (this.m) { const e = this.m.elements; [x, y, z] = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; }
    return this.warp ? this.warp(x, y, z) : [x, y, z];
  }

  // ---- the one primitive: a convex face
  face(points, { win, ao } = {}) {
    const q = points.map((p) => this.point(p)), n = q.length;
    const normal = (o) => { // Newell
      let x = 0, y = 0, z = 0;
      for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x += (a[o + 1] - b[o + 1]) * (a[o + 2] + b[o + 2]); y += (a[o + 2] - b[o + 2]) * (a[o] + b[o]); z += (a[o] - b[o]) * (a[o + 1] + b[o + 1]); }
      const l = hypot(x, y, z);
      return l < 1e-7 ? null : [x / l, y / l, z / l];
    };
    const N = normal(0) || (q[0].length > 3 && normal(3));
    if (!N) return this;
    const { color, tone, tag } = this.s, k = this.s.ao * (1 + tone * (hash(this.faces++) * 2 - 1));
    q.forEach((p, i) => {
      const a = k * (ao ? ao[i] : 1);
      this.pos.push(p[0], p[1], p[2]);
      this.mor.push(...(p.length > 3 ? [p[3], p[4], p[5]] : p));
      this.nor.push(...N); this.col.push(color[0] * a, color[1] * a, color[2] * a);
      this.tags.push(...tag); this.wins.push(...(win ? win[i] : [0, 0, 0]));
    });
    for (let i = 2; i < n; i++) this.idx.push(this.count, this.count + i - 1, this.count + i);
    this.count += n;
    return this;
  }
  // Skin between rings with the same number of points, bottom to top
  loft(rings, { closed = true, bottom = false, top = false, win } = {}) {
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1], b = rings[j], n = a.length;
      for (let i = 0; i < (closed ? n : n - 1); i++) { const i1 = (i + 1) % n; this.face([a[i], a[i1], b[i1], b[i]], win ? { win: win(i, j) } : undefined); }
    }
    if (bottom) this.face([...rings[0]].reverse());
    if (top) this.face(rings[rings.length - 1]);
    return this;
  }
  // Fan from a point to a ring: roofs, cones, dishes. The point must see the whole ring.
  fan(ring, p) { ring.forEach((a, i) => this.face([a, ring[(i + 1) % ring.length], p])); return this; }

  // ---- solids
  // steps = [[y, inset], ...] from bottom to top
  tower(profile, steps, { top = true, bottom = false } = {}) {
    return this.loft(steps.map(([y, d]) => (d ? insetProfile(profile, d) : profile).map(([x, z]) => [x, y, z])), { top, bottom });
  }
  // chamfer = vertical edges, bevel = top edge, taper = how much every side leans in
  box([w, h, d], { chamfer = 0, bevel = 0, taper = 0, y = 0, x = 0, z = 0, bottom = false, top = true } = {}) {
    const p = rectProfile(w, d, chamfer).map(([a, b]) => [a + x, b + z]), k = bevel && 1 - bevel / h;
    return this.tower(p, bevel ? [[y, 0], [y + h - bevel, taper * k], [y + h, taper + bevel]] : [[y, 0], [y + h, taper]], { bottom, top });
  }
  cyl(r0, r1, h, { sides = 8, y = 0, x = 0, z = 0, bevel = 0, top = true, bottom = false, a0 } = {}) {
    const ring = (r, yy) => ngonProfile(sides, r, a0).map(([a, b]) => [a + x, yy, b + z]);
    return this.loft([ring(r0, y), ...(bevel ? [ring(lerp(r0, r1, 1 - bevel / h), y + h - bevel)] : []), ring(bevel ? r1 - bevel : r1, y + h)], { top, bottom });
  }
  cone(r, h, { sides = 8, y = 0, x = 0, z = 0, a0 } = {}) { return this.fan(ngonProfile(sides, r, a0).map(([a, b]) => [a + x, y, b + z]), [x, y + h, z]); }
  // Sweep along a path with mitred joints. r = radius or a cross-section [[n, b], ...]
  pipe(path, r, { sides = 6, caps = true, up = [0, 1, 0] } = {}) {
    const sec = Array.isArray(r) ? r : [...Array(sides)].map((_, i) => [cos((i / sides) * TAU + PI / sides) * r, sin((i / sides) * TAU + PI / sides) * r]);
    const dir = path.slice(1).map((p, i) => norm(sub(p, path[i])));
    let N = abs(dot(dir[0], up)) > 0.98 ? [1, 0, 0] : up;
    N = norm(add(N, dir[0], -dot(N, dir[0])));
    const rings = path.map((p, i) => {
      const s = dir[max(0, i - 1)], e = dir[min(dir.length - 1, i)], mitre = norm(add(s, e)), B = cross(s, N);
      const ring = sec.map(([a, b]) => { const o = add([N[0] * a, N[1] * a, N[2] * a], B, b); return add(add(p, o), s, -dot(o, mitre) / dot(s, mitre)); });
      N = add(N, mitre, -2 * dot(N, mitre)); // mirror in the mitre plane carries the section around the bend without twist
      return ring;
    });
    return this.loft(rings, { top: caps, bottom: caps });
  }
  // Straight bar with a rectangular section, w across and h along `up`
  beam(a, b, w, h = w, o = {}) { return this.pipe([a, b], [[-h / 2, w / 2], [-h / 2, -w / 2], [h / 2, -w / 2], [h / 2, w / 2]].reverse(), { caps: false, ...o }); }
  // Lattice girder from a to b: legs, rungs and zigzag. w0/w1 = width at both ends
  truss(a, b, w0, { w1 = w0, bays = 5, legs = 4, r = 0.06 } = {}) {
    const s = norm(sub(b, a)), N0 = abs(s[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N = norm(add(N0, s, -dot(N0, s))), B = cross(s, N);
    const at = (i, k) => { const t = (i / legs) * TAU + PI / legs, q = lerp(w0, w1, k) / 2 / cos(PI / legs); return add(add(mixP(a, b, k), N, cos(t) * q), B, sin(t) * q); };
    const bar = (p, q, m = 1) => this.pipe([p, q], r * m, { sides: 3, caps: false });
    for (let i = 0; i < legs; i++) {
      bar(at(i, 0), at(i, 1), 1.35);
      for (let j = 0; j < bays; j++) { bar(at(i, j / bays), at(i + 1, (j + 1) / bays), 0.8); if (j) bar(at(i, j / bays), at(i + 1, j / bays), 0.8); }
    }
    return this;
  }

  // ---- work on a patch
  // Raised plate (d1 > d0) or inset (d1 < d0). bevel: [x, y] or one number. skip: any of 'lrbtf' (left right bottom top front)
  plate(P, x0, x1, y0, y1, d0, d1, { bevel = 0, skip = '', win } = {}) {
    const [bx, by] = Array.isArray(bevel) ? bevel : [bevel, bevel];
    const o = [P(x0, y0, d0), P(x1, y0, d0), P(x1, y1, d0), P(x0, y1, d0)], f = [P(x0 + bx, y0 + by, d1), P(x1 - bx, y0 + by, d1), P(x1 - bx, y1 - by, d1), P(x0 + bx, y1 - by, d1)];
    if (!skip.includes('f')) this.face(f, { win });
    ['b', 'r', 't', 'l'].forEach((s, i) => { const j = (i + 1) % 4; if (!skip.includes(s)) this.face([o[i], o[j], f[j], f[i]]); });
    return this;
  }
  // Bar over a patch from (x0, y0) to (x1, y1)
  strut(P, x0, y0, x1, y1, w, d0, d1, bevel = 0) {
    const l = hypot(x1 - x0, y1 - y0), a = (x1 - x0) / l, b = (y1 - y0) / l;
    const Q = (x, y, d) => P(x0 + a * x - b * y, y0 + b * x + a * y, d);
    return this.plate(Q, 0, l, -w / 2, w / 2, d0, d1, { bevel: [0, bevel], skip: 'lr' });
  }
  ribs(P, { n = 5, w = 0.3, d0 = 0, d1 = 0.3, y0 = 0, y1 = P.h, x0 = 0, x1 = P.w, bevel = w * 0.25, xs } = {}) {
    for (const x of xs || [...Array(n)].map((_, i) => lerp(x0, x1, (i + 0.5) / n))) this.plate(P, x - w / 2, x + w / 2, y0, y1, d0, d1, { bevel: [bevel, 0], skip: 'b' });
    return this;
  }
  bands(P, { n = 5, h = 0.3, d0 = 0, d1 = 0.2, y0 = 0, y1 = P.h, x0 = 0, x1 = P.w, bevel = 0, ys, skip = 'lr' } = {}) {
    for (const y of ys || [...Array(n)].map((_, i) => lerp(y0, y1, (i + 0.5) / n))) this.plate(P, x0, x1, y - h / 2, y + h / 2, d0, d1, { bevel: [0, bevel], skip });
    return this;
  }
  // Plates with open seams between them: panel lines
  panels(P, { cols = 3, rows = 3, gap = 0.08, d0 = 0, d1 = 0.1, x0 = 0, x1 = P.w, y0 = 0, y1 = P.h, bevel = 0.05 } = {}) {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) this.plate(P, lerp(x0, x1, i / cols) + gap / 2, lerp(x0, x1, (i + 1) / cols) - gap / 2, lerp(y0, y1, j / rows) + gap / 2, lerp(y0, y1, (j + 1) / rows) - gap / 2, d0, d1, { bevel });
    return this;
  }
  // Louvred opening: dark recess with slanted slats
  vent(P, x0, x1, y0, y1, { n = 5, d0 = 0.02, depth = 0.25, dark = 0.18 } = {}) {
    this.set({ ao: this.s.ao * dark }, () => this.plate(P, x0, x1, y0, y1, d0, d0 - depth));
    for (let i = 0; i < n; i++) { const a = lerp(y0, y1, i / n), b = a + ((y1 - y0) / n) * 0.62; this.face([P(x0, a, d0), P(x1, a, d0), P(x1, b, d0 - depth * 0.8), P(x0, b, d0 - depth * 0.8)]); }
    return this;
  }

  // ---- ready-made parts
  // Round fan in a collar
  fanUnit(r, { sides = 8, h = r * 0.35, blades = 4, y = 0, x = 0, z = 0 } = {}) {
    this.cyl(r, r, h, { sides, y, x, z, top: false });
    const ring = (q, yy) => ngonProfile(sides, q).map(([a, b]) => [a + x, yy, b + z]);
    this.loft([ring(r, y + h), ring(r * 0.86, y + h), ring(r * 0.8, y + h * 0.3)]);
    this.set({ ao: this.s.ao * 0.15 }, () => this.face(ring(r * 0.82, y + h * 0.3)));
    for (let i = 0; i < blades; i++) { const a = (i / blades) * TAU + 0.4, b = a + 0.75, q = r * 0.78; this.face([[x, y + h * 0.62, z], [x + cos(a) * q, y + h * 0.5, z - sin(a) * q], [x + cos(b) * q, y + h * 0.78, z - sin(b) * q]]); }
    return this;
  }
  // Air handling unit: louvred box with fans on top
  hvac([w, h, d], { fans = max(1, round(w / d)) } = {}) {
    const c = min(w, h, d) * 0.1, f = h * 0.12;
    this.set({ ao: this.s.ao * 0.4 }, () => this.box([w * 0.88, f, d * 0.88], { top: false }));
    this.box([w, h - f, d], { chamfer: c, bevel: c, y: f });
    const s = quadPatch([-w / 2, f, d / 2], [w / 2, f, d / 2], [w / 2, h, d / 2], [-w / 2, h, d / 2]), e = quadPatch([w / 2, f, d / 2], [w / 2, f, -d / 2], [w / 2, h, -d / 2], [w / 2, h, d / 2]);
    for (const [P, l] of [[s, w], [e, d]]) this.vent(P, l * 0.16, l * 0.84, (h - f) * 0.2, (h - f) * 0.78, { n: 4, depth: 0.1 });
    const r = min(d, w / fans) * 0.36;
    for (let i = 0; i < fans; i++) this.fanUnit(r, { x: ((i + 0.5) / fans - 0.5) * w, y: h });
    return this;
  }
  // Water tank on legs
  tank(r, h, { sides = 8, leg = h * 0.55 } = {}) {
    const q = r * 0.72;
    for (const [x, z] of [[q, q], [q, -q], [-q, -q], [-q, q]]) this.beam([x, 0, z], [x * 0.94, leg, z * 0.94], r * 0.13);
    for (const [a, b] of [[[q, q], [q, -q]], [[-q, -q], [-q, q]], [[-q, q], [q, q]], [[q, -q], [-q, -q]]]) this.beam([a[0], leg * 0.12, a[1]], [b[0] * 0.95, leg * 0.92, b[1] * 0.95], r * 0.07);
    this.cyl(r * 1.12, r * 1.12, r * 0.14, { sides, y: leg, bottom: true });
    this.cyl(r, r * 0.95, h, { sides, y: leg + r * 0.14, top: false });
    this.set({ ao: this.s.ao * 0.55 }, () => { for (const k of [0.18, 0.5, 0.82]) this.cyl(r * 1.05, r * 1.05, h * 0.05, { sides, y: leg + r * 0.14 + h * k, bottom: true }); });
    return this.cone(r * 1.14, r * 0.62, { sides, y: leg + r * 0.14 + h });
  }
  // Slim stepped antenna. Leaves room at the top for a lamp: returns its height
  antenna(h, { r = 0.09, sides = 4 } = {}) {
    this.cyl(r * 2.4, r * 2, h * 0.05, { sides });
    [[1, 0.05, 0.45], [0.66, 0.45, 0.78], [0.36, 0.78, 1]].forEach(([k, a, b]) => { this.cyl(r * k, r * k * 0.8, h * (b - a), { sides, y: h * a }); this.cyl(r * k * 1.7, r * k * 1.7, h * 0.018, { sides, y: h * (b - 0.02), bottom: true }); });
    return h;
  }
  // Lattice mast with a needle on top
  mast(h, { w = 0.9, r = 0.05, legs = 3, bays = round(h / w / 1.4) } = {}) {
    this.truss([0, 0, 0], [0, h * 0.72, 0], w, { w1: w * 0.3, bays, legs, r });
    this.cyl(w * 0.24, w * 0.24, h * 0.015, { sides: 6, y: h * 0.715, bottom: true });
    this.cyl(r * 1.2, r * 0.5, h * 0.28, { sides: 4, y: h * 0.72 });
    return h;
  }
  // Satellite dish looking along +z, tilted up
  dish(r, { tilt = 0.6, sides = 8 } = {}) {
    this.beam([0, 0, 0], [0, r * 0.9, 0], r * 0.16);
    return this.at([0, r * 0.95, 0], () => {
      const ring = (q, z) => [...Array(sides)].map((_, i) => [cos((i / sides) * TAU) * q, sin((i / sides) * TAU) * q, z]);
      this.fan(ring(r, r * 0.32), [0, 0, 0]);
      this.fan(ring(r, r * 0.32).reverse(), [0, 0, -r * 0.06]);
      this.beam([0, 0, 0], [0, 0, r * 0.75], r * 0.08);
    }, { rx: -tilt });
  }
  // Handrail along a path (posts and one rail)
  rail(path, h = 0.35, { step = 0.8, r = 0.025 } = {}) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i], n = max(1, round(hypot(...sub(b, a)) / step)), up = [0, h, 0];
      this.beam(add(a, up), add(b, up), r * 2); this.beam(add(a, up, 0.55), add(b, up, 0.55), r * 1.3);
      for (let j = 0; j < n; j++) { const p = mixP(a, b, j / n); this.pipe([p, add(p, up)], r, { sides: 3, caps: false }); }
    }
    return this;
  }
  // Raised letter lying on the ground, readable from +z. size = cap height. Returns this.
  letter(ch, size, depth, { font, bevel = depth * 0.5, x = 0, z = 0, y = 0, centre = true } = {}) {
    const g = glyph(ch, font), cx = centre ? (g.x0 + g.x1) / 2 : 0, at = ([u, v], yy, k = 0, n = [0, 0]) => [x + (u - cx) * size + n[0] * k, y + yy, z - (v - 0.5) * size - n[1] * k];
    for (const { loops, tris } of g.parts) {
      const pts = [], inner = loops.map((l) => insetLoop(l, bevel * 0.6 / size));
      loops.forEach((l, j) => l.forEach((p, i) => {
        const i1 = (i + 1) % l.length, a = inner[j][i], b = inner[j][i1];
        this.face([at(p, 0), at(l[i1], 0), at(l[i1], depth - bevel), at(p, depth - bevel)]);
        if (bevel) this.face([at(p, depth - bevel), at(l[i1], depth - bevel), at(b, depth), at(a, depth)]);
        pts.push(a);
      }));
      for (const t of tris) this.face(t.map((i) => at(pts[i], depth)));
    }
    return this;
  }

  get triangles() { return this.idx.length / 3; }
  // plain = position, normal, color only
  geometry({ plain = !this.warp && !this.pos.some((v, i) => v !== this.mor[i]) && !this.tags.some(Boolean) } = {}) {
    const g = new THREE.BufferGeometry();
    const f = (name, a, n, T = Float32Array) => g.setAttribute(name, new THREE.BufferAttribute(new T(a), n));
    f('position', this.pos, 3); f('normal', this.nor, 3); f('color', this.col, 3);
    if (!plain) { f('aMorph', this.mor, 3); f('aTag', this.tags, 4, Uint8Array); f('aWin', this.wins, 3); }
    g.setIndex(new THREE.BufferAttribute(this.count > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
    return g;
  }
}

// ---------------------------------------------------------------- letters: outline of a glyph, traced from the font itself
// Works for fonts that are loaded in document.fonts. Units: cap height = 1, baseline = 0.
const glyphs = new Map();
export function glyph(ch, font = '"Archivo Black"') {
  const id = ch + font;
  if (glyphs.has(id)) return glyphs.get(id);
  const S = 512, em = 400, ox = 60, oy = 400, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.font = `${em}px ${font}`; c.fillStyle = '#fff'; c.fillText(ch, ox, oy);
  const cap = c.measureText('H').actualBoundingBoxAscent, px = c.getImageData(0, 0, S, S).data;
  const v = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : px[(y * S + x) * 4 + 3] / 255);
  // marching squares; segments run with the ink on their left, so they chain into loops
  const next = new Map(), pt = new Map(), E = { t: (x, y) => (y * S + x) * 2, l: (x, y) => (y * S + x) * 2 + 1 };
  const cases = { 1: 'lt', 2: 'tr', 4: 'rb', 8: 'bl', 3: 'lr', 6: 'tb', 12: 'rl', 9: 'bt', 7: 'lb', 14: 'tl', 13: 'rt', 11: 'br', 5: 'ltrb', 10: 'trbl' };
  for (let y = 0; y < S - 1; y++) for (let x = 0; x < S - 1; x++) {
    const a = v(x, y), b = v(x + 1, y), d = v(x + 1, y + 1), e = v(x, y + 1), m = (a > 0.5) + (b > 0.5) * 2 + (d > 0.5) * 4 + (e > 0.5) * 8, s = cases[m];
    if (!s) continue;
    const k = (p, q) => (0.5 - p) / (q - p);
    const edge = { t: [E.t(x, y), () => [x + k(a, b), y]], b: [E.t(x, y + 1), () => [x + k(e, d), y + 1]], l: [E.l(x, y), () => [x, y + k(a, e)]], r: [E.l(x + 1, y), () => [x + 1, y + k(b, d)]] };
    for (let i = 0; i < s.length; i += 2) { const [p, fp] = edge[s[i]], [q, fq] = edge[s[i + 1]]; next.set(p, q); pt.set(p, fp()); pt.set(q, fq()); }
  }
  const loops = [];
  while (next.size) {
    let [k] = next.keys(); const loop = [];
    while (next.has(k)) { loop.push(pt.get(k)); const n = next.get(k); next.delete(k); k = n; }
    if (loop.length > 8) loops.push(simplify(loop, 1.5).map(([x, y]) => [(x - ox) / cap, (oy - y) / cap]));
  }
  const area = (l) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const inside = ([x, y], l) => l.reduce((c, p, i) => { const q = l[(i + 1) % l.length]; return (p[1] > y) !== (q[1] > y) && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0] ? !c : c; }, false);
  const outer = loops.filter((l) => area(l) > 0), holes = loops.filter((l) => area(l) < 0);
  const parts = outer.map((o) => {
    const h = holes.filter((l) => inside(l[0], o)), all = [o, ...h], flat = all.flat(), V = (l) => l.map((p) => new THREE.Vector2(...p));
    const tris = THREE.ShapeUtils.triangulateShape(V(o), h.map(V)).map((t) => { const [a, b, d] = t.map((i) => flat[i]); return (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]) > 0 ? t : [t[0], t[2], t[1]]; });
    return { loops: all, tris };
  });
  const xs = loops.flat().map((p) => p[0]), ys = loops.flat().map((p) => p[1]);
  const out = { parts, x0: min(...xs), x1: max(...xs), y0: min(...ys), y1: max(...ys) };
  glyphs.set(id, out);
  return out;
}
// Douglas-Peucker on a closed loop
function simplify(loop, tol) {
  const far = (o) => loop.reduce((b, p, i) => (hypot(p[0] - loop[o][0], p[1] - loop[o][1]) > hypot(loop[b][0] - loop[o][0], loop[b][1] - loop[o][1]) ? i : b), o);
  const a = far(0), b = far(a), n = loop.length, keep = new Set([a, b]);
  const cut = (i, j) => {
    const p = loop[i % n], q = loop[j % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; let best = tol, k = -1;
    for (let m = i + 1; m < j; m++) { const r = loop[m % n], e = abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / l; if (e > best) { best = e; k = m; } }
    if (k > 0) { keep.add(k % n); cut(i, k); cut(k, j); }
  };
  const [i, j] = [min(a, b), max(a, b)];
  cut(i, j); cut(j, i + n);
  return loop.filter((_, m) => keep.has(m));
}
// Loop with the ink on its left, moved into the ink by d
const insetLoop = (l, d) => l.map((p, i) => {
  const n = l.length, a = l[(i + n - 1) % n], b = l[(i + 1) % n], e = (u, v) => { const k = hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / k, (v[0] - u[0]) / k]; };
  const u = e(a, p), v = e(p, b), k = d / max(0.35, 1 + u[0] * v[0] + u[1] * v[1]);
  return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
});
