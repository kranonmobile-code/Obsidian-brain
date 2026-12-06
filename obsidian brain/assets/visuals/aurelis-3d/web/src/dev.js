/**
 * Ontwikkelpagina: scene los van Shopify, met testhaken.
 *   ?pose=photo      fotopose op #EBE7E4 (ijking tegen Cycles en de productfoto's)
 *   ?w=375&h=625     sectiemaat in CSS-px;  ?dpr=1
 *   ?colour=1..7 &size=17|19 &frame=M|D &undoc=1
 */
import { AurelisScene, COLOURWAYS, setRockAtlas, ROCK_PLACE } from './scene.js';
window.ROCK_PLACE = ROCK_PLACE;
import { parity } from './ring.js';
import { Color, Mesh, ShaderMaterial } from 'three';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 375), H = +(q.get('h') || 625);
const box = document.getElementById('box');
box.style.width = W + 'px';
box.style.height = H + 'px';
const canvas = document.createElement('canvas');
canvas.style.width = W + 'px';
canvas.style.height = H + 'px';
box.appendChild(canvas);

const ATL = q.get('atl') || '../out5';
if (q.get('rocks') !== '0') setRockAtlas(await (await fetch(ATL + '/rotsen-atlas.json')).json());
const scene = new AurelisScene(canvas, {
  glb: q.get('glb') || '../out6/veyr-aurelis-link-v5.glb',
  pillow: q.has('pillow') ? +q.get('pillow') : undefined,
  photoPose: q.get('pose') === 'photo',
  n: 41,
  colour: +(q.get('colour') || 6),
  size: +(q.get('size') || 19),
  frame: q.get('frame') || undefined,
  dpr: +(q.get('dpr') || Math.min(devicePixelRatio, 2)),
  preserve: true,
  exposure: +(q.get('exp') || 1),
  shift: q.has('shift') ? +q.get('shift') : undefined,
  rocks: q.get('rocks') === '0' ? null : {
    basis: ATL + '/veyr-aurelis-rotsen-basis.webp',
    gloed: ATL + '/veyr-aurelis-rotsen-gloed.webp',
    zon: ATL + '/veyr-aurelis-rotsen-zon.webp',
  },
  ambient: q.get('amb') === '1',
});
window.A = scene;
window.COLOURWAYS = COLOURWAYS;

async function save(name, type = 'image/png', quality) {
  scene.render();
  const blob = await new Promise((r) => canvas.toBlob(r, type, quality));
  const res = await fetch('/save?name=' + encodeURIComponent(name), { method: 'POST', body: blob });
  return res.ok ? blob.size : -1;
}
window.save = save;

/** Stap de klok zonder rAF: n beelden van 1/60 s. */
window.stepFrames = (n, from) => {
  scene.manual = true;
  let t = from ?? scene.now;
  for (let i = 0; i < n; i++) { t += 1 / 60; scene.tick(t); }
  return scene.now;
};

/** Magenta-test: ongedocumenteerde vlakken (buitenkant sluiting, -Y-bandrand) in magenta. */
window.undoc = () => {
  const mk = (cond) => new ShaderMaterial({
    vertexShader: `varying vec3 vN; varying vec3 vP;
      void main(){ vN = normal; vP = position;
        mat4 M = modelMatrix;
        #ifdef USE_INSTANCING
          M = modelMatrix * instanceMatrix;
        #endif
        gl_Position = projectionMatrix * viewMatrix * M * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vN; varying vec3 vP;
      void main(){ vec3 n = normalize(vN); vec3 p = vP;
        gl_FragColor = (${cond}) ? vec4(1.0,0.0,1.0,1.0) : vec4(0.05,0.05,0.05,1.0); }`,
    toneMapped: false,
  });
  // buitenkant van de sluiting: vlakken die radiaal naar buiten kijken
  scene.clasp.material = mk('n.z > 0.5');
  scene.latch.material = mk('n.z > 0.5');
  // -Y-bandrandwand: het wandvlak zelf (op de buitenwand, onder de rand),
  // niet de kogelkopjes van de pootjes die toevallig ook omlaag wijzen
  scene.settings.material = mk('n.y < -0.7 && p.y < -1.85e-3 && p.z < 2.3e-3');
  scene.stones.material = mk('false');
  scene.water.mesh.material.uniforms.uReflGain.value = 1.0;
};

/** Tel magenta pixels op het canvas (hoofd- én spiegelbeeld). */
window.countMagenta = () => {
  scene.render();
  const gl = scene.renderer.getContext();
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const px = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let n = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i] > 90 && px[i + 2] > 90 && px[i + 1] < 60) n++;
  }
  return n;
};

scene.init().then(async () => {
  const r17 = await (await fetch('../out3/ring_17.json')).json();
  const r19 = await (await fetch('../out3/ring_19.json')).json();
  window.PARITY = { 17: parity(r17), 19: parity(r19) };
  window.READY = true;
  document.title = 'klaar';
}).catch((e) => { window.ERR = String(e && e.stack || e); document.title = 'fout'; console.error(e); });

// eenvoudige bediening
const ui = document.getElementById('ui');
for (let p = 1; p <= 10; p++) {
  const b = document.createElement('button');
  b.textContent = p;
  b.onclick = () => scene.select(p, scene.size);
  ui.appendChild(b);
}
for (const s of [17, 19]) {
  const b = document.createElement('button');
  b.textContent = s + ' cm';
  b.onclick = () => scene.select(scene.colour, s);
  ui.appendChild(b);
}
let last = null;
canvas.style.touchAction = 'none';
canvas.addEventListener('pointerdown', (e) => { if (scene.dragStart()) { last = { x: e.clientX, y: e.clientY, t: performance.now() }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', (e) => {
  if (!last) return;
  const now = performance.now();
  scene.dragBy(((e.clientX - last.x) / W) * 180, ((e.clientY - last.y) / H) * 180, (now - last.t) / 1000);
  last = { x: e.clientX, y: e.clientY, t: now };
});
canvas.addEventListener('pointerup', () => { last = null; scene.dragEnd(false); });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); scene.zoomBy(Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
window.Color = Color; window.Mesh = Mesh;
