#!/usr/bin/env python3
"""chooser-build.py - bouwt de complete AURELIS bracelet-chooser uit het
materiaal dat er is. Geen nieuwe generaties.

Waarom dit naast clip-kit.py staat
----------------------------------
`clip-kit.py` meet en snijdt clips die aan zijn contract voldoen:
`leeg water -> opkomst -> zweven`, een kleur per bestand. Van de 11 clips van
25-09 voldoen er twee. De rest is of een VAL (armband staat al in beeld en gaat
onder) of een REEKS van drie kleuren in een render. clip-kit blijft de
meet- en scanlaag; dit script is de productielaag en lost drie dingen op die
clip-kit per definitie niet kan weten:

1. RICHTING. Een val omgekeerd is een opkomst. Voor de twee clips die vlak en
   zonder kroon dalen (goud, helder) levert dat de enige 1080p-bron die we
   hebben. De vier met kantel en hoge splashkroon zijn bewust NIET omgekeerd:
   omgekeerd vliegen de druppels omhoog het beeld in en wordt de kantel juist
   beter zichtbaar.
2. REEKS. Twee clips dragen drie kleuren. De grens ligt hier expliciet in de
   recepttabel, gemeten op fijnstrips, in plaats van op een drempel die bij
   groen->goud niet vuurt omdat het water daar nooit helemaal leeg wordt.
3. AFMETING. De bronnen lopen van 640x360 tot 1920x1080 en `xfade` weigert
   ongelijke formaten. Alles wordt eerst naar 1280x720 genormaliseerd.

Vierde verschil, en de reden dat posters hier niet leeg kunnen zijn: de poster
is per definitie het LAATSTE frame van de opkomst. Niet het stilste frame uit
een staart - dat koos bij een volledige cyclus het lege water na het zinken.

Snelheidsramp
-------------
Een rechte `setpts`-factor speelt de hele opkomst even snel af. Dat leest als
afspelen, niet als landen. Hier loopt de uitvoertijd langs

    o(T) = U * (exp(K*T/D) - 1) / (exp(K) - 1)

zodat het begin snel gaat en de laatste frames bijna op echte snelheid landen.
K = 1.8 geeft een verhouding begin:eind van e^1.8 = 6x. Het beeld blijft
compleet - de armband breekt nog steeds zichtbaar door het oppervlak - maar de
tijd ligt waar het oog hem nodig heeft.

`out-<kleur>` is exact de omkering van `in-<kleur>`, niet een tweede snit.
Daardoor is A -> B -> A frame-voor-frame terug op zijn uitgangspunt.

  python3 chooser-build.py build  <bronmap> [--uit MAP]
  python3 chooser-build.py seams  <bronmap> [--uit MAP] [--dissolve S]
  python3 chooser-build.py sheet  <bronmap> [--uit MAP]

Nodig: pip install imageio-ffmpeg pillow
"""
from __future__ import annotations
import argparse, json, math, os, subprocess, sys

try:
    import imageio_ffmpeg
    from PIL import Image, ImageChops, ImageStat, ImageDraw
except ImportError:
    sys.exit("ontbreekt: pip install imageio-ffmpeg pillow")

FF = imageio_ffmpeg.get_ffmpeg_exe()

BREEDTE, HOOGTE = 1280, 720      # alles hierheen genormaliseerd; bronnen zijn 16:9
FPS = 30
AW, AH = 320, 180                # analyseresolutie
ZONE = (0.40, 0.30, 0.94, 0.78)  # juweelzone; rechterrand met blad uitgesloten
UI_MS = 900                      # doelduur van een wissel
K_RAMP = 1.8                     # e^K = 6x verschil tussen begin- en eindsnelheid
M_DOEL = 160                     # zie motie_venster(): gelijke beeldverandering per wissel
KOP_MS = 350                     # lege-waterkop; moet >= de dissolve zijn

# ---------------------------------------------------------------- recept
# t0 = waar de opkomst begint (of, bij omkering, waar hij in de BRON eindigt)
# t1 = de ruststand; het laatste frame van `in-` en daarmee de poster
# Bij modus "om" staat het paar in brontijd: t0 = ruststand, t1 = leeg water.
RECEPT = [
  # Laatste veld = positie van de waarde binnen optie "Colorway" (positie 1),
  # live gemeten 2026-09-26 op product 15993209749838. Koppelen op POSITIE en
  # niet op naam: een vertaalde storefront hernoemt zowel de optienaam als elke
  # waarde, en precies daarop liep de Ball Court-sectie vast. De Engelse waarde
  # staat er alleen als leesbare referentie bij.
  #   1 Gold-tone / Clear   2 Silver-tone / Black   3 Silver-tone / Red
  #   4 Silver-tone / Ice Blue   5 Silver-tone / Green   6 Silver-tone / Clear
  # kleur          bron                                                   modus  t0     t1     pos
  ("helder",       "Diamond_submerges_into_water_1080p_20260925234501.mp4", "om", 0.20,  6.90, 6),
  # Goud stond eerst op de omgekeerde 1080p-val. Gemeten naast elkaar op het
  # contactvel: die daalt zo rustig dat er omgekeerd geen watergordijn is - de
  # armband dreef gewoon omhoog, terwijl ijsblauw, groen en koningsblauw met
  # sluiers en druppels opkomen. De goudstaat uit de reeks heeft dat gordijn wel
  # en is bovendien al 1280x720, dus er gaat geen resolutie verloren bij het
  # normaliseren. Consistentie wint hier van een bron die toch wordt verkleind.
  ("goud",         "Bracelet_rising_from_pool_20260925222415.mp4",        "recht", 7.00,  8.80, 1),
  ("ijsblauw",     "Bracelet_rising_and_falling_in_20260925225253.mp4",   "recht", 1.00,  5.20, 4),
  ("groen",        "Bracelet_rising_from_pool_20260925222415.mp4",        "recht", 4.15,  6.00, 5),
  ("zwart",        "WhatsApp Video 2026-09-25 at 21.54.48.mp4",           "recht", 3.95,  6.00, 2),
  ("rood",         "WhatsApp Video 2026-09-25 at 21.54.48.mp4",           "recht", 7.05,  9.20, 3),
  # Koningsblauw heeft geen verkoopbare Colorway. Blijft film-only, geen knop.
  ("koningsblauw", "Bracelet_rising_from_pool_water_20260925225259.mp4",  "recht", 0.90,  5.20, None),
]

# Afgewogen en niet gekozen; blijven bouwbaar met --alt zodat de vergelijking
# herhaalbaar is. helder-alt komt uit de WhatsApp-reeks en heeft wel een lichte
# opkomst, maar die bron is 848x480 en moet dus omhoog geschaald worden, terwijl
# de 1080p-val omlaag geschaald wordt. Op het contactvel won de scherpte.
ALTERNATIEVEN = [
  ("helder-alt", "WhatsApp Video 2026-09-25 at 21.54.48.mp4",    "recht", 0.40, 3.00, 6),
  ("goud-val",   "Bracelet_submerging_into_dark_water_20260925234527.mp4", "om", 0.20, 7.30, 1),
]

ENC_MP4  = ["-c:v","libx264","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart"]
ENC_WEBM = ["-c:v","libvpx-vp9","-crf","34","-b:v","0","-row-mt","1"]


def run(args, waarom=""):
    r = subprocess.run([FF, "-y", "-loglevel", "error"] + args,
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg (%s):\n%s" % (waarom, r.stderr[-900:]))


def duur(path):
    r = subprocess.run([FF, "-i", path], capture_output=True, text=True).stderr
    for l in r.splitlines():
        if "Duration:" in l:
            hh, mm, ss = l.split("Duration:")[1].split(",")[0].strip().split(":")
            return int(hh)*3600 + int(mm)*60 + float(ss)
    return None


def frames(path, w=AW, h=AH):
    p = subprocess.Popen([FF, "-loglevel", "error", "-i", path,
                          "-vf", "scale=%d:%d" % (w, h), "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n = w*h*3
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield Image.frombytes("RGB", (w, h), b)
    p.stdout.close(); p.wait()


def verschil(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def ramp_expr(D, U, K=K_RAMP):
    """setpts-expressie voor o(T) = U*(exp(K*T/D)-1)/(exp(K)-1)."""
    return "setpts=(%.6f*(exp(%.6f*T/%.6f)-1)/%.6f)/TB" % (U, K, D, math.exp(K)-1.0)


def ramp_tempo(D, U, K=K_RAMP):
    """Afspeelsnelheid aan het begin en op de landing, als controlegetal."""
    e = math.exp(K)
    g0 = K / (e - 1.0)
    g1 = K * e / (e - 1.0)
    return D / (U * g0), D / (U * g1)


def doorbraak(basis, drempel=0.25, vast=0.15):
    """Het eerste frame waarop de armband het lege water verlaat.

    Frame 0 van elke basis is per recept leeg water: bij "recht" is dat het
    gemeten lege moment voor de opkomst, bij "om" het lege moment na het zinken,
    dat na de omkering vooraan komt te staan. We meten elk frame tegen dat eigen
    frame 0 en nemen het eerste dat er meer dan `drempel` van het bereik van
    afwijkt.

    Dit punt splitst de tijdlijn. Vóór de doorbraak is er niets te zien behalve
    water - daar hoort de naad. Erna komt het juweel en mag er geen naad meer
    liggen.
    """
    fr = list(frames(basis))
    if len(fr) < 4: return 0.0, 0.0
    box = (int(ZONE[0]*AW), int(ZONE[1]*AH), int(ZONE[2]*AW), int(ZONE[3]*AH))
    pres = [verschil(f.crop(box), fr[0].crop(box)) for f in fr]
    lo, hi = min(pres), max(pres)
    grens = lo + drempel * max(hi - lo, 1e-9)
    houd = max(int(FPS * vast), 1)
    # Alleen 'boven de drempel' is te bros: mist en een opspattende kroon halen
    # die ook. De aanwezigheid moet 0,15 s blijven staan voor het als doorbraak
    # telt - dezelfde correctie die clip-kit op zijn zweefdetectie maakte.
    i = 0
    for k in range(len(pres) - houd):
        if all(pres[j] >= grens for j in range(k, k + houd)): i = k; break
    return i / float(FPS), len(fr) / float(FPS)


def motie_venster(basis, M):
    """Waar moet de opkomst beginnen om M eenheden beeldverandering te bevatten?

    Gemeten op de eerste bouw: de zeven bronnen dragen 159 tot 488 eenheden
    beweging. Ze allemaal op dezelfde 900 ms zetten geeft dus zeven verschillende
    snelheden - goud landde op 3,7x terwijl groen op 0,8x in slow motion stond.
    Dat leest niet als een sectie.

    Gelijke KLOKTIJD is de verkeerde maat; gelijke BEELDVERANDERING is de juiste.
    We lopen daarom vanaf de ruststand terug tot we M eenheden verzameld hebben
    en knippen daar. Een trage bron verliest zo zijn inhoudsloze aanloop onder
    water, een snelle bron houdt alles. Elke kleur levert daarna evenveel te
    zien in dezelfde tijd, en de ramp vormt ze allemaal identiek.

    Geeft (startseconde, totale motie in de bron, gebruikte motie).
    """
    fr = list(frames(basis))
    if len(fr) < 3: return 0.0, 0.0, 0.0
    m = [verschil(fr[i], fr[i+1]) for i in range(len(fr)-1)]
    totaal = sum(m)
    op, i = 0.0, len(m) - 1
    while i >= 0 and op < M:
        op += m[i]; i -= 1
    start = max(i + 1, 0) / float(FPS)
    return start, totaal, op


# ------------------------------------------------------------------ build
def cmd_build(a):
    uit = a.uit or os.path.join(a.bron, "_chooser")
    tmp = os.path.join(uit, "_basis")
    os.makedirs(tmp, exist_ok=True)
    U = a.ui_ms / 1000.0
    manifest = {"product_gid": "gid://shopify/Product/15993209749838",
                "product_handle": "aurelis-tennis-bracelet-4-mm",
                "optie_positie_colorway": 1, "optie_positie_size": 2,
                "gemeten_op": "2026-09-26",
                "breedte": BREEDTE, "hoogte": HOOGTE, "fps": FPS,
                "ui_ms": a.ui_ms, "k_ramp": K_RAMP, "kleuren": {}}

    print("%-14s %-6s %11s %7s %8s %8s %8s %7s" %
          ("kleur", "modus", "bronvenster", "bron", "doorbr.", "opkomst", "start", "landing"))
    lijst = RECEPT + (ALTERNATIEVEN if a.alt else [])
    for kleur, bestand, modus, t0, t1, colorway in lijst:
        bron = os.path.join(a.bron, bestand)
        if not os.path.exists(bron):
            sys.exit("ontbreekt: " + bron)

        # 1. basis: het venster, genormaliseerd, in opkomstrichting, ongeramd
        basis = os.path.join(tmp, "basis-%s.mp4" % kleur)
        lo, hi = (min(t0, t1), max(t0, t1))
        D = hi - lo
        keten = ["trim=start=%.3f:end=%.3f" % (lo, hi), "setpts=PTS-STARTPTS",
                 "scale=%d:%d:flags=lanczos" % (BREEDTE, HOOGTE), "fps=%d" % FPS]
        if modus == "om":
            keten.append("reverse")          # val -> opkomst
        run(["-i", bron, "-vf", ",".join(keten), "-an",
             "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", basis],
            "basis " + kleur)

        Dw = duur(basis) or D
        # 2. De tijdlijn wordt op de doorbraak gesplitst. De kop is puur leeg
        #    water en krijgt een vaste uitvoerduur, zodat er altijd genoeg
        #    lege frames zijn om de dissolve in te leggen. De opkomst erna
        #    krijgt de ramp. Beide delen sluiten in de bron op elkaar aan, dus
        #    er ontstaat geen sprong op de las tussen kop en opkomst.
        tb, _ = doorbraak(basis)
        kop_bron = max(tb, 1.0/FPS)
        rijs_bron = max(Dw - kop_bron, 0.10)
        kop_uit = a.kop_ms / 1000.0
        rijs_uit = max(U - kop_uit, 0.20)
        deel_kop = os.path.join(tmp, "kop-%s.mp4" % kleur)
        deel_rijs = os.path.join(tmp, "rijs-%s.mp4" % kleur)
        run(["-i", basis, "-vf",
             "trim=start=0:end=%.3f,setpts=PTS-STARTPTS,setpts=%.6f*PTS,fps=%d"
             % (kop_bron, kop_uit/kop_bron, FPS),
             "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
             deel_kop], "kop " + kleur)
        run(["-i", basis, "-vf",
             "trim=start=%.3f,setpts=PTS-STARTPTS,%s,fps=%d"
             % (kop_bron, ramp_expr(rijs_bron, rijs_uit), FPS),
             "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
             deel_rijs], "rijs " + kleur)
        ketting = os.path.join(tmp, "ketting-%s.txt" % kleur)
        with open(ketting, "w") as fh:
            fh.write("file '%s'\nfile '%s'\n"
                     % (os.path.abspath(deel_kop), os.path.abspath(deel_rijs)))
        for ext, enc in (("mp4", ENC_MP4), ("webm", ENC_WEBM)):
            run(["-f", "concat", "-safe", "0", "-i", ketting,
                 "-vf", "fps=%d" % FPS, "-an"] + enc +
                [os.path.join(uit, "in-%s.%s" % (kleur, ext))], "in " + kleur)
        # 3. out- = exact de omkering van in-, zodat A->B->A terugkeert
        for ext, enc in (("mp4", ENC_MP4), ("webm", ENC_WEBM)):
            run(["-i", os.path.join(uit, "in-%s.mp4" % kleur),
                 "-vf", "reverse,setpts=PTS-STARTPTS,fps=%d" % FPS, "-an"] + enc +
                [os.path.join(uit, "out-%s.%s" % (kleur, ext))], "out " + kleur)
        # 4. poster = het LAATSTE frame van de opkomst. Per constructie de
        #    ruststand, dus de sectie kan nooit op leeg water blijven staan.
        run(["-sseof", "-0.05", "-i", basis, "-frames:v", "1", "-q:v", "2",
             os.path.join(uit, "poster-%s.jpg" % kleur)], "poster " + kleur)

        v0, v1 = ramp_tempo(rijs_bron, rijs_uit)
        print("%-14s %-6s %5.2f-%5.2fs %6.2fs %7.2fs %7.2fs %7.1fx %6.1fx" %
              (kleur, modus, lo, hi, Dw, tb, rijs_bron, v0, v1))
        manifest["kleuren"][kleur] = {
            "bron": bestand, "modus": modus, "bronvenster": [lo, hi],
            "bronduur": round(Dw, 3), "doorbraak_s": round(tb, 3),
            "kop_ms": a.kop_ms, "opkomst_bron_s": round(rijs_bron, 3),
            "start_tempo": round(v0, 2), "landing_tempo": round(v1, 2),
            "colorway_positie": colorway,
            "bestelbaar": colorway is not None,
            "in": "in-%s.mp4" % kleur, "out": "out-%s.mp4" % kleur,
            "poster": "poster-%s.jpg" % kleur}

    manifest["motie_doel"] = a.motie
    json.dump(manifest, open(os.path.join(uit, "manifest.json"), "w"), indent=1)
    print("\n%d kleuren in %s/" % (len(RECEPT), uit))
    print("doorbr. = seconde waarop het juweel het lege water verlaat; alles"
          " daarvoor wordt de %d ms kop waar de naad in ligt." % a.kop_ms)


# ------------------------------------------------------------------ seams
def bouw_switch(links, rechts, doel, dissolve):
    dl = duur(links) or 0.9
    run(["-i", links, "-i", rechts, "-filter_complex",
         # volgorde bindend: setpts -> fps, anders verliest xfade zijn tijdbasis
         "[0:v]setpts=PTS-STARTPTS,fps=%d,format=yuv420p[x];"
         "[1:v]setpts=PTS-STARTPTS,fps=%d,format=yuv420p[y];"
         "[x][y]xfade=transition=fade:duration=%.2f:offset=%.2f[o]"
         % (FPS, FPS, dissolve, max(dl - dissolve, 0.0)),
         "-map", "[o]", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", "-an", doel], "switch")
    return dl


def meet_naad(pad, naad_start, naad_eind, stap=0.05, rand=0.40):
    """Hoe hard springt het beeld op de naad, vergeleken met de beweging die er
    direct omheen staat?

    De eerste versie van deze meting nam de basislijn uit de eerste 0,6 s van de
    switch. Dat klopte zolang de snit een RECHTE snelheidsfactor had: dan is de
    beweging overal even groot. Met de ramp erin is het mis. `out-X` begint op de
    ruststand - het traagste en rustigste stuk van de hele clip - en eindigt in
    het water. De basislijn mat dus de stilte aan het begin terwijl de naad in
    het snelle water ligt, en de verhouding werd kunstmatig hoog: koningsblauw
    kwam op 5,1x terwijl er niets zichtbaars gebeurde.

    De basislijn hoort te komen uit de beweging die de naad moet verbergen, dus
    uit de frames direct VOOR en NA de dissolve. Beide getallen worden
    teruggegeven: `lokaal` is het oordeel, `klip` is de oude maat, zodat een
    vergelijking met eerdere metingen mogelijk blijft.
    """
    def f(t):
        run(["-ss", "%.3f" % t, "-i", pad, "-frames:v", "1",
             "-vf", "scale=%d:%d" % (AW, AH), "_naad.png"], "meet")
        return Image.open("_naad.png").convert("RGB")

    def reeks(a, b):
        uit, prev, t = [], f(max(a, 0)), max(a, 0) + stap
        while t < b:
            cur = f(t); uit.append(verschil(prev, cur)); prev = cur; t += stap
        return uit

    d = duur(pad) or 1.5
    piek = max(reeks(naad_start, naad_eind) or [0.0])
    omheen = reeks(max(naad_start - rand, 0), naad_start - stap) \
           + reeks(naad_eind + stap, min(naad_eind + rand, d))
    klip = reeks(0.05, min(0.45, d))
    if os.path.exists("_naad.png"): os.unlink("_naad.png")
    mediaan = lambda v: sorted(v)[len(v)//2] if v else 0.0
    return piek, mediaan(omheen), mediaan(klip)


def cmd_seams(a):
    uit = a.uit or os.path.join(a.bron, "_chooser")
    sw = os.path.join(uit, "switches"); os.makedirs(sw, exist_ok=True)
    kleuren = [r[0] for r in RECEPT]
    for k in kleuren:
        for rol in ("out", "in"):
            p = os.path.join(uit, "%s-%s.mp4" % (rol, k))
            if not os.path.exists(p): sys.exit("ontbreekt: %s - draai eerst 'build'" % p)

    rijen, ergst = [], (0.0, None)
    print("%-13s %-13s %8s %8s %9s %8s" %
          ("van", "naar", "naadpiek", "omheen", "verhouding", "(oude maat)"))
    for van in kleuren:
        for naar in kleuren:
            if van == naar: continue
            doel = os.path.join(sw, "switch-%s-naar-%s.mp4" % (van, naar))
            dl = bouw_switch(os.path.join(uit, "out-%s.mp4" % van),
                             os.path.join(uit, "in-%s.mp4" % naar),
                             doel, a.dissolve)
            piek, omheen, klip = meet_naad(doel, dl - a.dissolve, dl)
            v = piek / max(omheen, 1e-9)
            vo = piek / max(klip, 1e-9)
            rijen.append({"van": van, "naar": naar, "naadpiek": round(piek, 2),
                          "omheen": round(omheen, 2), "verhouding": round(v, 2),
                          "verhouding_oude_maat": round(vo, 2)})
            if v > ergst[0]: ergst = (v, "%s -> %s" % (van, naar))
            print("%-13s %-13s %8.2f %8.2f %8.1fx%-14s %6.1fx" %
                  (van, naar, piek, omheen, v,
                   "  <- zichtbaar" if v > 4 else ("  <- merkbaar" if v > 2 else ""), vo))

    json.dump({"dissolve": a.dissolve, "paren": rijen},
              open(os.path.join(uit, "naden.json"), "w"), indent=1)
    gem = sum(r["verhouding"] for r in rijen)/len(rijen)
    boven2 = [r for r in rijen if r["verhouding"] > 2]
    print("\n%d paren  gemiddeld %.1fx  slechtste %.1fx (%s)" %
          (len(rijen), gem, ergst[0], ergst[1]))
    print("boven 2x: %d   boven 4x: %d"
          % (len(boven2), len([r for r in rijen if r["verhouding"] > 4])))


# ------------------------------------------------------------------ sheet
def cmd_sheet(a):
    uit = a.uit or os.path.join(a.bron, "_chooser")
    kleuren = [r[0] for r in RECEPT]
    if a.alt: kleuren += [r[0] for r in ALTERNATIEVEN]
    N = 6
    W, H = 300, 169
    vel = Image.new("RGB", (W*N, (H+18)*len(kleuren)), "black")
    dr = ImageDraw.Draw(vel)
    for ri, k in enumerate(kleuren):
        p = os.path.join(uit, "in-%s.mp4" % k)
        D = duur(p) or 0.9
        for c in range(N):
            t = c*(D-0.02)/(N-1)
            run(["-ss", "%.3f" % t, "-i", p, "-frames:v", "1",
                 "-vf", "scale=%d:%d" % (W, H), "_vel.png"], "sheet")
            vel.paste(Image.open("_vel.png"), (c*W, ri*(H+18)+18))
            dr.text((c*W+4, ri*(H+18)+4), "%s  %.2fs" % (k, t), fill="white")
    if os.path.exists("_vel.png"): os.unlink("_vel.png")
    doel = os.path.join(uit, "contactvel-opkomsten.png")
    vel.save(doel); print(doel)


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build"); b.add_argument("bron"); b.add_argument("--uit")
    b.add_argument("--ui-ms", type=int, default=UI_MS)
    b.add_argument("--motie", type=float, default=M_DOEL)
    b.add_argument("--kop-ms", type=int, default=KOP_MS,
                   help="uitvoerduur van de lege-waterkop waarin de naad valt")
    b.add_argument("--alt", action="store_true",
                   help="bouw ook de kandidaten uit ALTERNATIEVEN mee")
    b.set_defaults(fn=cmd_build)
    s = sub.add_parser("seams"); s.add_argument("bron"); s.add_argument("--uit")
    s.add_argument("--dissolve", type=float, default=0.35); s.set_defaults(fn=cmd_seams)
    c = sub.add_parser("sheet"); c.add_argument("bron"); c.add_argument("--uit")
    c.add_argument("--alt", action="store_true"); c.set_defaults(fn=cmd_sheet)
    a = ap.parse_args(); a.fn(a)


if __name__ == "__main__":
    main()
