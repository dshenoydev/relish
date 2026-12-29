# Apple (Malus domestica), a pome. Nodes: stem, skin, cuticle, flesh, vascular, carpels, seeds, calyx.
# 2 units = about 8 cm. Shapes are simplified; the cuticle is drawn far thicker than life so it can be seen.
# Cut: the upper front quarter of skin, cuticle, flesh and vascular ring is removed. The core (carpels) is cut
# flat across the middle so that all five seed chambers show as a star.
import math

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

import lib as L
from lib import C, H, TAU

ZC = 0.04                      # height of the flat cut face
NU, NV = 72, 48


def profile(th):
    r = math.sin(th) * (1 + 0.09 * math.cos(th)) * (1 + 0.03 * math.sin(th) ** 8)
    z = 0.84 * math.cos(th) - 0.17 * math.exp(-(th / 0.42) ** 2) + 0.09 * math.exp(-((math.pi - th) / 0.30) ** 2)
    return r, z


def surface(name, scale, nu=NU, nv=NV):
    def fn(th, ph):
        r, z = profile(th)
        low = L.smooth(0.55, 0.95, th / math.pi)               # five bumps around the flower end
        r *= 1 + 0.035 * math.cos(5 * ph) * low + 0.012 * math.cos(ph - 0.6) * math.sin(th)
        z -= 0.035 * max(0.0, math.cos(5 * ph)) * L.smooth(0.72, 0.86, th / math.pi) * L.smooth(0.0, 0.3, r)
        return (r * math.cos(ph) * scale, r * math.sin(ph) * scale, z * scale)
    return C.param_mesh(name, fn, nu, nv)


def cutter_quarter(grow=0.0):
    return C.box("_q", (-3, -3, ZC + grow), (3, grow, 3))


def cut_quarter(o, grow=0.0):
    k = cutter_quarter(grow)
    C.boolean(o, k)
    C.remove(k)
    return o


def shell(name, outer_s, inner_s, nu=NU, nv=NV):
    o = surface(name, outer_s, nu, nv)
    i = surface(name + "_i", inner_s, nu, nv)
    C.boolean(o, i)
    C.remove(i)
    return o


# ---------------- textures ----------------
def vnoise(p, seed):
    """Value noise for numpy points (..., 3)."""
    rng = np.random.default_rng(seed)
    tab = rng.random(4096).astype(np.float32)
    i = np.floor(p).astype(np.int64)
    f = p - i
    f = f * f * (3 - 2 * f)

    def at(dx, dy, dz):
        h = ((i[..., 0] + dx) * 73856093) ^ ((i[..., 1] + dy) * 19349663) ^ ((i[..., 2] + dz) * 83492791)
        return tab[h & 4095]
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                out = out + w * at(dx, dy, dz)
    return out


def rgb(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], dtype=np.float32)


def mixa(a, b, t):
    return a + (b - a) * np.clip(t, 0, 1)[..., None]


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def skin_texture(tmp):
    """u = angle round the axis, v = angle from the stem pole (0) to the flower-end pole (1)."""
    w, h = 1280, 640
    u, v = np.meshgrid((np.arange(w) + 0.5) / w, (np.arange(h) + 0.5) / h)
    az, th = u * TAU, v * math.pi
    d = np.stack([np.sin(th) * np.cos(az), np.sin(th) * np.sin(az), np.cos(th)], -1).astype(np.float32)
    base = mixa(rgb("#c9b83a"), rgb("#a7b43c"), vnoise(d * 3.1, 1))
    # red blush: heavier on one side and toward the stem, broken into meridional streaks
    streak = vnoise(np.stack([d[..., 0] * 22, d[..., 1] * 22, d[..., 2] * 2.4], -1), 2)
    streak2 = vnoise(np.stack([d[..., 0] * 55, d[..., 1] * 55, d[..., 2] * 7], -1), 3)
    cover = (0.95 + 0.55 * (vnoise(d * 1.7, 4) - 0.5) + 0.22 * d[..., 0] - 0.55 * step(0.72, 0.98, v))
    red = mixa(rgb("#c41f27"), rgb("#8c0d1c"), step(0.35, 0.7, vnoise(d * 4.2, 5)))
    col = mixa(base, red, step(0.25, 0.85, cover + (streak - 0.5) * 0.9 + (streak2 - 0.5) * 0.45))
    col = mixa(col, rgb("#e0503a"), step(0.62, 0.85, streak2) * 0.45)
    col = mixa(col, rgb("#5e0713"), step(0.6, 0.85, streak) * 0.4)
    col *= (0.93 + 0.14 * vnoise(d * 40, 6))[..., None]
    # lenticels: pale corky pores, denser and finer toward the flower end
    rng = np.random.default_rng(11)
    n = 900
    zz = 1 - 2 * rng.random(n)
    aa = rng.random(n) * TAU
    pts = np.stack([np.sqrt(1 - zz * zz) * np.cos(aa), np.sqrt(1 - zz * zz) * np.sin(aa), zz], -1)
    for k, p in enumerate(pts):
        rad = 0.0055 + 0.0075 * rng.random() ** 2
        tp = math.acos(max(-1, min(1, p[2])))
        r0, r1 = max(0, int((tp - rad * 3) / math.pi * h)), min(h, int((tp + rad * 3) / math.pi * h) + 2)
        if r1 <= r0:
            continue
        sub = d[r0:r1]
        dist = np.sqrt(((sub - p.astype(np.float32)) ** 2).sum(-1))
        halo = (1 - step(rad, rad * 2.4, dist)) * 0.45
        dot = 1 - step(rad * 0.55, rad * 1.05, dist)
        col[r0:r1] = mixa(col[r0:r1], rgb("#e3b066"), halo)
        col[r0:r1] = mixa(col[r0:r1], rgb("#f4e2a8"), dot * (0.95 if k % 3 else 0.7))
    # russet in the stem cavity
    rus = (1 - step(0.06, 0.2, v + 0.09 * (vnoise(d * 14, 8) - 0.5)))
    col = mixa(col, mixa(rgb("#9a7a3c"), rgb("#6f5a2c"), vnoise(d * 60, 9)), rus * 0.92)
    col = mixa(col, rgb("#8a8a38"), step(0.93, 0.99, v) * 0.8)
    return L.image_from_array("apple_skin", col[::1], tmp, 80)


def section_texture(tmp, name, meridional):
    """Cut face of the flesh. Covers x in [-1.1, 1.1] and (y or z) in [-1.1, 1.1]."""
    w = 640
    g = ((np.arange(w) + 0.5) / w * 2.2 - 1.1).astype(np.float32)
    x, y = np.meshgrid(g, g[::-1])
    p = np.stack([x, y, np.zeros_like(x) + (0.3 if meridional else 0.7)], -1)
    col = mixa(rgb("#f6ebbd"), rgb("#f3e3ad"), vnoise(p * 6, 20))
    rr = np.sqrt(x * x + y * y)
    if meridional:
        edge = np.sqrt((x / 0.98) ** 2 + (y / 0.80) ** 2)
    else:
        edge = rr / (profile(math.acos(ZC / 0.84))[0])
    col = mixa(col, rgb("#e6e092"), step(0.80, 0.97, edge) * 0.8)
    # parenchyma cells show as a fine sparkle
    col *= (0.955 + 0.085 * step(0.35, 0.7, vnoise(p * 75, 21)))[..., None]
    col = mixa(col, rgb("#fff8dc"), step(0.68, 0.82, vnoise(p * 48, 22)) * 0.6)
    ang = np.arctan2(y, x)
    wob = (vnoise(p * 9, 23) - 0.5) * 0.05
    if meridional:
        core = np.sqrt((x / 0.45) ** 2 + ((y + 0.02) / 0.54) ** 2) + wob * 2
        line = np.exp(-((core - 1) / 0.045) ** 2)
        dots = 0.55 + 0.45 * step(0.4, 0.6, vnoise(p * 30, 24))
        col = mixa(col, rgb("#ebdc98"), (1 - step(0.9, 1.05, core)) * 0.8)
        col = mixa(col, rgb("#a9a23c"), line * dots)
        # seed chamber in long section, with its parchment wall (the back one is cut through here)
        for s in (-1, 1):
            e = np.sqrt(((x - s * 0.19 - 0.0) / 0.12) ** 2 + ((y + 0.02 - 0.10 * (s * x - 0.19)) / 0.31) ** 2) + wob
            col = mixa(col, rgb("#c9a756"), 1 - step(1.0, 1.12, e))
            col = mixa(col, rgb("#8e6a33"), 1 - step(0.78, 0.92, e))
            seed = np.sqrt(((x - s * 0.19) / 0.055) ** 2 + ((y + 0.06) / 0.11) ** 2)
            col = mixa(col, rgb("#43210f"), 1 - step(0.9, 1.05, seed))
        # channel from the flower end to the core
        ch = np.abs(x + wob * 0.4) + np.where((y < -0.5) & (y > -0.8), 0, 9)
        col = mixa(col, rgb("#9c8a3e"), (1 - step(0.008, 0.028, ch)) * 0.8)
    else:
        lob = 0.43 * (1 + 0.05 * np.cos(5 * ang)) + wob * 0.5
        line = np.exp(-((rr - lob) / 0.016) ** 2)
        col = mixa(col, rgb("#ecdf9e"), (1 - step(0.37, 0.45, rr)) * 0.8)
        col = mixa(col, rgb("#b0a846"), line * (0.4 + 0.6 * step(0.4, 0.6, vnoise(p * 26, 25))))
    # fine veins fanning from the core line into the flesh
    fan = vnoise(np.stack([np.cos(ang) * 16, np.sin(ang) * 16, rr * 2.5], -1).astype(np.float32), 26)
    band = step(0.45, 0.52, rr) * (1 - step(0.65, 0.85, edge))
    col = mixa(col, rgb("#d8cd7e"), step(0.68, 0.8, fan) * band * 0.7)
    return L.image_from_array(name, col, tmp, 78)


def uv_sphere_like(o):
    me = o.data
    uvl = me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        us = []
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            rho = math.hypot(co.x, co.y)
            th = math.atan2(rho, co.z)
            az = math.atan2(co.y, co.x) % TAU
            us.append([az / TAU, 1 - th / math.pi, rho])
        mx = max(u[0] for u in us)
        for u in us:
            if mx - u[0] > 0.5:
                u[0] += 1
        others = [u[0] for u in us if u[2] > 1e-4]
        for u, li in zip(us, p.loop_indices):
            if u[2] <= 1e-4 and others:
                u[0] = sum(others) / len(others)
            uvl.data[li].uv = (u[0], u[1])


def flesh_uvs(o):
    """material 0: curved surfaces (vertex colour); 1: flat cut across; 2: long cut."""
    me = o.data
    uvl = me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        cos = [me.vertices[me.loops[li].vertex_index].co for li in p.loop_indices]
        flat_z = all(abs(c.z - ZC) < 1e-4 for c in cos)
        flat_y = all(abs(c.y) < 1e-4 and c.z >= ZC - 1e-4 for c in cos)
        p.material_index = 1 if flat_z else 2 if flat_y else 0
        for li, c in zip(p.loop_indices, cos):
            b = c.y if flat_z else c.z
            uvl.data[li].uv = ((c.x + 1.1) / 2.2, (b + 1.1) / 2.2)


# ---------------- parts ----------------
def core_solid():
    def fn(th, ph):
        s = math.sin(th)
        r = 0.40 * s ** 0.9 * (1 + 0.07 * math.cos(5 * ph))
        return (r * math.cos(ph), r * math.sin(ph), -0.02 + 0.50 * math.cos(th))
    return C.param_mesh("core", fn, 60, 32)


def locule(name, ang, grow=0.0):
    """Seed chamber: almond in cross-section, pointing outward from the axis."""
    def fn(th, ph):
        x, y, z = math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)
        r = 0.198 + x * (0.152 + grow)
        t = y * (0.074 + grow) * (1 - 0.30 * x * x) * (1 + 0.18 * x)
        h = -0.03 + z * (0.30 + grow)
        return (r * math.cos(ang) - t * math.sin(ang), r * math.sin(ang) + t * math.cos(ang), h)
    return C.param_mesh(name, fn, 24, 18)


# star with one point toward the back, two toward the front
ANGLES = [math.radians(90) + TAU * k / 5 for k in range(5)]


def make_seed(ang, side, m):
    def warp(p):
        t = (p.z / 0.105 + 1) / 2                        # 0 blunt base .. 1 pointed tip
        k = 1 - 0.72 * max(0.0, t - 0.45) ** 1.3 / 0.55 ** 1.3
        return (p.x * k, p.y * k, p.z)
    r, t = 0.185, side * 0.031
    pos = Vector((r * math.cos(ang) - t * math.sin(ang), r * math.sin(ang) + t * math.cos(ang), -0.022))
    rot = Matrix.Rotation(ang, 3, "Z") @ Matrix.Rotation(math.radians(-17), 3, "Y") @ Matrix.Rotation(side * math.radians(-4), 3, "X")
    s = L.blob("seed", pos, (0.060, 0.031, 0.112), rot=rot, subdiv=3, warp=warp)
    L.paint(s, lambda p, n: L.lerp(H("#3a1a08"), H("#7a3b14"), L.smooth(-0.3, 0.5, L.fbm(p, 22))), m)
    return L.shade(s, 80)


def build(tmp):
    sc = bpy.context.scene
    skin_img = skin_texture(tmp)
    m_skin = L.mat("skin", rough=0.34, coat=0.3, tex=skin_img)
    m_cut = L.mat("flesh", rough=0.55)
    m_eq = L.mat("flesh_across", rough=0.55, tex=section_texture(tmp, "apple_across", False))
    m_mer = L.mat("flesh_long", rough=0.55, tex=section_texture(tmp, "apple_long", True))

    # cuticle: a see-through wax film just outside the skin
    cut = shell("cuticle", 1.017, 1.007, 60, 40)
    cut_quarter(cut, grow=0.012)
    cut.data.materials.clear()
    cut.data.materials.append(L.mat("cuticle", rough=0.16, alpha=0.08, color=(1.0, 0.9, 0.62), spec=0.35))
    L.shade(cut)

    skin = shell("skin", 1.0, 0.968)
    cut_quarter(skin)

    flesh = surface("flesh", 0.966)
    cav = core_solid()
    # the core is only hollowed below the flat cut; above it the back half shows the core in long section
    keep = C.box("_below", (-2, -2, -2), (2, 2, ZC))
    C.boolean(cav, keep, "INTERSECT")
    C.remove(keep)
    C.boolean(flesh, cav)
    C.remove(cav)

    # stem (pedicel): woody, gently curved, a little swollen at both ends
    spts = []
    for i in range(22):
        t = i / 21
        spts.append((0.17 * t ** 2.2, 0.02 * math.sin(t * 2), 0.56 + 0.62 * t))
    stem = L.tube("stem", spts, lambda t: 0.030 + 0.012 * (1 - t) ** 4 + 0.020 * L.smooth(0.86, 1.0, t), 14)
    L.paint(stem, lambda p, n: L.lerp(L.lerp(H("#77863a"), H("#6b4523"), L.smooth(0.68, 0.95, p.z)), H("#3f2814"),
                                      L.smooth(-0.05, 0.3, L.fbm(p, 24))), L.mat("stem", rough=0.8))
    L.shade(stem, 60)
    C.boolean(skin, stem)
    C.boolean(flesh, stem)
    cut_quarter(flesh)

    uv_sphere_like(skin)
    L.no_colors(skin)
    skin.data.materials.clear()
    skin.data.materials.append(m_skin)
    L.shade(skin)

    L.paint(flesh, lambda p, n: L.lerp(H("#f7ecc0"), H("#e3dc8c"), L.smooth(-0.1, 0.35, L.fbm(p, 4.0))), m_cut)
    flesh.data.materials.append(m_eq)
    flesh.data.materials.append(m_mer)
    flesh_uvs(flesh)
    L.whiten(flesh, lambda f: f.material_index > 0)
    L.shade(flesh)

    # ---- core: carpel tissue with five parchment-lined seed chambers
    core = core_solid()
    keep = C.box("_below", (-2, -2, -2), (2, 2, ZC + 0.006))
    C.boolean(core, keep, "INTERSECT")
    C.remove(keep)
    linings = []
    for k, a in enumerate(ANGLES):
        big = locule(f"big{k}", a, 0.017)
        C.boolean(core, big)
        small = locule(f"small{k}", a, 0.0)
        C.boolean(big, small)
        C.remove(small)
        keep = C.box("_below", (-2, -2, -2), (2, 2, ZC + 0.012))
        C.boolean(big, keep, "INTERSECT")
        C.remove(keep)
        linings.append(big)

    def core_col(p, n):
        base = L.lerp(H("#e9da8c"), H("#d6cc70"), L.smooth(-0.15, 0.25, L.fbm(p, 14)))
        r = math.hypot(p.x, p.y)
        edge = 0.40 * (1 + 0.07 * math.cos(5 * math.atan2(p.y, p.x))) * max(0.0, 1 - ((p.z + 0.02) / 0.5) ** 2) ** 0.45
        on_face = 1.0 if abs(p.z - (ZC + 0.006)) < 1e-3 else 0.0
        return L.lerp(base, H("#a39c36"), on_face * L.smooth(edge - 0.035, edge - 0.008, r))
    L.paint(core, core_col, L.mat("carpel_tissue", rough=0.55))
    # flat face needs interior points so the colours can vary across it
    bm = bmesh.new()
    bm.from_mesh(core.data)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if abs(f.normal.z) > 0.99])
    for _ in range(2):
        es = [e for e in bm.edges if all(abs(v.co.z - (ZC + 0.006)) < 1e-4 for v in e.verts) and e.calc_length() > 0.06]
        bmesh.ops.subdivide_edges(bm, edges=es, cuts=1)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(core.data)
    bm.free()
    L.paint(core, core_col)
    L.shade(core)
    m_wall = L.mat("endocarp", rough=0.3, coat=0.4)
    for w in linings:
        L.paint(w, lambda p, n: L.lerp(H("#c9a24e"), H("#9a7130"), L.smooth(-0.1, 0.3, L.fbm(p, 30))), m_wall)
        L.shade(w)
    carpels = L.join("carpels", [core] + linings)

    # ---- seeds: two in each chamber
    m_seed = L.mat("seed", rough=0.22, coat=0.6)
    seeds = L.join("seeds", [make_seed(a, s, m_seed) for a in ANGLES for s in (-1, 1)])

    # ---- vascular bundles: ten main strands round the core, with side branches into the flesh
    m_vein = L.mat("vascular", rough=0.45)
    veins = []
    for k in range(10):
        a = math.radians(0) + TAU * k / 10
        reach = 0.445 if k % 2 == 0 else 0.425
        pts = []
        for i in range(41):
            t = i / 40
            th = math.pi * t
            r = 0.035 + (reach - 0.035) * math.sin(th) ** 0.75
            aa = a + 0.035 * math.sin(t * 17 + k)
            pts.append((r * math.cos(aa), r * math.sin(aa), -0.03 + 0.63 * math.cos(th) * (1.0 if t < 0.5 else 1.13)))
        veins.append(L.tube("v", pts, 0.0135, 6))
        for j, t in enumerate((0.3, 0.46, 0.6, 0.74)):
            base = Vector(pts[int(t * 40)])
            out = Vector((base.x, base.y, 0)).normalized()
            side = Vector((-out.y, out.x, 0)) * (0.07 if (j + k) % 2 else -0.07)
            br = [base + (out * 0.17 * u + side * u * u + Vector((0, 0, (-0.05 + 0.1 * (t < 0.5)) * u))) for u in (0, 0.35, 0.7, 1)]
            veins.append(L.tube("vb", br, lambda u: 0.0075 * (1 - 0.6 * u), 5))
    k_ = C.box("_q", (-3, -3, ZC + 0.014), (3, -0.012, 3))
    for v in veins:
        C.boolean(v, k_)
    C.remove(k_)
    for v in [v for v in veins if not v.data.polygons]:
        veins.remove(v)
        C.remove(v)
    vascular = L.join("vascular", veins)
    # painted after cutting, so the cut ends are coloured too (darker, to read as the core line)
    def vein_col(p, n):
        if abs(p.z - (ZC + 0.014)) < 1e-4:
            return H("#8f9a24")
        return L.lerp(H("#a7b02c"), H("#d0b83a"), L.smooth(-0.2, 0.3, L.fbm(p, 8)))
    L.paint(vascular, vein_col, m_vein)
    L.shade(vascular, 60)

    # ---- calyx: five dried sepals and the withered stamens, sitting in the hollow at the flower end
    zb = profile(math.pi)[1]
    m_cal = L.mat("calyx", rough=0.85, double=False)
    bits = []
    for k in range(5):
        a = TAU * k / 5 + 0.3
        out = Vector((math.cos(a), math.sin(a), 0))
        side = Vector((-out.y, out.x, 0))
        bm = bmesh.new()
        rows = []
        n = 12
        for i in range(n + 1):
            t = i / n
            mid = out * (0.028 + 0.16 * t - 0.05 * t ** 4) + Vector((0, 0, zb + 0.004 - 0.075 * math.sin(t * 1.9) + 0.02 * t ** 5))
            wdt = 0.052 * (1 - t) ** 0.8 + 0.002
            thick = 0.014 * (1 - 0.7 * t)
            curl = Vector((0, 0, 0.020 * (1 - t)))
            rows.append([bm.verts.new(mid + side * wdt + curl), bm.verts.new(mid + Vector((0, 0, -thick))),
                         bm.verts.new(mid - side * wdt + curl), bm.verts.new(mid + Vector((0, 0, thick * 0.3)))])
        for i in range(n):
            for j in range(4):
                bm.faces.new((rows[i][j], rows[i][(j + 1) % 4], rows[i + 1][(j + 1) % 4], rows[i + 1][j]))
        bm.faces.new(rows[0])
        bm.faces.new(list(reversed(rows[-1])))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bits.append(L.mesh_obj("sepal", bm))
    rng = np.random.default_rng(3)
    for k in range(16):
        a = TAU * k / 16 + rng.random() * 0.3
        rr = 0.035 + 0.035 * rng.random()
        pts = [(0.012 * math.cos(a), 0.012 * math.sin(a), zb + 0.01),
               (rr * 0.6 * math.cos(a), rr * 0.6 * math.sin(a), zb - 0.04),
               (rr * math.cos(a + 0.4), rr * math.sin(a + 0.4), zb - 0.065 - 0.03 * rng.random())]
        bits.append(L.tube("stamen", pts, lambda u: 0.0055 - 0.002 * u, 5))
    for b in bits:
        L.paint(b, lambda p, n: L.lerp(L.lerp(H("#4a3114"), H("#9a8148"), L.smooth(-0.1, 0.3, L.fbm(p, 30))), H("#6f7a34"),
                                       L.smooth(zb - 0.01, zb + 0.02, p.z)), m_cal)
        L.shade(b, 50)
    calyx = L.join("calyx", bits)
    calyx.data.transform(Matrix.Translation((0, 0, zb)) @ Matrix.Scale(1.3, 4) @ Matrix.Translation((0, 0, -zb)))

    # offsets in glTF space (x right, y up, z toward the viewer)
    L.node(stem, "stem", (1.25, -0.55, 0.3))
    L.node(skin, "skin", (1.15, 1.85, 0))
    L.node(cut, "cuticle", (-1.15, 1.85, 0))
    L.node(flesh, "flesh", (-1.15, -1.85, 0))
    L.node(vascular, "vascular", (1.15, -1.85, 0))
    L.node(carpels, "carpels", (0, 0, 0.2))
    L.node(seeds, "seeds", (0, 0.62, 0.55))
    L.node(calyx, "calyx", (-1.3, 0.8, 0.3))
    parts = [stem, skin, cut, flesh, vascular, carpels, seeds, calyx]
    for o in parts:
        o.location.z -= 0.14                # the stem stands proud, so lower everything to centre the whole fruit
    return parts
