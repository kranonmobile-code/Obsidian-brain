// Bind pose in body space: +X nose, +Y up, +Z right side of the animal. Origin = `pos` (spine height), floor at y = -26.
import { frame, sub, mad, dot, norm, cross, make, mul } from './math.js';

export const FLOOR = -26;
export const SOLE = 1.2; // ball joint above the sole

// Right side joints; the left side is the mirror image
export const J = {
  blade: [10.8, 1.4, 3.1], shoulder: [15.6, -6.0, 5.0], elbow: [11.2, -13.4, 5.7], wrist: [13.2, -21.5, 6.2], ballF: [15.0, FLOOR + SOLE, 6.4],
  hip: [-15.0, -3.6, 4.6], knee: [-10.2, -12.6, 6.4], hock: [-19.4, -18.4, 6.2], ballH: [-16.2, FLOOR + SOLE, 6.4],
  neck: [15.5, 0.6, 0], collar: [20.0, 3.4, 0], atlas: [24.4, 6.0, 0], head: [28.0, 7.0, 0], tail: [-19.4, 0.3, 0],
};
export const side = (p, s) => [p[0], p[1], p[2] * s];
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const LEN = {
  humerus: len(J.shoulder, J.elbow), forearm: len(J.elbow, J.wrist), hand: len(J.wrist, J.ballF),
  femur: len(J.hip, J.knee), shin: len(J.knee, J.hock), foot: len(J.hock, J.ballH),
  neck: len(J.neck, J.atlas), collar: len(J.neck, J.collar), tail: 40,
};
export const NECK_AXIS = norm(sub(J.atlas, J.neck));
export const RING = { inner: 4.7, outer: 5.7, width: 3.4 };

// Toes: base joint relative to the ball, resting splay (yaw, + = outwards), size. Inner to outer.
export const TOES = [
  { at: [0.15, 0.05, -1.86], yaw: -0.2, s: 0.9 },
  { at: [0.85, 0.12, -0.68], yaw: -0.05, s: 1.0 },
  { at: [0.85, 0.12, 0.68], yaw: 0.05, s: 1.0 },
  { at: [0.15, 0.05, 1.86], yaw: 0.2, s: 0.9 },
];
export const TOE_SCALE = { F: 1, H: 0.92 };

// normal of the plane a-b-c, pointing to +Z
const planeN = (a, b, c) => { const n = norm(cross(sub(b, a), sub(c, a))); return n[2] < 0 ? mul(n, -1) : n; };
export const LEGS = ['FL', 'FR', 'HL', 'HR'];
// bind frames of one leg, key -> frame
export function legBind(id) {
  const s = id[1] === 'R' ? 1 : -1, j = (n) => side(J[n], s), z = [0, 0, 1];
  if (id[0] === 'F') {
    const B = j('blade'), S = j('shoulder'), E = j('elbow'), W = j('wrist'), K = j('ballF'), n = planeN(S, E, W);
    return { top: frame(B, sub(S, B), z), up: frame(S, sub(E, S), n), low: frame(E, sub(W, E), n), hand: frame(W, sub(K, W), z), paw: make([1, 0, 0], [0, 1, 0], z, K) };
  }
  const H = j('hip'), N = j('knee'), C = j('hock'), K = j('ballH'), n = planeN(H, N, C);
  return { top: make([1, 0, 0], [0, 1, 0], z, H), up: frame(H, sub(N, H), n), low: frame(N, sub(C, N), n), hand: frame(C, sub(K, C), z), paw: make([1, 0, 0], [0, 1, 0], z, K) };
}
// joints where a half-way bone sits: [name, parent, child]
export const HALVES = [['j1', 'top', 'up'], ['j2', 'up', 'low'], ['j3', 'low', 'hand'], ['j4', 'hand', 'paw']];

export const SPINE_X = [-15, -7.5, 0, 7.5, 15];
export const BONES = [
  'sp0', 'sp1', 'sp2', 'sp3', 'sp4', 'collar', 'neck2', 'head', 'jaw', 'earL', 'earR',
  'whiL', 'whiR', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'pupilL', 'pupilR',
  ...LEGS.flatMap((l) => ['top', 'j1', 'up', 'j2', 'low', 'j3', 'hand', 'j4', 'paw', 't0', 't1', 't2', 't3'].map((b) => l + b)),
];
export const BONE = Object.fromEntries(BONES.map((b, i) => [b, i]));
