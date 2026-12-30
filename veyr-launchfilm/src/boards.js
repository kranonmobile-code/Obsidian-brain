// Where the typed text hangs in the sky, per shot. Placed through the camera so the framing
// always works: x/y are screen fractions (-1..1) of the FIRST letter's left/bottom edge at tRef,
// hFrac = letter height as a fraction of the full frame height, dist = distance from the camera.
import * as THREE from 'three';
import { cameraFrame } from './director.js';

const DEF = {
  S1: { tRef: 2.15, dist: 95, x: -0.3, y: 0.46, hFrac: 0.19 },
  S2: { tRef: 4.5, dist: 330, x: -0.56, y: 0.42, hFrac: 0.17 },
  S3: { tRef: 7.12, dist: 120, x: -0.62, y: 0.26, hFrac: 0.17 },
  S4: { tRef: 8.2, dist: 190, x: -0.86, y: 0.56, hFrac: 0.15 },
  S5: { tRef: 13.9, dist: 210, x: -0.9, y: 0.6, hFrac: 0.138 },
  S6: { tRef: 15.75, dist: 210, x: -0.86, y: 0.5, hFrac: 0.14 },
  S7: { tRef: 18.6, dist: 330, x: -0.8, y: 2.4, hFrac: 0.13 }, // out of the picture: here the emblem is alone
};
const cache = {};
// { origin, right, up, normal, h, advance, lineStep, cols }: letter i sits at
// origin + right * advance * (i % cols) - up * lineStep * floor(i / cols)
export function boardOf(shot) {
  if (cache[shot]) return cache[shot];
  const d = DEF[shot];
  if (!d) return null;
  const c = cameraFrame(d.tRef);
  const halfW = c.tanH * d.dist, halfH = c.tanV * d.dist;
  const h = d.hFrac * 2 * halfH;
  const origin = c.p.clone().addScaledVector(c.f, d.dist).addScaledVector(c.right, d.x * halfW).addScaledVector(c.up, d.y * halfH);
  const advance = h * 0.8;
  return (cache[shot] = {
    origin, right: c.right.clone(), up: c.up.clone(), normal: c.f.clone().negate(),
    h, advance, lineStep: h * 1.18, cols: Math.max(1, Math.floor((halfW * (1 - d.x)) / advance + 0.25)),
  });
}
export const letterPos = (shot, i, out = new THREE.Vector3()) => {
  const b = boardOf(shot);
  return out.copy(b.origin).addScaledVector(b.right, b.advance * (i % b.cols)).addScaledVector(b.up, -b.lineStep * Math.floor(i / b.cols));
};
