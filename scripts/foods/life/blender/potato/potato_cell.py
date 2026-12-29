# One potato storage cell (parenchyma), simplified, cut in half so the inside shows. Nodes: cell_wall, amyloplast,
# starch_granule. The anatomy.json part ids are tissue-level, so these three names are cell-level and are not ids there.
# What the card gives (p-starch): starch is stored as granules inside plastids called amyloplasts, in the storage cells.
# Starch is alpha-glucan chains (alpha-1,4 linked, alpha-1,6 branched) in a complex granular structure.
# Not given by the card, so drawn as the one open choice: the cell's outline (a sphere), the granule shape (a sphere,
# as the brief asks), the number of granules and amyloplasts (3 and 9 each, illustrative), and their size.
# Not drawn: the nucleus, the cytoplasm, the vacuole, the pale membranes and the leaf-type transitory starch.
# The amyloplast is drawn as a see-through envelope: the card names an envelope membrane but gives no shape for it.
import math
import random

from mathutils import Vector

import lib as L
from lib import C, H

R_CELL = 1.0
AMYLO = [((-0.30, 0.30, -0.10), (0.26, 0.24, 0.22)),
         ((0.28, 0.34, 0.18), (0.22, 0.22, 0.20)),
         ((0.05, 0.42, -0.36), (0.20, 0.20, 0.18))]
NGRAN = 9
R_GRAN = 0.075
EXPLODE = {"cell_wall": (0.0, 0.0, 0.0), "amyloplast": (0.0, 0.0, 0.0), "starch_granule": (0.0, 0.0, 0.0)}
rnd = random.Random(3)


def sphere(name, r, nu=72, nv=48):
    return C.param_mesh(name, lambda th, ph: Vector((r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th))), nu, nv)


def cut(o):
    k = C.box("_q", (-3, -3, -3), (3, 0, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def build_wall():
    wall = sphere("cell_wall", R_CELL)
    inner = sphere("cell_wall_i", R_CELL * 0.93)
    C.boolean(wall, inner)
    C.remove(inner)
    cut(wall)
    L.paint(wall, lambda p, n: H("#e8d9b0"), L.mat("cell_wall", rough=0.6))
    return L.shade(wall, 35)


def build_amyloplasts():
    envs, grans = [], []
    m_gran = L.mat("granule", rough=0.35)
    for i, (c, rad) in enumerate(AMYLO):
        env = C.ellipsoid("amyloplast%d" % i, rad[0], rad[1], rad[2], center=c, nu=48, nv=32)
        L.paint(env, lambda p, n: H("#c8e0a0"), L.mat("amyloplast", rough=0.3, alpha=0.35))
        envs.append(env)
        for _ in range(NGRAN):
            # place granules inside the envelope, kept inside by scaling the random point to 0.7 of its radii
            while True:
                q = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
                if q.length <= 1:
                    break
            p = Vector(c) + Vector((q.x * rad[0] * 0.7, q.y * rad[1] * 0.7, q.z * rad[2] * 0.7))
            g = L.blob("granule", p, (R_GRAN, R_GRAN, R_GRAN), subdiv=2)
            L.paint(g, lambda pp, nn: H("#f6f1df"), m_gran)
            grans.append(g)
    return L.join("amyloplast", envs), L.join("starch_granule", grans)


def build(tmp):
    wall = build_wall()
    amylo, grans = build_amyloplasts()
    parts = [("cell_wall", wall), ("amyloplast", amylo), ("starch_granule", grans)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
