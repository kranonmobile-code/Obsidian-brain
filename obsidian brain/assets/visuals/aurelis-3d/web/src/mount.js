/**
 * Instappunt van de 3D-bundel (één esbuild-module, geen chunks). De
 * boot-module (veyr-aurelis-3d-boot.js) laadt dit wanneer de sectie in de
 * buurt van het beeld komt (v10: altijd, zodra WebGL2 er is).
 */
import { AurelisScene, COLOURWAYS, QUALITY } from './scene.js';

export { COLOURWAYS, QUALITY };

export async function mount(canvas, cfg) {
  const scene = new AurelisScene(canvas, cfg);
  try {
    await scene.init();
  } catch (err) {
    // (v10) half opgebouwd: de context meteen vrijgeven, de boot probeert opnieuw
    try {
      scene.disposed = true;
      if (scene.renderer) { scene.renderer.setAnimationLoop(null); scene.renderer.dispose(); scene.renderer.forceContextLoss(); }
    } catch { /* al weg */ }
    throw err;
  }
  return scene;
}
