# Skin and flesh cross-section of avocado, simplified, not to scale. Nodes are the part ids of
# src/foods/life/avocado/anatomy.json that a section can show: skin (the bumpy peel), flesh (the mesocarp), and
# idioblasts (the oil cells scattered through the flesh, card a-idioblast).
# What the card gives: a thick, bumpy skin; an oil-rich flesh; oil cells about 80 micrometres across, each with one
# large oil drop. It gives no cell shape for flesh or skin, so the flesh is drawn as a plain matrix with no cell
# outlines, and the skin as a single bumpy band with no cuticle or cell layers (none in an open source read).
# Drawn thicker than life; the block has no stated width, so the oil cells are sized for legibility.
import math
import random

import bmesh
import numpy as np
from mathutils import Vector

import lib as L
from lib import C, H, TAU

X, Y = 1.0, 0.55                  # half width, half depth of the block
Z_BOT = -0.9                      # bottom of the flesh
Z_SKIN = 0.74                     # flesh top = skin bottom
Z_TOP = 0.90                      # mean skin top (bumps added)
EXPLODE = {"skin": (0.0, 0.5, 0.0), "flesh": (0.0, -0.3, 0.0), "idioblasts": (0.0, -0.3, 0.6)}
rnd = random.Random(9)


def slab(name, zb, top_fn, nx=64, ny=36):
    """A closed block: flat bottom at zb, top surface z = top_fn(x, y), straight sides at the block edges."""
    bm = bmesh.new()
    xs = np.linspace(-X, X, nx + 1)
    ys = np.linspace(-Y, Y, ny + 1)
    T = [[bm.verts.new((x, y, top_fn(x, y))) for x in xs] for y in ys]
    B = [[bm.verts.new((x, y, zb)) for x in xs] for y in ys]
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((T[j][i], T[j][i + 1], T[j + 1][i + 1], T[j + 1][i]))
            bm.faces.new((B[j][i], B[j + 1][i], B[j + 1][i + 1], B[j][i + 1]))
    for i in range(nx):                                   # front and back walls
        bm.faces.new((T[0][i], B[0][i], B[0][i + 1], T[0][i + 1]))
        bm.faces.new((T[ny][i], T[ny][i + 1], B[ny][i + 1], B[ny][i]))
    for j in range(ny):                                   # left and right walls
        bm.faces.new((T[j][0], T[j + 1][0], B[j + 1][0], B[j][0]))
        bm.faces.new((T[j][nx], B[j][nx], B[j + 1][nx], T[j + 1][nx]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return L.mesh_obj(name, bm)


def cut(o):
    """Remove the y < 0 half so the section shows its inside (the oil cells sit inside the flesh)."""
    k = C.box("_q", (-3, -3, -3), (3, 0, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def recalc(o):
    """Booleans can leave faces inward; lit from outside they then render black. Recalculate outward."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def skin_top(x, y):
    return Z_TOP + 0.035 * L.fbm(Vector((x, y, 0.3)), 4, 3)


def skin_col(p, n):
    return L.lerp(H("#4e5a22"), H("#2b3216"), L.smooth(-0.3, 0.3, L.fbm(p, 4)))


def flesh_col(p, n):
    return L.lerp(H("#c9d277"), H("#f2e8a8"), L.smooth(Z_SKIN - 0.12, Z_SKIN, p.z))


def build_oilcells(m_wall, m_oil):
    """Oil cells lying in the cut plane: a wall ring around one oil drop, sliced open so the drop is visible."""
    pts = []
    tries = 0
    while len(pts) < 36 and tries < 4000:
        tries += 1
        p = Vector((rnd.uniform(-X + 0.12, X - 0.12), 0.0, rnd.uniform(Z_BOT + 0.15, Z_SKIN - 0.12)))
        if all((p - q).length > 0.2 for q in pts):
            pts.append(p)
    walls, oils = [], []
    for p in pts:
        # Each cell lies in the cut plane (y = 0): a flat ring of wall around a flat oil drop, so the section shows it
        # open. The ring is an outer ellipsoid minus a wider inner one, which leaves a thin band in the plane.
        o = L.blob("oilwall", p, (0.085, 0.04, 0.085), subdiv=2)
        i = L.blob("oilwall_i", p, (0.07, 0.07, 0.07), subdiv=2)
        C.boolean(o, i)
        C.remove(i)
        walls.append(recalc(cut(o)))
        oils.append(L.blob("oildrop", p, (0.06, 0.022, 0.06), subdiv=2))
    for o in walls:
        L.paint(o, lambda q, n: H("#d9a25a"), m_wall)
    for o in oils:
        L.paint(o, lambda q, n: H("#f2c33c"), m_oil)
    return L.join("idioblasts", walls + oils)


def build(tmp):
    skin = cut(slab("skin", Z_SKIN, skin_top))
    L.paint(skin, skin_col, L.mat("skin", rough=0.42, coat=0.15))
    L.shade(skin, 40)
    flesh = cut(slab("flesh", Z_BOT, lambda x, y: Z_SKIN))
    L.paint(flesh, flesh_col, L.mat("flesh", rough=0.5))
    L.shade(flesh, 40)
    idio = build_oilcells(L.mat("oilwall", rough=0.45), L.mat("oilcell", rough=0.2, coat=0.3))
    parts = [("skin", skin), ("flesh", flesh), ("idioblasts", idio)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
