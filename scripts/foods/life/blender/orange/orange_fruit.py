# Whole orange, simplified (Citrus sinensis). Nodes are the part ids of src/foods/life/orange/anatomy.json:
# stem, skin (flavedo), cuticle, oilglands, albedo, vascular, carpels (segment walls), vesicles (juice sacs), seeds.
# 2 units = about 7.5 cm. The segment count is drawn as 10 for legibility. No open source read gives the count for
# sweet orange, so it is illustrative. Thin layers are drawn thicker than life.
# Cut: the front upper half is removed so the segments show. Not drawn: the calyx (no open source read covers it for
# orange) and any stem-end separation layer (not found in an open full text).
import math
import random

import bmesh
from mathutils import Matrix, Vector

import lib as L
from lib import C, H, TAU

ZC = 0.15                         # height of the flat cut face; the front half above it is removed
OBL = 0.95                        # height / width of the fruit
NSEG = 10                         # illustrative segment count (see the header)
RIN = 0.885                       # inner radius of the albedo, where the segment walls end
EXPLODE = {                       # glTF-space offsets for the "apart" view (y up)
    "stem": (0.0, 1.2, 0.0), "skin": (0.0, 0.2, 1.3), "cuticle": (0.9, 0.5, 0.9), "oilglands": (0.0, -0.3, 1.7),
    "albedo": (-1.2, 0.0, 0.0), "vascular": (1.2, -0.3, 0.0), "carpels": (-0.5, -0.9, -0.6),
    "vesicles": (0.6, -0.9, -0.9), "seeds": (0.0, -1.3, 0.0)}
rnd = random.Random(7)


def fruit_pt(th, ph, s):
    """Point on the fruit surface at angles (th from the stem pole, ph round the axis), at scale s. Stem dimple included."""
    r = s * math.sin(th)
    z = s * OBL * math.cos(th) - 0.06 * s * math.exp(-(th / 0.28) ** 2)
    return Vector((r * math.cos(ph), r * math.sin(ph), z))


def removed(p, margin=0.0):
    """True where the cut has taken material away (front, above the cut face), widened by margin."""
    return p.z > ZC - margin and p.y < margin


def on_cut(p):
    return (abs(p.z - ZC) < 1e-3 and p.y <= 1e-3) or (abs(p.y) < 1e-3 and p.z >= ZC - 1e-3)


def cut_front(o):
    k = C.box("_q", (-3, -3, ZC), (3, 0, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def shell(name, s_out, s_in, nu=60, nv=40):
    o = C.param_mesh(name, lambda th, ph: fruit_pt(th, ph, s_out), nu, nv)
    i = C.param_mesh(name + "_i", lambda th, ph: fruit_pt(th, ph, s_in), nu, nv)
    C.boolean(o, i)
    C.remove(i)
    return cut_front(o)


def skin_col(p, n):
    if on_cut(p):
        return H("#f9c27a")
    return L.lerp(H("#f2901f"), H("#e46f16"), L.smooth(-0.2, 0.35, L.fbm(p, 7)))


def glands(m, n=120):
    """Oil glands: small cavities just inside the peel surface. Drawn as points that sit under the skin, so they show on the cut."""
    out = []
    while len(out) < n:
        th = math.acos(rnd.uniform(-1, 1))
        ph = rnd.uniform(0, TAU)
        p = fruit_pt(th, ph, 0.972)
        if removed(p, 0.03):
            continue
        o = L.blob("gland", p, (0.024, 0.024, 0.02), subdiv=1)
        L.paint(o, lambda q, nn: H("#ffe27a"), m)
        out.append(o)
    return L.shade(L.join("oilglands", out), 60)


def carpels(m):
    """Segment walls: radial sheets from the axis to the albedo, one per segment boundary. Clipped flat at the cut."""
    objs = []
    nr, nj = 8, 9
    for k in range(NSEG):
        phi = TAU * k / NSEG
        clip = math.sin(phi) < -1e-6
        bm = bmesh.new()
        rows = []
        for i in range(nr):
            rho = 0.03 + (RIN - 0.03) * i / (nr - 1)
            h = 0.84 * math.sqrt(max(0.0, 1 - (rho / RIN) ** 2))
            row = []
            for j in range(nj):
                z = -h + 2 * h * j / (nj - 1)
                if clip:
                    z = min(z, ZC)
                row.append(bm.verts.new((rho * math.cos(phi), rho * math.sin(phi), z)))
            rows.append(row)
        for i in range(nr - 1):
            for j in range(nj - 1):
                bm.faces.new((rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = L.mesh_obj(f"carpel{k}", bm)
        L.paint(o, lambda q, nn: H("#f6ecc6"), m)
        objs.append(o)
    return L.join("carpels", objs)


def vesicles(m):
    """Juice sacs: elongated, pointing outward from the axis, on short stalks from the segment wall near the axis."""
    objs = []
    sector = TAU / NSEG
    for k in range(NSEG):
        phic = TAU * (k + 0.5) / NSEG
        for rc in (0.22, 0.42, 0.62):
            for f in (-0.22, 0.22):
                for zc in (-0.2, 0.0):          # kept below the cut face (ZC) so the front sacs are not sliced
                    phi = phic + f * sector
                    p = Vector((rc * math.cos(phi), rc * math.sin(phi), zc))
                    if removed(p, 0.06):
                        continue
                    rot = Matrix.Rotation(phi, 3, "Z") @ Matrix.Rotation(math.pi / 2, 3, "Y")
                    o = L.blob("sac", p, (0.05, 0.05, 0.125), rot=rot, subdiv=1)
                    L.paint(o, lambda q, nn: L.lerp(H("#ffb02e"), H("#ffc85a"), L.smooth(-0.3, 0.3, L.fbm(q, 12))), m)
                    objs.append(o)
                    base = p - Vector((math.cos(phi), math.sin(phi), 0)) * 0.125
                    inner = Vector((0.07 * math.cos(phi), 0.07 * math.sin(phi), zc))
                    st = L.tube("stalk", [inner, base], 0.012, sides=4)
                    L.paint(st, lambda q, nn: H("#f2c15a"), m)
                    objs.append(st)
    return L.shade(L.join("vesicles", objs), 70)


def seeds(m):
    """Seeds where the segments meet, near the axis, in some segments only (the card says seed number varies)."""
    objs = []
    for k in range(0, NSEG, 2):
        phi = TAU * (k + 0.5) / NSEG
        p = Vector((0.085 * math.cos(phi), 0.085 * math.sin(phi), 0.0))
        o = L.blob("seed", p, (0.05, 0.035, 0.07), rot=Matrix.Rotation(phi, 3, "Z"), subdiv=2)
        L.paint(o, lambda q, nn: L.lerp(H("#f3e6bd"), H("#b9a06a"), L.smooth(0.03, 0.07, abs(q.z))), m)
        objs.append(o)
    return L.join("seeds", objs)


def vascular(m):
    """Pipe bundles: one central pipe in the core, three on the stalk, and three per segment that end in the albedo."""
    parts = []
    parts.append(L.tube("pipe", [(0, 0, 1.22), (0, 0, 0.5), (0, 0, -0.45)], 0.02, sides=6))
    for a in (0, 120, 240):
        ang = math.radians(a)
        pts = [(0.03 * math.cos(ang), 0.03 * math.sin(ang), z) for z in (0.9, 1.0, 1.1, 1.2)]
        parts.append(L.tube("pipe", pts, 0.009, sides=5))
    sector = TAU / NSEG
    for k in range(NSEG):
        phic = TAU * (k + 0.5) / NSEG
        for phi in (phic, phic - 0.3 * sector, phic + 0.3 * sector):   # dorsal, then two septal
            keep = []
            for t in [0.22 + (1.3 - 0.22) * i / 21 for i in range(22)]:
                p = fruit_pt(t, phi, 0.92)
                if removed(p):
                    break
                keep.append(p)
            if len(keep) >= 2:
                parts.append(L.tube("pipe", keep, 0.011, sides=5))
    for t in parts:
        L.paint(t, lambda q, nn: H("#d9e26a"), m)
    return L.join("vascular", parts)


def stem(m_stalk, m_button):
    t = L.tube("pedicel", [(0.0, 0.0, 0.86), (0.005, 0.0, 1.0), (0.012, 0.0, 1.15), (0.02, 0.0, 1.3)],
               lambda u: 0.05 - 0.012 * u, sides=10)
    L.paint(t, lambda q, nn: H("#7b8a3a"), m_stalk)
    b = L.blob("button", (0.0, 0.0, 0.9), (0.085, 0.085, 0.035), subdiv=2)
    L.paint(b, lambda q, nn: H("#5f7029"), m_button)
    return L.join("stem", [t, b])


def build(tmp):
    m_skin = L.mat("skin", rough=0.36, coat=0.2)
    skin = shell("skin", 1.0, 0.955)
    L.paint(skin, skin_col, m_skin)
    L.shade(skin, 35)

    cut = shell("cuticle", 1.012, 1.0, nu=48, nv=30)
    L.paint(cut, lambda q, nn: H("#fff6cf"), L.mat("cuticle", rough=0.25, alpha=0.35, coat=0.3, double=True))
    L.shade(cut, 35)

    alb = shell("albedo", 0.955, RIN)
    L.paint(alb, lambda q, nn: H("#fbf7ea") if on_cut(q) else L.lerp(H("#f3ecd6"), H("#fffdf4"), L.smooth(-0.1, 0.3, L.fbm(q, 9))),
            L.mat("albedo", rough=0.8))
    L.shade(alb, 35)

    m_mem = L.mat("carpel", rough=0.5, coat=0.1, double=True)
    m_vesicle = L.mat("vesicle", rough=0.35, coat=0.2)
    m_vessel = L.mat("vessel", rough=0.4)
    m_gland = L.mat("gland", rough=0.4)
    m_seed = L.mat("seed", rough=0.45)

    parts = [
        ("stem", stem(L.mat("stalk", rough=0.6), L.mat("stalk_end", rough=0.6))),
        ("skin", skin),
        ("cuticle", cut),
        ("oilglands", glands(m_gland)),
        ("albedo", alb),
        ("vascular", vascular(m_vessel)),
        ("carpels", carpels(m_mem)),
        ("vesicles", vesicles(m_vesicle)),
        ("seeds", seeds(m_seed)),
    ]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
