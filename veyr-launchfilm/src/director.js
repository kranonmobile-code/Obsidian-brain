// Camera for every shot. cameraAt(t) is pure; applyCamera adds impact shake and handheld drift.
import * as THREE from 'three';
import { shotAt, takeOf, shakeAmp, EV, PRESS } from './timeline.js';
import { spline, track, fbm1, ease, ss, inv, lerp, smooth, smoother, clamp } from './util.js';

const CAM = {
  // skimming the roofs, looking up: the sole of a giant paw comes down on the V tower
  S1: {
    p: [[0, [11.5, 13.2, 13.4]], [0.47, [11, 14.6, 13]], [1.3, [12.4, 16, 13.6]], [2.2, [14.5, 16.8, 14.6]]],
    l: [[0, [-17.5, 22.5, 9.8]], [0.47, [-17.5, 15.4, 9.8]], [0.62, [-17.5, 13.4, 9.8]], [1.4, [-17.6, 14.6, 9.4]], [2.2, [-17.8, 19, 7.4]]],
    fov: [[0, 50], [0.47, 46], [1.3, 47], [2.2, 52]],
  },
  // crane back and up until the whole animal fits against the sun
  S2: {
    p: [[2.2, [34, 17, 8]], [2.9, [62, 21.5, 4.5]], [3.6, [79, 26, 2.4]], [4.7, [86, 28.5, 1.4]]],
    l: [[2.2, [-14, 25, -2]], [2.9, [-19, 31.5, -8]], [3.6, [-26, 37.5, -15]], [4.7, [-28, 39.5, -18]]],
    fov: [[2.2, 50], [4.7, 54]],
  },
  // from the hole in the wall, banking into the wet street, heading for the light, under his belly
  S3: {
    p: [[4.7, [31, 84, 34]], [5.05, [23, 57, 22]], [5.35, [4, 35, 10]], [5.6, [-8, 27, 4.6]], [5.8, [-8.6, 17, -3.4]], [6.0, [-11.5, 8, -5]], [6.25, [-21, 4.4, -5]], [6.6, [-38, 4.2, -5]], [6.9, [-50, 7.4, -5]], [7.2, [-58, 15.8, -5]]],
    l: [[4.7, [-44, 134, -62]], [5.0, [-50, 88, -56]], [5.3, [-41, 20, -15]], [5.6, [-36, 14.5, -10.4]], [5.8, [-38, 8.4, -8.6]], [6.0, [-46, 6.4, -6]], [6.25, [-60, 6, -5.4]], [6.6, [-76, 9, -5.4]], [6.9, [-94, 20, -5.4]], [7.2, [-112, 38, -5.4]]],
    fov: [[4.7, 50], [5.35, 56], [5.9, 64], [6.6, 64], [7.2, 58]],
    roll: [[4.7, 0], [5.15, -14], [5.6, -3], [5.95, 5], [6.4, 0]],
  },
  // what the prey sees: his face low over the roofs, backside in the air
  S4: {
    p: [[7.2, [-46, 36, -3.6]], [8.8, [-38, 33.5, -4.6]]],
    l: [[7.2, [22, 26, -5]], [8.8, [22, 24.5, -5]]],
    fov: [[7.2, 37], [8.8, 32]],
  },
  // in front of him: leap, landing, face
  S5: {
    p: [[8.8, [-62, 19, -4]], [9.3, [-55, 19.5, -5]], [10.4, [-66, 25, -3]], [14.0, [-70, 24, -6.6]]],
    l: [[8.8, [0, 40, -9]], [9.12, [0, 34, -10]], [9.3, [-8, 21, -10]], [9.45, [-9, 19, -10]], [10.4, [-10, 28.5, -10]], [14.0, [-15, 23.2, -10]]],
    fov: [[8.8, 58], [9.3, 57], [10.4, 40], [14, 24]], // slowly back while the lens gets longer: the sky closes in on him
  },
  S6: {
    p: [[14.0, [-70, 24, -6.6]], [14.9, [-69.6, 23, -7]], [15.1, [-78, 26.6, -5.8]], [15.6, [-85, 28, -5]], [16.0, [-86.5, 28.2, -4.8]]],
    l: [[14.0, [-15, 23, -10]], [14.9, [-15, 24.5, -10]], [15.1, [-19, 18, -10]], [15.3, [-17.6, 20, -10]], [15.6, [-12, 30.6, -10]], [16.0, [-12, 31.2, -10]]],
    fov: [[14, 24], [14.9, 23], [15.1, 30], [15.6, 32], [16.0, 32]],
  },
  // the last key: first the emblem on its roof, then up to the face that hangs over it
  S7a: {
    p: [[16.0, [91.4, 37, 4.4]], [16.3, [92.4, 37.2, 4.7]], [16.95, [103.5, 38.4, 9.7]], [18.5, [99.5, 36.9, 8.6]]],
    l: [[16.0, [70.2, 11.8, -5.9]], [16.3, [69.8, 12.2, -5.9]], [16.95, [61.5, 20.2, -6.4]], [18.5, [61.5, 20.4, -6.4]]],
    fov: [[16.0, 43.5], [16.3, 43.5], [16.95, 48], [18.5, 46]],
  },
  // from EV.cut7: he walks off into the sun. We sink to the height of the key he left alone, until the gap under his tail is a strip of sky
  S7: {
    p: [[18.5, [146, 40, 24]], [19.3, [136, 21, 15]], [20.2, [132, 18, 14]], [20.36, [131, 18.4, 14]], [20.7, [124, 31, 17]]],
    l: [[18.5, [56, 20, -6]], [19.3, [58, 19.4, -4]], [20.2, [60, 18, -4]], [20.36, [60, 17.4, -4]], [20.7, [58, 15, -5]]],
    fov: [[18.5, 40], [19.3, 42], [20.2, 41], [20.7, 48]],
  },
  // blown back in one move: city -> keyboard -> desk
  S8: {
    p: [[20.7, [124, 31, 17]], [21.1, [118, 49, 42]], [21.7, [104, 82, 110]], [22.4, [72, 138, 252]], [23.2, [28, 176, 412]], [24.0, [6, 188, 492]], [24.5, [4, 187, 498]]],
    l: [[20.7, [58, 15, -5]], [21.1, [46, 11.6, -6]], [21.7, [18, 4, -8]], [22.4, [4, 18, -14]], [23.2, [0, 50, -28]], [24.0, [0, 66, -44]], [24.5, [0, 68, -46]]],
    fov: [[20.7, 48], [21.2, 58], [22.4, 52], [24, 47], [24.5, 47]],
  },
  S9: {
    p: [[24.5, [4, 187, 498]], [25.6, [1, 158, 452]], [26.4, [0, 149, 434]], [27.6, [0.2, 144, 422]]],
    l: [[24.5, [0, 68, -46]], [25.6, [0, 77, -60]], [26.4, [0.1, 78, -62]], [27.6, [0.3, 76, -62]]],
    fov: [[24.5, 47], [26.2, 40], [27.6, 40]],
  },
  S10: {
    p: [[27.6, [0.2, 144, 422]], [28.4, [0.4, 141, 414]], [30.0, [1.2, 132, 388]]],
    l: [[27.6, [0.3, 76, -62]], [28.4, [0.5, 75, -62]], [30.0, [1.2, 67, -62]]],
    fov: [[27.6, 40], [30, 39]],
  },
};

export function cameraAt(t) {
  const s = shotAt(t), c = CAM[s.id === 'S7' && t < EV.cut7 ? 'S7a' : s.id];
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
  const take = takeOf(c.shot), idx = take.charCodeAt(1) + take.length * 7;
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
