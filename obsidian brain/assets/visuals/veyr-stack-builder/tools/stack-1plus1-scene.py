"""Het 1+1-bord boven "Build your stack." (23-12-2026): twee enen en een plus in pave goud en zilver, met FREE in neon.

Gebruik:  blender -b --factory-startup -P stack-1plus1-scene.py -- <uit.exr> <breedte> <samples> <neon 0|1> [lettertype]

- Eigen 3D-werk, geen productfoto: het bord toont geen juweel uit de winkel.
- Draai twee keer, met neon 0 (uit) en 1 (aan); daarna stack-1plus1-tone.py. Eindversie: breedte 1200.
- Lettertype: Rockwell Extra Bold (ROCKEB.TTF) uit C:/Windows/Fonts. Gemaakt met Blender 5.2.
"""
import bpy, sys, math, random
import numpy as np
from mathutils import Vector
out, width, samples, neon = sys.argv[sys.argv.index('--') + 1:][:4]
rest = sys.argv[sys.argv.index('--') + 5:]
FONT = rest[0] if rest else 'ROCKEB.TTF'
width, samples, neon = int(width), int(samples), int(neon)
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def link(o): sc.collection.objects.link(o); return o

def mat(name, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m
gold = mat('gold', Base_Color=(1.0, 0.66, 0.24, 1), Metallic=1, Roughness=0.13)
silver = mat('silver', Base_Color=(0.86, 0.88, 0.92, 1), Metallic=1, Roughness=0.11)
enamel = mat('enamel', Base_Color=(0.20, 0.002, 0.012, 1), Metallic=0, Roughness=0.12, Coat_Weight=1.0, Coat_Roughness=0.03)
stone = mat('stone', Base_Color=(1, 1, 1, 1), Roughness=0.0, IOR=2.0, Transmission_Weight=1.0)
seat = {'gold': mat('seatg', Base_Color=(1.0, 0.60, 0.20, 1), Metallic=1, Roughness=0.25), 'silver': mat('seats', Base_Color=(0.95, 0.96, 1.0, 1), Metallic=1, Roughness=0.2)}

def brilliant():
    """round brilliant, girdle radius 1, facing +z"""
    v, f = [], []
    n = 16
    table = [v.append((0.56 * math.cos(2 * math.pi * i / 8), 0.56 * math.sin(2 * math.pi * i / 8), 0.36)) or len(v) - 1 for i in range(8)]
    mid = [v.append((0.80 * math.cos(2 * math.pi * (i + .5) / 8), 0.80 * math.sin(2 * math.pi * (i + .5) / 8), 0.20)) or len(v) - 1 for i in range(8)]
    gird = [v.append((math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n), 0.0)) or len(v) - 1 for i in range(n)]
    v.append((0, 0, -0.75)); cul = len(v) - 1
    f.append(table)
    for i in range(8):
        j = (i + 1) % 8
        f.append([table[i], mid[i], table[j]])
        g = 2 * i + 1
        f.append([mid[i], gird[g - 1], gird[g]]); f.append([mid[i], gird[g], gird[(g + 1) % n]])
        f.append([table[j], mid[i], gird[(g + 1) % n]]); f.append([table[j], gird[(g + 1) % n], mid[j]])
    for i in range(n): f.append([gird[(i + 1) % n], gird[i], cul])
    me = bpy.data.meshes.new('brilliant'); me.from_pydata(v, [], f); me.validate(); me.materials.append(stone); return me
GEM = brilliant()
cup = bpy.data.meshes.new('cup'); cup.from_pydata([(math.cos(i * math.pi / 12), math.sin(i * math.pi / 12), 0) for i in range(24)], [], [list(range(24))]); cup.materials.append(mat('cup', Base_Color=(.97, .98, 1, 1), Metallic=1, Roughness=.18))

font = bpy.data.fonts.load('C:/Windows/Fonts/' + FONT)
def text(ch, x, y, size, **kw):
    c = bpy.data.curves.new('t', 'FONT'); c.body = ch; c.font = font; c.size = size
    c.align_x = 'CENTER'
    for k, v in kw.items(): setattr(c, k, v)
    o = link(bpy.data.objects.new('t', c)); o.location = (x, y, 0); return o

def outline(o):
    """segments of the flat glyph in world xy"""
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    use = {}
    for p in me.polygons:
        for e in p.edge_keys: use[e] = use.get(e, 0) + 1
    mw = o.matrix_world
    seg = [[(mw @ me.vertices[a].co)[:2], (mw @ me.vertices[b].co)[:2]] for (a, b), n in use.items() if n == 1]
    return np.array(seg)

def inside_and_dist(P, S):
    a, b = S[:, 0], S[:, 1]; d = b - a
    t = np.clip(((P[:, None] - a) * d).sum(-1) / np.maximum((d * d).sum(-1), 1e-12), 0, 1)
    dist = np.sqrt(((P[:, None] - (a + t[..., None] * d)) ** 2).sum(-1)).min(1)
    y0, y1 = a[:, 1], b[:, 1]; py = P[:, 1:2]
    cross = ((y0 > py) != (y1 > py))
    xi = a[:, 0] + (py - y0) / np.where(y1 == y0, 1, y1 - y0) * (b[:, 0] - a[:, 0])
    ins = ((P[:, 0:1] < xi) & cross).sum(1) % 2 == 1
    return ins, dist

def iced(ch, x, y, size, metal, kind, r=0.0285, rim=0.021, depth=0.11, make=None, yaw=0):
    before = set(sc.collection.objects)
    text = make or globals()['text']
    flat = text(ch, x, y, size); bpy.context.view_layer.update()
    S = outline(flat); bpy.data.objects.remove(flat)
    body = text(ch, x, y, size, extrude=depth, bevel_depth=0.016, bevel_resolution=4, resolution_u=24); body.data.materials.append(metal); body.location.z = -depth - 0.016
    ring = text(ch, x, y, size, fill_mode='NONE' if False else 'BOTH', resolution_u=24)
    bpy.data.objects.remove(ring)
    edge = text(ch, x, y, size, resolution_u=24, offset=0.004, bevel_depth=rim * 0.72, bevel_resolution=6); edge.data.fill_mode = 'NONE'
    edge.data.materials.append(metal); edge.location.z = 0.012
    plate = text(ch, x, y, size, resolution_u=24, offset=-0.004); plate.data.materials.append(seat[kind]); plate.location.z = 0.006
    # rows of stones, spread evenly between the rims, every other row half a step on
    lo, hi = S.reshape(-1, 2).min(0), S.reshape(-1, 2).max(0); p = r * 2.05; m = r * 0.90; best = []
    rows = int((hi[1] - lo[1] - 2 * m) / (p * .87)); step = (hi[1] - lo[1] - 2 * m) / rows; xs = np.linspace(lo[0], hi[0], 700)
    for k in range(rows + 1):
        yy = lo[1] + m + k * step; ins, dist = inside_and_dist(np.column_stack([xs, np.full_like(xs, yy)]), S); ok = ins & (dist >= m * .985)
        run = np.flatnonzero(np.diff(np.concatenate([[0], ok.astype(int), [0]]))).reshape(-1, 2)
        for i0, i1 in run:
            x0, x1 = xs[i0], xs[i1 - 1]; n = int((x1 - x0) / p + .12) + 1
            if n == 1: best.append(((x0 + x1) / 2, yy)); continue
            st = (x1 - x0) / (n - 1)
            best += [(x0 + st * (j + (.5 if k % 2 else 0)), yy) for j in range(n - (k % 2))]
    for (px, py) in best:
        g = link(bpy.data.objects.new('g', GEM)); g.location = (px, py, 0.0305); g.scale = (r, r, r)
        u = link(bpy.data.objects.new('u', cup)); u.location = (px, py, 0.0078); u.scale = (r * .97, r * .97, 1)
        g.rotation_euler = (random.uniform(-.13, .13), random.uniform(-.13, .13), random.uniform(0, 6.3))
    bead = bpy.data.meshes.get('bead' + kind)
    if not bead:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1); s = bpy.context.object; bead = s.data; bead.name = 'bead' + kind; bead.materials.append(metal)
        for q in bead.polygons: q.use_smooth = True
        bpy.data.objects.remove(s)
    Q = np.array(best); seen = []
    for i in range(len(Q)):
        near = [j for j in range(len(Q)) if j > i and np.hypot(*(Q[j] - Q[i])) < p * 1.35]
        for j in near:
            for k in near:
                if k > j and np.hypot(*(Q[k] - Q[j])) < p * 1.35:
                    c = (Q[i] + Q[j] + Q[k]) / 3
                    if all(np.hypot(*(c - q)) > r * .5 for q in seen): seen.append(c)
    for bx, by in seen:
        b = link(bpy.data.objects.new('b', bead)); b.location = (bx, by, 0.036); b.scale = (r * .2,) * 3
    axis = link(bpy.data.objects.new('axis', None)); axis.location = (x, y + .5, 0); bpy.context.view_layer.update()
    for o in set(sc.collection.objects) - before - {axis}: o.parent = axis; o.matrix_parent_inverse = axis.matrix_world.inverted()
    axis.rotation_euler = (math.radians(-3), math.radians(yaw), 0)
    print(ch, 'stones', len(best))

def cross(ch, x, y, size, **kw):
    a = size / 2; t = size * .155
    pts = [(-t, -a), (t, -a), (t, -t), (a, -t), (a, t), (t, t), (t, a), (-t, a), (-t, t), (-a, t), (-a, -t), (-t, -t)]
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; sp = c.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, (u, v) in enumerate(pts): sp.points[i].co = (u, v, 0, 1)
    sp.use_cyclic_u = True
    for k, v in kw.items(): setattr(c, k, v)
    o = link(bpy.data.objects.new('p', c)); o.location = (x, y, 0); return o
iced('+', 0, 0.665, 0.40, gold, 'gold', r=0.0285, rim=0.019, depth=0.06, make=cross)
iced('1', -0.60, 0, 1.42, gold, 'gold', yaw=11)
iced('1', 0.60, 0, 1.42, silver, 'silver', yaw=-11)
# the plus: burgundy enamel in a gold rim
def bar(w, h, d, z, m, bev):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.0, 0.60, z)); o = bpy.context.object; o.scale = (w, h, d); bpy.ops.object.transform_apply(scale=True, location=False)
    return o
def plus(L, T, d, z, m, bev):
    a = L / 2; t = T / 2
    pts = [(-t, -a), (t, -a), (t, -t), (a, -t), (a, t), (t, t), (t, a), (-t, a), (-t, t), (-a, t), (-a, -t), (-t, -t)]
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts): s.points[i].co = (x, y, 0, 1)
    s.use_cyclic_u = True; c.extrude = d; c.bevel_depth = bev; c.bevel_resolution = 5; o = link(bpy.data.objects.new('p', c)); o.location = (0, 0.66, z); c.materials.append(m); return o

# neon: single strokes, rounded, as a real bent tube
def tube(name, strokes, r, m, z):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True
    for st in strokes:
        s = c.splines.new('POLY'); s.points.add(len(st) - 1)
        for i, (x, y) in enumerate(st): s.points[i].co = (x, y, 0, 1)
    o = link(bpy.data.objects.new(name, c)); o.location.z = z; c.materials.append(m); return o
def arc(cx, cy, r, a0, a1, n=14): return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
H, W, q = 0.34, 0.215, 0.05
def F(): return [[(W, H)] + arc(q, H - q, q, 90, 180) + [(0, 0)], [(0.0, H * .50), (W * .82, H * .50)]]
def Ee(): return [[(W, H)] + arc(q, H - q, q, 90, 180) + arc(q, q, q, 180, 270) + [(W, 0)], [(0.0, H * .50), (W * .82, H * .50)]]
def R():
    k = H * .26
    return [[(0, 0)] + arc(q, H - q, q, 180, 90) + arc(W - k + .012, H - k, k, 90, -90) + [(0, H - 2 * k)], [(W * .52, H - 2 * k), (W + .008, 0)]]
gap, slant = 0.115, 0.10; strokes = []; x0 = -(4 * W + 3 * gap) / 2
for i, L in enumerate((F(), R(), Ee(), Ee())):
    for st in L: strokes.append([(x0 + i * (W + gap) + x + slant * (y - H / 2), y - 0.125) for x, y in st])
g = bpy.data.materials.new('neon'); g.use_nodes = True; nt = g.node_tree; nt.nodes.clear()
outn = nt.nodes.new('ShaderNodeOutputMaterial')
if neon:
    em = nt.nodes.new('ShaderNodeEmission'); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = 0.5
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (0.60, 1.0, 0.70, 1); ramp.color_ramp.elements[1].color = (0.0, 0.80, 0.13, 1); ramp.color_ramp.elements[0].position = .12; ramp.color_ramp.elements[1].position = .50
    nt.links.new(lw.outputs['Facing'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], em.inputs[0]); lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'FLOAT'; mx.inputs[2].default_value = 7.5; mx.inputs[3].default_value = 3.6; nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); nt.links.new(mx.outputs[0], em.inputs[1]); nt.links.new(em.outputs[0], outn.inputs[0])
else:
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (0.16, 0.24, 0.19, 1); b.inputs['Roughness'].default_value = .12; b.inputs['Coat Weight'].default_value = 1; nt.links.new(b.outputs[0], outn.inputs[0])
tube('neon', strokes, 0.0205, g, 0.20)
clip = mat('clip', Base_Color=(0.03, 0.03, 0.035, 1), Metallic=1, Roughness=.35)

# softboxes: seen in the metal, not by the camera
def soft(loc, look, sx, sy, power, col):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = power; l.color = col
    o = link(bpy.data.objects.new('l', l)); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
C = (0, .5, 0)
soft((-.9, 1.7, 6.0), C, 2.4, 1.2, 60, (1, .96, .92))
soft((-2.4, 2.6, 2.6), C, 1.5, 1.5, 62, (1, .95, .88)); soft((2.6, 1.9, 2.2), C, .5, 2.2, 42, (.93, .97, 1))
soft((0, 3.4, .8), C, 3.2, .35, 40, (1, 1, 1)); soft((-2.8, -.6, 1.4), C, .35, 1.8, 16, (1, .25, .3)); soft((2.6, -1.0, 1.6), C, .3, 1.5, 12, (1, .3, .35))
for i in range(9): soft((random.uniform(-2.2, 2.2), random.uniform(.2, 3), random.uniform(2.6, 3.8)), C, .12, .12, 5, (1, 1, 1))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .035, .04, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5

cam = bpy.data.cameras.new('c'); cam.lens = 85; co = link(bpy.data.objects.new('c', cam)); co.location = (0, 0.06, 5.0); sc.camera = co
co.rotation_euler = (Vector((0, .40, 0)) - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_width = 36; cam.lens = 36 * 5.0 / 1.98
r = sc.render; r.engine = 'CYCLES'; r.resolution_x = width; r.resolution_y = int(width * .62); r.film_transparent = True; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGBA'; r.filepath = out
p = bpy.context.preferences.addons['cycles'].preferences
try:
    p.compute_device_type = 'CUDA'; p.get_devices()
    for d in p.devices: d.use = d.type == 'CUDA'
    sc.cycles.device = 'GPU'
except Exception as e: print('CPU', e)
sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 8; sc.cycles.glossy_bounces = 6; sc.cycles.sample_clamp_indirect = 6
sc.cycles.denoiser = 'OPENIMAGEDENOISE'
bpy.ops.render.render(write_still=True)
im = bpy.data.images.load(out); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); np.save(out.replace('.exr', '.npy'), a.reshape(im.size[1], im.size[0], 4)[::-1]); print('klaar')
