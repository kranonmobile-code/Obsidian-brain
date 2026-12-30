// Puts all parts together in bind space: vertices with bone weights, triangles with a paint code.
// Limbs, toes, ears, jaw and head are separate closed volumes that overlap: joints can never tear or wring.
import { buildBody } from './body.js';
import { mirrored } from './mesher.js';
import { HEAD, JAW, EAR, EYE, HEAD_SCALE, WHISKERS, snout, buildHalf, orient } from './head.js';
import { J, LEN, NECK_AXIS, SPINE_X, LEGS, TOES, TOE_SCALE, SOLE, BONE, HALVES, legBind, side } from './skeleton.js';
import { BIND, TAIL_N } from './rig.js';
import { add, sub, dot, mix, mad, length, point, compose, euler, ss, clamp, lerp } from './math.js';

export const PAINT = { skin: 0, nose: 1, mouth: 2, inner: 3, pad: 4, claw: 5, tooth: 6, pupil: 7, lid: 8, tongue: 9, whisker: 10 };

const segDist = (p, a, b) => { const d = sub(b, a), t = clamp(dot(sub(p, a), d) / dot(d, d)); return length(sub(p, mad(a, d, t))); };

export function buildModel() {
  const V = [], W = [], F = []; // V: bind position, W: [[bone, weight], ...], F: [i, j, k, paint, part]
  const parts = {};
  // P/T arrays or point lists -> model; weight(p, i) -> [[bone, w]]
  const addMesh = (part, pts, tris, weight, paint = PAINT.skin) => {
    const o = V.length; (parts[part] ||= []).push(F.length);
    pts.forEach((p, i) => { V.push(p); W.push(weight(p, i)); });
    for (const t of tris) F.push([t[0] + o, t[1] + o, t[2] + o, t[3] ?? paint, part]);
    return o;
  };
  const unpack = ({ P, T }) => ({ pts: Array.from({ length: P.length / 3 }, (_, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), tris: Array.from({ length: T.length / 3 }, (_, i) => [T[i * 3], T[i * 3 + 1], T[i * 3 + 2]]) });
  const B = buildBody();

  // ---- trunk: hats along the spine, then up the neck. The stretch under the ring is rigid, so ring and neck never separate.
  const trunkW = (p) => {
    const s = dot(sub(p, J.neck), NECK_AXIS), out = [];
    const put = (b, w) => { if (w > 1e-3) out.push([BONE[b], w]); };
    const kc = ss(0, LEN.collar - 1.9, s), k2 = ss(LEN.collar + 1.8, LEN.collar + 3.3, s), kh = ss(LEN.collar + 3.0, LEN.neck - 0.2, s), rest = 1 - kc;
    put('head', kh); put('neck2', k2 * (1 - kh)); put('collar', kc * (1 - k2) * (1 - kh));
    if (rest > 0) {
      const x = clamp(p[0], SPINE_X[0], SPINE_X[4] - 1e-6), i = Math.min(3, Math.floor((x - SPINE_X[0]) / 7.5)), k = ss(SPINE_X[i], SPINE_X[i + 1], x);
      put('sp' + i, rest * (1 - k)); put('sp' + (i + 1), rest * k);
    }
    return out;
  };
  { const m = unpack(B.trunk); addMesh('trunk', m.pts, m.tris, trunkW); }

  // ---- legs
  for (const id of LEGS) {
    const front = id[0] === 'F', s = id[1] === 'R' ? 1 : -1, j = (n) => side(J[n], s), k = TOE_SCALE[id[0]];
    const src = front ? B.foreleg : B.hindleg, m = unpack(s > 0 ? src : mirrored(src)), ball = j(front ? 'ballF' : 'ballH');
    const segs = front
      ? [['top', j('blade'), j('shoulder'), 3.1], ['up', j('shoulder'), j('elbow'), 3.0], ['low', j('elbow'), j('wrist'), 2.1], ['hand', j('wrist'), ball, 1.7], ['paw', add(ball, [-0.4, -0.5, 0]), add(ball, [1.6, -0.5, 0]), 1.7]]
      : [['top', side([-12, 0.5, 3.6], s), side([-18, -2.5, 3.6], s), 4.2], ['up', j('hip'), j('knee'), 3.6], ['low', j('knee'), j('hock'), 2.2], ['hand', j('hock'), ball, 1.6], ['paw', add(ball, [-0.4, -0.5, 0]), add(ball, [1.6, -0.5, 0]), 1.7]];
    const raw = m.pts.map((p) => { const w = segs.map(([, a, b, r]) => 1 / (0.12 + (segDist(p, a, b) / r) ** 2) ** 3), t = w.reduce((x, y) => x + y); return w.map((x) => x / t); });
    // smooth over the surface, then hand the overlap to the half-way bones
    const nb = m.pts.map(() => new Set()); for (const [a, b, c] of m.tris) { nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
    let cur = raw; for (let it = 0; it < 2; it++) cur = cur.map((w, i) => w.map((x, q) => { let a = 0; for (const n of nb[i]) a += cur[n][q]; return x * 0.55 + (0.45 * a) / nb[i].size; }));
    const names = segs.map((x) => x[0]), weights = cur.map((w) => {
      const o = {}; w = [...w];
      HALVES.forEach(([h, a, b]) => { const ia = names.indexOf(a), ib = names.indexOf(b), q = Math.min(w[ia], w[ib]) * 0.78; w[ia] -= q; w[ib] -= q; o[h] = 2 * q; });
      names.forEach((n, i) => (o[n] = w[i]));
      let e = Object.entries(o).filter((x) => x[1] > 0.02).sort((a, b) => b[1] - a[1]).slice(0, 5); const t = e.reduce((x, y) => x + y[1], 0);
      return e.map(([n, x]) => [BONE[id + n], x / t]);
    });
    addMesh(id, m.pts, m.tris, (_, i) => weights[i]);

    // toes, pads and claws, each toe on its own bone
    const pawB = BIND[id + 'paw'], toe = unpack(B.toe);
    TOES.forEach((T, i) => {
      const f = BIND[id + 't' + i], z = T.s * k, bone = [[BONE[id + 't' + i], 1]], map = (p) => point(f, [p[0] * z, p[1] * z, p[2] * z]);
      addMesh(id + 'toe', toe.pts.map(map), toe.tris, () => bone);
      const pad = dome(oval(1.5, 0, 0.86, 0.6, 8), -0.72, -1.16, -1.32 / z * k, 0.62);
      addMesh(id + 'pad', pad.pts.map(map), pad.tris, () => bone, PAINT.pad);
      const c = claw(); addMesh(id + 'claw', c.pts.map(map), c.tris, () => bone, PAINT.claw);
    });
    const main = dome(PAD.map(([x, y]) => [x * k, y * k * s]), -0.55 * k, -SOLE + 0.14, -SOLE, 0.66);
    addMesh(id + 'pad', main.pts.map((p) => point(pawB, p)), s > 0 ? main.tris : main.tris.map(([a, b, c]) => [a, c, b]), () => [[BONE[id + 'paw'], 1]], PAINT.pad);
  }

  // ---- head, jaw, ears (hand-modelled halves, mirrored)
  const inHead = (p) => add(p, J.head);
  const both = (part, data, bone, paints) => {
    const h = orient(buildHalf(data)), n = h.P.length, pts = [...h.P], map = h.P.map((p, i) => (p[2] === 0 ? i : (pts.push([p[0], p[1], -p[2]]), pts.length - 1)));
    const tris = h.faces.map(([a, b, c, m]) => [a, b, c, PAINT[m] ?? 0]); for (const [a, b, c, m] of h.faces) tris.push([map[a], map[c], map[b], PAINT[m] ?? 0]);
    addMesh(part, pts.map(inHead), tris, () => [[BONE[bone], 1]]);
  };
  both('head', HEAD, 'head'); both('jaw', JAW, 'jaw');
  for (const s of [1, -1]) {
    const e = orient(buildHalf(EAR)), q = s > 0 ? 'R' : 'L', flip = ([a, b, c, m]) => (s > 0 ? [a, b, c, PAINT[m] ?? 0] : [a, c, b, PAINT[m] ?? 0]);
    addMesh('ear', e.P.map((p) => inHead(side(p, s))), e.faces.map(flip), () => [[BONE['ear' + q], 1]]);
    // lids and pupils live in eye-local space (their bones have no bind frame)
    const fl = (t) => (s > 0 ? t : t.map(([a, b, c]) => [a, c, b])), fz = (p) => [p[0], p[1], p[2] * s];
    const up = lid(EYE.r * 1.10, EYE.r * 0.98, 2.5), low = lid(EYE.r * 1.09, EYE.r * 0.98, -2.5), pu = pupil(EYE.r * 1.02, EYE.pupil);
    addMesh('lid', up.pts.map(fz), fl(up.tris), () => [[BONE['lidU' + q], 1]], PAINT.lid);
    addMesh('lid', low.pts.map(fz), fl(low.tris), () => [[BONE['lidD' + q], 1]], PAINT.lid);
    addMesh('pupil', pu.pts.map(fz), fl(pu.tris), () => [[BONE['pupil' + q], 1]], PAINT.pupil);
    // teeth: long canines, a few small ones between them
    const tooth = (at, h, r, bone) => { const t = spike(at, h, r); addMesh('teeth', t.pts.map((p) => inHead(fz(p))), fl(t.tris), () => [[BONE[bone], 1]], PAINT.tooth); };
    const g = (p) => snout(p).map((x) => x * HEAD_SCALE);
    for (const w of WHISKERS) { const m = whisker(g(w.at), w.d, w.len * HEAD_SCALE); addMesh('whisker', m.pts.map((p) => inHead(fz(p))), fl(m.tris), () => [[BONE['whi' + q], 1]], PAINT.whisker); }
    tooth(g([4.5, -2.0, 1.02]), -1.5, 0.38, 'head'); tooth(g([4.8, -2.0, 0.55]), -0.6, 0.2, 'head'); tooth(g([4.88, -2.0, 0.18]), -0.55, 0.19, 'head'); tooth(g([3.2, -2.1, 1.6]), -0.7, 0.32, 'head');
    tooth(g([4.6, -2.5, 0.78]), 1.2, 0.32, 'jaw'); tooth(g([4.72, -2.45, 0.26]), 0.42, 0.18, 'jaw'); tooth(g([3.0, -2.5, 1.35]), 0.5, 0.28, 'jaw');
  }
  return { V, W, F, parts, tail: buildTail(), eye: eyeball(EYE.r) };
}

// metacarpal pad outline on the sole (x forward, z outward), ball joint = origin
const PAD = [[0.42, 0.0], [0.66, 0.6], [0.3, 1.25], [-0.5, 1.72], [-1.35, 1.75], [-1.85, 1.2], [-1.6, 0.58], [-1.95, 0.0], [-1.6, -0.58], [-1.85, -1.2], [-1.35, -1.75], [-0.5, -1.72], [0.3, -1.25], [0.66, -0.6]];
const oval = (cx, cz, rx, rz, n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + Math.PI / n, c = Math.cos(a), s = Math.sin(a); return [cx + c * rx, cz + s * rz * (c > 0 ? 0.86 : 1.08)]; });
// chiselled cushion: outline at y0, bulge at y1, inset flat top at y2 (downwards)
function dome(outline, y0, y1, y2, inset) {
  const n = outline.length, cx = outline.reduce((a, p) => a + p[0], 0) / n, cz = outline.reduce((a, p) => a + p[1], 0) / n, pts = [], tris = [];
  for (const [y, k] of [[y0, 0.96], [y1, 1], [y2, inset]]) for (const [x, z] of outline) pts.push([cx + (x - cx) * k, y, cz + (z - cz) * k]);
  pts.push([cx, y2, cz]);
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n, c = a + n, d = b + n; tris.push([a, b, c], [b, d, c]); }
  for (let i = 0; i < n; i++) tris.push([2 * n + i, 2 * n + (i + 1) % n, 3 * n]);
  return outwards({ pts, tris }, [cx, y0, cz]);
}
function claw() {
  const ring = (c, r, t) => [[0, r * 1.15], [r * 0.8, -r * 0.5], [-r * 0.8, -r * 0.5]].map(([z, y]) => [c[0] + y * Math.sin(t), c[1] + y * Math.cos(t), z]);
  const pts = [...ring([2.3, -0.02, 0], 0.24, 0.2), ...ring([2.8, -0.2, 0], 0.17, 0.7), [3.08, -0.62, 0]], tris = [];
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; tris.push([i, j, i + 3], [j, j + 3, i + 3], [i + 3, j + 3, 6]); }
  return outwards({ pts, tris }, [2.7, -0.1, 0]);
}
function spike(at, h, r) {
  const pts = [], tris = []; for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; pts.push([at[0] + Math.cos(a) * r, at[1], at[2] + Math.sin(a) * r * 0.8]); }
  pts.push([at[0] - 0.1, at[1] + h, at[2]]); for (let i = 0; i < 4; i++) tris.push([i, (i + 1) % 4, 4]);
  return outwards({ pts, tris }, [at[0], at[1] + h * 0.3, at[2]]);
}
// a tapering, slightly drooping hair with three sides
function whisker(at, d, len) {
  const n = 6, pts = [], tris = [], c = (k) => [at[0] + d[0] * len * k - 1.5 * k * k, at[1] + d[1] * len * k - 1.15 * k * k, at[2] + d[2] * len * k];
  for (let i = 0; i <= n; i++) { const k = i / n, o = c(k), r = 0.09 * (1 - 0.8 * k); for (let a = 0; a < 3; a++) { const q = (a / 3) * Math.PI * 2 + 0.5; pts.push([o[0] + Math.cos(q) * r, o[1] + Math.sin(q) * r, o[2]]); } }
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const p = i * 3 + a, q = i * 3 + ((a + 1) % 3); tris.push([p, q, p + 3], [q, q + 3, p + 3]); }
  const m = c(0.5);
  return { pts, tris: tris.map((t) => { const [a, b, e] = t.map((i) => pts[i]), u = sub(b, a), v = sub(e, a), nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], z = (a[2] + b[2] + e[2]) / 3, o = c((z - at[2]) / (d[2] * len)); return nx * ((a[0] + b[0] + e[0]) / 3 - o[0]) + ny * ((a[1] + b[1] + e[1]) / 3 - o[1]) >= 0 ? t : [t[0], t[2], t[1]]; }), m };
}
// half shell between the two corners of the eye, from its edge (angle 0) backwards over `sweep` radians
function lid(R, r, sweep) {
  const nt = 9, np = 5, pts = [], tris = [], P = (rad, th, ph) => [rad * Math.sin(th) * Math.cos(ph), rad * Math.sin(th) * Math.sin(ph), -rad * Math.cos(th)];
  for (let j = 0; j <= np; j++) for (let i = 0; i <= nt; i++) pts.push(P(R, (i / nt) * Math.PI, (j / np) * sweep));
  for (let i = 0; i <= nt; i++) pts.push(P(r, (i / nt) * Math.PI, 0));
  const id = (j, i) => j * (nt + 1) + i, edge = (np + 1) * (nt + 1);
  for (let j = 0; j < np; j++) for (let i = 0; i < nt; i++) tris.push([id(j, i), id(j, i + 1), id(j + 1, i)], [id(j, i + 1), id(j + 1, i + 1), id(j + 1, i)]);
  const m = outwards({ pts, tris }, [0, 0, 0]);
  const e = []; for (let i = 0; i < nt; i++) e.push([edge + i, edge + i + 1, i], [edge + i + 1, i + 1, i]);
  // the edge strip faces away from the shell: towards the opening
  const want = [0, -Math.sign(sweep), 0];
  for (const t of e) { const [a, b, c] = t.map((q) => pts[q]), u = sub(b, a), v = sub(c, a), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; m.tris.push(dot(n, want) >= 0 ? t : [t[0], t[2], t[1]]); }
  return m;
}
function pupil(R, ang) {
  const n = 14, pts = [[R * 1.0, 0, 0]], tris = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([R * Math.cos(ang), R * Math.sin(ang) * Math.cos(a), R * Math.sin(ang) * Math.sin(a)]); }
  for (let i = 0; i < n; i++) tris.push([0, 1 + i, 1 + ((i + 1) % n)]);
  return outwards({ pts, tris }, [0, 0, 0]);
}
function eyeball(R) {
  const nu = 14, nv = 9, pts = [], tris = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const th = (j / nv) * Math.PI, ph = (i / nu) * Math.PI * 2; pts.push([R * Math.sin(th) * Math.cos(ph), R * Math.sin(th) * Math.sin(ph), -R * Math.cos(th)]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (j) tris.push([a, c, b]); if (j < nv - 1) tris.push([b, c, d]); }
  return outwards({ pts, tris }, [0, 0, 0]);
}
function outwards({ pts, tris }, c) {
  return { pts, tris: tris.map((t) => { const [a, b, d] = t.map((i) => pts[i]), u = sub(b, a), v = sub(d, a), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = sub(mix(mix(a, b, 0.5), d, 1 / 3), c); return dot(n, m) >= 0 ? t : [t[0], t[2], t[1]]; }) };
}
// Tail: rings of a tube, placed directly on the solved chain (no skinning needed). r = radius along k = 0..1
export const tailRadius = (k) => {
  const base = 2.05 + 0.5 * Math.pow(1 - Math.min(1, k / 0.16), 2), body = lerp(2.05, 1.38, ss(0.1, 0.8, k));
  const r = k < 0.16 ? Math.max(base * 1.0, body) : body * (1 + 0.10 * Math.exp(-(((k - 0.9) / 0.08) ** 2)));
  return k > 0.93 ? r * Math.sqrt(Math.max(0, 1 - ((k - 0.93) / 0.075) ** 2)) : r;
};
function buildTail() {
  // one long band at the root: small facets there glitter when the tail swings
  const m = 21, n = 7, ks = Array.from({ length: m }, (_, i) => (i ? 0.12 + ((i - 1) / (m - 2)) * 0.865 : 0)), rings = [], tris = [];
  ks.forEach((k, i) => { for (let a = 0; a < n; a++) rings.push([k, ((a + (i % 2) * 0.5) / n) * Math.PI * 2]); });
  const tip = rings.push([1, 0]) - 1;
  for (let i = 0; i < m - 1; i++) for (let a = 0; a < n; a++) {
    const p = i * n + a, q = i * n + ((a + 1) % n), r = (i + 1) * n + a, s = (i + 1) * n + ((a + 1) % n);
    if (i % 2) tris.push([p, s, r], [p, q, s]); else tris.push([p, q, r], [q, s, r]);
  }
  for (let a = 0; a < n; a++) tris.push([(m - 1) * n + a, (m - 1) * n + ((a + 1) % n), tip]);
  return { rings, tris, n: TAIL_N };
}
