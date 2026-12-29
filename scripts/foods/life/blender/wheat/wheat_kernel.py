# Whole wheat grain (caryopsis) cut lengthwise, simplified. Nodes are the part ids of src/foods/life/wheat/anatomy.json:
#   bran       the outer layers: pericarp, testa, nucellar layer and the aleurone (card w-bran puts the aleurone in bran)
#   germ       the embryo and the scutellum (card w-germ)
#   endosperm  the starchy core (card w-endosperm)
#   crease     the pigment strand that lies in the crease (card w-crease)
# What the card gives: a caryopsis (one seed, its coat fused to the fruit wall is general biology), bran as several layers,
# the aleurone as the layer just inside the seed coat, the crease as a seam along one face with a band of coloured
# tissue beneath it, and the germ at one end.
# Drawn as an illustrative shape: the outline is an ovoid with the crease as a groove on the -x face; the card gives no
# outline or sizes, so the proportions are ours. The germ is placed on the opposite face from the crease, low on the
# kernel (the card does not give its position; this is the usual arrangement and is drawn as such).
# Not drawn: the brush hairs at the crease (the card says no source describes them, so they are left out), the vascular
# tissue, and the discontinuity in the bran over the crease (the bran is drawn continuous, with the groove only).
# The scutellum is drawn as a flat plate with no cell shape (the card gives none).
# Layers are drawn thicker than life. Cut: the y < 0 half is removed so the lengthwise section shows the layers.
import math
import random

from mathutils import Vector

import bmesh

import lib as L
from lib import C, H

A, B, CL = 0.5, 0.44, 1.0          # half width (x), half depth (y), half length (z)
GROOVE = 0.2                       # crease depth as a fraction of the radius, on the -x face
S_BRAN, S_ALEU = 0.90, 0.865       # scale of the bran inner surface and of the aleurone inner surface
EXPLODE = {"bran": (0.0, 0.0, 0.0), "germ": (0.8, 0.0, -0.3), "endosperm": (0.0, 0.0, 0.0), "crease": (-0.7, 0.0, 0.0)}
rnd = random.Random(7)


def surf(s, th, ph):
    """Point on the grain surface at scale s: th from +z pole, ph round the long axis. ph = pi is the crease."""
    g = math.exp(-((ph - math.pi) / 0.22) ** 2)
    r = math.sin(th) * (1 - GROOVE * g)
    return Vector((A * s * r * math.cos(ph), B * s * r * math.sin(ph), CL * s * math.cos(th)))


def solid(name, s):
    return C.param_mesh(name, lambda th, ph: surf(s, th, ph), 96, 72)


def recalc(o):
    """Booleans can leave faces inward; lit from outside they then render black. Recalculate outward."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def cut(o, y=0.004):
    """Remove the y < y0 half (the 0.004 offset keeps the cut plane off the mesh vertices). The germ uses y0 = -0.03 so its
    cut face lies in front of the endosperm's cut face (the viewer is on the -y side); equal planes z-fight."""
    k = C.box("_q", (-3, -3, -3), (3, y, 3))
    C.boolean(o, k)
    C.remove(k)
    return recalc(o)


def tissue_color(p):
    return L.lerp(H("#b98a52"), H("#8a5a2e"), L.smooth(-0.3, 0.3, L.fbm(p, 4)))


def build_bran_and_aleurone():
    outer = solid("bran_outer", 1.0)
    inner = solid("bran_inner", S_BRAN)
    C.boolean(outer, inner)
    C.remove(inner)
    cut(outer)
    m_bran = L.mat("bran", rough=0.55)
    L.paint(outer, lambda p, n: tissue_color(p), m_bran)
    L.shade(outer, 40)

    ale_out = solid("aleurone_outer", S_BRAN)
    ale_in = solid("aleurone_inner", S_ALEU)
    C.boolean(ale_out, ale_in)
    C.remove(ale_in)
    cut(ale_out)
    L.paint(ale_out, lambda p, n: L.lerp(H("#c98b3c"), H("#e0b060"), L.smooth(-0.3, 0.3, L.fbm(p, 8, 2))), m_bran)
    L.shade(ale_out, 40)
    return L.join("bran", [outer, ale_out])


def build_germ(core):
    """Embryo and scutellum, solids that overlap the endosperm at the base."""
    emb_spec = ((0.13, 0.15, 0.20), (0.16, 0.0, -0.56))
    scu_spec = ((0.07, 0.20, 0.22), (0.13, 0.0, -0.42))
    parts = []
    # The two cut faces must not be coplanar: at equal y0 they overlap in one plane and the renderer shows a black
    # patch where they fight. The scutellum is cut slightly further in front (y0 = -0.06) so its face sits clear of the embryo's.
    for nm, (r, c), y0 in (("embryo", emb_spec, -0.03), ("scutellum", scu_spec, -0.06)):
        parts.append(cut(C.ellipsoid(nm, r[0], r[1], r[2], center=c, nu=64, nv=48), y0))
    # No cavity is cut from the endosperm: the germ overlaps it (cutting a cavity left a black hole).
    m_germ = L.mat("germ", rough=0.5, double=True)   # double-sided: a cut face with inward normals still shows its colour
    L.paint(parts[0], lambda p, n: L.lerp(H("#b9b25a"), H("#d8cc78"), L.smooth(-0.4, 0.4, p.z)), m_germ)
    L.paint(parts[1], lambda p, n: H("#dcc678"), m_germ)
    for o in parts:
        L.shade(o, 40)
    return L.join("germ", parts)


def build_crease():
    """The pigment strand: a band of coloured tissue along the crease, set on the boundary of aleurone and endosperm."""
    pts = [surf(0.875, th, math.pi) for th in [0.12 + i * (math.pi - 0.24) / 23 for i in range(24)]]
    strand = cut(L.tube("crease", pts, 0.04, sides=12))
    L.paint(strand, lambda p, n: H("#6b2f1a"), L.mat("crease", rough=0.6))
    L.shade(strand, 40)
    return strand


def build(tmp):
    bran = build_bran_and_aleurone()
    core = cut(solid("endosperm", S_ALEU))
    L.paint(core, lambda p, n: L.lerp(H("#e9d9a4"), H("#fbf8ee"), L.smooth(0.0, 0.3, L.fbm(p, 10, 2))), L.mat("endosperm", rough=0.6))
    L.shade(core, 40)
    germ = build_germ(core)
    crease = build_crease()
    parts = [("bran", bran), ("germ", germ), ("endosperm", core), ("crease", crease)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
