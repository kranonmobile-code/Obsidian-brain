/**
 * Water, tier A: een echte planaire spiegel (Reflector, half-resolutie render
 * target) plus een golfhoogteveld op de GPU.
 *
 * Hoogteveld: discrete golfvergelijking op 256 x 460 cellen van ~1,17 mm over
 * x -0,15..0,15 m en z -0,12..0,42 m. h_nieuw = (som 4 buren)/2 - h_vorig, maal
 * demping. Met twee stappen per beeld (120 Hz) is de golfsnelheid
 * dx / (dt * sqrt 2) ~ 100 mm/s, zodat de kringen het spiegelbeeld (0,13-0,31 m
 * vóór het object) breken terwijl het uitdempt: de spiegel heelt als laatste.
 * Hoogte in millimeter, zodat HalfFloat genoeg precisie houdt.
 *
 * Kleur (04-12): helder lichtblauw water in plaats van de zwarte leegte. Het
 * lichaam is lichtblauw en iets lichter aan de zonkant (links); de spiegel toont
 * lucht en armband met Fresnel, dus dichtbij zie je vooral het blauwe water en
 * in de verte vooral de weerkaatste lucht. Ver weg loopt het water in nevel over
 * in de horizonkleur van de lucht (sky.js): de horizon heeft geen naad.
 */
import {
  Color, HalfFloatType, PlaneGeometry, Vector2, Vector3, Vector4,
} from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';
import { SKY_GLSL } from './sky.js';

export const DOMAIN = { x0: -0.15, x1: 0.15, z0: -0.12, z1: 0.42, nx: 256, nz: 460 };
const MAX_IMP = 8;

const HEIGHT_FRAG = /* glsl */`
  uniform vec4 uImp[${MAX_IMP}];   // x, z (m), amplitude (mm), straal (m)
  uniform int uNImp;
  uniform float uDamp;
  uniform vec4 uDom;               // x0, z0, breedte, diepte (m)
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec2 px = 1.0 / resolution.xy;
    vec4 c = texture2D(heightmap, uv);
    float hl = texture2D(heightmap, uv - vec2(px.x, 0.0)).r;
    float hr = texture2D(heightmap, uv + vec2(px.x, 0.0)).r;
    float hd = texture2D(heightmap, uv - vec2(0.0, px.y)).r;
    float hu = texture2D(heightmap, uv + vec2(0.0, px.y)).r;
    float hn = (hl + hr + hd + hu) * 0.5 - c.g;
    hn *= uDamp;
    vec2 w = uDom.xy + uv * uDom.zw;
    for (int i = 0; i < ${MAX_IMP}; i++) {
      if (i >= uNImp) break;
      vec4 im = uImp[i];
      vec2 d = w - im.xy;
      hn += im.z * exp(-dot(d, d) / (im.w * im.w));
    }
    // randen zacht naar nul, anders kaatst de kring terug in beeld
    vec2 e = min(uv, 1.0 - uv);
    hn *= smoothstep(0.0, 0.04, min(e.x, e.y));
    hn = clamp(hn, -1.0, 1.0);
    gl_FragColor = vec4(hn, c.r, 0.0, 1.0);
  }`;

const WATER_VERT = /* glsl */`
  uniform mat4 textureMatrix;
  varying vec4 vUv;
  varying vec3 vW;
  void main() {
    vUv = textureMatrix * vec4(position, 1.0);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const WATER_FRAG = /* glsl */`
  ${SKY_GLSL}
  uniform vec3 color;
  uniform sampler2D tDiffuse;
  uniform sampler2D uHeight;
  uniform float uUseHeight;
  uniform vec4 uDom;
  uniform vec2 uTexel;
  uniform float uCellMm;
  uniform vec3 uCam;
  uniform vec3 uNear;
  uniform vec3 uFar;
  uniform vec2 uFog;
  uniform vec3 uSunDir;
  uniform vec3 uSunCol;
  uniform float uSun;
  uniform float uDistort;
  uniform float uReflGain;
  varying vec4 vUv;
  varying vec3 vW;

  void main() {
    vec2 huv = (vW.xz - uDom.xy) / uDom.zw;
    float hx = 0.0, hz = 0.0;
    if (uUseHeight > 0.5 && huv.x > 0.0 && huv.x < 1.0 && huv.y > 0.0 && huv.y < 1.0) {
      float hl = texture(uHeight, huv - vec2(uTexel.x, 0.0)).r;
      float hr = texture(uHeight, huv + vec2(uTexel.x, 0.0)).r;
      float hd = texture(uHeight, huv - vec2(0.0, uTexel.y)).r;
      float hu = texture(uHeight, huv + vec2(0.0, uTexel.y)).r;
      hx = (hr - hl) / (2.0 * uCellMm);
      hz = (hu - hd) / (2.0 * uCellMm);
    }
    vec3 n = normalize(vec3(-hx, 1.0, -hz));
    vec3 V = normalize(uCam - vW);
    float F = 0.02 + 0.98 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
    vec2 ruv = vUv.xy / vUv.w + n.xz * uDistort;
    vec3 refl = texture(tDiffuse, ruv).rgb * uReflGain;

    // lichaam: dichtbij lichtblauw, verder iets dieper; zonkant (links) lichter
    float dist = length(uCam - vW);
    vec3 body = mix(uNear, uFar, smoothstep(0.2, 0.9, dist));
    float zonkant = clamp(0.5 - vW.x * 5.0, 0.0, 1.0);
    body *= 0.8 + 0.42 * zonkant;
    body *= 0.85 + 0.3 * max(dot(n, normalize(uSunDir)), 0.0);
    vec3 col = mix(body, refl, F);

    // zon op golfflanken: zilveren haarlijnen in de kringen, stil water blijft glad
    vec3 H = normalize(uSunDir + V);
    float helling = length(vec2(hx, hz));
    col += uSunCol * uSun * pow(max(dot(n, H), 0.0), 220.0) * smoothstep(0.01, 0.06, helling);

    col = mix(col, skyCol(vec3(-V.x, 0.0, -V.z)), smoothstep(uFog.x, uFog.y, dist));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class WaterA {
  constructor(renderer, { width = 512, height = 512, samples = 4, sunDir, look = {}, sky }) {
    this.renderer = renderer;
    const L = { near: '#6ab2d6', far: '#3d82a3', sun: '#fff6ea', ...look };
    const lin = (hex) => { const c = new Color(hex); return new Vector3(c.r, c.g, c.b); };
    this.gpu = new GPUComputationRenderer(DOMAIN.nx, DOMAIN.nz, renderer);
    this.gpu.setDataType(HalfFloatType);
    const h0 = this.gpu.createTexture();
    this.hVar = this.gpu.addVariable('heightmap', HEIGHT_FRAG, h0);
    this.gpu.setVariableDependencies(this.hVar, [this.hVar]);
    const u = this.hVar.material.uniforms;
    u.uImp = { value: Array.from({ length: MAX_IMP }, () => new Vector4()) };
    u.uNImp = { value: 0 };
    // 0,9965 per stap = 0,66 per seconde. De brief schatte 0,40/s; gemeten op
    // de ontwikkelpagina (03-12) waren de kringen dan op 13-29 cm vóór het object
    // al 0,01-0,03 mm en verschoof het spiegelbeeld hooguit 2 px: onzichtbaar.
    // Rimpels van een paar centimeter dempen in echt water trager dan dat.
    u.uDamp = { value: 0.9965 };
    u.uDom = { value: new Vector4(DOMAIN.x0, DOMAIN.z0, DOMAIN.x1 - DOMAIN.x0, DOMAIN.z1 - DOMAIN.z0) };
    const err = this.gpu.init();
    if (err !== null) throw new Error('hoogteveld: ' + err);
    this.pending = [];
    this.maxH = 0;
    this.active = false;

    this.mesh = new Reflector(new PlaneGeometry(5, 5), {
      textureWidth: width, textureHeight: height, clipBias: 0, multisample: samples,
      shader: {
        name: 'VEYR_Water',
        uniforms: {
          color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
          uHeight: { value: null }, uUseHeight: { value: 1 },
          uDom: { value: new Vector4(DOMAIN.x0, DOMAIN.z0, DOMAIN.x1 - DOMAIN.x0, DOMAIN.z1 - DOMAIN.z0) },
          uTexel: { value: new Vector2(1 / DOMAIN.nx, 1 / DOMAIN.nz) },
          uCellMm: { value: ((DOMAIN.x1 - DOMAIN.x0) / DOMAIN.nx) * 1000 },
          uCam: { value: new Vector3() },
          uNear: { value: lin(L.near) },
          uFar: { value: lin(L.far) },
          ...sky,
          uFog: { value: new Vector2(0.9, 2.6) },
          uSunDir: { value: sunDir.clone() },
          uSunCol: { value: lin(L.sun) },
          uSun: { value: 2.5 },
          uDistort: { value: 0.35 },
          uReflGain: { value: 1.0 },
        },
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
      },
    });
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.set(0, 0, -1.5);
    this.mesh.material.depthWrite = true;
    this.mesh.renderOrder = -1;
  }

  get uniforms() { return this.mesh.material.uniforms; }

  setSize(w, h) {
    this.mesh.getRenderTarget().setSize(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)));
  }

  /** Prik in het hoogteveld: x, z in meter, amplitude in mm, straal in meter. */
  impulse(x, z, ampMm, r) {
    if (this.pending.length >= 64) return;
    this.pending.push(new Vector4(x, z, ampMm, r));
    this.active = true;
  }

  step(n = 2) {
    const u = this.hVar.material.uniforms;
    for (let s = 0; s < n; s++) {
      if (s === 0 && this.pending.length) {
        // hoogstens MAX_IMP per beeld; de rest volgt in het volgende beeld
        const nu = this.pending.splice(0, MAX_IMP);
        nu.forEach((v, i) => u.uImp.value[i].copy(v));
        u.uNImp.value = nu.length;
      } else {
        u.uNImp.value = 0;
      }
      this.gpu.compute();
    }
    this.uniforms.uHeight.value = this.gpu.getCurrentRenderTarget(this.hVar).texture;
  }

  /** Zet het veld stil op nul (na een wissel in reduced motion, of bij opruimen). */
  reset() {
    const rts = this.hVar.renderTargets;
    const r = this.renderer;
    const prev = r.getRenderTarget();
    const cc = new Color(); r.getClearColor(cc); const ca = r.getClearAlpha();
    r.setClearColor(0x000000, 0);
    for (const rt of rts) { r.setRenderTarget(rt); r.clear(true, false, false); }
    r.setRenderTarget(prev);
    r.setClearColor(cc, ca);
    this.active = false;
    this.pending.length = 0;
  }

  dispose() {
    this.gpu.dispose();
    this.mesh.dispose();
    this.mesh.geometry.dispose();
  }
}
