/**
 * Omgevingslicht voor metaal en stenen: een studio die vast in de wereld staat,
 * met de zon linksboven (zelfde richting als SUN_DIR in sky.js). Wereldvast,
 * zodat de armband bij het draaien door het licht beweegt en elk vlak op zijn
 * beurt oplicht - dat is wat gepolijst metaal laat "stralen".
 *
 * Gepolijst metaal toont alleen wat het weerspiegelt, dus de studio heeft
 * contrast nodig: een donkere omgeving met heldere vlakken. Een egale lichte
 * omgeving maakte het zilver vlak en wit, een donkere zonder vlakken grijs.
 *
 *   zon       groot zacht vlak linksboven + een kleine felle kern (fonkeling)
 *   vulstrip  hoog en smal rechts, zwak: de schaduwkant blijft leesbaar
 *   boven     zwak bovenlicht
 *   rand      twee strips achter: silhouetrand
 *   voor      getemperde kaart achter de camera
 *   onder     koel, zwak: het water eronder
 * Alles neutraal wit, behalve een zweem warmte in de zonnekern.
 */
import {
  BackSide, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, CircleGeometry,
  Scene, ShaderMaterial, SphereGeometry, Vector3,
} from 'three';
import { SUN_DIR } from './sky.js';

const GRADIENT = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const GRADIENT_FRAG = /* glsl */`
  varying vec3 vDir;
  uniform vec3 uFloor;
  uniform vec3 uDeep;
  uniform float uHorizon;
  uniform float uSky;
  uniform float uZenith;
  uniform float uBands;
  uniform vec3 uWarm;
  uniform float uWarmAmt;
  uniform vec3 uTint;
  void main() {
    float f = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
    // onder de horizon: zonbeschenen water, helder vlak onder de horizon en
    // dieper recht naar beneden - dat verloop geeft gepolijste vlakken hun
    // licht-donkerovergang in plaats van een egale grijze spiegeling
    vec3 v = mix(uDeep, uFloor, smoothstep(0.05, 0.44, f));
    v = mix(v, vec3(uHorizon), smoothstep(0.455, 0.485, f));
    v = mix(v, vec3(uSky), smoothstep(0.52, 0.66, f));
    v = mix(v, vec3(uZenith), smoothstep(0.66, 1.00, f));
    // zonkant: links (waar de zon staat) helderder, rechts in de schaduw, zodat
    // het metaal links oplicht en rechts dieper staat - een leesbare lichtrichting
    float zon = clamp(0.5 - 0.6 * vDir.x, 0.0, 1.0);
    v *= 0.5 + 0.8 * zon;
    // (v6) zachte lichtbanden, zoals de lange softboxen van een sieradenstudio:
    // helder, dan een donkere naad, dan weer helder. Op de licht gebolde wanden
    // van de zetting worden dat verlopen en scherpe lichtlijnen die meelopen
    // als de armband draait, in plaats van egale grijze spiegelingen.
    float b = exp(-pow((f - 0.405) / 0.03, 2.0)) + 0.75 * exp(-pow((f - 0.30) / 0.022, 2.0))
            + 0.55 * exp(-pow((f - 0.19) / 0.03, 2.0)) + 0.9 * exp(-pow((f - 0.63) / 0.028, 2.0))
            + 0.6 * exp(-pow((f - 0.80) / 0.035, 2.0));
    v *= mix(1.0, 0.32 + 1.25 * b, uBands);
    // (v17) kleur van de ruimte zelf; de softboxkaarten blijven wit. Voor goud
    // warm: de donkere spiegelingen worden amber in plaats van olijf.
    v *= uTint;
    // (v6) de zonsondergang achter de lus kleurt de achterkant van de wereld warm:
    // het zilver blijft zilver, maar vangt aan de randen de gloed van de scène
    float achter = smoothstep(0.1, 0.9, -vDir.z) * (1.0 - smoothstep(0.47, 0.62, f)) * smoothstep(0.2, 0.46, f);
    v = mix(v, uWarm, uWarmAmt * achter);
    gl_FragColor = vec4(v, 1.0);
  }`;

function kaart(scene, geo, pos, kleur) {
  const m = new Mesh(geo, new MeshBasicMaterial({ color: kleur, side: DoubleSide }));
  m.position.copy(pos);
  m.lookAt(0, 0, 0);
  scene.add(m);
  return m;
}
const wit = (k) => new Color(k, k, k);

export function buildStudio(o = {}) {
  const cfg = {
    floor: [0.72, 0.78, 0.84], deep: [0.16, 0.2, 0.24], horizon: 0.02, sky: 0.12, zenith: 0.3,
    sun: 16, sunCore: 100, fill: 5, top: 4, rim: 6, front: 4, glowCard: 7,
    bands: 0.75, warm: [1.4, 0.32, 0.12], warmAmt: 0.15, tint: [1, 1, 1], ...o,
  };
  const scene = new Scene();
  scene.background = new Color(0, 0, 0);
  scene.add(new Mesh(
    new SphereGeometry(20, 48, 24),
    new ShaderMaterial({
      vertexShader: GRADIENT, fragmentShader: GRADIENT_FRAG, side: BackSide, depthWrite: false,
      uniforms: {
        uFloor: { value: new Vector3(...cfg.floor) }, uDeep: { value: new Vector3(...cfg.deep) },
        uHorizon: { value: cfg.horizon },
        uSky: { value: cfg.sky }, uZenith: { value: cfg.zenith },
        uBands: { value: cfg.bands }, uWarm: { value: new Vector3(...cfg.warm) }, uWarmAmt: { value: cfg.warmAmt },
        uTint: { value: new Vector3(...cfg.tint) },
      },
    }),
  ));
  // zon: zacht vierkant vlak (de brede highlight) met een felle ronde kern
  kaart(scene, new PlaneGeometry(1.5, 1.5), SUN_DIR.clone().multiplyScalar(4), wit(cfg.sun));
  kaart(scene, new CircleGeometry(0.16, 24), SUN_DIR.clone().multiplyScalar(3.9),
    new Color(cfg.sunCore, cfg.sunCore * 0.97, cfg.sunCore * 0.92));
  // vulstrip rechts, licht naar voren
  kaart(scene, new PlaneGeometry(0.22, 1.6), new Vector3(1.6, 0.35, 0.9), wit(cfg.fill));
  // bovenlicht
  kaart(scene, new PlaneGeometry(0.9, 0.9), new Vector3(0, 2.0, 0.2), wit(cfg.top));
  // rand achter
  for (const s of [1, -1]) kaart(scene, new PlaneGeometry(0.14, 1.4), new Vector3(s * 0.55, 0.25, -1.7), wit(cfg.rim));
  // getemperde kaart achter de camera
  kaart(scene, new PlaneGeometry(1.4, 0.8), new Vector3(0.2, 0.55, 1.8), wit(cfg.front));
  // (v5) de zonsondergang achter de lus: een brede karmijnrode band op de
  // horizon en een warme zonnekern midden achter. Het gepolijste metaal vangt
  // die als rode rand en, waar een vlak goed staat, als zonneglinster.
  if (cfg.glowCard > 0) {
    const g = cfg.glowCard;
    kaart(scene, new PlaneGeometry(4.2, 0.6), new Vector3(0, 0.1, -2.2), new Color(g * 0.9, g * 0.06, g * 0.04));
    kaart(scene, new PlaneGeometry(1.1, 0.32), new Vector3(0, 0.05, -2.15), new Color(g * 1.6, g * 0.42, g * 0.12));
    kaart(scene, new CircleGeometry(0.09, 20), new Vector3(0, 0.04, -2.1), new Color(g * 6, g * 3.2, g * 1.2));
  }
  return { scene, cfg };
}

export function disposeStudio(studio) {
  studio.scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
}
