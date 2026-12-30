// The panther. createPanther(ctx) -> { group, setPose(pose, t), anchors, collar }. See CONTRACT.md for the pose object.
// Sculpted in code at start-up (sdf.js, mesher.js, body.js, head.js), posed by rig.js, deformed here on the CPU (about 6k triangles).
import * as THREE from 'three';
import { buildModel, PAINT, tailRadius } from './model.js';
import { solve } from './rig.js';
import { RING } from './skeleton.js';
import { lineMask, lineUV } from './lines.js';
import { point } from './math.js';
import { hash1, ss } from '../util.js';

const COLORS = {
  skin: '#0e0e11', nose: '#56343a', mouth: '#5a1219', inner: '#3a2428', pad: '#D9898A', claw: '#E6DDCB', tooth: '#F1EDE4', pupil: '#000000', lid: '#0c0c0e', tongue: '#7a2028', whisker: '#d8cdb6',
};
const LINES = '#cfc3aa'; // the cream of the graffiti

export function createPanther(ctx) {
  const L = ctx.look, model = buildModel(), { V, W, F, tail } = model;
  const nv = V.length, nr = tail.rings.length, nf = F.length + tail.tris.length;

  // ---- skinning tables
  const bindP = new Float32Array(nv * 3), start = new Uint32Array(nv + 1), bones = [], weights = [];
  V.forEach((p, i) => { bindP.set(p, i * 3); start[i] = bones.length; for (const [b, w] of W[i]) { bones.push(b); weights.push(w); } });
  start[nv] = bones.length;
  const tri = new Uint32Array(nf * 3), color = new Float32Array(nf * 9), c = new THREE.Color();
  const pal = Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [PAINT[k], new THREE.Color(v)]));
  F.forEach(([a, b, d, paint], f) => {
    tri.set([a, b, d], f * 3);
    c.copy(pal[paint] || pal[0]); if (paint === 0) c.multiplyScalar(0.82 + 0.42 * hash1(f * 1.37)); // every facet a touch different
    for (let i = 0; i < 3; i++) color.set([c.r, c.g, c.b], f * 9 + i * 3);
  });
  tail.tris.forEach((t, k) => { const f = F.length + k; tri.set(t.map((i) => i + nv), f * 3); c.copy(pal[0]).multiplyScalar(0.82 + 0.42 * hash1(f * 1.37)); for (let i = 0; i < 3; i++) color.set([c.r, c.g, c.b], f * 9 + i * 3); });

  const pos = new Float32Array((nv + nr) * 3), out = new Float32Array(nf * 9), nor = new Float32Array(nf * 9);
  const geo = new THREE.BufferGeometry(), aPos = new THREE.BufferAttribute(out, 3).setUsage(THREE.DynamicDrawUsage), aNor = new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', aPos); geo.setAttribute('normal', aNor); geo.setAttribute('color', new THREE.BufferAttribute(color, 3)); geo.setAttribute('aLine', new THREE.BufferAttribute(lineUV(model, tail.tris.length), 2));

  const group = new THREE.Group(); group.name = 'panther';
  const coat = L.mat({ color: '#ffffff', roughness: 0.58, metalness: 0, vertexColors: true }); coat.vertexColors = true;
  // pupils are painted pure black and stay black, whatever the sun does
  const mask = { value: lineMask(THREE) }, cream = { value: new THREE.Color(LINES) };
  coat.onBeforeCompile = (s) => {
    s.uniforms.tLine = mask; s.uniforms.uLine = cream;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aLine; varying vec2 vLine;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLine = aLine;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tLine; uniform vec3 uLine; varying vec2 vLine;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 ln = texture2D(tLine, vLine).rg, lw = clamp(fwidth(ln) * 0.8, 0.02, 0.45); ln = smoothstep(0.5 - lw, 0.5 + lw, ln);
        diffuseColor.rgb = mix(diffuseColor.rgb, uLine, ln.r) * (1.0 - 0.92 * ln.g);`)
      .replace('#include <opaque_fragment>', 'outgoingLight *= smoothstep(0.0, 0.0015, max(vColor.r, max(vColor.g, vColor.b)));\n#include <opaque_fragment>');
  };
  coat.customProgramCacheKey = () => 'panther-coat';
  const body = new THREE.Mesh(geo, coat); body.name = 'body'; body.castShadow = body.receiveShadow = true; body.frustumCulled = false;
  group.add(body);

  // ---- eyes
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(model.eye.pts.flat(), 3)); eg.setIndex(model.eye.tris.flat()); eg.computeVertexNormals();
  const eyeMat = L.mat({ color: '#F1EDE4', emissive: '#F1E6D2', emissiveIntensity: 0.42, roughness: 0.3, flat: false });
  const eyes = ['eyeR', 'eyeL'].map((n) => { const m = new THREE.Mesh(eg, eyeMat); m.name = n; m.matrixAutoUpdate = false; m.frustumCulled = false; group.add(m); return m; });

  // ---- collar: plain silver band (placeholder for the real ring), axis = X
  const b = 0.32, w = RING.width / 2, prof = [[RING.inner, -w + b], [RING.inner + b, -w], [RING.outer - b, -w], [RING.outer, -w + b], [RING.outer, w - b], [RING.outer - b, w], [RING.inner + b, w], [RING.inner, w - b], [RING.inner, -w + b]];
  const ringGeo = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 56).rotateZ(-Math.PI / 2);
  const collar = new THREE.Mesh(ringGeo, L.mat({ color: '#C7CCD1', metalness: 1, roughness: 0.22, flat: false }));
  collar.name = 'collar'; collar.castShadow = collar.receiveShadow = true; collar.matrixAutoUpdate = false; collar.frustumCulled = false;
  group.add(collar);

  const anchors = Object.fromEntries(['nose', 'head', 'collar', 'pawFL', 'pawFR', 'pawHL', 'pawHR', 'tailTip'].map((n) => [n, new THREE.Vector3()]));
  const setM = (m, f) => m.matrix.set(f[0], f[3], f[6], f[9], f[1], f[4], f[7], f[10], f[2], f[5], f[8], f[11], 0, 0, 0, 1);

  function deform(rig) {
    const { M, tail: chain } = rig;
    for (let i = 0; i < nv; i++) {
      const x = bindP[i * 3], y = bindP[i * 3 + 1], z = bindP[i * 3 + 2]; let px = 0, py = 0, pz = 0;
      for (let k = start[i]; k < start[i + 1]; k++) {
        const m = M[bones[k]], q = weights[k];
        px += q * (m[0] * x + m[3] * y + m[6] * z + m[9]); py += q * (m[1] * x + m[4] * y + m[7] * z + m[10]); pz += q * (m[2] * x + m[5] * y + m[8] * z + m[11]);
      }
      pos[i * 3] = px; pos[i * 3 + 1] = py; pos[i * 3 + 2] = pz;
    }
    const n = tail.n;
    tail.rings.forEach(([k, a], i) => {
      const u = Math.min(n - 1e-6, k * n), j = Math.floor(u), e = u - j, A = chain[j], C = chain[j + 1], r = k >= 1 ? 0 : tailRadius(k), ca = Math.cos(a) * r, sa = Math.sin(a) * r, o = (nv + i) * 3;
      // Catmull-like smoothing of the centre line keeps the curl round between two chain joints
      const h = e * (1 - e) * 0.5;
      for (let q = 0; q < 3; q++) pos[o + q] = A[9 + q] * (1 - e) + C[9 + q] * e + (A[q] * (1 - e) - C[q] * e) * h * chainStep(A, C) + (A[3 + q] * (1 - e) + C[3 + q] * e) * ca + (A[6 + q] * (1 - e) + C[6 + q] * e) * sa;
    });
    for (let f = 0; f < nf; f++) {
      const a = tri[f * 3] * 3, d = tri[f * 3 + 1] * 3, g = tri[f * 3 + 2] * 3, o = f * 9;
      const ax = pos[a], ay = pos[a + 1], az = pos[a + 2], bx = pos[d], by = pos[d + 1], bz = pos[d + 2], cx = pos[g], cy = pos[g + 1], cz = pos[g + 2];
      out[o] = ax; out[o + 1] = ay; out[o + 2] = az; out[o + 3] = bx; out[o + 4] = by; out[o + 5] = bz; out[o + 6] = cx; out[o + 7] = cy; out[o + 8] = cz;
      let nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay), ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
      nor[o] = nor[o + 3] = nor[o + 6] = nx; nor[o + 1] = nor[o + 4] = nor[o + 7] = ny; nor[o + 2] = nor[o + 5] = nor[o + 8] = nz;
    }
    aPos.needsUpdate = aNor.needsUpdate = true;
  }
  const chainStep = (A, C) => Math.hypot(A[9] - C[9], A[10] - C[10], A[11] - C[11]) * 0.5;

  // a closed mouth is dark all the way: no red can shine through the slit at its corners
  const red = []; F.forEach((f, i) => { if (f[3] === PAINT.mouth || f[3] === PAINT.tongue) red.push([i, pal[f[3]]]); });
  let mouthOpen = 1;
  function setMouth(k) {
    if (k === mouthOpen) return; mouthOpen = k;
    for (const [i, col] of red) { c.copy(pal[PAINT.lid]).lerp(col, k); for (let q = 0; q < 3; q++) color.set([c.r, c.g, c.b], i * 9 + q * 3); }
    geo.attributes.color.needsUpdate = true;
  }

  function setPose(p, t = 0) {
    group.visible = p.visible !== false;
    if (!group.visible && p.pos.every((v) => v === 0)) return;
    const rig = solve(p, t), S = rig.scale, flat = p.flat || 0, fz = 1 - 0.985 * flat;
    deform(rig); setMouth(ss(0.03, 0.2, p.jaw || 0));
    setM(eyes[0], rig.frames.eyeR); setM(eyes[1], rig.frames.eyeL); setM(collar, rig.collar);
    collar.visible = p.collar !== false;
    group.scale.set(S, S, S * fz); group.position.set(0, 0, flat ? (p.flatZ || 0) * (1 - fz) : 0);
    group.updateMatrixWorld(true);
    const put = (n, v) => anchors[n].set(v[0] * S, v[1] * S, v[2] * S * fz + group.position.z);
    put('nose', point(rig.head, [5.75, 0.1, 0])); put('head', rig.head.slice(9)); put('collar', rig.collar.slice(9));
    for (const l of rig.legs) put('paw' + l.id, l.sole);
    put('tailTip', rig.tail[rig.tail.length - 1].slice(9));
    api.rig = rig;
  }
  const api = { group, setPose, anchors, collar, triangles: nf + model.eye.tris.length * 2 + ringGeo.index.count / 3, model };
  return api;
}
