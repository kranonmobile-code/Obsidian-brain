/**
 * Instappunt van de 3D-bundel (één esbuild-module, geen chunks). De
 * boot-module (veyr-aurelis-3d-boot.js) laadt dit pas wanneer de sectie in de
 * buurt van het beeld komt en het toestel 3D aankan.
 */
import { AurelisScene, COLOURWAYS } from './scene.js';

export { COLOURWAYS };

export async function mount(canvas, cfg) {
  const scene = new AurelisScene(canvas, cfg);
  await scene.init();
  return scene;
}
