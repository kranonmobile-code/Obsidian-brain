// Wet streets (y = 0, on the board) and the sea around it (y = DESK_Y), which is the desk in desk mode.
// Low-poly surface with real displacement, planar reflection, Fresnel, golden glitter.
import * as THREE from 'three';
import { BOARD, DESK_Y, SUN_DIR } from '../config.js';
import { hash1 } from '../util.js';
import { NOISE, HAZE, RIPPLE, GOBO, gobo3 } from './glsl.js';
import { SKY_LOOKUP } from './sky.js';
import { LIGHT } from './palette.js';

function grid(xs, zs, y, jitter) {
  const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), rnd = new Float32Array(nx * nz), idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, edge = i === 0 || j === 0 || i === nx - 1 || j === nz - 1;
    const sx = i ? xs[i] - xs[i - 1] : 0, sz = j ? zs[j] - zs[j - 1] : 0;
    pos.set([xs[i] + (edge ? 0 : (hash1(k * 1.7) - 0.5) * jitter * sx), y, zs[j] + (edge ? 0 : (hash1(k * 2.9 + 5) - 0.5) * jitter * sz)], k * 3);
    rnd[k] = hash1(k * 3.3 + 1);
    if (i < nx - 1 && j < nz - 1) (i + j) % 2 ? idx.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1) : idx.push(k, k + nx, k + nx + 1, k, k + nx + 1, k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aR', new THREE.BufferAttribute(rnd, 1)); g.setIndex(idx);
  return g;
}
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const grown = (half, step, max, k = 1.45) => { const s = []; let v = half, d = step; while (v < max) { v += d; s.push(v); d *= k; } return s; };

export function createWater(shared) {
  const inner = grid(line(-BOARD.w / 2, BOARD.w / 2, 104), line(-BOARD.d / 2, BOARD.d / 2, 38), 0, 0.62);
  const gx = grown(150, 7, 4200), gz = grown(110, 7, 4200);
  const outer = grid([...gx.map((v) => -v).reverse(), ...line(-150, 150, 60), ...gx], [...gz.map((v) => -v).reverse(), ...line(-110, 110, 44), ...gz], DESK_Y, 0.55);

  const uniforms = {
    ...shared, // sun, haze, ripples, sky, shadow: same objects as in the other passes
    tRefl: { value: null }, tReflD: { value: null }, uRefl: { value: new THREE.Matrix4() }, uReflInv: { value: new THREE.Matrix4() },
    uReflOn: { value: 1 }, uReflPx: { value: 640 }, uSeed: { value: 0 }, uRough: { value: 1 }, uClay: { value: 0 },
    uCity: { value: 1 }, uT: { value: 0 }, uSunE: { value: LIGHT.sun.clone().multiplyScalar(LIGHT.sunE) },
    uAmbW: { value: new THREE.Vector3(0.1, 0.07, 0.08) },
  };
  const vertexShader = /* glsl */ `
attribute float aR;
uniform float uT, uCity, uSea;
uniform vec3 uCam;
varying vec3 vP; varying float vR;
${RIPPLE}
void main(){
  vec3 p = position; vR = aR;
  float h = rippleHeight(p.xz), near = 1. - smoothstep(120., 420., distance(p.xz, uCam.xz));
  // tiny facet waves, every vertex breathes on its own
  float w = sin(uT * (1.1 + aR * 1.3) + aR * 41.) * .6 + sin(uT * 2.3 + aR * 97.) * .4;
  float swell = uSea * (sin(p.x * .11 + p.z * .05 + uT * .9) + .7 * sin(p.z * .16 - p.x * .04 - uT * 1.2)) * .13;
  p.y += (max(h, -.045) + (w * mix(.032, .075, uSea) + swell) * near) * uCity + .05 * (1. - uSea);
  vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
  const fragmentShader = /* glsl */ `
precision highp sampler2DShadow;
varying vec3 vP; varying float vR;
uniform vec3 uCam, uSunE, uAmbW;
uniform float uT, uCity, uSea, uReflOn, uReflPx, uSeed, uRough, uClay, uRoom;
uniform sampler2D tRefl; uniform highp sampler2D tReflD; uniform mat4 uRefl, uReflInv;
uniform highp sampler2DShadow tShadow; uniform mat4 uShadowM; uniform float uShadowB;
${NOISE}
${HAZE}
${GOBO}
${gobo3}
${SKY_LOOKUP}
float sunAt(vec3 p){
  vec3 q = (uShadowM * vec4(p, 1.)).xyz; q.z -= uShadowB;
  if (min(q.x, q.y) < 0. || max(q.x, q.y) > 1. || q.z > 1.) return gobo(p);
  return texture(tShadow, q) * gobo(p);
}
vec3 reflection(vec3 P, vec3 rd, float lod){
  vec3 sky = skyAt(rd).rgb;
  if (uRoom > 0.) sky = mix(sky, vec3(.030, .019, .018), uRoom);
  if (uReflOn < .5) return sky;
  // first guess 26 units away, then the true hit point from the mirrored depth
  vec4 q = uRefl * vec4(P + rd * 26., 1.); vec2 uv = q.xy / q.w * .5 + .5;
  if (q.w <= 0. || uv.x < 0. || uv.x > 1. || uv.y > 1.) return sky;
  uv.y = max(uv.y, .002);
  float z = textureLod(tReflD, uv, 0.).r, D = 400.;
  if (z < 1.) { vec4 w = uReflInv * vec4(vec3(uv, z) * 2. - 1., 1.); D = clamp(distance(w.xyz / w.w, P), .3, 1500.); }
  q = uRefl * vec4(P + rd * D, 1.); uv = q.xy / q.w * .5 + .5;
  if (q.w <= 0.) return sky;
  vec2 e = smoothstep(vec2(0.), vec2(.03), uv) * smoothstep(vec2(1.), vec2(.97), uv);
  uv = clamp(uv, .002, .998);
  z = textureLod(tReflD, uv, 0.).r;
  vec3 c = textureLod(tRefl, uv, lod).rgb;
  if (z < 1.) {
    vec4 w = uReflInv * vec4(vec3(uv, z) * 2. - 1., 1.); D = distance(w.xyz / w.w, P);
    float T = exp(-hazeTau(P.y, rd.y, D)), k = dot(rd, uSunDir);
    c = c * T + mix(hazeShade(k), hazeLit(k) * hazeGain(D), .62) * (1. - T);
  } else if (uRoom <= 0.) c = mix(sky, c, .0);
  return mix(sky, c, e.x * e.y);
}
void main(){
  vec3 V = uCam - vP; float dist = length(V); V /= dist;
  vec3 N = normalize(cross(dFdx(vP), dFdy(vP))); if (N.y < 0.) N = -N;
  N = normalize(mix(N, vec3(0., 1., 0.), smoothstep(70., 330., dist) * .92 * (1. - .0 * uSea)));
  if (dot(N, V) < .02) N = normalize(N + V * (.03 - dot(N, V)));
  // puddles: some parts are mirror smooth, others are only damp
  float pud = smoothstep(.34, .62, vn2(vP.xz * .085 + 11.) * .7 + vn2(vP.xz * .31) * .3);
  float desk = 1. - uCity;
  float rough = mix(mix(.085, .018, pud), .05, uSea) ;
  rough = mix(rough, .030, desk);
  vec2 j = h22(gl_FragCoord.xy + uSeed * vec2(37.1, 17.7)) + h22(gl_FragCoord.yx + uSeed * vec2(11.3, 71.9) + 91.) - 1.;
  vec3 n2 = normalize(N + vec3(j.x, 0., j.y) * rough * uRough);
  vec3 rd = reflect(-V, n2); rd.y = max(abs(rd.y), .004); rd = normalize(rd);
  float nv = max(dot(N, V), 0.02), f5 = pow(1. - nv, 5.);
  float F = mix(mix(.055, .10, pud), .075, uSea); F += (1. - F) * f5;
  float sun = sunAt(vP + vec3(0., .08, 0.));
  float lod = mix(mix(1.6, .5, pud), 1.2, uSea) + desk * 1.4;
  vec3 r = reflection(vP, rd, lod * mix(.35, 1., step(uRough, .6)));

  // base: wet asphalt, deep water, walnut
  float grain = vn2(vec2(vP.x * .02, vP.z * .55)) * .6 + vn2(vec2(vP.x * .06, vP.z * 2.1)) * .4;
  vec3 alb = mix(mix(vec3(.030, .027, .030), vec3(.016, .013, .017), uSea), mix(vec3(.010), vec3(.062, .034, .021) * (.55 + .9 * grain), uSea), desk);
  vec3 dif = alb * (uAmbW * mix(1., .45, uCity * (1. - uSea)) + uSunE * .3183 * max(dot(N, uSunDir), 0.) * sun * mix(1.6, 2.6, desk));
  float street = 1. - uSea;
  float refl = mix(1., mix(.82, .05, street), desk);

  // glitter: broad lobe of the low sun, broken up into sparks
  vec3 H = normalize(V + uSunDir); float nh = max(dot(N, H), 0.);
  float a = mix(mix(.17, .075, pud), .13, uSea), a2 = a * a, dn = nh * nh * (a2 - 1.) + 1., D = a2 / (3.1416 * dn * dn);
  vec2 cell = vP.xz * mix(1.9, 1.05, uSea); vec2 ci = floor(cell), cf = fract(cell) - .5;
  float hs = h12(ci), tw = .5 + .5 * sin(uT * (3. + 5. * h12(ci + 7.)) + hs * 60.);
  float spark = smoothstep(.62, 1., hs) * tw * tw * tw * smoothstep(.5, .1, length(cf + (h22(ci) - .5) * .5)) * 16.;
  // far away the path breaks up into dashes, as on real water
  vec2 fw = normalize(vP.xz - uCam.xz + 1e-4); float lat = dot(fw, vec2(-uSunDir.z, uSunDir.x) / length(uSunDir.xz));
  float dash = smoothstep(.38, .72, vn2(vec2(lat * 26., uCam.y / dist * 330. + uT * 1.1)) * .7 + vn2(vec2(lat * 70., uCam.y / dist * 700. - uT * 1.7)) * .3);
  spark = mix(spark, 2.6 * dash, smoothstep(40., 190., dist));
  float gl = min(D * F / (4. * max(max(nv, dot(N, uSunDir)), .12)), .55) * (.16 + spark) * smoothstep(.01, .2, D);
  vec3 spec = uSunE * gl * sun * mix(1., .10, desk) * mix(1., .0, desk * street);

  vec3 c = dif * (1. - F) + r * F * refl + spec;
  if (uClay > .5) c = vec3(.10) * (uAmbW * 6. + uSunE * .3183 * max(dot(N, uSunDir), 0.) * sun) + r * F * .5;
  gl_FragColor = vec4(c, 1.);
}`;
  const make = (geo, sea) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...uniforms, uSea: { value: sea } }, vertexShader, fragmentShader }));
    m.frustumCulled = false; m.receiveShadow = false; m.userData.noReflect = true; m.matrixAutoUpdate = false;
    return m;
  };
  const group = new THREE.Group(); group.name = 'water';
  group.add(make(inner, 0), make(outer, 1));
  return { group, uniforms };
}

// Mirrored camera with an oblique near plane (Lengyel), so nothing below the surface shows up
const REFLECT_WIDE = 1.12;
export function createMirror() {
  const cam = new THREE.PerspectiveCamera(), pos = new THREE.Vector3(), q = new THREE.Vector4(), pl = new THREE.Plane(), v4 = new THREE.Vector4();
  cam.matrixAutoUpdate = false;
  const up = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4();
  return {
    camera: cam,
    // y = height of the plane
    set(camera, y, uniforms) {
      // columns: right' = -(mirrored right), up' = mirrored up, back' = mirrored back -> right handed again
      const e = camera.matrixWorld.elements;
      M.fromArray([-e[0], e[1], -e[2], 0, e[4], -e[5], e[6], 0, e[8], -e[9], e[10], 0, e[12], 2 * y - e[13], e[14], 1]);
      cam.matrixWorld.copy(M); cam.matrixWorldInverse.copy(M).invert(); cam.matrix.copy(M);
      cam.matrixWorldAutoUpdate = false;
      const P = cam.projectionMatrix.copy(camera.projectionMatrix), p = P.elements;
      p[8] = -p[8]; // the picture is flipped, so is its jitter
      p[0] /= REFLECT_WIDE; p[5] /= REFLECT_WIDE;
      pl.setFromNormalAndCoplanarPoint(up, pos.set(0, y + 0.02, 0)).applyMatrix4(cam.matrixWorldInverse);
      v4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
      q.set((Math.sign(v4.x) + p[8]) / p[0], (Math.sign(v4.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
      v4.multiplyScalar(2 / v4.dot(q));
      p[2] = v4.x; p[6] = v4.y; p[10] = v4.z + 1; p[14] = v4.w;
      cam.projectionMatrixInverse.copy(P).invert();
      uniforms.uRefl.value.multiplyMatrices(P, cam.matrixWorldInverse);
      uniforms.uReflInv.value.copy(uniforms.uRefl.value).invert();
    },
  };
}
