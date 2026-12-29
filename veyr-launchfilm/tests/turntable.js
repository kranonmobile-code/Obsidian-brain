// Neutral studio for one module: 4 time steps = 4 view angles. Copy and adapt for your own tests.
// node tools/still.mjs --entry tests/turntable.js --t 0,1,2,3 --w 480 --h 480 --out out/turntable
import { createContext } from '../src/film.js';
import { createPanther } from '../src/panther/index.js';
const canvas = document.querySelector('canvas');
window.__ready = createContext(canvas).then((ctx) => {
  const p = createPanther(ctx);
  ctx.scene.add(p.group);
  const update = (t) => {
    const a = (t * Math.PI) / 4 + 0.3;
    ctx.camera.position.set(Math.cos(a) * 110, 38, Math.sin(a) * 110);
    ctx.camera.fov = 40; ctx.camera.updateProjectionMatrix(); ctx.camera.lookAt(0, 20, 0);
    p.setPose({ pos: [0, 26, 0], yaw: 0, tail: { pitch: 0.2, curl: 1.2 } }, t);
    ctx.look.update(t, ctx.camera);
  };
  window.__film = {
    ...ctx, panther: p,
    resize: (w, h) => { ctx.renderer.setSize(w, h, false); ctx.camera.aspect = w / h; ctx.look.resize?.(w, h); },
    renderTime: (t, q) => ctx.look.renderFrame({ scene: ctx.scene, camera: ctx.camera, t, update, ...q }),
  };
  return true;
});
