/**
 * Spatwater (v5, 05-12). Serhat: "wanneer de bracelet splasht in het water,
 * mag er meer effect en sterkere impact zijn". Naast grotere golven
 * (scene.js, water.js) geeft dit de plons een lichaam:
 *   - bij de eerste aanraking een kroon van druppels die opspat en terugvalt;
 *   - langs de lus kleine spatjes terwijl ze onderduikt;
 *   - bij het bovenkomen water dat van de schakels afloopt: losse druppels die
 *     terugvallen, elk met een eigen kringetje in het water.
 * De zwaartekracht is lager dan echt (een lichte vertraging), anders duurt een
 * spat van 3 cm maar 0,15 s en zie je hem niet.
 *
 * Eén draw call (Points), CPU-simulatie van hooguit 240 druppels, alleen actief
 * rond een duik. Druppels vangen de gloed van de lucht: een warme kern met een
 * koele Tiffany-rand. Ze staan ook in de spiegeling (de Reflector rendert de scene).
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector3,
} from 'three';

const MAX = 240;
const G = 2.6;            // m/s^2 (echt: 9,81)

const VERT = /* glsl */`
  attribute float aSize;
  attribute float aAlpha;
  uniform float uScale;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(1.5, aSize * uScale / max(-mv.z, 1e-3));
    vA = aAlpha;
  }`;

const FRAG = /* glsl */`
  uniform vec3 uWarm;
  uniform vec3 uCool;
  varying float vA;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    // druppel: heldere kern (de zon gespiegeld), koele rand (het water)
    float kern = exp(-r * r * 6.0);
    float rand = smoothstep(0.6, 0.95, r) * (1.0 - smoothstep(0.95, 1.0, r));
    vec3 c = uWarm * kern * 1.8 + uCool * (rand * 0.3 + (1.0 - r) * 0.15);
    gl_FragColor = vec4(c * vA, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class Spray {
  constructor({ warm, cool }) {
    this.p = new Float32Array(MAX * 3);
    this.v = new Float32Array(MAX * 3);
    this.s = new Float32Array(MAX);
    this.a = new Float32Array(MAX);
    this.n = 0;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(this.p, 3));
    g.setAttribute('aSize', new BufferAttribute(this.s, 1));
    g.setAttribute('aAlpha', new BufferAttribute(this.a, 1));
    g.setDrawRange(0, 0);
    this.mat = new ShaderMaterial({
      name: 'VEYR_Spray',
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uScale: { value: 1000 },
        uWarm: { value: warm.clone() },
        uCool: { value: cool.clone() },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.points = new Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 2;
    this.rng = 0.12345;
  }

  get active() { return this.n > 0; }

  rand() {
    // deterministisch genoeg, en los van Math.random voor herhaalbare tests
    this.rng = (this.rng * 9301 + 49297) % 233280;
    return this.rng / 233280;
  }

  /** Schaal voor de puntgrootte: pixels per meter op 1 m afstand. */
  setScale(hPx, fovDeg) {
    this.mat.uniforms.uScale.value = hPx / (2 * Math.tan((fovDeg * Math.PI) / 360));
  }

  add(x, y, z, vx, vy, vz, size) {
    if (this.n >= MAX) return;
    const i = this.n++;
    this.p.set([x, y, z], i * 3);
    this.v.set([vx, vy, vz], i * 3);
    this.s[i] = size;
    this.a[i] = 1;
  }

  /**
   * Kroon: n druppels uit een ring rond (x, z), schuin omhoog en naar buiten.
   * kracht 1 = de eerste aanraking.
   */
  crown(x, z, n, kracht = 1) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + this.rand() * 0.5;
      const r0 = 0.002 + this.rand() * 0.004;
      const up = (0.16 + this.rand() * 0.26) * kracht;
      const out = (0.03 + this.rand() * 0.09) * kracht;
      this.add(x + Math.cos(a) * r0, 0.0005, z + Math.sin(a) * r0,
        Math.cos(a) * out, up, Math.sin(a) * out, 0.0006 + this.rand() * 0.0011);
    }
  }

  /** Een druppel die van een schakel valt (bijna stil, valt terug). */
  drip(x, y, z) {
    this.add(x + (this.rand() - 0.5) * 0.002, y, z + (this.rand() - 0.5) * 0.002,
      0, 0.02 + this.rand() * 0.04, 0, 0.0007 + this.rand() * 0.0007);
  }

  /** Integreer; een druppel die het water raakt roept onLand(x, z, grootte) aan. */
  step(dt, onLand) {
    const p = this.p, v = this.v;
    let i = 0;
    while (i < this.n) {
      v[i * 3 + 1] -= G * dt;
      p[i * 3] += v[i * 3] * dt;
      p[i * 3 + 1] += v[i * 3 + 1] * dt;
      p[i * 3 + 2] += v[i * 3 + 2] * dt;
      if (p[i * 3 + 1] < 0 && v[i * 3 + 1] < 0) {
        if (onLand) onLand(p[i * 3], p[i * 3 + 2], this.s[i]);
        // laatste naar deze plek
        const j = --this.n;
        if (i !== j) {
          p.copyWithin(i * 3, j * 3, j * 3 + 3);
          v.copyWithin(i * 3, j * 3, j * 3 + 3);
          this.s[i] = this.s[j];
          this.a[i] = this.a[j];
        }
        continue;
      }
      i++;
    }
    const g = this.points.geometry;
    g.setDrawRange(0, this.n);
    g.attributes.position.needsUpdate = true;
    g.attributes.aSize.needsUpdate = true;
    g.attributes.aAlpha.needsUpdate = true;
  }

  clear() {
    this.n = 0;
    this.points.geometry.setDrawRange(0, 0);
  }

  dispose() {
    this.points.geometry.dispose();
    this.mat.dispose();
  }
}

export const SPRAY_WARM = new Vector3(1.0, 0.55, 0.32);
export const SPRAY_COOL = new Vector3(0.32, 0.75, 0.72);
