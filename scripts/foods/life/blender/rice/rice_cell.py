# One rice endosperm storage cell with starch, simplified, cut in half so the inside shows.
# Nodes: cell_wall, amyloplast, starch_granule. These are cell-level names (as in the potato cell model), not part ids
# of anatomy.json.
# What the card gives (zoom.json z-starch-cell, anatomy.json): starch is built into granules inside amyloplasts,
# plastids that specialise in storing starch; granules tightly cluster into compound starch granules; the granules are
# polyhedral to spherical in shape (2020 study); the compound granules sit in a protein matrix.
# Drawn as choices, because the card gives none: the cell outline (a sphere; real endosperm cells are packed,
# many-sided), the number of amyloplasts (3) and of compound granules (2 per amyloplast), the granules per compound
# granule (7), and every size. The protein matrix is not a node here.
# Granule shape: a faceted sphere (icosphere, one subdivision), a drawing between the card's polyhedral and spherical
# ends. The card gives the range, not a shape, and no size.
# Not drawn: the nucleus, the cytoplasm, the vacuole and the cell membrane.
# The amyloplast is a see-through envelope: the card names an envelope but gives no shape for it.
import math
import random

from mathutils import Vector

import lib as L
from lib import C, H

R_CELL = 1.0
AMYLO = [((-0.30, 0.30, -0.10), (0.26, 0.24, 0.22)),
         ((0.28, 0.34, 0.18), (0.22, 0.22, 0.20)),
         ((0.05, 0.42, -0.36), (0.20, 0.20, 0.18))]
COMPOUND = 2                      # compound granules per amyloplast
GRAN_PER = 7                      # granules per compound granule
R_GRAN = 0.055
CLUSTER_R = 0.09                  # how far granules spread from their compound granule's centre
EXPLODE = {"cell_wall": (0.0, 0.0, 0.0), "amyloplast": (0.0, 0.0, 0.0), "starch_granule": (0.0, 0.0, 0.0)}
rnd = random.Random(3)


def sphere(name, r, nu=72, nv=48):
    return C.param_mesh(name, lambda th, ph: Vector((r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th))), nu, nv)


def build_wall():
    wall = sphere("cell_wall", R_CELL)
    inner = sphere("cell_wall_i", R_CELL * 0.93)
    C.boolean(wall, inner)
    C.remove(inner)
    C.cut(wall)
    L.paint(wall, lambda p, n: H("#e8d9b0"), L.mat("cell_wall", rough=0.6))
    return L.shade(wall, 35)


def unit_ball():
    while True:
        q = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        if q.length <= 1:
            return q


def build_amyloplasts():
    envs, grans = [], []
    m_gran = L.mat("starch_granule", rough=0.35)
    for i, (c, rad) in enumerate(AMYLO):
        env = C.ellipsoid("amyloplast%d" % i, rad[0], rad[1], rad[2], center=c, nu=48, nv=32)
        L.paint(env, lambda p, n: H("#c8e0a0"), L.mat("amyloplast", rough=0.3, alpha=0.35))
        envs.append(env)
        for _ in range(COMPOUND):
            # compound granule centre kept well inside the envelope (0.45 of its radii)
            q = unit_ball()
            cc = Vector(c) + Vector((q.x * rad[0] * 0.45, q.y * rad[1] * 0.45, q.z * rad[2] * 0.45))
            for _ in range(GRAN_PER):
                d = unit_ball() * CLUSTER_R
                g = L.blob("granule", cc + d, (R_GRAN, R_GRAN, R_GRAN), subdiv=1)
                L.paint(g, lambda pp, nn: H("#f6f1df"), m_gran)
                grans.append(g)
    return L.join("amyloplast", envs), L.join("starch_granule", grans)


def build(tmp):
    wall = build_wall()
    amylo, grans = build_amyloplasts()
    parts = [("cell_wall", wall), ("amyloplast", amylo), ("starch_granule", grans)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
