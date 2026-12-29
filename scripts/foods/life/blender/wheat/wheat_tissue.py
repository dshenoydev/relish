# Cross-section through the wheat grain wall and endosperm, simplified and NOT to scale. Nodes are part ids of
# src/foods/life/wheat/anatomy.json: bran (pericarp, testa, nucellar layer and aleurone, which card w-bran groups as
# bran) and endosperm (card w-endosperm).
# What the card gives: bran is several layers, the aleurone is the layer just inside the seed coat, and the endosperm
# is starch granules in a continuous protein matrix (card w-endosperm, 2026 paper). The card gives no layer thicknesses
# and no cell shapes, so the layers are flat bands with no cell outlines, and their thicknesses are illustrative.
# Painted: the endosperm is a protein matrix (golden) with starch granules (white) as surface speckle, not separate
# granules; the speckle is a noise pattern, not a count.
# Cut: the y < 0 half is removed so the flat section shows.
import bmesh
import numpy as np
from mathutils import Vector

import lib as L
from lib import C, H

X, Y = 1.0, 0.55
Z_BOT = -0.9
Z_EN = 0.52        # top of endosperm = bottom of aleurone
Z_AL = 0.62        # top of aleurone = bottom of bran
Z_TOP = 0.84       # mean outer surface of bran (the outer wave is added)
EXPLODE = {"bran": (0.0, 0.5, 0.0), "endosperm": (0.0, -0.3, 0.0)}


def slab(name, zb, top_fn, nx=64, ny=36):
    """Closed block: flat bottom at zb, top z = top_fn(x, y), straight sides at the block edges."""
    bm = bmesh.new()
    xs = np.linspace(-X, X, nx + 1)
    ys = np.linspace(-Y, Y, ny + 1)
    T = [[bm.verts.new((x, y, top_fn(x, y))) for x in xs] for y in ys]
    B = [[bm.verts.new((x, y, zb)) for x in xs] for y in ys]
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((T[j][i], T[j][i + 1], T[j + 1][i + 1], T[j + 1][i]))
            bm.faces.new((B[j][i], B[j + 1][i], B[j + 1][i + 1], B[j][i + 1]))
    for i in range(nx):
        bm.faces.new((T[0][i], B[0][i], B[0][i + 1], T[0][i + 1]))
        bm.faces.new((T[ny][i], T[ny][i + 1], B[ny][i + 1], B[ny][i]))
    for j in range(ny):
        bm.faces.new((T[j][0], T[j + 1][0], B[j + 1][0], B[j][0]))
        bm.faces.new((T[j][nx], B[j][nx], B[j + 1][nx], T[j + 1][nx]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return L.mesh_obj(name, bm)


def recalc(o):
    """Booleans can leave faces inward; lit from outside they then render black. Recalculate outward."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def cut(o):
    k = C.box("_q", (-3, -3, -3), (3, 0.004, 3))
    C.boolean(o, k)
    C.remove(k)
    return recalc(o)


def bran_top(x, y):
    return Z_TOP + 0.03 * L.fbm(Vector((x, y, 0.3)), 4, 3)


def bran_col(p, n):
    return L.lerp(H("#8b5a2b"), H("#c99a63"), L.smooth(Z_AL, Z_TOP, p.z))


def aleurone_col(p, n):
    return L.lerp(H("#c98b3c"), H("#e0b060"), L.smooth(-0.3, 0.3, L.fbm(p, 8, 2)))


def endosperm_col(p, n):
    # Starch granules as white speckle in a golden protein matrix (a noise threshold, not a count).
    return L.lerp(H("#e9d9a4"), H("#fbf8ee"), L.smooth(0.15, 0.35, L.fbm(p, 10, 2)))


def build(tmp):
    m_bran = L.mat("bran", rough=0.55)
    bran = cut(slab("bran", Z_AL, bran_top))
    L.paint(bran, bran_col, m_bran)
    L.shade(bran, 40)
    ale = cut(slab("aleurone", Z_EN, lambda x, y: Z_AL))
    L.paint(ale, aleurone_col, m_bran)
    L.shade(ale, 40)
    bran = L.join("bran", [bran, ale])
    endo = cut(slab("endosperm", Z_BOT, lambda x, y: Z_EN))
    L.paint(endo, endosperm_col, L.mat("endosperm", rough=0.6))
    L.shade(endo, 40)
    parts = [("bran", bran), ("endosperm", endo)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
