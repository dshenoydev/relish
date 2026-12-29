# One wheat endosperm cell, simplified, cut in half so the inside shows. Nodes: protein_matrix (the gluten network the
# card says the granules sit in), amyloplast (the plastid envelopes that hold the starch), starch_a (large lens-shaped
# A-type granules), starch_b (small spherical B-type granules).
# What the card gives (card w-starch, w-endosperm): starch is stored as granules inside amyloplasts; A-type granules are
# large and lens-shaped and form first; B-type granules are small and spherical; the granules sit in a continuous
# protein matrix.
# Not given by the card, so drawn as illustrative choices: the cell outline (a sphere), the number of amyloplasts (3),
# of A-type granules (2 or 3 per amyloplast) and of B-type granules (about 20 per amyloplast), their positions, and
# their sizes. The relative size of A and B is drawn by eye; the card gives no sizes. Granules are drawn larger than
# life for legibility.
# Not drawn: the nucleus, the cytoplasm, a cell wall (the card does not describe the endosperm cell wall) and any
# membrane around the protein matrix.
import math
import random

from mathutils import Matrix, Vector

import bmesh

import lib as L
from lib import C, H, TAU

R_CELL = 1.0
AMYLO = [((-0.30, 0.30, -0.10), (0.30, 0.28, 0.26)),
         ((0.30, 0.34, 0.18), (0.26, 0.24, 0.22)),
         ((0.02, 0.40, -0.40), (0.24, 0.22, 0.20))]
EXPLODE = {"protein_matrix": (0.0, 0.0, 0.0), "amyloplast": (0.0, 0.0, 0.0),
           "starch_a": (0.5, 0.0, 0.0), "starch_b": (-0.5, 0.0, 0.0)}
rnd = random.Random(3)


def sphere(name, r, nu=72, nv=48):
    return C.param_mesh(name, lambda th, ph: Vector((r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th))), nu, nv)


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


def random_rot():
    axis = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
    return Matrix.Rotation(rnd.uniform(0, TAU), 4, axis)


def place_granules(granules, centers):
    """Place granules inside amyloplasts on the y >= 0 side (the side that is kept). granules: (kind, count per envelope)."""
    placed = []
    for (c, rad) in centers:
        for kind, count in granules:
            made = 0
            tries = 0
            while made < count and tries < 4000:
                tries += 1
                q = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
                if q.length > 1:
                    continue
                p = Vector(c) + Vector((q.x * rad[0] * 0.7, q.y * rad[1] * 0.7, q.z * rad[2] * 0.7))
                gr = 0.13 if kind == "a" else 0.05
                if p.y < gr + 0.02 or p.length > 0.88:
                    continue
                if any((p - o).length < 0.9 * (gr + og) for (o, og, _) in placed):
                    continue
                placed.append((p, gr, kind))
                made += 1
    return placed


def build(tmp):
    matrix = cut(sphere("protein_matrix", R_CELL, 56, 36))
    L.paint(matrix, lambda p, n: H("#efe3b5"), L.mat("protein_matrix", rough=0.6, alpha=0.28))
    L.shade(matrix, 35)

    envs = []
    for i, (c, rad) in enumerate(AMYLO):
        env = C.ellipsoid("amyloplast%d" % i, rad[0], rad[1], rad[2], center=c, nu=48, nv=32)
        cut(env)
        L.paint(env, lambda p, n: H("#cfe6a6"), L.mat("amyloplast", rough=0.3, alpha=0.3))
        envs.append(env)
    amylo = L.join("amyloplast", envs)

    placed = place_granules([("a", 2), ("b", 20)], AMYLO)
    a_objs, b_objs = [], []
    m_a = L.mat("starch_a", rough=0.35)
    m_b = L.mat("starch_b", rough=0.35)
    for i, (p, gr, kind) in enumerate(placed):
        if kind == "a":
            o = L.blob("starch_a%d" % i, p, (gr, gr, gr * 0.38), rot=random_rot(), subdiv=2)
            L.paint(o, lambda q, n: L.lerp(H("#f7f1dc"), H("#fffdf4"), L.smooth(-0.5, 0.5, n.z)), m_a)
            a_objs.append(o)
        else:
            o = L.blob("starch_b%d" % i, p, (gr, gr, gr), subdiv=2)
            L.paint(o, lambda q, n: L.lerp(H("#f2ead0"), H("#ffffff"), L.smooth(-0.5, 0.5, n.z)), m_b)
            b_objs.append(o)
    parts = [("protein_matrix", matrix), ("amyloplast", amylo)]
    if a_objs:
        parts.append(("starch_a", L.join("starch_a", a_objs)))
    if b_objs:
        parts.append(("starch_b", L.join("starch_b", b_objs)))
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
