// The sculpt: trunk + neck, front leg, hind leg (right side), one toe. All in bind space (see skeleton.js).
import { cone, egg, ball, plane, clay } from './sdf.js';
import { gridLines, surfaceNets, decimate, mirrorSeam } from './mesher.js';
import { J, FLOOR, NECK_AXIS } from './skeleton.js';

const FUR_SOLE = FLOOR + 0.3; // the pads stick out below this

// Neck as a turned profile: s = distance along its axis from J.neck. Exactly round and 9.2 thick where the ring sits, swelling before and after it.
const PROFILE = [[-4, 6.9], [-1.5, 6.6], [0.6, 5.9], [2.2, 5.0], [3.3, 4.6], [7.3, 4.6], [8.3, 5.0], [10.2, 5.15], [11.6, 4.7], [12.6, 3.6], [13.2, 1.6]];
const neckR = (s) => { let i = 1; while (i < PROFILE.length - 1 && s > PROFILE[i][0]) i++; const [a, p] = PROFILE[i - 1], [b, q] = PROFILE[i], k = Math.min(1, Math.max(0, (s - a) / (b - a))); return p + (q - p) * k * k * (3 - 2 * k); };
const neck = (x, y, z) => {
  const dx = x - J.neck[0], dy = y - J.neck[1], s = dx * NECK_AXIS[0] + dy * NECK_AXIS[1], q = dx * NECK_AXIS[1] - dy * NECK_AXIS[0];
  return Math.max((Math.sqrt(q * q + z * z) - neckR(s)) * 0.85, -4 - s, s - 13);
};

const trunk = clay([
  [egg([6.0, -4.8, 0], [12.6, 8.0, 5.8], -0.05), 0], // rib cage
  [egg([14.4, -5.2, 0], [5.6, 6.8, 4.9], 0.15), 3], // brisket
  [cone([12.5, -0.9, 0], [2, -1.6, 0], 3.7, 3.2), 3], // withers and back
  [cone([3, -3.0, 0], [-10, -2.4, 0], 5.3, 4.6, 0.92), 4], // loin, tucked belly
  [egg([-14, -2.3, 0], [6.6, 5.3, 4.8], 0.1), 3], // pelvis
  [egg([-18.0, -1.6, 0], [3.4, 3.3, 2.9]), 2.5], // rump
  [neck, 1.5],
]);

const [SX, SY, SZ] = J.shoulder, [EX, EY, EZ] = J.elbow, [WX, WY, WZ] = J.wrist, [FX, FY, FZ] = J.ballF;
const foreleg = clay([
  [cone([10.9, 0.9, 3.3], [SX - 0.5, SY + 0.2, SZ - 0.2], 2.9, 3.6, 0.62), 0], // blade
  [egg([12.4, -7.6, 5.0], [4.5, 5.8, 2.7], 0.35), 2.5], // triceps
  [cone([SX - 0.2, SY - 0.4, SZ], [EX + 0.6, EY + 0.6, EZ], 3.3, 2.5, 0.8), 2], // upper arm
  [ball([EX - 0.9, EY + 0.3, EZ], 1.55), 1.6], // elbow point
  [cone([EX + 0.6, EY - 0.6, EZ + 0.1], [WX + 0.1, WY + 1.0, WZ], 2.6, 1.8, 0.92), 1.5], // forearm
  [cone([WX, WY + 0.1, WZ], [FX - 0.7, FY + 0.9, FZ], 1.85, 1.75, 1.15), 1.2], // hand
  [egg([FX - 0.35, FY + 0.25, FZ], [2.15, 1.5, 2.45]), 1.0], // palm
  [plane([0, -1, 0], -FUR_SOLE), 0.1, 'and'],
]);

const [HX, HY, HZ] = J.hip, [KX, KY, KZ] = J.knee, [CX, CY, CZ] = J.hock, [GX, GY, GZ] = J.ballH;
const hindleg = clay([
  [egg([-14.2, -3.6, 4.2], [6.6, 6.4, 2.9], -0.35), 0], // haunch
  [cone([HX + 0.4, HY - 1.6, HZ], [KX - 0.4, KY + 0.8, KZ - 0.3], 5.2, 2.9, 0.62), 3], // thigh
  [egg([-18.0, -6.6, 4.4], [2.9, 4.9, 2.3], -0.25), 2.5], // hamstring
  [cone([KX - 0.3, KY, KZ], [CX + 1.4, CY + 1.2, CZ], 2.75, 1.45, 0.85), 1.8], // shin
  [cone([CX - 0.7, CY + 0.7, CZ], [CX + 0.2, CY - 0.4, CZ], 1.0, 1.45), 1.0], // hock
  [cone([CX, CY, CZ], [GX - 0.6, GY + 0.9, GZ], 1.4, 1.6, 1.05), 1.0], // foot
  [egg([GX - 0.35, GY + 0.2, GZ], [2.0, 1.4, 2.2]), 1.0],
  [plane([0, -1, 0], -FUR_SOLE), 0.1, 'and'],
]);
// toe: origin at its base joint, ball height above the sole
const toe = clay([
  [cone([-0.6, 0.2, 0], [1.0, 0.22, 0], 0.86, 0.98, 0.78), 0],
  [egg([1.75, -0.2, 0], [1.0, 0.82, 0.74]), 0.6],
  [plane([0, -1, 0], 0.98), 0.1, 'and'],
]);
export const SCULPT = { trunk, foreleg, hindleg, toe };

export function buildBody() {
  const h = 0.55, zs = [-h / 2]; while (zs[zs.length - 1] < 7.4) zs.push(zs[zs.length - 1] + h);
  const t = surfaceNets(trunk, gridLines(-23, 31.5, () => 0.6), gridLines(-14.8, 13, () => 0.55), Float64Array.from(zs), { mirror: true });
  const T = decimate(t, 600, { maxEdge: (x) => (x > 15 ? 3.0 : 5.2), importance: (x) => (x > 15 ? 1.5 : 1) });
  const step = (y) => (y < FLOOR + 5 ? 0.33 : y < -14 ? 0.42 : 0.55);
  const f = surfaceNets(foreleg, gridLines(5, 20, () => 0.4), gridLines(FLOOR - 0.2, 4.4, step), gridLines(1.0, 10, () => 0.36));
  const F = decimate(f, 470, { maxEdge: (x, y) => (y < FLOOR + 5 ? 2.4 : 3.6), importance: (x, y) => (y < FLOOR + 5 ? 2.5 : 1) });
  const g = surfaceNets(hindleg, gridLines(-23.5, -5, () => 0.42), gridLines(FLOOR - 0.2, 4.6, step), gridLines(0.4, 10, () => 0.38));
  const H = decimate(g, 480, { maxEdge: (x, y) => (y < FLOOR + 5 ? 2.4 : 4.0), importance: (x, y) => (y < FLOOR + 5 ? 2.5 : 1) });
  const o = surfaceNets(toe, gridLines(-1.7, 3.1, () => 0.2), gridLines(-1.2, 1.6, () => 0.2), Float64Array.from([-0.1, 0.1, 0.3, 0.5, 0.7, 0.9, 1.1, 1.3]), { mirror: true });
  const O = decimate(o, 30, { maxEdge: () => 1.5 });
  return { trunk: mirrorSeam(T), foreleg: F, hindleg: H, toe: mirrorSeam(O), raw: [t, f, g, o].map((m) => m.T.length / 3) };
}
