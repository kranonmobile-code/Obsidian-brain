"""Rotsen voor de AURELIS 3D-sectie (05-12; v2 voor sectie v5), in Cycles.

v2 (Serhat, 05-12): "de rechtse rotsen hebben textuur, de linkse lijken een
ingekleurde tekening" en "op mobiel niet impressief genoeg, te leeg". Daarom:
  - elk vlak krijgt gesteente: gelaagdheid (golvende banden), haarscheuren,
    vlekken gepolijst/mat en een paar glinsterende spikkels, met bump;
  - meer breukvlakken en afgesprongen hoeken, minder perfect vlakke vlakken;
  - een omgeving met een warme horizonband, zodat ook een groot vlak iets
    spiegelt (een vlak dat zwart spiegelt leest als een vlakke vulkleur);
  - een derde pas `zon`: warm tegenlicht van de lage zon achter de rotsen
    (de lucht van v5), los opgeslagen zodat de site het in de luchtkleur zet;
  - een derde partij `ver`: lage zeestapels voor de diepte achter de armband.

Twee rotspartijen, bewust ongelijk: links hoog en uitwaaierend, rechts lager,
breder en getrapt met één schuine spits naar binnen. Elke scherf is een balk
die met willekeurige vlakken is gebroken (scherpe breukvlakken zoals obsidiaan)
en daarna fijn is verruwd.

Per partij twee renders, orthografisch en met de camera 4,5 graden omlaag zoals
op de site:
  basis  donker gepolijst gesteente, zon linksboven, zwakke vulling; RGBA
  gloed  alleen achterlicht + ribben en breuklijnen als emissie; grijswaarden.
De site kleurt 'gloed' in de colorway, zodat één render alle zeven kleuren dekt.

  blender -b --factory-startup --python rocks_render.py -- <uitmap>
"""
import bpy, bmesh, math, random, sys, os, json
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index('--') + 1:]
UIT = os.path.abspath(a[0])
os.makedirs(UIT, exist_ok=True)
HOOGTE_PX = int(a[1]) if len(a) > 1 else 1280
SAMPLES = int(a[2]) if len(a) > 2 else 128

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# Blender: X rechts, Y van de camera af, Z omhoog. Site: x, y omhoog, z naar de camera.
ZON = Vector((-0.78, -0.18, 0.6)).normalized()     # site SUN_DIR omgezet

# zon achter de rotsen (lucht v5, midden achter): richting NAAR het licht, per partij
ZON_ACHTER = {
    'links': Vector((1.0, 0.55, 0.14)).normalized(),
    'rechts': Vector((-1.0, 0.55, 0.14)).normalized(),
    'ver': Vector((0.3, 1.0, 0.1)).normalized(),
}

LINKS = [
    # x, y, breedte, diepte, hoogte, leun-x, leun-y, draai, kop, zaad
    (0.000, 0.000, 0.095, 0.075, 0.245, -0.06, 0.00, 0.25, 'spits', 1),
    (-0.070, 0.025, 0.075, 0.060, 0.175, -0.22, 0.03, 0.6, 'schuin', 3),
    (0.062, -0.012, 0.062, 0.055, 0.150, 0.16, 0.00, -0.35, 'spits', 2),
    (0.005, -0.045, 0.110, 0.045, 0.060, 0.00, 0.00, 0.08, 'schuin', 5),
    (0.105, 0.010, 0.040, 0.040, 0.085, 0.30, 0.00, 0.10, 'spits', 4),
    (-0.120, 0.000, 0.050, 0.045, 0.095, -0.30, 0.00, 0.30, 'spits', 6),
]
VER = [
    (0.000, 0.000, 0.090, 0.070, 0.115, 0.04, 0.00, 0.30, 'spits', 21),
    (-0.085, 0.020, 0.070, 0.060, 0.070, -0.10, 0.00, -0.40, 'schuin', 22),
    (0.080, 0.015, 0.060, 0.055, 0.085, 0.14, 0.00, 0.50, 'spits', 23),
    (-0.150, 0.010, 0.050, 0.045, 0.040, -0.05, 0.00, 0.20, 'schuin', 24),
    (0.150, -0.010, 0.055, 0.045, 0.050, 0.10, 0.00, -0.30, 'spits', 25),
]
RECHTS = [
    (0.000, 0.000, 0.140, 0.080, 0.105, 0.00, 0.00, 0.10, 'schuin', 11),
    (-0.072, -0.012, 0.062, 0.050, 0.165, -0.26, 0.00, -0.20, 'spits', 12),
    (0.058, 0.025, 0.085, 0.065, 0.140, 0.06, 0.00, 0.45, 'schuin', 13),
    (-0.125, -0.020, 0.070, 0.050, 0.048, 0.00, 0.00, 0.70, 'schuin', 14),
    (0.010, -0.050, 0.090, 0.040, 0.055, 0.00, 0.00, -0.45, 'schuin', 15),
    (0.120, 0.005, 0.045, 0.040, 0.090, 0.24, 0.00, 0.20, 'spits', 16),
]


def snij(bm, co, no):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=no, clear_outer=True)
    rand = [e for e in bm.edges if e.is_boundary]
    if rand:
        bmesh.ops.holes_fill(bm, edges=rand, sides=0)


def scherf(spec):
    x, y, w, d, h, lx, ly, rot, kop, zaad = spec
    R = random.Random(zaad * 7919)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(w, d, h + 0.03), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, (h + 0.03) / 2 - 0.03), verts=bm.verts)
    # breukvlakken langs de zijkant: onregelmatige doorsnede die naar boven verloopt
    for _ in range(14):
        ang = R.uniform(0, 2 * math.pi)
        no = Vector((math.cos(ang), math.sin(ang), R.uniform(-0.05, 0.55))).normalized()
        afst = R.uniform(0.30, 0.48) * min(w, d)
        co = Vector((0, 0, R.uniform(0.15, 0.85) * h)) + Vector((no.x, no.y, 0)).normalized() * afst
        snij(bm, co, no)
    if kop == 'spits':
        top = Vector((R.uniform(-0.15, 0.15) * w, R.uniform(-0.15, 0.15) * d, h))
        a0 = R.uniform(0, 2 * math.pi)
        n = R.choice((3, 4))
        for i in range(n):
            ang = a0 + i * 2 * math.pi / n + R.uniform(-0.3, 0.3)
            no = Vector((math.cos(ang), math.sin(ang), R.uniform(0.28, 0.6))).normalized()
            snij(bm, top, no)
    else:
        ang = R.uniform(0, 2 * math.pi)
        no = Vector((math.cos(ang) * 0.9, math.sin(ang) * 0.9, 1.0)).normalized()
        snij(bm, Vector((0, 0, h * R.uniform(0.86, 0.95))), no)
        ang2 = ang + R.uniform(1.6, 2.6)
        no2 = Vector((math.cos(ang2), math.sin(ang2), 0.7)).normalized()
        snij(bm, Vector((0, 0, h * 0.97)) + Vector((math.cos(ang2), math.sin(ang2), 0)) * 0.25 * min(w, d), no2)
    # (v2) afgesprongen hoeken: kleine steile vlakken die een rib wegnemen
    for _ in range(7):
        ang = R.uniform(0, 2 * math.pi)
        no = Vector((math.cos(ang), math.sin(ang), R.uniform(-0.3, 0.9))).normalized()
        afst = R.uniform(0.42, 0.55) * min(w, d)
        co = Vector((0, 0, R.uniform(0.1, 0.95) * h)) + Vector((no.x, no.y, 0)).normalized() * afst
        snij(bm, co, no)
    # leunen (afschuiven met de hoogte), draaien, plaatsen
    for v in bm.verts:
        z = max(v.co.z, 0.0)
        v.co.x += lx * z
        v.co.y += ly * z
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(rot, 3, 'Z'))
    bmesh.ops.translate(bm, vec=(x, y, 0), verts=bm.verts)
    me = bpy.data.meshes.new('scherf')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('scherf', me)
    sc.collection.objects.link(ob)
    return ob


def tex(naam, soort, schaal):
    t = bpy.data.textures.new(naam, soort)
    t.noise_scale = schaal
    return t


def partij(naam, lijst):
    obs = [scherf(s) for s in lijst]
    with bpy.context.temp_override(active_object=obs[0], selected_editable_objects=obs,
                                   selected_objects=obs):
        bpy.ops.object.join()
    ob = obs[0]
    ob.name = naam
    m = ob.modifiers.new('fijn', 'SUBSURF')
    m.subdivision_type = 'SIMPLE'
    m.levels = m.render_levels = 4
    d1 = ob.modifiers.new('golf', 'DISPLACE')
    d1.texture = tex('golf', 'CLOUDS', 0.05)
    d1.texture.noise_depth = 2
    d1.strength = 0.0055
    d1.texture_coords = 'GLOBAL'
    d2 = ob.modifiers.new('korrel', 'DISPLACE')
    d2.texture = tex('korrel', 'VORONOI', 0.006)
    d2.strength = 0.0008
    d2.texture_coords = 'GLOBAL'
    # (v2) schelpvormige breuk: zachte holtes in de grote vlakken
    d3 = ob.modifiers.new('schelp', 'DISPLACE')
    d3.texture = tex('schelp', 'VORONOI', 0.018)
    d3.strength = -0.0016
    d3.texture_coords = 'GLOBAL'
    for f in ob.data.polygons:
        f.use_smooth = False
    return ob


# ---------------------------------------------------------------- materialen
def rots_materiaal():
    """(v2) Donker gesteente met structuur op elk vlak: golvende gelaagdheid,
    een net van haarscheuren, gepolijste en matte vlekken en een paar
    glinsterende spikkels. Alles via objectcoordinaten, dus vast aan de rots."""
    m = bpy.data.materials.new('Rots')
    m.use_nodes = True
    nt = m.node_tree
    N = nt.nodes
    L = nt.links
    bsdf = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    co = N.new('ShaderNodeTexCoord')
    def ruis(schaal, detail=6.0, rough=0.55, vec=None):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = schaal
        n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
        L.new(vec or co.outputs['Object'], n.inputs['Vector'])
        return n
    def math_(op, a, b, clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate((a, b)):
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            else:
                L.new(x, n.inputs[i])
        return n.outputs[0]
    def bereik(x, a, b, c=0.0, d=1.0):
        n = N.new('ShaderNodeMapRange')
        n.inputs['From Min'].default_value = a; n.inputs['From Max'].default_value = b
        n.inputs['To Min'].default_value = c; n.inputs['To Max'].default_value = d
        L.new(x, n.inputs['Value'])
        return n.outputs['Result']
    korrel = ruis(60.0)
    vlek = ruis(9.0, 4.0, 0.5)
    # gelaagdheid: banden langs een scheve as, door ruis vervormd
    mp = N.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0.42, 0.25, 0.3)
    L.new(co.outputs['Object'], mp.inputs['Vector'])
    golf = N.new('ShaderNodeTexWave'); golf.wave_type = 'BANDS'; golf.bands_direction = 'Z'
    golf.inputs['Scale'].default_value = 13.0
    golf.inputs['Distortion'].default_value = 11.0
    golf.inputs['Detail'].default_value = 5.0
    golf.inputs['Detail Scale'].default_value = 2.2
    L.new(mp.outputs['Vector'], golf.inputs['Vector'])
    laag = bereik(golf.outputs['Fac'], 0.15, 0.95)
    # haarscheuren: Voronoi-randen, licht vervormd, alleen waar een grove ruis het toestaat
    vr = ruis(30.0, 2.0, 0.5)
    vm = N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'
    vm.inputs[1].default_value = (0.03, 0.03, 0.03)
    L.new(vr.outputs['Color'], vm.inputs[0]); L.new(co.outputs['Object'], vm.inputs[2])
    vor = N.new('ShaderNodeTexVoronoi'); vor.feature = 'DISTANCE_TO_EDGE'
    vor.inputs['Scale'].default_value = 38.0
    L.new(vm.outputs['Vector'], vor.inputs['Vector'])
    scheur = bereik(vor.outputs['Distance'], 0.012, 0.0)
    scheur = math_('MULTIPLY', scheur, bereik(vlek.outputs['Fac'], 0.42, 0.62), True)
    # spikkels: kleine heldere puntjes (insluitsels)
    sp = N.new('ShaderNodeTexVoronoi'); sp.inputs['Scale'].default_value = 420.0
    L.new(co.outputs['Object'], sp.inputs['Vector'])
    spik = bereik(sp.outputs['Distance'], 0.07, 0.02)
    spik = math_('MULTIPLY', spik, bereik(ruis(14.0).outputs['Fac'], 0.55, 0.7), True)
    # kleur: bijna zwart, banden iets lichter, scheuren donkerder
    kl = N.new('ShaderNodeValToRGB')
    kl.color_ramp.elements[0].color = (0.004, 0.004, 0.005, 1)
    kl.color_ramp.elements[1].color = (0.060, 0.056, 0.060, 1)
    toon = math_('ADD', math_('MULTIPLY', korrel.outputs['Fac'], 0.72), math_('MULTIPLY', laag, 0.28))
    L.new(toon, kl.inputs['Fac'])
    donker = N.new('ShaderNodeMix'); donker.data_type = 'RGBA'; donker.blend_type = 'MULTIPLY'
    L.new(scheur, donker.inputs['Factor'])
    L.new(kl.outputs['Color'], donker.inputs['A'])
    donker.inputs['B'].default_value = (0.25, 0.25, 0.25, 1)
    spm = N.new('ShaderNodeMix'); spm.data_type = 'RGBA'
    L.new(spik, spm.inputs['Factor'])
    L.new(donker.outputs['Result'], spm.inputs['A'])
    spm.inputs['B'].default_value = (0.5, 0.5, 0.52, 1)
    L.new(spm.outputs['Result'], bsdf.inputs['Base Color'])
    # ruwheid: gepolijste en matte vlekken; scheuren mat
    ru = bereik(vlek.outputs['Fac'], 0.35, 0.7, 0.07, 0.42)
    ru = math_('ADD', ru, math_('MULTIPLY', scheur, 0.4), True)
    L.new(ru, bsdf.inputs['Roughness'])
    # bump: korrel + banden - scheuren
    hoogte = math_('SUBTRACT', math_('ADD', math_('MULTIPLY', korrel.outputs['Fac'], 0.5),
                                        math_('MULTIPLY', laag, 0.2)), math_('MULTIPLY', scheur, 0.8))
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.45
    bump.inputs['Distance'].default_value = 0.0008
    L.new(hoogte, bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def gloed_materiaal():
    """Emissie op ribben (verschil tussen vlaknormaal en afgeronde normaal) en
    op een deel van de breuklijnen; de rest zwart maar wel spiegelend, zodat
    het achterlicht de randen laat oplichten."""
    m = bpy.data.materials.new('Gloed')
    m.use_nodes = True
    nt = m.node_tree
    N = nt.nodes
    L = nt.links
    bsdf = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (0.0, 0.0, 0.0, 1)
    bsdf.inputs['Roughness'].default_value = 0.22
    geo = N.new('ShaderNodeNewGeometry')
    bev = N.new('ShaderNodeBevel'); bev.samples = 8
    bev.inputs['Radius'].default_value = 0.0018
    dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    L.new(geo.outputs['Normal'], dot.inputs[0])
    L.new(bev.outputs['Normal'], dot.inputs[1])
    rib = N.new('ShaderNodeMapRange')
    rib.inputs['From Min'].default_value = 0.985
    rib.inputs['From Max'].default_value = 0.80
    rib.inputs['To Max'].default_value = 0.55
    L.new(dot.outputs['Value'], rib.inputs['Value'])
    # breuklijnen: Voronoi-randen, alleen waar een grove ruis het toestaat
    co = N.new('ShaderNodeTexCoord')
    vor = N.new('ShaderNodeTexVoronoi'); vor.feature = 'DISTANCE_TO_EDGE'
    vor.inputs['Scale'].default_value = 14.0
    vor.inputs['Randomness'].default_value = 1.0
    vec = N.new('ShaderNodeTexNoise'); vec.inputs['Scale'].default_value = 25.0
    mix = N.new('ShaderNodeVectorMath'); mix.operation = 'MULTIPLY_ADD'
    mix.inputs[1].default_value = (0.06, 0.06, 0.06)
    L.new(vec.outputs['Color'], mix.inputs[0])
    L.new(co.outputs['Object'], mix.inputs[2])
    L.new(co.outputs['Object'], vec.inputs['Vector'])
    L.new(mix.outputs['Vector'], vor.inputs['Vector'])
    lijn = N.new('ShaderNodeMapRange')
    lijn.inputs['From Min'].default_value = 0.018
    lijn.inputs['From Max'].default_value = 0.0
    L.new(vor.outputs['Distance'], lijn.inputs['Value'])
    gr = N.new('ShaderNodeTexNoise'); gr.inputs['Scale'].default_value = 9.0
    L.new(co.outputs['Object'], gr.inputs['Vector'])
    grm = N.new('ShaderNodeMapRange')
    grm.inputs['From Min'].default_value = 0.58
    grm.inputs['From Max'].default_value = 0.70
    L.new(gr.outputs['Fac'], grm.inputs['Value'])
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    L.new(lijn.outputs['Result'], mul.inputs[0])
    L.new(grm.outputs['Result'], mul.inputs[1])
    som = N.new('ShaderNodeMath'); som.operation = 'ADD'; som.use_clamp = True
    L.new(rib.outputs['Result'], som.inputs[0])
    L.new(mul.outputs['Value'], som.inputs[1])
    # sterker naar boven en naar de randen toe; aan de voet zwakker
    hoog = N.new('ShaderNodeSeparateXYZ')
    L.new(co.outputs['Object'], hoog.inputs['Vector'])
    hm = N.new('ShaderNodeMapRange')
    hm.inputs['From Min'].default_value = -0.01
    hm.inputs['From Max'].default_value = 0.08
    hm.inputs['To Min'].default_value = 0.35
    L.new(hoog.outputs['Z'], hm.inputs['Value'])
    mul2 = N.new('ShaderNodeMath'); mul2.operation = 'MULTIPLY'
    L.new(som.outputs['Value'], mul2.inputs[0])
    L.new(hm.outputs['Result'], mul2.inputs[1])
    bsdf.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    L.new(mul2.outputs['Value'], bsdf.inputs['Emission Strength'])
    return m


def licht(naam, soort, richting_of_pos, energie, grootte=0.1, kleur=(1, 1, 1), doel=Vector((0, 0, 0.08))):
    ld = bpy.data.lights.new(naam, soort)
    ld.energy = energie
    ld.color = kleur
    lo = bpy.data.objects.new(naam, ld)
    sc.collection.objects.link(lo)
    if soort == 'SUN':
        ld.angle = math.radians(6)
        lo.rotation_euler = (-richting_of_pos).to_track_quat('-Z', 'Y').to_euler()
    else:
        ld.shape = 'RECTANGLE'
        ld.size = grootte
        ld.size_y = grootte * 2.5
        lo.location = richting_of_pos
        lo.rotation_euler = (doel - richting_of_pos).to_track_quat('-Z', 'Y').to_euler()
    return lo


# ---------------------------------------------------------------- render
sc.render.engine = 'CYCLES'
pref = bpy.context.preferences.addons['cycles'].preferences
pref.compute_device_type = 'CUDA'
pref.get_devices()
for dv in pref.devices:
    dv.use = dv.type == 'CUDA'
sc.cycles.device = 'GPU'
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.render.image_settings.color_depth = '16'
w = bpy.data.worlds.new('w')
sc.world = w
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = (0, 0, 0, 1)
# (v2) omgeving voor de basispas: donker boven, een warme band op de horizon
# achter de rotsen en een zwak vlak voor; zo spiegelt elk gepolijst vlak iets
WN = w.node_tree.nodes
WL = w.node_tree.links
wco = WN.new('ShaderNodeTexCoord')
wsep = WN.new('ShaderNodeSeparateXYZ')
WL.new(wco.outputs['Generated'], wsep.inputs['Vector'])
wz = WN.new('ShaderNodeMapRange')
wz.inputs['From Min'].default_value = -0.05; wz.inputs['From Max'].default_value = 0.5
WL.new(wsep.outputs['Z'], wz.inputs['Value'])
wy = WN.new('ShaderNodeMapRange')
wy.inputs['From Min'].default_value = -0.6; wy.inputs['From Max'].default_value = 1.0
wy.inputs['To Min'].default_value = 0.25
WL.new(wsep.outputs['Y'], wy.inputs['Value'])
wramp = WN.new('ShaderNodeValToRGB')
wramp.color_ramp.elements[0].color = (0.30, 0.12, 0.08, 1)
wramp.color_ramp.elements[1].color = (0.010, 0.010, 0.014, 1)
wramp.color_ramp.elements.new(0.25).color = (0.07, 0.05, 0.05, 1)
WL.new(wz.outputs['Result'], wramp.inputs['Fac'])
wmul = WN.new('ShaderNodeMix'); wmul.data_type = 'RGBA'; wmul.blend_type = 'MULTIPLY'
wmul.inputs['Factor'].default_value = 1.0
WL.new(wramp.outputs['Color'], wmul.inputs['A'])
WL.new(wy.outputs['Result'], wmul.inputs['B'])
wsterk = bg.inputs['Strength']
WL.new(wmul.outputs['Result'], bg.inputs['Color'])

basis = rots_materiaal()
gloed = gloed_materiaal()
cd = bpy.data.cameras.new('cam')
cd.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cd)
sc.collection.objects.link(cam)
sc.camera = cam

zon = licht('zon', 'SUN', ZON, 4.0, kleur=(1.0, 0.9, 0.78))
vul = licht('vul', 'AREA', Vector((0.25, -0.6, 0.15)), 1.2, grootte=0.4, kleur=(0.8, 0.88, 1.0))
achter = [licht('achter1', 'AREA', Vector((-0.18, 0.35, 0.22)), 6.0, grootte=0.12),
          licht('achter2', 'AREA', Vector((0.2, 0.3, 0.12)), 5.0, grootte=0.1),
          licht('boven', 'AREA', Vector((0.0, 0.1, 0.5)), 3.0, grootte=0.2)]

info = {}
zonlicht = licht('zonachter', 'SUN', ZON_ACHTER['links'], 12.0, kleur=(1.0, 0.75, 0.55))
zonlicht.data.angle = math.radians(2.5)
GROEPEN = [g for g in (('links', LINKS), ('rechts', RECHTS), ('ver', VER)) if not os.environ.get('ROTS') or g[0] in os.environ['ROTS'].split(',')]
for naam, lijst in GROEPEN:
    for o in list(sc.objects):
        if o.type == 'MESH':
            bpy.data.objects.remove(o, do_unlink=True)
    ob = partij(naam, lijst)
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    xs = [(ev.matrix_world @ v.co) for v in ev.data.vertices]
    x0, x1 = min(p.x for p in xs), max(p.x for p in xs)
    z0, z1 = -0.012, max(p.z for p in xs)
    marge = 0.004
    x0 -= marge; x1 += marge; z1 += marge
    bw, bh = x1 - x0, z1 - z0
    sc.render.resolution_y = HOOGTE_PX
    sc.render.resolution_x = int(round(HOOGTE_PX * bw / bh))
    cd.ortho_scale = max(bw, bh)
    el = math.radians(4.5)
    c = Vector(((x0 + x1) / 2, 0, (z0 + z1) / 2))
    richting = Vector((0, math.cos(el), -math.sin(el)))
    cam.location = c - richting * 1.0
    cam.rotation_euler = richting.to_track_quat('-Z', 'Y').to_euler()
    info[naam] = {'breedte_m': bw, 'hoogte_m': bh, 'voet_m': z0, 'px': [sc.render.resolution_x, HOOGTE_PX]}

    # pas 1: basis
    ob.data.materials.clear(); ob.data.materials.append(basis)
    zon.hide_render = False; vul.hide_render = False; zonlicht.hide_render = True
    wsterk.default_value = 1.0
    for l in achter:
        l.hide_render = True
    sc.cycles.samples = SAMPLES
    sc.render.filepath = os.path.join(UIT, f'rots-{naam}-basis.png')
    bpy.ops.render.render(write_still=True)
    # pas 2: gloed (achterlicht + ribben)
    ob.data.materials.clear(); ob.data.materials.append(gloed)
    zon.hide_render = True; vul.hide_render = True
    for l in achter:
        l.hide_render = False
    sc.cycles.samples = max(32, SAMPLES // 2)
    wsterk.default_value = 0.0
    sc.render.filepath = os.path.join(UIT, f'rots-{naam}-gloed.png')
    bpy.ops.render.render(write_still=True)
    # pas 3 (v2): zon, warm tegenlicht van de lage zon achter de rotsen, op
    # het echte gesteente; grijs opgeslagen, de site kleurt het in de lucht
    ob.data.materials.clear(); ob.data.materials.append(basis)
    for l in achter:
        l.hide_render = True
    zonlicht.hide_render = False
    zonlicht.rotation_euler = (-ZON_ACHTER[naam]).to_track_quat('-Z', 'Y').to_euler()
    zonlicht.data.color = (1, 1, 1)
    sc.cycles.samples = max(32, SAMPLES // 2)
    sc.render.filepath = os.path.join(UIT, f'rots-{naam}-zon.png')
    bpy.ops.render.render(write_still=True)
    zonlicht.hide_render = True

with open(os.path.join(UIT, 'rotsen.json'), 'w') as fh:
    json.dump(info, fh, indent=1)
print('ROTSEN', json.dumps(info))
