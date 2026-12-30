// Tiny vector / rigid-frame algebra on plain arrays.
// Frame = [Xx,Xy,Xz, Yx,Yy,Yz, Zx,Zy,Zz, ox,oy,oz] (columns + origin). Maps local to world.
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
export const norm = (a) => { const l = length(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const dist = (a, b) => length(sub(a, b));

export const X = (f) => [f[0], f[1], f[2]], Y = (f) => [f[3], f[4], f[5]], Z = (f) => [f[6], f[7], f[8]], O = (f) => [f[9], f[10], f[11]];
export const make = (x, y, z, o) => [...x, ...y, ...z, ...o];
// X along `dir`, Z as close as possible to `zHint`
export function frame(o, dir, zHint) {
  const x = norm(dir), z = norm(mad(zHint, x, -dot(zHint, x)));
  return make(x, cross(z, x), z, o);
}
export const point = (f, p) => [
  f[0] * p[0] + f[3] * p[1] + f[6] * p[2] + f[9], f[1] * p[0] + f[4] * p[1] + f[7] * p[2] + f[10], f[2] * p[0] + f[5] * p[1] + f[8] * p[2] + f[11]];
export const dir = (f, p) => [f[0] * p[0] + f[3] * p[1] + f[6] * p[2], f[1] * p[0] + f[4] * p[1] + f[7] * p[2], f[2] * p[0] + f[5] * p[1] + f[8] * p[2]];
export const toLocal = (f, p) => { const d = [p[0] - f[9], p[1] - f[10], p[2] - f[11]]; return [dot(d, X(f)), dot(d, Y(f)), dot(d, Z(f))]; };
export const dirLocal = (f, d) => [dot(d, X(f)), dot(d, Y(f)), dot(d, Z(f))];
// a after b
export const compose = (a, b) => make(dir(a, X(b)), dir(a, Y(b)), dir(a, Z(b)), point(a, O(b)));
export const at = (f, o) => make(X(f), Y(f), Z(f), o);
export const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
// Ry(yaw) * Rz(pitch) * Rx(roll), the film's convention
export function euler(yaw = 0, pitch = 0, roll = 0, o = [0, 0, 0]) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cz = Math.cos(pitch), sz = Math.sin(pitch), cx = Math.cos(roll), sx = Math.sin(roll);
  return make([cy * cz, sz, -sy * cz], [-cy * sz * cx + sy * sx, cz * cx, sy * sz * cx + cy * sx], [cy * sz * sx + sy * cx, -cz * sx, -sy * sz * sx + cy * cx], o);
}
// rotation of `a` towards `b` (both frames), orthonormalised lerp: fine for angles below ~150 degrees
export function blend(a, b, k, o) {
  const x = norm(mix(X(a), X(b), k)), z0 = mix(Z(a), Z(b), k), z = norm(mad(z0, x, -dot(z0, x)));
  return make(x, cross(z, x), z, o || mix(O(a), O(b), k));
}
export const rotAxis = (v, k, a) => { // Rodrigues
  const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), w = cross(k, v);
  return [v[0] * c + w[0] * s + k[0] * d, v[1] * c + w[1] * s + k[1] * d, v[2] * c + w[2] * s + k[2] * d];
};
export const inverse = (f) => { // rigid only
  const x = [f[0], f[3], f[6]], y = [f[1], f[4], f[7]], z = [f[2], f[5], f[8]], o = O(f);
  return make(x, y, z, [-(f[0] * o[0] + f[1] * o[1] + f[2] * o[2]), -(f[3] * o[0] + f[4] * o[1] + f[5] * o[2]), -(f[6] * o[0] + f[7] * o[1] + f[8] * o[2])]);
};
export const scaled = (f, sx, sy, sz) => make(mul(X(f), sx), mul(Y(f), sy), mul(Z(f), sz), O(f));
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const smoothMax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
export const smoothMin = (a, b, k) => -smoothMax(-a, -b, k);
// Cubic Hermite position and tangent
export function hermite(p0, m0, p1, m1, u) {
  const u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
  const e = 6 * u2 - 6 * u, f = 3 * u2 - 4 * u + 1, g = -e, h = 3 * u2 - 2 * u;
  return { p: [0, 1, 2].map((i) => a * p0[i] + b * m0[i] + c * p1[i] + d * m1[i]), d: [0, 1, 2].map((i) => e * p0[i] + f * m0[i] + g * p1[i] + h * m1[i]) };
}
