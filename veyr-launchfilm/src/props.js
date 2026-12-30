// Pure motion of the props that the panther touches. No scene graph: the acting and the desk both read it.
import { EV } from './timeline.js';
import { PLACES } from './config.js';
import { clamp, lerp, inv, smooth, ease } from './util.js';

const EDGE = PLACES.shelf.z + PLACES.shelf.d / 2; // front edge of the shelf
const DIR = [0.52, 0.854]; // he pushes away from himself and towards us

// The mug: three pushes, then it stands half over the edge and rocks, until the ring rolls against it.
// lean = around the edge, towards the lens; roll = sideways (+ = to the left). over = the edge is the pivot.
export function mugState(t) {
  const n = EV.nudges, M = PLACES.mug, half = (EDGE - M.z) / DIR[1]; // the whole way: its middle ends exactly above the edge
  const d = half * (0.2 * smooth(inv(...n[0], t)) + 0.28 * smooth(inv(...n[1], t)) + 0.52 * ease.out(inv(...n[2], t)));
  let lean = 0, roll = 0;
  for (const [, e] of n.slice(0, 2)) if (t > e) roll += Math.exp(-(t - e) * 11) * Math.sin((t - e) * 44) * 0.03;
  const w = Math.min(t, EV.tip) - n[2][1];
  if (w > 0) {
    const A = 0.17 * Math.exp(-w * 0.75) + 0.03, ph = 7.4 * w + 0.9 * w * w; // every swing smaller and quicker
    lean = A * Math.abs(Math.sin(ph)); roll = -A * 0.55 * Math.sin(ph) * Math.exp(-Math.max(0, t - EV.tip) * 4);
  }
  const f = Math.max(0, t - EV.tip);
  if (f > 0) { lean += 0.42 * f + 1.7 * f * f; roll -= 0.16 * f; } // over the edge, a little slower than life
  return { x: M.x + DIR[0] * d, z: M.z + DIR[1] * d, lean, roll, over: t > n[2][1], edge: EDGE, d };
}

// The ring (slot C): stays outside when he jumps into the wall, falls on the shelf, bounces, rolls on and taps the mug
export const RING = { scale: 1.3, r: 5.7 * 1.3 }; // his collar at the size he has on the desk
export function ringState(t, from) {
  const t0 = EV.jump[1], a = t - t0; if (a < 0) return null;
  const { r } = RING, R = PLACES.ringRoll, M = mugState(EV.tip), f1 = 0.27, f2 = 0.21, f3 = 0.11, all = EV.ringTap - t0;
  const hit = M.x - Math.sqrt(PLACES.mug.r ** 2 - (R.z - M.z) ** 2) - r; // centre of the ring when it touches the mug
  const k = clamp(a / all), after = Math.max(0, t - EV.ringTap), x = lerp(from[0], hit, k ** 0.92) - 8 * (1 - Math.exp(-after * 5));
  let y = 0;
  if (a < f1) y = lerp(from[1] - R.y - r, 0, ease.in(a / f1));
  else if (a < f1 + f2) y = Math.sin(((a - f1) / f2) * Math.PI) * 11;
  else if (a < f1 + f2 + f3) y = Math.sin(((a - f1 - f2) / f3) * Math.PI) * 3;
  const shaky = Math.exp(-Math.max(0, a - f1) * 5) * (a < f1 ? 1 : 1) * 0.5 + 0.12 * Math.exp(-after * 3) * (after > 0 ? 1 : 0);
  return {
    x, y: R.y + r + y, z: lerp(from[2], R.z, smooth(clamp(a / f1))), spin: -(x - from[0]) / r,
    yaw: 0.42 + shaky * Math.sin(a * 17), lean: shaky * Math.sin(a * 23) * 0.6,
  };
}
