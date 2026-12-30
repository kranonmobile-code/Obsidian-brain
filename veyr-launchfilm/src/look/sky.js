// Golden-hour sky: baked once into an HDR texture (gradient + painted flat clouds), drawn as a dome.
// The same sky feeds the environment maps (chrome, ring, cuff) and the ambient light (spherical harmonics).
import * as THREE from 'three';
import { SUN_DIR } from '../config.js';
import { rng } from '../util.js';
import { LIGHT, SKY } from './palette.js';
import { NOISE, HAZE, FSQ_VERT } from './glsl.js';
import { fsq } from './fsq.js';

const f = (x) => { const s = (+x).toFixed(4); return s; };
const g3 = (v) => `vec3(${f(v.x)},${f(v.y)},${f(v.z)})`;
export const AZ_SUN = Math.atan2(SUN_DIR.z, SUN_DIR.x); // same convention as the bake: atan(z, x)

// Long flat clouds: azimuth relative to the sun and elevation in degrees, half length, height
const CLOUDS = (() => {
  const r = rng(41), out = [];
  const add = (a, e, l, h) => out.push([a, e, l, h, 3 + r() * 50]);
  // hand placed round the sun, where the film looks most of the time
  add(-19, 17.5, 23, 2.0); add(24, 21.5, 21, 2.3); add(2, 29.5, 27, 2.7); add(27, 11.6, 13, 1.1); add(-36, 26, 15, 1.8); add(-9, 6.0, 12, 0.7); add(-46, 9.6, 16, 1.2); add(47, 7.4, 13, 0.9);
  // the rest of the horizon
  for (let i = 0; i < 11; i++) add(66 + i * 22.5 + r() * 10, 7.5 + r() * 21, 13 + r() * 14, 1.1 + r() * 1.5);
  return out;
})();

const SKY_FN = /* glsl */ `
${NOISE}
${HAZE}
const float DEG = 57.2957795;
vec3 layer(vec3 w, vec3 s, vec3 e, float c){ return mix(mix(e, s, smoothstep(-1., .15, c)), w, smoothstep(-.05, .97, c)); }
vec3 skyGradient(vec3 rd){
  float y = max(rd.y, 0.), el = asin(min(y, 1.)) * DEG;
  float c = dot(normalize(rd.xz + 1e-5), normalize(uSunDir.xz)), c3 = dot(rd, uSunDir);
  float ch = c * cos(asin(uSunDir.y)); // the same direction pulled down to the horizon
  vec3 k = hazeLit(ch) - uHG * 0.;
  k = mix(k, layer(${g3(SKY.e7[0])}, ${g3(SKY.e7[1])}, ${g3(SKY.e7[2])}, c), smoothstep(0., 8.5, el));
  k = mix(k, layer(${g3(SKY.e20[0])}, ${g3(SKY.e20[1])}, ${g3(SKY.e20[2])}, c), smoothstep(5., 21., el));
  k = mix(k, layer(${g3(SKY.e42[0])}, ${g3(SKY.e42[1])}, ${g3(SKY.e42[2])}, c), smoothstep(17., 43., el));
  k = mix(k, ${g3(SKY.top)}, smoothstep(36., 88., el));
  // aureole: follows the real angle to the sun
  float g = max(c3, 0.); g *= g; g *= g; g *= g; float n = g * g; n *= n; n *= n;
  k += uHG * (g * .13 + n * .26) * smoothstep(0., 7., el);
  return k;
}
// one cloud = a stack of flat bars with cut edges. Returns alpha, writes colour. q = degrees from its centre
float cloud(vec2 q, vec4 c, float seed, vec3 back, float cs, out vec3 col){
  col = back; vec2 b = q / c.zw;
  if (abs(b.x) > 1.2 || b.y > 2.4 || b.y < -1.6) return 0.;
  float near = smoothstep(.62, .995, cs), east = smoothstep(.15, -.65, cs), A = 0., up = c.y > 9.5 ? 1. : 0.;
  vec3 body = mix(back * vec3(.66, .56, .74), mix(vec3(.60, .185, .115), back * vec3(.55, .34, .42), .45), near);
  vec3 lit = mix(back * vec3(1.30, 1.10, 1.05) + vec3(.13, .035, .02), vec3(3.1, 1.50, .48), near);
  body = mix(body, vec3(.36, .165, .185), east); lit = mix(lit, vec3(.86, .39, .28), east);
  for (int j = 4; j >= 0; j--) {
    float fj = float(j), s = seed + fj * 7.31;
    vec2 o = vec2((h11(s) - .5) * 1.15, (fj - 1.4) * .50 + (h11(s + 1.) - .5) * .34), r = vec2(.30 + .52 * h11(s + 2.) + .10 * (4. - fj) * .5, .50 + .45 * h11(s + 3.));
    vec2 p = (b - o) / r; if (abs(p.x) >= 1.) continue;
    float env = 1. - p.x * p.x, x = q.x * .75;
    float top = pow(env, .7) * (.30 + .60 * pl1(x, s) + .45 * pl1(x * .41, s + 9.)), bot = -env * (.16 + .20 * pl1(x * .5, s + 20.));
    float d = min(top - p.y, p.y - bot); if (d <= 0.) continue;
    float h = clamp((p.y - bot) / max(top - bot, .01), 0., 1.);
    vec2 t = vec2(q.x * .52 + p.y * .5 + s, p.y * 1.5 + s * .7), ti = floor(t), tf = fract(t); // cut planes
    float facet = h12(ti + (tf.x > tf.y ? .37 : 7.13));
    float side = mix(h, 1. - h, up);                                // the edge that looks at the sun
    float k = pow(side, 2.6) * (.5 + .75 * facet) + .28 * near * smoothstep(.22, 0., d) + east * .35 * facet;
    vec3 cj = mix(body * (.80 + .36 * facet) * (1. + .10 * (fj - 2.)), lit, clamp(k, 0., 1.));
    float a = smoothstep(0., .07, d) * (.66 + .30 * smoothstep(0., .4, env));
    col = mix(col, cj, a); A = 1. - (1. - A) * (1. - a);
  }
  return A;
}
const vec4 CL[${CLOUDS.length}] = vec4[${CLOUDS.length}](${CLOUDS.map((c) => `vec4(${c.slice(0, 4).map(f).join(',')})`).join(',')});
const float CS[${CLOUDS.length}] = float[${CLOUDS.length}](${CLOUDS.map((c) => f(c[4])).join(',')});
float veil(float az, float el){ return vn2(vec2(az * .085 + el * .11, el * .55)) * .55 + vn2(vec2(az * .21 + el * .2, el * 1.7 + 3.)) * .3 + vn2(vec2(az * .6, el * 4.3)) * .15; }
vec4 skyAll(vec3 rd){
  vec3 k = skyGradient(rd);
  float el = asin(clamp(rd.y, 0., 1.)) * DEG, az = (atan(rd.z, rd.x) - (${f(AZ_SUN)})) * DEG, cs = dot(rd, uSunDir), clear = 1.;
  // high, thin, drawn-out veil
  az -= 360. * floor(az / 360. + .5);
  float s = mix(veil(az, el), veil(az - 360., el), smoothstep(140., 180., az));
  k *= 1. + (s - .5) * .34 * smoothstep(3., 14., el) * smoothstep(75., 40., el);
  for (int i = 0; i < ${CLOUDS.length}; i++) {
    float da = az - CL[i].x; da -= 360. * floor(da / 360. + .5);
    vec3 col; float a = cloud(vec2(da, el - CL[i].y), CL[i], CS[i], k, cs, col);
    k = col; clear *= 1. - a;
  }
  return vec4(k, clear);
}
`;

// direction <-> bake: u = azimuth, v = sqrt(sin elevation), so most pixels go to the horizon
export const SKY_LOOKUP = /* glsl */ `
uniform sampler2D tSky;
vec4 skyAt(vec3 rd){ return textureLod(tSky, vec2(atan(rd.z, rd.x) * .15915494 + .5, sqrt(max(rd.y, 0.))), 0.); }
`;

const ENV_FN = /* glsl */ `
uniform float uRoom;
vec3 envCity(vec3 rd){
  float c = dot(rd, uSunDir), el = asin(clamp(rd.y, -1., 1.)) * DEG, az = atan(rd.z, rd.x) * DEG;
  vec3 k = skyGradient(rd), hz = hazeLit(c);
  float b = floor(az / 5.3), hgt = 1.5 + 9. * pow(h11(b + 3.), 1.6);
  if (el < hgt && el > -1.) k = mix(vec3(.045, .026, .032), hz, .34);
  if (rd.y < 0.) k = mix(vec3(.030, .020, .024), hz * .55, pow(clamp(1. + rd.y, 0., 1.), 7.));
  return k;
}
vec3 envRoom(vec3 rd){
  float az = (atan(rd.z, rd.x) - (${f(AZ_SUN)})) * DEG, el = asin(clamp(rd.y, -1., 1.)) * DEG;
  vec3 k = mix(vec3(.050, .030, .028), vec3(.022, .015, .020), smoothstep(-.1, .8, rd.y));
  if (rd.y < 0.) k = vec3(.022, .014, .013);
  vec3 sky = skyGradient(normalize(vec3(rd.x, abs(rd.y) * .55 + .03, rd.z)));
  // big window on the left, the window behind the monitor
  float w1 = step(abs(az), 34.) * step(abs(el - 17.), 21.) * step(.8, abs(mod(az + 6., 17.) - 8.5) ), w2 = step(abs(az - 74.), 33.) * step(abs(el - 14.), 17.) * step(.7, abs(mod(az, 16.) - 8.));
  k = mix(k, sky * 1.15, max(w1, w2 * .8));
  return k;
}
`;

const UNI = () => ({
  uSunDir: { value: SUN_DIR.clone() }, uHz: { value: new THREE.Vector4() }, uHzB: { value: new THREE.Vector4() },
  uHW: { value: LIGHT.hazeW }, uHS: { value: LIGHT.hazeS }, uHE: { value: LIGHT.hazeE }, uHG: { value: LIGHT.glow },
  uShW: { value: LIGHT.shadeW }, uShE: { value: LIGHT.shadeE }, uRoom: { value: 0 },
});

export function createSky(renderer) {
  const type = THREE.HalfFloatType;
  const rt = new THREE.WebGLRenderTarget(3072, 768, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping });
  const bake = new THREE.ShaderMaterial({
    uniforms: UNI(), vertexShader: FSQ_VERT, depthTest: false, depthWrite: false,
    fragmentShader: `varying vec2 vUv; ${SKY_FN}
      void main(){ float y = vUv.y * vUv.y, a = (vUv.x - .5) * 6.2831853, c = sqrt(max(1. - y * y, 0.)); gl_FragColor = skyAll(vec3(cos(a) * c, y, sin(a) * c)); }`,
  });
  fsq(renderer, bake, rt); bake.dispose();

  // dome: exact view directions from a box round the camera, drawn after everything else at the far plane
  const uniforms = { tSky: { value: rt.texture }, uSunDir: { value: SUN_DIR.clone() }, uDisc: { value: LIGHT.disc.clone() } };
  const dome = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; gl_Position.z = p.w * .9999999; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSunDir, uDisc; ${SKY_LOOKUP}
      void main(){ vec3 rd = normalize(vD); vec4 s = skyAt(rd); float c = dot(rd, uSunDir); gl_FragColor = vec4(s.rgb + uDisc * s.a * smoothstep(.99955, .99985, c), 1.); }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = 1e4; dome.userData.isSky = true; dome.matrixAutoUpdate = false;

  // environment maps
  const envMat = new THREE.ShaderMaterial({
    uniforms: UNI(), side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }',
    fragmentShader: `varying vec3 vD; ${SKY_FN} ${ENV_FN} void main(){ vec3 d = normalize(vD); gl_FragColor = vec4(uRoom > .5 ? envRoom(d) : envCity(d), 1.); }`,
  });
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), envMat));
  const pmrem = new THREE.PMREMGenerator(renderer), env = {};
  // ambient: the same function, projected on 9 spherical harmonics
  const W = 64, H = 32, lat = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const latMat = new THREE.ShaderMaterial({
    uniforms: envMat.uniforms, vertexShader: FSQ_VERT, depthTest: false, depthWrite: false,
    fragmentShader: `varying vec2 vUv; ${SKY_FN} ${ENV_FN} void main(){ float t = (vUv.y - .5) * 3.14159265, a = (vUv.x - .5) * 6.2831853; vec3 d = vec3(cos(a) * cos(t), sin(t), sin(a) * cos(t)); gl_FragColor = vec4(uRoom > .5 ? envRoom(d) : envCity(d), 1.); }`,
  });
  const sh = {};
  for (const [k, room] of [['city', 0], ['room', 1]]) {
    envMat.uniforms.uRoom.value = room;
    env[k] = pmrem.fromScene(envScene, 0, 0.1, 30).texture;
    fsq(renderer, latMat, lat);
    const px = new Float32Array(W * H * 4); renderer.readRenderTargetPixels(lat, 0, 0, W, H, px);
    sh[k] = project(px, W, H);
  }
  pmrem.dispose(); lat.dispose(); latMat.dispose(); envMat.dispose();
  return { dome, texture: rt.texture, uniforms, env, sh };
}

// radiance (lat-long) -> 9 rgb coefficients, already multiplied for
// E(n) = c0 + c1 y + c2 z + c3 x + c4 xy + c5 yz + c6 xz + c7 zz + c8 (xx - yy)
function project(px, W, H) {
  const L = Array.from({ length: 9 }, () => [0, 0, 0]);
  for (let j = 0; j < H; j++) {
    const t = ((j + 0.5) / H - 0.5) * Math.PI, dw = Math.cos(t) * (Math.PI / H) * (2 * Math.PI / W);
    for (let i = 0; i < W; i++) {
      const a = ((i + 0.5) / W - 0.5) * 2 * Math.PI, x = Math.cos(a) * Math.cos(t), y = Math.sin(t), z = Math.sin(a) * Math.cos(t), o = (j * W + i) * 4;
      const Y = [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)];
      for (let k = 0; k < 9; k++) for (let c = 0; c < 3; c++) L[k][c] += px[o + c] * Y[k] * dw;
    }
  }
  const s = (l, k) => l.map((q) => q * k), add = (a, b) => a.map((q, i) => q + b[i]);
  return [
    add(s(L[0], 0.886227), s(L[6], -0.247708)), s(L[1], 1.023328), s(L[2], 1.023328), s(L[3], 1.023328),
    s(L[4], 0.858086), s(L[5], 0.858086), s(L[7], 0.858086), s(L[6], 0.743125), s(L[8], 0.429043),
  ];
}
