// Desk world alone in the placeholder light, wide camera. t = film time.
import { createContext } from '../src/film.js';
import { createDesk } from '../src/world/desk.js';
import { applyCamera } from '../src/director.js';
const canvas = document.querySelector('canvas');
window.__ready = createContext(canvas).then((ctx) => {
  const d = createDesk(ctx); ctx.scene.add(d.group);
  const film = {
    ...ctx, desk: d, view: null,
    resize: (w, h) => { ctx.renderer.setSize(w, h, false); ctx.camera.aspect = w / h; ctx.look.resize?.(w, h); },
    renderTime: (t, q) => ctx.look.renderFrame({ scene: ctx.scene, camera: ctx.camera, t, update, ...q }),
  };
  const update = (t) => {
    d.update(t, ctx.camera); ctx.look.update(t, ctx.camera);
    if (!film.view) return applyCamera(ctx.camera, t);
    ctx.camera.position.set(...film.view.p); ctx.camera.fov = film.view.fov || 40; ctx.camera.updateProjectionMatrix(); ctx.camera.lookAt(...film.view.l); ctx.camera.updateMatrixWorld(true);
  };
  window.__film = film;
  return true;
});
