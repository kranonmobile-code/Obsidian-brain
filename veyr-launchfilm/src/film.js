// Puts the modules together. update(t) sets the whole world to time t.
import * as THREE from 'three';
import { FPS, FRAMES } from './config.js';
import { loadAssets } from './assets.js';
import { createLook } from './look/index.js';
import { createCity } from './world/city.js';
import { createDesk } from './world/desk.js';
import { createPanther } from './panther/index.js';
import { createSwarm } from './swarm/index.js';
import { applyCamera } from './director.js';
import { poseAt } from './acting.js';

// Shared context: every module gets this and nothing else
export async function createContext(canvas, { width = 540, height = 960 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  const assets = await loadAssets();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.4, 4000);
  const look = createLook({ renderer, scene, assets });
  look.setup(scene);
  return { THREE, renderer, scene, camera, look, assets };
}

export async function createFilm(canvas, opts) {
  const ctx = await createContext(canvas, opts);
  const { scene, camera, look, renderer } = ctx;
  const parts = { city: createCity(ctx), desk: createDesk(ctx), panther: createPanther(ctx), swarm: createSwarm(ctx) };
  for (const p of Object.values(parts)) scene.add(p.group);
  let freeCamera = false;
  const update = (t) => {
    if (!freeCamera) applyCamera(camera, t);
    parts.city.update(t, camera);
    parts.desk.update(t, camera);
    parts.panther.setPose(poseAt(t), t);
    parts.swarm.update(t, camera, parts);
    look.update(t, camera);
  };
  const resize = (w, h) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    look.resize?.(w, h);
  };
  return {
    ...ctx, parts, update, resize,
    setFreeCamera: (v) => (freeCamera = v),
    // q = { sub, shutter, ... } passed through to the look
    renderTime(t, q = {}) { look.renderFrame({ scene, camera, t, update, ...q }); },
    renderIndex(f, q) { this.renderTime(Math.min(f, FRAMES - 1) / FPS, q); },
  };
}
