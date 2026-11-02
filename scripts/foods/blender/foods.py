# Procedural cross-section models, one builder per food. Each returns:
#   parts:   list of (object, material key, part id)   part id = the id in scripts/foods/anatomy-spec.mjs (or None for props)
#   mats:    {key: {"real": real_material spec, "toon": (base hex[, shade hex])}}
#   anchors: {part id: (x, y, z)} in food space (cut plane y = 0, kept half y > 0, y < 0 is "above" the cut face)
#   cam:     camera_fit keyword overrides
# Shapes are stylised from general anatomy (proportions are approximate, not measured); they are pictures, not data.
import math
from mathutils import Vector, noise
from common import (revolve, ellipsoid, prism, dup, boolean, remove, cut, hex_rgb as H)


def _shell(outer, inner_scale, name, about=(0, 0, 0)):
    inner = dup(outer, name + "_inner", inner_scale, about)
    shell = dup(outer, name)
    boolean(shell, inner)
    return shell, inner


# ---------------------------------------------------------------- egg
def egg():
    b = 0.74
    def prof(t):
        th = t * math.pi
        return b * math.sin(th) * (1 - 0.11 * math.cos(th)), math.cos(th)
    outer = revolve("egg_outer", prof)
    shell, inner = _shell(outer, 0.965, "shell")
    remove(outer)
    yolk = ellipsoid("yolk", 0.40, 0.40, 0.41, center=(0, 0, -0.07))
    white = inner; white.name = "white"
    boolean(white, yolk)
    for o in (shell, white, yolk):
        cut(o)
    th = 1.15
    r, z = prof(th / math.pi)
    return dict(
        parts=[(shell, "shell", "shell"), (white, "white", "white"), (yolk, "yolk", "yolk")],
        mats={
            "shell": {"real": dict(base=H("#d8b089"), rough=0.55, noise=0.25, noise_scale=60, speck=(H("#b58a62"), 0.6, 25)), "toon": ("#f6cf9f",)},
            "white": {"real": dict(base=H("#f6f4ee"), rough=0.28, sss=0.6, sss_radius=(1.0, 0.9, 0.75), sss_scale=0.08, spec_ior_level=0.5), "toon": ("#fffaf2", "#efe2d2")},
            "yolk": {"real": dict(base=H("#f3b52c"), rough=0.85, sss=0.15, sss_scale=0.03, noise=0.35, noise_scale=90, noise_detail=8), "toon": ("#ffc53a",)},
        },
        anchors={"shell": (r * 0.982, 0, z * 0.982), "white": (0.05, 0, 0.66), "yolk": (0.0, 0, -0.07)},
        cam=dict(elev=42, lens=70),
    )


# ---------------------------------------------------------------- apple
def apple():
    def prof(t):
        th = t * math.pi
        r = math.sin(th) * (1 + 0.08 * math.cos(th)) * (1 + 0.03 * math.sin(th) ** 8)
        z = 0.84 * math.cos(th) - 0.17 * math.exp(-(th / 0.42) ** 2) + 0.07 * math.exp(-((math.pi - th) / 0.30) ** 2)
        return r, z
    outer = revolve("apple_outer", prof)
    stem = ellipsoid("stem", 0.035, 0.035, 0.26, center=(0, 0, 0.86), nu=32, nv=24,
                     warp=lambda p: (p.x + 0.9 * max(0.0, p.z) ** 2, p.y, p.z))
    skin, inner = _shell(outer, 0.985, "skin")
    remove(outer)
    core_e = ellipsoid("core", 0.27, 0.27, 0.40, center=(0, 0, 0.03))
    flesh = inner; flesh.name = "flesh"
    boolean(flesh, core_e)
    boolean(flesh, stem)
    boolean(skin, stem)
    seeds = []
    for sx in (-0.13, 0.13):
        cav = ellipsoid("cav", 0.085, 0.07, 0.155, center=(sx, 0, -0.01), nu=32, nv=24)
        boolean(core_e, cav)
        remove(cav)
        s = ellipsoid("seed", 0.07, 0.05, 0.135, center=(sx, 0.0, -0.01), nu=32, nv=24,
                      warp=lambda p: (p.x, p.y, p.z + 0.25 * (p.x * p.x + p.y * p.y) * (-8)))
        seeds.append(s)
    for o in (skin, flesh, core_e, stem):
        cut(o)
    th = 1.25
    r, z = prof(th / math.pi)
    parts = [(skin, "skin", "skin"), (flesh, "flesh", "flesh"), (core_e, "core", "core"), (stem, "stem", None)] + [(s, "seed", "seeds") for s in seeds]
    return dict(
        parts=parts,
        mats={
            "skin": {"real": dict(base=H("#a3121c"), rough=0.32, coat=0.35, noise=0.08, noise_scale=30, speck=(H("#d9a03a"), 0.35, 14)), "toon": ("#f0453a",)},
            "flesh": {"real": dict(base=H("#f3e3b8"), rough=0.4, sss=0.45, sss_radius=(1.0, 0.85, 0.5), sss_scale=0.06, noise=0.12, noise_scale=120), "toon": ("#fff1c9",)},
            "core": {"real": dict(base=H("#e4d49a"), rough=0.5, sss=0.35, sss_scale=0.05, noise=0.2, noise_scale=70), "toon": ("#f6dc8e",)},
            "seed": {"real": dict(base=H("#3e2210"), rough=0.25, coat=0.6, spec_ior_level=0.6), "toon": ("#7a4a2a",)},
            "stem": {"real": dict(base=H("#5a3d22"), rough=0.7, noise=0.4, noise_scale=40), "toon": ("#8a5a32",)},
        },
        anchors={"skin": (r * 0.992, 0, z * 0.992), "flesh": (0.62, 0, -0.15), "core": (0.0, 0, 0.30), "seeds": (0.13, -0.04, -0.01)},
        cam=dict(elev=40, lens=70),
    )


# ---------------------------------------------------------------- orange (axis along y; the cut is the equator)
def orange():
    R = 1.0
    sph = lambda name, r: ellipsoid(name, r, r * 0.97, r, nu=128, nv=96)
    outer = sph("orange_outer", R)
    peel, rest = _shell(outer, 0.955, "peel")
    remove(outer)
    core = sph("pulp_ball", 0.875)
    pith = rest; pith.name = "pith"
    N, w, s0 = 10, 0.026, 0.13
    wedges = []
    for k in range(N):
        a = math.tau * k / N + 0.15
        h = math.pi / N
        u1 = Vector((math.cos(a + h), math.sin(a + h))); n1 = Vector((math.sin(a + h), -math.cos(a + h)))
        u2 = Vector((math.cos(a - h), math.sin(a - h))); n2 = Vector((-math.sin(a - h), math.cos(a - h)))
        pts = [s0 * u2 + w / 2 * n2, 1.6 * u2 + w / 2 * n2, 1.6 * u1 + w / 2 * n1, s0 * u1 + w / 2 * n1]
        pr = prism("wedge_pr", [(p.x, p.y) for p in pts])
        wd = dup(core, f"seg{k}")
        boolean(wd, pr, "INTERSECT")
        remove(pr)
        wedges.append((wd, a))
    for wd, _ in wedges:
        boolean(pith, wd)  # pith = albedo + membranes + central column
    remove(core)
    seeds = []
    for k in (2, 7):
        wd, a = wedges[k]
        c = (0.38 * math.cos(a), 0.0, 0.38 * math.sin(a))
        cav = ellipsoid("ocav", 0.08, 0.065, 0.08, center=c, nu=32, nv=24)
        boolean(wd, cav)
        remove(cav)
        # seeds stay whole (not cut): they sit in their pocket and bulge above the cut face, like the apple's
        seeds.append(ellipsoid("oseed", 0.072, 0.058, 0.072, center=(c[0], 0.012, c[2]), nu=32, nv=24))
    for o in [peel, pith] + [w_ for w_, _ in wedges]:
        cut(o)
    a_seg = wedges[4][1]
    a_pith = math.radians(205)
    a_peel = math.radians(60)
    return dict(
        parts=[(peel, "peel", "peel"), (pith, "pith", "pith")] + [(w_, "seg", "segments") for w_, _ in wedges] + [(s, "oseed", "seeds") for s in seeds],
        mats={
            "peel": {"real": dict(base=H("#ee8a12"), rough=0.42, coat=0.25, noise=0.45, noise_scale=70, noise_detail=3, bump_dist=0.01), "toon": ("#ff9a1f",)},
            "pith": {"real": dict(base=H("#f6eedd"), rough=0.85, sss=0.3, sss_scale=0.04, noise=0.15, noise_scale=60), "toon": ("#fff6e6", "#f3dcc4")},
            "seg": {"real": dict(base=H("#ee7d0c"), rough=0.42, spec_ior_level=0.3, sss=0.25, sss_radius=(1.0, 0.45, 0.12), sss_scale=0.05, coat=0.12, coat_rough=0.3, vor=(46, 0.12)), "toon": ("#ffb238",)},
            "oseed": {"real": dict(base=H("#efe4c4"), rough=0.5, sss=0.2), "toon": ("#fff0c0",)},
        },
        anchors={
            "peel": (0.977 * math.cos(a_peel), 0, 0.977 * math.sin(a_peel)),
            "pith": (0.915 * math.cos(a_pith), 0, 0.915 * math.sin(a_pith)),
            "segments": (0.55 * math.cos(a_seg), 0, 0.55 * math.sin(a_seg)),
            "seeds": (0.38 * math.cos(wedges[2][1]), -0.04, 0.38 * math.sin(wedges[2][1])),
        },
        cam=dict(elev=45, lens=70),
    )


# ---------------------------------------------------------------- grains (wheat, rice)
def _grain(rx, ry, rz, crease, germ_c, germ_r, bran_scale):
    def warp(p):
        x, y, z = p.x, p.y, p.z
        if crease and x < 0:
            x += crease * math.exp(-(y / 0.13) ** 2) * (-x / rx)
        z *= 1 + 0.06 * max(0.0, -z / rz) ** 2  # slightly pointed germ end
        return (x, y, z)
    outer = ellipsoid("grain_outer", rx, ry, rz, nu=128, nv=96, warp=warp)
    bran, inner = _shell(outer, bran_scale, "bran")
    remove(outer)
    ge = ellipsoid("germ_e", *germ_r, center=germ_c, nu=64, nv=48)
    germ = dup(inner, "germ")
    boolean(germ, ge, "INTERSECT")
    endo = inner; endo.name = "endosperm"
    boolean(endo, ge)
    remove(ge)
    return bran, germ, endo


def wheat():
    rx, ry, rz = 0.56, 0.50, 1.0
    bran, germ, endo = _grain(rx, ry, rz, 0.22, (0.30, 0, -0.80), (0.27, 0.25, 0.28), 0.95)
    for o in (bran, germ, endo):
        cut(o)
    z = 0.3
    xr = rx * math.sqrt(1 - z * z)
    return dict(
        parts=[(bran, "bran", "bran"), (germ, "germ", "germ"), (endo, "endo", "endosperm")],
        mats={
            "bran": {"real": dict(base=H("#a5652a"), rough=0.45, coat=0.15, noise=0.3, noise_scale=45, speck=(H("#7a4518"), 0.4, 18)), "toon": ("#d98b3a",)},
            "germ": {"real": dict(base=H("#e2b84c"), rough=0.6, sss=0.25, sss_scale=0.03, noise=0.25, noise_scale=60), "toon": ("#ffd25a",)},
            "endo": {"real": dict(base=H("#efe2c4"), rough=0.9, sss=0.25, sss_scale=0.03, noise=0.6, noise_scale=140, noise_detail=10, speck=(H("#d9c79e"), 0.7, 60)), "toon": ("#fff3d6",)},
        },
        anchors={"bran": (xr * 0.975, 0, z), "germ": (0.30, 0, -0.80), "endosperm": (-0.05, 0, 0.2)},
        cam=dict(elev=48, lens=85),
    )


def rice():
    rx, ry, rz = 0.42, 0.30, 1.0
    bran, germ, endo = _grain(rx, ry, rz, 0.0, (0.27, 0, -0.86), (0.17, 0.16, 0.19), 0.94)
    hx, hy, hz = 0.475, 0.355, 1.09
    def hwarp(p):
        ph = math.atan2(p.y / hy, p.x / hx)
        s = 1 + 0.025 * math.cos(12 * ph)
        z = p.z * (1 + 0.10 * max(0.0, p.z / hz) ** 3)
        return (p.x * s, p.y * s, z)
    houter = ellipsoid("husk_outer", hx, hy, hz, nu=144, nv=96, warp=hwarp)
    husk, hin = _shell(houter, 0.945, "husk")
    remove(houter); remove(hin)
    for o in (husk, bran, germ, endo):
        cut(o)
    z = 0.4
    gx = rx * math.sqrt(1 - z * z)
    zh = 0.2
    hxr = hx * math.sqrt(1 - (zh / hz) ** 2)
    return dict(
        parts=[(husk, "husk", "husk"), (bran, "bran", "bran"), (germ, "germ", "germ"), (endo, "endo", "endosperm")],
        mats={
            "husk": {"real": dict(base=H("#c7a259"), rough=0.6, noise=0.5, noise_scale=55, speck=(H("#8d6a2f"), 0.5, 20)), "toon": ("#e8c46a",)},
            "bran": {"real": dict(base=H("#9a6638"), rough=0.5, noise=0.2, noise_scale=50), "toon": ("#c98a4a",)},
            "germ": {"real": dict(base=H("#e4cc86"), rough=0.6, sss=0.2), "toon": ("#ffe08a",)},
            "endo": {"real": dict(base=H("#f4f1e9"), rough=0.35, sss=0.55, sss_radius=(1, 1, 0.9), sss_scale=0.06, noise=0.15, noise_scale=90), "toon": ("#ffffff", "#efe6da")},
        },
        anchors={"husk": (hxr * 0.965, 0, zh), "bran": (-gx * 0.97, 0, z), "germ": (0.27, 0, -0.86), "endosperm": (0.0, 0, 0.05)},
        cam=dict(elev=48, lens=85),
    )


# ---------------------------------------------------------------- potato
def potato():
    rx, ry, rz = 0.68, 0.56, 1.0
    eyes = [Vector(v).normalized() for v in ((0.7, 0.3, 0.5), (-0.6, 0.5, -0.4), (0.2, -0.8, 0.3), (-0.3, 0.2, 0.9), (0.5, 0.6, -0.6))]
    def warp(p):
        d = Vector((p.x / rx, p.y / ry, p.z / rz))
        n = d.normalized()
        lump = 0.045 * noise.noise(d * 1.6) + 0.015 * noise.noise(d * 5.0)
        dent = sum(-0.035 * math.exp(-((n - e).length / 0.07) ** 2) for e in eyes)
        k = 1 + lump + dent
        return (p.x * k, p.y * k, p.z * k)
    outer = ellipsoid("potato_outer", rx, ry, rz, nu=144, nv=96, warp=warp)
    skin, flesh = _shell(outer, 0.978, "skin")
    remove(outer)
    flesh.name = "flesh"
    for o in (skin, flesh):
        cut(o)
    z = 0.35
    xr = rx * math.sqrt(1 - z * z)
    return dict(
        parts=[(skin, "skin", "skin"), (flesh, "flesh", "flesh")],
        mats={
            "skin": {"real": dict(base=H("#9a7044"), rough=0.75, noise=0.6, noise_scale=35, speck=(H("#6b4a2a"), 0.6, 12)), "toon": ("#c9935a",)},
            "flesh": {"real": dict(base=H("#f1df9e"), rough=0.4, sss=0.35, sss_scale=0.05, noise=0.1, noise_scale=150,
                                   grad=dict(center=(0, 0, 0), axes=(rx * 0.98, ry * 0.98, rz * 0.98),
                                             ramp=[(0.0, H("#f3e2a6")), (0.80, H("#f1df9e")), (0.86, H("#e6cf86")), (0.90, H("#f1df9e")), (1.0, H("#ecd896"))])),
                      "toon": ("#ffe9a8",)},
        },
        anchors={"skin": (xr * 0.99, 0, z), "flesh": (-0.1, 0, -0.2)},
        cam=dict(elev=40, lens=70),
    )


# ---------------------------------------------------------------- avocado
def avocado():
    def prof(t):
        th = t * math.pi
        c = math.cos(th)
        return math.sin(th) * (0.60 - 0.16 * c - 0.05 * math.cos(2 * th)), c
    outer = revolve("avo_outer", prof)
    skin, inner = _shell(outer, 0.975, "skin", about=(0, 0, -0.2))
    remove(outer)
    sc, sr = (0, 0, -0.22), 0.36
    cav = ellipsoid("cav", sr + 0.008, sr + 0.008, sr * 1.08 + 0.008, center=sc)
    flesh = inner; flesh.name = "flesh"
    boolean(flesh, cav)
    remove(cav)
    seed = ellipsoid("seed", sr, sr, sr * 1.08, center=sc)
    for o in (skin, flesh):
        cut(o)
    th = 1.3
    r, z = prof(th / math.pi)
    return dict(
        parts=[(skin, "skin", "skin"), (flesh, "flesh", "flesh"), (seed, "seed", "seed")],
        mats={
            "skin": {"real": dict(base=H("#2b3a1c"), rough=0.6, noise=0.9, noise_scale=45, noise_detail=4), "toon": ("#4f7d2e",)},
            "flesh": {"real": dict(base=H("#c9cf5a"), rough=0.35, sss=0.3, sss_scale=0.05,
                                   grad=dict(center=sc, axes=(0.62, 0.62, 1.0),
                                             ramp=[(0.0, H("#e6dc78")), (0.55, H("#d8d86a")), (0.85, H("#a9c04a")), (1.0, H("#5f8a2a"))])),
                      "toon": ("#c8e06a",)},
            "seed": {"real": dict(base=H("#6b4022"), rough=0.35, coat=0.3, noise=0.25, noise_scale=20, speck=(H("#8a5a35"), 0.5, 6)), "toon": ("#a8693b",)},
        },
        anchors={"skin": (r * 0.988, 0, z * 0.988), "flesh": (0.0, 0, 0.52), "seed": (0.0, -sr * 0.75, sc[2])},
        cam=dict(elev=42, lens=70),
    )


BUILDERS = {"egg": egg, "apple": apple, "orange": orange, "wheat": wheat, "rice": rice, "potato": potato, "avocado": avocado}
