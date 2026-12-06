"""Rotsen voor de AURELIS 3D-sectie, in Cycles. v3 (05-12, sectie v11):
kristalgroepen naar Serhats item sheet "AURELIS crystal rocks" (zeshoekige
prisma's met scherpe punten uit een kristallijne voet, interne breuklijnen,
witte ribben); neutraal grijs gerenderd, de site kleurt ze per colorway.
Dezelfde drie passen en partijen als v2. Hieronder de v2-toelichting.

v2 (05-12; sectie v5):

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

# (v3, 05-12) Kristalgroepen naar Serhats item sheet "AURELIS crystal rocks":
# zeshoekige prisma's met een scherpe piramidepunt, samen uit een kristallijne
# voet, licht waaierend; hier en daar een gebroken kop of afgesprongen facet.
# Kristal: x, y, straal, hoogte, leun-x (graden), leun-y, draai, punt (deel van
# de hoogte; 0 = gebroken vlakke kop), zaad
LINKS = [
    (0.000, 0.004, 0.030, 0.205, -5, 3, 0.2, 0.30, 1),
    (-0.044, 0.016, 0.024, 0.160, -19, 4, 0.9, 0.34, 2),
    (0.040, 0.010, 0.022, 0.135, 16, 2, 0.5, 0.36, 3),
    (-0.020, 0.034, 0.020, 0.170, -10, 10, 0.1, 0.32, 4),
    (-0.092, 0.012, 0.017, 0.092, -33, 0, 0.7, 0.38, 5),
    (0.084, 0.006, 0.015, 0.078, 30, 0, 0.3, 0.40, 6),
    (0.020, -0.030, 0.014, 0.060, 12, -14, 0.8, 0.0, 7),
    (-0.060, -0.022, 0.012, 0.050, -24, -12, 0.4, 0.42, 8),
    (0.120, 0.000, 0.011, 0.040, 42, 0, 0.2, 0.45, 9),
]
LINKS_VOET = (0.0, 0.0, 0.25, 0.07, 0.034, 31)
RECHTS = [
    (0.004, 0.006, 0.046, 0.112, 4, 3, 0.4, 0.26, 11),
    (-0.062, 0.010, 0.021, 0.132, -27, 3, 0.1, 0.40, 12),
    (0.060, 0.014, 0.032, 0.090, 13, 5, 0.8, 0.30, 13),
    (0.110, 0.004, 0.017, 0.052, 31, 0, 0.6, 0.42, 14),
    (-0.112, 0.000, 0.015, 0.044, -40, 0, 0.3, 0.0, 15),
    (0.030, -0.030, 0.016, 0.046, 9, -12, 0.2, 0.40, 16),
    (-0.030, -0.024, 0.014, 0.038, -15, -10, 0.9, 0.44, 17),
    (0.140, 0.010, 0.011, 0.030, 46, 0, 0.5, 0.45, 18),
]
RECHTS_VOET = (0.0, 0.0, 0.29, 0.075, 0.03, 32)
VER = [
    (0.000, 0.000, 0.028, 0.100, 3, 0, 0.3, 0.34, 21),
    (-0.060, 0.012, 0.022, 0.072, -15, 2, 0.8, 0.38, 22),
    (0.058, 0.010, 0.020, 0.084, 14, 2, 0.1, 0.36, 23),
    (-0.120, 0.004, 0.018, 0.046, -28, 0, 0.5, 0.0, 24),
    (0.122, -0.004, 0.019, 0.054, 24, 0, 0.6, 0.40, 25),
    (-0.165, 0.000, 0.012, 0.028, -38, 0, 0.2, 0.44, 26),
    (0.168, 0.004, 0.012, 0.032, 36, 0, 0.7, 0.44, 27),
]
VER_VOET = (0.0, 0.0, 0.33, 0.06, 0.022, 33)


def snij(bm, co, no):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=no, clear_outer=True)
    rand = [e for e in bm.edges if e.is_boundary]
    if rand:
        bmesh.ops.holes_fill(bm, edges=rand, sides=0)


def kristal(spec):
    """Eén kristal: onregelmatig zeshoekig prisma met piramidepunt (of een
    gebroken vlakke kop), een paar afgesprongen facetten, dan schuin gezet."""
    x, y, r, h, lx, ly, rot, punt, zaad = spec
    R = random.Random(zaad * 7919)
    bm = bmesh.new()
    n = 6
    a0 = R.uniform(0, math.pi / 3)
    voet = -0.03
    kop = h * (1 - punt) if punt > 0 else h
    onder, boven = [], []
    for i in range(n):
        ang = a0 + i * 2 * math.pi / n + R.uniform(-0.12, 0.12)
        k = R.uniform(0.86, 1.14)
        onder.append(bm.verts.new((math.cos(ang) * r * k, math.sin(ang) * r * k, voet)))
        kt = k * R.uniform(0.86, 0.97)
        boven.append(bm.verts.new((math.cos(ang) * r * kt, math.sin(ang) * r * kt, kop)))
    bm.faces.new(list(reversed(onder)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((onder[i], onder[j], boven[j], boven[i]))
    if punt > 0:
        top = bm.verts.new((R.uniform(-0.25, 0.25) * r, R.uniform(-0.25, 0.25) * r, h))
        for i in range(n):
            bm.faces.new((boven[i], boven[(i + 1) % n], top))
    else:
        bm.faces.new(boven)
        # gebroken kop: een schuine breuk door de top
        ang = R.uniform(0, 2 * math.pi)
        no = Vector((math.cos(ang) * 0.8, math.sin(ang) * 0.8, 1.0)).normalized()
        snij(bm, Vector((0, 0, kop * R.uniform(0.9, 0.97))), no)
    # afgesprongen facetten langs de zijkant en de punt
    for _ in range(R.randint(2, 4)):
        ang = R.uniform(0, 2 * math.pi)
        no = Vector((math.cos(ang), math.sin(ang), R.uniform(-0.2, 0.9))).normalized()
        co = Vector((0, 0, R.uniform(0.25, 0.9) * h)) + Vector((no.x, no.y, 0)).normalized() * r * R.uniform(0.82, 0.95)
        snij(bm, co, no)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    M = (Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(lx), 4, 'Y')
         @ Matrix.Rotation(math.radians(-ly), 4, 'X') @ Matrix.Rotation(rot, 4, 'Z'))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    me = bpy.data.meshes.new('kristal')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('kristal', me)
    sc.collection.objects.link(ob)
    return ob


def voetrots(spec):
    """Lage kristallijne voet waar de kristallen uit groeien (C3 basisrots)."""
    x, y, w, d, h, zaad = spec
    R = random.Random(zaad * 7919)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(w, d, h + 0.03), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(x, y, (h + 0.03) / 2 - 0.03), verts=bm.verts)
    for _ in range(16):
        ang = R.uniform(0, 2 * math.pi)
        no = Vector((math.cos(ang) * R.uniform(0.6, 1.0), math.sin(ang), R.uniform(0.35, 1.4))).normalized()
        co = Vector((x + R.uniform(-0.4, 0.4) * w, y, h * R.uniform(0.45, 0.95)))
        snij(bm, co, no)
    me = bpy.data.meshes.new('voet')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('voet', me)
    sc.collection.objects.link(ob)
    return ob


def tex(naam, soort, schaal):
    t = bpy.data.textures.new(naam, soort)
    t.noise_scale = schaal
    return t


def partij(naam, lijst, voet):
    obs = [kristal(s) for s in lijst] + [voetrots(voet)]
    with bpy.context.temp_override(active_object=obs[0], selected_editable_objects=obs,
                                   selected_objects=obs):
        bpy.ops.object.join()
    ob = obs[0]
    ob.name = naam
    # (v3) scherpe facetten, alleen een fijne afronding op de ribben zodat ze
    # het licht vangen (witte randen zoals op het item sheet)
    bv = ob.modifiers.new('rib', 'BEVEL')
    bv.width = 0.0007
    bv.segments = 2
    bv.limit_method = 'ANGLE'
    for f in ob.data.polygons:
        f.use_smooth = False
    return ob


# ---------------------------------------------------------------- materialen
def rots_materiaal():
    """(v3) Kristal, neutraal grijs gerenderd: de site kleurt het (rocks.js).
    Ondoorzichtig maar met licht 'binnenin': gepolijste facetten (lage
    ruwheid, hoge spiegeling) plus emissie die de doorschijnendheid nabootst:
    sterker naar de randen van elk vlak (facing), naar boven toe, en in een net
    van interne breuklijnen en wolkjes (interne structuur op het item sheet)."""
    m = bpy.data.materials.new('Kristal')
    m.use_nodes = True
    nt = m.node_tree
    N = nt.nodes
    L = nt.links
    bsdf = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (0.014, 0.014, 0.015, 1)
    bsdf.inputs['Roughness'].default_value = 0.05
    bsdf.inputs['IOR'].default_value = 1.7
    bsdf.inputs['Coat Weight'].default_value = 0.35
    bsdf.inputs['Coat Roughness'].default_value = 0.03
    co = N.new('ShaderNodeTexCoord')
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
    # facing: licht dat langs de dunne randen van elk facet doorschijnt
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.4
    rand = math_('POWER', bereik(lw.outputs['Facing'], 0.35, 1.0), 1.8)
    # hoogte: de voet donker, de toppen lichter
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(co.outputs['Object'], sep.inputs['Vector'])
    hoog = bereik(sep.outputs['Z'], -0.01, 0.17, 0.15, 1.0)
    # interne breuklijnen: vervormde Voronoi-randen
    wv = N.new('ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 22.0
    L.new(co.outputs['Object'], wv.inputs['Vector'])
    vm = N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'
    vm.inputs[1].default_value = (0.05, 0.05, 0.05)
    L.new(wv.outputs['Color'], vm.inputs[0]); L.new(co.outputs['Object'], vm.inputs[2])
    vor = N.new('ShaderNodeTexVoronoi'); vor.feature = 'DISTANCE_TO_EDGE'
    vor.inputs['Scale'].default_value = 34.0
    L.new(vm.outputs['Vector'], vor.inputs['Vector'])
    breuk = bereik(vor.outputs['Distance'], 0.011, 0.0)
    vlek = N.new('ShaderNodeTexNoise'); vlek.inputs['Scale'].default_value = 11.0
    L.new(co.outputs['Object'], vlek.inputs['Vector'])
    breuk = math_('MULTIPLY', breuk, bereik(vlek.outputs['Fac'], 0.53, 0.66), True)
    # wolkjes binnenin (insluitsels), zacht
    wolk = N.new('ShaderNodeTexNoise'); wolk.inputs['Scale'].default_value = 48.0
    wolk.inputs['Detail'].default_value = 6.0
    L.new(co.outputs['Object'], wolk.inputs['Vector'])
    wolkf = bereik(wolk.outputs['Fac'], 0.45, 0.75)
    binnen = math_('ADD', math_('MULTIPLY', rand, 0.42), math_('MULTIPLY', wolkf, 0.025))
    binnen = math_('ADD', binnen, math_('MULTIPLY', breuk, 0.5))
    binnen = math_('MULTIPLY', binnen, hoog)
    binnen = math_('ADD', binnen, 0.012)
    bsdf.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    L.new(binnen, bsdf.inputs['Emission Strength'])
    # fijne krasjes op het oppervlak (micro-scratches)
    kr = N.new('ShaderNodeTexNoise'); kr.inputs['Scale'].default_value = 900.0
    L.new(co.outputs['Object'], kr.inputs['Vector'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.08
    bump.inputs['Distance'].default_value = 0.0002
    L.new(kr.outputs['Fac'], bump.inputs['Height'])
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
    bev.inputs['Radius'].default_value = 0.0012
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
GROEPEN = [g for g in (('links', LINKS, LINKS_VOET), ('rechts', RECHTS, RECHTS_VOET), ('ver', VER, VER_VOET)) if not os.environ.get('ROTS') or g[0] in os.environ['ROTS'].split(',')]
for naam, lijst, voetspec in GROEPEN:
    for o in list(sc.objects):
        if o.type == 'MESH':
            bpy.data.objects.remove(o, do_unlink=True)
    ob = partij(naam, lijst, voetspec)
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
