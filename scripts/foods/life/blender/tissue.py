# A block cut from the outside of a ripe apple, about 1 mm wide, top side = the surface.
# Nodes: cuticle, epidermis, hypodermis, parenchyma, airspace, vein.
# Drawn from the usual micrograph description: a waxy film that dips in pegs between the cells; one layer of small
# epidermal cells; a few layers of small, flattened, thick-walled cells; then large thin-walled rounded cells that get
# bigger with depth, with air-filled gaps drawn out along the fruit's radius; and fine veins running through.
# Thin layers are drawn thicker than life and colours are chosen to tell the parts apart.
import math
from itertools import combinations

import bmesh
import numpy as np
from mathutils import Vector, noise

import lib as L
from lib import C, H, TAU

X, Y = 1.0, 0.55                                   # half width, half depth; the front face is y = -Y
EPI = (0.76, 0.90)
HYPO = (0.40, 0.76)
PAR = (-1.0, 0.40)
VEIN_C = Vector((0.40, 0.0, -0.36))                # runs front to back
VEIN_R = 0.19
rng = np.random.default_rng(5)


def jitter_grid(z0, z1, sx, sy, sz, jit=0.28):
    out = []
    nx, ny, nz = max(1, round(2 * X / sx)), max(1, round(2 * Y / sy)), max(1, round((z1 - z0) / sz))
    for k in range(nz):
        for i in range(nx + 1):
            for j in range(ny):
                off = 0.5 if k % 2 else 0.0
                x = -X + (i + off) * 2 * X / nx
                if x > X + 1e-6 or (not k % 2 and (i == nx)):
                    continue
                if not k % 2:
                    x = -X + (i + 0.5) * 2 * X / nx
                p = Vector((x, -Y + (j + 0.5) * 2 * Y / ny, z0 + (k + 0.5) * (z1 - z0) / nz))
                p += Vector((rng.uniform(-1, 1) * sx * jit, rng.uniform(-1, 1) * sy * jit, rng.uniform(-1, 1) * sz * jit))
                p.x = min(X - 0.03, max(-X + 0.03, p.x))
                p.y = min(Y - 0.03, max(-Y + 0.03, p.y))
                out.append(p)
    return out


def voronoi_cell(i, seeds, lo, hi, scale, extra=()):
    """Vertices of the convex cell of seeds[i] inside the box, distances measured with `scale` (to flatten cells)."""
    s = seeds[i]
    planes = [(Vector((1, 0, 0)), hi[0]), (Vector((-1, 0, 0)), -lo[0]), (Vector((0, 1, 0)), hi[1]),
              (Vector((0, -1, 0)), -lo[1]), (Vector((0, 0, 1)), hi[2]), (Vector((0, 0, -1)), -lo[2])]
    planes += list(extra)
    w = Vector(scale)

    def sq(v):
        return (v.x * w.x) ** 2 + (v.y * w.y) ** 2 + (v.z * w.z) ** 2
    near = sorted((q for k, q in enumerate(seeds) if k != i), key=lambda q: sq(q - s))[:14]
    for q in near:
        n = Vector(((q.x - s.x) * w.x * w.x, (q.y - s.y) * w.y * w.y, (q.z - s.z) * w.z * w.z))
        d = n.dot((q + s) / 2)
        ln = n.length
        planes.append((n / ln, d / ln))
    N = np.array([p[0] for p in planes], float)
    D = np.array([p[1] for p in planes], float)
    idx = np.array(list(combinations(range(len(planes)), 3)))
    A, b = N[idx], D[idx]
    ok = np.abs(np.linalg.det(A)) > 1e-6
    pts = np.linalg.solve(A[ok], b[ok][..., None])[..., 0]
    pts = pts[np.all(pts @ N.T <= D + 1e-6, axis=1)]
    if len(pts) < 4:
        return None
    return np.unique(np.round(pts, 4), axis=0)


def cell_mesh(pts, shrink, bevel, segments, rim, wall, inside, front=-Y):
    """One cell: rounded polyhedron. Where the block's front face slices it, show a wall ring round a paler middle."""
    c = Vector(pts.mean(axis=0))
    bm = bmesh.new()
    vs = []
    for p in pts:
        v = Vector(p)
        q = c + (v - c) * shrink
        if abs(v.y - front) < 1e-3:
            q.y = front
        vs.append(bm.verts.new(q))
    bmesh.ops.remove_doubles(bm, verts=vs, dist=0.006)
    r = bmesh.ops.convex_hull(bm, input=bm.verts[:])
    junk = [g for g in r.get("geom_interior", []) if isinstance(g, bmesh.types.BMVert) and g.is_valid]
    if junk:
        bmesh.ops.delete(bm, geom=junk, context="VERTS")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    def is_front(f):
        return all(abs(v.co.y - front) < 1e-3 for v in f.verts)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(4), verts=bm.verts[:], edges=bm.edges[:])
    flat = [f for f in bm.faces if is_front(f)]
    if len(flat) > 1:
        bmesh.ops.dissolve_faces(bm, faces=flat)
    bm.normal_update()
    soft = [e for e in bm.edges if not any(is_front(f) for f in e.link_faces)]
    if bevel:
        bmesh.ops.bevel(bm, geom=soft, offset=bevel, segments=segments, affect="EDGES", profile=0.5, clamp_overlap=True)
    bm.normal_update()
    fronts = [f for f in bm.faces if is_front(f)]
    cl = bm.loops.layers.float_color.new("Col")
    tint = rng.uniform(-1, 1)

    def shade_of(col):
        return (*[min(1, max(0, x * (1 + 0.10 * tint))) for x in col], 1)
    for f in bm.faces:
        for lp in f.loops:
            lp[cl] = shade_of(wall)
    for f in fronts:
        # wall ring round a paler middle, built by hand (an automatic inset folds over at sharp corners)
        outer = list(f.verts)
        mid = sum((v.co for v in outer), Vector()) / len(outer)
        reach = min((v.co - mid).length for v in outer)
        if f.calc_area() < 0.001 or reach < rim * 1.6:
            continue
        inner = [bm.verts.new(v.co + (mid - v.co) * min(0.45, rim * 1.25 / (v.co - mid).length)) for v in outer]
        bm.faces.remove(f)
        n = len(outer)
        for i in range(n):
            g = bm.faces.new((outer[i], outer[(i + 1) % n], inner[(i + 1) % n], inner[i]))
            for lp in g.loops:
                lp[cl] = shade_of(wall)
        g = bm.faces.new(inner)
        for lp in g.loops:
            lp[cl] = shade_of(inside)
    bm.normal_update()
    for f in bm.faces:
        f.smooth = not is_front(f)
    return L.mesh_obj("cell", bm)


def layer(name, seeds, lo, hi, scale, material, extra_fn=None, **style):
    objs = []
    for i in range(len(seeds)):
        extra = extra_fn(seeds[i]) if extra_fn else ()
        pts = voronoi_cell(i, seeds, lo, hi, scale, extra)
        if pts is None or np.ptp(pts, axis=0).min() < 0.03:
            continue
        o = cell_mesh(pts, **style)
        o.data.materials.append(material)
        objs.append(o)
    out = L.join(name, objs)
    out.data.color_attributes.active_color_index = 0
    return out


def build(tmp):
    m_cell = L.mat("cellwall", rough=0.42, coat=0.15)

    # ---- epidermis: one layer of small cells in columns
    seeds = jitter_grid(*EPI, 0.135, 0.15, EPI[1] - EPI[0], 0.22)
    for p in seeds:
        p.z = sum(EPI) / 2
    epi = layer("epidermis", seeds, (-X, -Y, EPI[0]), (X, Y, EPI[1]), (1, 1, 1), m_cell,
                shrink=0.95, bevel=0.016, segments=1, rim=0.012, wall=H("#c8283c"), inside=H("#e9687a"))

    # ---- hypodermis: a few layers of flattened, thick-walled cells
    seeds = jitter_grid(*HYPO, 0.25, 0.27, 0.12)
    hypo = layer("hypodermis", seeds, (-X, -Y, HYPO[0]), (X, Y, HYPO[1]), (1, 1, 2.4), m_cell,
                 shrink=0.95, bevel=0.022, segments=1, rim=0.019, wall=H("#c98a35"), inside=H("#f0c46a"))

    # ---- parenchyma: large rounded storage cells, smaller near the skin, leaving gaps
    seeds = jitter_grid(0.06, PAR[1], 0.27, 0.30, 0.30) + jitter_grid(-1.0, 0.06, 0.40, 0.37, 0.50, 0.24)

    def around_vein(s):
        d = Vector((s.x - VEIN_C.x, 0, s.z - VEIN_C.z))
        if d.length > 0.6:
            return ()
        n = d.normalized()
        return ((-n, -(n.dot(VEIN_C) + VEIN_R)),)
    seeds = [s for s in seeds if Vector((s.x - VEIN_C.x, 0, s.z - VEIN_C.z)).length > VEIN_R + 0.04]
    par = layer("parenchyma", seeds, (-X, -Y, PAR[0]), (X, Y, PAR[1]), (1, 1, 0.82), m_cell, extra_fn=around_vein,
                shrink=0.93, bevel=0.055, segments=2, rim=0.016, wall=H("#d9cf7e"), inside=H("#fbf4cf"))

    # ---- air spaces: the gaps between neighbouring cells, long in the radial (up-down) direction
    spots = []
    S = np.array(seeds)
    cand = rng.uniform((-X + 0.05, -Y, PAR[0] + 0.08), (X - 0.05, Y, PAR[1] - 0.06), (9000, 3))
    cand[:2500, 1] = -Y
    d = np.sqrt((((cand[:, None, :] - S[None]) * (1, 1, 0.82)) ** 2).sum(-1))
    d.sort(axis=1)
    score = d[:, 2] - d[:, 0]
    for k in np.argsort(score):
        p = Vector(cand[k])
        if Vector((p.x - VEIN_C.x, 0, p.z - VEIN_C.z)).length < VEIN_R + 0.06:
            continue
        if all((p - q).length > 0.21 for q in spots):
            spots.append(p)
        if len(spots) >= 70:
            break
    air = []
    for p in spots:
        front = abs(p.y + Y) < 1e-6
        r = rng.uniform(0.032, 0.052)

        def warp(v, ph=rng.uniform(0, 9)):
            k = 1 + 0.55 * noise.noise(Vector((v[0] * 30 + ph, v[1] * 30, v[2] * 14)))
            return (v[0] * k, v[1] * k, v[2] * k)
        o = L.blob("air", (p.x, p.y + (0.004 if front else 0), p.z), (r, r * (0.45 if front else 1), r * 2.1), subdiv=2, warp=warp)
        L.paint(o, lambda q, n: H("#8fd0ee"), None)
        air.append(o)
    m_air = L.mat("air", rough=0.12, alpha=0.82)
    for o in air:
        o.data.materials.append(m_air)
    airspace = L.shade(L.join("airspace", air), 70)

    # ---- cuticle: a wavy wax film with pegs reaching down between the epidermal cells
    bm = bmesh.new()
    nx, ny = 60, 34
    epi_seeds = np.array([(p.x, p.y) for p in jitter_like_epi(epi)])
    xs, ys = np.linspace(-X, X, nx + 1), np.linspace(-Y, Y, ny + 1)
    top, bot = [], []
    for x in xs:
        tr, br = [], []
        for y in ys:
            dd = np.sqrt(((epi_seeds - (x, y)) ** 2).sum(1))
            dd.sort()
            edge = math.exp(-((dd[1] - dd[0]) / 0.034) ** 2)       # 1 on the line between two cells
            tz = 0.968 + 0.014 * noise.noise(Vector((x * 7, y * 7, 0))) - 0.010 * edge
            bz = 0.916 - 0.085 * edge
            tr.append(bm.verts.new((x, y, tz)))
            br.append(bm.verts.new((x, y, bz)))
        top.append(tr)
        bot.append(br)
    for i in range(nx):
        for j in range(ny):
            bm.faces.new((top[i][j], top[i + 1][j], top[i + 1][j + 1], top[i][j + 1]))
            bm.faces.new((bot[i][j], bot[i][j + 1], bot[i + 1][j + 1], bot[i + 1][j]))
    for i in range(nx):
        for j in (0, ny):
            bm.faces.new((top[i][j], bot[i][j], bot[i + 1][j], top[i + 1][j]))
    for j in range(ny):
        for i in (0, nx):
            bm.faces.new((top[i][j], top[i][j + 1], bot[i][j + 1], bot[i][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    cut = L.mesh_obj("cuticle", bm)
    L.paint(cut, lambda p, n: L.lerp(H("#e9c34e"), H("#f8e39a"), L.smooth(0.92, 0.97, p.z)),
            L.mat("cuticle", rough=0.2, alpha=0.78, coat=0.5))
    L.shade(cut, 45)

    # ---- vein: a bundle of water tubes (xylem, with spiral ribs) and sugar tubes (phloem)
    m_vein = L.mat("vein", rough=0.4)
    parts = []

    def add(o, colour):
        L.paint(o, lambda p, n: colour, m_vein)
        parts.append(L.shade(o, 55))
    y0, y1 = -Y - 0.30, Y
    xylem = [(0.0, 0.055, 0.050), (-0.075, 0.005, 0.042), (0.075, 0.000, 0.044), (-0.02, -0.035, 0.032), (0.045, 0.085, 0.026), (-0.062, 0.08, 0.028)]
    for k, (dx, dz, r) in enumerate(xylem):
        a = VEIN_C + Vector((dx, 0, dz))
        end = y0 + 0.035 * (k % 3) + (0.05 if k > 2 else 0)
        # hollow tube: outer wall, inner wall and the ring at the mouth
        bm = bmesh.new()
        rings = []
        for yy, rr in ((y1, r * 0.72), (y1, r * 0.82), (end, r * 0.82), (end, r * 0.62), (end + 0.12, r * 0.6)):
            rings.append([bm.verts.new((a.x + rr * math.cos(TAU * i / 12), yy, a.z + rr * math.sin(TAU * i / 12))) for i in range(12)])
        for u, v in zip(rings[1:], rings[2:]):
            for i in range(12):
                bm.faces.new((u[i], u[(i + 1) % 12], v[(i + 1) % 12], v[i]))
        bm.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        add(L.mesh_obj("x", bm), H("#d4572f"))
        turns = int((y1 - end) / 0.075)
        n = turns * 8
        helix = [(a.x + r * 0.9 * math.cos(TAU * turns * i / n), end + 0.02 + (y1 - end - 0.04) * i / n,
                  a.z + r * 0.9 * math.sin(TAU * turns * i / n)) for i in range(n + 1)]
        add(L.tube("h", helix, r * 0.17, 3), H("#f08a4a"))
    for k in range(15):
        ang = math.radians(200 + 140 * rng.random())
        rr = rng.uniform(0.075, 0.135)
        a = VEIN_C + Vector((rr * math.cos(ang), 0, rr * math.sin(ang) + 0.01))
        add(L.tube("p", [(a.x, y0 + 0.14 + 0.08 * rng.random(), a.z), (a.x, y1, a.z)], 0.019, 5), H("#8a5fb0"))
    for k in range(13):                                          # sheath of narrow living cells
        ang = TAU * k / 13
        a = VEIN_C + Vector((0.165 * math.cos(ang), 0, 0.155 * math.sin(ang)))
        add(L.tube("s", [(a.x, -Y, a.z), (a.x, y1, a.z)], 0.027, 6), H("#a9b64a"))
    vein = L.join("vein", parts)

    L.node(cut, "cuticle", (0, 0.85, 0))
    L.node(epi, "epidermis", (0, 0.55, 0))
    L.node(hypo, "hypodermis", (0, 0.25, 0))
    L.node(par, "parenchyma", (0, -0.15, 0))
    L.node(airspace, "airspace", (0, -1.95, 0.2))
    L.node(vein, "vein", (1.15, -0.15, 1.0))
    return [cut, epi, hypo, par, airspace, vein]


def jitter_like_epi(epi):
    """Centres of the epidermal cells, read back from the mesh (one per connected piece)."""
    me = epi.data
    parent = list(range(len(me.vertices)))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for e in me.edges:
        a, b = find(e.vertices[0]), find(e.vertices[1])
        if a != b:
            parent[a] = b
    groups = {}
    for v in me.vertices:
        groups.setdefault(find(v.index), []).append(v.co)
    return [sum(g, Vector()) / len(g) for g in groups.values() if len(g) > 8]
