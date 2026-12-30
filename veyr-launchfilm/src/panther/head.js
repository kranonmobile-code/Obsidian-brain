import { sub, mix, mad, dot, cross, length, norm, make } from './math.js';

// Hand-modelled head. Local space: origin = head centre, +X nose, +Y up, +Z right. Only the right half is listed, z = 0 is the seam.
// V: name -> [x, y, z]; F: faces by material as 'a b c' or 'a b c d' (fan). Winding is fixed automatically.
const RAW_HEAD = {
  V: {
    // centre line, nape to lip
    O0: [-5.7, 2.2, 0], K0: [-2.6, 4.05, 0], T0: [0.1, 3.95, 0], F0: [2.1, 3.0, 0], G0: [3.3, 1.8, 0], B0: [4.5, 0.9, 0],
    N0: [5.55, 0.2, 0], N1: [6.0, -0.5, 0], N2: [5.75, -1.4, 0], L0: [5.6, -2.2, 0],
    // forehead, brow and nose bridge edge
    K1: [-2.6, 3.8, 1.6], T1: [0.2, 3.75, 1.45], F1: [2.3, 2.8, 1.35], G1: [3.85, 1.5, 0.95], B1: [4.3, 0.55, 1.12],
    N3: [5.3, 0.1, 1.1], N4: [5.4, -0.7, 1.28], N5: [5.62, -1.32, 0.42], L1: [5.35, -2.85, 1.0],
    W1: [3.7, 2.15, 2.25], W2: [2.35, 2.35, 3.6],
    // muzzle
    M1: [4.5, -0.3, 1.85], M2: [5.05, -1.6, 1.95], L2: [4.55, -2.95, 2.1], M3: [3.4, -0.75, 2.52], M4: [3.7, -1.9, 2.66], L3: [3.2, -2.8, 2.5],
    // eye rim
    R1: [3.85, 0.3, 1.12], R2: [3.95, 1.05, 1.5], R3: [3.62, 1.62, 2.45], R4: [2.15, 1.6, 3.48], R5: [2.5, 0.42, 3.2], R6: [3.3, -0.05, 2.25],
    // cheek
    C1: [2.6, -0.4, 3.15], C2: [1.3, 0.6, 4.0], C3: [-0.9, 0.7, 4.35], C4: [1.7, -1.7, 3.5], C5: [-0.8, -1.5, 4.55], C6: [1.9, -2.7, 2.95], C7: [-1.0, -3.4, 3.5],
    // skull side and back (sinks into the neck)
    S1: [0.6, 2.6, 3.4], S2: [-2.3, 2.3, 3.75], O1: [-5.6, 1.8, 2.0], O2: [-5.3, 0.2, 3.3], O3: [-5.0, -1.9, 3.3], O4: [-4.4, -3.6, 2.3], O5: [-4.0, -4.3, 0],
    // underside and mouth cavity
    U0: [-0.6, -4.2, 0], U1: [-0.7, -4.05, 2.3], P0: [4.95, -2.05, 0], P1: [4.5, -2.2, 1.25], P2: [2.6, -2.2, 2.0], P3: [0.3, -2.1, 2.2], P4: [0.3, -1.9, 0],
  },
  F: {
    skin: `K0 T0 T1 K1 / T0 F0 F1 T1 / F0 G0 G1 F1 / G0 B0 B1 G1 / B0 N0 N3 B1 / O0 K0 K1 O1
      T1 F1 W1 / F1 G1 W1 / T1 W1 S1 / W1 W2 S1 / K1 T1 S1 / K1 S1 S2 / K1 S2 O1 / S2 O2 O1
      G1 R2 R3 W1 / W1 R3 R4 W2 / G1 R1 R2 / G1 B1 R1
      B1 M1 R1 / N3 M1 B1 / N3 N4 M1 / R1 M1 R6 / R6 M1 M3 / R6 C1 R5 / R6 M3 C1 / R5 C2 R4 / R5 C1 C2 / R4 C2 W2 / W2 C2 S1 / S1 C2 C3 / S1 C3 S2 / S2 C3 O2
      C1 C4 C2 / C1 M3 C4 / M3 M4 C4 / M4 C6 C4 / M4 L3 C6 / C2 C4 C5 C3 / C4 C7 C5 / C4 C6 C7 / C3 C5 O3 O2 / C5 C7 O3 / O3 C7 O4
      M1 M4 M3 / M1 M2 M4 / M1 N4 M2 / N4 N5 M2 / N5 L1 M2 / N5 N2 L0 L1 / M2 L1 L2 / M2 L2 M4 / M4 L2 L3
      C7 U1 O4 / U1 U0 O5 O4 / C6 U1 C7 / L3 P2 C6 / C6 P2 P3 U1 / L1 P1 L2 / L2 P1 P2 L3 / P4 U0 U1 P3`, // his lips are dark on the inside too, and so is his throat
    nose: 'N0 N1 N3 / N1 N4 N3 / N1 N5 N4 / N1 N2 N5',
    mouth: 'L0 P0 P1 L1 / P0 P4 P3 P2 P1',
    back: 'O0 O1 O2 O3 O4 O5',
    socket: 'R1 R2 R3 R4 R5 R6',
  },
};
// Lower jaw, same space. Hinge at HINGE, its back end disappears inside the cheeks, its rim inside the upper lip.
const RAW_JAW = {
  V: {
    J0: [5.25, -2.3, 0], J1: [5.0, -2.35, 1.2], J2: [3.6, -2.3, 2.15], J3: [1.2, -2.2, 2.4], J4: [-1.2, -2.0, 2.2],
    J5: [5.25, -3.2, 0], J6: [4.8, -3.45, 1.35], J7: [4.4, -4.4, 0], J8: [4.0, -4.3, 1.25], J9: [2.0, -4.05, 2.25], JA: [-1.2, -3.9, 2.2], JB: [0.2, -4.4, 0], JC: [-1.2, -4.1, 0],
    I0: [4.65, -2.4, 0], I1: [4.4, -2.6, 0.85], I2: [2.6, -2.65, 1.35], I3: [0.0, -2.4, 1.5], I4: [0.0, -2.15, 0], I5: [2.7, -2.2, 0], J4c: [-1.2, -2.0, 0],
  },
  F: {
    skin: `J0 J5 J6 J1 / J5 J7 J8 J6 / J1 J6 J2 / J6 J8 J9 / J6 J9 J2 / J2 J9 J3 / J3 J9 JA J4 / J7 JB J9 J8 / JB JC JA J9 / J4 JA JC J4c`,
    mouth: `J0 J1 I1 I0 / J1 J2 I2 I1 / J2 J3 I3 I2 / J3 J4 J4c I4 I3`,
    tongue: `I0 I1 I5 / I1 I2 I5 / I2 I3 I4 I5`,
  },
};
export const HEAD_SCALE = 1.12;
// A cat has a short, narrow muzzle: everything in front of the eyes is pushed back and in. Teeth and whiskers use the same map.
export const snout = ([x, y, z]) => { const f = Math.min(1, Math.max(0, (x - 4) / 0.6)) * (y < 0.3 ? 1 : 0.4); return [x > 4 ? 4 + (x - 4) * 0.62 : x, y, z * (1 - 0.15 * f)]; };
const grow = (d) => ({ V: Object.fromEntries(Object.entries(d.V).map(([k, v]) => [k, snout(v).map((x) => x * HEAD_SCALE)])), F: d.F });
export const HEAD = grow(RAW_HEAD), JAW = grow(RAW_JAW);
export const HINGE = [-1.4, -1.5, 0].map((x) => x * HEAD_SCALE);
// Rounded ear with a hint of a tip: a shallow cup. Rim in the ear plane (u = outwards, v = up), base sunk into the skull at EAR_AT.
export const EAR_AT = [-1.75, 3.3, 2.75].map((x) => x * HEAD_SCALE);
export const EAR = (() => {
  const v = norm([-0.3, 0.86, 0.42]), n = norm(mad([0.93, 0, 0.36], v, -dot([0.93, 0, 0.36], v))), u = cross(v, n).map((x) => -x), V = {};
  const P = (a, b, d) => [0, 1, 2].map((i) => EAR_AT[i] + u[i] * a + v[i] * b + n[i] * d);
  [[-1.5, -0.9], [-1.62, 0.7], [-0.95, 2.2], [0.22, 3.05], [1.35, 2.2], [1.86, 0.75], [1.65, -0.8]].forEach(([a, b], i) => (V['r' + i] = P(a, b, 0.25 - 0.12 * Math.abs(i - 3))));
  V.h = P(0.05, 0.1, -0.65); V.k = P(0.14, 1.5, -0.55);
  V.b0 = P(-0.95, -0.9, -1.35); V.b1 = P(-0.55, 1.2, -1.15); V.b2 = P(0.85, 1.2, -1.1); V.b3 = P(1.15, -0.9, -1.3);
  return { V, F: { inner: 'r0 r1 h / r1 r2 k h / r2 r3 k / r3 r4 k / r4 r5 h k / r5 r6 h / r6 r0 h', skin: 'r1 r0 b0 b1 / r2 r1 b1 / r3 r2 b1 b2 / r4 r3 b2 / r5 r4 b2 / r6 r5 b2 b3 / r0 r6 b3 b0 / b1 b0 b3 b2' } };
})();

// Whiskers: root, direction and length on the right side, fanned out from the lip. They turn around WHISK_AT.
export const WHISK_AT = [3.6, -1.5, 1.7].map((x) => x * HEAD_SCALE);
export const WHISKERS = [
  { at: [4.12, -0.85, 1.84], d: [-0.10, 0.20, 1], len: 5.6 }, { at: [4.16, -1.3, 1.98], d: [-0.02, 0.06, 1], len: 6.9 },
  { at: [4.1, -1.75, 2.06], d: [0.02, -0.10, 1], len: 6.6 }, { at: [3.95, -2.2, 2.1], d: [0.0, -0.27, 1], len: 5.2 },
];

// Eyes: a ball between the two corners of the eye, flattened along its view axis. Local frame: X = outwards, Y = up, Z = inner -> outer corner.
// The lids are shells that turn around Z, so the opening is always a clean almond with sharp corners.
const mirrorFrame = (f) => [f[0], f[1], -f[2], f[3], f[4], -f[5], -f[6], -f[7], f[8], f[9], f[10], -f[11]];
export const EYE = (() => {
  const g = (p) => p.map((x) => x * HEAD_SCALE), inner = g([3.72, 0.34, 1.16]), outer = g([2.26, 1.44, 3.36]), mid = mix(inner, outer, 0.5), r = length(sub(outer, inner)) / 2;
  const z = norm(sub(outer, inner)), x = norm(mad([0.79, -0.12, 0.6], z, -dot([0.79, -0.12, 0.6], z)));
  const fr = make(x, cross(z, x), z, mid);
  return { frame: fr, frameL: mirrorFrame(fr), r, flat: 0.5, up: 0.40, low: -0.42, shut: -0.2, pupil: 0.46 };
})();

// ---- tools ------------------------------------------------------------------------------------
const parse = (s) => s.split(/[/\n]/).map((f) => f.trim().split(/\s+/).filter(Boolean)).filter((f) => f.length > 2);
// Returns { P, faces: [[i,j,k,material]] } for one half (closed on the seam), consistent outward winding
export function buildHalf({ V, F }, { skip = [] } = {}) {
  const names = Object.keys(V), idx = Object.fromEntries(names.map((n, i) => [n, i])), P = names.map((n) => V[n]), faces = [];
  for (const m in F) { if (skip.includes(m)) continue; for (const f of parse(F[m])) for (let i = 1; i < f.length - 1; i++) { const t = [f[0], f[i], f[i + 1]].map((n) => { if (!(n in idx)) throw new Error('unknown vertex ' + n); return idx[n]; }); faces.push([...t, m]); } }
  return { P, faces, names };
}
// Makes the winding consistent by walking over shared edges, then points it outwards (positive volume incl. the mirrored half)
export function orient({ P, faces }) {
  const edge = new Map(), key = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
  faces.forEach((f, i) => { for (const [a, b] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) { const k = key(a, b); if (!edge.has(k)) edge.set(k, []); edge.get(k).push(i); } });
  const seen = new Uint8Array(faces.length);
  for (let s = 0; s < faces.length; s++) {
    if (seen[s]) continue;
    const comp = [s]; seen[s] = 1;
    for (let q = 0; q < comp.length; q++) {
      const f = faces[comp[q]];
      for (const [a, b] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) for (const o of edge.get(key(a, b))) {
        if (seen[o]) continue;
        const g = faces[o], same = [[g[0], g[1]], [g[1], g[2]], [g[2], g[0]]].some(([c, d]) => c === a && d === b);
        if (same) [g[1], g[2]] = [g[2], g[1]];
        seen[o] = 1; comp.push(o);
      }
    }
    let vol = 0;
    for (const i of comp) { const [a, b, c] = faces[i].slice(0, 3).map((j) => P[j]); vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
    if (vol < 0) for (const i of comp) [faces[i][1], faces[i][2]] = [faces[i][2], faces[i][1]];
  }
  return { P, faces, edge };
}
// Edges used once that do not lie on the seam (should be none, or only the declared eye hole)
export function openEdges({ P, faces }, names) {
  const n = new Map();
  for (const f of faces) for (const [a, b] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) { const k = a < b ? a + '_' + b : b + '_' + a; n.set(k, (n.get(k) || 0) + 1); }
  return [...n].filter(([k, c]) => { const [a, b] = k.split('_').map(Number); return !(c === 2 || (c === 1 && P[a][2] === 0 && P[b][2] === 0)); }).map(([k, c]) => k.split('_').map((i) => names[i]).join('-') + ':' + c);
}
