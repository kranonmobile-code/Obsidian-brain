// The sky alone, no world: t = compass direction. 0 = west (sun), 1 = south-west ... 7 = north-west. Look 12 degrees up.
// node tools/still.mjs --entry tests/look-sky.js --t 0,1,2,3,4,5,6,7 --w 480 --h 480 --cols 4 --out out/look/sky
import { createContext } from '../src/film.js';
const canvas = document.querySelector('canvas');
window.__ready = createContext(canvas).then((ctx) => {
  const { camera, look } = ctx;
  const update = (t) => {
    const a = Math.PI + (t * Math.PI) / 4;
    camera.position.set(0, 30, 0); camera.fov = 62; camera.near = 0.4; camera.far = 4000; camera.updateProjectionMatrix();
    camera.lookAt(Math.cos(a) * 100, 30 + 100 * Math.tan(0.24), -Math.sin(a) * 100); camera.updateMatrixWorld(true);
    look.update(0, camera);
  };
  window.__film = { ...ctx, resize: (w, h) => { ctx.renderer.setSize(w, h, false); camera.aspect = w / h; }, renderTime: (t, q) => look.renderFrame({ scene: ctx.scene, camera, t: 0, update: () => update(t), ...q }) };
  return true;
});
