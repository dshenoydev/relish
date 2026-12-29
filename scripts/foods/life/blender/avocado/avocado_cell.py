# One avocado oil cell (idioblast), simplified, cut in half so the drop shows. Nodes: wall, oildrop.
# What the card gives (a-idioblast): a large cell about 80 micrometres across, with one big drop of oil sitting in a
# sac that is outside the cell's living contents, and a wall described as several layers (that layering is marked
# unverified in the card, so it is drawn as one layer).
# Not drawn: the living contents (cytoplasm, nucleus), because the card gives no shape or detail for them. The sac
# around the drop is drawn as the drop's own surface, not as a separate membrane.
# No outline is given by the card, so the cell is drawn as a sphere, and that is the one shape the card leaves open.
# Layers are drawn thicker than life; the drop fills most of the cell, as the card's single large drop implies.
import math

from mathutils import Vector

import lib as L
from lib import C, H

R_CELL = 1.0
EXPLODE = {"wall": (-0.5, 0.0, 0.0), "oildrop": (0.9, 0.0, 0.0)}


def sphere(name, r, nu=72, nv=48):
    return C.param_mesh(name, lambda th, ph: Vector((r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th))), nu, nv)


def cut(o):
    k = C.box("_q", (-3, -3, -3), (3, 0, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def build(tmp):
    wall = sphere("wall", R_CELL)
    inner = sphere("wall_i", R_CELL * 0.93)
    C.boolean(wall, inner)
    C.remove(inner)
    cut(wall)
    L.paint(wall, lambda p, n: H("#dcbb6e"), L.mat("wall", rough=0.6))
    L.shade(wall, 35)

    drop = sphere("oildrop", R_CELL * 0.86, 60, 40)
    cut(drop)
    L.paint(drop, lambda p, n: L.lerp(H("#ffd34d"), H("#fff0a0"), L.smooth(-0.8, 0.8, p.z)), L.mat("oildrop", rough=0.15, coat=0.3))
    L.shade(drop, 50)

    parts = [("wall", wall), ("oildrop", drop)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
