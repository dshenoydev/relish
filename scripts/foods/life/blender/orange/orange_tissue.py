# Peel cross-section, simplified (orange, Citrus sinensis). Top to bottom: the wax film (cuticle), the coloured
# flavedo (skin) with its oil-gland cavities (oilglands), the white albedo, and the juice-sac cells (vesicles).
# Cells use the apple tissue's drawing method (tissue.py); sizes and the oil-gland depths are drawn for legibility,
# not measured. The card gives no depth for sweet orange glands, so depths here are illustrative.
import bmesh
import numpy as np
from mathutils import Vector, noise

import lib as L
import tissue as T
from lib import C, H

X, Y = T.X, T.Y                    # same block size as the apple tissue
FLAV = (0.74, 0.93)                # flavedo layer, bottom to top
ALB = (0.10, 0.74)                 # albedo layer
SAC = (-1.0, 0.10)                 # juice-sac cells at the bottom of the block
TOP = FLAV[1]
GLANDS = [(-0.62, -0.20, 0.84), (-0.05, -0.18, 0.80), (0.42, -0.22, 0.85), (0.85, -0.12, 0.79)]
EXPLODE = {"cuticle": (0.0, 0.9, 0.0), "skin": (0.0, 0.4, 0.0), "oilglands": (0.6, 0.6, 0.0),
           "albedo": (0.0, -0.15, 0.0), "vesicles": (0.0, -0.7, 0.0)}


def cuticle(m):
    """Wax film over the flavedo, slightly wavy, drawn thicker than life."""
    bm = bmesh.new()
    nx, ny = 60, 34
    xs = np.linspace(-X, X, nx + 1)
    ys = np.linspace(-Y, Y, ny + 1)
    V = [[bm.verts.new((x, y, TOP + 0.012 + 0.01 * noise.noise(Vector((x * 3, y * 3, 0.5))))) for x in xs] for y in ys]
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = L.mesh_obj("cuticle", bm)
    L.paint(o, lambda q, n: H("#fff6cf"), m)
    return o


def gland(m_lin, m_oil, x, y, z):
    """Oil gland: a lined cavity (hollow sphere) with its oil filling it."""
    o = L.blob("gl", (x, y, z), (0.075, 0.075, 0.07), subdiv=2)
    i = L.blob("gi", (x, y, z), (0.05, 0.05, 0.047), subdiv=2)
    C.boolean(o, i)
    C.remove(i)
    L.paint(o, lambda q, n: H("#e89a2e"), m_lin)
    oil = L.blob("oil", (x, y, z), (0.047, 0.047, 0.044), subdiv=2)
    L.paint(oil, lambda q, n: H("#ffef9a"), m_oil)
    return o, oil


def build(tmp):
    m_cell = L.mat("cellwall", rough=0.42, coat=0.15)

    # flavedo: one layer of small pigmented cells (carotenoid colour)
    seeds = T.jitter_grid(*FLAV, 0.135, 0.15, FLAV[1] - FLAV[0], 0.22)
    for p in seeds:
        p.z = sum(FLAV) / 2
    skin = T.layer("skin", seeds, (-X, -Y, FLAV[0]), (X, Y, FLAV[1]), (1, 1, 1), m_cell,
                   shrink=0.95, bevel=0.016, segments=1, rim=0.012, wall=H("#b84c14"), inside=H("#f2893a"))

    # oil glands
    m_lin = L.mat("gland_lining", rough=0.35)
    m_oil = L.mat("oil", rough=0.2, coat=0.3)
    gl = []
    for x, y, z in GLANDS:
        gl.extend(gland(m_lin, m_oil, x, y, z))
    oilglands = L.join("oilglands", gl)

    # albedo: large pale cells
    seeds = T.jitter_grid(*ALB, 0.27, 0.30, 0.30)
    albedo = T.layer("albedo", seeds, (-X, -Y, ALB[0]), (X, Y, ALB[1]), (1, 1, 0.82), m_cell,
                     shrink=0.93, bevel=0.05, segments=2, rim=0.016, wall=H("#d6cba0"), inside=H("#fbf6e2"))

    # juice-sac cells at the bottom
    seeds = T.jitter_grid(*SAC, 0.30, 0.30, 0.40)
    vesicles = T.layer("vesicles", seeds, (-X, -Y, SAC[0]), (X, Y, SAC[1]), (1, 1, 1), m_cell,
                       shrink=0.93, bevel=0.045, segments=2, rim=0.014, wall=H("#e0901f"), inside=H("#ffc24d"))

    parts = [("cuticle", cuticle(L.mat("cuticle", rough=0.25, alpha=0.4, coat=0.3, double=True))),
             ("skin", skin), ("oilglands", oilglands), ("albedo", albedo), ("vesicles", vesicles)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
