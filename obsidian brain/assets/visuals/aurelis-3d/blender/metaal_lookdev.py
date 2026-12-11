"""metaal_lookdev.py - luxe gepolijst goud en zilver voor de AURELIS-lus (Cycles look-dev).

  blender -b --factory-startup --python metaal_lookdev.py -- <scriptmap> <uitmap>
      [--metaal goud,zilver] [--variant nieuw,oud] [--shot vol,closeup]
      [--samples 96] [--res 1200x800] [--studio luxe|foto]

Bouwt de lus met hetzelfde bouwscript als veyr_aurelis_ref.py (zelfde schakels,
pootjes, sluiting en beugel: de geometrie verandert hier niet) en rendert ze.

  variant oud    het vorige ijkmateriaal: Principled, Metallic 1, vlakke ruwheid 0,07
  variant nieuw  de look-dev hieronder:
                   Metallic 1, basiskleur + randtint (F82) per metaal
                   ruwheid  Noise (objectruimte, ~0,7 mm) -> Map Range rmin..rmax
                   micro    Noise (~0,1 mm) -> Bump, sterkte 0,02 (polijststructuur)
                   per schakel een eigen ruisverschuiving (Object Info > Random),
                   zodat niet elke schakel exact hetzelfde patroon draagt

  studio luxe    donkere sieradenstudio: brede softbox boven, smalle strips voor
                 de randlijnen, zwarte ruimte als contrastvlak, een gedempte
                 frontkaart en vloerkaart tegen donkere gaten, een vleug rood
                 van achter (de zonsondergang van de sectie, bewust klein)
  studio foto    de witte productfotostudio van veyr_aurelis_ref.py (kleurcontrole)

Daarnaast schrijft het een kantenrapport: per onderdeel het aantal randen dat
scherper dan 31 graden blijft (= niet door een bevel afgerond).
"""
import bpy, bmesh, sys, os, math, json, time, importlib.util
from mathutils import Vector

a = sys.argv[sys.argv.index('--') + 1:]
SCRIPTMAP, UITMAP = a[0], a[1]
opt = lambda n, d, t=str: t(a[a.index(n) + 1]) if n in a else d
METALEN = opt('--metaal', 'goud,zilver').split(',')
VARIANTEN = opt('--variant', 'nieuw').split(',')
SHOTS = opt('--shot', 'vol').split(',')
SAMPLES = opt('--samples', 96, int)
RES = opt('--res', '1200x800')
STUDIO = opt('--studio', 'luxe')
N = opt('--n', 41, int)
ELEV = opt('--elev', 25.0, float)
os.makedirs(UITMAP, exist_ok=True)

spec = importlib.util.spec_from_file_location('build', os.path.join(SCRIPTMAP, 'veyr_aurelis_build.py'))
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)

p = build.params(a)
steen, zetting, sluiting, beugel = build.bouw_alles(p)


# ---------------------------------------------------------------- kantenrapport
def kantenrapport(ob, grens=31.0):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.normal_update()
    hard, totaal, hoeken = 0, 0, []
    for e in bm.edges:
        if len(e.link_faces) != 2:
            continue
        totaal += 1
        h = math.degrees(e.link_faces[0].normal.angle(e.link_faces[1].normal, 0.0))
        hoeken.append(h)
        if h > grens:
            hard += 1
    bm.free()
    hoeken.sort()
    return {'randen': totaal, 'scherper_dan_%d' % grens: hard,
            'aandeel_scherp': round(hard / max(totaal, 1), 4),
            'p99_hoek': round(hoeken[int(0.99 * (len(hoeken) - 1))], 1) if hoeken else 0,
            'driehoeken': sum(len(f.vertices) - 2 for f in ob.data.polygons)}


rapport = {o.name: kantenrapport(o) for o in (zetting, sluiting, beugel)}
print('KANTEN', json.dumps(rapport))

# ---------------------------------------------------------------- lus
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

# ---------------------------------------------------------------- metaal
# Basiskleur = F0 (lineair), randtint = F82 (Principled 'Specular Tint' bij
# Metallic 1). Goud: warm, verzadigd geel zoals de producthero, niet het fletse
# citroengeel van F0 = (1, 0.78, 0.36) en niet bruin. Zilver: helder, een
# fractie koel, zodat het naast goud wit oogt en niet grauw.
METAAL = {
    'goud': dict(kleur=(1.000, 0.750, 0.320), rand=(1.000, 0.920, 0.700), rmin=0.030, rmax=0.085),
    'zilver': dict(kleur=(0.925, 0.932, 0.945), rand=(0.990, 0.995, 1.000), rmin=0.030, rmax=0.075),
}
OUD = {'goud': (1.00, 0.816, 0.39), 'zilver': (0.88, 0.89, 0.91)}


def nodes_leeg(mat):
    try:
        mat.use_nodes = True
    except Exception:
        pass
    return mat.node_tree


def ruis(nt, vec, schaal, detail, ruw):
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.noise_dimensions = '3D'
    n.inputs['Scale'].default_value = schaal
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = ruw
    nt.links.new(vec, n.inputs['Vector'])
    return n


def maak_metaal(naam, metaal, variant):
    mat = bpy.data.materials.new(f'{naam}_{metaal}_{variant}')
    nt = nodes_leeg(mat)
    b = build.principled(mat)
    build.zet_input(b, ['Metallic'], 1.0)
    if variant == 'oud':
        build.zet_input(b, ['Base Color'], (*OUD[metaal], 1.0))
        build.zet_input(b, ['Roughness'], 0.07)
        return mat
    m = METAAL[metaal]
    build.zet_input(b, ['Base Color'], (*m['kleur'], 1.0))
    build.zet_input(b, ['Specular Tint'], (*m['rand'], 1.0))
    # objectruimte (m) + per schakel een willekeurige verschuiving
    tc = nt.nodes.new('ShaderNodeTexCoord')
    oi = nt.nodes.new('ShaderNodeObjectInfo')
    sch = nt.nodes.new('ShaderNodeVectorMath')
    sch.operation = 'SCALE'
    sch.inputs['Scale'].default_value = 0.37
    nt.links.new(oi.outputs['Random'], sch.inputs[0])
    plus = nt.nodes.new('ShaderNodeVectorMath')
    plus.operation = 'ADD'
    nt.links.new(tc.outputs['Object'], plus.inputs[0])
    nt.links.new(sch.outputs['Vector'], plus.inputs[1])
    # ruwheid: fijne vlekken van ~0,45 mm, Map Range naar het gepolijste bereik.
    # (proef 4: schaal 1400 en tot 0,12 las als vingerafdrukken op de bovenvlakken)
    r = ruis(nt, plus.outputs['Vector'], 2200.0, 3.0, 0.55)
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.clamp = True
    mr.inputs['From Min'].default_value = 0.32
    mr.inputs['From Max'].default_value = 0.68
    mr.inputs['To Min'].default_value = m['rmin']
    mr.inputs['To Max'].default_value = m['rmax']
    nt.links.new(r.outputs['Fac'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
    # micro: fijne polijststructuur, nauwelijks zichtbaar behalve in een highlight
    f = ruis(nt, plus.outputs['Vector'], 9000.0, 2.0, 0.6)
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.02
    # (proef 5: 0,00006 m kreukte de spiegeling als folie; 0,00002 blijft polijst)
    bump.inputs['Distance'].default_value = 0.00002
    nt.links.new(f.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return mat


# ---------------------------------------------------------------- studio
sc = bpy.context.scene
wereld = bpy.data.worlds.new('studio')
sc.world = wereld
wnt = nodes_leeg(wereld)
bg = next(n for n in wnt.nodes if n.type == 'BACKGROUND')
tc_w = wnt.nodes.new('ShaderNodeTexCoord')
sep = wnt.nodes.new('ShaderNodeSeparateXYZ')
mr_w = wnt.nodes.new('ShaderNodeMapRange')
mr_w.inputs['From Min'].default_value = -1.0
mr_w.inputs['From Max'].default_value = 1.0
cr = wnt.nodes.new('ShaderNodeValToRGB')
el = cr.color_ramp.elements
if STUDIO == 'foto':
    el[0].position, el[0].color = 0.00, (0.80, 0.78, 0.765, 1)
    el[1].position, el[1].color = 1.00, (1.00, 1.00, 1.00, 1)
    for pos, c in ((0.42, 0.74), (0.49, 0.34), (0.53, 0.36), (0.60, 0.88)):
        e_ = el.new(pos)
        e_.color = (c, c, c * 1.01, 1)
else:
    # bijna zwart, met een zachte lichte vloer vooraan-onder en een iets
    # lichtere hemel: genoeg om geen dode zwarte vlakken te geven, donker
    # genoeg om elke softbox als heldere lijn af te tekenen
    el[0].position, el[0].color = 0.00, (0.050, 0.047, 0.044, 1)
    el[1].position, el[1].color = 1.00, (0.020, 0.020, 0.022, 1)
    for pos, c in ((0.30, 0.100), (0.47, 0.014), (0.53, 0.010), (0.75, 0.035)):
        e_ = el.new(pos)
        e_.color = (c, c * 0.98, c * 0.96, 1)
wnt.links.new(tc_w.outputs['Generated'], sep.inputs[0])
wnt.links.new(sep.outputs['Z'], mr_w.inputs['Value'])
wnt.links.new(mr_w.outputs['Result'], cr.inputs['Fac'])
wnt.links.new(cr.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 1.0


def softbox(naam, pos, grootte, kracht, kleur=(1, 1, 1)):
    ld = bpy.data.lights.new(naam, 'AREA')
    ld.shape = 'RECTANGLE'
    ld.size, ld.size_y = grootte
    ld.energy = kracht
    ld.color = kleur
    lo = bpy.data.objects.new(naam, ld)
    sc.collection.objects.link(lo)
    lo.location = pos
    lo.rotation_euler = (Vector((0, 0, 0)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    # zichtbaar in spiegelingen: dat is wat gepolijst metaal laat 'stralen'
    try:
        lo.visible_glossy = True
    except Exception:
        pass
    return lo


AF = 0.9
if STUDIO == 'foto':
    for s in (1, -1):
        softbox(f'strip{s}', (s * 0.55 * AF, -0.45 * AF, 0.25 * AF), (0.10, 0.80), 60.0)
    softbox('boven', (0, -0.10 * AF, 0.85 * AF), (0.60, 0.60), 45.0)
    softbox('frontfill', (0, -1.30 * AF, 0.55 * AF), (1.10, 0.70), 70.0)
else:
    # brede softbox boven: het grote, zachte licht op de bovenvlakken
    # brede, gedempte plaat met een kleinere heldere kern: een verloop in de
    # bovenvlakken in plaats van een uitgebrande witte rechthoek
    softbox('boven', (0.05 * AF, -0.15 * AF, 0.80 * AF), (0.70, 0.50), 30.0)
    softbox('boven_kern', (0.12 * AF, -0.22 * AF, 0.78 * AF), (0.16, 0.10), 9.0)
    # sleutelstrip links-voor en een zwakkere rechts: de lange randlijnen
    softbox('strip_l', (-0.60 * AF, -0.42 * AF, 0.30 * AF), (0.07, 0.90), 95.0, (1.0, 0.985, 0.97))
    softbox('strip_r', (0.62 * AF, -0.38 * AF, 0.22 * AF), (0.05, 0.80), 30.0, (0.97, 0.985, 1.0))
    # randlicht achter: de silhouetlijn en de bovenkant van de sluiting
    softbox('rand_l', (-0.45 * AF, 0.70 * AF, 0.35 * AF), (0.05, 0.60), 25.0)
    softbox('rand_r', (0.45 * AF, 0.70 * AF, 0.35 * AF), (0.05, 0.60), 25.0)
    # gedempte frontkaart achter de camera: achterplaten en sluiting kijken de
    # lens in, zonder deze kaart worden ze zwarte gaten
    softbox('front', (0.0, -1.25 * AF, 0.48 * AF), (0.90, 0.45), 26.0)
    # vloerkaart: de onderkant van de schakels vangt een zachte lichte vloer
    # de binnenwanden achteraan kijken naar de camera; hun spiegelstraal gaat
    # naar voren en omlaag (camera op 25 graden), dus daar ligt de vloerkaart
    softbox('vloer', (0.0, -1.00 * AF, -0.45 * AF), (1.30, 0.60), 34.0, (1.0, 0.97, 0.94))
    # een vleug zonsondergang van achter, klein en laag
    softbox('zon', (0.0, 1.10 * AF, 0.08 * AF), (0.70, 0.10), 2.5, (1.0, 0.45, 0.30))

# ---------------------------------------------------------------- camera
cd = bpy.data.cameras.new('cam')
cd.lens = 300
cd.sensor_fit = 'HORIZONTAL'
cd.sensor_width = 36
cd.clip_start = 0.001
cam = bpy.data.objects.new('cam', cd)
sc.collection.objects.link(cam)
sc.camera = cam
e = math.radians(ELEV)


def zet_camera(shot):
    if shot == 'closeup':
        doel = Vector((0.0, -R, 0.0))
        L = 0.017 / (2 * 18 / 300)
    else:
        doel = Vector((0, 0, 0))
        buiten = R + 0.95 * p.d
        L = (2 * buiten / 0.80) / (2 * 18 / 300)
    cam.location = doel + Vector((0, -L * math.cos(e), L * math.sin(e)))
    cam.rotation_euler = (doel - cam.location).to_track_quat('-Z', 'Y').to_euler()


# ---------------------------------------------------------------- render
sc.render.engine = 'CYCLES'
cy = sc.cycles
cy.samples = SAMPLES
cy.use_denoising = True
cy.max_bounces = 24
cy.transmission_bounces = 16
cy.glossy_bounces = 8
cy.sample_clamp_indirect = 8.0
pref = bpy.context.preferences.addons['cycles'].preferences
try:
    pref.compute_device_type = 'CUDA'
    pref.get_devices()
    gpu = [dv for dv in pref.devices if dv.type == 'CUDA']
    if gpu:
        for dv in pref.devices:
            dv.use = dv.type == 'CUDA'
        cy.device = 'GPU'
        print('BACKEND CUDA', [dv.name for dv in gpu])
except Exception as ex:
    print('CUDA faalt:', ex)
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
sc.view_settings.exposure = opt('--exposure', 0.0, float)

metaaldelen = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials
               and o.data.materials[0] is not None and o.data.materials[0].name == 'VEYR_Metal']
uit = {'kanten': rapport, 'renders': []}
for metaal in METALEN:
    for variant in VARIANTEN:
        mat = maak_metaal('VEYR_Metal', metaal, variant)
        for o in metaaldelen:
            o.data.materials[0] = mat
        for shot in SHOTS:
            zet_camera(shot)
            pad = os.path.join(UITMAP, f'{metaal}-{variant}-{STUDIO}-{shot}.png')
            sc.render.filepath = pad
            t0 = time.time()
            bpy.ops.render.render(write_still=True)
            uit['renders'].append({'pad': os.path.basename(pad), 's': round(time.time() - t0, 1)})
            print('GERENDERD', pad, round(time.time() - t0, 1), 's')
with open(os.path.join(UITMAP, 'lookdev-rapport.json'), 'w') as fh:
    json.dump(uit, fh, indent=1)
