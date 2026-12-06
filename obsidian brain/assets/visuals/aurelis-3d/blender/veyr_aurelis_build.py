"""veyr_aurelis_build.py - bouwt de AURELIS-tennisarmband procedureel in Blender 5.2.

Draai zo:
  blender -b --factory-startup --python veyr_aurelis_build.py -- <uitmap> [--d 4.0] [--p 1.02] [--lc 3.6] [--n17 38] [--n19 43]

Alle maten staan in d, de steendiameter. Wat gemeten is en wat geschat staat in
de ontwerpbrief (§6); hier staat alleen het principe per onderdeel.

Het lokale frame van een schakel is het contract met three.js:
  oorsprong  = midden van de BUITENZIJDE van de achterplaat
  X          = langs de keten; de scharnierassen liggen op x = +/- p/2, z = 0
  Y          = langs de bandbreedte (evenwijdig aan de scharnieras)
  Z          = naar buiten, de steen in

Alleen gemeten [M] en geschatte [G] geometrie komt in het model. Onzekere
versiering [O] - het middenlipje in de voorste spleet, de knokkels op de
bandranden - laat ik weg: een detail dat we niet kennen tekenen we niet.
"""
import bpy, bmesh, math, json, os, sys
from mathutils import Vector, Matrix

MM = 0.001


def argv():
    return sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(a, naam, standaard, soort=float):
    return soort(a[a.index(naam) + 1]) if naam in a else standaard


# ------------------------------------------------------------------ parameters
class P:
    pass


def params(a):
    p = P()
    p.d = arg(a, '--d', 4.0) * MM
    d = p.d
    p.pitch = arg(a, '--p', 1.02) * d          # vlakke steek [G]
    p.lc = arg(a, '--lc', 3.6) * d             # sluitinglengte [M]
    p.n17 = arg(a, '--n17', 38, int)           # [G] uit N = (L - Lc)/p
    p.n19 = arg(a, '--n19', 43, int)
    # steen - ronde briljant; hoeken zijn visuele parameters, geen claim
    p.table = 0.56                              # tafel als fractie van de diameter [G]
    p.crown = math.radians(34.5)                # [G]
    p.pav = math.radians(40.75)                 # [O, standaard]
    p.girdle = 0.02 * d                         # [O]
    p.star = 0.5
    p.lower = 0.77
    # zetting
    p.w = 1.00 * d                              # buitenmaat bakje [G]
    # Diepte van het bakje, achterplaat tot rand. Twee metingen op ref-02 spreken
    # elkaar tegen: het bovenvlak met venster is ~27% van de steenhoogte, wat op
    # ~0,50 d wijst; de voorste spleet van 0,11-0,14 d vraagt juist ~0,70 d, want
    # diepere bakjes waaieren verder open. De referenties zijn waarschijnlijk CGI
    # en onderling inconsistent, dus hier niet verder fitten: 0,60 d als
    # compromis, en diepte + steek moeten met een schuifmaat hard worden. [O]
    p.h_rim = 0.60 * d
    p.wall = 0.07 * d                           # [O]
    p.plate = 0.08 * d                          # [O]
    p.corner_r = 0.08 * d                       # verticale hoekradius [G]
    p.bearing = 0.07 * d                        # 45-graden zitting binnen de rand [A]
    p.aperture = 0.27 * d                       # lichtgat [M]
    p.win_len = 0.55 * p.w                      # venster in de bandrandwand [G]
    p.win_h = 0.35 * d
    p.win_top = 0.10 * d                        # afstand bovenkant venster tot rand [G]
    p.prong_wire = 0.12 * d                     # [G]
    # Pootjes. Het geometrie-onderzoek gaf r = 0,49 d; daar ligt de kop boven de
    # kroon en verdwijnt hij erin - in de Cycles-render waren ze onzichtbaar.
    # Opnieuw gemeten op ref-02, 5x vergroot en gecorrigeerd voor 28,5 graden
    # voorkorting: de koppen staan op 0,60-0,64 d, in de hoeken tussen cirkel en
    # vierkant, als paaltjes langs de verticale hoekribben. 0,57 d laat de kop de
    # rondist net overlappen, zoals een pootje hoort te klemmen. [M, herzien]
    p.prong_head = 0.19 * d                     # [M] 0,17-0,20
    p.prong_r = 0.57 * d                        # [M, herzien]
    p.prong_above = 0.03 * d                    # kop net boven de rondist [G]
    # De rondist rust OP de rand, niet erin: de onderkant ligt 0,01 d boven het
    # randvlak (spec: hooguit 0,03 d). Eén bron voor steen én pootjes.
    p.z_rondist = p.h_rim + p.girdle / 2 + 0.01 * d
    return p


# ------------------------------------------------------------------ scene
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.unit_settings.system = 'METRIC'
    s.unit_settings.scale_length = 1.0


def mesh_object(naam, bm):
    me = bpy.data.meshes.new(naam)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(naam, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def zet_materiaal(ob, mat):
    ob.data.materials.clear()
    ob.data.materials.append(mat)


def principled(mat):
    nt = mat.node_tree
    return next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')


def zet_input(bsdf, namen, waarde):
    for n in namen:
        if n in bsdf.inputs:
            bsdf.inputs[n].default_value = waarde
            return True
    return False


def maak_materialen():
    """De namen VEYR_Metal en VEYR_Stone zijn het contract met three.js; de
    Principled-waarden hier zijn alleen voor de Cycles-ijkrender."""
    metal = bpy.data.materials.new('VEYR_Metal')
    try:
        metal.use_nodes = True
    except Exception:
        pass
    b = principled(metal)
    zet_input(b, ['Base Color'], (0.88, 0.89, 0.91, 1.0))
    zet_input(b, ['Metallic'], 1.0)
    zet_input(b, ['Roughness'], 0.12)

    stone = bpy.data.materials.new('VEYR_Stone')
    try:
        stone.use_nodes = True
    except Exception:
        pass
    b = principled(stone)
    zet_input(b, ['Base Color'], (1, 1, 1, 1))
    zet_input(b, ['Transmission Weight', 'Transmission'], 1.0)
    zet_input(b, ['IOR'], 1.60)
    zet_input(b, ['Roughness'], 0.0)
    # Beer-Lambert-absorptie voor gekleurde stenen; dichtheid 0 = kleurloos
    nt = stone.node_tree
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    vol = nt.nodes.new('ShaderNodeVolumeAbsorption')
    vol.name = 'VEYR_Absorb'
    vol.inputs['Color'].default_value = (1, 1, 1, 1)
    vol.inputs['Density'].default_value = 0.0
    nt.links.new(vol.outputs['Volume'], out.inputs['Volume'])
    return metal, stone


# ------------------------------------------------------------------ steen
def bouw_steen(p, z_rondist):
    """Ronde briljant: 57 facetten + 16 rondistvlakken = 73 vlakken, vlak gearceerd.
    z_rondist is de hoogte van het midden van de rondist in het schakelframe."""
    R = p.d / 2
    rt = p.table * R
    g2 = p.girdle / 2
    tc, tp = math.tan(p.crown), math.tan(p.pav)
    zc = lambda r: z_rondist + g2 + (R - r) * tc
    zp = lambda r: z_rondist - g2 - (R - r) * tp

    bm = bmesh.new()
    V = lambda x, y, z: bm.verts.new((x, y, z))
    pol = lambda r, a, z: V(r * math.cos(a), r * math.sin(a), z)
    T = [pol(rt, math.radians(i * 45), zc(rt)) for i in range(8)]
    rs = rt + p.star * (R - rt)
    S = [pol(rs, math.radians(i * 45 + 22.5), zc(rs)) for i in range(8)]
    Gt = [pol(R, math.radians(j * 22.5), z_rondist + g2) for j in range(16)]
    Gb = [pol(R, math.radians(j * 22.5), z_rondist - g2) for j in range(16)]
    rm = R * (1 - p.lower)
    Mp = [pol(rm, math.radians(i * 45 + 22.5), zp(rm)) for i in range(8)]
    C = V(0, 0, zp(0))

    F = lambda *vs: bm.faces.new(vs)
    F(*T)
    for i in range(8):
        a, b = i, (i + 1) % 8
        F(T[a], T[b], S[a])                                  # ster
        F(T[a], S[(i - 1) % 8], Gt[2 * i], S[a])             # bezel-vlieger
        F(S[a], Gt[2 * i], Gt[2 * i + 1])                    # bovenrondist
        F(S[a], Gt[2 * i + 1], Gt[(2 * i + 2) % 16])
        F(Gb[2 * i], Mp[(i - 1) % 8], C, Mp[a])              # paviljoenvlieger
        F(Gb[2 * i], Gb[2 * i + 1], Mp[a])                   # onderrondist
        F(Gb[2 * i + 1], Gb[(2 * i + 2) % 16], Mp[a])
    for j in range(16):
        k = (j + 1) % 16
        F(Gt[j], Gt[k], Gb[k], Gb[j])                        # rondistband
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = mesh_object('VEYR_Stone', bm)
    for f in ob.data.polygons:
        f.use_smooth = False
    return ob


# ------------------------------------------------------------------ zetting
def afgeronde_prisma(bm, half, r, z0, z1, seg=3):
    """Vierkant prisma met afgeronde verticale hoeken, als losse gesloten bmesh-vorm."""
    pts = []
    c = half - r
    for hx, hy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for s in range(seg + 1):
            a = math.radians(a0 + 90 * s / seg)
            pts.append((hx * c + r * math.cos(a), hy * c + r * math.sin(a)))
    onder = [bm.verts.new((x, y, z0)) for x, y in pts]
    boven = [bm.verts.new((x, y, z1)) for x, y in pts]
    n = len(pts)
    bm.faces.new(list(reversed(onder)))
    bm.faces.new(boven)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((onder[i], onder[j], boven[j], boven[i]))


def snij(ob, snijder, operatie='DIFFERENCE'):
    m = ob.modifiers.new('snede', 'BOOLEAN')
    m.object = snijder
    m.operation = operatie
    try:
        m.solver = 'EXACT'
    except Exception:
        pass
    snijder.hide_render = True
    snijder.hide_viewport = True


def pas_modifiers_toe(ob):
    """Modifiers toepassen zonder bpy.ops: het geëvalueerde mesh wordt het echte."""
    dg = bpy.context.evaluated_depsgraph_get()
    nieuw = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    oud = ob.data
    ob.modifiers.clear()
    ob.data = nieuw
    bpy.data.meshes.remove(oud)


def hulpvorm(naam, bouw):
    bm = bmesh.new()
    bouw(bm)
    return mesh_object(naam, bm)


def bouw_zetting(p):
    d, w = p.d, p.w
    h = w / 2
    eps = 0.002 * d

    # buitenlijf: afgerond vierkant van achterplaat tot rand
    body = hulpvorm('VEYR_Setting', lambda bm: afgeronde_prisma(bm, h, p.corner_r, 0.0, p.h_rim, seg=12))

    # holte: binnenmaat vanaf de bovenzijde van de achterplaat, tot boven de rand
    hi = h - p.wall
    holte = hulpvorm('_holte', lambda bm: afgeronde_prisma(
        bm, hi, max(p.corner_r - p.wall, 0.01 * d), p.plate, p.h_rim + eps, seg=8))
    snij(body, holte)

    # zitting: 45-graden afschuining binnen de rand, zodat de steen (Ø = w) op de
    # rand rust en het paviljoen de binnenwanden niet raakt
    def zitting(bm):
        zt, zb = p.h_rim + eps, p.h_rim - p.bearing
        ht, hb = hi + p.bearing + eps, hi
        pts_t = [(ht, ht), (-ht, ht), (-ht, -ht), (ht, -ht)]
        pts_b = [(hb, hb), (-hb, hb), (-hb, -hb), (hb, -hb)]
        t = [bm.verts.new((x, y, zt)) for x, y in pts_t]
        b = [bm.verts.new((x, y, zb)) for x, y in pts_b]
        bm.faces.new(t)
        bm.faces.new(list(reversed(b)))
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((b[i], b[j], t[j], t[i]))
    snij(body, hulpvorm('_zitting', zitting))

    # rond lichtgat door de achterplaat
    def gat(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=p.aperture / 2,
                              radius2=p.aperture / 2, depth=p.plate * 3,
                              matrix=Matrix.Translation((0, 0, p.plate / 2)))
    snij(body, hulpvorm('_gat', gat))

    # rechthoekige vensters, alleen in de twee bandrandwanden (+Y en -Y)
    zc = p.h_rim - p.win_top - p.win_h / 2
    for teken in (1, -1):
        def venster(bm, s=teken):
            bmesh.ops.create_cube(bm, size=1.0,
                                  matrix=Matrix.Translation((0, s * h, zc)) @
                                  Matrix.Diagonal((p.win_len, p.wall * 4, p.win_h, 1)))
        snij(body, hulpvorm('_venster', venster))

    pas_modifiers_toe(body)
    for n in ('_holte', '_zitting', '_gat', '_venster', '_venster.001'):
        o = bpy.data.objects.get(n)
        if o:
            bpy.data.objects.remove(o, do_unlink=True)
    # Afgeronde randen (04-12): dezelfde blokjes, maar de buitenranden, de rand
    # en het lichtgat krijgen een smalle ronding die het licht vangt.
    # (v6, 05-12) Serhat: "bij weerkaatsing zie je echt de low poly mesh": de
    # hoeken van 3 naar 12 stappen (7,5 graden, onder de bevelgrens, dus glad
    # gearceerd), ronding iets breder en met 4 segmenten, pootjes en koppen
    # rond in plaats van achthoekig. Alleen de zetting; de sluiting blijft exact.
    rond_af(body, 0.026 * p.d, seg=4)

    # kopie van het lijf zonder pootjes: de pootjes klemmen de steen bewust vast,
    # dus de overlapcontrole moet alleen de wanden en de zitting meten
    lijf = bpy.data.objects.new('_lijf', body.data.copy())
    bpy.context.scene.collection.objects.link(lijf)
    lijf.hide_render = True

    # vier eigen pootjes per steen: draad vanaf de binnenhoek, kogelkop op de
    # rondist. Apart opgebouwd en daarna samengevoegd, zodat de geharde normalen
    # van het afgeronde lijf niet verloren gaan in een bmesh-rondgang.
    z_rondist = p.z_rondist
    bm = bmesh.new()
    for k in range(4):
        a = math.radians(45 + 90 * k)
        voet = Vector((math.copysign(hi - 0.02 * d, math.cos(a)),
                       math.copysign(hi - 0.02 * d, math.sin(a)),
                       p.h_rim - 0.12 * d))
        kop = Vector((p.prong_r * math.cos(a), p.prong_r * math.sin(a),
                      z_rondist + p.prong_above))
        as_ = kop - voet
        rot = Vector((0, 0, 1)).rotation_difference(as_.normalized()).to_matrix().to_4x4()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=18,
                              radius1=p.prong_wire / 2, radius2=p.prong_wire * 0.42,
                              depth=as_.length,
                              matrix=Matrix.Translation((voet + kop) / 2) @ rot)
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=p.prong_head / 2,
                                  matrix=Matrix.Translation(kop))
    poot = mesh_object('_pootjes', bm)
    for f in poot.data.polygons:
        f.use_smooth = True
    with bpy.context.temp_override(active_object=body, selected_editable_objects=[body, poot],
                                   selected_objects=[body, poot]):
        bpy.ops.object.join()
    return body


# ------------------------------------------------------------------ sluiting
def rond_af(ob, breedte, seg=3, hoek=30.0):
    """Ronde, gepolijste randen: een bevel op elke rand boven `hoek` graden, met
    geharde normalen. Zonder harden kregen de grote vlakke vlakken gemiddelde
    hoeknormalen en leken ze bol; nu blijft een vlak een spiegel en vangt alleen
    de afronding het licht - zoals gepolijst metaal op de productfoto's."""
    m = ob.modifiers.new('rond', 'BEVEL')
    m.width = breedte
    m.segments = seg
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(hoek)
    m.use_clamp_overlap = True
    m.harden_normals = True
    for f in ob.data.polygons:
        f.use_smooth = True
    pas_modifiers_toe(ob)
    for f in ob.data.polygons:
        f.use_smooth = True


def doos(bm, x0, x1, y0, y1, z0, z1):
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(
        ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @
        Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1)))


def voeg_samen(doel, bron):
    m = doel.modifiers.new('samen', 'BOOLEAN')
    m.object = bron
    m.operation = 'UNION'
    try:
        m.solver = 'EXACT'
    except Exception:
        pass
    pas_modifiers_toe(doel)
    bpy.data.objects.remove(bron, do_unlink=True)


# Sluiting (05-12), naar Serhats foto's: 1-2 binnenkant (open en dicht), 3-4
# buitenkant. Twee rechthoekige ramen met een doorkijkvenster, het ene 7,5%
# langer dan het andere (Serhat: 5-10%, niet meer), en in het midden de
# afgeronde klep die over de naad ligt, met de scharnierrol aan de lange kant.
# Langs X (koorde), in d; de naad ligt dus net rechts van het midden.
SL = {
    'la': 1.84, 'lb': 1.70, 'naad': 0.02,   # lengtes van de ramen, naad ertussen
    'rail': 0.18,                            # breedte van een zijrail, in w
    'eind': 0.20,                            # eindbalk tegen de schakel
    # (v5, 05-12) Serhat: de sluiting moet even dik zijn als de blokjes. Was
    # 0,30 d (half zo hoog als een bakje); nu 0,60 d = h_rim, zodat de kast
    # van achterplaat tot rand gelijk loopt met de zettingen ernaast.
    'z0': 0.0, 'z1': 0.60,                   # dikte: polskant tot buitenkant
    'klep': 0.84,                            # halve klepbreedte langs X
    'rol': 0.15,                             # straal scharnierrol (v5: mee met de dikte)
}


def sluiting_maten(p):
    d = p.d
    x0 = -(SL['la'] + SL['naad'] + SL['lb']) / 2 * d
    xa1 = x0 + SL['la'] * d                  # einde raam A (links)
    xb0 = xa1 + SL['naad'] * d               # begin raam B (rechts)
    xb1 = xb0 + SL['lb'] * d
    xm = (xa1 + xb0) / 2
    return x0, xa1, xb0, xb1, xm


def bouw_sluiting(p):
    """De vaste delen: twee ramen (eindbalk, twee zijrails, open venster) plus de
    koppen van de twee scharnierpennen in de zijkant van de rails (foto 4)."""
    d, w = p.d, p.w
    x0, xa1, xb0, xb1, xm = sluiting_maten(p)
    z0, z1 = SL['z0'] * d, SL['z1'] * d
    rw = SL['rail'] * w
    stukken = []
    for (a, b, buiten) in ((x0, xa1, x0), (xb0, xb1, xb1)):
        def raam(bm, a=a, b=b):
            doos(bm, a, b, -w / 2, w / 2, z0, z1)
        r = hulpvorm('_raam', raam)
        # venster: alles tussen de rails, behalve de eindbalk tegen de schakel
        if buiten < 0:
            v0, v1 = a + SL['eind'] * d, b + d
        else:
            v0, v1 = a - d, b - SL['eind'] * d
        def venster(bm, v0=v0, v1=v1):
            doos(bm, v0, v1, -w / 2 + rw, w / 2 - rw, z0 - d, z1 + d)
        g = hulpvorm('_venster_r', venster)
        snij(r, g)
        pas_modifiers_toe(r)
        bpy.data.objects.remove(g, do_unlink=True)
        stukken.append(r)
    voeg_samen(stukken[0], stukken[1])
    ob = stukken[0]
    ob.name = 'VEYR_Clasp'
    ob.data.name = 'VEYR_Clasp'
    rond_af(ob, 0.035 * d, seg=3)
    # pennen: scharnier van de klep (links) en de vangpen (rechts), door beide rails
    bm = bmesh.new()
    zc = (z0 + z1) / 2
    # de klep ligt gecentreerd op de koorde, de naad (7,5% uit het midden) eronder
    for x in (-SL['klep'] * d + 0.02 * d, SL['klep'] * d - 0.10 * d):
        for s in (1, -1):
            bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=0.075 * d, radius2=0.07 * d,
                                  depth=0.03 * d,
                                  matrix=Matrix.Translation((x, s * (w / 2 + 0.008 * d), zc)) @
                                  Matrix.Rotation(math.radians(-90 * s), 4, 'X'))
    pen = mesh_object('_pennen', bm)
    with bpy.context.temp_override(active_object=ob, selected_editable_objects=[ob, pen],
                                   selected_objects=[ob, pen]):
        bpy.ops.object.join()
    return ob


def bouw_beugel(p):
    """De klep: een afgeronde plaat tussen de rails, over de naad, met de
    scharnierrol aan de linkerkant (foto 2). Polskant iets verzonken, buitenkant
    bijna gelijk met de rails (foto 4). Eigen object, zodat three.js er een
    geborstelde afwerking aan kan geven. Wordt nooit geanimeerd."""
    d, w = p.d, p.w
    x0, xa1, xb0, xb1, xm = sluiting_maten(p)
    rw = SL['rail'] * w
    k0, k1 = -SL['klep'] * d, SL['klep'] * d   # gecentreerd; de naad ligt eronder
    hw = w / 2 - rw - 0.012 * d
    bm = bmesh.new()
    # (v5) klep mee met de dikkere kast: polskant 0,05 d verzonken, buitenkant
    # 0,03 d onder de rails (foto 4: bijna gelijk)
    doos(bm, k0, k1, -hw, hw, 0.05 * d, SL['z1'] * d - 0.03 * d)
    plaat = mesh_object('_klep', bm)
    rond_af(plaat, 0.06 * d, seg=4, hoek=30.0)
    bm = bmesh.new()
    rr = SL['rol'] * d
    bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=rr, radius2=rr, depth=2 * hw,
                          matrix=Matrix.Translation((k0 + 0.02 * d, 0, 0.05 * d + rr - 0.03 * d)) @
                          Matrix.Rotation(math.radians(90), 4, 'X'))
    rol = mesh_object('_rol', bm)
    rond_af(rol, 0.03 * d, seg=3, hoek=40.0)
    with bpy.context.temp_override(active_object=plaat, selected_editable_objects=[plaat, rol],
                                   selected_objects=[plaat, rol]):
        bpy.ops.object.join()
    plaat.name = 'VEYR_ClaspLatch'
    plaat.data.name = 'VEYR_ClaspLatch'
    return plaat


# ------------------------------------------------------------------ ring
def los_ring_op(n, pitch, lc):
    """Bisectie op N*2*asin(p/2R) + 2*asin(Lc/2R) = 2*pi. Identiek aan de JS-kant."""
    f = lambda R: n * 2 * math.asin(pitch / (2 * R)) + 2 * math.asin(lc / (2 * R)) - 2 * math.pi
    lo, hi = max(pitch, lc) / 2 * 1.000001, 1.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def ring_frames(n, pitch, lc):
    """Frames per schakel en voor de sluiting, in een lus in het XY-vlak (Z = ring-as),
    sluiting gecentreerd op +Y ('12 uur', achterboog). Frame: X langs de koorde,
    Y = ring-as, Z = radiaal naar buiten, oorsprong = koordemidden."""
    R = los_ring_op(n, pitch, lc)
    tl = 2 * math.asin(pitch / (2 * R))
    tc = 2 * math.asin(lc / (2 * R))
    # sluiting loopt van hoek 90+tc/2 naar 90-tc/2; schakels vullen de rest tegen de klok in
    hoeken = [math.pi / 2 + tc / 2 + k * tl for k in range(n + 1)]

    def frame(a0, a1):
        h0 = Vector((R * math.cos(a0), R * math.sin(a0), 0))
        h1 = Vector((R * math.cos(a1), R * math.sin(a1), 0))
        X = (h1 - h0).normalized()
        mid = (h0 + h1) / 2
        Z = Vector((mid.x, mid.y, 0)).normalized()
        Z = (Z - X * Z.dot(X)).normalized()
        Y = Z.cross(X)
        M = Matrix((X, Y, Z)).transposed().to_4x4()
        M.translation = mid
        return M

    schakels = [frame(hoeken[k], hoeken[k + 1]) for k in range(n)]
    sluiting = frame(math.pi / 2 - tc / 2, math.pi / 2 + tc / 2)
    return R, schakels, sluiting


def ring_json(n, p, pad):
    R, schakels, sluiting = ring_frames(n, p.pitch, p.lc)
    data = {'n': n, 'R_m': R, 'pitch_m': p.pitch, 'lc_m': p.lc,
            'schakels': [[list(r) for r in M] for M in schakels],
            'sluiting': [list(r) for r in sluiting]}
    with open(pad, 'w') as fh:
        json.dump(data, fh, indent=1)
    return R


# ------------------------------------------------------------------ validatie
def tris(ob):
    return sum(len(f.vertices) - 2 for f in ob.data.polygons)


def valideer(p, steen, zetting, sluiting, beugel):
    from mathutils.bvhtree import BVHTree
    uit = {}
    uit['tris'] = {o.name: tris(o) for o in (steen, zetting, sluiting, beugel)}
    # overlap steen/zetting, zonder de pootjes (die klemmen de steen bewust vast)
    dg = bpy.context.evaluated_depsgraph_get()
    bv_s = BVHTree.FromObject(steen, dg)
    uit['overlap_steen_met_pootjes'] = len(bv_s.overlap(BVHTree.FromObject(zetting, dg)))
    lijf = bpy.data.objects['_lijf']
    uit['overlap_steen_wanden'] = len(bv_s.overlap(BVHTree.FromObject(lijf, dg)))
    # kleinste afstand van een paviljoenhoekpunt tot de wand, in d
    bv_l = BVHTree.FromObject(lijf, dg)
    zr = p.h_rim
    kleinste = 1e9
    for v in steen.data.vertices:
        if v.co.z < zr - 0.005 * p.d:
            hit = bv_l.find_nearest(v.co)
            if hit[0] is not None:
                kleinste = min(kleinste, hit[3])
    uit['min_afstand_paviljoen_wand_d'] = round(kleinste / p.d, 4)
    # steek en botsing in de lus: de binnenkoorde op de achterplaat moet >= w zijn
    for n in (p.n17, p.n19):
        R = los_ring_op(n, p.pitch, p.lc)
        uit[f'R_{n}_mm'] = round(R / MM, 3)
        uit[f'hoek_per_schakel_{n}'] = round(math.degrees(2 * math.asin(p.pitch / (2 * R))), 3)
    # voorste spleet op rondisthoogte: afstand tussen buurbakjes op z = h_rim
    R = los_ring_op(p.n19, p.pitch, p.lc)
    tl = 2 * math.asin(p.pitch / (2 * R))
    # een punt op de rand (x = w/2, z = h_rim) van schakel k tegen x = -w/2 van k+1
    zr = p.h_rim
    spleet = 2 * (zr * math.sin(tl / 2)) + (p.pitch - p.w) * 1.0
    uit['voorste_spleet_d'] = round(spleet / p.d, 3)
    uit['omtrek_scharnierlijn_19_mm'] = round(2 * math.pi * R / MM, 2)
    return uit


# ------------------------------------------------------------------ export
def exporteer(pad, objecten):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in objecten:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objecten[0]
    bpy.ops.export_scene.gltf(
        filepath=pad, export_format='GLB', use_selection=True, export_apply=False,
        export_yup=True, export_materials='EXPORT', export_normals=True,
        export_texcoords=False, export_tangents=False, export_cameras=False,
        export_lights=False, export_animations=False, export_extras=False,
        export_draco_mesh_compression_enable=False, export_meshopt_compression_enable=False)


def bouw_alles(p):
    reset_scene()
    metal, stone = maak_materialen()
    steen = bouw_steen(p, p.z_rondist)
    zetting = bouw_zetting(p)
    sluiting = bouw_sluiting(p)
    beugel = bouw_beugel(p)
    zet_materiaal(steen, stone)
    for o in (zetting, sluiting, beugel):
        zet_materiaal(o, metal)
    return steen, zetting, sluiting, beugel


def main():
    a = argv()
    uitmap = a[0] if a and not a[0].startswith('--') else os.getcwd()
    os.makedirs(uitmap, exist_ok=True)
    p = params(a)
    steen, zetting, sluiting, beugel = bouw_alles(p)
    rapport = valideer(p, steen, zetting, sluiting, beugel)
    bpy.data.objects.remove(bpy.data.objects['_lijf'], do_unlink=True)
    rapport['ring_17'] = ring_json(p.n17, p, os.path.join(uitmap, 'ring_17.json'))
    rapport['ring_19'] = ring_json(p.n19, p, os.path.join(uitmap, 'ring_19.json'))
    glb = os.path.join(uitmap, 'veyr-aurelis-link-v5.glb')
    exporteer(glb, [steen, zetting, sluiting, beugel])
    rapport['glb_bytes'] = os.path.getsize(glb)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(uitmap, 'veyr-aurelis-parts.blend'))
    with open(os.path.join(uitmap, 'bouwrapport.json'), 'w') as fh:
        json.dump(rapport, fh, indent=1)
    print('BOUWRAPPORT', json.dumps(rapport))


if __name__ == '__main__':
    main()
