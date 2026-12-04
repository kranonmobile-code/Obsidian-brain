/**
 * Ringsluiting van de AURELIS-lus. Identiek aan los_ring_op / ring_frames in
 * veyr_aurelis_build.py; de pariteitstest vergelijkt beide binnen 1e-6.
 *
 * N schakels met vlakke steek p en een starre sluitkoorde Lc liggen op een
 * cirkel met straal R zodat  N*2*asin(p/2R) + 2*asin(Lc/2R) = 2*pi.
 *
 * Frame per schakel (zelfde conventie als Blender): X langs de koorde,
 * Y = ring-as (bandbreedte), Z = radiaal naar buiten, oorsprong = koordemidden.
 * De lus ligt in het XY-vlak, de sluiting gecentreerd op +Y.
 */
import { Matrix4, Vector3 } from 'three';

export function solveRing(n, pitch, lc) {
  const f = (R) => n * 2 * Math.asin(pitch / (2 * R)) + 2 * Math.asin(lc / (2 * R)) - 2 * Math.PI;
  let lo = (Math.max(pitch, lc) / 2) * 1.000001;
  let hi = 1.0;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

function frame(R, a0, a1) {
  const h0 = new Vector3(R * Math.cos(a0), R * Math.sin(a0), 0);
  const h1 = new Vector3(R * Math.cos(a1), R * Math.sin(a1), 0);
  const X = h1.clone().sub(h0).normalize();
  const mid = h0.clone().add(h1).multiplyScalar(0.5);
  let Z = new Vector3(mid.x, mid.y, 0).normalize();
  Z = Z.sub(X.clone().multiplyScalar(Z.dot(X))).normalize();
  const Y = new Vector3().crossVectors(Z, X);
  return new Matrix4().makeBasis(X, Y, Z).setPosition(mid);
}

export function ringFrames(n, pitch, lc) {
  const R = solveRing(n, pitch, lc);
  const tl = 2 * Math.asin(pitch / (2 * R));
  const tc = 2 * Math.asin(lc / (2 * R));
  const links = [];
  for (let k = 0; k < n; k++) {
    const a0 = Math.PI / 2 + tc / 2 + k * tl;
    links.push(frame(R, a0, a0 + tl));
  }
  const clasp = frame(R, Math.PI / 2 - tc / 2, Math.PI / 2 + tc / 2);
  return { R, links, clasp };
}

/** Grootste afwijking tegen de JSON die Blender schreef (rijen van 4x4). */
export function parity(json) {
  const { R, links, clasp } = ringFrames(json.n, json.pitch_m, json.lc_m);
  let worst = Math.abs(R - json.R_m);
  const cmp = (M, rows) => {
    const e = M.elements; // kolomvolgorde
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      worst = Math.max(worst, Math.abs(e[c * 4 + r] - rows[r][c]));
    }
  };
  links.forEach((M, k) => cmp(M, json.schakels[k]));
  cmp(clasp, json.sluiting);
  return worst;
}
