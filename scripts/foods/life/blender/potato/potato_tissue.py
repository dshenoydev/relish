# Skin and cortex cross-section of a potato, simplified, not to scale. Nodes are the part ids of
# src/foods/life/potato/anatomy.json that a section shows: skin and cortex.
# What the card gives: the skin is a periderm of three cell layers, outside to inside: phellem (protective, cork),
# phellogen (the growing layer), phelloderm (storage). The cortex is storage parenchyma, and the periderm sits on it.
# The card gives no thickness for any layer, and no cell shape, count or colour zone for the cortex.
# So: the three layers are drawn as three bands of one node, their thickness is illustrative, and the cortex is a
# plain block with no cell outlines and no starch (starch is in cell.glb).
# Drawn thicker than life; the block has no stated width.
# Not drawn: the epidermis (above the periderm; no card gives it a part id) and any cell outlines.
import numpy as np
import bmesh
from mathutils import Vector

import lib as L
from lib import C, H

X, Y = 1.0, 0.55                  # half width, half depth of the block
Z_BOT = -0.9                      # bottom of the cortex
Z_CORT = 0.66                     # top of the cortex (mean)
BAND = {"phelloderm": 0.07, "phellogen": 0.03, "phellem": 0.07}   # band thicknesses, drawn not measured
EXPLODE = {"skin": (0.0, 0.0, 0.5), "cortex": (0.0, 0.0, -0.3)}


def wobble(x, y):
    """Small bumpy variation along the top (the card says nothing about it, so it is kept small)."""
    return 0.03 * L.fbm(Vector((x * 0.5, y * 0.5, 0.0)), 3.0, 2)


def block(zb, zt, nx=24, ny=8):
    """A closed slab between bottom fn zb(x, y) and top fn zt(x, y); its sides are straight walls at the block edges."""
    bm = bmesh.new()
    xs = np.linspace(-X, X, nx + 1)
    ys = np.linspace(-Y, Y, ny + 1)
    T = [[bm.verts.new((x, y, zt(x, y))) for x in xs] for y in ys]
    B = [[bm.verts.new((x, y, zb(x, y))) for x in xs] for y in ys]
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
    return bm


def mesh(name, bm):
    return L.mesh_obj(name, bm)


def build_skin():
    """Three periderm bands stacked from the cortex top outward: phelloderm, phellogen, phellem (outermost)."""
    z0 = lambda x, y: Z_CORT + wobble(x, y)
    z1 = lambda x, y: z0(x, y) + BAND["phelloderm"]
    z2 = lambda x, y: z1(x, y) + BAND["phellogen"]
    z3 = lambda x, y: z2(x, y) + BAND["phellem"]
    bands = [
        ("phelloderm", z0, z1, "#e9d9a4"),
        ("phellogen", z1, z2, "#c9a06a"),
        ("phellem", z2, z3, "#7a5230"),
    ]
    objs = []
    for nm, lo, hi, col in bands:
        o = mesh(nm, block(lo, hi))
        L.paint(o, lambda p, n, c=col: H(c), L.mat(nm, rough=0.7))
        objs.append(o)
    return L.join("skin", objs)


def build_cortex():
    o = mesh("cortex", block(lambda x, y: Z_BOT, lambda x, y: Z_CORT + wobble(x, y) - 0.001))
    L.paint(o, lambda p, n: L.lerp(H("#f0e2b0"), H("#fbf3d2"), L.smooth(-0.9, 0.6, p.z)), L.mat("cortex", rough=0.55))
    return o


def build(tmp):
    skin = build_skin()
    cortex = build_cortex()
    parts = [("skin", skin), ("cortex", cortex)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
