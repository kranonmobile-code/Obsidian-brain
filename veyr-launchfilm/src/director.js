// Camera for every shot. cameraAt(t) is pure; applyCamera adds impact shake and handheld drift.
import * as THREE from 'three';
import { shotAt, shakeAmp, EV, PRESS } from './timeline.js';
import { spline, track, fbm1, ease, ss, inv, lerp, smooth, smoother, clamp } from './util.js';

const CAM = {
  // skimming the roofs, looking up: the sole of a giant paw comes down on the V tower
  S1: {
    p: [[0, [9.5, 11.4, 13.4]], [0.47, [8.4, 11.7, 13]], [1.3, [9.4, 13.2, 13.6]], [2.2, [13, 14.6, 15]]],
    l: [[0, [-17.5, 20.5, 9.6]], [0.47, [-17.5, 16.8, 9.8]], [1.3, [-17.8, 17, 8.8]], [2.2, [-18, 33, 3]]],
    fov: [[0, 45], [0.47, 43], [1.3, 45], [2.2, 52]],
  },
  // crane back and up until the whole animal fits against the sun
  S2: {
    p: [[2.2, [34, 17, 8]], [2.9, [66, 22, 4]], [3.7, [92, 29, 1]], [4.7, [103, 34, 0]]],
    l: [[2.2, [-14, 25, -2]], [2.9, [-20, 32, -8]], [3.7, [-28, 38, -12]], [4.7, [-30, 40, -13]]],
    fov: [[2.2, 50], [4.7, 56]],
  },
  // from the hole in the wall, banking into the wet street, heading for the light, under his belly
  S3: {
    p: [[4.7, [31, 84, 34]], [5.05, [27, 50, 14]], [5.35, [19, 19, -2.5]], [5.6, [8, 7.2, -5]], [6.1, [-12.5, 4.5, -5]], [6.5, [-18.6, 4.0, -5]], [7.2, [-21.5, 4.6, -5]]],
    l: [[4.7, [-44, 134, -62]], [5.0, [-50, 88, -56]], [5.3, [-50, 14, -16]], [5.6, [-62, 8, -6]], [6.1, [-36, 7.5, -7]], [6.5, [-36, 10, -8]], [7.2, [-38, 17, -7.5]]],
    fov: [[4.7, 50], [5.35, 64], [6.1, 62], [7.2, 60]],
    roll: [[4.7, 0], [5.2, -16], [5.6, -5], [6.0, 0]],
  },
  // behind him, low sun ahead
  S4: {
    p: [[7.2, [128, 31, 5]], [8.8, [113, 27, 1]]],
    l: [[7.2, [40, 25, -9]], [8.8, [40, 23.5, -9]]],
    fov: [[7.2, 42], [8.8, 39]],
  },
  // in front of him: leap, landing, face
  S5: {
    p: [[8.8, [-62, 15.5, -2]], [9.3, [-54, 17, -3]], [10.4, [-58, 24, -3]], [14.0, [-46.5, 23.5, -7.5]]],
    l: [[8.8, [0, 27, -9]], [9.3, [-8, 18, -10]], [10.4, [-10, 29, -10]], [14.0, [-15, 23, -10]]],
    fov: [[8.8, 56], [10.4, 50], [14, 40]],
  },
  S6: {
    p: [[14.0, [-46.5, 23.5, -7.5]], [14.9, [-46, 22.5, -8]], [15.1, [-54, 26, -6.5]], [15.8, [-60, 27, -5.5]]],
    l: [[14.0, [-15, 23, -10]], [14.9, [-15, 24.5, -10]], [15.1, [-19, 18, -10]], [15.45, [-17, 21, -10]], [15.8, [-12, 31, -10]]],
    fov: [[14, 40], [14.9, 38], [15.1, 47], [15.8, 50]],
  },
  // the last key, almost still; high enough to read the emblem on its roof
  S7: {
    p: [[15.8, [106, 42, 13]], [18.3, [100, 38, 10.5]], [20.2, [98, 35, 9.5]], [20.7, [97.5, 35, 9.5]]],
    l: [[15.8, [58, 19, -5]], [18.3, [57, 19.5, -5]], [20.2, [60, 17.5, -5]], [20.7, [61, 16.5, -5]]],
    fov: [[15.8, 46], [18.3, 42], [20.7, 42]],
  },
  // blown back in one move: city -> keyboard -> desk
  S8: {
    p: [[20.7, [97.5, 35, 9.5]], [21.1, [106, 44, 34]], [21.7, [104, 82, 110]], [22.4, [72, 138, 252]], [23.2, [28, 176, 412]], [24.0, [6, 188, 492]], [24.5, [4, 187, 498]]],
    l: [[20.7, [61, 16.5, -5]], [21.1, [48, 12, -6]], [21.7, [18, 4, -8]], [22.4, [4, 18, -14]], [23.2, [0, 50, -28]], [24.0, [0, 66, -44]], [24.5, [0, 68, -46]]],
    fov: [[20.7, 42], [21.2, 58], [22.4, 52], [24, 47], [24.5, 47]],
  },
  S9: {
    p: [[24.5, [4, 187, 498]], [26.5, [0, 152, 446]], [27.0, [0, 150, 440]]],
    l: [[24.5, [0, 68, -46]], [26.5, [0, 80, -62]], [27.0, [0, 81, -62]]],
    fov: [[24.5, 47], [26.5, 40], [27, 40]],
    ease: true,
  },
  S10: {
    p: [[27.0, [0, 150, 440]], [30.0, [0, 148, 428]]],
    l: [[27.0, [0, 81, -62]], [30.0, [0, 80, -62]]],
    fov: [[27, 40], [30, 40]],
  },
};

export function cameraAt(t) {
  const s = shotAt(t), c = CAM[s.id];
  let u = t;
  if (c.ease) u = lerp(s.start, s.end, smoother(inv(s.start, s.end, t)));
  return {
    shot: s.id,
    p: spline(c.p, u),
    l: spline(c.l, u),
    fov: track(c.fov, u),
    roll: c.roll ? track(c.roll, t) : 0,
  };
}

const _z = new THREE.Vector3();
export function applyCamera(camera, t) {
  const c = cameraAt(t), a = shakeAmp(t);
  const idx = c.shot.charCodeAt(1) + c.shot.length * 7;
  const dist = Math.hypot(c.p[0] - c.l[0], c.p[1] - c.l[1], c.p[2] - c.l[2]);
  const near = clamp(60 / dist, 0.05, 1.4); // no visible shake in the far wide shots
  const drift = c.shot === 'S9' || c.shot === 'S10' ? 0.12 : 0.5;
  camera.position.set(
    c.p[0] + (fbm1(t * 0.7, idx) * drift + fbm1(t * 13, idx + 3) * a * 0.75) * near,
    c.p[1] + (fbm1(t * 0.8, idx + 1) * drift + fbm1(t * 15, idx + 4) * a * 1.1) * near,
    c.p[2] + (fbm1(t * 0.6, idx + 2) * drift + fbm1(t * 14, idx + 5) * a * 0.75) * near,
  );
  camera.up.set(0, 1, 0);
  camera.lookAt(c.l[0], c.l[1], c.l[2]);
  camera.rotateZ(THREE.MathUtils.degToRad(c.roll + fbm1(t * 11, idx + 6) * a * 1.6 * Math.min(1, near)));
  camera.fov = c.fov;
  camera.near = 0.4;
  camera.far = 4000;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  return c;
}

// A pure camera frame without shake: for placing sky letters and labels
export function cameraFrame(t, aspect = 9 / 16) {
  const c = cameraAt(t);
  const p = new THREE.Vector3(...c.p), f = new THREE.Vector3(...c.l).sub(p).normalize();
  const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, f);
  const th = Math.tan(THREE.MathUtils.degToRad(c.fov) / 2);
  return { p, f, right, up, tanV: th, tanH: th * aspect };
}
