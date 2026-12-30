// Signed distance "clay": round cones and ellipsoids, smooth-blended. Used once at start-up to sculpt the animal.
const { sqrt, min, max, abs, cos, sin } = Math;

// Round cone from a (radius r1) to b (radius r2). sz flattens it sideways (z) around its own axis.
export function cone(a, b, r1, r2, sz = 1) {
  const ax = a[0], ay = a[1], az = a[2] / sz, bx = b[0] - ax, by = b[1] - ay, bz = b[2] / sz - az;
  const l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2, s = min(1, sz), srr = Math.sign(rr) * rr * rr;
  return (x, y, z) => {
    const px = x - ax, py = y - ay, pz = z / sz - az;
    const t = px * bx + py * by + pz * bz, u = t - l2;
    const qx = px * l2 - bx * t, qy = py * l2 - by * t, qz = pz * l2 - bz * t, x2 = qx * qx + qy * qy + qz * qz;
    const y2 = t * t * l2, z2 = u * u * l2, k = srr * x2;
    if (Math.sign(u) * a2 * z2 > k) return (sqrt(x2 + z2) * il2 - r2) * s;
    if (Math.sign(t) * a2 * y2 < k) return (sqrt(x2 + y2) * il2 - r1) * s;
    return ((sqrt(x2 * a2 * il2) + t * rr) * il2 - r1) * s;
  };
}
// Ellipsoid, rotated by `rot` in the side view (x,y), then by `yaw` around y
export function egg(c, r, rot = 0, yaw = 0) {
  const cr = cos(rot), sr = sin(rot), cy = cos(yaw), sy = sin(yaw), [cx, cyy, cz] = c, [rx, ry, rz] = r;
  return (x, y, z) => {
    let px = x - cx, py = y - cyy, pz = z - cz;
    if (yaw) { const q = px * cy - pz * sy; pz = px * sy + pz * cy; px = q; }
    const ex = px * cr + py * sr, ey = -px * sr + py * cr;
    const kx = ex / rx, ky = ey / ry, kz = pz / rz, k0 = sqrt(kx * kx + ky * ky + kz * kz);
    if (k0 < 1e-6) return -min(rx, ry, rz);
    const gx = kx / rx, gy = ky / ry, gz = kz / rz, k1 = sqrt(gx * gx + gy * gy + gz * gz);
    return (k0 * (k0 - 1)) / k1;
  };
}
export const ball = (c, r) => egg(c, [r, r, r]);
// Half space: keeps everything on the side the normal points away from
export function plane(n, d) {
  const l = Math.hypot(...n), a = n[0] / l, b = n[1] / l, c = n[2] / l;
  return (x, y, z) => x * a + y * b + z * c - d / l;
}
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

// clay([[prim, k], ...]) : first primitive, then smooth union with radius k. op 'cut' = smooth intersection with -prim, 'and' = intersection
export function clay(list) {
  const n = list.length, f = list.map((e) => e[0]), k = list.map((e) => e[1] || 0.001), op = list.map((e) => e[2] || 'add');
  return (x, y, z) => {
    let d = f[0](x, y, z);
    for (let i = 1; i < n; i++) {
      const e = f[i](x, y, z);
      if (op[i] === 'add') { if (e - d < k[i]) d = smin(d, e, k[i]); }
      else if (op[i] === 'cut') d = smax(d, -e, k[i]);
      else d = smax(d, e, k[i]);
    }
    return d;
  };
}
