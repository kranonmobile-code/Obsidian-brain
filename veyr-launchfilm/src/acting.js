// What the panther does, per shot. Returns a pose object (see CONTRACT.md), pure function of t.
import { shotAt, EV, PRESS, keyState, purr } from './timeline.js';
import { KEY_BY_ID, PLACES, SCREEN, GRAFFITI } from './config.js';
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
  // walks north, stops, tilts his head at the letter
  S2(t) {
    const s = track([[2.2, 0], [3.5, 17, smooth]], t), z = 18 - s;
    const tilt = ss(EV.headTilt[0], EV.headTilt[0] + 0.25, t) * (1 - ss(4.45, 4.7, t));
    return {
      pos: [-23, STAND + 0.7 * Math.sin(s / 20 * TAU * 2) - 0.4, z], yaw: NORTH,
      head: { yaw: 0.1, pitch: lerp(-0.35, 0.35, ss(3.1, 3.5, t)), roll: tilt * 0.55, reach: 1.5 }, ears: 0.6 * tilt,
      eyes: blinkAt(t, [4.15]),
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
    const crouch = ss(7.2, 7.6, t), amp = ss(7.5, 7.9, t) * (1 - ss(8.45, 8.55, t));
    const sway = Math.sin((t - 7.55) * TAU * lerp(2.6, 4.6, inv(7.55, 8.5, t))) * amp;
    const coil = ss(8.5, 8.75, t);
    return {
      pos: [42 + coil * 2.5, STAND - 6 * crouch - coil * 2, -9], yaw: WEST,
      pitch: -0.1 * crouch, chestDrop: 6 * crouch, hipDrop: -2 * crouch + coil * 3, hipSway: sway * 3.4, roll: sway * 0.09, spineBend: sway * 0.16,
      head: { pitch: -0.12, reach: 2 }, ears: -0.4 * crouch, eyes: 1,
      paws: { FL: [25, 0, -1], FR: [25, 0, -17], HL: [57 + sway * 0.4, 0, -1], HR: [57 - sway * 0.4, 0, -17] },
      tail: { root: 0.55, yaw: sway * 0.35, pitch: 0.75 - coil * 0.3, curl: 0.9, wave: 0.5 + amp * 0.4, phase: t * 7 },
    };
  },
  // leap on Y, make yourself comfortable, butterfly on the nose
  S5(t) {
    const L = EV.leap, u = inv(L[0], L[1], t), y = roofPoint('Y', t)[1];
    if (t < L[1]) {
      const x = lerp(42, 9, u), arc = Math.sin(u * PI);
      return {
        pos: [x, lerp(20, 24, u) + arc * 19, -10], yaw: WEST, pitch: lerp(0.36, -0.5, smooth(u)), arch: lerp(-0.6, 0.5, u),
        head: { pitch: lerp(-0.35, 0.25, u), reach: 3 }, lookAt: [-62, 21, -5], lookW: 0.8 * (1 - ss(0.75, 1, u)), ears: -0.7, eyes: 1, jaw: 0.15,
        paws: {
          FL: [x - 27 + 3 * u, lerp(24, y, ease.in3(u)) + arc * 15, -3.5 - u * 3.6], FR: [x - 26 + 2 * u, lerp(23, y, ease.in3(u)) + arc * 14, -16.5 + u * 3.6],
          HL: [x + lerp(16, 24, arc), lerp(2, 14, u) + arc * 14, -5], HR: [x + lerp(17, 25, arc), lerp(2, 14, u) + arc * 13, -15],
        },
        pawPitch: { FL: 0.4 * (1 - u), FR: 0.4 * (1 - u) },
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
      eyes: lerp(1, 0.28, sleepy) * blinkAt(t, [10.35, 13.35]), cross, ears: 0.2 - 0.3 * sleepy,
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
      paws: { FL: [-12, 8.2, -5.5], FR: [-10, 8.2, -14], HL: [20, 6, -1], HR: [20, 6, -19] },
      tail: { yaw: lerp(0.6 * Math.sin(t * 1.4), 0.2, ss(14, 14.7, t)), pitch: 0.25 + up * 0.5, curl: 1.3 - down, wave: 0.6 + down, phase: 33.6 + (t - 14) * 3 + down * 4 },
    };
  },
  // hover, stare, think better of it, turn away... the tail does it
  S7(t) {
    const e = KEY_BY_ID.ENTER, roof = keyState('ENTER', t).roof;
    const raise = ss(16.0, 16.5, t), low = ss(17.6, 18.25, t), back = ss(18.35, 18.7, t);
    const turn = smoother(inv(18.7, 19.75, t));
    const stare = ss(EV.stare[0], EV.stare[0] + 0.18, t) * (1 - ss(18.45, 18.6, t));
    const hoverY = lerp(24, 15.2, low) + fbm1(t * 1.3, 4) * 0.5;
    const yaw = turn * WEST; // turns through north, the tail swings around over ENTER
    const px = [e.x - 1.5, hoverY, e.z + 1];
    const rest = [47, 0, 5];
    const fr = turn > 0.02 ? null : [lerp(rest[0], px[0], raise * (1 - back)), lerp(lerp(0, 24, ss(16.0, 16.3, t)), px[1], ss(16.3, 16.6, t)) * (1 - back), lerp(rest[2], px[2], raise * (1 - back))];
    const tailW = ss(19.35, 19.95, t), fall = ease.in3(inv(19.95, EV.tailDrop, t));
    const tip = [e.x - 0.5, t < EV.tailDrop ? lerp(38 + 3 * Math.sin(t * 5), roof + 0.6, fall) : roof + 0.6, e.z + lerp(9 * Math.sin((t - 19.35) * 4.4), 0.5, fall)];
    const c = [lerp(33, 36, turn), STAND + 1, lerp(-5, -6, turn)];
    const f = [Math.cos(yaw), -Math.sin(yaw)], r = [-f[1], f[0]];
    const at = (a, s) => [c[0] + f[0] * a + r[0] * s, turn > 0.02 && turn < 0.98 ? 1.5 * Math.abs(Math.sin(turn * PI * 3 + a + s)) : 0, c[2] + f[1] * a + r[1] * s];
    return {
      pos: c, yaw, pitch: 0.05 * raise * (1 - back), spineBend: Math.sin(turn * PI) * 0.6,
      head: { yaw: -0.15 * raise, pitch: lerp(-0.45, -0.1, turn), reach: 1 - 1.5 * stare, roll: 0.12 * stare },
      lookAt: [100, 38, 10.5], lookW: stare * 0.92, eyes: blinkAt(t, [16.75, 18.0]), ears: 0.5 * stare,
      paws: { FL: at(15, -8), FR: fr || at(15, 8), HL: at(-15, -8), HR: at(-15, 8) },
      pawPitch: { FR: -0.35 * raise * (1 - low) * (1 - back) },
      tail: { yaw: 0.2 * Math.sin(t * 1.7), pitch: lerp(0.25, 0.55, turn), curl: 1.2 * (1 - tailW), wave: 0.4, phase: t * 2.5, target: tip, w: tailW },
    };
  },
  // tiny now: hurries home over the keys
  S8(t) {
    const p = spline([[20.7, [36, -6]], [21.6, [36, -6]], [22.6, [22, -14]], [24.5, [-26, -24]]], t);
    const run = ss(21.7, 22.1, t), yaw = track([[21.6, WEST], [22.4, WEST - 0.35]], t);
    const s = (36 - p[0]) * 1.15, y = track([[20.7, STAND + 1], [21.7, STAND + 1], [22.9, STAND + 4]], t);
    return {
      pos: [p[0], y + run * Math.abs(Math.sin(s / 16 * PI)) * 3, p[1]], yaw, floor: 4,
      head: { pitch: 0.1, reach: 1 }, eyes: 1, pitch: run * 0.08 * Math.sin(s / 16 * TAU),
      paws: run > 0 ? walkPaws(s, { origin: [36, 0, -6], yaw, stride: 26, snap: false }) : undefined,
      tail: { pitch: lerp(0.1, 0.7, run), curl: 1.0, wave: 0.4, phase: t * 6, target: [67, keyState('ENTER', t).roof + 0.6, -4.5], w: 1 - ss(21.2, 21.6, t) },
    };
  },
  S9(t) {
    const j = EV.jump, wall = wallSpot();
    const p = spline([[24.5, [-26, 30, -24]], [24.85, [-37, 40, -36]], [25.05, [-42, 38, -41]], [25.25, [-44, 36, -41]]], t);
    const u = inv(j[0], j[1], t);
    if (t >= j[1]) return { visible: false, pos: wall, yaw: EAST };
    const at = u > 0 ? [lerp(-44, wall[0], ease.out(u)), lerp(36, wall[1], ease.out(u)) + Math.sin(u * PI) * 6, lerp(-41, wall[2], ease.in(u))] : p;
    const s = (t - 24.5) * 60;
    return {
      pos: at, yaw: lerp(WEST - 0.6, 0, u > 0 ? smooth(u) : 0) * (u > 0 ? 1 : 1), pitch: u > 0 ? lerp(1.0, 0, smooth(u)) : 0, floor: 14,
      flat: ease.in(clamp((u - 0.55) / 0.45)), flatZ: SCREEN.z + 0.6, eyes: 1, head: { reach: 2 },
      paws: u > 0 ? { FL: [at[0] + 22, at[1] - 12, at[2] - 3], FR: [at[0] + 26, at[1] - 9, at[2] + 3], HL: [at[0] - 20, at[1] - 20, at[2] - 3], HR: [at[0] - 24, at[1] - 17, at[2] + 3] }
        : walkPaws(s, { origin: [-20, 14, -20], yaw: WEST - 0.6, stride: 26, snap: false }),
      tail: { pitch: 0.4, curl: 1.2, wave: 0.3, phase: t * 6 },
    };
  },
  S10: () => ({ visible: false, pos: [0, 0, 0], yaw: 0 }),
};
// centre of the painted panther on the wall, world space
export function wallSpot() {
  const cx = 260 / 1280 - 0.5, cy = 0.5 - 150 / 640; // art pixel (260,150) of 1280x640
  return [SCREEN.x + GRAFFITI.cx + cx * GRAFFITI.w, SCREEN.y0 + SCREEN.h / 2 + GRAFFITI.cy + cy * GRAFFITI.h, SCREEN.z + 0.6];
}
export const poseAt = (t) => S[shotAt(t).id](t);
