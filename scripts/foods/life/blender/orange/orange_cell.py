# One juice-sac cell, simplified (orange). Nodes: wall, membrane, cytoplasm, vacuole.
# The card says a sac is several cell layers, and that the vacuole stores citrate (in lemon up to 0.3 molar, pH about 2.0).
# The vacuole is drawn as the store; the nucleus and other small bodies are not drawn because the card does not
# describe them. Layers are drawn thicker than life. The cell is stretched along its long axis (z).
import math

from mathutils import Vector

import lib as L
from lib import C, H
import cell as A                   # apple cell: radius(d), the packed-cell shape function

STRETCH = 1.5
ZCUT = 0.2
EXPLODE = {"wall": (-1.25, 1.95, 0), "membrane": (1.25, 1.95, 0), "cytoplasm": (-1.25, -1.95, 0), "vacuole": (0, 0, -0.3)}


def body(name, scale, nu=72, nv=52):
    def fn(th, ph):
        d = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)))
        p = d * A.radius(d) * scale
        return (p.x, p.y, p.z * STRETCH)
    return C.param_mesh(name, fn, nu, nv)


def cut(o, grow=0.0):
    k = C.box("_q", (-3, -3, ZCUT + grow), (3, grow, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def shell(name, outer, inner, grow=0.0):
    o = body(name, outer)
    i = body(name + "_i", inner)
    C.boolean(o, i)
    C.remove(i)
    return cut(o, grow)


def on_cut(p, grow):
    return (abs(p.y - grow) < 1e-3 and p.z >= ZCUT + grow - 1e-3) or (abs(p.z - ZCUT - grow) < 1e-3 and p.y <= grow + 1e-3)


def build(tmp):
    wall = shell("wall", 1.0, 0.94)
    L.paint(wall, lambda p, n: H("#f0cf8c") if on_cut(p, 0) else L.lerp(H("#e0b26a"), H("#f5dca0"), L.smooth(-0.2, 0.3, L.fbm(p, 5))),
            L.mat("wall", rough=0.6))
    mem = shell("membrane", 0.94, 0.925, grow=0.02)
    L.paint(mem, lambda p, n: H("#c2612e"), L.mat("membrane", rough=0.3, coat=0.3))
    cyt = shell("cytoplasm", 0.925, 0.84, grow=0.035)
    L.paint(cyt, lambda p, n: H("#fbe27a") if on_cut(p, 0.035) else H("#f6d25a"), L.mat("cytoplasm", rough=0.35))
    vac = body("vacuole", 0.83, 60, 44)
    k = C.box("_q", (-3, -3, ZCUT + 0.07), (3, 0.07, 3))
    C.boolean(vac, k)
    C.remove(k)
    L.paint(vac, lambda p, n: L.lerp(H("#ffd34d"), H("#fff0a0"), L.smooth(-0.8, 0.8, p.z)),
            L.mat("vacuole", rough=0.06, alpha=0.2, coat=0.4))
    for o in (wall, mem, cyt):
        L.shade(o, 35)
    L.shade(vac, 50)
    parts = [("wall", wall), ("membrane", mem), ("cytoplasm", cyt), ("vacuole", vac)]
    return [L.node(o, nm, EXPLODE[nm]) for nm, o in parts]
