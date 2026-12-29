// Camera for every shot. cameraAt(t) is pure; applyCamera adds impact shake and handheld drift.
import * as THREE from 'three';
import { shotAt, shakeAmp, EV, PRESS } from './timeline.js';
import { spline, track, fbm1, ease, ss, inv, lerp, smooth, smoother, clamp } from './util.js';

const CAM = {
  // low between the roofs, sun behind the paw
  S1: {
    p: [[0, [17, 22.5, 21]], [0.47, [13.5, 19.5, 19.6]], [1.35, [11.5, 18.6, 19.2]], [2.2, [14, 17.4, 20.4]]],
    l: [[0, [-17.5, 15, 10]], [0.47, [-17.5, 12.5, 10]], [1.35, [-17.8, 15, 10]], [2.2, [-20, 30, 9]]],
    fov: [[0, 47], [0.47, 44], [2.2, 50]],
  },
  // crane back and up until the whole animal fits against the sun
  S2: {
    p: [[2.2, [34, 17, 8]], [2.9, [66, 22, 4]], [3.7, [92, 29, 1]], [4.7, [103, 34, 0]]],
    l: [[2.2, [-14, 25, -2]], [2.9, [-20, 32, -8]], [3.7, [-28, 38, -12]], [4.7, [-30, 40, -13]]],
    fov: [[2.2, 50], [4.7, 56]],
  },
  // drop into the canyon, under the belly
  S3: {
    p: [[4.7, [-16, 66, 92]], [5.15, [-18.5, 42, 58]], [5.5, [-21.5, 15, 28]], [5.8, [-23, 6.6, 12]], [6.1, [-26, 5.4, 3.5]], [6.5, [-28.5, 5.8, -1]], [7.2, [-29.5, 8.5, -3.5]]],
    l: [[4.7, [-46, 118, -62]], [5.1, [-42, 84, -62]], [5.5, [-27, 12, -20]], [6.0, [-33, 9, -10]], [6.3, [-34.5, 9, -10]], [6.75, [-33, 26, -24]], [7.2, [-31, 34, -24]]],
    fov: [[4.7, 52], [5.5, 66], [7.2, 64]],
    roll: [[4.7, 0], [5.4, -9], [5.9, 6], [6.5, 0]],
  },
  // behind him, low sun ahead
  S4: {
    p: [[7.2, [104, 25, 2]], [8.8, [94, 23, 0]]],
    l: [[7.2, [40, 21, -9]], [8.8, [40, 19, -9]]],
    fov: [[7.2, 40], [8.8, 38]],
  },
  // in front of him: leap, landing, face
  S5: {
    p: [[8.8, [-62, 15.5, -2]], [9.3, [-54, 17, -3]], [10.4, [-58, 24, -3]], [14.0, [-46.5, 23.5, -7.5]]],
    l: [[8.8, [0, 27, -9]], [9.3, [-8, 18, -10]], [10.4, [-10, 29, -10]], [14.0, [-15, 23, -10]]],
    fov: [[8.8, 56], [10.4, 50], [14, 40]],
  },
  S6: {
    p: [[14.0, [-46.5, 23.5, -7.5]], [14.9, [-45, 23, -8]], [15.1, [-51, 24, -7]], [15.8, [-56, 25.5, -6]]],
    l: [[14.0, [-15, 23, -10]], [14.9, [-15, 24, -10]], [15.1, [-16, 21, -10]], [15.8, [-12, 31, -10]]],
    fov: [[14, 40], [14.9, 38], [15.1, 46], [15.8, 50]],
  },
  // the last key, almost still
  S7: {
    p: [[15.8, [103, 31, 13]], [18.3, [98, 28, 10.5]], [20.2, [96, 26.5, 9.5]], [20.7, [95.5, 26.5, 9.5]]],
    l: [[15.8, [60, 19, -5]], [18.3, [59, 19.5, -5]], [20.2, [62, 17, -5]], [20.7, [63, 16, -5]]],
    fov: [[15.8, 46], [18.3, 42], [20.7, 42]],
  },
  // blown back in one move: city -> keyboard -> desk
  S8: {
    p: [[20.7, [95.5, 26.5, 9.5]], [21.1, [106, 38, 34]], [21.7, [104, 82, 110]], [22.4, [78, 145, 262]], [23.2, [36, 205, 460]], [24.0, [9, 236, 610]], [24.5, [6, 238, 626]]],
    l: [[20.7, [63, 16, -5]], [21.1, [48, 12, -6]], [21.7, [18, 4, -8]], [22.4, [4, 16, -14]], [23.2, [0, 42, -28]], [24.0, [0, 58, -40]], [24.5, [0, 60, -42]]],
    fov: [[20.7, 42], [21.2, 58], [22.4, 52], [24, 47], [24.5, 47]],
  },
  S9: {
    p: [[24.5, [6, 238, 626]], [26.6, [0, 152, 446]], [27.0, [0, 150, 440]]],
    l: [[24.5, [0, 60, -42]], [26.6, [0, 80, -62]], [27.0, [0, 81, -62]]],
    fov: [[24.5, 47], [26.6, 40], [27, 40]],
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
