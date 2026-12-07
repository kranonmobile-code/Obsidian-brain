"""Close-up van de sluiting in Cycles: binnenkant (zoals Serhats foto 4) en buitenkant."""
import bpy, sys, os, math, importlib.util
from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index('--') + 1:]
SCRIPTMAP, UIT = a[0], a[1]
spec = importlib.util.spec_from_file_location('build', os.path.join(SCRIPTMAP, 'veyr_aurelis_build.py'))
build = importlib.util.module_from_spec(spec); spec.loader.exec_module(build)
p = build.params(a)
steen, zetting, sluiting, beugel = build.bouw_alles(p)
N = 43
R, frames, klem = build.ring_frames(N, p.pitch, p.lc)
root = bpy.data.objects.new('ring', None); bpy.context.scene.collection.objects.link(root)
for k, M in enumerate(frames):
    if k > 5 and k < N - 6:
        continue
    for bron in (steen, zetting):
        o = bpy.data.objects.new(f'{bron.name}.{k:03d}', bron.data)
        bpy.context.scene.collection.objects.link(o); o.matrix_world = M
for bron in (sluiting, beugel):
    bron.matrix_world = klem
for bron in (steen, zetting):
    bron.hide_render = True
metal = bpy.data.materials['VEYR_Metal']
b = build.principled(metal)
build.zet_input(b, ['Base Color'], (0.92, 0.92, 0.93, 1)); build.zet_input(b, ['Roughness'], 0.05)
sc = bpy.context.scene
w = bpy.data.worlds.new('w'); sc.world = w
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = (0.20, 0.18, 0.18, 1)  # als de productfoto's; bg.inputs['Strength'].default_value = 1.0
def box(naam, pos, size, e):
    ld = bpy.data.lights.new(naam, 'AREA'); ld.shape = 'RECTANGLE'; ld.size, ld.size_y = size; ld.energy = e
    lo = bpy.data.objects.new(naam, ld); sc.collection.objects.link(lo); lo.location = pos
    lo.rotation_euler = (Vector(klem.translation) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
c = Vector(klem.translation)
box('key', c + Vector((-0.05, 0.03, 0.06)), (0.05, 0.05), 2.5)
box('fill', c + Vector((0.06, -0.01, 0.04)), (0.015, 0.08), 1.2)
box('top', c + Vector((0, 0.0, 0.10)), (0.06, 0.06), 1.5)
box('floor', c + Vector((0, -0.05, -0.04)), (0.12, 0.12), 0.8)
cd = bpy.data.cameras.new('c'); cd.lens = 100; cd.clip_start = 0.001
cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True
pref = bpy.context.preferences.addons['cycles'].preferences
pref.compute_device_type = 'CUDA'; pref.get_devices()
for dv in pref.devices: dv.use = dv.type == 'CUDA'
sc.cycles.device = 'GPU'
sc.render.resolution_x, sc.render.resolution_y = 1000, 640
sc.view_settings.view_transform = 'Khronos PBR Neutral'
# klemframe: X koorde, Y bandbreedte (= ring-as), Z naar buiten. Binnenkant = -Z.
X = Vector(klem.col[0][:3]); Y = Vector(klem.col[1][:3]); Z = Vector(klem.col[2][:3])
for naam, richting in (('binnen', -Z * 0.85 + Y * 0.55), ('buiten', Z * 0.85 + Y * 0.55), ('zij', Y * 1.0 + Z * 0.15)):
    cam.location = c + richting.normalized() * 0.05
    cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(UIT, f'sluiting-{naam}.png')
    bpy.ops.render.render(write_still=True)
