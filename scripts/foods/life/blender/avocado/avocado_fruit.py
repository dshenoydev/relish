# Whole avocado cut lengthwise, simplified. Nodes are the part ids of src/foods/life/avocado/anatomy.json:
# stem (pedicel), skin, flesh (mesocarp), idioblasts (oil cells), vascular (pipes in the stalk), seeds (the stone).
# The seed coat (card a-seedcoat) is not a part id, so it is joined into the seeds node.
# Shape: the card gives no outline, so the pear shape here is an illustrative drawing, not a measured one.
# Sizes are drawn for legibility, not to scale: the skin and the seed coat are thicker than life, the oil cells are
# about 20 times life size (the card says about 80 micrometres), and their count is set so they fill about 1 to 2% of
# the flesh volume (the card says up to 2% of the edible volume). The stone is drawn as a large ellipsoid; its share
# of the fruit's volume is not checked against the card's 15 to 25% weight figure.
# Not drawn: the flesh's own pipe layout (the card does not describe it), a cuticle layer on the skin (no open source
# read covers it), and a calyx (no card).
# Cut: the front half (y < 0) is removed so the stone and the flesh show.
import math
import random

from mathutils import Vector

import bmesh
from mathutils import Vector

import lib as L
from lib import C, H, TAU

LZ = 1.0                          # half length along the long axis (stalk pole at +z)
R0 = 0.72                         # half width at the broad base
SEED_C = Vector((0.0, 0.0, -0.16))
SEED_R = Vector((0.40, 0.40, 0.50))
NSKIN, NFLESH = 60, 40
EXPLODE = {                       # glTF-space offsets for the "apart" view (y up; glTF y = Blender z)
    "stem": (0.0, 0.7, 0.0), "skin": (0.0, 0.0, 0.8), "vascular": (0.5, 0.5, 0.0),
    "flesh": (-0.8, 0.0, 0.0), "idioblasts": (-0.8, 0.0, 0.5), "seeds": (0.0, -0.6, 0.0)}
rnd = random.Random(5)


def fruit_pt(th, ph, s, bump=0.0):
    """Point on the fruit at angle th from the stalk pole (th = 0 at +z), ph round the axis, scale s.
    Pear outline: narrow stalk end, broad base. bump adds a lumpy skin (fractal noise on the radius)."""
    c = math.cos(th)
    u = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), c))
    r = s * R0 * math.sin(th) * (1 + 0.14 * (-c))
    if bump:
        r *= 1 + bump * L.fbm(u, 5, 3)
    z = s * LZ * c - 0.05 * s * math.exp(-(th / 0.25) ** 2)   # small dimple at the stalk
    return Vector((r * math.cos(ph), r * math.sin(ph), z))


def cut(o):
    """Remove the y < 0 half, leaving a flat cut face at y = 0."""
    k = C.box("_q", (-3, -3, -3), (3, 0, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def shell(name, s_out, s_in, bump=0.0):
    o = C.param_mesh(name, lambda th, ph: fruit_pt(th, ph, s_out, bump), 60, 40)
    i = C.param_mesh(name + "_i", lambda th, ph: fruit_pt(th, ph, s_in), 60, 40)
    C.boolean(o, i)
    C.remove(i)
    return cut(o)


def skin_col(p, n):
    return L.lerp(H("#4e5a22"), H("#2b3216"), L.smooth(-0.3, 0.3, L.fbm(p, 4)))


def flesh_col(p, n):
    """Pale green-yellow near the skin, cream toward the stone."""
    return L.lerp(H("#c9d277"), H("#f2e8a8"), L.smooth(0.80, 0.96, p.length))


def is_in_seed(p, grow=0.0):
    rx, ry, rz = SEED_R.x + grow, SEED_R.y + grow, SEED_R.z + grow
    return ((p.x / rx) ** 2 + (p.y / ry) ** 2 + ((p.z - SEED_C.z) / rz) ** 2) < 1.0


def stem(m):
    t = L.tube("pedicel", [(0.0, 0.0, 0.92), (0.01, 0.0, 1.05), (0.02, 0.0, 1.18), (0.03, 0.0, 1.28)],
               lambda u: 0.05 - 0.02 * u, sides=10)
    cut(t)
    L.paint(t, lambda q, nn: H("#6b5a2e"), m)
    return t


def vascular(m):
    """Pipe bundles in the stalk only (the card describes the stalk-end pipes, not the flesh's)."""
    pipes = []
    for a in (30, 70, 110, 150):
        ang = math.radians(a)
        pts = [(0.024 * math.cos(ang), 0.024 * math.sin(ang), z) for z in (0.94, 1.05, 1.16, 1.26)]
        pipes.append(L.tube("pipe", pts, 0.008, sides=5))
    for p in pipes:
        L.paint(p, lambda q, nn: H("#e4e08a"), m)
    return L.join("vascular", pipes)


def build_skin():
    o = shell("skin", 1.0, 0.955, bump=0.02)
    L.paint(o, skin_col, L.mat("skin", rough=0.42, coat=0.15))
    return L.shade(o, 40)


def fix_normals(o):
    """Boolean cuts can leave faces pointing inward; back-face culling then hides the surface. Recalculate outward."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def build_flesh():
    # Sits inside the skin band (0.955 to 1.0) so its outer face is hidden by the skin and does not z-fight with it.
    body = C.param_mesh("flesh", lambda th, ph: fruit_pt(th, ph, 0.97), 60, 40)
    seedsolid = C.ellipsoid("_sd", SEED_R.x * 1.02, SEED_R.y * 1.02, SEED_R.z * 1.02, center=tuple(SEED_C), nu=48, nv=32)
    C.boolean(body, seedsolid)
    C.remove(seedsolid)
    cut(body)
    fix_normals(body)
    L.paint(body, flesh_col, L.mat("flesh", rough=0.5))
    return L.shade(body, 40)


def build_idioblasts(m_oil):
    """Oil cells scattered through the flesh (kept to the cut half). Drawn about 20 times life size."""
    walls, oils = [], []
    target, tries = 200, 0
    while len(oils) < target and tries < 40000:
        tries += 1
        th = math.acos(rnd.uniform(-1, 1))
        ph = rnd.uniform(0, TAU)
        s = 0.90 * math.sqrt(rnd.random())
        p = fruit_pt(th, ph, s)
        if p.y < 0.03 or is_in_seed(p, 0.07) or p.length > 0.9:
            continue
        r = 0.028
        o = L.blob("oilcell", p, (r, r, r), subdiv=1)
        L.paint(o, lambda q, nn: H("#f2c33c"), m_oil)
        oils.append(o)
    out = L.join("idioblasts", oils)
    return L.shade(out, 60)


def build_seeds():
    """The stone: its coat (a thin shell) and the body inside it. Both cut at the same plane."""
    outer = C.ellipsoid("coat_o", SEED_R.x, SEED_R.y, SEED_R.z, center=tuple(SEED_C), nu=64, nv=40)
    inner = C.ellipsoid("coat_i", SEED_R.x * 0.94, SEED_R.y * 0.94, SEED_R.z * 0.94, center=tuple(SEED_C), nu=64, nv=40)
    C.boolean(outer, inner)
    C.remove(inner)
    cut(outer)
    body = C.ellipsoid("stone", SEED_R.x * 0.945, SEED_R.y * 0.945, SEED_R.z * 0.945, center=tuple(SEED_C), nu=64, nv=40)
    cut(body)
    L.paint(outer, lambda q, nn: H("#8a5a32"), L.mat("seedcoat", rough=0.55))
    L.paint(body, lambda q, nn: H("#f3e6bd") if q.z > -0.2 else H("#e6d9a8"), L.mat("stone", rough=0.45))
    return L.join("seeds", [outer, body])


def build(tmp):
    skin = build_skin()
    flesh = build_flesh()
    m_oil = L.mat("oilcell", rough=0.2, coat=0.3)
    idio = build_idioblasts(m_oil)
    veins = vascular(L.mat("vessel", rough=0.4))
    stalk = stem(L.mat("stalk", rough=0.6))
    seeds = build_seeds()
    parts = [("stem", stalk), ("skin", skin), ("flesh", flesh), ("idioblasts", idio), ("vascular", veins), ("seeds", seeds)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
