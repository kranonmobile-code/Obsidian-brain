"""veyr_aurelis_ref.py - Cycles-ijkrender in de fotopose van de productreferenties.

Dit is poort G1 (productlock): het model moet naast ref-02 t/m ref-08 herkenbaar
hetzelfde product zijn - telling, pootjes, lichtgaten, sluiting, ellips.

  blender -b --factory-startup --python veyr_aurelis_ref.py -- <scriptmap> <uitmap> [--n 41] [--kleuren 1,2,...] [--samples 128]

Fotopose: de lus ligt plat (ring-as = verticaal), de sluiting achteraan, de
camera vooraan op ~25 graden elevatie. Dan tonen de voorste stenen hun tafel en
tonen de achterste bakjes hun achterplaat met het ronde lichtgat - precies wat de
referenties laten zien. N = 41 omdat dat op de foto's geteld is; zo meet de
vergelijking geometrie, niet telling.
"""
import bpy, sys, os, math, importlib.util
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index('--') + 1:]
SCRIPTMAP, UITMAP = a[0], a[1]
opt = lambda n, d, t=str: t(a[a.index(n) + 1]) if n in a else d
N = opt('--n', 41, int)
KLEUREN = [int(x) for x in opt('--kleuren', '1,2,3,4,5,6,7').split(',')]
SAMPLES = opt('--samples', 128, int)
ELEV = opt('--elev', 25.0, float)
os.makedirs(UITMAP, exist_ok=True)

spec = importlib.util.spec_from_file_location('build', os.path.join(SCRIPTMAP, 'veyr_aurelis_build.py'))
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)

p = build.params(a)
steen, zetting, sluiting, beugel = build.bouw_alles(p)

# ---------------------------------------------------------------- ring
R, frames, klemframe = build.ring_frames(N, p.pitch, p.lc)
root = bpy.data.objects.new('VEYR_Bracelet', None)
bpy.context.scene.collection.objects.link(root)
for k, M in enumerate(frames):
    for bron in (steen, zetting):
        o = bpy.data.objects.new(f'{bron.name}.{k:03d}', bron.data)
        bpy.context.scene.collection.objects.link(o)
        o.parent = root
        o.matrix_world = M
for bron in (sluiting, beugel):
    bron.matrix_world = klemframe
    bron.parent = root
for bron in (steen, zetting):
    bron.hide_render = True
    bron.hide_viewport = True

# ---------------------------------------------------------------- kleuren
# Metaal lineair, steenabsorptie per mm (Beer-Lambert) - uit de ontwerpbrief §2.5
# Gekalibreerd op de mediaan van de productfoto's (kleurmeting.py, 28-09), in
# drie rondes; de derde op volle resolutie (768x1280, 128 spp). De startwaarden uit de brief waren
# te zwak: rood liet bijna al het rode licht door (0,2/mm) en werd zalmroze,
# groen werd limoen. Correctie per kanaal via Beer-Lambert met L = 2 mm.
# Resterend: een bodem van ~0x19 in de donkere kanalen - spiegeling van de witte
# studio op de facetten, die absorptie niet kan wegnemen.
ZILVER, GOUD = (0.88, 0.89, 0.91), (1.00, 0.816, 0.39)
KLEUR = {
    1: ('goud-helder',      GOUD,   (0, 0, 0)),
    2: ('zilver-zwart',     ZILVER, (8, 8, 8)),
    3: ('zilver-rood',      ZILVER, (0.953, 4.481, 3.878)),
    4: ('zilver-ijsblauw',  ZILVER, (2.667, 0.539, 0.374)),
    5: ('zilver-groen',     ZILVER, (4.125, 1.018, 1.5)),
    6: ('zilver-helder',    ZILVER, (0, 0, 0)),
    7: ('zilver-koningsblauw', ZILVER, (4.094, 1.942, 1.058)),
}
if '--absorb' in a:
    # overschrijving voor kalibratierondes: pos:r,g,b;pos:r,g,b
    for deel in opt('--absorb', '').split(';'):
        k, v = deel.split(':')
        n_, m_, _ = KLEUR[int(k)]
        KLEUR[int(k)] = (n_, m_, tuple(float(x) for x in v.split(',')))
metal = bpy.data.materials['VEYR_Metal']
build.zet_input(build.principled(metal), ['Roughness'], 0.07)
stone = bpy.data.materials['VEYR_Stone']


def zet_kleur(pos):
    naam, m, ab = KLEUR[pos]
    build.zet_input(build.principled(metal), ['Base Color'], (*m, 1.0))
    vol = stone.node_tree.nodes['VEYR_Absorb']
    piek = max(ab)
    if piek <= 0:
        vol.inputs['Density'].default_value = 0.0
        vol.inputs['Color'].default_value = (1, 1, 1, 1)
    else:
        # Cycles: sigma_a = Density * (1 - Color); absorptie per mm -> per meter
        vol.inputs['Density'].default_value = piek * 1000.0
        vol.inputs['Color'].default_value = (*(1 - c / piek for c in ab), 1.0)
    return naam


# ---------------------------------------------------------------- licht
sc = bpy.context.scene
wereld = bpy.data.worlds.new('studio')
sc.world = wereld
try:
    wereld.use_nodes = True
except Exception:
    pass
bg = next(n for n in wereld.node_tree.nodes if n.type == 'BACKGROUND')
# Studiogradiënt, zoals een productfotostudio: licht boven, grijs op de
# horizon, donkerder eronder. Gepolijst zilver toont vooral wit met hier en
# daar een donkere lijn. Een zwarte wereld maakte het metaal zwart; een vlakke
# grijze wereld maakte het dof. De gradiënt geeft beide: helderheid én contrast.
nt = wereld.node_tree
tc = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
mr = nt.nodes.new('ShaderNodeMapRange')
mr.inputs['From Min'].default_value = -1.0
mr.inputs['From Max'].default_value = 1.0
cr = nt.nodes.new('ShaderNodeValToRGB')
el = cr.color_ramp.elements
# Op de productfoto ligt de armband op een witte vloer: ook NAAR BENEDEN is het
# licht. Een plaat die de lens aankijkt weerspiegelt naar achter-beneden, dus met
# een donkere onderhelft werden de achterplaten en de sluiting grijs. De smalle
# donkere horizonband geeft de contrastlijnen in het gepolijste metaal.
el[0].position, el[0].color = 0.00, (0.80, 0.78, 0.765, 1)
el[1].position, el[1].color = 1.00, (1.00, 1.00, 1.00, 1)
for pos, c in ((0.42, 0.74), (0.49, 0.34), (0.53, 0.36), (0.60, 0.88)):
    e_ = el.new(pos)
    e_.color = (c, c, c * 1.01, 1)
nt.links.new(tc.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
nt.links.new(mr.outputs['Result'], cr.inputs['Fac'])
nt.links.new(cr.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 1.0


def softbox(naam, pos, grootte, kracht):
    ld = bpy.data.lights.new(naam, 'AREA')
    ld.shape = 'RECTANGLE'
    ld.size, ld.size_y = grootte
    ld.energy = kracht
    lo = bpy.data.objects.new(naam, ld)
    sc.collection.objects.link(lo)
    lo.location = pos
    doel = Vector((0, 0, 0))
    lo.rotation_euler = (doel - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()


# symmetrische studio: twee verticale strips links en rechts vooraan, één boven
AFST = 0.9
for s in (1, -1):
    softbox(f'strip{s}', (s * 0.55 * AFST, -0.45 * AFST, 0.25 * AFST), (0.10, 0.80), 60.0)
softbox('boven', (0, -0.10 * AFST, 0.85 * AFST), (0.60, 0.60), 45.0)
# Grote frontfill achter de camera: de achterplaten en de sluiting kijken recht
# de lens in en weerspiegelen dus wat achter de camera staat. Zonder deze kaart
# werden ze donkergrijs; op de productfoto zijn ze helder.
softbox('frontfill', (0, -1.30 * AFST, 0.55 * AFST), (1.10, 0.70), 70.0)

# ---------------------------------------------------------------- camera
cd = bpy.data.cameras.new('cam')
cd.lens = 300
cd.sensor_fit = 'HORIZONTAL'
cd.sensor_width = 36
cd.clip_start = 0.001
cam = bpy.data.objects.new('cam', cd)
sc.collection.objects.link(cam)
buiten = R + 0.95 * p.d
breedte = 2 * buiten / 0.92
L = breedte / (2 * 18 / 300)
e = math.radians(ELEV)
cam.location = (0, -L * math.cos(e), L * math.sin(e))
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.camera = cam
cd.shift_y = opt('--shift', 0.0, float)
if '--closeup' in a:
    # vijf voorste schakels rond de as, zelfde elevatie: pootjes en stenen van dichtbij
    doel = Vector((0, -R, 0.0))
    Lc_ = 0.022 / (2 * 18 / 300)
    cam.location = doel + Vector((0, -Lc_ * math.cos(e), Lc_ * math.sin(e)))
    cam.rotation_euler = (doel - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cd.shift_y = 0.0

# ---------------------------------------------------------------- render
sc.render.engine = 'CYCLES'
cy = sc.cycles
cy.samples = SAMPLES
cy.use_denoising = True
cy.max_bounces = 24
cy.transmission_bounces = 16
cy.glossy_bounces = 8
cy.sample_clamp_indirect = 8.0
# Alleen de GPU. Met ook de CPU aan werd één render van 32 samples 241 s:
# hybride renderen is op deze combinatie trager dan de kaart alleen.
# CUDA, geen OptiX: OptiX compileert op de GTX 1060 (Pascal) onder 5.2 niet
# ("unimplemented PTX intrinsics: copysign") en de render viel dan stil weg.
pref = bpy.context.preferences.addons['cycles'].preferences
for backend in ('CUDA',):
    try:
        pref.compute_device_type = backend
        pref.get_devices()
        gpu = [dv for dv in pref.devices if dv.type == backend]
        if gpu:
            for dv in pref.devices:
                dv.use = dv.type == backend
            cy.device = 'GPU'
            print('BACKEND', backend, [dv.name for dv in gpu])
            break
    except Exception as ex:
        print('backend', backend, 'faalt:', ex)
RES = opt('--res', '768x1280')
sc.render.resolution_x, sc.render.resolution_y = (int(x) for x in RES.split('x'))
sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
for vt in ('Khronos PBR Neutral', 'AgX', 'Standard'):
    try:
        sc.view_settings.view_transform = vt
        break
    except Exception:
        continue
# -0,36 EV: het zilver was gemeten ~22% te fel tegenover de foto
sc.view_settings.exposure = opt('--exposure', -0.36, float)
print('VIEW', sc.view_settings.view_transform, 'R_mm', round(R * 1000, 2), 'N', N)

for pos in KLEUREN:
    naam = zet_kleur(pos)
    tag = 'closeup-' if '--closeup' in a else ''
    sc.render.filepath = os.path.join(UITMAP, f'cycles-{tag}{pos}-{naam}.png')
    bpy.ops.render.render(write_still=True)
    print('GERENDERD', sc.render.filepath)
