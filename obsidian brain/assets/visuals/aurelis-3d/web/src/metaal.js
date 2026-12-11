/**
 * (v17, 11-12) Luxe gepolijst goud en zilver: de three.js-vertaling van de
 * Cycles-look-dev in blender/metaal_lookdev.py.
 *
 * Wat er mis was (meting 11-12, dev.html 375 px):
 *   - het goud stond olijf/kaki: de studio had een koele cyaan vloer
 *     (0,72/0,78/0,84) en goud x cyaan = olijf;
 *   - het zilver stond grijsblauw met donkere vlakken: de diepe kant van die
 *     studio was blauwgrijs en het grootste deel van de bol donker;
 *   - beide waren vlak: ruwheid overal 0,05, dus elk vlak een egale spiegel,
 *     wat plastic oogt.
 *
 * Wat dit bestand doet:
 *   METAAL        basiskleur (lineair F0) en ruwheidsbereik per metaal, gelijk
 *                 aan de look-dev: goud warm verzadigd geel (1/0,75/0,32), zilver
 *                 helder met een fractie koelte
 *   METAAL_STUDIO een eigen omgeving alleen voor het metaal: neutrale, iets
 *                 warme vloer, donkere naden tussen heldere lichtbanden, de rode
 *                 zonsondergang klein. Stenen en water houden hun eigen studio.
 *   polijst()     ruwheid per pixel uit objectruimte-ruis (~0,45 mm vlekken,
 *                 Map Range naar rmin..rmax), per schakel een eigen verschuiving;
 *                 plus een microstructuur (~0,11 mm) als bump. Beide vallen
 *                 terug naar hun gemiddelde zodra een ruiscel kleiner dan een
 *                 pixel wordt: geen geflikker op een telefoon, wel detail als
 *                 iemand inzoomt.
 */

import { Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { buildStudio } from './studio.js';

export const METAAL = {
  goud: { kleur: [1.0, 0.75, 0.32], rmin: 0.03, rmax: 0.085, env: 1.0, slot: 0.45 },
  zilver: { kleur: [0.945, 0.95, 0.962], rmin: 0.03, rmax: 0.075, env: 1.08, slot: 0.5 },
};

// Overschrijvingen op buildStudio() per metaal. Proef 1 (één neutrale, lichte
// studio) liet het goud olijf staan: een egaal middelgrijze spiegeling maakt van
// goud donkergeel, en donkergeel leest als olijf. De Cycles-look-dev werkt
// andersom: een bijna zwarte ruimte met losse heldere softboxen. Dan is elk vlak
// óf licht (geelwit) óf diep (amber), met een verloop ertussen. Voor goud krijgt
// de ruimte zelf een warme tint, zodat ook de donkere spiegelingen amber blijven;
// de softboxen blijven wit.
export const METAAL_STUDIO = {
  goud: {
    floor: [0.62, 0.6, 0.57], deep: [0.16, 0.15, 0.14], horizon: 0.07, sky: 0.09, zenith: 0.2,
    bands: 0.95, warmAmt: 0.05, glowCard: 2.5, tint: [1.0, 0.66, 0.36], kaart: [1.0, 0.93, 0.8],
  },
  zilver: {
    floor: [0.7, 0.7, 0.7], deep: [0.18, 0.18, 0.19], horizon: 0.09, sky: 0.11, zenith: 0.24,
    bands: 0.95, warmAmt: 0.04, glowCard: 2.0, tint: [1, 1, 1], kaart: [1, 1, 1],
  },
};

// Softboxen bovenop de basisstudio (richting x rechts, y op, z naar de camera).
// [naam, positie, breedte, hoogte, sterkte]
const SOFTBOXEN = [
  ['boven-achter', [0.25, 1.6, -2.5], 2.6, 0.55, 2.4],
  ['boven-band', [-0.2, 2.6, -1.2], 2.2, 0.22, 3.2],
  ['voor-onder', [0.0, -1.1, 2.7], 3.0, 0.6, 1.5],
  // de binnenwanden achter in de lus (en de buitenwanden vooraan) staan schuin
  // naar de camera; hun spiegelrichting is ~58 graden naar voren-omlaag. Zonder
  // deze kaart werden ze zwarte gaten.
  ['vloer-voor', [0.0, -2.4, 1.7], 2.6, 0.9, 1.3],
  ['vloer-strip', [0.35, -2.75, 1.0], 2.2, 0.13, 3.0],
  ['voor', [0.0, 0.35, 2.9], 3.4, 0.9, 1.3],
  ['voor-kern', [0.3, 0.2, 2.85], 1.2, 0.22, 3.0],
  ['strip-l', [-2.5, 0.4, 1.5], 0.24, 2.4, 4.0],
  ['strip-r', [2.6, 0.2, 1.1], 0.16, 2.0, 2.0],
];

/** De studio voor het metaal: basis + metaaloverschrijving + softboxen. */
export function metaalStudio(base, soort, { banden = true } = {}) {
  const st = buildStudio({ ...base, ...METAAL_STUDIO[soort], ...(banden ? {} : { bands: 0, warmAmt: 0 }) });
  const kt = METAAL_STUDIO[soort].kaart;
  for (const [, pos, b, h, k] of SOFTBOXEN) {
    const kleur = new Color(k * kt[0], k * kt[1], k * kt[2]);
    const m = new Mesh(new PlaneGeometry(b, h), new MeshBasicMaterial({ color: kleur, side: DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    st.scene.add(m);
  }
  return st;
}

const RUIS = /* glsl */`
varying vec3 vPolijst;
uniform float uRmin;
uniform float uRmax;
uniform float uBump;
float pHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float pNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(pHash(i), pHash(i + vec3(1, 0, 0)), f.x), mix(pHash(i + vec3(0, 1, 0)), pHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(pHash(i + vec3(0, 0, 1)), pHash(i + vec3(1, 0, 1)), f.x), mix(pHash(i + vec3(0, 1, 1)), pHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float pFbm(vec3 p) {
  return 0.5 * pNoise(p) + 0.3 * pNoise(p * 2.03 + 3.1) + 0.2 * pNoise(p * 4.01 + 7.7);
}
`;

/**
 * Zet de polijstruis op een MeshPhysicalMaterial. De posities zijn in meter
 * (een schakel is ~4 mm), dus schaal 2200 geeft vlekken van ~0,45 mm.
 */
export function polijst(mat, { rmin, rmax, bump = 2.5e-6 }) {
  const u = { uRmin: { value: rmin }, uRmax: { value: rmax }, uBump: { value: bump } };
  mat.userData.polijst = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPolijst;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPolijst = position;
        #ifdef USE_INSTANCING
          // elke schakel een eigen stuk van het ruisveld
          vPolijst += fract(sin(vec3(float(gl_InstanceID)) * vec3(12.9898, 78.233, 37.719)) * 43758.5453) * 0.37;
        #endif`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + RUIS)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        {
          vec3 q = vPolijst * 2200.0;
          float px = length(fwidth(q));
          float mid = 0.5 * (uRmin + uRmax);
          // kleiner dan een pixel: het gemiddelde, en de ruis niet uitrekenen
          float r = px < 1.6 ? mix(uRmin, uRmax, smoothstep(0.32, 0.68, pFbm(q))) : mid;
          roughnessFactor = mix(r, mid, smoothstep(0.6, 1.6, px));
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (uBump > 0.0) {
          vec3 qb = vPolijst * 9000.0;
          float lod = 1.0 - smoothstep(0.25, 0.7, length(fwidth(qb)));
          if (lod > 0.0) {
            float h = pNoise(qb) * uBump * lod;
            vec2 dH = vec2(dFdx(h), dFdy(h));
            vec3 sx = dFdx(-vViewPosition);
            vec3 sy = dFdy(-vViewPosition);
            vec3 r1 = cross(sy, normal);
            vec3 r2 = cross(normal, sx);
            float det = dot(sx, r1) * faceDirection;
            vec3 grad = sign(det) * (dH.x * r1 + dH.y * r2);
            normal = normalize(abs(det) * normal - grad);
          }
        }`);
  };
  mat.customProgramCacheKey = () => 'veyr-polijst-v17';
  mat.needsUpdate = true;
  return mat;
}

/** Zet ruwheidsbereik, omgeving en omgevingssterkte voor goud of zilver.
 *  envs = { goud: texture, zilver: texture }. slot: de sluiting is één groot
 *  vlak vlak dat één stuk van de studio spiegelt; op volle sterkte brandde het
 *  op de vloerkaart wit uit, dus zij krijgt een eigen, lagere sterkte. */
export function zetMetaal(mat, soort, envs, slot = false) {
  const m = METAAL[soort];
  if (!m) return;
  if (mat.userData.polijst) {
    mat.userData.polijst.uRmin.value = m.rmin;
    mat.userData.polijst.uRmax.value = m.rmax;
  }
  mat.envMapIntensity = m.env * (slot ? m.slot : 1);
  if (envs && envs[soort]) mat.envMap = envs[soort];
}
