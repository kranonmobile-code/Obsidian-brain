"""Rotsen voor de AURELIS 3D-sectie, in Cycles. v4 (06-12, sectie v12).

Serhat (06-12) over v3: "de kristallen rotsen zijn te rechtvormig en niet
abstract, rotsig genoeg, ziet geen textuur en vorm erin, alsook materiaal niet
echt zichtbaar, maak ze cooler". v3 waren nette zeshoekige zuilen met een
piramidepunt, bijna zwart en zonder oppervlak. v4 is een rotspartij waar
kristal doorheen breekt:
  - gesteente: hoekige blokken en een rotsnaald, veelvuldig gebroken en licht
    gedeukt (geen vlak is perfect vlak); in de shader gelaagdheid, barsten,
    korrel, verweerde vlekken en glinsterende spikkels;
  - kristal: scherven met 4 tot 7 ongelijke zijden, versmallend en licht
    geknikt, met een scheve punt, een beitelkop of een breukvlak, afgesprongen
    hoeken en dwarse groeistrepen; plus een korst kleine kristalletjes op de
    rots (druzy);
  - materiaal: de basispas toont gepolijst kristal en ruw gesteente; de gloedpas
    is het binnenste van het kristal (sluiers, breukvlakken, groeizones, randen,
    fellere toppen) plus dunne aders in de rots. De site kleurt die gloed in de
    colorway; de rots blijft steen.

Drie passen per partij (orthografisch, camera 4,5 graden omlaag zoals op de site):
  basis  RGBA, neutraal: zon linksboven, vulling, strijklicht, warme horizonband
  gloed  grijs: binnenlicht van het kristal en de aders, plus achterlicht
  zon    grijs: tegenlicht van de lage zon achter de partij, zonder binnenlicht

  blender -b --factory-startup --python rocks_render.py -- <uitmap> [hoogte_px] [samples]
  (omgeving ROTS=links,rechts,ver beperkt de partijen)

Geschiedenis: v3 (05-12, sectie v11) zeshoekige prisma's naar het item sheet;
v2 (05-12, sectie v5) gebroken obsidiaanscherven met de drie passen. Terug naar
v3: dit bestand uit commit 7b5db2d.
"""
import bpy, bmesh, math, random, sys, os, json
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree

a = sys.argv[sys.argv.index('--') + 1:]
UIT = os.path.abspath(a[0])
os.makedirs(UIT, exist_ok=True)
HOOGTE_PX = int(a[1]) if len(a) > 1 else 1280
SAMPLES = int(a[2]) if len(a) > 2 else 128

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# Blender: X rechts, Y van de camera af, Z omhoog. Site: x, y omhoog, z naar de camera.
ZON = Vector((-0.78, -0.18, 0.6)).normalized()     # site SUN_DIR omgezet
ZON_ACHTER = {                                     # richting NAAR de lage zon, per partij
    'links': Vector((1.0, 0.55, 0.14)).normalized(),
    'rechts': Vector((-1.0, 0.55, 0.14)).normalized(),
    'ver': Vector((0.3, 1.0, 0.1)).normalized(),
}
GROND = -0.03

# ------------------------------------------------------------------ partijen
# Blok (gesteente): x, y, breedte, diepte, hoogte, zaad; een smalle hoge blok
# wordt een rotsnaald.
# Kristal: x, y, straal, hoogte, leun-x (graden, + = naar rechts), leun-y
# (+ = van de camera af), draai, kop, zaad. Kop: 'punt' (scheve punt),
# 'beitel' (twee of drie steile vlakken), 'breuk' (schuin breukvlak).
# links: de site toont de linker 57,5 % (ROCK_PLACE), daar staat de hoofdgroep;
# rechts daarvan een lage staart die in de knip wegvalt.
LINKS = dict(
    blokken=[(-0.080, 0.012, 0.125, 0.080, 0.070, 101), (-0.020, 0.024, 0.095, 0.070, 0.052, 102),
             (0.060, 0.004, 0.120, 0.060, 0.028, 103), (-0.132, 0.000, 0.050, 0.050, 0.032, 104),
             (-0.112, 0.030, 0.036, 0.036, 0.118, 105), (0.010, -0.018, 0.050, 0.040, 0.030, 106)],
    kristallen=[(-0.050, 0.010, 0.019, 0.178, -7, 4, 0.3, 'punt', 1),
                (-0.030, 0.022, 0.016, 0.150, 11, 6, 1.1, 'beitel', 2),
                (-0.074, 0.004, 0.015, 0.126, -23, 2, 2.0, 'punt', 3),
                (-0.014, -0.010, 0.012, 0.104, 22, -8, 0.6, 'breuk', 4),
                (-0.094, 0.020, 0.011, 0.088, -37, 6, 2.6, 'punt', 5),
                (-0.056, -0.022, 0.010, 0.070, -5, -18, 1.7, 'beitel', 6),
                (0.004, 0.016, 0.010, 0.076, 33, 4, 0.9, 'punt', 7),
                (-0.126, 0.002, 0.008, 0.052, -46, 0, 0.2, 'punt', 8),
                (0.068, 0.000, 0.009, 0.050, 21, 0, 1.4, 'punt', 9),
                (0.090, 0.010, 0.007, 0.034, 41, 0, 0.5, 'beitel', 10)],
    druzy=80, zaad=11)
# rechts: de site toont 30,5-100 %, dus de hoofdgroep rechts van het midden
RECHTS = dict(
    blokken=[(0.040, 0.012, 0.160, 0.080, 0.058, 201), (0.112, 0.000, 0.080, 0.060, 0.044, 202),
             (-0.082, 0.000, 0.120, 0.050, 0.024, 203), (0.004, 0.032, 0.070, 0.050, 0.080, 204),
             (0.150, 0.010, 0.040, 0.040, 0.020, 205), (0.078, 0.030, 0.030, 0.030, 0.098, 206)],
    kristallen=[(0.030, 0.010, 0.025, 0.124, 6, 3, 0.4, 'punt', 11),
                (0.064, 0.016, 0.018, 0.100, 18, 5, 1.6, 'beitel', 12),
                (-0.004, 0.006, 0.015, 0.090, -16, 3, 2.3, 'punt', 13),
                (0.094, 0.000, 0.013, 0.070, 30, 0, 0.8, 'breuk', 14),
                (0.010, -0.020, 0.011, 0.056, -4, -16, 1.2, 'punt', 15),
                (0.124, 0.010, 0.010, 0.050, 42, 4, 2.9, 'punt', 16),
                (-0.034, 0.000, 0.010, 0.046, -30, 0, 0.1, 'beitel', 17),
                (0.140, 0.000, 0.007, 0.030, 52, 0, 1.9, 'punt', 18),
                (0.046, -0.024, 0.008, 0.040, 12, -20, 0.7, 'punt', 19)],
    druzy=70, zaad=21)
# ver: de site toont het midden (knip 25-73 %)
VER = dict(
    blokken=[(-0.030, 0.010, 0.110, 0.060, 0.050, 301), (0.045, 0.014, 0.100, 0.050, 0.036, 307), (-0.100, 0.000, 0.120, 0.050, 0.030, 302),
             (0.100, 0.000, 0.120, 0.050, 0.034, 303), (-0.170, 0.000, 0.050, 0.040, 0.016, 304),
             (0.170, 0.000, 0.050, 0.040, 0.018, 305), (-0.040, 0.020, 0.030, 0.030, 0.070, 306)],
    kristallen=[(0.000, 0.010, 0.016, 0.100, 4, 0, 0.5, 'punt', 21),
                (-0.034, 0.010, 0.013, 0.080, -14, 0, 1.3, 'beitel', 22),
                (0.040, 0.010, 0.012, 0.075, 15, 0, 2.2, 'punt', 23),
                (-0.074, 0.000, 0.010, 0.055, -25, 0, 0.9, 'punt', 24),
                (0.080, 0.000, 0.011, 0.060, 22, 0, 1.8, 'breuk', 25),
                (0.020, -0.015, 0.009, 0.045, 8, -10, 2.7, 'punt', 26),
                (-0.120, 0.000, 0.007, 0.030, -35, 0, 0.3, 'punt', 27),
                (0.130, 0.000, 0.007, 0.035, 30, 0, 1.1, 'punt', 28)],
    druzy=45, zaad=31)


# ------------------------------------------------------------------ geometrie
def snij(bm, co, no):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=no, clear_outer=True)
    rand = [e for e in bm.edges if e.is_boundary]
    if rand:
        bmesh.ops.holes_fill(bm, edges=rand, sides=0)


def object_uit(bm, naam, mat):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(naam)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(naam, me)
    sc.collection.objects.link(ob)
    me.materials.append(mat)
    return ob


def toepassen(ob, mat):
    """Modifiers inbakken (join neemt alleen die van het actieve object mee)."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear()
    ob.data = me
    if not me.materials:
        me.materials.append(mat)


def scherf_bm(R, r, h, soort, schilfers=True):
    """Kristalscherf rond de z-as, voet op z=0: ongelijke doorsnede, versmallend,
    licht geknikt, kop volgens soort, afgesprongen hoeken."""
    bm = bmesh.new()
    n = R.choice((4, 5, 5, 6, 6, 7, 8))
    a0 = R.uniform(0, 2 * math.pi)
    plat = R.uniform(0.55, 1.0)
    pa = R.uniform(0, math.pi)
    rk = [R.uniform(0.6, 1.4) for _ in range(n)]
    hoeken = [a0 + i * 2 * math.pi / n + R.uniform(-0.28, 0.28) for i in range(n)]
    punt = R.uniform(0.18, 0.42) if soort == 'punt' else 0.0
    kop = h * (1 - punt)
    zm = h * R.uniform(0.35, 0.55)
    # (v5) vijf ringen met een eigen zijwaartse verschuiving en omvang: de scherf
    # knikt, zwelt en versmalt onregelmatig in plaats van een rechte prisma te zijn
    ox1, oy1 = R.gauss(0, 0.16) * r, R.gauss(0, 0.16) * r
    ringen = [(0.0, 1.0, (0.0, 0.0)),
              (h * R.uniform(0.18, 0.28), R.uniform(0.9, 1.2), (ox1 * 0.5, oy1 * 0.5)),
              (zm, R.uniform(0.7, 1.05), (ox1 * 1.4 + R.gauss(0, 0.1) * r, oy1 * 1.4 + R.gauss(0, 0.1) * r)),
              (h * R.uniform(0.66, 0.8), R.uniform(0.55, 0.95), (R.gauss(0, 0.28) * r, R.gauss(0, 0.28) * r)),
              (kop, R.uniform(0.35, 0.8), (R.gauss(0, 0.34) * r, R.gauss(0, 0.34) * r))]
    cp, sp = math.cos(pa), math.sin(pa)
    lagen = []
    for z, k, (ox, oy) in ringen:
        laag = []
        for i in range(n):
            ang = hoeken[i] + R.uniform(-0.05, 0.05)
            x, y = math.cos(ang) * r * rk[i] * k, math.sin(ang) * r * rk[i] * k
            u, v = x * cp + y * sp, -x * sp + y * cp          # naar de platte as
            u *= plat
            x, y = u * cp - v * sp, u * sp + v * cp
            laag.append(bm.verts.new((x + ox, y + oy, z)))
        lagen.append(laag)
    bm.faces.new(list(reversed(lagen[0])))
    for l0, l1 in zip(lagen, lagen[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((l0[i], l0[j], l1[j], l1[i]))
    top = lagen[-1]
    ox, oy = ringen[-1][2]
    if soort == 'punt':
        tip = bm.verts.new((ox + R.uniform(-0.45, 0.45) * r, oy + R.uniform(-0.45, 0.45) * r, h))
        for i in range(n):
            bm.faces.new((top[i], top[(i + 1) % n], tip))
    else:
        bm.faces.new(top)
        if soort == 'beitel':
            k = R.choice((2, 2, 3))
            ang = R.uniform(0, 2 * math.pi)
            for t in range(k):
                ag = ang + t * 2 * math.pi / k + R.uniform(-0.35, 0.35)
                no = Vector((math.cos(ag), math.sin(ag), R.uniform(0.45, 0.9))).normalized()
                co = Vector((ox + math.cos(ag) * r * R.uniform(-0.1, 0.25),
                             oy + math.sin(ag) * r * R.uniform(-0.1, 0.25),
                             kop - h * R.uniform(0.04, 0.12)))
                snij(bm, co, no)
        else:
            ang = R.uniform(0, 2 * math.pi)
            no = Vector((math.cos(ang) * 0.9, math.sin(ang) * 0.9, 1.0)).normalized()
            snij(bm, Vector((ox, oy, kop * R.uniform(0.86, 0.95))), no)
    if schilfers:
        # afgesprongen hoeken: een hoekpunt afschuinen geeft een klein facet,
        # alleen daar (een vlak door de hele scherf zou de punt afsnijden)
        kand = [v for v in bm.verts if 0.22 * h < v.co.z < 0.98 * h]
        R.shuffle(kand)
        gekozen = []
        for v in kand:
            if len(gekozen) >= R.randint(3, 6):
                break
            if all((v.co - g.co).length > r * 0.7 for g in gekozen):
                gekozen.append(v)
        for v in gekozen:
            if v.is_valid:
                bmesh.ops.bevel(bm, geom=[v], offset=r * R.uniform(0.18, 0.45), offset_type='OFFSET',
                                segments=1, profile=0.5, affect='VERTICES', clamp_overlap=True)
    return bm


def kristal(spec, mat):
    x, y, r, h, lx, ly, rot, soort, zaad = spec
    R = random.Random(zaad * 7919)
    bm = scherf_bm(R, r, h - GROND, soort)
    M = (Matrix.Translation((x, y, GROND)) @ Matrix.Rotation(math.radians(lx), 4, 'Y')
         @ Matrix.Rotation(math.radians(-ly), 4, 'X') @ Matrix.Rotation(rot, 4, 'Z'))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    return object_uit(bm, 'kristal', mat)


def blok(spec, mat):
    """Hoekig gesteente: een halve, afgeplatte bol, veelvuldig gebroken, daarna
    fijner verdeeld en licht gedeukt zodat geen vlak perfect vlak is."""
    x, y, w, d, h, zaad = spec
    R = random.Random(zaad * 7919)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    hh = h - GROND
    bmesh.ops.scale(bm, vec=(w / 2, d / 2, hh), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(x, y, GROND), verts=bm.verts)
    naald = h > 1.6 * w
    ax = Vector((w / 2, d / 2, hh))
    for i in range(R.randint(34, 46)):
        ang = R.uniform(0, 2 * math.pi)
        if naald:                     # facetkegel: schuine zijvlakken naar een top
            up, diep = R.uniform(0.15, 0.7), R.uniform(0.5, 0.85)
        elif i % 2:                   # klifwand: bijna verticaal
            up, diep = R.uniform(-0.15, 0.3), R.uniform(0.62, 0.92)
        else:                         # schuin topvlak
            up, diep = R.uniform(0.6, 2.2), R.uniform(0.58, 0.9)
        no = Vector((math.cos(ang), math.sin(ang), up)).normalized()
        steun = math.sqrt((ax.x * no.x) ** 2 + (ax.y * no.y) ** 2 + (ax.z * no.z) ** 2)
        snij(bm, Vector((x, y, GROND)) + no * steun * diep, no)
    snij(bm, Vector((0, 0, GROND)), Vector((0, 0, -1)))
    ob = object_uit(bm, 'blok', mat)
    sd = ob.modifiers.new('fijn', 'SUBSURF')
    sd.subdivision_type = 'SIMPLE'
    sd.levels = sd.render_levels = 2
    toepassen(ob, mat)
    s = Vector((R.uniform(0, 50), R.uniform(0, 50), R.uniform(0, 50)))
    for v in ob.data.vertices:
        p = v.co.copy()
        if p.z < GROND + 0.002:
            continue
        dd = (noise.fractal(p * 55 + s, 1.0, 2.0, 4) * 0.0024 + noise.noise(p * 16 + s) * 0.0032
              + noise.noise(p * 6 + s) * 0.0045)
        v.co = p + v.normal * dd
    return ob


def druzy(rots_obs, aantal, x0, x1, zaad, mat):
    """Een korst kleine kristalletjes, in plekken, op de bovenkant van het gesteente."""
    R = random.Random(zaad * 104729)
    vs, fs = [], []
    for ob in rots_obs:
        o = len(vs)
        vs += [v.co.copy() for v in ob.data.vertices]
        fs += [[o + i for i in p.vertices] for p in ob.data.polygons]
    bvh = BVHTree.FromPolygons(vs, fs)
    s = Vector((zaad * 3.1, zaad * 1.7, 0.0))
    obs = []
    pogingen = 0
    while len(obs) < aantal and pogingen < aantal * 20:
        pogingen += 1
        p0 = Vector((R.uniform(x0, x1), R.uniform(-0.03, 0.045), 0.5))
        pos, nrm, _, _ = bvh.ray_cast(p0, Vector((0, 0, -1)))
        if pos is None or nrm.z < 0.35 or pos.z < GROND + 0.008:
            continue
        if noise.noise(pos * 22 + s) < 0.05:
            continue
        h = R.uniform(0.005, 0.018) * (1.7 if R.random() < 0.12 else 1.0)
        bm = scherf_bm(R, h * R.uniform(0.16, 0.28), h, 'punt' if R.random() < 0.8 else 'beitel', schilfers=False)
        as_ = (nrm * 0.55 + Vector((0, 0, 1)) * 0.45 + Vector((R.gauss(0, 0.35), R.gauss(0, 0.2), 0))).normalized()
        q = Vector((0, 0, 1)).rotation_difference(as_).to_matrix().to_4x4()
        M = Matrix.Translation(pos - as_ * h * 0.3) @ q @ Matrix.Rotation(R.uniform(0, 6.3), 4, 'Z')
        bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
        obs.append(object_uit(bm, 'druzy', mat))
    return obs


def partij(naam, spec, matK, matR):
    rots = [blok(b, matR) for b in spec['blokken']]
    x0 = min(b[0] - b[2] / 2 for b in spec['blokken'])
    x1 = max(b[0] + b[2] / 2 for b in spec['blokken'])
    # (v5) Serhat: "te glad en recht, meer structuur en uitsteeksels". Per kristal
    # twee satellieten aan de voet in sterke hoeken, en een rij rotsstekels
    # (dunne, scheve rotsnaalden) langs de rand van de partij
    Rx = random.Random(spec['zaad'] * 31)
    ext = []
    for k in spec['kristallen']:
        for t in range(3):
            ext.append((k[0] + Rx.uniform(-0.016, 0.016), k[1] + Rx.uniform(-0.012, 0.012),
                        k[2] * Rx.uniform(0.38, 0.6), k[3] * Rx.uniform(0.22, 0.42),
                        Rx.choice((-1, 1)) * Rx.uniform(28, 62), Rx.uniform(-30, 30),
                        Rx.uniform(0, 6.28), Rx.choice(('punt', 'punt', 'breuk', 'beitel')),
                        100 + len(ext) + spec['zaad']))
    kr = [kristal(k, matK) for k in list(spec['kristallen']) + ext]
    stekels = []
    for i in range(13):
        sx = Rx.uniform(min(b[0] - b[2] / 2 for b in spec['blokken']), max(b[0] + b[2] / 2 for b in spec['blokken']))
        sw = Rx.uniform(0.011, 0.024)
        stekels.append((sx, Rx.uniform(-0.012, 0.03), sw, sw * Rx.uniform(0.6, 1.0),
                        Rx.uniform(0.045, 0.105), 400 + i + spec['zaad']))
    rots += [blok(b, matR) for b in stekels]
    for ob in kr:
        bv = ob.modifiers.new('rib', 'BEVEL')       # fijne ribben die licht vangen
        bv.width = 0.0006
        bv.segments = 2
        bv.limit_method = 'ANGLE'
        toepassen(ob, matK)
    dr = druzy(rots, spec['druzy'], x0, x1, spec['zaad'], matK)
    obs = rots + kr + dr
    with bpy.context.temp_override(active_object=obs[0], selected_editable_objects=obs,
                                   selected_objects=obs):
        bpy.ops.object.join()
    ob = obs[0]
    ob.name = naam
    for f in ob.data.polygons:
        f.use_smooth = False
    print('PARTIJ', naam, 'rots', len(rots), 'kristal', len(kr), 'druzy', len(dr),
          'vlakken', len(ob.data.polygons))
    return ob


# ------------------------------------------------------------------ materialen
class Bouw:
    def __init__(self, naam):
        self.m = bpy.data.materials.new(naam)
        self.m.use_nodes = True
        self.N = self.m.node_tree.nodes
        self.L = self.m.node_tree.links
        self.bsdf = next(n for n in self.N if n.type == 'BSDF_PRINCIPLED')
        self.co = self.N.new('ShaderNodeTexCoord').outputs['Object']

    def link(self, a, b):
        self.L.new(a, b)

    def math(self, op, a, b=0.0, clamp=False):
        n = self.N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate((a, b)):
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            else:
                self.L.new(x, n.inputs[i])
        return n.outputs[0]

    def bereik(self, x, a, b, c=0.0, d=1.0):
        n = self.N.new('ShaderNodeMapRange')
        n.inputs['From Min'].default_value = a; n.inputs['From Max'].default_value = b
        n.inputs['To Min'].default_value = c; n.inputs['To Max'].default_value = d
        self.L.new(x, n.inputs['Value'])
        return n.outputs['Result']

    def ruis(self, schaal, detail=2.0, vec=None, ruw=0.5):
        n = self.N.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = schaal
        n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = ruw
        self.L.new(vec if vec is not None else self.co, n.inputs['Vector'])
        return n

    def vervormd(self, schaal, sterkte):
        w = self.ruis(schaal, 2.0)
        vm = self.N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'
        vm.inputs[1].default_value = (sterkte, sterkte, sterkte)
        self.L.new(w.outputs['Color'], vm.inputs[0]); self.L.new(self.co, vm.inputs[2])
        return vm.outputs['Vector']

    def voronoi(self, schaal, feature='DISTANCE_TO_EDGE', vec=None):
        n = self.N.new('ShaderNodeTexVoronoi'); n.feature = feature
        n.inputs['Scale'].default_value = schaal
        self.L.new(vec if vec is not None else self.co, n.inputs['Vector'])
        return n

    def banden(self, schaal, vervorming, vec=None):
        n = self.N.new('ShaderNodeTexWave'); n.wave_type = 'BANDS'; n.bands_direction = 'Z'
        n.inputs['Scale'].default_value = schaal
        n.inputs['Distortion'].default_value = vervorming
        n.inputs['Detail'].default_value = 3.0
        self.L.new(vec if vec is not None else self.co, n.inputs['Vector'])
        return n

    def hoogte(self, a, b, c=0.0, d=1.0):
        sep = self.N.new('ShaderNodeSeparateXYZ'); self.L.new(self.co, sep.inputs['Vector'])
        return self.bereik(sep.outputs['Z'], a, b, c, d)

    def bump(self, hoogte, sterkte, afstand, normaal=None):
        b = self.N.new('ShaderNodeBump')
        b.inputs['Strength'].default_value = sterkte
        b.inputs['Distance'].default_value = afstand
        self.L.new(hoogte, b.inputs['Height'])
        if normaal is not None:
            self.L.new(normaal, b.inputs['Normal'])
        return b.outputs['Normal']

    def emissie(self, sterkte):
        self.bsdf.inputs['Emission Color'].default_value = (1, 1, 1, 1)
        self.link(sterkte, self.bsdf.inputs['Emission Strength'])

    def emissie_schakelaar(self):
        """Waarde-node die de zonpas op 0 zet (geen binnenlicht in het tegenlicht)."""
        v = self.N.new('ShaderNodeValue'); v.name = 'emis_mul'; v.outputs[0].default_value = 1.0
        return v.outputs[0]


def kristal_structuur(B):
    """Gedeelde binnenstructuur van het kristal (maskers 0-1)."""
    lw = B.N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
    rand = B.math('POWER', B.bereik(lw.outputs['Facing'], 0.3, 1.0), 2.0)
    # breukvlakken: Voronoi-celwanden zijn vlakken, dus op een facet rechte,
    # scherpe lijnen met een zachte schijn eromheen (een vlak dat licht vangt)
    bd = B.voronoi(14.0, vec=B.vervormd(10.0, 0.008)).outputs['Distance']
    plek = B.bereik(B.ruis(7.0).outputs['Fac'], 0.47, 0.6)
    breuk = B.math('MULTIPLY', B.bereik(bd, 0.012, 0.0), plek, True)
    breuk = B.math('ADD', breuk, B.math('MULTIPLY', B.math('MULTIPLY', B.bereik(bd, 0.09, 0.0), plek), 0.3))
    sluier = B.bereik(B.ruis(30.0, 6.0, ruw=0.62).outputs['Fac'], 0.42, 0.78)
    zone = B.bereik(B.banden(38.0, 11.0, vec=B.vervormd(12.0, 0.03)).outputs['Fac'], 0.55, 1.0)
    zone = B.math('MULTIPLY', zone, B.bereik(B.ruis(10.0).outputs['Fac'], 0.45, 0.6), True)
    hoog = B.math('POWER', B.hoogte(GROND, 0.17, 0.0, 1.0), 1.4)
    geo = B.N.new('ShaderNodeNewGeometry')
    bev = B.N.new('ShaderNodeBevel'); bev.samples = 8
    bev.inputs['Radius'].default_value = 0.0011
    dot = B.N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    B.link(geo.outputs['Normal'], dot.inputs[0]); B.link(bev.outputs['Normal'], dot.inputs[1])
    rib = B.bereik(dot.outputs['Value'], 0.985, 0.82)
    return rand, breuk, sluier, zone, hoog, rib


def kristal_basis():
    B = Bouw('K-basis')
    b = B.bsdf
    b.inputs['Base Color'].default_value = (0.03, 0.03, 0.032, 1)
    b.inputs['IOR'].default_value = 1.55
    b.inputs['Coat Weight'].default_value = 0.5
    b.inputs['Coat Roughness'].default_value = 0.02
    B.link(B.bereik(B.ruis(16.0, 3.0).outputs['Fac'], 0.35, 0.7, 0.015, 0.16), b.inputs['Roughness'])
    # dwarse groeistrepen en een lichte golving op de vlakken
    nrm = B.bump(B.banden(220.0, 9.0).outputs['Fac'], 0.03, 0.00015)
    nrm = B.bump(B.ruis(90.0, 4.0).outputs['Fac'], 0.06, 0.0004, nrm)
    B.link(nrm, b.inputs['Normal'])
    rand, breuk, sluier, zone, hoog, rib = kristal_structuur(B)
    e = B.math('ADD', B.math('MULTIPLY', rand, 0.16), B.math('MULTIPLY', breuk, 0.4))
    e = B.math('ADD', e, B.math('MULTIPLY', rib, 0.3))
    e = B.math('MULTIPLY', B.math('ADD', e, 0.012), B.math('ADD', 0.2, B.math('MULTIPLY', hoog, 0.8)))
    B.emissie(B.math('MULTIPLY', e, B.emissie_schakelaar()))
    return B.m


def kristal_gloed():
    """Het binnenste van het kristal; de site kleurt dit in de colorway."""
    B = Bouw('K-gloed')
    b = B.bsdf
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Roughness'].default_value = 0.2
    rand, breuk, sluier, zone, hoog, rib = kristal_structuur(B)
    # donker lichaam aan de voet, oplichtend naar de top; sluiers en zones
    # geven diepte, breukvlakken en ribben het felle licht
    lijf = B.math('ADD', 0.12, B.math('MULTIPLY', hoog, 0.22))
    lijf = B.math('MULTIPLY', lijf, B.math('ADD', 0.6, B.math('MULTIPLY', sluier, 0.7)))
    e = B.math('ADD', lijf, B.math('MULTIPLY', breuk, 1.2))
    e = B.math('ADD', e, B.math('MULTIPLY', rand, 0.5))
    e = B.math('ADD', e, B.math('MULTIPLY', B.math('MULTIPLY', rib, B.math('ADD', 0.35, B.math('MULTIPLY', hoog, 0.65))), 0.6))
    e = B.math('ADD', e, B.math('MULTIPLY', zone, 0.08))
    B.emissie(e)
    return B.m


def rots_basis():
    B = Bouw('R-basis')
    b = B.bsdf
    laag = B.banden(26.0, 7.0, vec=B.vervormd(6.0, 0.02))        # gelaagdheid
    vlek = B.ruis(22.0, 5.0)                                     # verweerde vlekken
    # breuken: grof en fijn, sterk vervormd en maar op een deel van het vlak
    grof = B.bereik(B.voronoi(16.0, vec=B.vervormd(7.0, 0.06)).outputs['Distance'], 0.025, 0.0)
    grof = B.math('MULTIPLY', grof, B.bereik(B.ruis(6.0).outputs['Fac'], 0.5, 0.6), True)
    fijn = B.bereik(B.voronoi(75.0, vec=B.vervormd(40.0, 0.015)).outputs['Distance'], 0.04, 0.0)
    fijn = B.math('MULTIPLY', fijn, B.bereik(B.ruis(13.0).outputs['Fac'], 0.5, 0.62), True)
    barstm = B.math('MAXIMUM', grof, B.math('MULTIPLY', fijn, 0.7))
    korrel = B.ruis(520.0, 6.0, ruw=0.7)                         # korrel
    spm = B.bereik(B.voronoi(900.0, feature='F1').outputs['Color'], 0.955, 0.975)  # mica
    kleur = B.bereik(laag.outputs['Fac'], 0.0, 1.0, 0.01, 0.065)
    kleur = B.math('ADD', kleur, B.bereik(vlek.outputs['Fac'], 0.5, 0.72, 0.0, 0.07))
    kleur = B.math('MULTIPLY', kleur, B.math('SUBTRACT', 1.0, B.math('MULTIPLY', barstm, 0.92)))
    kleur = B.math('MULTIPLY', kleur, B.bereik(korrel.outputs['Fac'], 0.3, 0.7, 0.75, 1.2))
    kleur = B.math('ADD', kleur, B.math('MULTIPLY', spm, 0.5))
    cr = B.N.new('ShaderNodeCombineColor')
    for k in ('Red', 'Green', 'Blue'):
        B.link(kleur, cr.inputs[k])
    B.link(cr.outputs['Color'], b.inputs['Base Color'])
    ruw = B.bereik(vlek.outputs['Fac'], 0.35, 0.7, 0.28, 0.75)
    ruw = B.math('ADD', B.math('MULTIPLY', ruw, B.math('SUBTRACT', 1.0, spm)), B.math('MULTIPLY', spm, 0.12))
    B.link(ruw, b.inputs['Roughness'])
    B.link(spm, b.inputs['Metallic'])
    hgt = B.math('ADD', B.math('MULTIPLY', barstm, -1.0), B.math('MULTIPLY', korrel.outputs['Fac'], 0.3))
    hgt = B.math('ADD', hgt, B.math('MULTIPLY', laag.outputs['Fac'], 0.5))
    hgt = B.math('ADD', hgt, B.math('MULTIPLY', vlek.outputs['Fac'], 0.6))
    B.link(B.bump(hgt, 0.7, 0.0015), b.inputs['Normal'])
    B.emissie_schakelaar()
    return B.m


def rots_gloed():
    """Dunne aders in het gesteente, in plekken: de colorway loopt door de rots."""
    B = Bouw('R-gloed')
    b = B.bsdf
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Roughness'].default_value = 0.8
    b.inputs['Specular IOR Level'].default_value = 0.15
    am = B.bereik(B.voronoi(38.0, vec=B.vervormd(20.0, 0.02)).outputs['Distance'], 0.006, 0.0)
    plek = B.bereik(B.ruis(9.0).outputs['Fac'], 0.56, 0.68)
    B.emissie(B.math('MULTIPLY', B.math('MULTIPLY', am, plek, True), 0.55))
    return B.m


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


# ------------------------------------------------------------------ render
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
# omgeving voor de basispas: donker boven, een warme band op de horizon achter
# de rotsen en een zwak vlak voor; zo spiegelt elk gepolijst vlak iets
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
wramp.color_ramp.elements[0].color = (0.42, 0.17, 0.11, 1)
wramp.color_ramp.elements[1].color = (0.012, 0.012, 0.016, 1)
wramp.color_ramp.elements.new(0.25).color = (0.09, 0.065, 0.065, 1)
WL.new(wz.outputs['Result'], wramp.inputs['Fac'])
wmul = WN.new('ShaderNodeMix'); wmul.data_type = 'RGBA'; wmul.blend_type = 'MULTIPLY'
wmul.inputs['Factor'].default_value = 1.0
WL.new(wramp.outputs['Color'], wmul.inputs['A'])
WL.new(wy.outputs['Result'], wmul.inputs['B'])
wsterk = bg.inputs['Strength']
WL.new(wmul.outputs['Result'], bg.inputs['Color'])

MAT = {'K': (kristal_basis(), kristal_gloed()), 'R': (rots_basis(), rots_gloed())}
cd = bpy.data.cameras.new('cam')
cd.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cd)
sc.collection.objects.link(cam)
sc.camera = cam

zon = licht('zon', 'SUN', ZON, 5.0, kleur=(1.0, 0.9, 0.78))
vul = licht('vul', 'AREA', Vector((0.25, -0.6, 0.15)), 1.6, grootte=0.4, kleur=(0.8, 0.88, 1.0))
strijk = licht('strijk', 'AREA', Vector((-0.5, -0.1, 0.05)), 2.2, grootte=0.15, kleur=(1.0, 0.8, 0.7))
achter = [licht('achter1', 'AREA', Vector((-0.18, 0.35, 0.22)), 6.0, grootte=0.12),
          licht('achter2', 'AREA', Vector((0.2, 0.3, 0.12)), 5.0, grootte=0.1),
          licht('boven', 'AREA', Vector((0.0, 0.1, 0.5)), 3.0, grootte=0.2)]
zonlicht = licht('zonachter', 'SUN', ZON_ACHTER['links'], 12.0, kleur=(1.0, 0.75, 0.55))
zonlicht.data.angle = math.radians(2.5)


def zet_pas(ob, rollen, pas):
    for slot, rol in zip(ob.material_slots, rollen):
        slot.material = MAT[rol][1 if pas == 'gloed' else 0]
    for m, _ in MAT.values():
        m.node_tree.nodes['emis_mul'].outputs[0].default_value = 0.0 if pas == 'zon' else 1.0


info = {}
GROEPEN = [g for g in (('links', LINKS), ('rechts', RECHTS), ('ver', VER))
           if not os.environ.get('ROTS') or g[0] in os.environ['ROTS'].split(',')]
for naam, spec in GROEPEN:
    for o in list(sc.objects):
        if o.type == 'MESH':
            bpy.data.objects.remove(o, do_unlink=True)
    ob = partij(naam, spec, MAT['K'][0], MAT['R'][0])
    rollen = ['K' if s.material.name.startswith('K') else 'R' for s in ob.material_slots]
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
    zet_pas(ob, rollen, 'basis')
    zon.hide_render = vul.hide_render = strijk.hide_render = False
    zonlicht.hide_render = True
    wsterk.default_value = 1.0
    for l in achter:
        l.hide_render = True
    sc.cycles.samples = SAMPLES
    sc.render.filepath = os.path.join(UIT, f'rots-{naam}-basis.png')
    bpy.ops.render.render(write_still=True)
    # pas 2: gloed (binnenlicht van het kristal, aders, achterlicht op de randen)
    zet_pas(ob, rollen, 'gloed')
    zon.hide_render = vul.hide_render = strijk.hide_render = True
    for l in achter:
        l.hide_render = False
    sc.cycles.samples = max(32, SAMPLES // 2)
    wsterk.default_value = 0.0
    sc.render.filepath = os.path.join(UIT, f'rots-{naam}-gloed.png')
    bpy.ops.render.render(write_still=True)
    # pas 3: zon, tegenlicht van de lage zon achter de partij, zonder binnenlicht
    zet_pas(ob, rollen, 'zon')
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
