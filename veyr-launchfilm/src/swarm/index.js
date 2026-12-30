// The swarm: scarlet butterflies that ARE the text, and all particles.
import * as THREE from 'three';
import { cityness } from '../timeline.js';
import { createUniforms } from './glsl.js';
import { createLetters } from './letters.js';
import { createMega } from './mega.js';
import { createHero } from './hero.js';

export function createSwarm(ctx) {
  const group = new THREE.Group(); group.name = 'swarm';
  const U = createUniforms(ctx.look);
  const letters = createLetters(U);
  const mega = createMega(U, ctx);
  const hero = createHero(U);
  group.add(letters.group, mega.group, hero.group);
  const api = {
    group, U, letters, mega, hero,
    update(t, camera, parts) {
      const e = camera.matrixWorld.elements;
      U.uT.value = t;
      U.uCam.value.setFromMatrixPosition(camera.matrixWorld);
      U.uCamR.value.set(e[0], e[1], e[2]); U.uCamU.value.set(e[4], e[5], e[6]); U.uCamF.value.set(-e[8], -e[9], -e[10]);
      const th = Math.tan((camera.fov * Math.PI) / 360); U.uTan.value.set(th * camera.aspect, th);
      U.uCity.value = cityness(t);
      letters.update(t, parts);
      mega.update(t);
      hero.update(t, parts);
    },
  };
  group.userData.lowDetail = (on) => { letters.lowDetail(on); mega.lowDetail(on); };
  group.userData.count = () => letters.count() + mega.count() + hero.count();
  return api;
}
