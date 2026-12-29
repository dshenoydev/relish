# Bran and endosperm cross-section, a flat-sided slice through the grain edge. NOT TO SCALE.
# Nodes are the part ids of anatomy.json that this view shows: bran, endosperm.
# Layers from outside in (zoom.json cards z-bran and z-endosperm): bran (pericarp, seed coat and aleurone), then the
# subaleurone (dense protein bodies), then the central starchy endosperm (compound starch granules in a protein matrix).
# The bran node shows the pericarp+testa band and the aleurone band in two colours; the sources treat them as one
# bran layer, so the split is a drawing choice. The aleurone colour is also a choice, not a measured colour.
# Band widths are illustrative: the sources give no layer thickness. Granules are faceted spheres placed at random;
# their count, size and spacing are not from a source. Compound granules are drawn as small clusters.
# Frame: the slice lies in the x-z plane, centred on +z; y is the depth of the slice.
import math
import random

from mathutils import Vector

import lib as L
from lib import C, H

HALF_ANGLE = 1.05                 # radians either side of the centre line
DEPTH = 0.5                       # half depth of the slice along y
SEG = 28                          # arc points per band edge
BANDS = [                         # (node, name, r_in, r_out, colour)
    ("bran", "pericarp_testa", 0.90, 1.00, "#9b6a3a"),
    ("bran", "aleurone", 0.84, 0.90, "#c9a24e"),
    ("endosperm", "subaleurone", 0.74, 0.84, "#e6d6a2"),
    ("endosperm", "central", 0.30, 0.74, "#f3eee0"),
]
EXPLODE = {"bran": (0.0, 0.25, 0.0), "endosperm": (0.0, -0.25, 0.0)}
COMPOUND = 34                     # compound granules (clusters) in the central zone
rnd = random.Random(11)


def arc(r, a0, a1):
    return [(r * math.sin(a), r * math.cos(a)) for a in [a0 + (a1 - a0) * i / SEG for i in range(SEG + 1)]]


def band_poly(r0, r1):
    """Closed outline of the sector between radii r0 and r1: outer arc one way, inner arc back."""
    return arc(r1, -HALF_ANGLE, HALF_ANGLE) + arc(r0, HALF_ANGLE, -HALF_ANGLE)


def band(node, name, r0, r1, col):
    o = C.prism(name, band_poly(r0, r1), y0=-DEPTH, y1=DEPTH)
    L.paint(o, lambda p, n, c=col: H(c), L.mat(name, rough=0.6, double=True))
    return o


def granules():
    """Compound starch granules: small clusters of faceted spheres in the central zone."""
    out = []
    m = L.mat("starch_granule", rough=0.35, double=True)
    for _ in range(COMPOUND):
        a = rnd.uniform(-HALF_ANGLE * 0.9, HALF_ANGLE * 0.9)
        r = rnd.uniform(0.38, 0.66)
        y = rnd.uniform(-DEPTH * 0.7, DEPTH * 0.7)
        c = Vector((r * math.sin(a), y, r * math.cos(a)))
        for _ in range(rnd.randint(4, 6)):
            p = c + Vector((rnd.uniform(-0.06, 0.06), rnd.uniform(-0.05, 0.05), rnd.uniform(-0.06, 0.06)))
            g = L.blob("granule", p, (0.07, 0.07, 0.07), subdiv=1)
            L.paint(g, lambda q, nn: H("#fffdf5"), m)
            out.append(g)
    return out


def build(tmp):
    parts = {"bran": [], "endosperm": []}
    for node, name, r0, r1, col in BANDS:
        parts[node].append(band(node, name, r0, r1, col))
    parts["endosperm"] += granules()
    bran = L.join("bran", parts["bran"])
    endo = L.join("endosperm", parts["endosperm"])
    return [L.node(bran, "bran", EXPLODE["bran"]), L.node(endo, "endosperm", EXPLODE["endosperm"])]
