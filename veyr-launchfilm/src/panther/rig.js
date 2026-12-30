// Pose -> bone frames. Pure maths, no scene graph, no state. Everything inside works in "rig units" (world / scale).
import {
  add, sub, mul, mad, mix, dot, cross, length, norm, dist, X, Y, Z, O, make, frame, point, dir, toLocal, dirLocal, compose, at, euler, blend, rotAxis, inverse, scaled,
  clamp, lerp, ss, smoothMax, smoothMin, hermite, IDENT,
} from './math.js';
import { J, LEN, SOLE, TOES, TOE_SCALE, NECK_AXIS, SPINE_X, HALVES, LEGS, BONES, BONE, legBind, side } from './skeleton.js';
import { EYE, EAR_AT, HINGE, WHISK_AT } from './head.js';
import { KEYS } from '../config.js';
import { keyState } from '../timeline.js';

const PI = Math.PI, UP = [0, 1, 0];
export const TAIL_N = 16; // chain segments

// ---- bind frames, inverted once
const BIND = {};
SPINE_X.forEach((x, i) => (BIND['sp' + i] = make([1, 0, 0], UP, [0, 0, 1], [x, 0, 0])));
const collarBind = frame(J.collar, NECK_AXIS, [0, 0, 1]), headBind = make([1, 0, 0], UP, [0, 0, 1], J.head);
BIND.collar = collarBind;
BIND.neck2 = frame(mad(J.neck, NECK_AXIS, LEN.neck * 0.8), NECK_AXIS, [0, 0, 1]);
BIND.head = headBind;
BIND.jaw = at(headBind, add(J.head, HINGE));
BIND.whiR = at(headBind, add(J.head, WHISK_AT)); BIND.whiL = at(headBind, add(J.head, side(WHISK_AT, -1)));
BIND.earR = at(headBind, add(J.head, EAR_AT)); BIND.earL = at(headBind, add(J.head, side(EAR_AT, -1)));
const legB = Object.fromEntries(LEGS.map((l) => [l, legBind(l)]));
// toe frame inside the paw frame
const toeLocal = (i, s, k, spread = 0, curl = 0) => {
  const T = TOES[i], y = -(T.yaw * (1 + 1.5 * spread) + Math.sign(T.yaw) * 0.05 * spread) * s;
  return euler(y, curl, 0, [T.at[0] * k, T.at[1] * k, (T.at[2] * (1 + 0.1 * spread)) * s * k]);
};
for (const l of LEGS) {
  const s = l[1] === 'R' ? 1 : -1;
  for (const b in legB[l]) BIND[l + b] = legB[l][b];
  for (let i = 0; i < 4; i++) BIND[l + 't' + i] = compose(legB[l].paw, toeLocal(i, s, TOE_SCALE[l[0]]));
}
const INV = Object.fromEntries(Object.entries(BIND).map(([k, f]) => [k, inverse(f)]));
export { BIND };

// ---- what is under a point of the city: street (0) or the roof of a block. cover = 1 on the roof, 0 beside it
export function support(x, z, t) {
  let y = 0;
  for (const k of KEYS) {
    const dx = Math.abs(x - k.x) - (k.wU * 5 - 2.4), dz = Math.abs(z - k.z) - (k.dU * 5 - 2.4);
    if (dx > 2.4 || dz > 2.4) continue;
    y = Math.max(y, keyState(k.id, t).roof * (1 - ss(0.6, 2.4, Math.max(dx, dz))));
  }
  return y;
}

// two bones a, b from S to W. bendDir = in-plane direction of the middle joint
function twoBone(S, W, a, b, bend) {
  const v = sub(W, S), L = clamp(length(v), Math.abs(a - b) + 0.05, a + b - 1e-4), d = norm(v);
  const c = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), s = Math.sqrt(1 - c * c);
  return add(S, add(mul(d, a * c), mul(bend, a * s)));
}

export function solve(p, t = 0) {
  const K = p.scale || 1, R = (v) => mul(v, 1 / K), out = {}, h = p.head || {};
  const hipDrop = p.hipDrop || 0, chestDrop = p.chestDrop || 0, sway = p.hipSway || 0, bend = p.spineBend || 0, arch = p.arch || 0;
  const B = euler(p.yaw || 0, p.pitch || 0, p.roll || 0, R(p.pos)), heading = norm([Math.cos(p.yaw || 0), 0, -Math.sin(p.yaw || 0)]);

  // ---- trunk: two frames (pelvis P, chest C), lifted when folded legs would push them up
  const trunk = (liftC, liftP) => {
    const c = [15, liftC - chestDrop, 0], q = [-15, liftP - hipDrop, sway], d = sub(c, q);
    const ap = Math.atan2(d[1], Math.hypot(d[0], d[2])), ay = Math.atan2(-d[2], d[0]);
    return {
      C: compose(B, euler(ay + bend * 0.5, ap * 0.7 - arch * 0.5, 0, c)),
      P: compose(B, euler(ay - bend * 0.5, ap * 0.85 + arch * 0.55, 0, q)), ap, ay,
    };
  };
  let T0 = trunk(0, 0);
  const legs = LEGS.map((id) => {
    const front = id[0] === 'F', s = id[1] === 'R' ? 1 : -1, root = side(front ? J.shoulder : J.hip, s), off = [root[0] - (front ? 15 : -15), root[1], root[2]];
    const given = p.paws && p.paws[id];
    let tw = given;
    if (!tw) { const b = point(B, [front ? 15.2 : -16.2, 0, 6.4 * s]); tw = [b[0] * K, p.floor || 0, b[2] * K]; }
    const ground = Math.max(p.floor || 0, given ? support(tw[0], tw[2], t) : 0);
    const contact = given ? 1 - ss(0.25, 2.8, tw[1] - ground) : 1;
    return { id, front, s, off, T: R(tw), contact, pp: (p.pawPitch && p.pawPitch[id]) || 0 };
  });
  const lift = (pair, F, both, one) => {
    const g = pair.map((l) => {
      const S = point(F, l.off), d = sub(S, l.T), near = 1 - ss(9, 14, Math.hypot(d[0], d[2]));
      return lerp(20, d[1], l.contact * near);
    });
    return smoothMax(0, Math.max(both - Math.max(...g), one - Math.min(...g)), 1.2);
  };
  // the body sinks a little when planted paws are far away, instead of leaving them in the air
  const settle = (pair, F, reach) => {
    let need = 0;
    for (const l of pair) { const d = sub(point(F, l.off), l.T), h = Math.hypot(d[0], d[2]); if (h < reach) need = Math.max(need, l.contact * (1 - ss(12, 17, h)) * (d[1] - Math.sqrt(reach * reach - h * h))); }
    return need > 0 ? Math.min(3.2, (need * need) / (need + 0.4)) : 0; // eased in
  };
  const [FL, FR, HL, HR] = legs;
  const liftC = lift([FL, FR], T0.C, 6.3, 2.6) - settle([FL, FR], T0.C, 21.6), liftP = lift([HL, HR], T0.P, 5.4, 3.0) - settle([HL, HR], T0.P, 27.6);
  T0 = trunk(liftC, liftP);
  const { C, P, ap, ay } = T0;

  // spine: hermite between the two frames
  const span = dist(O(P), O(C)), breath = 1 + 0.010 * Math.sin(t * 2.1);
  SPINE_X.forEach((_, i) => {
    const u = i / 4, k = hermite(O(P), mul(X(P), span), O(C), mul(X(C), span), u);
    const f = u === 0 ? P : u === 1 ? C : frame(k.p, k.d, norm(mix(Z(P), Z(C), u)));
    out['sp' + i] = i >= 2 ? scaled(f, 1, i === 3 ? breath : 1, breath) : f;
  });

  // ---- legs
  for (const l of legs) (l.front ? foreleg : hindleg)(l, l.front ? C : P, out, heading);

  // ---- neck and head
  const dropped = [0, -chestDrop * 0.75 + liftC * 0.35, 0];
  const Fh = compose(B, euler(ay * 0.4 + bend * 0.5, ap * 0.3, 0, dropped));
  const hp = h.pitch || 0, hy = h.yaw || 0, elev = Math.atan2(NECK_AXIS[1], NECK_AXIS[0]);
  const A = point(Fh, add(J.neck, dir(euler(hy * 0.55, elev + 0.8 * hp), [Math.max(6.5, LEN.neck + (h.reach || 0)), 0, 0])));
  let H = compose(at(Fh, A), euler(hy, hp, h.roll || 0));
  if (p.lookAt && p.lookW) {
    const c0 = point(H, sub(J.head, J.atlas)), d = norm(sub(R(p.lookAt), c0)), L = frame(A, d, cross(d, UP));
    H = blend(H, compose(L, euler(0, 0, (h.roll || 0) * 1)), p.lookW, A);
  }
  // the skull is hard: it lands on a roof instead of sinking into it
  { const probes = [[4.2, -2.6, 0], [0.5, -3.6, 0], [5.0, 0.2, 0], [3.2, 2.6, 0], [0, 4, 0]].map((v) => point(H, add(v, sub(J.head, J.atlas))));
    let push = 0; for (const q of probes) { const roof = support(q[0] * K, q[2] * K, t) / K; if (roof > 0) push = Math.max(push, roof + 0.25 - q[1]); }
    if (push > 0) { H = at(H, add(O(H), [0, push, 0])); A[1] += push; } }
  const headF = at(H, point(H, sub(J.head, J.atlas)));
  out.head = headF;
  const N0 = point(C, sub(J.neck, [15, 0, 0])), chord = dist(N0, A), t0 = dir(C, NECK_AXIS);
  const t1 = norm(add(mul(norm(sub(A, N0)), 0.6), mul(dir(H, NECK_AXIS), 0.4)));
  const m0 = mul(t0, chord), m1 = mul(t1, chord), sag = Math.max(0, -(hp + (p.pitch || 0) * 0.5) - 0.3) * 2.0; // ring slides towards a lowered head
  const uc = clamp((LEN.collar + sag) / chord, 0.36, 0.66), nc = hermite(N0, m0, A, m1, uc), n2 = hermite(N0, m0, A, m1, lerp(uc, 1, 0.55));
  out.collar = frame(nc.p, nc.d, norm(mix(Z(C), Z(H), 0.45)));
  out.neck2 = frame(n2.p, n2.d, norm(mix(Z(C), Z(H), 0.75)));

  // jaw, ears
  const jaw = clamp(p.jaw || 0, 0, 1), ears = clamp(p.ears || 0, -1, 1), back = Math.max(0, -ears), fwd = Math.max(0, ears);
  out.jaw = compose(headF, euler(0, -0.68 * jaw, 0, HINGE));
  for (const [n, s] of [['earR', 1], ['earL', -1]]) {
    // forward: turned to the front and upright; back: folded along the neck
    const r = compose(euler(s * (0.18 * fwd - 0.55 * back), 0, 0), euler(0, -0.1 * fwd + 1.05 * back, s * 0.35 * back));
    out[n] = compose(headF, at(r, side(EAR_AT, s)));
  }
  // whiskers: 1 = fanned forward (curious, about to sneeze), -1 = flat along the cheeks
  const wh = clamp(p.whisk || 0, -1, 1), tw = p.twitch || 0;
  for (const [n, s] of [['whiR', 1], ['whiL', -1]]) out[n] = compose(headF, at(euler(s * (0.42 * wh + 0.10 * tw), 0, -s * (0.12 * wh + 0.09 * tw)), side(WHISK_AT, s)));
  // eyes: flattened balls with two lid shells turning around the corner-to-corner axis
  const open = clamp(p.eyes ?? 1), crossE = clamp(p.cross || 0), eyeOut = {};
  for (const [n, s] of [['R', 1], ['L', -1]]) {
    const E = s > 0 ? EYE.frame : EYE.frameL, base = compose(headF, E), flat = scaled(base, EYE.flat, 1, 1);
    out['eye' + n] = flat;
    const wide = 1 + 0.45 * crossE;
    const up = lerp(EYE.shut + 0.03, EYE.up * wide, open), low = lerp(EYE.shut, EYE.low * (1 + 0.2 * crossE), ss(0, 0.8, open));
    out['lidU' + n] = compose(flat, euler(0, up, 0)); out['lidD' + n] = compose(flat, euler(0, low, 0));
    // gaze in head space: ahead by default, at the target when staring, at the nose tip when cross-eyed
    let g = [1, -0.03, 0];
    const gw = p.gazeW ?? p.lookW; // the eyes may go further than the head
    if (p.lookAt && gw) g = norm(mix(g, dirLocal(headF, norm(sub(R(p.lookAt), O(base)))), gw));
    const nose = norm([0.80, -0.30, -0.62 * s]);
    g = norm(mix(g, nose, crossE * 0.42)); // any further and the pupils hide behind the inner corners
    const gl = dirLocal(E, g); // eye-local direction
    const big = 1 + 0.3 * Math.max(crossE, p.dilate || 0), slit = clamp(p.slit || 0) * (1 - crossE); // big when something moves, a slit when he is not impressed
    out['pupil' + n] = scaled(compose(flat, frame([0, 0, 0], gl, [0, 0, 1])), 1, big * (1 + 0.12 * slit), big * (1 - 0.6 * slit));
    eyeOut[n] = base;
  }

  // ---- tail
  const tail = solveTail(p, t, P, K);

  // ---- matrices: posed * inverse(bind); half-way bones at the joints
  const M = new Array(BONES.length);
  for (const b in out) M[BONE[b]] = b in INV ? compose(out[b], INV[b]) : out[b];
  for (const l of LEGS) for (const [n, a, b] of HALVES) {
    const Ma = M[BONE[l + a]], Mb = M[BONE[l + b]], j = O(BIND[l + b]), q = O(out[l + b]), r = blend(Ma, Mb, 0.5, [0, 0, 0]);
    M[BONE[l + n]] = at(r, sub(q, dir(r, j)));
  }
  return { M, frames: out, tail, legs, scale: K, collar: out.collar, head: headF, liftC, liftP };
}

// Sagittal basis of a leg: horizontal when the paw stands, body-fixed when it is in the air
function basis(F, heading, c) {
  const f = norm(mix(X(F), heading, c)), zr = [-heading[2], 0, heading[0]], z0 = norm(mix(Z(F), zr, c)), z = norm(mad(z0, f, -dot(z0, f)));
  return { F: f, U: cross(z, f), Z: z };
}
const wrap = (a) => (a > PI / 2 ? a - 2 * PI : a); // keeps "behind and up" continuous with "behind and down"

// forward shift for a wrist at (ahead a, up u, sideways z) of the shoulder; zero wherever a real leg can go
function clearShoulder(a, u, z) {
  const Lmin = 4.9, r2 = Lmin * Lmin - z * z - Math.min(u, 0) ** 2; let to = a;
  if (r2 > 0 && u <= Lmin) {
    const m = Math.sqrt(r2), front = ss(-3, -0.4, a), inside = ss(0, 1.2, Lmin - Math.hypot(a, u, z));
    if (Math.hypot(a, Math.min(u, 0), z) < Lmin) to = a >= 0 ? Math.max(a, m) : lerp(a, lerp(Math.min(a, -m), m, front), lerp(inside, 1, ss(-1, 0, a)));
  }
  if (u > 0) to = Math.max(to, lerp(to, Math.max(a, Lmin + 0.6 * u), ss(0, 4, u)));
  return to - a;
}

function foreleg(l, C, out, heading) {
  const { id, s, contact: c, pp } = l, g = basis(C, heading, c), rest = legB[id];
  const S0 = point(C, l.off), rel = sub(l.T, S0), D = -dot(rel, g.U), ahead = dot(rel, g.F);
  // shoulder blade: rises when the leg folds or carries weight, sinks and swings forward when it reaches
  const fold = smoothMin(smoothMax(8.9 - D, 0, 3), 4.7, 2) * (1 - 0.5 * ss(-2, -9, D));
  const load = c * 1.25 * Math.exp(-((ahead - 1.5) ** 2) / 50) - 0.8 * (1 - c), over = -1.4 * ss(20.5, 23, D);
  const rise = fold + load * (1 - ss(1, 3, fold)) + over, swing = clamp(ahead / 13, -1, 1.2);
  let S = add(S0, add(mul(Y(C), rise * 0.92), mul(X(C), 1.5 * swing)));
  const top = point(C, [J.blade[0] - 15 - 1.1 * swing, J.blade[1] + rise * 0.95, J.blade[2] * s]);
  // paw: flat on the ground, in line with the forearm (relaxed) in the air
  const aim = sub(l.T, S), alpha = wrap(Math.atan2(dot(aim, g.U), dot(aim, g.F)));
  const pitch = lerp(clamp(-0.26 + 0.39 * alpha, -1, 0.4) + pp, pp, c);
  const basisAt = (a) => { const cs = Math.cos(a), sn = Math.sin(a); return [add(mul(g.F, cs), mul(g.U, sn)), add(mul(g.F, -sn), mul(g.U, cs))]; };
  const toeOut = -0.09 * s, [px0, py] = basisAt(pitch), px = rotAxis(px0, py, toeOut), pz = cross(px, py);
  let ball = mad(l.T, py, SOLE);
  // hand: from the ball back up to the wrist
  const wr = J.wrist, bl = J.ballF, th0 = Math.atan2(bl[0] - wr[0], wr[1] - bl[1]);
  const v = sub(S, ball), phi = Math.atan2(dot(v, g.F), Math.max(1, dot(v, g.U))), lean = clamp(0.42 * phi, -0.22, 0.6);
  const th = th0 + pitch * (pitch > 0 ? 1 : 0.6) - c * lean + c * 0.45 * ss(12, 7, length(v));
  let hd = add(mul(g.U, Math.cos(th)), mul(g.F, -Math.sin(th)));
  hd = norm(add(hd, mul(g.Z, (wr[2] - bl[2]) / LEN.hand * s)));
  hd = norm(mix(hd, norm(v), ss(17.6, 21.2, length(v)) * (pitch > 0.3 ? 0.3 : 1)));
  let W = mad(ball, hd, LEN.hand);
  // never closer than a folded leg allows, and never up behind the shoulder: such a paw goes in front of the chest instead
  let q = sub(W, S);
  { const move = clearShoulder(dot(q, g.F), dot(q, g.U), dot(q, g.Z)); if (Math.abs(move) > 1e-6) { ball = mad(ball, g.F, move); W = mad(W, g.F, move); } }
  // out of reach: first the shoulder helps, then the paw simply misses
  const reach = LEN.humerus + LEN.forearm - 0.12; q = sub(W, S); let L = length(q);
  if (L > reach) { const help = Math.min(2.4, L - reach); S = mad(S, q, help / L); q = sub(W, S); L = length(q); }
  if (L > reach) { const m = mul(q, -(L - reach) / L); W = add(W, m); ball = add(ball, m); }
  const d = norm(sub(W, S)), n0 = norm(mad(g.Z, d, -dot(g.Z, d))), flex = ss(16, 7, Math.min(L, reach));
  const e = rotAxis(cross(d, n0), d, (0.10 + 0.42 * flex) * -s); // elbow back, turning out as it folds
  const E = twoBone(S, W, LEN.humerus, LEN.forearm, e), n = norm(cross(e, d));
  out[id + 'top'] = frame(top, sub(S, top), Z(C));
  out[id + 'up'] = frame(S, sub(E, S), n);
  out[id + 'low'] = frame(E, sub(W, E), n);
  out[id + 'hand'] = frame(W, sub(ball, W), pz);
  const paw = make(px, py, pz, ball);
  out[id + 'paw'] = paw;
  toesOf(l, paw, pitch, out);
  l.sole = mad(ball, py, -SOLE); l.rise = rise;
}

function hindleg(l, P, out, heading) {
  const { id, s, contact: c, pp } = l, g = basis(P, heading, c);
  let H = point(P, l.off);
  const full = LEN.femur + LEN.shin + LEN.foot, v = sub(mad(l.T, g.U, SOLE), H), Lv = length(v), q = Lv / full;
  let del = wrap(Math.atan2(dot(v, g.U), dot(v, g.F)));
  const m0 = Math.atan2(J.ballH[1] - J.hock[1], J.ballH[0] - J.hock[0]), phi = -(del + PI / 2);
  // direction hock -> ball in the sagittal plane
  const mc = clamp(lerp(m0 - 0.75 * Math.max(phi, 0) + 0.3 * Math.max(-phi, 0) + 0.95 * ss(16, 7.5, Lv), del, ss(0.88, 1.0, q)), -2.3, -0.10);
  const ma = lerp(m0 + 0.6 * (del + PI / 2), del, ss(0.6, 0.98, q));
  const m = lerp(ma, mc, c) + Math.max(0, pp) * 0.8, pitch = lerp(ma + 0.72 + pp, pp, c);
  const cs = Math.cos(pitch), sn = Math.sin(pitch), px0 = add(mul(g.F, cs), mul(g.U, sn)), py = add(mul(g.F, -sn), mul(g.U, cs));
  const px = rotAxis(px0, py, -0.10 * s), pz = cross(px, py);
  let ball = mad(l.T, py, SOLE);
  let fd = add(mul(g.F, Math.cos(m)), mul(g.U, Math.sin(m)));
  fd = norm(add(fd, mul(g.Z, (J.ballH[2] - J.hock[2]) / LEN.foot * s)));
  let A = mad(ball, fd, -LEN.foot);
  const reach = LEN.femur + LEN.shin - 0.12, Lmin = 4.2; let w = sub(A, H), L = length(w);
  if (L < Lmin) { const mv = mul(L > 0.1 ? norm(w) : mul(g.U, -1), Lmin - L); A = add(A, mv); ball = add(ball, mv); w = sub(A, H); L = Lmin; }
  if (L > reach) { const help = Math.min(1.4, L - reach); H = mad(H, w, help / L); w = sub(A, H); L = length(w); }
  if (L > reach) { const mv = mul(w, -(L - reach) / L); A = add(A, mv); ball = add(ball, mv); }
  const d = norm(sub(A, H)), n0 = norm(mad(g.Z, d, -dot(g.Z, d))), flex = ss(19, 6, Math.min(L, reach));
  const e = rotAxis(cross(n0, d), d, (0.14 + 0.45 * flex) * s); // knee forward, turning out as it folds
  const N = twoBone(H, A, LEN.femur, LEN.shin, e), n = norm(cross(d, e));
  out[id + 'top'] = at(P, H);
  out[id + 'up'] = frame(H, sub(N, H), n);
  out[id + 'low'] = frame(N, sub(A, N), n);
  out[id + 'hand'] = frame(A, sub(ball, A), pz);
  const paw = make(px, py, pz, ball);
  out[id + 'paw'] = paw;
  toesOf(l, paw, pitch, out);
  l.sole = mad(ball, py, -SOLE);
}

function toesOf(l, paw, pitch, out) {
  // toes fan out when the sole is shown or the paw carries a landing, curl a little when it hangs
  const show = ss(0.25, 0.85, l.pp), spread = Math.max(show, 0), curl = lerp(-0.32 * (1 - show) * (1 - ss(0, 0.6, l.pp)), 0, l.contact) + 0.1 * show;
  for (let i = 0; i < 4; i++) out[l.id + 't' + i] = compose(paw, toeLocal(i, l.s, TOE_SCALE[l.id[0]], spread, curl));
}

// ---- tail: a chain of equal segments. Free shape from yaw/pitch/curl/wave, target shape = arched curve with the same length
function solveTail(p, t, P, K) {
  const tl = p.tail || {}, n = TAIL_N, seg = LEN.tail / n, base = point(P, [J.tail[0] + 15, J.tail[1], 0]);
  const bx = mul(X(P), -1), flatYaw = Math.atan2(-bx[2], bx[0]), rump = Math.asin(clamp(bx[1], -1, 1));
  const yaw = tl.yaw || 0, pit = tl.pitch ?? 0.2, curl = tl.curl ?? 1, wave = tl.wave || 0, ph = tl.phase || 0;
  const dirAt = (k) => {
    const e = ss(0.02, 0.5, k), pt = lerp(rump + (tl.root ?? -0.42), pit + rump * 0.25, e) + curl * 2.35 * Math.pow(k, 1.75) + wave * 0.22 * k * Math.cos(ph * 0.8 - k * 3.4);
    const yw = flatYaw + yaw * 1.1 * ss(0.02, 0.5, k) + Math.sin(ph - k * 4) * wave * k;
    return [Math.cos(yw) * Math.cos(pt), Math.sin(pt), -Math.sin(yw) * Math.cos(pt)];
  };
  let dirs = []; for (let i = 0; i < n; i++) dirs.push(dirAt((i + 0.5) / n));
  const w = tl.target ? clamp(tl.w || 0) : 0;
  let len = seg;
  if (w > 0) {
    const Tt = mul(tl.target, 1 / K), pts = arch(base, dirs[0], Tt, LEN.tail, n);
    const tdirs = pts.slice(1).map((q, i) => norm(sub(q, pts[i]))), tl2 = dist(pts[1], pts[0]);
    dirs = dirs.map((d, i) => norm(mix(d, tdirs[i], w))); len = lerp(seg, tl2, w);
  }
  const pts = [base]; for (const d of dirs) pts.push(mad(pts[pts.length - 1], d, len));
  if (w > 0) { const Tt = mul(tl.target, 1 / K), miss = sub(Tt, pts[n]); for (let i = 1; i <= n; i++) pts[i] = mad(pts[i], miss, w * w * Math.pow(i / n, 1.5)); } // exact landing at w = 1
  // parallel transport frames
  const fr = []; let up = Y(P);
  for (let i = 0; i <= n; i++) {
    const d = norm(sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]));
    up = norm(mad(up, d, -dot(up, d)));
    fr.push(make(d, up, cross(d, up), pts[i]));
  }
  return fr;
}
// Points at equal spacing on an arched curve from A (leaving along d0) to B (arriving from above), total length len
function arch(A, d0, B, len, n) {
  const flat = [B[0] - A[0], 0, B[2] - A[2]], away = norm(add(mul(norm(add(d0, mul(UP, 1.1))), 1), mul(norm(add(flat, [1e-3, 0, 0])), 0.15)));
  const sample = (hh) => {
    const P1 = mad(A, away, hh), P2 = add(B, add(mul(UP, hh * 0.95), mul(norm(add(flat, [1e-3, 0, 0])), hh * 0.12))), q = [];
    for (let i = 0; i <= 60; i++) { const u = i / 60, a = 1 - u; q.push([0, 1, 2].map((k) => a * a * a * A[k] + 3 * a * a * u * P1[k] + 3 * a * u * u * P2[k] + u * u * u * B[k])); }
    let L = 0; const acc = [0]; for (let i = 1; i <= 60; i++) { L += dist(q[i], q[i - 1]); acc.push(L); }
    return { q, acc, L };
  };
  let lo = 0.5, hi = 70, s;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; s = sample(m); if (s.L > len) hi = m; else lo = m; }
  const pts = [A]; let j = 1;
  for (let i = 1; i < n; i++) { const g = (s.L * i) / n; while (s.acc[j] < g) j++; const u = (g - s.acc[j - 1]) / (s.acc[j] - s.acc[j - 1]); pts.push(mix(s.q[j - 1], s.q[j], u)); }
  pts.push(B);
  const seg = Math.max(len / n, dist(A, B) / n * 1.0005), last = mad(B, norm(add([0, 1, 0], mul(norm(add(flat, [1e-3, 0, 0])), -0.15))), seg);
  for (let it = 0; it < 90; it++) {
    const q = pts.map((v) => v);
    for (let i = 1; i < n; i++) { // stiff rod: pull every node towards the cubic through its neighbours
      const a = pts[Math.max(0, i - 2)], b = pts[i - 1], c = pts[i + 1], d = i + 2 > n ? add(B, sub(B, last)) : pts[i + 2];
      const w = i === 1 ? mad(pts[0], d0, seg) : [0, 1, 2].map((k) => (4 * (b[k] + c[k]) - a[k] - d[k]) / 6);
      q[i] = mix(pts[i], w, i === 1 ? 0.25 : 0.5);
    }
    for (let i = 1; i < n; i++) pts[i] = q[i];
    for (let r = 0; r < 3; r++) for (let e = 0; e < n; e++) { // equal segment lengths
      const i = r % 2 ? n - 1 - e : e, d = sub(pts[i + 1], pts[i]), L = length(d) || 1e-6, k = (L - seg) / L, wa = i === 0 ? 0 : i + 1 === n ? 1 : 0.5, wb = i + 1 === n ? 0 : i === 0 ? 1 : 0.5;
      pts[i] = mad(pts[i], d, k * wa); pts[i + 1] = mad(pts[i + 1], d, -k * wb);
    }
  }
  return pts;
}
