# ENTER: build contract

30 s vertical film (1080x1920, 30 fps), written entirely in code with three.js 0.188. No AI video, no downloaded models.

**Story.** A giant black panther walks through a golden-hour city. Every tower he touches sinks like a key: *thock*. Scarlet butterflies burst out of the windows and write a letter in the sky: V, E, Y, R. The last tower carries an emblem; his tail lands on it: ENTER. A megaswarm erupts, the camera is blown back, and the city turns out to be a keyboard on a desk. The swarm completes `veyrjewelry.com`; the panther jumps back into the graffiti on the monitor. Read `src/timeline.js` for the exact beats and `src/config.js` for scale and places.

**Look.** Cinematic low poly: visible facets, confident silhouettes, few but strong details. Contre-jour gold, thick haze, deep blacks, scarlet as the only accent. Majestic with a dry sense of humour. Not cute, not toy-like, not a tech demo. One focal point per shot. Reference drawing for the animal: `assets/graffiti-veyr-jewelry.jpg` (black panther, cream line work).

## Rules for everybody

- **Pure function of t.** No `Math.random`, no `Date`, no state carried from the previous frame. Frames are rendered out of order. Use `rng`, `noise1`, `track`, `spline` from `src/util.js`.
- 1 unit = 1.9 mm. Y up. North (-Z) = the monitor. The sun is low in the west-north-west (`SUN_DIR`).
- `cityness(t)` 1 = skyscrapers, 0 = keycaps. Changes during the pull-back (21.7 to 22.9 s) under heavy motion blur. City-only detail (antennas, cars, lamps) shrinks away with it.
- Materials come from `ctx.look.mat({...})` unless you write your own shader. Own shaders output **linear HDR** colour, write depth, include no fog and no tone mapping: haze and grading happen in the look.
- Software renderer (4 CPU cores, no GPU). Merge or instance everything. No transmission, no per-frame geometry rebuilds of big meshes.
- Only edit files you own. Do not commit. Do not use MCP tools or the web, nothing that asks for permission. Do not install packages.
- Always look at your own renders with the Read tool and iterate until they are good. Numbers do not prove that it looks right.
- Test with your own output folder: `node tools/still.mjs --t 0.5,2.6 --w 360 --h 640 --out out/<you>`; `--range a,b,step` for sequences, `--eval "film.parts.swarm.group.visible=false"` to change state, `--entry tests/<you>.js` for your own test page (see `tests/turntable.js`).

## Owners and APIs

Every factory is called as `createX(ctx)` with `ctx = { THREE, renderer, scene, camera, look, assets }` and returns `{ group, ... }`. `film.update(t)` calls, in this order: camera, `city.update(t, camera)`, `desk.update(t, camera)`, `panther.setPose(poseAt(t), t)`, `swarm.update(t, camera, parts)`, `look.update(t, camera)`.

| Owner | Files | Returns |
|---|---|---|
| panther | `src/panther/*` | `group`, `setPose(pose, t)`, `anchors` |
| city | `src/world/city.js`, `src/world/hard.js` | `group`, `update(t, camera)` |
| swarm | `src/swarm/*` | `group`, `update(t, camera, parts)` |
| look | `src/look/*`, `tools/render.mjs` | see below |
| director (lead) | everything else | |

### look
`shared` (uniforms), `mat(opts)`, `setup(scene)`, `update(t, camera)`, `resize(w, h)`, `renderFrame({ scene, camera, t, update, sub, shutter, ... })`. The look owns sky, sun, shadows, haze, the reflective water/desk surface and post.

### panther pose
All fields optional except `pos`. Lengths in units, angles in radians.
```
pos [x,y,z]   body centre between shoulders and hips, at spine height (standing: y = 26)
scale         size of the whole animal, default 1 (S1 uses 1.7); pos, paws, lookAt, tail.target, floor stay in world units
yaw           0 = facing +X (east), PI/2 = north (-Z), PI = west
pitch (+ chest up), roll, floor (default sole height for paws without target)
hipDrop, chestDrop, hipSway   units; lower rear / lower front / rear sideways
spineBend (+ left), arch (+ hunched, - stretched)
head { yaw, pitch, roll, reach }   relative to the body; reach = neck extension in units
lookAt [x,y,z], lookW 0..1         aims the face at a world point
jaw 0..1, eyes 0..1 (0 = closed), cross 0..1 (cross-eyed at the nose), ears -1 (flat back) .. 1 (forward)
gazeW 0..1    the eyes follow lookAt further than the head (default = lookW); dilate 0..1 big pupils, slit 0..1 narrow pupils
whisk -1 (flat along the cheeks) .. 1 (fanned forward), twitch   whiskers
paws { FL, FR, HL, HR: [x,y,z] }   world position of the sole; missing = under the joint on `floor`
pawPitch { FL, ... }               toes down (-) / up (+)
tail { yaw, pitch, curl, wave, phase, target [x,y,z], w }   w blends the tip to the world target
collar bool   ring visible;  visible bool
flat 0..1, flatZ   squashes the whole animal onto the plane z = flatZ (jump into the wall)
```
`anchors`: world-space `THREE.Vector3`s refreshed by `setPose`: nose, head, collar, pawFL, pawFR, pawHL, pawHR, tailTip.

Proportions, standing: spine y = 26, shoulder joints 15 ahead of `pos`, hip joints 15 behind, legs reach the ground, head centre about 28 ahead and 7 up when neutral, head about 11 long, tail about 40 long, neck thickness 9.2 where the collar sits (the collar is a real finger ring: inner radius 4.7, outer 5.7, band 3.4 wide, plain, no engraving).

## Budgets per rendered pass at 720x1280 (software renderer)

panther 14k triangles; city 220k; butterflies: under 9k instances in S1 to S7, 120k in S8; whole pass under about 1 s.
