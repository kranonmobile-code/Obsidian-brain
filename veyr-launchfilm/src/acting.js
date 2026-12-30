// What the panther does, per shot. Returns a pose object (see CONTRACT.md), pure function of t.
import { shotAt, EV, PRESS, keyState, purr } from './timeline.js';
import { KEY_BY_ID, PLACES, SCREEN, GRAFFITI } from './config.js';
import { mugState } from './props.js';
import { cameraAt } from './director.js';
import { track, spline, inv, ss, lerp, clamp, ease, smooth, smoother, fbm1, TAU, spring } from './util.js';

const PI = Math.PI;
const NORTH = PI / 2, WEST = PI, EAST = 0;
export const STAND = 26; // spine height

// East-west streets he can put a paw in without hitting a block
const LANES = [-25, -15, -5, 5, 15, 25];
const lane = (z) => LANES.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a));

// Walk along a straight heading. s = distance travelled; feet are planted while on the ground.
// Heading north/south snaps footfalls to the lanes between the rows.
export function walkPaws(s, { origin, yaw, stride = 20, lift = 9, half = 8, foreX = 15, hindX = -15, snap = true, only }) {
  const fx = Math.cos(yaw), fz = -Math.sin(yaw), rx = -fz, rz = fx; // forward, right
  const feet = { FR: [0.0, foreX, 1], HL: [0.25, hindX, -1], FL: [0.5, foreX, -1], HR: [0.75, hindX, 1] };
  const out = {};
  for (const id in feet) {
    const [ph, along, side] = feet[id];
    const c = s / stride + ph, n = Math.floor(c), f = c - n, swing = 0.38;
    const at = (m) => {
      const d = (m - ph + 0.5) * stride + along;
      const x = origin[0] + fx * d + rx * side * half, z = origin[2] + fz * d + rz * side * half;
      return snap ? [x, lane(z)] : [x, z];
    };
    const a = at(n), b = at(n + 1), u = clamp((f - (1 - swing)) / swing), e = smooth(u);
    out[id] = [lerp(a[0], b[0], e), Math.sin(u * PI) * lift, lerp(a[1], b[1], e)];
  }
  return out;
}
// Small and fast: feet run along under the body. s = strides so far, K = size, floor(z) = what is under a paw
function scurry(c, yaw, s, floor, K = 1) {
  const f = [Math.cos(yaw), -Math.sin(yaw)], r = [-f[1], f[0]], ph = s * TAU, paws = {};
  for (const [id, a, d, o] of [['FL', 15, -7, 0], ['FR', 15, 7, 0.9], ['HL', -15, -7, 2.7], ['HR', -15, 7, 3.4]]) {
    const q = ph - o, x = (a + 9 * Math.cos(q)) * K, z = c[2] + f[1] * x + r[1] * d * K; paws[id] = [c[0] + f[0] * x + r[0] * d * K, floor(z) + 6 * K * Math.max(0, Math.sin(q)), z];
  }
  return { paws, up: 2.2 * K * Math.abs(Math.sin(ph / 2 + 0.4)), pitch: 0.09 * Math.sin(ph), arch: 0.3 * Math.sin(ph + 0.6) };
}
// On the desk he is a little larger than true to scale: he has to act on the screen of a phone
const DESK = 1.4, LAIR = [-26, 14 + 10.5 * DESK, -39]; // his place on the shelf, next to the mug: like a sphinx
const deskSize = (t) => lerp(1, DESK, ss(21.6, 23.2, t));
const under = (z) => lerp(4, PLACES.shelf.top, ss(-27.5, -29.5, z)); // keycaps, then the shelf
const roofPoint = (id, t, dy = 0) => { const k = KEY_BY_ID[id]; return [k.x, keyState(id, t).roof + dy, k.z]; };
const blinkAt = (t, times) => 1 - times.reduce((m, b) => Math.max(m, Math.max(0, 1 - Math.abs(t - b) / 0.09)), 0);

const S = {
  // the hook: a giant paw comes down on a skyscraper, sole first. He stands over the camera (scale 1.7), facing east.
  S1(t) {
    const k = KEY_BY_ID.V, { down, up } = PRESS.V, K = 1.7, roof = keyState('V', t).roof;
    const u = clamp(t / down), lift = ease.io(inv(up, 2.2, t));
    const y = t < down ? lerp(23.5, 14, ease.in(u)) : lerp(roof, 32, lift);
    const x = k.x + (t < down ? 4.5 * (1 - ease.out(u)) : lift * 3);
    const knead = t > 0.75 && t < up ? Math.sin((t - 0.75) * 9) * 0.06 : 0; // cats knead
    return {
      scale: K, pos: [k.x - 15 * K, 27 * K - 1.5 * ss(down, down + 0.12, t) + 1.5 * lift, k.z - 8 * K], yaw: EAST,
      head: { pitch: -0.2, reach: 1 }, eyes: 1,
      paws: { FR: [x, y, k.z + (t < down ? 0.8 * (1 - u) : 0)], FL: [-14, 0, -18], HL: [-68, 0, -17], HR: [-70, 0, 9] },
      pawPitch: { FR: t < down ? 1.25 * (1 - ss(0.4, 1, u)) : knead + 0.8 * lift },
      tail: { yaw: 0.2, pitch: 0.3, curl: 0.9, wave: 0.3, phase: t * 2 },
    };
  },
  // walks north, hears the cursor tick, looks back at it over his shoulder. Every blink: head to the other side
  S2(t) {
    const s = track([[2.2, 0], [3.15, 15, ease.out]], t), z = 18 - s;
    const back = smoother(inv(3.0, 3.42, t)), tilt = track([[3.47, 0], [3.66, 1, smooth], [3.97, 1], [4.17, -1, smooth], [4.47, -1], [4.66, 0.6, smooth]], t);
    const head = [-21, 44, z - 22];
    return {
      pos: [-23, STAND + 0.7 * Math.sin(s / 20 * TAU * 2) - 0.4, z], yaw: NORTH - 0.10 * back, spineBend: -0.35 * back,
      head: { yaw: lerp(0.1, -2.15, back), pitch: lerp(-0.35, 0.32, ss(2.6, 3.3, t)), roll: tilt * 0.5, reach: 1.5 + back },
      lookAt: [head[0] + 34, head[1] + 40, head[2] + 62], lookW: 0.25 * back, gazeW: 0.12 * back, dilate: back * (0.5 + 0.5 * Math.abs(tilt)), whisk: 0.5 * back,
      ears: lerp(-0.25 * ss(2.5, 2.6, t), 0.9, back), eyes: blinkAt(t, [3.2, 4.32]),
      paws: walkPaws(s, { origin: [-23, 0, 18], yaw: NORTH }),
      tail: { yaw: 0, pitch: 0.15, curl: 1.5, wave: 0.25, phase: t * 2.2 },
    };
  },
  // strides over the camera, right paw comes down on E
  S3(t) {
    const s = track([[4.7, 4], [5.6, 22, ease.out]], t), z = 26 - s;
    const down = PRESS.E.down, e = roofPoint('E', t);
    const hit = inv(down - 0.42, down, t);
    const paws = walkPaws(s, { origin: [-43, 0, 26], yaw: NORTH });
    paws.FL = [-51, 0, -15]; // keeps the street under him free for the camera
    // right paw: lifted from the street in front of E, then down on the roof
    const raise = smooth(inv(0, 0.45, hit)), fall = ease.in3(inv(0.45, 1, hit));
    paws.FR = [e[0], t < down ? lerp(raise * 23, e[1], fall) : e[1], lerp(-5, e[2], raise)];
    return {
      pos: [-43, STAND + 1 - 1.4 * ss(down, down + 0.1, t), z], yaw: NORTH,
      head: { yaw: -0.25, pitch: -0.45 + 0.5 * ss(6.2, 6.8, t), reach: 1 }, eyes: 1, paws,
      tail: { pitch: 0.3, curl: 1.2, wave: 0.4, phase: t * 3 },
    };
  },
  // the wiggle: anticipation, literally
  S4(t) {
    const crouch = ss(7.2, 7.55, t), amp = ss(7.5, 7.85, t) * (1 - ss(8.42, 8.5, t));
    const sway = Math.sin((t - 7.55) * TAU * lerp(2.6, 4.6, inv(7.55, 8.5, t))) * amp;
    const coil = ss(8.5, 8.75, t);
    return {
      pos: [50 + coil * 2.5, STAND - 5 * crouch - coil * 1.5, -5], yaw: WEST,
      chestDrop: 10 * crouch, hipDrop: -3 * crouch + coil * 2, hipSway: sway * 3.8, roll: sway * 0.05, spineBend: sway * 0.16,
      head: { pitch: 0.1, reach: 2 }, lookAt: [-42, 35, -4], lookW: 0.45 * crouch, gazeW: 1, dilate: ss(7.55, 7.85, t) * (1 - 0.5 * coil), whisk: 0.8 * crouch,
      ears: lerp(0.9, -0.5, ss(8.42, 8.6, t)) * crouch, eyes: 1,
      paws: { FL: [33, 0, 3], FR: [33, 0, -13], HL: [65 + sway * 0.4, 0, 3], HR: [65 - sway * 0.4, 0, -13] },
      tail: { root: 0.1, wave: 0.3, phase: t * 7, target: [82, 27 + 3 * Math.sin(t * 9) * amp, 17 - sway * 7], w: 1 }, // hangs over to the right, the letters stay free
    };
  },
  // leap on Y, make yourself comfortable, butterfly on the nose
  S5(t) {
    const L = EV.leap, u = inv(L[0], L[1], t), y = roofPoint('Y', t)[1];
    if (t < L[1]) {
      const x = lerp(50, 9, u), z = lerp(-5, -10, u), arc = Math.sin(u * PI);
      return {
        pos: [x, lerp(20, 24, u) + arc * 19, z], yaw: WEST, pitch: lerp(0.2, -0.42, smooth(u)), arch: lerp(-0.7, 0.5, u),
        head: { pitch: lerp(-0.35, 0.25, u), reach: 3 }, lookAt: [-62, 21, -5], lookW: 0.8 * (1 - ss(0.75, 1, u)), ears: -0.7, eyes: 1, jaw: 0.15, dilate: 1, whisk: -0.6,
        paws: {
          FL: [Math.max(x - 34, -5), lerp(25, y, ease.in3(u)) + arc * 17, z + lerp(9, 3.4, smooth(u))], FR: [Math.max(x - 33, -5), lerp(23, y, ease.in3(u)) + arc * 15, z - lerp(9, 3, smooth(u))],
          HL: [x + lerp(15, 36, arc), lerp(3, 14, u) + arc * 25, z + 5], HR: [x + lerp(16, 38, arc), lerp(3, 14, u) + arc * 23, z - 5],
        },
        pawPitch: { FL: 1.2 * (1 - ss(0.55, 0.95, u)), FR: 1.2 * (1 - ss(0.5, 0.9, u)) }, // toe beans first
        tail: { pitch: lerp(-0.4, 0.8, u), curl: 0.5, wave: 0.3, phase: t * 8 },
      };
    }
    const land = t - L[1], squash = Math.exp(-land * 7) * Math.cos(land * 16) * 5;
    const lie = ss(EV.lieDown[0], EV.lieDown[1], t), pr = purr(t) * 0.12;
    const cross = ss(EV.crossEyed[0], EV.crossEyed[0] + 0.25, t);
    const sleepy = ss(10.6, 11.6, t) * (1 - ss(12.2, 12.45, t));
    return {
      pos: [lerp(9, 11, lie), lerp(25 - squash, 15.5, lie) + pr, -10], yaw: WEST, pitch: lerp(-0.06, 0.05, lie), hipDrop: 2 * lie,
      head: { yaw: 0.1 * Math.sin(t * 0.8) * lie * (1 - cross), pitch: lerp(-0.2, 0.05, lie), reach: 1, roll: -0.16 * sleepy },
      eyes: lerp(1, 0.28, sleepy) * blinkAt(t, [10.35, 13.35]), cross, ears: 0.2 - 0.3 * sleepy, whisk: 0.35 * cross, twitch: Math.sin(t * 31) * ss(12.45, 12.6, t) * (0.35 + 0.35 * Math.sin(t * 5.3)),
      paws: { FL: [lerp(-5, -12, lie), lerp(y, 8.2, lie), lerp(-6.5, -5.5, lie)], FR: [lerp(-5, -10, lie), lerp(y, 8.2, lie), lerp(-13, -14, lie)], HL: [lerp(24, 20, lie), lerp(0, 6, lie), -1], HR: [lerp(24, 20, lie), lerp(0, 6, lie), -19] },
      tail: { yaw: 0.6 * Math.sin(t * 1.4) * lie, pitch: 0.25, curl: 1.3, wave: 0.6, phase: t * 2.4 },
    };
  },
  // ah... ah... sneeze: forehead lands on R
  S6(t) {
    const a1 = ss(EV.ah1, EV.ah1 + 0.22, t) * (1 - 0.55 * ss(EV.ah1 + 0.25, EV.ah2 - 0.02, t));
    const a2 = ss(EV.ah2, EV.ah2 + 0.3, t), up = Math.max(a1 * 0.55, a2);
    const hit = ss(EV.sneeze - 0.02, PRESS.R.down, t), rec = ss(15.35, 15.75, t);
    const down = hit * (1 - rec);
    return {
      pos: [11 - 2 * down, 15.5 + up * 1.5 * (1 - hit) - down, -10], yaw: WEST, pitch: 0.05 + up * 0.12 * (1 - hit) - down * 0.16, hipDrop: 2,
      head: { pitch: 0.05 + up * 0.75 * (1 - hit) - down * 0.95 + rec * 0.35, reach: 1 - up * 3 * (1 - hit) + down * 5, roll: rec * (0.12 + 0.09 * Math.sin((t - 15.5) * 11)) },
      jaw: up * 0.85 * (1 - hit) + (hit > 0 && t < 15.12 ? 0.5 : 0), eyes: (1 - 0.9 * ss(0.3, 0.9, up) * (1 - hit)) * (1 - down) * (1 - 0.75 * rec * (1 - ss(15.74, 15.86, t))),
      cross: 1 - ss(14.05, 14.2, t), ears: 0.2 * (1 - ss(14, 14.15, t)) - 0.8 * Math.max(up, down),
      whisk: lerp(0.35, 1, up) * (1 - hit) - 0.5 * down + 0.2 * rec, twitch: Math.sin(t * 31) * (1 - hit) * lerp(0.4, 1, up),
      paws: { FL: [-12, 8.2, -5.5], FR: [-10, 8.2, -14], HL: [20, 6, -1], HR: [20, 6, -19] },
      tail: { yaw: lerp(0.6 * Math.sin(t * 1.4), 0.2, ss(14, 14.7, t)), pitch: 0.25 + up * 0.5, curl: 1.3 - down, wave: 0.6 + down, phase: 33.6 + (t - 14) * 3 + down * 4 },
    };
  },
  // hover, stare, think better of it, stroll off... the tail does it
  S7(t) {
    const e = KEY_BY_ID.ENTER, roof = keyState('ENTER', t).roof, H = EV.hover, step = EV.pawSteps;
    const raise = ss(H[0], H[0] + 0.45, t), back = ss(18.2, 18.42, t);
    const low = 0.42 * ss(step[0], step[0] + 0.14, t) + 0.36 * ss(step[1], step[1] + 0.13, t) + 0.22 * ss(step[2], step[2] + 0.1, t);
    const D = EV.tailDrop, turn = smoother(inv(EV.turnAway[0], EV.turnAway[1], t)), off = Math.max(0, Math.min(t, D + 0.04) - 18.75), oops = ss(D, D + 0.1, t), look = smoother(inv(D + 0.12, D + 0.42, t));
    const stare = ss(EV.stare[0], EV.stare[0] + 0.16, t) * (1 - ss(EV.stare[1], EV.stare[1] + 0.12, t));
    const yaw = turn * WEST; // turns through north, the tail swings around over ENTER
    const x0 = lerp(33, 31, turn), walked = 5.5 * ss(0, 0.5, off) * off, c = [x0 - walked, STAND + 1 + 0.5 * Math.sin(walked / 20 * TAU * 2) * turn, lerp(-2, 5, turn)];
    const f = [Math.cos(yaw), -Math.sin(yaw)], r = [-f[1], f[0]];
    const at = (a, s) => [c[0] + f[0] * a + r[0] * s, turn > 0.02 && turn < 0.98 ? 1.5 * Math.abs(Math.sin(turn * PI * 3 + a + s)) : 0, c[2] + f[1] * a + r[1] * s];
    const feet = { FL: at(15, -8), FR: at(15, 8), HL: at(-15, -8), HR: at(-15, 8) }, w = ss(19.0, 19.3, t);
    if (w > 0) { const g = walkPaws(walked + 4, { origin: [27, 0, 5], yaw: WEST, snap: false }); for (const k in feet) feet[k] = feet[k].map((v, i) => lerp(v, g[k][i], w)); }
    if (turn < 0.05) { // the left paw goes out over the key
      const p = [e.x - 0.5, lerp(25, roof + 2.6, low) + fbm1(t * 1.3, 4) * 0.45, e.z - 0.5], o = raise * (1 - back);
      feet.FL = [lerp(feet.FL[0], p[0], o), lerp(0, p[1], o) + 7 * Math.sin(PI * raise) * (1 - back), lerp(feet.FL[2], p[2], o)];
    }
    // tail: up like a question mark, one lazy sweep that just misses, up again, and down it comes
    const w1 = ss(18.8, 19.15, t), M = EV.tailMiss, top = [62, 46, -7], hit = [e.x - 0.5, roof + 0.6, e.z + 0.5];
    const tip = t < 20.02 ? spline([[18.8, [58, 50, 12]], [19.14, [62, 38, 11]], [M - 0.14, [66, roof + 4.6, 4]], [M, [67, roof + 2.4, -2.5]], [M + 0.14, [67, roof + 3.4, -9]], [M + 0.32, [63, 34, -14]], [20.02, top]], t)
      : t < D ? top.map((v, i) => lerp(v, hit[i], ease.in(inv(20.02, D, t)))) : hit;
    return {
      pos: c, yaw, pitch: 0.05 * raise * (1 - back), spineBend: Math.sin(turn * PI) * 0.85 + 0.4 * look, chestDrop: 4 * oops, hipDrop: 2.5 * oops,
      head: { yaw: -0.12 * raise * (1 - turn) + 2.0 * look, pitch: lerp(lerp(-0.62, -0.4, raise), 0.3, turn), reach: 1 - 1.5 * stare, roll: 0.14 * stare },
      lookAt: t < D ? [99, 37, 8.6] : cameraAt(t).p, lookW: t < D ? stare * 0.92 : 0.85 * look, slit: stare, dilate: oops, eyes: blinkAt(t, [16.75]) * (1 - 0.9 * ss(18.6, 18.8, t) * (1 - oops)), ears: 0.5 * stare + 0.4 * turn - 0.9 * oops, whisk: 0.4 * raise * (1 - back),
      paws: feet, pawPitch: { FL: -0.35 * raise * (1 - back) },
      tail: { yaw: 0.2 * Math.sin(t * 1.7), pitch: lerp(0.25, 1.05, turn), curl: lerp(1.2, 0.8, turn), wave: 0.4, phase: t * 2.5, target: tip, w: w1 },
    };
  },
  // he looks back at what he has done. Then, tiny: off the keys, up on the shelf, down next to the mug, nothing happened
  S8(t) {
    const K = deskSize(t), go = smooth(inv(21.42, 21.78, t)), was = S.S7(t);
    if (go <= 0) return was;
    const p = spline([[21.4, [was.pos[0], was.pos[2]]], [21.7, [was.pos[0] - 2, was.pos[2]]], [22.3, [8, -3]], [22.85, [-10, -17]], [23.25, [-29, -30]], [23.6, [-36, -39]], [23.95, [-30, -39]], [24.25, [LAIR[0], LAIR[2]]]], t);
    const run = ss(21.7, 22.0, t) * (1 - ss(24.1, 24.3, t)), yaw = track([[21.7, WEST], [22.3, WEST - 0.35], [22.85, WEST - 0.6], [23.25, NORTH + 0.1], [23.6, 0.5], [24.1, -0.1]], t);
    const strides = track([[21.6, 0], [22.3, 0.8], [22.85, 1.9], [23.25, 3.0], [23.6, 3.6], [23.95, 4.0], [24.25, 4.2]], t), prowl = ss(23.2, 23.7, t);
    const ground = track([[21.5, 0], [22.2, 4], [22.8, 4], [23.3, PLACES.shelf.top]], t), y = ground + (STAND * lerp(0.98, 0.8, prowl) + 0.5) * K, lie = ss(24.05, 24.48, t);
    const g = scurry([p[0], y, p[1]], yaw, strides, (z) => Math.min(ground, under(z)), K), paws = settle(g.paws, lie);
    if (go < 1) for (const k in paws) paws[k] = lerp3(was.paws[k], paws[k], go);
    return {
      scale: K, pos: [p[0], lerp(lerp(was.pos[1], y, go) + run * g.up, LAIR[1], lie), p[1]], yaw, floor: ground, spineBend: was.spineBend * (1 - go), chestDrop: was.chestDrop * (1 - go), hipDrop: was.hipDrop * (1 - go),
      head: { yaw: was.head.yaw * (1 - go), pitch: lerp(was.head.pitch, lerp(0.1, -0.1, prowl), go), reach: 1 }, lookAt: was.lookAt, lookW: was.lookW * (1 - go), dilate: was.dilate * (1 - go), ears: was.ears * (1 - ss(22.6, 23.2, t)), eyes: 1, pitch: run * g.pitch + 0.2 * lie, arch: run * g.arch,
      paws,
      tail: go < 1 ? { ...was.tail, w: 1 - go } : tailOnShelf(t, lerp(0.1, 0.7, run)),
    };
  },
  // on the shelf: he studies the mug, he studies you, and pushes
  S9(t) {
    const m = mugState(t), G = EV.glare, n = EV.nudges, lens = cameraAt(t).p, end = n[2][1];
    const glare = ss(G[0], G[0] + 0.17, t) * (1 - ss(G[1], G[1] + 0.09, t)), last = ss(27.5, 27.57, t); // a look at what he has done, a look at you
    const up = ss(25.46, 25.7, t) * (1 - ss(end + 0.1, end + 0.3, t)), shove = n.reduce((q, [a, b], i) => q + [1.2, 1.6, 3.2][i] * ss(a, b, t), 0);
    const paws = settle(null, 1), rest = paws.FR, push = [m.x - PLACES.mug.r - 0.4, 14 + 20.5, m.z + 0.5], arc = Math.sin(PI * up) * 3;
    paws.FR = rest.map((v, i) => lerp(v, push[i], up)); paws.FR[1] += arc;
    const oops = ss(end + 0.02, end + 0.14, t);
    return {
      scale: DESK, pos: [LAIR[0] + shove, LAIR[1] + 1.2 * up, LAIR[2]], yaw: -0.10, floor: 14, pitch: 0.2,
      head: { reach: 1.5, pitch: 0.1, roll: 0.1 * glare }, lookAt: glare > 0.02 || last > 0 ? lerp3([m.x - 4, 46, m.z], lens, Math.max(glare, last)) : [m.x - 4, 46, m.z], lookW: lerp(0.62, 0.95, Math.max(glare, last)), gazeW: 1,
      slit: glare * (1 - oops), dilate: oops, eyes: blinkAt(t, [25.2]) * (1 - 0.16 * glare), ears: lerp(0.5, 0.25, glare) - 0.9 * last, whisk: 0.3 * up + 0.4 * oops,
      paws, pawPitch: { FR: 1.15 * ss(0.5, 1, up) },
      tail: tailOnShelf(t, 0.3),
    };
  },
  // gone: startled straight up, backwards, into his own outline
  S10(t) {
    const j = EV.jump, wall = wallSpot(), a = S.S9(Math.min(t, j[0])), u = inv(j[0], j[1], t), S0 = a.pos;
    if (t >= j[1]) return { visible: false, pos: wall, yaw: EAST };
    if (u <= 0) { const c = ss(j[0] - 0.1, j[0], t); return { ...a, hipDrop: 1.5 * c, chestDrop: 3 * c, ears: a.ears - 0.4 * c }; }
    const top = 0.82, k = ((1 - top) / top) ** 2, Y = (wall[1] - S0[1] * k) / (1 - k); // thrown, hangs just above the hole, drops in
    const at = [lerp(S0[0], wall[0], ease.out(u)), Y - (Y - S0[1]) * ((top - u) / top) ** 2, lerp(S0[2], wall[2], ease.in(u))], K = lerp(DESK, 1, smooth(inv(0.1, 0.9, u)));
    const th = track([[0, 0.2], [0.14, 0.85], [0.45, 0.75], [0.9, 0]], u), f = [Math.cos(th), Math.sin(th)], in_ = smooth(inv(0.55, 0.95, u)), wild = ss(0, 0.14, u) * (1 - in_);
    const paw = (x0, x1, h, h1, dz, q) => { const x = lerp(x0, x1, in_) * K, y = (lerp(h, h1, in_) + 3 * Math.sin(u * 26 + q) * wild) * K; return [at[0] + f[0] * x - f[1] * y, at[1] + f[1] * x + f[0] * y, at[2] + dz * K]; };
    return {
      scale: K, pos: at, yaw: 0, pitch: th, floor: -50, arch: lerp(0.9, 0, in_),
      flat: ease.in(clamp((u - 0.6) / 0.4)), flatZ: SCREEN.z + 0.6, eyes: 1, dilate: 1, ears: -0.6 * (1 - in_), jaw: 0.35 * wild, whisk: -0.6 * wild, head: { reach: 2, pitch: lerp(-0.35, 0.1, in_) },
      paws: { FL: paw(27, 20, -9, -20, -6, 0), FR: paw(23, 13, -13, -20, 6, 1.6), HL: paw(-20, -12, -19, -20, -6, 3), HR: paw(-26, -19, -14, -20, 6, 4.5) },
      tail: { pitch: lerp(0.7, 0.5, in_), curl: lerp(0.2, 1.2, in_), wave: lerp(0.9, 0.4, in_), phase: t * 22 },
    };
  },
};
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// paws of the lying cat on the shelf; from = where they come from, k = 0..1
function settle(from, k) {
  const o = { FL: [21.5, 5.0], FR: [20, -4.4], HL: [-7, 7.6], HR: [-7, -5.6] }, out = {};
  for (const id in o) { const q = [LAIR[0] + o[id][0] * DESK, 14, LAIR[2] - o[id][1] * DESK]; out[id] = from ? lerp3(from[id], q, k) : q; }
  return out;
}
// his tail hangs over the edge of the shelf and taps on the keys
function tailOnShelf(t, pitch, target) {
  if (t < 23.9) return { pitch, curl: 1.0, wave: 0.4, phase: t * 6, ...target };
  const swing = Math.sin(t * 2.6) + 0.35 * Math.sin(t * 6.1 + 1), flick = Math.max(0, Math.sin(t * 5.2 + 0.6)) ** 3;
  return { root: 0, pitch: 0.2, curl: 0.4, wave: 0.2, phase: t * 3, target: [-57 + 5 * swing, 8 + 5 * flick, -23.5], w: ss(24.0, 24.6, t) };
}
// centre of the painted panther on the wall, world space
export function wallSpot() {
  const cx = 260 / 1280 - 0.5, cy = 0.5 - 150 / 640; // art pixel (260,150) of 1280x640
  return [SCREEN.x + GRAFFITI.cx + cx * GRAFFITI.w, SCREEN.y0 + SCREEN.h / 2 + GRAFFITI.cy + cy * GRAFFITI.h, SCREEN.z + 0.6];
}
export const poseAt = (t) => S[shotAt(t).id](t);
