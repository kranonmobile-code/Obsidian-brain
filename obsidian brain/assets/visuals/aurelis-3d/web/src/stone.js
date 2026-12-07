/**
 * Steenmateriaal: een eigen, fysieke straaltrace door de facetten.
 *
 * De steen is een convex veelvlak (57 facetten + 16 rondistvlakken). Per
 * fragment:
 *   1. Schlick-Fresnel op het ingangsfacet, één env-tap voor de reflectie;
 *   2. breking naar binnen;
 *   3. analytisch het uittreevlak zoeken (kleinste positieve t over alle vlakken);
 *   4. totale interne reflectie via reflect(); anders deels uittreden:
 *        - via de kroon: env-tap in de gebroken richting;
 *        - via paviljoen of rondist: de straal belandt in het bakje. Wand of
 *          achterplaat spiegelt hem, getint in de metaalkleur; door het ronde
 *          lichtgat of boven de rand ziet hij de omgeving zelf;
 *   5. Beer-Lambert over de afgelegde weg: exp(-uAbsorb * L_mm).
 * Eén scalaire IOR, geen dispersie: eerlijk, zonder regenboog die het product
 * niet heeft. De hoeken en de IOR zijn visuele parameters, geen materiaalclaim.
 *
 * Werkt in de lokale ruimte van de steen; de rotatie naar de wereld zit in
 * drie varyings, zodat ook een gespiegelde tweeling (det -1) klopt.
 */
import { Matrix3, ShaderMaterial, Vector3, Vector4 } from 'three';

const VERT = /* glsl */`
  #include <common>
  #include <clipping_planes_pars_vertex>
  varying vec3 vPosL;
  varying vec3 vNrmL;
  varying vec3 vCamL;
  varying vec3 vM0;
  varying vec3 vM1;
  varying vec3 vM2;
  varying float vY;
  void main() {
    mat4 M = modelMatrix;
    #ifdef USE_INSTANCING
      M = modelMatrix * instanceMatrix;
    #endif
    mat3 R = mat3(M);
    vec4 wp = M * vec4(position, 1.0);
    vPosL = position;
    vNrmL = normal;
    vCamL = transpose(R) * (cameraPosition - M[3].xyz);
    vM0 = R[0]; vM1 = R[1]; vM2 = R[2];
    vY = wp.y;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }`;

const FRAG = /* glsl */`
  #include <common>
  #include <clipping_planes_pars_fragment>
  #define NP __NP__
  uniform vec4 uPlanes[NP];
  uniform samplerCube uEnv;
  uniform mat3 uEnvRot;
  uniform float uEnvGain;
  uniform float uIor;
  uniform int uBounces;
  uniform vec3 uAbsorb;
  uniform vec3 uCupTint;
  uniform float uCupRefl;
  uniform vec4 uCup;       // binnenhalfbreedte, vloer-z, lichtgatstraal, randhoogte
  uniform float uMirror;   // -1 voor de gespiegelde tweeling
  uniform float uLodK;
  uniform float uWaterY;
  uniform vec3 uBody;
  uniform vec3 uSunDir;    // wereld
  uniform vec3 uSunCol;
  uniform float uSunSpec;
  varying vec3 vPosL;
  varying vec3 vNrmL;
  varying vec3 vCamL;
  varying vec3 vM0;
  varying vec3 vM1;
  varying vec3 vM2;
  varying float vY;

  float gLod;

  vec3 env(vec3 dL) {
    vec3 w = mat3(vM0, vM1, vM2) * dL;
    w.y *= uMirror;
    w = uEnvRot * w;
    return textureLod(uEnv, normalize(w), gLod).rgb * uEnvGain;
  }

  // Straal vanaf p in richting d door het bakje: wand, achterplaat, lichtgat.
  vec3 cup(vec3 p, vec3 d) {
    float h = uCup.x;
    float t = 1e9;
    vec3 n = vec3(0.0);
    if (d.x >  1e-5) { float s = ( h - p.x) / d.x; if (s < t) { t = s; n = vec3(-1.0, 0.0, 0.0); } }
    if (d.x < -1e-5) { float s = (-h - p.x) / d.x; if (s < t) { t = s; n = vec3( 1.0, 0.0, 0.0); } }
    if (d.y >  1e-5) { float s = ( h - p.y) / d.y; if (s < t) { t = s; n = vec3(0.0, -1.0, 0.0); } }
    if (d.y < -1e-5) { float s = (-h - p.y) / d.y; if (s < t) { t = s; n = vec3(0.0,  1.0, 0.0); } }
    if (d.z < -1e-5) { float s = (uCup.y - p.z) / d.z; if (s < t) { t = s; n = vec3(0.0, 0.0, 1.0); } }
    if (t > 1e8) return env(d);
    vec3 q = p + d * t;
    if (q.z > uCup.w) return env(d);                              // boven de rand, tussen de pootjes door
    if (n.z > 0.5 && length(q.xy) < uCup.z) return env(d) * 0.6;  // door het lichtgat
    return uCupTint * uCupRefl * env(reflect(d, n));
  }

  void main() {
    #include <clipping_planes_fragment>
    gLod = clamp(log2(max(length(fwidth(vPosL)) * uLodK, 1.0)), 0.0, 3.0);
    vec3 V = normalize(vPosL - vCamL);
    vec3 N = normalize(vNrmL);
    if (dot(V, N) > 0.0) N = -N;
    float F0 = pow((uIor - 1.0) / (uIor + 1.0), 2.0);
    float ci = clamp(-dot(V, N), 0.0, 1.0);
    float Fr = F0 + (1.0 - F0) * pow(1.0 - ci, 5.0);
    vec3 col = Fr * env(reflect(V, N));
    // directe zon op het facet: een scherpe flits als het vlak precies goed staat
    vec3 Ls = normalize(transpose(mat3(vM0, vM1, vM2)) * uSunDir);
    col += Fr * uSunCol * uSunSpec * pow(max(dot(reflect(V, N), Ls), 0.0), 900.0);

    vec3 T = refract(V, N, 1.0 / uIor);
    vec3 p = vPosL;
    vec3 thr = vec3(1.0 - Fr);
    float Lmm = 0.0;
    for (int b = 0; b < 4; b++) {
      if (b >= uBounces) break;
      float tmin = 1e9;
      int idx = -1;
      for (int i = 0; i < NP; i++) {
        vec4 pl = uPlanes[i];
        float dn = dot(pl.xyz, T);
        if (dn > 1e-5) {
          float t = (pl.w - dot(pl.xyz, p)) / dn;
          if (t > -1e-7 && t < tmin) { tmin = t; idx = i; }
        }
      }
      if (idx < 0) break;
      tmin = max(tmin, 0.0);
      p += T * tmin;
      Lmm += tmin * 1000.0;
      vec3 n = uPlanes[idx].xyz;
      vec3 att = exp(-uAbsorb * Lmm);
      vec3 To = refract(T, -n, uIor);
      if (dot(To, To) < 1e-6) {           // totale interne reflectie
        T = reflect(T, n);
        continue;
      }
      float ct = clamp(dot(To, n), 0.0, 1.0);
      float Fe = F0 + (1.0 - F0) * pow(1.0 - ct, 5.0);
      vec3 buiten = (n.z > 0.05) ? env(To) : cup(p, To);
      col += thr * att * (1.0 - Fe) * buiten;
      thr *= Fe;
      T = reflect(T, n);
    }
    // restenergie na de laatste bounce: benaderd, gedempt
    col += thr * exp(-uAbsorb * (Lmm + 1.5)) * env(T) * 0.5;

    // onder de waterlijn vervaagt de steen naar het waterlichaam
    float onder = clamp(-(vY - uWaterY) / 0.005, 0.0, 1.0);
    col = mix(col, uBody, onder);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/**
 * Vlakken uit de steenmesh: per driehoek normaal en afstand, ontdubbeld en
 * naar buiten gericht.
 * @param {import('three').BufferGeometry} geo  steen in zijn eigen lokale ruimte
 */
export function stonePlanes(geo) {
  const pos = geo.attributes.position;
  const idx = geo.index;
  const n = idx ? idx.count : pos.count;
  const get = (i, v) => v.fromBufferAttribute(pos, idx ? idx.getX(i) : i);
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const planes = [];
  for (let i = 0; i < n; i += 3) {
    get(i, a); get(i + 1, b); get(i + 2, c);
    const nrm = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
    if (nrm.lengthSq() < 1e-24) continue;
    nrm.normalize();
    const d = nrm.dot(a);
    // glTF-winding is consistent naar buiten: alleen gelijkgerichte vlakken samenvoegen
    const dup = planes.find((q) => q.n.dot(nrm) > 0.99999 && Math.abs(q.d - d) < 2e-7);
    if (!dup) planes.push({ n: nrm, d });
  }
  geo.computeBoundingBox();
  const cen = geo.boundingBox.getCenter(new Vector3());
  for (const q of planes) {
    if (q.n.dot(cen) > q.d) { q.n.negate(); q.d = -q.d; }
  }
  return planes;
}

export function createStoneMaterial({ planes, envTex, cup }) {
  return new ShaderMaterial({
    name: 'VEYR_Stone',
    vertexShader: VERT,
    fragmentShader: FRAG.replace('__NP__', String(planes.length)),
    clipping: true,
    uniforms: {
      uPlanes: { value: planes.map((q) => new Vector4(q.n.x, q.n.y, q.n.z, q.d)) },
      uEnv: { value: envTex },
      uEnvRot: { value: new Matrix3() },
      uEnvGain: { value: 1.0 },
      uIor: { value: 1.6 },
      uBounces: { value: 3 },
      uAbsorb: { value: new Vector3() },
      uCupTint: { value: new Vector3(0.88, 0.89, 0.91) },
      uCupRefl: { value: 0.6 },
      uCup: { value: cup },
      uMirror: { value: 1 },
      uLodK: { value: 900.0 },
      uWaterY: { value: -1e3 },
      uBody: { value: new Vector3(0.0015, 0.0024, 0.0033) },
      uSunDir: { value: new Vector3(0, 1, 0) },
      uSunCol: { value: new Vector3(1, 0.97, 0.92) },
      uSunSpec: { value: 60.0 },
    },
  });
}
