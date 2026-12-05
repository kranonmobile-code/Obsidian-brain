/**
 * Lucht achter en boven het water. Een koepel met een verloop op hoogte en een
 * zachte gloed aan de zonkant (links), zodat de lichtrichting ook zichtbaar is
 * waar geen juweel staat. De koepel wordt ook in de spiegel van het water
 * gerenderd: het water weerkaatst dus dezelfde lucht, en de horizon is waar
 * lucht en verre water dezelfde nevelkleur hebben - geen naad.
 *
 * Alleen de onderste ~12 graden van de lucht staan in beeld; het verloop is
 * daarom samengedrukt: nevel op de horizon, diep nachtblauw bovenaan het kader.
 */
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from 'three';

export const SUN_DIR = new Vector3(-0.78, 0.6, 0.18).normalize();

const VERT = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;   // altijd op het verre vlak
  }`;

/**
 * Luchtkleur per kijkrichting, gedeeld met het water: het verre water vervaagt
 * naar precies deze kleur op de horizon, dus lucht en water sluiten naadloos.
 * Onder de horizon geldt de horizonkleur (met de zonkant).
 * De zon staat links naast de camera, buiten beeld; de hele linkerhemel is
 * daardoor lichter dan de rechter. Brede gloed op de azimut, sterkst laag.
 */
export const SKY_GLSL = /* glsl */`
  uniform vec3 uZenith;
  uniform vec3 uHigh;
  uniform vec3 uHorizon;
  uniform vec3 uSkySun;
  uniform vec3 uSkySunDir;
  uniform float uGlow;
  uniform vec3 uTint;
  uniform float uTintAmt;
  vec3 skyCol(vec3 d) {
    d = normalize(d);
    float el = max(d.y, 0.0);
    vec3 c = mix(uHorizon, uHigh, smoothstep(0.0, 0.12, el));
    c = mix(c, uZenith, smoothstep(0.10, 0.45, el));
    float s = dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), normalize(vec3(uSkySunDir.x, 0.0, uSkySunDir.z)));
    float breed = pow(0.5 + 0.5 * s, 5.0);
    float band = 1.0 - smoothstep(0.0, 0.2, el);
    c += uSkySun * uGlow * breed * (0.08 + 0.92 * band);
    // (05-12) de lucht boven de horizon kleurt mee met de colorway: een donkere
    // gloed van de stenkleur, op de horizon zelf niet (daar sluit het water aan)
    float t = uTintAmt * smoothstep(0.015, 0.22, el);
    return mix(c, c * 0.45 + uTint * (0.05 + 0.10 * breed), t);
  }`;

const FRAG = /* glsl */`
  varying vec3 vDir;
  ${SKY_GLSL}
  void main() {
    gl_FragColor = vec4(skyCol(vDir), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function lin(hex) { const c = new Color(hex); return new Vector3(c.r, c.g, c.b); }

export function skyUniforms(cfg) {
  return {
    uZenith: { value: lin(cfg.zenith) },
    uHigh: { value: lin(cfg.high) },
    uHorizon: { value: lin(cfg.horizon) },
    uSkySun: { value: lin(cfg.sun) },
    uSkySunDir: { value: SUN_DIR.clone() },
    uGlow: { value: cfg.glow },
    uTint: { value: new Vector3(0.6, 0.7, 0.9) },
    uTintAmt: { value: cfg.tintAmt ?? 0.85 },
  };
}

export function buildSky(o = {}) {
  const cfg = {
    zenith: '#03070c', high: '#0a1722', horizon: '#2d5268', sun: '#d9e6f0', glow: 2.0, ...o,
  };
  const mat = new ShaderMaterial({
    name: 'VEYR_Sky',
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: BackSide,
    depthWrite: false,
    depthTest: true,
    uniforms: skyUniforms(cfg),
  });
  const mesh = new Mesh(new SphereGeometry(10, 48, 24), mat);
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  return { mesh, cfg, uniforms: mat.uniforms };
}
