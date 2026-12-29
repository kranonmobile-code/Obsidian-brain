// Deterministic helpers. Never use Math.random() or Date in the film.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const inv = (a, b, x) => clamp((x - a) / (b - a)); // 0..1 progress of x between a and b
export const smooth = (k) => k * k * (3 - 2 * k);
export const smoother = (k) => k * k * k * (k * (k * 6 - 15) + 10);
export const ss = (a, b, x) => smooth(inv(a, b, x));
export const ease = {
  in: (k) => k * k,
  in3: (k) => k * k * k,
  out: (k) => 1 - (1 - k) * (1 - k),
  out3: (k) => 1 - (1 - k) ** 3,
  out5: (k) => 1 - (1 - k) ** 5,
  io: smooth,
  io5: smoother,
  back: (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2,
  expoOut: (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)),
};
// damped spring response: 0 at t=0, settles at 1
export const spring = (t, freq = 6, damp = 6) => (t <= 0 ? 0 : 1 - Math.exp(-damp * t) * Math.cos(TAU * freq * t));

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash1 = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const noise1 = (x, seed = 0) => {
  const i = Math.floor(x), f = x - i;
  return lerp(hash1(i + seed * 57.3), hash1(i + 1 + seed * 57.3), smooth(f)) * 2 - 1;
};
export const fbm1 = (x, seed = 0) => noise1(x, seed) * 0.6 + noise1(x * 2.13, seed + 1) * 0.28 + noise1(x * 4.7, seed + 2) * 0.12;

// Keyed track: keys = [[t, value|[...], easing?], ...]; easing belongs to the segment that ENDS at that key.
export function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = smooth] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      const k = e(clamp((t - t0) / (t1 - t0 || 1e-6)));
      return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], k)) : lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}
// Catmull-Rom through points [[t,[x,y,z]],...], C1 continuous in time
export function spline(keys, t) {
  const n = keys.length;
  if (t <= keys[0][0]) return [...keys[0][1]];
  if (t >= keys[n - 1][0]) return [...keys[n - 1][1]];
  let i = 0;
  while (i < n - 2 && t > keys[i + 1][0]) i++;
  const [t1, p1] = keys[i], [t2, p2] = keys[i + 1];
  const [t0, p0] = keys[Math.max(0, i - 1)], [t3, p3] = keys[Math.min(n - 1, i + 2)];
  const h = t2 - t1, s = (t - t1) / h, s2 = s * s, s3 = s2 * s;
  return p1.map((_, j) => {
    const m1 = i === 0 ? (p2[j] - p1[j]) / h : (p2[j] - p0[j]) / (t2 - t0);
    const m2 = i === n - 2 ? (p2[j] - p1[j]) / h : (p3[j] - p1[j]) / (t3 - t1);
    return (2 * s3 - 3 * s2 + 1) * p1[j] + (s3 - 2 * s2 + s) * h * m1 + (-2 * s3 + 3 * s2) * p2[j] + (s3 - s2) * h * m2;
  });
}
