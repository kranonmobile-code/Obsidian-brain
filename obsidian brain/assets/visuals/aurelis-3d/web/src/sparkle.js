/**
 * Fonkeling: per steen één klein lichtkruis, alleen zichtbaar wanneer de steen
 * de zon precies naar het oog kaatst. Een briljant geeft licht via kroon én
 * binnenreflecties in veel richtingen terug; dat benader ik met twintig vaste,
 * per steen andere terugkaatsnormalen binnen ~65 graden rond de tafel. De
 * helderste wint. Gemeten 04-12: met vijf facetten en een smalle bundel
 * fonkelde vrijwel geen steen. Draai je de armband, dan lichten steeds andere
 * stenen kort op - zoals echt geslepen steen in zonlicht.
 *
 * Eén draw call (InstancedMesh met dezelfde matrices als de stenen). Additief,
 * niet tone-mapped, diepte getest: een steen die van je af kijkt, fonkelt niet.
 */
import {
  AdditiveBlending, InstancedMesh, PlaneGeometry, ShaderMaterial, Vector3,
} from 'three';

const VERT = /* glsl */`
  uniform vec3 uSunDir;
  uniform float uSize;
  uniform float uTableZ;
  uniform float uGain;
  varying float vI;
  varying vec2 vUv;
  float h(float x) { return fract(sin(x) * 43758.5453); }
  void main() {
    mat4 M = modelMatrix * instanceMatrix;
    vec3 c = (M * vec4(0.0, 0.0, uTableZ, 1.0)).xyz;
    vec3 V = normalize(cameraPosition - c);
    mat3 R = mat3(M);
    vec3 nT = normalize(R * vec3(0.0, 0.0, 1.0));
    float seed = float(gl_InstanceID) * 3.17 + 1.3;
    float I = 0.0;
    for (int k = 0; k < 20; k++) {
      float a = h(seed + float(k) * 7.31) * 6.2831853;
      float t = 0.12 + 1.0 * h(seed * 1.7 + float(k) * 3.11);
      vec3 nW = normalize(R * vec3(sin(t) * cos(a), sin(t) * sin(a), cos(t)));
      vec3 r = reflect(-V, nW);
      I = max(I, pow(max(dot(r, uSunDir), 0.0), 44.0));
    }
    I *= smoothstep(0.05, 0.35, dot(nT, V)) * uGain;
    I = clamp(I * 3.0, 0.0, 1.3);
    vI = I;
    vec4 mv = viewMatrix * vec4(c + V * 0.0015, 1.0);
    mv.xy += position.xy * uSize * (0.45 + 0.55 * min(I, 1.0));
    gl_Position = projectionMatrix * mv;
    vUv = position.xy;
  }`;

const FRAG = /* glsl */`
  uniform vec3 uCol;
  varying float vI;
  varying vec2 vUv;
  void main() {
    if (vI < 0.03) discard;
    vec2 p = vUv * 2.0;
    float r = length(p);
    float kern = exp(-r * r * 28.0);
    float stralen = exp(-abs(p.x) * 60.0) * exp(-abs(p.y) * 3.2)
                  + exp(-abs(p.y) * 60.0) * exp(-abs(p.x) * 3.2);
    float diag = (exp(-abs(p.x - p.y) * 70.0) + exp(-abs(p.x + p.y) * 70.0)) * exp(-r * 6.0) * 0.35;
    float a = (kern + stralen * 0.55 + diag) * min(vI, 1.4);
    gl_FragColor = vec4(uCol * a, 1.0);
  }`;

export function createSparkles(maxN, { sunDir, tableZ, size = 0.006 }) {
  const mat = new ShaderMaterial({
    name: 'VEYR_Sparkle',
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uSunDir: { value: sunDir.clone() },
      uSize: { value: size },
      uTableZ: { value: tableZ },
      uGain: { value: 1.0 },
      uCol: { value: new Vector3(1.0, 0.98, 0.95) },
    },
  });
  const mesh = new InstancedMesh(new PlaneGeometry(1, 1), mat, maxN);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return mesh;
}
