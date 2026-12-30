// How many sub-frames does the frame at time t need? As many as things move, in pixels, while the shutter is open.
import * as THREE from 'three';
import { FPS } from '../config.js';
import { applyCamera } from '../director.js';
import { poseAt } from '../acting.js';
import { solve } from '../panther/rig.js';
import { clamp } from '../util.js';

const A = new THREE.PerspectiveCamera(50, 9 / 16, 0.4, 4000), B = A.clone();
const p = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3();
export function motionPx(t, h = 1920, shutter = 0.5) {
  applyCamera(A, t); applyCamera(B, t + shutter / FPS);
  let m = 0;
  const px = (u, v, cu, cv) => { a.copy(u).project(cu); b.copy(v).project(cv); if (Math.abs(a.x) > 1.1 || Math.abs(a.y) > 1.1 || a.z > 1) return 0; return Math.hypot((a.x - b.x) * A.aspect, a.y - b.y) * h * 0.5; };
  // points spread over the picture at typical distances
  const d0 = A.position.length() * 0.25 + 12, list = [];
  for (const d of [d0, d0 * 2.5]) for (const x of [-0.7, 0, 0.7]) for (const y of [-0.7, 0, 0.7]) { p.set(x, y, 0.5).unproject(A).sub(A.position).normalize().multiplyScalar(d).add(A.position); list.push(px(p, p, A, B)); }
  list.sort((x, y) => x - y); m = list[Math.floor(list.length * 0.7)];
  // the animal
  const u = poseAt(t), v = poseAt(t + shutter / FPS);
  if (u?.pos && v?.pos && u.visible !== false) {
    m = Math.max(m, px(p.fromArray(u.pos), q.fromArray(v.pos), A, B));
    for (const k of ['FL', 'FR', 'HL', 'HR']) if (u.paws?.[k] && v.paws?.[k]) m = Math.max(m, 0.7 * px(p.fromArray(u.paws[k]), q.fromArray(v.paws[k]), A, B));
    // nose and tail swing a lot while his body stands still
    const r = solve(u, t), s = solve(v, t + shutter / FPS), at = (g, o = 0) => [0, 1, 2].map((i) => g[9 + i] + g[i] * o), on = (o, g, k, w = 0) => o.fromArray(at(g, w)).multiplyScalar(k);
    m = Math.max(m, px(on(p, r.head, r.scale, 5.7), on(q, s.head, s.scale, 5.7), A, B));
    for (const i of [4, 8, 12, 16]) m = Math.max(m, 0.8 * px(on(p, r.tail[i], r.scale), on(q, s.tail[i], s.scale), A, B));
  }
  return m;
}
export function autoSub(t, h = 1920, { min = 6, max = 24, shutter = 0.5 } = {}) {
  return clamp(Math.ceil(motionPx(t, h, shutter) / 2.2), min, max);
}
