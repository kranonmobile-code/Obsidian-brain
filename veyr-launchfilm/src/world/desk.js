// Desk world: monitor (= the wall), shelf, mug, paint markers + chain (slot B), cuff (slot A), ring (slot C),
// mouse, room with a window. The jewels are plain placeholders at real scale: they only show where and when.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SCREEN, SEARCH, PLACES, PAL, DESK_Y } from '../config.js';
import { cityness, roomness, searchText, cursorOn, pageDark, EV } from '../timeline.js';
import { mugState, ringState, RING } from '../props.js';
import { clamp, lerp, ss, smooth, hash1, noise1, TAU } from '../util.js';
import { createScreen, HOLE_PATCH, artToPanel } from './screen.js';

const PCY = SCREEN.y0 + SCREEN.h / 2; // world y of the panel centre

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

const RING_FROM = (() => { const [x, y] = artToPanel(330, 130); return [SCREEN.x + x, PCY + y, SCREEN.z + 3]; })(); // the neck of the painted panther

export function createDesk(ctx) {
  const group = new THREE.Group(), L = ctx.look;
  const add = (geo, m, p = [0, 0, 0], parent = group) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const M = {
    case: L.mat({ color: '#17181B', roughness: 0.55, metalness: 0.25 }),
    dark: L.mat({ color: '#0E0E10', roughness: 0.5 }),
    wood: L.mat({ color: '#2E1D15', roughness: 0.62 }),
    slotA: L.mat({ color: PAL.silver, metalness: 1, roughness: 0.24, emissive: PAL.silver, emissiveIntensity: 0 }),
    slotB: L.mat({ color: PAL.silver, metalness: 1, roughness: 0.24 }),
    slotC: L.mat({ color: PAL.silver, metalness: 1, roughness: 0.24, emissive: PAL.silver, emissiveIntensity: 0 }),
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
    const d = add(new THREE.PlaneGeometry(42, 42).rotateX(-Math.PI / 2), L.mat({ map: tx, transparent: true, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }), [PLACES.mug.x + 4, S.top + 0.05, -50 + 0.5]); d.castShadow = false;
    for (let i = 0; i < 6; i++) { const l = 3 + hash1(i * 7 + 2) * 9; const q = add(new THREE.BoxGeometry(0.7 + hash1(i), l, 0.3), L.mat({ color: '#120805', roughness: 0.25 }), [PLACES.mug.x - 2 + i * 3.7 + hash1(i + 3) * 2, S.top - l / 2 - 0.2, S.z + S.d / 2 + 0.1]); q.castShadow = false; }
  }

  // contact shadows, or everything on the shelf seems to float in front of it. Each one is the whole shelf top with a soft
  // spot on it, so nothing can stick out over the edge.
  const soft = document.createElement('canvas'); soft.width = soft.height = 128;
  { const g = soft.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 62); for (let i = 0; i <= 12; i++) q.addColorStop(i / 12, `rgba(0,0,0,${(1 - smooth(clamp((i / 12 - 0.42) / 0.58))).toFixed(3)})`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
  const spots = [0, 1, 2].map((i) => {
    const map = new THREE.CanvasTexture(soft), m = add(new THREE.PlaneGeometry(S.w, S.d).rotateX(-Math.PI / 2), L.mat({ color: '#000000', map, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 - i }), [S.x, S.top + 0.08 + i * 0.03, S.z]);
    m.castShadow = false; m.renderOrder = 1 + i;
    return (x, z, w, d, k) => { m.visible = k > 0.01; m.material.opacity = k; map.repeat.set(S.w / w, S.d / d); map.offset.set((S.x - S.w / 2 - x) / w + 0.5, (z - S.z - S.d / 2) / d + 0.5); };
  });

  // ------------------------------------------------------------ mug with the official emblem (texture, never redrawn)
  const GLAZE = [new THREE.Color('#101012'), new THREE.Color('#A3101B')], mug = new THREE.Group(), mugIn = new THREE.Group(); group.add(mug); mug.add(mugIn);
  const R = PLACES.mug.r, H = PLACES.mug.h;
  add(new THREE.LatheGeometry([[0, 0.6], [R * 0.74, 0.6], [R * 0.78, 0], [R * 0.86, 0.6], [R * 0.95, 5], [R, 12], [R, H - 1], [R - 0.5, H], [R - 1.5, H], [R - 1.9, H - 1], [R - 1.9, 12], [0, 10]].map(([x, y]) => new THREE.Vector2(x, y)), 22), M.glaze, [0, 0, 0], mugIn);
  const handle = add(new THREE.TorusGeometry(7.6, 1.9, 6, 14, Math.PI * 1.1).rotateZ(-Math.PI * 0.55), M.glaze, [R - 0.6, H * 0.53, 0], mugIn); handle.scale.set(0.95, 1.15, 1.25);
  const emTex = new THREE.Texture(ctx.assets.emblem); emTex.colorSpace = THREE.SRGBColorSpace; emTex.anisotropy = 8; emTex.needsUpdate = true;
  const ew = 24, eh = ew * ctx.assets.emblem.height / ctx.assets.emblem.width, arc = ew / (R + 0.12);
  const emMat = L.mat({ color: '#ffffff', map: emTex, transparent: true, alphaTest: 0.08, metalness: 0, roughness: 0.5, emissive: '#ffffff', emissiveMap: emTex, emissiveIntensity: 0.8, flat: false });
  const em = add(new THREE.CylinderGeometry(R + 0.12, R + 0.12, eh, 22, 1, true, -arc / 2, arc), emMat, [0, H * 0.55, 0], mugIn); em.castShadow = false;
  const coffee = add(new THREE.CircleGeometry(R - 2, 22).rotateX(-Math.PI / 2), L.mat({ color: '#1C0C05', roughness: 0.12 }), [0, H - 4.2, 0], mugIn); coffee.castShadow = false;
  // the coffee: one low-poly tongue that keeps leaving the lip, and the drops it throws ahead
  const coffeeMat = L.mat({ color: '#5E2F17', roughness: 0.1, emissive: '#7A3A18', emissiveIntensity: 0.17, side: THREE.DoubleSide }), DROPS = 9, POUR = EV.tip + 0.3, FALL = 230;
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), coffeeMat, DROPS); drops.castShadow = true; drops.frustumCulled = false; group.add(drops);
  const TS = 18, TR = 9, tp = new Float32Array((TS + 1) * TR * 3), tongueGeo = new THREE.BufferGeometry(), ti = [];
  for (let i = 0; i < TS; i++) for (let j = 0; j < TR; j++) { const p = i * TR + j, q = i * TR + ((j + 1) % TR); ti.push(p, q, p + TR, q, q + TR, p + TR); }
  tongueGeo.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tongueGeo.setIndex(ti);
  const tongue = add(tongueGeo, coffeeMat); tongue.frustumCulled = false;
  // y, z, x of the front lip of the tipping mug at time t
  const lip = (t) => { const m = mugState(t), sl = Math.max(0, m.lean - 0.75), c = Math.cos(m.lean), s = Math.sin(m.lean), r = R - 1 + m.z - m.edge; return [PLACES.shelf.top - sl * 3 + (H - 0.8) * c - r * s, m.edge + sl * 5 + (H - 0.8) * s + r * c, m.x - (H - 0.8) * Math.sin(m.roll)]; };

  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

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
  // ------------------------------------------------------------ SLOT C: the ring he loses in S10 (before that he wears it)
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
      mouse.visible = t < EV.cut7 || t > 21.3; // it would lie right in front of the lens that watches ENTER
      // jewels: only the cuff cheats its scale in city mode
      const s = 1 + (PLACES.cuff.big - 1) * c;
      cuff.scale.setScalar(s); cuff.position.set(PLACES.cuff.x, PLACES.shelf.top + PLACES.cuff.r * 0.76 * s - 0.4, lerp(PLACES.cuff.zDesk, PLACES.cuff.z, c));
      for (const m of [M.slotA, M.slotC]) if (!m.userData.lit) m.emissiveIntensity = 0.16 * (1 - c); // silver would mirror nothing but the dark room. lit: tools/slots.mjs is measuring
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N; chainAt(u - 0.004, t, v0); chainAt(u + 0.004, t, v1); chainAt(u, t, v2);
        q0.setFromUnitVectors(AX, v1.sub(v0).normalize()); q1.setFromAxisAngle(AX, i % 2 ? Math.PI / 2 : 0); q0.multiply(q1);
        chain.setMatrixAt(i, m4.compose(v2, q0, sc));
      }
      chain.instanceMatrix.needsUpdate = true;
      const rs = ringState(t, RING_FROM); ring.visible = !!rs;
      if (rs) { ring.position.set(rs.x, rs.y, rs.z); ring.scale.setScalar(RING.scale); ring.rotation.set(rs.lean, rs.yaw, rs.spin, 'YXZ'); }

      // screen content
      const missing = t < EV.jump[1], text = searchText(t);
      const dark = pageDark(t), off = EV.pageOff, field = c >= 1 ? 0 : ss(21.75, 22.35, t) * (1 - ss(off[0], off[1] - 0.1, t)) + ss(EV.emblemHold + 0.05, EV.urlFill[0], t);
      glow.material.emissiveIntensity = 1.5 * (1 - ss(off[0], off[1] - 0.1, t) * (1 - ss(EV.urlFill[1] - 0.4, EV.urlFill[1], t)));
      const shut = dark >= 1 && t < EV.urlFill[1] - 0.4, open = missing && !shut; // nothing but the emblem on the black page
      scr.draw({ missing: open, field, text, dark, splash: missing ? 0 : clamp(1 - (t - EV.jump[1]) / 0.3) });
      hole.scale.z = open ? 1 : 0.001;
      screenMat.emissiveIntensity = holeMat.emissiveIntensity = lerp(0.3, 0.92, rm);
      caret.visible = field > 0.5 && cursorOn(t); caret.position.x = scr.caret(text) + 0.8;

      // mug: nudge, nudge, nudge, wobble, over the edge. In the city it is a dark tower, on the desk the scarlet one
      const ms = mugState(t), over = Math.max(0, ms.lean), slip = Math.max(0, over - 0.75);
      mug.position.set(ms.x, S.top - slip * 3, ms.over ? ms.edge + slip * 5 : ms.z); mugIn.position.z = ms.over ? ms.z - ms.edge : 0; mug.rotation.set(ms.lean, 0, ms.roll);
      coffee.rotation.x = -clamp(over, 0, 0.45); coffee.rotation.z = -ms.roll;
      const desk = ss(0.6, 0, c);
      spots[0](ms.x + 3, ms.z, R * 3.5, R * 2.7, 0.9 * desk * (1 - ss(0.12, 0.5, over)));
      spots[1](-24, -41, 104, 38, 0.85 * desk * ss(23.75, 24.25, t) * (1 - ss(EV.jump[0], EV.jump[0] + 0.12, t)));
      spots[2](rs ? rs.x : 0, rs ? rs.z : 0, 20, 11, rs ? 0.85 * Math.exp(-(rs.y - S.top - RING.r) * 0.25) : 0);
      emMat.opacity = ss(21.2, 21.7, t); em.visible = emMat.opacity > 0; // in the city there is one emblem: the one on ENTER
      M.glaze.color.lerpColors(GLAZE[0], GLAZE[1], ss(0.1, 0.8, 1 - c));
      M.glaze.roughness = lerp(0.3, 1, ss(0.2, 0.34, over)); // a tipping mug would mirror the sun straight into the desk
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
    },
  };
}
