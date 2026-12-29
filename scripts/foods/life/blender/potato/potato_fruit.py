# Whole potato tuber cut lengthwise, simplified. Nodes are the part ids of src/foods/life/potato/anatomy.json that a
# whole tuber shows: skin, cortex (the flesh), eyes, heel.
# Not drawn: the vascular ring and the pith. They are named in the card's terms list but have no part id in
# anatomy.json and no card, so they get no node.
# Shape: the card gives no outline, so the oblong shape is an illustrative drawing, not a measured one.
# Long axis is Blender Z: the heel (stolon end) at -Z, the bud end at +Z.
# Sizes are drawn for legibility: the skin band is thicker than life. The card gives no skin thickness.
# Eyes: the card places them on the stolon nodes and does not give a count or spacing, so NEYES is an illustrative
# count spread along the length. The bud nearest the bud end is marked as the youngest, per the 2026 review's
# suggestion (endodormancy order); the review does not give spacing, so its position along the tuber is a choice.
# Cut: the front half (y < 0) is removed, so the flesh shows. Eyes are placed on the kept half's visible rim.
import math
import random

from mathutils import Vector

import lib as L
from lib import C, H, TAU

LZ = 1.0                          # half length along the long axis
R0 = 0.66                         # half width at the middle
NEYES = 7
EXPLODE = {                       # glTF-space offsets for the "apart" view (glTF y up = Blender z)
    "skin": (0.0, 0.0, 0.5), "cortex": (0.0, 0.0, -0.15), "eyes": (0.45, 0.15, 0.25), "heel": (0.0, -0.5, 0.0)}
rnd = random.Random(7)


def tuber_pt(th, ph, s, bump=0.0):
    """Point on the tuber at angle th from the bud pole (th = 0 at +z), ph round the axis, scale s.
    Slightly broader toward the bud end. bump adds a lumpy skin (fractal noise on the radius)."""
    c = math.cos(th)
    u = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), c))
    r = s * R0 * math.sin(th) * (1 + 0.08 * c)
    if bump:
        r *= 1 + bump * L.fbm(u, 4, 3)
    return Vector((r * math.cos(ph), r * math.sin(ph), s * LZ * c))


def cut(o):
    """Remove the y < 0 half, leaving a flat cut face at y = 0."""
    k = C.box("_q", (-3, -3, -3), (3, 0, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def shell(name, s_out, s_in, bump=0.0):
    o = C.param_mesh(name, lambda th, ph: tuber_pt(th, ph, s_out, bump), 72, 48)
    i = C.param_mesh(name + "_i", lambda th, ph: tuber_pt(th, ph, s_in), 72, 48)
    C.boolean(o, i)
    C.remove(i)
    return cut(o)


def skin_col(p, n):
    return L.lerp(H("#9a7448"), H("#6f4f2e"), L.smooth(-0.3, 0.3, L.fbm(p, 4)))


def cortex_col(p, n):
    """Pale flesh, a little darker toward the skin."""
    return L.lerp(H("#f0e2b0"), H("#fbf3d2"), L.smooth(0.80, 0.94, p.length))


def build_skin():
    o = shell("skin", 1.0, 0.955, bump=0.02)
    L.paint(o, skin_col, L.mat("skin", rough=0.7))
    return L.shade(o, 40)


def build_cortex():
    body = C.param_mesh("cortex", lambda th, ph: tuber_pt(th, ph, 0.948), 72, 48)
    cut(body)
    L.paint(body, cortex_col, L.mat("cortex", rough=0.55))
    return L.shade(body, 40)


def build_eyes(m_bud):
    """Small raised buds on the surface, on the kept half's rim so they show from the cut side."""
    buds = []
    zs = [-0.55 + (0.85 + 0.55) * i / (NEYES - 1) for i in range(NEYES)]
    youngest = max(range(NEYES), key=lambda i: zs[i])
    for i, z in enumerate(zs):
        z += rnd.uniform(-0.04, 0.04)
        th = math.acos(max(-1.0, min(1.0, z / LZ)))
        ph = rnd.uniform(0.08, 0.6)
        p = tuber_pt(th, ph, 1.0, bump=0.02)
        n = Vector((p.x, p.y, 0.0)).normalized()
        o = L.blob("eye", p - n * 0.012, (0.05, 0.05, 0.035), subdiv=1)
        col = H("#c0392b") if i == youngest else H("#e8d6a0")
        L.paint(o, lambda q, nn, c=col: c, m_bud)
        buds.append(o)
    return L.join("eyes", buds)


def build_heel(m):
    """The scar where the tuber was joined to its stolon: a short stub at the -z end, cut like the rest."""
    t = L.tube("heel", [(0.0, 0.0, -0.94), (0.0, 0.0, -1.0), (0.0, 0.0, -1.06)],
               lambda u: 0.17 - 0.04 * u, sides=14)
    cut(t)
    L.paint(t, lambda q, nn: H("#5e3f22"), m)
    return t


def build(tmp):
    skin = build_skin()
    cortex = build_cortex()
    eyes = build_eyes(L.mat("bud", rough=0.5))
    heel = build_heel(L.mat("heel", rough=0.8))
    parts = [("skin", skin), ("cortex", cortex), ("eyes", eyes), ("heel", heel)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
