"""Rotsen voor de AURELIS 3D-sectie (05-12), in Cycles.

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

LINKS = [
    # x, y, breedte, diepte, hoogte, leun-x, leun-y, draai, kop, zaad
    (0.000, 0.000, 0.095, 0.075, 0.245, -0.06, 0.00, 0.25, 'spits', 1),
    (-0.070, 0.025, 0.075, 0.060, 0.175, -0.22, 0.03, 0.6, 'schuin', 3),
    (0.062, -0.012, 0.062, 0.055, 0.150, 0.16, 0.00, -0.35, 'spits', 2),
    (0.005, -0.045, 0.110, 0.045, 0.060, 0.00, 0.00, 0.08, 'schuin', 5),
    (0.105, 0.010, 0.040, 0.040, 0.085, 0.30, 0.00, 0.10, 'spits', 4),
    (-0.120, 0.000, 0.050, 0.045, 0.095, -0.30, 0.00, 0.30, 'spits', 6),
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
    for _ in range(10):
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
    d1.strength = 0.004
    d1.texture_coords = 'GLOBAL'
    d2 = ob.modifiers.new('korrel', 'DISPLACE')
    d2.texture = tex('korrel', 'VORONOI', 0.006)
    d2.strength = 0.0005
    d2.texture_coords = 'GLOBAL'
    for f in ob.data.polygons:
        f.use_smooth = False
    return ob


# ---------------------------------------------------------------- materialen
def rots_materiaal():
    m = bpy.data.materials.new('Rots')
    m.use_nodes = True
    nt = m.node_tree
    N = nt.nodes
    L = nt.links
    bsdf = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    co = N.new('ShaderNodeTexCoord')
    ruis = N.new('ShaderNodeTexNoise'); ruis.inputs['Scale'].default_value = 60.0
    ruis.inputs['Detail'].default_value = 6.0
    L.new(co.outputs['Object'], ruis.inputs['Vector'])
    kl = N.new('ShaderNodeValToRGB')
    kl.color_ramp.elements[0].color = (0.006, 0.006, 0.007, 1)
    kl.color_ramp.elements[1].color = (0.045, 0.042, 0.046, 1)
    L.new(ruis.outputs['Fac'], kl.inputs['Fac'])
    L.new(kl.outputs['Color'], bsdf.inputs['Base Color'])
    ru = N.new('ShaderNodeMapRange')
    ru.inputs['To Min'].default_value = 0.12
    ru.inputs['To Max'].default_value = 0.5
    L.new(ruis.outputs['Fac'], ru.inputs['Value'])
    L.new(ru.outputs['Result'], bsdf.inputs['Roughness'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.25
    bump.inputs['Distance'].default_value = 0.0005
    L.new(ruis.outputs['Fac'], bump.inputs['Height'])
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
for naam, lijst in (('links', LINKS), ('rechts', RECHTS)):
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
    zon.hide_render = False; vul.hide_render = False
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
    sc.render.filepath = os.path.join(UIT, f'rots-{naam}-gloed.png')
    bpy.ops.render.render(write_still=True)

with open(os.path.join(UIT, 'rotsen.json'), 'w') as fh:
    json.dump(info, fh, indent=1)
print('ROTSEN', json.dumps(info))
