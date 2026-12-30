// Desk world: monitor (= the wall), shelf, mug, paint markers + chain (slot B), cuff (slot A), ring (slot C),
// mouse, room with a window. The jewels are plain placeholders at real scale: they only show where and when.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SCREEN, SEARCH, PLACES, PAL, DESK_Y, GRAFFITI } from '../config.js';
import { cityness, roomness, searchText, cursorOn, pageDark, EV } from '../timeline.js';
import { clamp, lerp, inv, ss, smooth, smoother, ease, hash1, noise1, TAU, track } from '../util.js';
import { createScreen, HOLE_PATCH, CAT_PATCH, artToPanel } from './screen.js';

const PCY = SCREEN.y0 + SCREEN.h / 2; // world y of the panel centre
const panel = (u, v, dz = 0) => new THREE.Vector3(SCREEN.x + u, PCY + v, SCREEN.z + dz);

// Flat metal band around an axis (Z): cuff and ring. Cross-section = chamfered rectangle.
export function bandGeometry({ r, t, w, a0 = 0, a1 = TAU, seg = 40, ch = 0.28 }) {
  const c = Math.min(t, w) * ch, hw = w / 2, ht = t / 2;
  const prof = [[-ht + c, -hw], [ht - c, -hw], [ht, -hw + c], [ht, hw - c], [ht - c, hw], [-ht + c, hw], [-ht, hw - c], [-ht, -hw + c]];
  const pos = [], idx = [], n = prof.length, closed = a1 - a0 > TAU - 1e-4;
  for (let i = 0; i <= seg; i++) {
    const a = lerp(a0, a1, i / seg);
    for (const [dr, z] of prof) pos.push(Math.cos(a) * (r + dr), Math.sin(a) * (r + dr), z);
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + ((j + 1) % n), c2 = a + n, d = b + n;
    idx.push(a, b, d, a, d, c2);
  }
  if (!closed) for (const [o, f] of [[0, 1], [seg * n, 0]]) for (let j = 1; j < n - 1; j++) f ? idx.push(o, o + j + 1, o + j) : idx.push(o, o + j, o + j + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- pure motion of the props
const MUG_DIR = [0.13, 0.99];
export function mugState(t) {
  const n = EV.nudges, d = 3.4 * smooth(inv(...n[0], t)) + 5 * smooth(inv(...n[1], t)) + 8.6 * ease.out(inv(...n[2], t));
  const tip = Math.max(0, t - EV.tip), a = 1.7 * tip * tip + 0.42 * tip; // over the edge, a little slower than life
  // little wobble after each push
  let wob = 0;
  for (const [, e] of n.slice(0, 2)) if (t > e) wob += Math.exp(-(t - e) * 11) * Math.sin((t - e) * 44) * 0.03;
  return { x: PLACES.mug.x + MUG_DIR[0] * d, z: PLACES.mug.z + MUG_DIR[1] * d, tilt: a + wob, d };
}
// Ring (slot C) after he has jumped into the wall: falls, bounces, spins out like a coin
export function ringState(t) {
  const t0 = EV.ringSpin[0], a = t - t0;
  if (a < 0) return null;
  const [cx, cy] = artToPanel(330, 130), p0 = [SCREEN.x + cx, PCY + cy, SCREEN.z + 3], R = PLACES.ringRest, r = 5.7;
  const f1 = 0.3, f2 = 0.2, f3 = 0.12; // fall, first bounce, second bounce
  const k = clamp(a / (f1 + f2 + f3));
  const x = lerp(p0[0], R.x, 1 - (1 - k) ** 1.6), z = lerp(p0[2], R.z, 1 - (1 - k) ** 1.4);
  let y;
  if (a < f1) y = lerp(p0[1], R.y + r, ease.in(a / f1));
  else if (a < f1 + f2) y = R.y + r + Math.sin(((a - f1) / f2) * Math.PI) * 13;
  else if (a < f1 + f2 + f3) y = R.y + r + Math.sin(((a - f1 - f2) / f3) * Math.PI) * 3.4;
  else y = null; // spinning phase: height follows from the tilt
  const s = Math.max(0, a - f1 - f2 - f3), end = EV.ringSpin[1] - t0 - f1 - f2 - f3;
  const u = clamp(s / end), lean = lerp(0.12, Math.PI / 2, ease.in(u)); // 0 = upright, PI/2 = flat
  const phase = a < f1 + f2 + f3 ? a * 21 : 21 * (f1 + f2 + f3) + 30 * s + 26 * s * s * s;
  return { x, z, y: y ?? R.y + Math.cos(lean) * r + Math.sin(lean) * 1.7, lean: y === null ? lean : 0.12 + 0.5 * Math.sin(a * 19), phase: u >= 1 ? 21 * (f1 + f2 + f3) + 30 * end + 26 * end ** 3 : phase, u };
}

export function createDesk(ctx) {
  const group = new THREE.Group(), L = ctx.look;
  const add = (geo, m, p = [0, 0, 0], parent = group) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const M = {
    case: L.mat({ color: '#17181B', roughness: 0.55, metalness: 0.25 }),
    dark: L.mat({ color: '#0E0E10', roughness: 0.5 }),
    wood: L.mat({ color: '#2E1D15', roughness: 0.62 }),
    slotA: L.mat({ color: PAL.silver, metalness: 1, roughness: 0.24 }),
    slotB: L.mat({ color: PAL.silver, metalness: 1, roughness: 0.24 }),
    slotC: L.mat({ color: PAL.silver, metalness: 1, roughness: 0.24 }),
    glaze: L.mat({ color: '#101012', roughness: 0.22, metalness: 0.1 }),
    paint: L.mat({ color: '#0A0A0B', roughness: 0.38 }),
    ivory: L.mat({ color: PAL.ivory, roughness: 0.7 }),
  };

  // ------------------------------------------------------------ monitor
  const scr = createScreen(ctx);
  const screenMat = L.mat({ color: '#ffffff', map: scr.tex, emissive: '#ffffff', emissiveMap: scr.tex, emissiveIntensity: 0.3, roughness: 0.95 });
  const w = SCREEN.w, h = SCREEN.h, b = SCREEN.bezel;
  // frame of four chamfered bars + back housing + stand
  const bar = (bw, bh, x, y) => add(new RoundedBoxGeometry(bw, bh, 7, 1, 0.9), M.case, [x, PCY + y, SCREEN.z - 1.7]);
  bar(w + 2 * b, b, 0, h / 2 + b / 2); bar(w + 2 * b, b + 3, 0, -h / 2 - b / 2 - 1.5); bar(b, h + 1, -w / 2 - b / 2, 0); bar(b, h + 1, w / 2 + b / 2, 0);
  add(new RoundedBoxGeometry(w * 0.5, h * 0.42, 10, 1, 3), M.case, [0, PCY - 8, SCREEN.z - 13]);
  add(new RoundedBoxGeometry(26, 40, 5, 1, 1), M.case, [0, 26, SCREEN.z - 12]);
  add(new RoundedBoxGeometry(74, 2.4, 34, 1, 0.8), M.case, [0, PLACES.shelf.top + 1.2, SCREEN.z - 4]);

  // picture plane with the relief patch cut out; uv always refers to the whole panel
  const [hx0, hy1] = artToPanel(HOLE_PATCH.u0, HOLE_PATCH.v0), [hx1, hy0] = artToPanel(HOLE_PATCH.u1, HOLE_PATCH.v1);
  const rect = (x0, y0, x1, y1, nx = 1, ny = 1) => {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, nx, ny); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return g;
  };
  // neighbours overlap the patch a little, so no light leaks through the seams
  const o = 0.7, flat = mergeGeometries([rect(-w / 2, -h / 2, w / 2, hy0 + o), rect(-w / 2, hy1 - o, w / 2, h / 2), rect(-w / 2, hy0, hx0 + o, hy1), rect(hx1 - o, hy0, w / 2, hy1)]);
  const pic = add(flat, screenMat, [0, PCY, SCREEN.z - 0.02]); pic.castShadow = false;
  // housing behind it, open where the panther left
  const slab = (x0, y0, x1, y1) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, 5), M.case, [(x0 + x1) / 2, PCY + (y0 + y1) / 2, SCREEN.z - 5.6]);
  const X = w / 2 + 3, Y = h / 2 + 3; slab(-X, -Y, X, hy0 - 1); slab(-X, hy1 + 7, X, Y); slab(-X, hy0 - 1, hx0 - 5, hy1 + 7); slab(hx1 + 5, hy0 - 1, X, hy1 + 7);
  // what you see through the hole: burning evening sky
  const glow = add(new THREE.PlaneGeometry(hx1 - hx0 + 12, hy1 - hy0 + 14), L.mat({ color: '#000000', emissive: '#FFB65C', emissiveIntensity: 1.5 }), [(hx0 + hx1) / 2, PCY + (hy0 + hy1) / 2 + 2, SCREEN.z - 8.6]); glow.castShadow = false; glow.receiveShadow = false;
  const relief = rect(hx0, hy0, hx1, hy1, 176, 72), rp = relief.attributes.position;
  for (let i = 0; i < rp.count; i++) rp.setZ(i, -5.5 * scr.depth((rp.getX(i) - hx0) / (hx1 - hx0), 1 - (rp.getY(i) - hy0) / (hy1 - hy0)));
  relief.computeVertexNormals();
  const holeMat = L.mat({ color: '#ffffff', map: scr.tex, emissive: '#ffffff', emissiveMap: scr.tex, emissiveIntensity: 0.3, roughness: 0.95, alphaTest: 0.5, side: THREE.DoubleSide });
  const hole = add(relief, holeMat, [0, PCY, SCREEN.z]); // casts a panther-shaped patch of light

  // caret of the search field
  const caretMat = L.mat({ color: PAL.scarlet, emissive: PAL.scarlet, emissiveIntensity: 1.6 });
  const caret = add(new THREE.BoxGeometry(1.5, 15.5, 0.6), caretMat, [0, PCY + SEARCH.cy, SCREEN.z + 0.35]); caret.castShadow = false;

  // the painted panther as a loose piece of paint (S10): original pixels on a bendable card
  const CP = CAT_PATCH, [cx0, cy1] = artToPanel(CP.u0, CP.v0), [cx1, cy0] = artToPanel(CP.u1, CP.v1);
  const catTex = new THREE.CanvasTexture(scr.art.panther); catTex.colorSpace = THREE.SRGBColorSpace; catTex.anisotropy = 8;
  const cw = cx1 - cx0, chh = cy1 - cy0, catGeo = new THREE.PlaneGeometry(cw, chh, 30, 10), catBase = catGeo.attributes.position.array.slice();
  { const uv = catGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(CP.u0, CP.u1, uv.getX(i)) / 1280, 1 - lerp(CP.v1, CP.v0, uv.getY(i)) / 640); }
  const cat = add(catGeo, L.mat({ color: '#ffffff', map: catTex, transparent: true, alphaTest: 0.35, roughness: 0.6 }), [0, 0, 0]); cat.castShadow = false;
  const catHome = panel((cx0 + cx1) / 2, (cy0 + cy1) / 2, 0.3), CAT_SPOT = panel(-13, -SCREEN.h / 2 + 15.5, 0.5), CAT_SCALE = 1.22;

  // ------------------------------------------------------------ shelf (monitor riser)
  const S = PLACES.shelf;
  add(new RoundedBoxGeometry(S.w, 3, S.d, 1, 0.6), M.wood, [S.x, S.top - 1.5, S.z]);
  for (const x of [-S.w / 2 + 4, S.w / 2 - 4, -36, 36]) add(new RoundedBoxGeometry(3, S.top - DESK_Y - 3, S.d - 5, 1, 0.5), M.wood, [x, (S.top - 3 + DESK_Y) / 2, S.z]);
  // coffee stains exactly where the mug always goes over the edge
  {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    for (const [x, y, r0, al] of [[250, 330, 150, 0.8], [285, 372, 150, 0.5], [215, 300, 150, 0.35]]) for (let i = 0; i < 90; i++) {
      const a0 = i / 90 * TAU; g.strokeStyle = `rgba(16,7,3,${al * (0.35 + 0.65 * hash1(i + x))})`; g.lineWidth = 7 + 6 * noise1(i * 0.3, x); g.beginPath(); g.arc(x, y, r0 + noise1(i * 0.21, y) * 3, a0, a0 + TAU / 88); g.stroke();
    }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const d = add(new THREE.PlaneGeometry(42, 42).rotateX(-Math.PI / 2), L.mat({ map: tx, transparent: true, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }), [PLACES.mug.x + 1, S.top + 0.05, -50 + 0.5]); d.castShadow = false;
    for (let i = 0; i < 6; i++) { const l = 3 + hash1(i * 7 + 2) * 9; const q = add(new THREE.BoxGeometry(0.7 + hash1(i), l, 0.3), L.mat({ color: '#120805', roughness: 0.25 }), [PLACES.mug.x - 9 + i * 3.7 + hash1(i + 3) * 2, S.top - l / 2 - 0.2, S.z + S.d / 2 + 0.1]); q.castShadow = false; }
  }

  // ------------------------------------------------------------ mug with the official emblem (texture, never redrawn)
  const mug = new THREE.Group(), mugIn = new THREE.Group(); group.add(mug); mug.add(mugIn);
  const R = PLACES.mug.r, H = PLACES.mug.h;
  add(new THREE.LatheGeometry([[0, 0.6], [R * 0.74, 0.6], [R * 0.78, 0], [R * 0.86, 0.6], [R * 0.95, 5], [R, 12], [R, H - 1], [R - 0.5, H], [R - 1.5, H], [R - 1.9, H - 1], [R - 1.9, 12], [0, 10]].map(([x, y]) => new THREE.Vector2(x, y)), 22), M.glaze, [0, 0, 0], mugIn);
  const handle = add(new THREE.TorusGeometry(7.6, 1.9, 6, 14, Math.PI * 1.1).rotateZ(-Math.PI * 0.55), M.glaze, [R - 0.6, H * 0.53, 0], mugIn); handle.scale.set(0.95, 1.15, 1.25);
  const emTex = new THREE.Texture(ctx.assets.emblem); emTex.colorSpace = THREE.SRGBColorSpace; emTex.anisotropy = 8; emTex.needsUpdate = true;
  const ew = 21, eh = ew * ctx.assets.emblem.height / ctx.assets.emblem.width, arc = ew / (R + 0.12);
  const emMat = L.mat({ color: '#ffffff', map: emTex, transparent: true, alphaTest: 0.08, metalness: 0.35, roughness: 0.35, emissive: '#ffffff', emissiveMap: emTex, emissiveIntensity: 0.35, flat: false });
  const em = add(new THREE.CylinderGeometry(R + 0.12, R + 0.12, eh, 22, 1, true, -arc / 2, arc), emMat, [0, H * 0.55, 0], mugIn); em.castShadow = false;
  const coffee = add(new THREE.CircleGeometry(R - 2, 22).rotateX(-Math.PI / 2), L.mat({ color: '#1C0C05', roughness: 0.12 }), [0, H - 4.2, 0], mugIn); coffee.castShadow = false;
  // the coffee: one low-poly tongue that keeps leaving the lip, and the drops it throws ahead
  const coffeeMat = L.mat({ color: '#5E2F17', roughness: 0.1, emissive: '#7A3A18', emissiveIntensity: 0.17, side: THREE.DoubleSide }), DROPS = 9, POUR = EV.tip + 0.3, FALL = 230;
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), coffeeMat, DROPS); drops.castShadow = true; drops.frustumCulled = false; group.add(drops);
  const TS = 18, TR = 9, tp = new Float32Array((TS + 1) * TR * 3), tongueGeo = new THREE.BufferGeometry(), ti = [];
  for (let i = 0; i < TS; i++) for (let j = 0; j < TR; j++) { const p = i * TR + j, q = i * TR + ((j + 1) % TR); ti.push(p, q, p + TR, q, q + TR, p + TR); }
  tongueGeo.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tongueGeo.setIndex(ti);
  const tongue = add(tongueGeo, coffeeMat); tongue.frustumCulled = false;
  // y, z of the front lip of the tipping mug at time t
  const lip = (t) => { const m = mugState(t), edge = PLACES.shelf.z + PLACES.shelf.d / 2, sl = Math.max(0, m.tilt - 0.75), c = Math.cos(m.tilt), s = Math.sin(m.tilt), r = R - 1 + m.z - edge; return [PLACES.shelf.top - sl * 3 + (H - 0.8) * c - r * s, edge + sl * 5 + (H - 0.8) * s + r * c, m.x]; };

  // ------------------------------------------------------------ the paw that comes out of the screen
  const arm = new THREE.Group(); group.add(arm);
  const limb = (r0, r1) => { // unit length along +Z, tapered, two ivory brush strokes like the drawing
    const g = new THREE.CylinderGeometry(r1, r0, 1, 9, 4).rotateX(Math.PI / 2).translate(0, 0, 0.5).toNonIndexed(), n = g.attributes.position.count, col = new Float32Array(n * 3), p = g.attributes.position;
    const K = new THREE.Color(PAL.black), I = new THREE.Color(PAL.ivory);
    for (let f = 0; f < n; f += 3) {
      const x = (p.getX(f) + p.getX(f + 1) + p.getX(f + 2)) / 3, y = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3, z = (p.getZ(f) + p.getZ(f + 1) + p.getZ(f + 2)) / 3, a = Math.atan2(y, x);
      const on = (a > 1.0 && a < 1.7 && z > 0.2 && z < 0.8) || (a > -0.35 && a < 0.35 && z > 0.45 && z < 0.98);
      for (let k = 0; k < 3; k++) (on ? I : K).toArray(col, (f + k) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  };
  const armMat = L.mat({ color: '#ffffff', vertexColors: true, roughness: 0.4 });
  const upper = add(limb(5.2, 4.1), armMat, [0, 0, 0], arm), fore = add(limb(4.3, 3.2), armMat, [0, 0, 0], arm);
  const elbow = add(new THREE.IcosahedronGeometry(4.25, 1), M.paint, [0, 0, 0], arm);
  const hand = new THREE.Group(); arm.add(hand);
  add(new THREE.IcosahedronGeometry(1, 1).scale(4.7, 3.1, 4.6), M.paint, [0, 0, 0], hand);
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.42, x = Math.sin(a) * 4.9, z = Math.cos(a) * 4.6;
    add(new THREE.IcosahedronGeometry(1, 1).scale(1.45, 1.75, 2.3), M.paint, [x, -0.6, z], hand);
    if (i < 3) { const s = add(new THREE.BoxGeometry(0.42, 0.5, 2.6), M.ivory, [Math.sin(a + 0.21) * 4.6, 1.15, Math.cos(a + 0.21) * 4.7], hand); s.rotation.y = a + 0.21; s.castShadow = false; }
  }
  // splash ring where the paint bulges out of the glass
  const bulge = add(new THREE.CylinderGeometry(5.6, 8.6, 2.2, 11).rotateX(Math.PI / 2), M.paint, [0, 0, 0], arm);
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const link = (o, a, c, over = 0.6) => { o.position.copy(a); o.lookAt(c); o.scale.set(1, 1, a.distanceTo(c) + over); };

  // ------------------------------------------------------------ SLOT A: cuff, reads as a city arch
  const cuff = add(bandGeometry({ r: PLACES.cuff.r, t: 1.5, w: 7.5, a0: -Math.PI * 0.275, a1: Math.PI * 1.275, seg: 40 }), M.slotA);
  // ------------------------------------------------------------ SLOT B: chain between two paint markers
  const marker = () => {
    const g = new THREE.Group(), cyl = (r0, r1, hh, y, m, n = 14) => add(new THREE.CylinderGeometry(r1, r0, hh, n), m, [0, y + hh / 2, 0], g);
    cyl(4.6, 4.6, 1.6, DESK_Y, M.dark); cyl(4.2, 4.2, 44, DESK_Y + 1.6, M.case); cyl(4.35, 4.35, 9, DESK_Y + 26, M.ivory); cyl(4.2, 3.3, 3, DESK_Y + 45.6, M.dark); cyl(3.3, 3.3, 2.2, DESK_Y + 48.6, M.paint);
    cyl(4.5, 4.3, 21, DESK_Y + 50.8, M.dark, 10); cyl(4.3, 3.4, 2.2, DESK_Y + 71.8, M.dark, 10);
    group.add(g); return g;
  };
  const pA = marker(), pB = marker();
  pA.position.set(PLACES.pylonA.x, 0, PLACES.pylonA.z); pB.position.set(PLACES.pylonB.x, 0, PLACES.pylonB.z); pB.rotation.y = 0.5;
  const N = 46, chain = new THREE.InstancedMesh(new THREE.TorusGeometry(1.75, 0.46, 6, 12), M.slotB, N);
  chain.castShadow = chain.receiveShadow = true; chain.frustumCulled = false; group.add(chain);
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), sc = new THREE.Vector3(1.45, 1, 1), AX = new THREE.Vector3(1, 0, 0);
  const chainAt = (u, t, out) => { const a = PLACES.pylonA, c = PLACES.pylonB, sway = Math.sin(t * 1.3 + u * 3) * 0.5 * Math.sin(u * Math.PI); return out.set(lerp(a.x, c.x, u) + sway, 69 - 39 * 4 * u * (1 - u), lerp(a.z, c.z, u) + sway); };
  // ------------------------------------------------------------ SLOT C: ring after S9 (before that he wears it)
  const ring = add(bandGeometry({ r: 5.2, t: 1, w: 3.4, seg: 36 }), M.slotC);

  // ------------------------------------------------------------ mouse
  const mouse = new THREE.Group(); group.add(mouse); mouse.position.set(PLACES.mouse.x, DESK_Y, PLACES.mouse.z); mouse.rotation.y = -0.12;
  { const g = new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; // low, long, highest behind the middle
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * 14.5 * (1 - 0.1 * z * z), Math.pow(y, 0.72) * (15.5 + 3 * z), z * 27); }
    g.computeVertexNormals(); add(g, M.case, [0, 0, 0], mouse); add(new THREE.BoxGeometry(0.7, 16, 27), M.dark, [0, 3.6, -13], mouse); add(new THREE.CylinderGeometry(3.2, 3.2, 2.4, 12).rotateZ(Math.PI / 2), M.dark, [0, 11.2, -14.5], mouse); }

  // ------------------------------------------------------------ the room: wall with a big window on the same sky
  const room = new THREE.Group(); group.add(room);
  const WZ = -330, win = { x: 236, y0: 34, y1: 352 };
  const wallMat = L.mat({ color: '#3A2620', roughness: 0.95 }), frameMat = L.mat({ color: '#1A110E', roughness: 0.7 });
  const box = (bw, bh, bd, x, y, z, m) => add(new THREE.BoxGeometry(bw, bh, bd), m, [x, y, z], room);
  box(900, 700, 16, -win.x - 450, 200, WZ, wallMat); box(900, 700, 16, win.x + 450, 200, WZ, wallMat);
  box(win.x * 2, 400, 16, 0, win.y1 + 200, WZ, wallMat); box(win.x * 2, 200, 16, 0, win.y0 - 100, WZ, wallMat);
  box(win.x * 2 + 24, 9, 34, 0, win.y0 - 2, WZ + 14, frameMat);
  for (const x of [-win.x, -128, 0, 128, win.x]) box(9, win.y1 - win.y0, 12, x, (win.y0 + win.y1) / 2, WZ + 5, frameMat);
  for (const y of [win.y0 + 5, 236, win.y1]) box(win.x * 2, 8, 12, 0, y, WZ + 5, frameMat);
  { // a real city outside, far away: the same shapes, the other way round
    const parts = [];
    for (let i = 0; i < 26; i++) { const bw = 26 + hash1(i * 3.1) * 40, bh = 60 + hash1(i * 5.7 + 1) * 150 * (0.5 + 0.5 * Math.sin(i * 0.9)), g = new THREE.BoxGeometry(bw, bh, 40); g.translate(-620 + i * 50 + hash1(i) * 22, bh / 2 - 60, -1000 - hash1(i + 9) * 240); parts.push(g); }
    const c = add(mergeGeometries(parts), L.mat({ color: '#3A2430' }), [0, 0, 0], room); c.castShadow = false; c.userData.noReflect = true;
  }
  room.traverse((o) => { if (o.isMesh) o.castShadow = false; });

  return {
    group, M, mug, ring, cuff, chain, markers: [pA, pB], screen: scr,
    update(t) {
      const c = cityness(t), rm = roomness(t);
      room.visible = rm > 0;
      // jewels: only the cuff cheats its scale in city mode
      const s = 1 + (PLACES.cuff.big - 1) * c;
      cuff.scale.setScalar(s); cuff.position.set(PLACES.cuff.x, PLACES.shelf.top + PLACES.cuff.r * 0.76 * s - 0.4, PLACES.cuff.z);
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N; chainAt(u - 0.004, t, v0); chainAt(u + 0.004, t, v1); chainAt(u, t, v2);
        q0.setFromUnitVectors(AX, v1.sub(v0).normalize()); q1.setFromAxisAngle(AX, i % 2 ? Math.PI / 2 : 0); q0.multiply(q1);
        chain.setMatrixAt(i, m4.compose(v2, q0, sc));
      }
      chain.instanceMatrix.needsUpdate = true;
      const rs = ringState(t); ring.visible = !!rs;
      if (rs) { ring.position.set(rs.x, rs.y, rs.z); ring.rotation.set(0, 0, 0); ring.rotation.order = 'YXZ'; ring.rotation.y = rs.phase; ring.rotation.x = -rs.lean; ring.rotation.z = rs.phase * 0.7; }

      // screen content
      const hopped = t >= EV.hop[0], missing = t < EV.jump[1] || hopped, text = searchText(t);
      const dark = pageDark(t), off = EV.pageOff, field = c >= 1 ? 0 : ss(21.75, 22.35, t) * (1 - ss(off[0], off[1] - 0.1, t)) + ss(EV.emblemHold + 0.05, EV.urlFill[0], t);
      glow.material.emissiveIntensity = 1.5 * (1 - ss(off[0], off[1] - 0.1, t) * (1 - ss(EV.urlFill[1] - 0.4, EV.urlFill[1], t)));
      const shut = dark >= 1 && t < EV.urlFill[1] - 0.4, open = missing && !shut; // nothing but the emblem on the black page
      scr.draw({ missing: open, field, text, dark, splash: missing ? 0 : clamp(1 - (t - EV.jump[1]) / 0.3) });
      hole.scale.z = open ? (hopped ? smooth(inv(EV.hop[0], EV.hop[0] + 0.12, t)) : 1) + 0.001 : 0.001;
      screenMat.emissiveIntensity = holeMat.emissiveIntensity = lerp(0.3, 0.92, rm);
      caret.visible = field > 0.5 && cursorOn(t); caret.position.x = scr.caret(text) + 0.8;

      // painted panther hops next to the mug, tail keeps swinging
      cat.visible = hopped;
      if (hopped) {
        const u = inv(EV.hop[0], EV.hop[1], t), land = Math.max(0, t - EV.hop[1]), sq = Math.exp(-land * 12) * Math.cos(land * 30) * 0.16 * (u >= 1 ? 1 : 0);
        cat.position.lerpVectors(catHome, CAT_SPOT, smooth(u)); cat.position.y = lerp(catHome.y, CAT_SPOT.y, ease.in(u)) + Math.sin(u * Math.PI) * 9;
        const k = lerp(1, CAT_SCALE, u); cat.scale.set(k * (1 + sq * 0.5), k * (1 - sq), 1); cat.rotation.z = -0.3 * Math.sin(u * Math.PI);
        const p = catGeo.attributes.position, tw = Math.min(t, EV.tip + 0.1); // the tail stops dead when the mug goes: it was not him
        for (let i = 0; i < p.count; i++) {
          const x = catBase[i * 3], y = catBase[i * 3 + 1], f = clamp(1 - (x + cw / 2) / (cw * 0.3)), hd = clamp((x - cw * 0.26) / (cw * 0.2));
          p.setXYZ(i, x, y + f * f * (2.6 * Math.sin(tw * 5.2) + 0.8 * Math.sin(tw * 11)) + hd * 0.9 * Math.sin(t * 1.7) + 0.25 * Math.sin(t * 3) * clamp(0.5 + y / chh), 0);
        }
        p.needsUpdate = true;
      }

      // mug: nudge, nudge, slow final push, over the edge
      const ms = mugState(t), edge = S.z + S.d / 2, over = Math.max(0, ms.tilt);
      const slip = Math.max(0, over - 0.75);
      mug.position.set(ms.x, S.top - slip * 3, t > EV.tip ? edge + slip * 5 : ms.z); mugIn.position.z = t > EV.tip ? ms.z - edge : 0; mug.rotation.x = ms.tilt;
      coffee.rotation.x = -clamp(over, 0, 0.45);
      M.glaze.roughness = lerp(0.22, 1, ss(0, 0.12, over)); // a tipping mug would mirror the sun straight into the desk
      const age = t - POUR; tongue.visible = drops.visible = age > 0;
      if (age > 0) {
        coffee.position.y = H - 4.2 - 7 * ss(0, 0.45, age);
        for (let i = 0; i <= TS; i++) { // ring i left the lip d seconds ago
          const u = i / TS, d = age * u, [ly, lz, lx] = lip(t - d), vz = 30, vy = -6 - FALL * d, l = Math.hypot(vy, vz);
          const wide = lerp(9.5, 6.2, u) * ss(0, 0.1, age) * Math.sqrt(1 - u ** 7) * (1 + 0.1 * Math.sin(u * 9 - t * 40)), thick = lerp(1.3, 2.5, u) * Math.sqrt(1 - u ** 9);
          for (let j = 0; j < TR; j++) {
            const a = (j / TR) * TAU + u * 0.6, n = Math.sin(a) * thick, o = (i * TR + j) * 3;
            tp[o] = lx + Math.cos(a) * wide + Math.sin(u * 5 + 1) * 1.2 * u; tp[o + 1] = ly - 6 * d - 0.5 * FALL * d * d + (n * vz) / l; tp[o + 2] = lz + vz * d - (n * vy) / l;
          }
        }
        tongueGeo.attributes.position.needsUpdate = true; tongueGeo.computeVertexNormals();
        for (let i = 0; i < DROPS; i++) {
          const h1 = hash1(i * 3.7), h2 = hash1(i * 5.3 + 2), h3 = hash1(i * 7.9 + 5), born = POUR + 0.02 + 0.3 * h2 * h2, d = Math.max(0, t - born), [ly, lz, lx] = lip(born), up = 10 + 16 * h3;
          v0.set(lx + (h1 - 0.5) * (12 + 46 * d), ly + up * d - 0.5 * FALL * d * d, lz + (42 + 34 * h3) * d); v1.set((h1 - 0.5) * 46, up - FALL * d, 42 + 34 * h3);
          const sp = v1.length(), r0 = (0.7 + 0.9 * h2) * ss(0, 0.05, d); q0.setFromUnitVectors(AX, v1.divideScalar(sp)); drops.setMatrixAt(i, m4.compose(v0, q0, v2.set(r0 * (1 + sp * 0.012), r0, r0)));
        }
        drops.instanceMatrix.needsUpdate = true;
      } else coffee.position.y = H - 4.2;

      // real paw out of the glass
      const out = ss(EV.pawOut[0], EV.pawOut[1], t) * (1 - ss(EV.tip + 0.05, EV.tip + 0.2, t)); arm.visible = out > 0;
      if (arm.visible) {
        const root = v0.copy(CAT_SPOT).add(v1.set(19, 1.5, 0.2));
        const touching = EV.nudges.reduce((m, [a, e]) => Math.max(m, ss(a - 0.14, a, t) * (1 - ss(e + 0.04, e + 0.2, t))), t > EV.nudges[2][0] - 0.14 ? 1 : 0);
        const local = new THREE.Vector3(-R * 0.72, H - 1.6, -R * 0.62 + mugIn.position.z).applyEuler(mug.rotation).add(mug.position);
        const wait = new THREE.Vector3(local.x - 4.5, local.y + 6 + Math.sin(t * 4) * 0.7, local.z - 2.5);
        const tip = wait.lerp(local, touching); tip.lerpVectors(v2.copy(root).add(v1.set(1, 0, 0.5)), tip, out);
        const mid = new THREE.Vector3().lerpVectors(root, tip, 0.5).add(v1.set(-1.5, 5.2 * out, 3.4 * out));
        link(upper, root, mid); link(fore, mid, tip, -1.2); elbow.position.copy(mid); elbow.scale.setScalar(clamp(out * 1.4));
        hand.position.copy(tip); hand.lookAt(v1.set(ms.x + 2, tip.y - 7 - 3 * touching, ms.z + 1)); hand.scale.setScalar(clamp(out * 1.5));
        bulge.position.copy(root).setZ(SCREEN.z + 1.2); bulge.scale.set(out, out, 1);
      }
    },
  };
}
