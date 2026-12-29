# One storage cell (parenchyma) from apple flesh, real width very roughly 0.2 mm, with the front top cut away.
# Nodes: wall, middle-lamella, membrane, cytoplasm, vacuole, nucleus, plastid, mitochondrion.
# A ripe fruit cell is mostly one water-filled vacuole; the living cytoplasm is a thin lining against the wall.
# Layers and small bodies are drawn far bigger than life so they can be seen; colours tell the parts apart.
import math

import bmesh
from mathutils import Matrix, Vector

import lib as L
from lib import C, H, TAU

ZCUT = -0.22                       # front part above this height is removed

# face directions of a truncated octahedron (the shape a packed cell tends to), slightly irregular
FACES = [(Vector(v).normalized(), h) for v, h in (
    ((1, 0.06, 0.03), 0.98), ((-1, 0.02, -0.05), 1.0), ((0.04, 1, 0.05), 0.94), ((-0.03, -1, 0.02), 0.95),
    ((0.05, -0.04, 1), 1.05), ((0.02, 0.05, -1), 1.02), ((1, 1, 1), 1.06), ((-1, 1, 1), 1.03), ((1, -1, 1), 1.02),
    ((-1, -1, 1), 1.07), ((1, 1, -1), 1.03), ((-1, 1, -1), 1.07), ((1, -1, -1), 1.05), ((-1, -1, -1), 1.02))]


def radius(d, k=14):
    s = sum(max(0.0, d.dot(n) / h) ** k for n, h in FACES)
    return s ** (-1 / k)


def body(name, scale, nu=72, nv=52):
    def fn(th, ph):
        d = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)))
        return tuple(d * radius(d) * scale)
    return C.param_mesh(name, fn, nu, nv)


def cut_front(o, grow=0.0):
    k = C.box("_q", (-3, -3, ZCUT + grow), (3, grow, 3))
    C.boolean(o, k)
    C.remove(k)
    return o


def shell(name, outer, inner, grow=0.0, nu=60, nv=44):
    o = body(name, outer, nu, nv)
    i = body(name + "_i", inner, nu, nv)
    C.boolean(o, i)
    C.remove(i)
    return cut_front(o, grow)


def on_cut(p, grow):
    return (abs(p.y - grow) < 1e-3 and p.z >= ZCUT + grow - 1e-3) or (abs(p.z - ZCUT - grow) < 1e-3 and p.y <= grow + 1e-3)


def surf(d, s):
    d = Vector(d).normalized()
    return d * radius(d) * s


def build(tmp):
    # ---- layers of the outside
    lam = shell("middle-lamella", 1.0, 0.972, grow=0.0)
    L.paint(lam, lambda p, n: H("#f3a93a") if on_cut(p, 0) else L.lerp(H("#d9962f"), H("#f0b85a"), L.smooth(-0.2, 0.3, L.fbm(p, 5))),
            L.mat("lamella", rough=0.55))
    wall = shell("wall", 0.972, 0.905, grow=0.012)

    def wall_col(p, n):
        fib = abs(L.fbm(Vector((p.x * 3 + p.z * 2, p.y * 3, p.z * 14 - p.x * 9)), 1.6))
        base = L.lerp(H("#5f9a4a"), H("#a9cf72"), L.smooth(0.02, 0.22, fib))
        return L.lerp(base, H("#c4e08c"), 0.6) if on_cut(p, 0.012) else base
    L.paint(wall, wall_col, L.mat("wall", rough=0.6))
    mem = shell("membrane", 0.905, 0.885, grow=0.024)
    L.paint(mem, lambda p, n: H("#7b56c0"), L.mat("membrane", rough=0.3, coat=0.3))
    cyt = shell("cytoplasm", 0.885, 0.775, grow=0.036)
    L.paint(cyt, lambda p, n: H("#f4df85") if on_cut(p, 0.036) else L.lerp(H("#e8c862"), H("#f7e69a"), L.smooth(-0.15, 0.25, L.fbm(p, 9))),
            L.mat("cytoplasm", rough=0.35))

    # ---- nucleus, against the back wall, with its front quarter opened to show the nucleolus
    nc = surf((math.cos(math.radians(148)), 0.0, math.sin(math.radians(148))), 0.70)
    nc.y = -0.01
    R = 0.23
    nuc = L.blob("nucleus", nc, (R, R, R * 0.9), subdiv=4)
    inner = L.blob("ni", nc, (R * 0.87, R * 0.87, R * 0.77), subdiv=4)
    C.boolean(nuc, inner)
    C.remove(inner)
    q = C.box("_q", (nc.x - 0.02, nc.y - 1, nc.z - 0.03), (nc.x + 1, nc.y - 0.02, nc.z + 1))
    C.boolean(nuc, q)
    C.remove(q)
    m_nuc = L.mat("nucleus", rough=0.45, double=True)
    L.paint(nuc, lambda p, n: L.lerp(H("#6a3f9e"), H("#9b6cc8"), L.smooth(-0.1, 0.25, L.fbm(p, 26))), m_nuc)
    plasm = L.blob("np", nc, (R * 0.83, R * 0.83, R * 0.73), subdiv=4)
    q = C.box("_q", (nc.x - 0.02, nc.y - 1, nc.z - 0.03), (nc.x + 1, nc.y - 0.02, nc.z + 1))
    C.boolean(plasm, q)
    C.remove(q)
    L.paint(plasm, lambda p, n: L.lerp(H("#c9a6e6"), H("#8d5cbf"), L.smooth(0.0, 0.2, L.fbm(p, 17))), m_nuc)
    nucleolus = L.blob("nl", nc + Vector((0.035, -0.035, 0.0)), (0.07, 0.07, 0.07), subdiv=3)
    L.paint(nucleolus, lambda p, n: H("#4b2173"), m_nuc)
    nucleus = L.shade(L.join("nucleus", [nuc, plasm, nucleolus]), 45)

    def frame(d):
        z = Vector(d).normalized()
        x = z.orthogonal().normalized()
        return Matrix((x, z.cross(x), z)).transposed()

    # sites inside the lining (seen through the opening) and on the two cut faces
    def inner_site(d, s=0.775):
        return surf(d, s), frame(d)

    def cut_site_y(ang, s=0.83):                      # on the upright cut face y = 0
        d = Vector((math.cos(ang), 0, math.sin(ang)))
        return surf(d, s), Matrix.Rotation(math.radians(90), 3, "X") @ Matrix.Rotation(-ang + math.radians(90), 3, "Z")

    def cut_site_z(ang, s=0.83):                      # on the flat cut face z = ZCUT
        d = Vector((math.cos(ang), math.sin(ang), ZCUT / s))
        p = surf(d, s)
        p.z = ZCUT + 0.03
        return p, Matrix.Rotation(ang + math.radians(90), 3, "Z")

    # ---- plastids: lens-shaped, cut to show stacked membranes and white starch grains
    m_pl = L.mat("plastid", rough=0.4)
    m_st = L.mat("starch", rough=0.3, coat=0.4)
    plast = []
    sites = [cut_site_z(math.radians(a)) for a in (205, 265, 322)] + [cut_site_y(math.radians(a)) for a in (32, 108)] + \
            [inner_site(d) for d in ((0.75, 0.55, 0.2), (0.15, 0.9, -0.25), (-0.2, 0.55, 0.8), (-0.8, 0.3, -0.4), (0.4, 0.3, -0.85))]
    for i, (p, rot) in enumerate(sites):
        o = L.blob("pl", p, (0.125, 0.080, 0.048), rot=rot, subdiv=3)
        L.paint(o, lambda q, n: L.lerp(H("#2f8a35"), H("#55b04a"), L.smooth(-0.1, 0.2, L.fbm(q, 30))), m_pl)
        plast.append(o)
        for dx, dy, r in ((-0.050, 0.008, 0.033), (0.022, -0.012, 0.040), (0.072, 0.018, 0.023)):
            g = L.blob("st", p + rot @ Vector((dx, dy, 0.032)), (r, r * 0.82, r * 0.7), rot=rot, subdiv=2)
            L.paint(g, lambda q, n: H("#fdfcf2"), m_st)
            plast.append(g)
    plastid = L.shade(L.join("plastid", plast), 70)

    # ---- mitochondria: small capsules with folded inner membrane drawn on the open face
    m_mi = L.mat("mitochondrion", rough=0.4)
    mito = []
    sites = [cut_site_z(math.radians(a)) for a in (232, 295, 350)] + [cut_site_y(math.radians(a)) for a in (5, 68, 188)] + \
            [inner_site(d) for d in ((0.55, 0.75, -0.3), (-0.3, 0.9, -0.1), (0.3, 0.6, 0.65), (0.9, 0.2, -0.2), (-0.55, 0.2, 0.65))]
    for i, (p, rot) in enumerate(sites):
        rot = rot @ Matrix.Rotation(i * 0.7, 3, "Z") if i >= 6 else rot
        o = L.blob("mi", p, (0.082, 0.040, 0.034), rot=rot, subdiv=3)
        L.paint(o, lambda q, n: H("#e2572b"), m_mi)
        mito.append(o)
        zig = [p + rot @ Vector((-0.062 + 0.0155 * k, 0.021 if k % 2 else -0.021, 0.034)) for k in range(9)]
        t = L.tube("cr", zig, 0.0062, 4)
        L.paint(t, lambda q, n: H("#ffd9a0"), m_mi)
        mito.append(t)
    mitochondrion = L.shade(L.join("mitochondrion", mito), 70)

    # ---- vacuole: the big water bag, see-through, dented where the nucleus sits
    vac = body("vacuole", 0.735, 60, 44)
    dent = L.blob("dent", nc, (R * 1.12, R * 1.12, R * 1.02), subdiv=3)
    C.boolean(vac, dent)
    C.remove(dent)
    L.paint(vac, lambda p, n: L.lerp(H("#3fb4f0"), H("#9fe0fa"), L.smooth(-0.6, 0.6, p.z)), L.mat("vacuole", rough=0.06, alpha=0.17, coat=0.4))
    L.shade(vac, 50)

    for o in (lam, wall, mem, cyt):
        L.shade(o, 35)

    L.node(lam, "middle-lamella", (-1.25, 1.95, 0))
    L.node(wall, "wall", (1.25, 1.95, 0))
    L.node(mem, "membrane", (-1.25, -1.95, 0))
    L.node(cyt, "cytoplasm", (1.25, -1.95, 0))
    L.node(vac, "vacuole", (0, 0, -0.3))
    L.node(nucleus, "nucleus", (0.75, -0.1, 1.2))
    L.node(plastid, "plastid", (2.1, 0.0, 0))
    L.node(mitochondrion, "mitochondrion", (-2.1, 0.0, 0.3))
    return [lam, wall, mem, cyt, vac, nucleus, plastid, mitochondrion]
