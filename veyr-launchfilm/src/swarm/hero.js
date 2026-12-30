// The butterflies that act alone: the one that leads the lens through the street (S3) and ends up on his nose (S5, S6),
// and four stragglers in the room (S9, S10). In S1 four come out ahead of the crowd, and one takes a seat on his toe.
// Few enough to be placed on the CPU, still a pure function of t.
import * as THREE from 'three';
import { EV, PRESS, SHOTS, keyState } from '../timeline.js';
import { cameraFrame } from '../director.js';
import { KEY_BY_ID, SCREEN } from '../config.js';
import { spline, ss, inv, clamp, lerp, fbm1, TAU } from '../util.js';
import { richGeometry, wingMaterial } from './butterfly.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const beat = (t, sp, ph) => TAU * (t * sp + ph);
// wing angle in flight: quick downstroke, short glides
const flap = (t, sp, ph) => { const x = beat(t, sp, ph), b = Math.sin(x + 0.45 * Math.sin(x)), g = ss(0.5, 0.85, Math.sin(t * 2.6 + ph * 40)); return lerp(0.42 + 0.86 * b, 0.34 + 0.1 * b, g); };
// wing angle at rest: open, now and then a slow close
const rest = (t, per, ph) => { const q = ((t / per + ph) % 1 + 1) % 1; return 0.1 + 0.05 * Math.sin(t * 3 + ph * 9) + 1.12 * Math.sin(Math.PI * clamp(q / 0.55)) ** 2; };

// ---------------------------------------------------------------- the nose
// Path relative to the nose: [towards the lens, up, right on screen]. In from the top left, once round his face, down.
const IN = [
  [11.0, [17, 10, -7.4]], [11.28, [13, 5.4, -1.8]], [11.5, [9.5, 1.4, 2.6]], [11.74, [6.5, 2.0, 5.2]], [11.96, [4.8, 6.6, 4.8]],
  [12.15, [4.2, 8.8, 0.2]], [12.31, [4.4, 5.6, -2.7]], [12.42, [2.8, 2.0, -1.5]], [EV.noseLanding, [0, 0, 0]],
];
const RELEASE = V(-19.5, 31, -10); // where his head whips the butterfly off
const HIT = EV.sneeze + 0.14, LET_GO = 15.36;
const offset = (t, out) => { const [a, b, c] = spline(IN, t); return out.set(-a, b, c); };
// For the acting: roughly where it is (nose at rest), e.g. to let his eyes follow it. Null when it is not there.
export function noseButterflyAt(t) {
  if (t < IN[0][0] || t > EV.sneeze) return null;
  const o = offset(t, V()); return [-23.8 + o.x, 25.6 + o.y, -10 + o.z];
}

// ---------------------------------------------------------------- the street: out of the windows of E, then just ahead of the lens
const STREET = [[5.62, [-33, 11.5, -5.4]], [5.78, [-25, 13, -3.6]], [5.95, [-21.5, 9.6, -6.4]], [6.12, [-26.5, 7.2, -3.4]], [6.32, [-37, 6.0, -6.6]], [6.52, [-46.5, 7.4, -3.6]], [6.72, [-55, 9.0, -6.4]], [6.95, [-63.5, 13.2, -4.4]], [7.25, [-73, 20.5, -7.6]]];

// ---------------------------------------------------------------- the hook: out of the windows of V, big enough to be read as butterflies
// Way points on screen: x, y from -1 to 1 and the distance, as the camera sees them at time t.
const seen = (t, x, y, d) => { const c = cameraFrame(Math.min(t, SHOTS[1].start - 0.001)); return [t, c.p.clone().addScaledVector(c.f, d).addScaledVector(c.right, x * c.tanH * d).addScaledVector(c.up, y * c.tanV * d).toArray()]; };
const WINDOW = [KEY_BY_ID.V.x + 5.4, 5.5, KEY_BY_ID.V.z], UP1 = PRESS.V.up;
const onToe = (t) => { const k = t > 0.75 && t < UP1 ? Math.sin((t - 0.75) * 9) * 0.25 : 0; return [-13.25 - k, 12.3 + k, 11.45]; }; // his toes knead, see the acting
const HOOK = [
  { // round in front of his leg, down on his toe; off again just before the paw goes up, close past the lens
    S: 1.6, sp: 5.4, ph: 0.2, per: 0.62, amp: 0.5, grow: 0.12, D: V(0.8, 0.6, 0.05), F: V(-0.58, 0.78, 0.24), at: onToe,
    path: (t) => [[0.53, WINDOW], seen(0.68, -0.62, -0.02, 19), seen(0.84, -0.3, 0.34, 17.5), seen(0.99, 0.12, 0.22, 19), seen(1.1, -0.1, 0.0, 22), [EV.toe[0], onToe(t)], [EV.toe[1], onToe(t)], seen(1.72, 0.0, -0.14, 20), seen(1.88, 0.28, -0.08, 17), seen(2.04, 0.22, 0.0, 14.5), seen(2.2, -0.08, 0.1, 12), seen(2.32, -0.5, 0.3, 10)],
    seats: [EV.toe],
  },
  { // up on the right, close by
    S: 1.15, sp: 6.0, ph: 0.55, amp: 0.5, grow: 0.12, path: [[0.5, WINDOW], seen(0.64, 0.42, -0.12, 20), seen(0.78, 0.76, 0.3, 17), seen(0.94, 0.66, 0.74, 16), seen(1.08, 0.4, 1.2, 16), seen(1.18, 0.3, 1.5, 16)], seats: [],
  },
  { // up on the left
    S: 1.05, sp: 5.6, ph: 0.81, amp: 0.5, grow: 0.12, path: [[0.62, WINDOW], seen(0.84, -0.6, -0.2, 21), seen(1.04, -0.84, 0.2, 20), seen(1.26, -0.6, 0.55, 19), seen(1.46, -0.85, 0.95, 18), seen(1.6, -1.2, 1.4, 18)], seats: [],
  },
  { // a last one through the light on the right
    S: 1.05, sp: 5.0, ph: 0.37, amp: 0.7, grow: 0.12, path: [[0.8, WINDOW], seen(1.04, 0.5, -0.16, 24), seen(1.28, 0.74, 0.14, 23), seen(1.52, 0.62, 0.4, 22), seen(1.7, 0.95, 0.62, 21), seen(1.85, 1.5, 0.9, 20)], seats: [],
  },
];

// ---------------------------------------------------------------- the room. Seats: [from, to, place]
const TOP = [-58, SCREEN.y0 + SCREEN.h + SCREEN.bezel + 0.5, SCREEN.z + 1.6];
const ENTER = KEY_BY_ID.ENTER, onEnter = (t) => [ENTER.x + 1, keyState('ENTER', t).roof + 0.5, ENTER.z + 2];
const J = EV.jump[1];
const ROOM = [
  { // sits on the monitor, is shaken off by his jump, comes back and stays: the calm one
    S: 4.6, sp: 5.2, ph: 0.13, per: 1.9, D: V(0.1, 0.5, 0.86), F: V(0.22, 0.85, -0.45), at: () => TOP,
    path: [[24.45, [-112, 168, 14]], [24.85, [-98, 206, 6]], [25.15, [-76, 197, -28]], [25.42, [-59, 182, -52]], [25.52, TOP], [J, TOP], [J + 0.1, [-60, 186, -52]], [J + 0.32, [-70, 203, -34]], [J + 0.62, [-50, 206, -30]], [J + 0.95, [-52, 189, -48]], [J + 1.15, TOP], [31, TOP]],
    seats: [[25.52, J], [J + 1.15, 31]],
  },
  { // peels off the last letters and leaves through the window
    S: 4.2, sp: 5.8, ph: 0.61, path: [[25.0, [34, 60, -54]], [25.3, [58, 78, -36]], [25.75, [84, 118, -4]], [26.3, [62, 158, 14]], [26.9, [86, 196, -8]], [27.5, [116, 246, -40]], [28.3, [150, 340, -80]]], seats: [],
  },
  { // dawdles in the light of the window
    S: 4.4, sp: 5.0, ph: 0.37, path: [[24.35, [12, 176, 40]], [24.8, [44, 212, 26]], [25.4, [30, 240, 0]], [26.1, [-8, 222, -16]], [26.8, [-30, 246, -10]], [27.6, [8, 268, -26]], [28.6, [-36, 292, -50]], [30.4, [-128, 400, -100]]], seats: [],
  },
  { // takes a seat on ENTER; leaves when the mug goes
    S: 4.4, sp: 5.5, ph: 0.83, per: 2.6, D: V(-0.05, 0.86, 0.5), F: V(-0.35, 0.5, -0.8), at: onEnter,
    path: (t) => { const E = onEnter(t); return [[24.4, [66, 132, 58]], [24.9, [96, 92, 62]], [25.5, [90, 56, 40]], [26.05, [74, 27, 12]], [26.35, E], [EV.tip + 0.06, E], [EV.tip + 0.2, [ENTER.x + 9, 26, 12]], [30.1, [ENTER.x + 16, 52, 34]]]; },
    seats: [[26.35, EV.tip + 0.06]],
  },
];

const VERT = /* glsl */ `
attribute vec4 iP, iF, iD; // position + half span, forward + fore wing angle, dorsal + hind wing angle
void main(){ gl_Position = iP.w <= 0. ? vec4(0., 0., -9., 1.) : projectionMatrix * viewMatrix * vec4(fold(iP.xyz, iF.xyz, iD.xyz, iP.w, iF.w, iD.w, 1.12), 1.); }
`;

export function createHero(U) {
  const N = 1 + ROOM.length, geo = richGeometry(), at = ['iP', 'iF', 'iD'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); return a; });
  const mesh = new THREE.Mesh(geo, wingMaterial(U, VERT, { hero: true })); mesh.name = 'heroes'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const group = new THREE.Group(); group.name = 'heroes'; group.add(mesh);
  const P = V(), P1 = V(), P2 = V(), F = V(), D = V(), X = V(), Y = V(), vel = V(), toCam = V(), lens = V(), q = V(), roll = new THREE.Quaternion();
  const set = (i, S, a0, a1) => { at[0].setXYZW(i, P.x, P.y, P.z, S); at[1].setXYZW(i, F.x, F.y, F.z, a0); at[2].setXYZW(i, D.x, D.y, D.z, a1); };
  // attitude in the air: back to the lens and the sky, nose along the path as the lens sees it
  const fly = (t, ph) => {
    toCam.copy(U.uCam.value).sub(P).normalize();
    D.copy(toCam).addScaledVector(UP, 0.5).addScaledVector(U.uCamR.value, 0.45 * Math.sin(t * 3.1 + ph * 9)).normalize();
    F.copy(vel).addScaledVector(D, -vel.dot(D)).addScaledVector(U.uCamU.value, 5).normalize();
  };

  function nose(t, parts) {
    const A = parts?.panther?.anchors, h = parts?.panther?.rig?.head;
    if (t < IN[0][0] || t > 15.75 || !A) return false;
    if (h) { X.set(h[0], h[1], h[2]); Y.set(h[3], h[4], h[5]); } else { X.copy(A.nose).sub(A.head).normalize(); Y.copy(UP).addScaledVector(X, -X.y).normalize(); }
    const S = 1.45, sp = 5.6;
    P.copy(A.nose).addScaledVector(X, 1.0).addScaledVector(Y, -0.75); // on the nose, head up, back to the lens
    if (t < EV.noseLanding) {
      offset(t, q); offset(t - 0.02, vel).sub(q).multiplyScalar(-50); P.add(q);
      const land = ss(EV.noseLanding - 0.12, EV.noseLanding, t), x = beat(t, sp, 0.2);
      P.y += (-Math.cos(x) * 0.34 + fbm1(t * 3.3, 7) * 0.7) * (1 - land); P.z += fbm1(t * 2.9, 9) * 0.8 * (1 - land);
      fly(t, 0.2);
      if (land > 0) { F.lerp(q.copy(X).multiplyScalar(-0.3).addScaledVector(Y, 0.95), land).normalize(); D.lerp(q.copy(X).addScaledVector(Y, 0.25), land).normalize(); }
      const a = lerp(flap(t, sp, 0.2), 0.95, land * 0.8); set(0, S, a, a * 0.92 - 0.06); return true;
    }
    F.copy(X).multiplyScalar(-0.3).addScaledVector(Y, 0.95); D.copy(X).addScaledVector(Y, 0.25);
    if (t < EV.sneeze) {
      const s = t - EV.noseLanding, settle = Math.exp(-s * 7);
      // every breath in pulls at it: wings up, holding on
      const suck = Math.max(ss(EV.ah1, EV.ah1 + 0.2, t) * (1 - ss(EV.ah1 + 0.24, EV.ah1 + 0.38, t)), ss(EV.ah2, EV.ah2 + 0.25, t));
      let a = lerp(rest(s, 1.5, 0.62), 0.95, settle); a = lerp(a, 0.75 + 0.22 * Math.sin(t * 57), suck);
      P.addScaledVector(D, -0.12 * suck); F.addScaledVector(U.uCamR.value, 0.12 * Math.sin(t * 1.3) + 0.1 * suck * Math.sin(t * 43)).normalize();
      set(0, S, a, a * 0.9); return true;
    }
    // whipped off his nose, flat against the lens, a moment of thought, down it goes
    const { x: tw, y: th } = U.uTan.value, z = 2.4, span = 0.4; // share of the frame width
    const slide = Math.max(0, t - LET_GO), k = clamp((t - EV.sneeze) / (HIT - EV.sneeze)), hit = Math.exp(-Math.max(0, t - HIT) * 16);
    lens.copy(U.uCam.value).addScaledVector(U.uCamF.value, z).addScaledVector(U.uCamR.value, (0.50 + 0.02 * Math.sin(t * 50) * hit) * tw * z).addScaledVector(U.uCamU.value, (0.47 - slide * 0.35 - slide * slide * 17) * th * z);
    const size = lerp(S, (span * tw * z) * (1 + 0.45 * hit), k * k), kk = k ** 1.7;
    P.lerp(RELEASE, ss(EV.sneeze + 0.005, EV.sneeze + 0.035, t)).lerp(lens, kk);
    if (k < 1) { // tumbling
      roll.setFromAxisAngle(q.set(0.5, 0.3, 0.8).normalize(), k * 8.6); F.applyQuaternion(roll); D.applyQuaternion(roll);
      set(0, size, 1.25 - 0.9 * k, 1.1 - 0.8 * k); return true;
    }
    const an = -0.42 + slide * 1.6; // belly on the glass, wings spread
    D.copy(U.uCamF.value).addScaledVector(U.uCamR.value, 0.12).normalize(); F.copy(U.uCamU.value).multiplyScalar(Math.cos(an)).addScaledVector(U.uCamR.value, Math.sin(an));
    const tw2 = t > HIT + 0.12 ? 0.05 * Math.sin(t * 70) : 0; set(0, size, -0.02 + tw2, 0.02 - tw2); return true;
  }

  function street(t) {
    if (t < STREET[0][0] || t > 7.2) return false;
    P.fromArray(spline(STREET, t)); P1.fromArray(spline(STREET, t - 0.02)); vel.copy(P).sub(P1).multiplyScalar(50);
    const sp = 6.4, x = beat(t, sp, 0.2); P.y += -Math.cos(x) * 0.42 + fbm1(t * 3.1, 3) * 0.6; P.z += fbm1(t * 2.7, 5) * 0.7;
    fly(t, 0.2); const a = flap(t, sp, 0.2); set(1, 1.5 * ss(STREET[0][0], STREET[0][0] + 0.16, t), a, a * 0.92 - 0.04); return true;
  }

  function room(r, i, t) {
    const path = typeof r.path === 'function' ? r.path(t) : r.path, t0 = path[0][0];
    if (t < t0 || t > path[path.length - 1][0]) return false;
    P.fromArray(spline(path, t)); P1.fromArray(spline(path, t - 0.02)); vel.copy(P).sub(P1).multiplyScalar(50);
    let sit = 0; for (const [a, b] of r.seats) sit = Math.max(sit, ss(a - 0.1, a, t) * (1 - ss(b, b + 0.06, t)));
    const air = 1 - sit, x = beat(t, r.sp, r.ph), amp = r.amp ?? 4;
    P.x += fbm1(t * 1.7, i * 7 + 1) * amp * air; P.y += (-Math.cos(x) * 0.275 + fbm1(t * 1.9, i * 7 + 2)) * amp * air; P.z += fbm1(t * 1.6, i * 7 + 3) * amp * air;
    if (sit > 0) for (const [a, b] of r.seats) if (t >= a - 0.1 && t <= b + 0.06) { P2.fromArray(r.at(t)); P.lerp(P2, sit); }
    fly(t, r.ph); if (sit > 0) { D.lerp(r.D, sit).normalize(); F.lerp(r.F, sit).normalize(); }
    const a = lerp(flap(t, r.sp, r.ph), r.per ? rest(t, r.per, r.ph) : 0, sit);
    set(i, r.S * ss(t0, t0 + (r.grow ?? 0.35), t), a, a * 0.92 - 0.04 * air); return true;
  }

  return {
    group, mesh,
    update(t, parts) {
      let any = nose(t, parts); if (!any) at[0].setW(0, 0);
      (t < SHOTS[1].start ? HOOK : ROOM).forEach((r, i) => { const on = room(r, i + 1, t); if (!on) at[0].setW(i + 1, 0); any = any || on; });
      if (street(t)) any = true;
      group.visible = any; if (any) for (const a of at) a.needsUpdate = true;
    },
    count: () => (group.visible ? N : 0),
  };
}
