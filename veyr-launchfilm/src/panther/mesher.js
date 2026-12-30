// Clay -> low-poly facets. Surface nets on a non-uniform grid, then quadric edge collapse.
// Runs once at start-up. mirror:true meshes only z >= 0 and keeps the seam on z = 0 (perfectly symmetrical facets).

// Grid lines from lo to hi whose spacing follows step(x)
export function gridLines(lo, hi, step) {
  const out = [lo];
  while (out[out.length - 1] < hi) { const x = out[out.length - 1]; out.push(x + step(x)); }
  return Float64Array.from(out);
}

export function surfaceNets(sdf, xs, ys, zs, { mirror = false } = {}) {
  const nx = xs.length, ny = ys.length, nz = zs.length, val = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  // evaluate in blocks, skip blocks that are certainly far from the surface
  const B = 6;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const i1 = Math.min(i0 + B, nx) - 1, j1 = Math.min(j0 + B, ny) - 1, k1 = Math.min(k0 + B, nz) - 1;
    const cx = (xs[i0] + xs[i1]) / 2, cy = (ys[j0] + ys[j1]) / 2, cz = (zs[k0] + zs[k1]) / 2;
    const r = Math.hypot(xs[i1] - xs[i0], ys[j1] - ys[j0], zs[k1] - zs[k0]) / 2 + 0.5;
    const d = sdf(cx, cy, cz), far = Math.abs(d) > r * 1.9;
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) val[at(i, j, k)] = far ? d : sdf(xs[i], ys[j], zs[k]);
  }
  const cell = new Int32Array(nx * ny * nz).fill(-1), P = [], e = 1e-3;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    const v = (a, b, c) => val[at(i + a, j + b, k + c)];
    const edge = (a, b, c, d, f, g) => {
      const p = v(a, b, c), q = v(d, f, g);
      if ((p < 0) === (q < 0)) return;
      const u = p / (p - q);
      sx += xs[i + a] + (xs[i + d] - xs[i + a]) * u; sy += ys[j + b] + (ys[j + f] - ys[j + b]) * u; sz += zs[k + c] + (zs[k + g] - zs[k + c]) * u; n++;
    };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { edge(0, a, b, 1, a, b); edge(a, 0, b, a, 1, b); edge(a, b, 0, a, b, 1); }
    if (!n) continue;
    let x = sx / n, y = sy / n, z = sz / n;
    const seam = mirror && k === 0;
    if (seam) z = 0;
    for (let it = 0; it < 3; it++) { // pull onto the true surface
      const d = sdf(x, y, z), gx = (sdf(x + e, y, z) - d) / e, gy = (sdf(x, y + e, z) - d) / e, gz = seam ? 0 : (sdf(x, y, z + e) - d) / e;
      const g2 = gx * gx + gy * gy + gz * gz;
      if (g2 < 1e-4) break;
      const s = Math.max(-0.3, Math.min(0.3, d)) / Math.max(g2, 0.25);
      x -= gx * s; y -= gy * s; z -= gz * s;
    }
    cell[at(i, j, k)] = P.length / 3;
    P.push(x, y, z);
  }
  const T = [], quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const dd = (p, q) => (P[p * 3] - P[q * 3]) ** 2 + (P[p * 3 + 1] - P[q * 3 + 1]) ** 2 + (P[p * 3 + 2] - P[q * 3 + 2]) ** 2;
    if (flip) [b, d] = [d, b];
    if (dd(a, c) <= dd(b, d)) T.push(a, b, c, a, c, d); else T.push(a, b, d, b, c, d);
  };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const s = val[at(i, j, k)] < 0;
    if (j && k && s !== val[at(i + 1, j, k)] < 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !s);
    if (i && k && s !== val[at(i, j + 1, k)] < 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !s);
    if (i && j && s !== val[at(i, j, k + 1)] < 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !s);
  }
  return { P: Float64Array.from(P), T: Int32Array.from(T), seam: mirror };
}

// Quadric edge collapse. importance(x,y,z) > 1 keeps more triangles there, maxEdge(x,y,z) limits facet size.
export function decimate({ P, T, seam }, target, { importance = () => 1, maxEdge = () => 6, shape = 0.004 } = {}) {
  const nv = P.length / 3, nf = T.length / 3, pos = Float64Array.from(P), tri = Int32Array.from(T);
  const Q = new Float64Array(nv * 10), alive = new Uint8Array(nv).fill(1), dead = new Uint8Array(nf), stamp = new Int32Array(nv);
  const onSeam = new Uint8Array(nv);
  if (seam) for (let i = 0; i < nv; i++) onSeam[i] = Math.abs(pos[i * 3 + 2]) < 1e-9 ? 1 : 0;
  const vf = Array.from({ length: nv }, () => []);
  const addPlane = (v, a, b, c, d, w) => {
    const o = v * 10;
    Q[o] += w * a * a; Q[o + 1] += w * a * b; Q[o + 2] += w * a * c; Q[o + 3] += w * a * d; Q[o + 4] += w * b * b; Q[o + 5] += w * b * c; Q[o + 6] += w * b * d; Q[o + 7] += w * c * c; Q[o + 8] += w * c * d; Q[o + 9] += w * d * d;
  };
  const cross = (i, j, k) => {
    const ax = pos[j * 3] - pos[i * 3], ay = pos[j * 3 + 1] - pos[i * 3 + 1], az = pos[j * 3 + 2] - pos[i * 3 + 2];
    const bx = pos[k * 3] - pos[i * 3], by = pos[k * 3 + 1] - pos[i * 3 + 1], bz = pos[k * 3 + 2] - pos[i * 3 + 2];
    return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
  };
  for (let f = 0; f < nf; f++) {
    const v = [tri[f * 3], tri[f * 3 + 1], tri[f * 3 + 2]], n = cross(...v), l = Math.hypot(...n) || 1e-12, a = n[0] / l, b = n[1] / l, c = n[2] / l;
    const d = -(a * pos[v[0] * 3] + b * pos[v[0] * 3 + 1] + c * pos[v[0] * 3 + 2]), w = (l / 2) * importance(pos[v[0] * 3], pos[v[0] * 3 + 1], pos[v[0] * 3 + 2]);
    for (const q of v) { vf[q].push(f); addPlane(q, a, b, c, d, w); if (onSeam[q]) { addPlane(q, a, b, -c, d, w); addPlane(q, 0, 0, 1, 0, w * 4); } }
  }
  const err = (o1, o2, x, y, z) => {
    const q = (i) => Q[o1 + i] + Q[o2 + i];
    return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
  };
  // binary heap of candidate edges
  const heap = [];
  const push = (e) => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].c <= heap[i].c) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l].c < heap[m].c) m = l; if (r < heap.length && heap[r].c < heap[m].c) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } }
    return top;
  };
  const candidate = (u, v) => {
    const o1 = u * 10, o2 = v * 10, q = (i) => Q[o1 + i] + Q[o2 + i];
    const ux = pos[u * 3], uy = pos[u * 3 + 1], uz = pos[u * 3 + 2], vx = pos[v * 3], vy = pos[v * 3 + 1], vz = pos[v * 3 + 2];
    const mx = (ux + vx) / 2, my = (uy + vy) / 2, mz = (uz + vz) / 2, L2 = (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2;
    // solve for the best point, pulled slightly to the midpoint for stability
    const r = 1e-3 * (q(0) + q(4) + q(7)) + 1e-9;
    const a = q(0) + r, b = q(1), c = q(2), d = q(4) + r, e = q(5), f = q(7) + r, X = -q(3) + r * mx, Y = -q(6) + r * my, Z = -q(8) + r * mz;
    const A = d * f - e * e, Bq = c * e - b * f, C = b * e - c * d, det = a * A + b * Bq + c * C;
    let x = (A * X + Bq * Y + C * Z) / det, y = (Bq * X + (a * f - c * c) * Y + (b * c - a * e) * Z) / det, z = (C * X + (b * c - a * e) * Y + (a * d - b * b) * Z) / det;
    if (!isFinite(x + y + z) || (x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2 > L2 * 1.2) { x = mx; y = my; z = mz; }
    if (onSeam[u] || onSeam[v]) z = 0;
    const cost = Math.max(0, err(o1, o2, x, y, z)) + shape * L2 * importance(mx, my, mz) * Math.sqrt(L2);
    push({ c: cost, u, v, su: stamp[u], sv: stamp[v], x, y, z });
  };
  const ring = (v) => { const s = new Set(); for (const f of vf[v]) for (let i = 0; i < 3; i++) if (tri[f * 3 + i] !== v) s.add(tri[f * 3 + i]); return s; };
  for (let v = 0; v < nv; v++) for (const w of ring(v)) if (w > v) candidate(v, w);
  let faces = nf;
  const tryCollapse = (e) => {
    const { u, v, x, y, z } = e, ru = ring(u), rv = ring(v), shared = [];
    for (const w of ru) if (rv.has(w)) shared.push(w);
    const both = vf[u].filter((f) => tri[f * 3] === v || tri[f * 3 + 1] === v || tri[f * 3 + 2] === v);
    if (shared.length !== both.length || both.length < 1) return false;
    if (onSeam[u] && onSeam[v] && both.length !== 1) return false; // would pinch the seam
    if (!onSeam[u] !== !onSeam[v]) { /* one end on the seam: stays on the seam (z = 0) */ }
    const lim = maxEdge(x, y, z), lim2 = lim * lim;
    for (const w of [...ru, ...rv]) if (w !== u && w !== v && (pos[w * 3] - x) ** 2 + (pos[w * 3 + 1] - y) ** 2 + (pos[w * 3 + 2] - z) ** 2 > lim2) return false;
    for (const [p, list] of [[u, vf[u]], [v, vf[v]]]) for (const f of list) {
      if (both.includes(f)) continue;
      const i = tri[f * 3], j = tri[f * 3 + 1], k = tri[f * 3 + 2], n0 = cross(i, j, k), sx = pos[p * 3], sy = pos[p * 3 + 1], sz = pos[p * 3 + 2];
      pos[p * 3] = x; pos[p * 3 + 1] = y; pos[p * 3 + 2] = z;
      const n1 = cross(i, j, k);
      let m = 0; for (const [s, q] of [[i, j], [j, k], [k, i]]) m = Math.max(m, (pos[s * 3] - pos[q * 3]) ** 2 + (pos[s * 3 + 1] - pos[q * 3 + 1]) ** 2 + (pos[s * 3 + 2] - pos[q * 3 + 2]) ** 2);
      pos[p * 3] = sx; pos[p * 3 + 1] = sy; pos[p * 3 + 2] = sz;
      const l0 = Math.hypot(...n0), l1 = Math.hypot(...n1);
      if (l1 < 0.12 * m) return false; // sliver
      if (l0 > 1e-9 && n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < 0.35 * l0 * l1) return false; // fold
    }
    pos[u * 3] = x; pos[u * 3 + 1] = y; pos[u * 3 + 2] = z;
    if (onSeam[v]) onSeam[u] = 1;
    for (let i = 0; i < 10; i++) Q[u * 10 + i] += Q[v * 10 + i];
    for (const f of both) { dead[f] = 1; faces--; for (let i = 0; i < 3; i++) { const w = tri[f * 3 + i]; if (w !== v) vf[w] = vf[w].filter((g) => g !== f); } }
    for (const f of vf[v]) if (!dead[f]) { for (let i = 0; i < 3; i++) if (tri[f * 3 + i] === v) tri[f * 3 + i] = u; vf[u].push(f); }
    alive[v] = 0; vf[v] = []; stamp[u]++;
    for (const w of ring(u)) candidate(Math.min(u, w), Math.max(u, w));
    return true;
  };
  while (faces > target && heap.length) {
    const e = pop();
    if (!alive[e.u] || !alive[e.v] || e.su !== stamp[e.u] || e.sv !== stamp[e.v]) continue;
    tryCollapse(e);
  }
  const map = new Int32Array(nv).fill(-1), oP = [], oT = [];
  for (let f = 0; f < nf; f++) if (!dead[f]) for (let i = 0; i < 3; i++) { const v = tri[f * 3 + i]; if (map[v] < 0) { map[v] = oP.length / 3; oP.push(pos[v * 3], pos[v * 3 + 1], onSeam[v] ? 0 : pos[v * 3 + 2]); } oT.push(map[v]); }
  return { P: Float64Array.from(oP), T: Int32Array.from(oT), seam };
}

// half mesh with seam on z = 0 -> full symmetrical mesh
export function mirrorSeam({ P, T }) {
  const n = P.length / 3, map = new Int32Array(n), oP = [...P], oT = [...T];
  for (let i = 0; i < n; i++) { if (Math.abs(P[i * 3 + 2]) < 1e-7) map[i] = i; else { map[i] = oP.length / 3; oP.push(P[i * 3], P[i * 3 + 1], -P[i * 3 + 2]); } }
  for (let f = 0; f < T.length; f += 3) oT.push(map[T[f]], map[T[f + 2]], map[T[f + 1]]);
  return { P: Float64Array.from(oP), T: Int32Array.from(oT) };
}
// mirrored copy (left limb from right limb)
export function mirrored({ P, T }) {
  const oP = Float64Array.from(P), oT = Int32Array.from(T);
  for (let i = 2; i < oP.length; i += 3) oP[i] = -oP[i];
  for (let f = 0; f < oT.length; f += 3) [oT[f + 1], oT[f + 2]] = [oT[f + 2], oT[f + 1]];
  return { P: oP, T: oT };
}
