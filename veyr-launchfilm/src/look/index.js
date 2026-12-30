// The look: sky, sun, haze, wet streets, and an accumulation renderer. One frame = `sub` complete renders at
// slightly different moments, pixel offsets, sun positions and noise seeds, averaged in linear HDR, then graded.
import * as THREE from 'three';
import { FPS, FRAMES, PAL, SUN_DIR, DESK_Y, KEY_BY_ID } from '../config.js';
import { cityness, roomness, shotAt, emblemHeat, keyState, pageDark, EV } from '../timeline.js';
import { clamp, lerp, ss } from '../util.js';
import { LIGHT } from './palette.js';
import { lk, setAmbient } from './chunks.js';
import { fsq } from './fsq.js';
import { createSky } from './sky.js';
import { createSun } from './sun.js';
import { createWater, createMirror } from './water.js';
import { createHaze } from './haze.js';
import { createPost } from './post.js';
import { setShocks, shockUniforms } from './glsl.js';
import { gradeAt } from './grade.js';
import { autoSub } from './auto.js';

const frac = (x) => x - Math.floor(x);
// low discrepancy points (R2), and a tent filter for the pixel offsets
const r2 = (k, d) => frac(0.5 + (k + 1) * (d ? 0.5698402909980532 : 0.7548776662466927));
const tent = (u) => (u < 0.5 ? Math.sqrt(2 * u) - 1 : 1 - Math.sqrt(2 - 2 * u));

export function createLook({ renderer, scene: mainScene }) {
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const gl = renderer.getContext(), float = !!renderer.extensions.get('EXT_color_buffer_float') && !!renderer.extensions.get('EXT_float_blend') && !!renderer.extensions.get('OES_texture_float_linear');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), software = /swiftshader|llvmpipe|lavapipe|software/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');

  const settings = { haze: 1, reflections: true, bloom: 1, grain: 1, clay: false, ao: 1, msaa: software ? 0 : 4 };
  const shared = { uTime: { value: 0 }, uSunDir: { value: SUN_DIR.clone() }, uSunColor: { value: new THREE.Color(PAL.sun) } };

  const sky = createSky(renderer), mirror = createMirror(), post = createPost(renderer);
  // uniforms that several passes read; the objects are shared by reference
  const U = {
    uSunDir: { value: SUN_DIR.clone() }, uHz: { value: new THREE.Vector4() }, uHzB: { value: new THREE.Vector4() },
    uHW: { value: LIGHT.hazeW }, uHS: { value: LIGHT.hazeS }, uHE: { value: LIGHT.hazeE }, uHG: { value: LIGHT.glow }, uShW: { value: LIGHT.shadeW }, uShE: { value: LIGHT.shadeE },
    tShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowB: { value: 0.0008 }, uGobo: { value: 0 }, uRoom: { value: 0 },
    tSky: { value: sky.texture }, uCam: { value: new THREE.Vector3() }, uPrj: { value: new THREE.Vector4() }, uNF: { value: new THREE.Vector2(1, 1000) }, uRot: { value: new THREE.Matrix3() },
    ...shockUniforms(),
  };
  const water = createWater(U), haze = createHaze(U);
  let sun;

  // ---------------------------------------------------------------- targets
  const rt = (o) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
  const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const depth = () => { const d = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; return d; };
  const main = rt({ ...near, depthTexture: depth() }), refl = rt({ minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, depthTexture: depth() });
  const hz = rt({ ...near, depthBuffer: false }), hz2 = rt({ ...near, depthBuffer: false }), low = rt({ ...near, depthBuffer: false });
  const accum = rt({ type: float ? THREE.FloatType : THREE.HalfFloatType, depthBuffer: false });
  const size = (r, w, h) => { if (r.width !== w || r.height !== h) r.setSize(w, h); };

  // ---------------------------------------------------------------- scene state for time t
  function update(t) {
    const g = gradeAt(t), c = g.city, room = g.room;
    shared.uTime.value = t;
    setShocks(U, t);
    const page = 1 - pageDark(t); // the monitor is the big lamp above the desk
    setAmbient(sky.sh.city, sky.sh.room, ss(0, 1, room), lerp(1, 1.15 + 0.4 * page, room));
    lk[0] = SUN_DIR.x; lk[1] = SUN_DIR.y; lk[2] = SUN_DIR.z; lk[3] = settings.clay ? 1 : 0;
    const rim = lerp(4.2, 1.6, room); lk[4] = LIGHT.sun.x * rim; lk[5] = LIGHT.sun.y * rim; lk[6] = LIGHT.sun.z * rim;
    lk.set([0.80 * c, 79, 29, 17], 8);
    lk[12] = 1; lk[14 * 4] = room;
    if (c > 0.9) { const e = KEY_BY_ID.ENTER, q = ss(15.9, 16.0, t) * ss(0.9, 1, c) * emblemHeat(t) ** 1.6 * 9; lk.set([e.x, keyState('ENTER', t).roof + 1.5, e.z, 60, q, q * 0.2, q * 0.1, 0], 60); }
    else { // on the desk the same lamp is the page: bright when it is on, red from the emblem when it is dark
      const on = ss(0.9, 0.35, c), w = 3.4 * page * on, r = 2.6 * (1 - page) * on * ss(EV.emblemForm[0], EV.emblemForm[1], t) * (1 - 0.75 * ss(EV.emblemHold, EV.urlFill[1], t));
      lk.set([0, 80, -48, 130 ** 2, w + r, w * 0.90 + r * 0.05, w * 0.74 + r * 0.05, 0], 60);
    }
    mainScene.environment = room < 0.5 ? sky.env.city : sky.env.room;
    // haze: thick and low in the city, almost clear in the room
    const k = settings.haze * g.haze;
    U.uHz.value.set(lerp(0.0150, 0.00055, ss(0, 0.8, 1 - c)) * k, 1 / lerp(34, 260, 1 - c), lerp(150, 200, 1 - c), lerp(560, 1100, 1 - c));
    U.uHzB.value.set(lerp(0.66, 0.42, room), 1, 0.0016 * room * k, 900);
    U.uGobo.value = room; U.uRoom.value = room;
    haze.own.uMarch.value = lerp(330, 900, 1 - c);
    haze.own.uAO.value.set(lerp(3.2, 9, 1 - c), settings.ao, 0, 0);
    water.uniforms.uT.value = t; water.uniforms.uCity.value = c; water.uniforms.uClay.value = settings.clay ? 1 : 0;
    const am = water.uniforms.uAmbW.value; am.set(lk[16] + lk[20] + 0.35 * lk[64] * (1 - c), lk[17] + lk[21] + 0.35 * lk[65] * (1 - c), lk[18] + lk[22] + 0.35 * lk[66] * (1 - c)).multiplyScalar(0.3183);
    haze.comp.uClay.value = settings.clay ? 1 : 0;
    const p = post.uniforms;
    p.uExposure.value = g.exposure; p.uVig.value = g.vignette; p.uBloom.value = settings.bloom * lerp(0.075, 0.05, room);
    p.uGrain.value = 0.030 * settings.grain; p.uClay.value = settings.clay ? 1 : 0;
  }

  const _size = new THREE.Vector2(), clearC = new THREE.Color(), m3 = new THREE.Matrix3();
  const api = {
    shared, settings, sky, water, software,
    get sun() { return sun; },
    mat({ color = '#888', emissive = '#000', emissiveIntensity = 1, metalness = 0, roughness = 0.85, flat = true, ...rest } = {}) {
      return new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity, metalness, roughness, flatShading: flat, ...rest });
    },
    setup(scene) {
      scene.background = null; scene.fog = null;
      sun = createSun(scene);
      scene.add(sky.dome, water.group);
      scene.environment = sky.env.city;
    },
    update,
    resize() {},
    autoSub: (t, h = 1920, o) => autoSub(t, h, o),

    renderFrame({ scene, camera, t, update: advance, sub = 1, shutter = 0.5, scale = 1 }) {
      renderer.getDrawingBufferSize(_size);
      const W = _size.x, H = _size.y, w = Math.max(2, Math.round(W * scale)), h = Math.max(2, Math.round(H * scale));
      const n = Math.max(1, Math.round(sub === 'auto' ? autoSub(t, H, { shutter }) : sub)), frame = Math.round(t * FPS * 16);
      if (main.samples !== (n < 4 ? settings.msaa : 0)) { main.samples = n < 4 ? settings.msaa : 0; main.dispose(); }
      size(main, w, h); size(hz, Math.ceil(w / 2), Math.ceil(h / 2)); size(hz2, hz.width, hz.height); size(refl, Math.ceil(w / 2), Math.ceil(h / 2)); size(accum, W, H);
      if (accum.width !== post.w || accum.height !== post.h) { post.resize(W, H); post.w = W; post.h = H; }
      const keepA = renderer.getClearAlpha(); renderer.getClearColor(clearC);
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(accum); renderer.clear(true, false, false);

      advance?.(t);
      sun.fitTo(camera, 1 - cityness(t));
      const hidden = [], lowDetail = [];
      scene.traverse((o) => { if (o.userData.noReflect) hidden.push(o); if (typeof o.userData.lowDetail === 'function') lowDetail.push(o.userData.lowDetail); });
      const span = shutter / FPS;

      for (let k = 0; k < n; k++) {
        const tk = n > 1 ? t + (span * (k + 0.5)) / n : t;
        if (n > 1) advance?.(tk);
        const jx = n > 1 ? tent(r2(k, 0)) * 0.75 : 0, jy = n > 1 ? tent(r2(k, 1)) * 0.75 : 0;
        // position on the sun disc
        const a = k * 2.399963 + 0.7, r = n > 1 ? Math.sqrt((k + 0.5) / n) : 0;
        sun.place(Math.cos(a) * r, Math.sin(a) * r, n > 1 ? r2(k + 3, 0) : 0.5, n > 1 ? r2(k + 3, 1) : 0.5);
        lk[14] = n < 5 ? 1 : 0; lk[15] = k * 1.7;

        // own near plane (depth precision in the wide shots) and the pixel offset
        const near0 = camera.near, P = camera.projectionMatrix;
        camera.near = clamp((camera.position.y - 60) * 0.05, near0, 7); camera.updateProjectionMatrix();
        P.elements[8] += (2 * jx) / w; P.elements[9] += (2 * jy) / h;
        camera.projectionMatrixInverse.copy(P).invert(); camera.updateMatrixWorld(true);
        U.uCam.value.setFromMatrixPosition(camera.matrixWorld);
        U.uPrj.value.set(P.elements[0], P.elements[5], P.elements[8], P.elements[9]);
        U.uNF.value.set(camera.near, camera.far); U.uRot.value.setFromMatrix4(camera.matrixWorld);

        renderer.shadowMap.needsUpdate = true;
        const shadow = sun.light.shadow, um = shadow.updateMatrices;
        const show = (v) => { for (const o of hidden) o.visible = v.get(o); }, was = new Map(hidden.map((o) => [o, o.visible]));
        water.uniforms.uReflOn.value = settings.reflections ? 1 : 0;
        if (settings.reflections) {
          mirror.set(camera, lerp(DESK_Y, 0, ss(0.3, 0.9, cityness(tk))), water.uniforms);
          // objects without a reflection still cast shadows: they come back when the shadow map is drawn
          for (const o of hidden) o.visible = false;
          shadow.updateMatrices = function (l) { show(was); return um.call(this, l); };
          for (const f of lowDetail) f(true);
          sky.uniforms.uDisc.value.set(0, 0, 0);
          renderer.setRenderTarget(refl); renderer.clear();
          renderer.render(scene, mirror.camera);
          sky.uniforms.uDisc.value.copy(LIGHT.disc);
          for (const f of lowDetail) f(false);
          shadow.updateMatrices = um; show(was);
          water.uniforms.tRefl.value = refl.texture; water.uniforms.tReflD.value = refl.depthTexture;
        }
        const linkShadow = () => { if (shadow.map) { U.tShadow.value = shadow.map.depthTexture; U.uShadowM.value.copy(shadow.matrix); } };
        linkShadow();
        water.uniforms.uSeed.value = frac((frame % 997) * 0.37 + k * 0.618); water.uniforms.uRough.value = n > 3 ? 1 : 0.35;

        renderer.setRenderTarget(main); renderer.clear();
        renderer.render(scene, camera);
        linkShadow();

        haze.own.tDepth.value = main.depthTexture; haze.own.uFull.value.set(w, h); haze.own.uFrame.value = (frame % 997) * 3 + k;
        fsq(renderer, haze.march, hz);
        haze.boxU.tHaze.value = hz.texture; fsq(renderer, haze.box, hz2);
        haze.comp.tColor.value = main.texture; haze.comp.tHaze.value = hz2.texture; haze.comp.uHazeSize.value.set(hz.width, hz.height);
        haze.comp.uWeight.value = 1 / n;
        if (w === W && h === H) fsq(renderer, haze.composite, accum);
        else {
          size(low, w, h);
          renderer.setRenderTarget(low); renderer.clear(true, false, false);
          fsq(renderer, haze.composite, low);
          haze.up.tLow.value = low.texture; haze.up.uLow.value.set(w, h); haze.up.uJit.value.set(jx, jy);
          fsq(renderer, haze.resolve, accum);
        }
        camera.near = near0; camera.updateProjectionMatrix();
      }
      if (n > 1) { /* grade uniforms belong to the frame, not to the last sub-frame */ update(t); }
      post.uniforms.uSeed.value = frac(frame * 0.6180339887) + 0.13;
      post.render(accum, null, { bloom: settings.bloom > 0, aa: n < 4 && main.samples === 0 });
      renderer.setRenderTarget(null); renderer.setClearColor(clearC, keepA);
      api.lastSub = n;
    },
  };
  return api;
}
