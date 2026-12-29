# Whole rice grain (caryopsis) cut lengthwise, simplified. Nodes are the part ids of src/foods/life/rice/anatomy.json:
# husk, bran, germ, endosperm.
# Shape: the card gives no outline and no size, so the oblong form is an illustrative drawing, not a measured one.
# Layers from outside in, as the 2020 study lists them: husk, pericarp, testa, aleurone, endosperm, with the embryo at
# the base. The pericarp, testa and aleurone are drawn as ONE bran band, because the 2026 seed-imaging study treats
# them as one layer when it describes brown rice. The subaleurone is not drawn here (it is on the tissue model).
# Husk: one thin shell. The real husk is two interlocking halves (lemma and palea); the card does not describe that.
# Germ: a lump at the base, set into the core. The card gives its place, not its shape or size.
# Not drawn: the ventral groove (crease) and the hilum (scar where the grain was attached).
# Long axis is Blender Z: the germ (base) at -Z, the apex at +Z. Cut: the front half (y < 0) is removed.
import math

import bmesh
from mathutils import Vector

import lib as L
from lib import C, H

LZ = 1.0                          # half length along the long axis
R0 = 0.42                         # half width at the middle
EXPLODE = {                       # glTF-space offsets for the "apart" view (glTF y up = Blender z)
    "husk": (0.0, 0.0, 0.55), "bran": (0.0, 0.0, 0.2), "germ": (0.3, 0.0, -0.3), "endosperm": (0.0, 0.0, -0.05)}


def grain_pt(th, ph, s, bump=0.0):
    """Point on the grain at angle th from the apex (th = 0 at +z), ph round the axis, scale s."""
    c = math.cos(th)
    u = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), c))
    r = s * R0 * math.sin(th) * (1 + 0.05 * c)
    if bump:
        r *= 1 + bump * L.fbm(u, 4, 3)
    return Vector((r * math.cos(ph), r * math.sin(ph), s * LZ * c))


def shell(name, s_out, s_in, bump=0.0):
    o = C.param_mesh(name, lambda th, ph: grain_pt(th, ph, s_out, bump), 72, 48)
    i = C.param_mesh(name + "_i", lambda th, ph: grain_pt(th, ph, s_in), 72, 48)
    C.boolean(o, i)
    C.remove(i)
    return C.cut(o)


def husk_col(p, n):
    return L.lerp(H("#d2b06a"), H("#a88446"), L.smooth(-0.2, 0.4, L.fbm(p, 5)))


def bran_col(p, n):
    return L.lerp(H("#a86f3c"), H("#7a4c28"), L.smooth(-0.3, 0.3, L.fbm(p, 6)))


def endo_col(p, n):
    return L.lerp(H("#f7f4ea"), H("#ece6d2"), L.smooth(0.7, 0.95, p.length))


def build_husk():
    o = shell("husk", 1.0, 0.96, bump=0.015)
    L.paint(o, husk_col, L.mat("husk", rough=0.55))
    return L.shade(o, 40)


def build_bran():
    o = shell("bran", 0.955, 0.86)
    L.paint(o, bran_col, L.mat("bran", rough=0.7))
    return L.shade(o, 40)


def build_endosperm():
    o = C.param_mesh("endosperm", lambda th, ph: grain_pt(th, ph, 0.85), 72, 48)
    C.cut(o)
    L.paint(o, endo_col, L.mat("endosperm", rough=0.8, spec=0.25))
    return L.shade(o, 40)


def build_germ():
    o = L.blob("germ", (0.0, 0.1, -0.8), (0.2, 0.18, 0.2), subdiv=3)
    # Cut at y = -0.03, not C.cut's y = 0: the husk, bran and endosperm are all cut at y = 0, and the germ sits inside the
    # endosperm, so an equal plane put the germ's flat face in the same plane as the endosperm's and it rendered black.
    k = C.box("_cut", (-10, -10, -10), (10, -0.03, 10))
    C.boolean(o, k)
    C.remove(k)
    C.finish_shading(o)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    L.paint(o, lambda p, n: H("#d9b86a"), L.mat("germ", rough=0.6, double=True))
    return L.shade(o, 40)


def build(tmp):
    parts = [("husk", build_husk()), ("bran", build_bran()), ("germ", build_germ()), ("endosperm", build_endosperm())]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
