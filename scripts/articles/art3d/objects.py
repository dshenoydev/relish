# Clay-style still-life objects for article art. Objects only, never people: bright, warm, recognisable at thumbnail size.
# One sprite per object, all from the same orthographic camera and light, so compose.py can stand them side by side.
#   blender -b --factory-startup -P objects.py -- OUT_DIR [name,name...]
import bpy, math, sys, os
from mathutils import Vector, Matrix
T = math.tau
argv = sys.argv[sys.argv.index("--") + 1:]
OUT, ONLY = argv[0], (argv[1].split(",") if len(argv) > 1 else None)
C = dict(white="FFF8EC", cream="F6E3C0", red="D9472F", tomato="E8573D", orange="F28C32", amber="F2B33D", yellow="FFD25A", green="5C9E4B", leaf="3F7F45", lime="A9CC54", mint="A8DCC0",
         teal="2F8F8B", sky="8EC9E8", blue="3E78B8", navy="2B3F6B", purple="8C64B5", lilac="C9AEE6", pink="F29BB0", rose="D9607F", brown="8A5532", choc="5B3622", tan="D7A469", wood="B97F4B",
         steel="C9D0D6", dark="3A3A42", grey="9AA0A8", dal="E9AE35", rice="FBF6EA", glass="DDF1F7", gold="E5B13A")
mats = {}
def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def mat(c):
    if c in mats and mats[c].users >= 0: return mats[c]
    h = C[c]; rgb = [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
    m = bpy.data.materials.new(c); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = .25 if c in ("steel", "gold", "glass") else .55
    b.inputs["Metallic"].default_value = .75 if c == "steel" else .5 if c == "gold" else 0
    if c == "glass": b.inputs["Alpha"].default_value = .45
    mats[c] = m; return m
def fin(o, c, bevel=0, sub=0, smooth=True):
    o.data.materials.clear(); o.data.materials.append(mat(c))
    if bevel: m = o.modifiers.new("b", "BEVEL"); m.width = bevel; m.segments = 4; m.limit_method = "ANGLE"; m.angle_limit = .6
    if sub: m = o.modifiers.new("s", "SUBSURF"); m.levels = m.render_levels = sub
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
        if not sub: o.modifiers.new("w", "WEIGHTED_NORMAL")
    return o
def A(): return bpy.context.active_object
def sph(c, p, r, s=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=p, rotation=rot); o = A(); o.scale = s; return fin(o, c)
def cyl(c, p, r, h, rot=(0, 0, 0), bev=.03, r2=None, n=56):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=p, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r2, depth=h, location=p, rotation=rot)
    return fin(A(), c, min(bev, h * .45, r * .45))
def box(c, p, s, rot=(0, 0, 0), bev=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = A(); o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(o, c, min(bev, min(s) * .45))
def tor(c, p, R, r, rot=(0, 0, 0), s=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=56, minor_segments=16, location=p, rotation=rot); o = A(); o.scale = s; return fin(o, c)
def lathe(c, prof, p=(0, 0, 0), n=64):
    v = [(r * math.cos(T * i / n), r * math.sin(T * i / n), z) for r, z in prof for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    f += [tuple(reversed(range(n)))] if prof[0][0] > 0 else []
    if prof[-1][0] > 0 and prof[-1][1] > prof[0][1] + .01 and prof[-1] != prof[0] and c != "open": f += [tuple(range((len(prof) - 1) * n, len(prof) * n))]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); o = bpy.data.objects.new("l", me); o.location = p; bpy.context.scene.collection.objects.link(o); return fin(o, c, .02)
def tube(c, pts, r, cyc=False, taper=None):
    cu = bpy.data.curves.new("t", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = True; cu.resolution_u = 16
    s = cu.splines.new("NURBS" if len(pts) > 2 else "POLY"); s.points.add(len(pts) - 1)
    for i, q in enumerate(pts): s.points[i].co = (*q, 1); s.points[i].radius = taper[i] if taper else 1
    if len(pts) > 2: s.order_u = 3; s.use_endpoint_u = True
    s.use_cyclic_u = cyc; o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(c)); return o
def flat(c, pts, d, p=(0, 0, 0), rot=(math.pi / 2, 0, 0), bev=.04):
    """a 2D outline (x, up) given thickness d, standing upright and facing the camera"""
    me = bpy.data.meshes.new("f"); n = len(pts)
    me.from_pydata([(x, y, z) for z in (-d / 2, d / 2) for x, y in pts], [], [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    o = bpy.data.objects.new("f", me); o.location = p; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); return fin(o, c, bev, smooth=False)
def txt(c, s, p, size=.5, rot=(math.pi / 2, 0, 0), d=.04):
    cu = bpy.data.curves.new("x", "FONT"); cu.body = s; cu.size = size; cu.extrude = d; cu.bevel_depth = .012; cu.align_x = "CENTER"; cu.align_y = "CENTER"
    cu.font = bpy.data.fonts.load("C:/Windows/Fonts/arialbd.ttf", check_existing=True)
    o = bpy.data.objects.new("x", cu); o.location = p; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(c)); return o
def tick(x, y, z, k=1):
    """a check mark: two straight strokes"""
    tube("white", [(x - .28 * k, y, z), (x - .07 * k, y, z - .22 * k)], .07 * k); tube("white", [(x - .07 * k, y, z - .22 * k), (x + .3 * k, y, z + .24 * k)], .07 * k); sph("white", (x - .07 * k, y, z - .22 * k), .07 * k)
def ring(n, R, f, a0=0): [f(R * math.cos(a0 + T * i / n), R * math.sin(a0 + T * i / n), a0 + T * i / n, i) for i in range(n)]
UP = math.pi / 2
def bowl(c="teal", food="dal", R=.72, H=.55, p=(0, 0, 0), inner="white"):
    lathe(c, [(R * .45, 0), (R * .5, .03), (R * .8, H * .45), (R, H), (R * .94, H), (R * .9, H * .8), (0.001, H * .78)], p)
    return cyl(food, (p[0], p[1], p[2] + H * .84), R * .9, .06, bev=.02)
def plate(c="white", R=.95, p=(0, 0, 0)): lathe(c, [(R * .6, 0), (R * .66, .02), (R, .1), (R * .97, .13), (R * .68, .06), (0.001, .06)], p)
def jar(c, lid="gold", R=.38, H=.8, p=(0, 0, 0)): cyl(c, (p[0], p[1], p[2] + H * .45), R * .92, H * .84, bev=.08); cyl("glass", (p[0], p[1], p[2] + H / 2), R, H, bev=.1); cyl(lid, (p[0], p[1], p[2] + H + .07), R * .85, .16)
def leafs(c, p, r=.3, rot=(0, 0, 0)): return sph(c, p, r, (1, .5, .12), rot)
def steam(z, xs=(-.2, .1, .32)):
    for i, x in enumerate(xs): tube("white", [(x, 0, z), (x + .1, 0, z + .16), (x - .06, 0, z + .34), (x + .04, 0, z + .5 + .06 * (i % 2))], .026, taper=[.5, 1, 1, .3])
def moonpts(R=.6, k=.42): return [(R * math.cos(a), R * math.sin(a)) for a in [math.radians(50 + i * 260 / 30) for i in range(31)]] + [(R * .2 + (R * .78) * math.cos(a), (R * .0) + R * .78 * math.sin(a)) for a in [math.radians(292 - i * 224 / 24) for i in range(25)]]
def star(R=.5, r=.22, n=5): return [((R if i % 2 == 0 else r) * math.sin(T * i / (2 * n)), (R if i % 2 == 0 else r) * math.cos(T * i / (2 * n))) for i in range(2 * n)]
def heartp(s=.045): return [(s * 16 * math.sin(t) ** 3, s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in [T * i / 60 for i in range(60)]]

O = {}
def ob(f): O[f.__name__.rstrip("_")] = f; return f
# --- food
@ob
def dal(): bowl("teal", "dal"); [leafs("leaf", (x, y, .53), .1, (0, 0, a)) for x, y, a in [(-.2, -.1, .4), (.05, -.3, 1.6), (.25, 0, 2.5)]]; steam(.62)
@ob
def rice(): bowl("blue", "rice"); sph("rice", (0, 0, .44), .6, (1, 1, .62)); leafs("leaf", (0, -.2, .8), .1)
@ob
def curd(): bowl("rose", "white"); sph("white", (.05, 0, .5), .3, (1, 1, .4)); [sph("red", (x, y, .56), .05) for x, y in [(-.35, -.1), (-.25, -.3), (.4, -.15), (.2, -.4)]]
@ob
def soup(): bowl("orange", "tomato"); [leafs("leaf", (x, y, .53), .09, (0, 0, a)) for x, y, a in [(-.2, -.2, .4), (.2, -.1, 2)]]; steam(.62); tube("steel", [(.35, 0, .5), (.8, .1, .95)], .035)
@ob
def thali():
    cyl("steel", (0, 0, .05), 1.05, .1); tor("steel", (0, 0, .1), 1.03, .05)
    for i, f in enumerate(["dal", "leaf", "white", "tomato"]): a = math.radians(20 + i * 47); x, y = .68 * math.cos(a), .62 * math.sin(a); cyl("steel", (x, y, .19), .24, .2); cyl(f, (x, y, .28), .2, .05)
    sph("rice", (-.4, -.35, .12), .34, (1, 1, .6)); cyl("tan", (.35, -.38, .14), .38, .05); cyl("tan", (.38, -.36, .19), .38, .04)
@ob
def meal():
    plate("white", 1.05); [sph("green", (-.45 + .22 * (i % 3), -.35 + .27 * (i // 3), .17), .16) for i in range(9)]; [sph("tomato", (-.5 + .3 * i, -.6 + .03 * i, .16), .1) for i in range(3)]
    sph("rice", (.48, .35, .1), .34, (1, .9, .6)); [sph("brown", (.35 + .2 * (i % 3), -.4 + .18 * (i // 3), .14), .1, (1.2, 1, .8)) for i in range(6)]
@ob
def roti(): plate("teal", .95); [cyl("tan" if i % 2 else "cream", (.02 * i, .01 * i, .11 + i * .06), .68, .05, bev=.02) for i in range(5)]; [sph("brown", (x, y, .385), .06, (1, 1, .12)) for x, y in [(-.3, -.1), (.1, .2), (.3, -.25), (-.05, -.4)]]
@ob
def dosa(): plate("white", 1.05); cyl("amber", (0, .1, .3), .22, 1.7, (0, UP, .15), r2=.16); cyl("steel", (-.45, -.5, .17), .22, .16); cyl("white", (-.45, -.5, .24), .18, .05); cyl("steel", (.1, -.6, .17), .22, .16); cyl("tomato", (.1, -.6, .24), .18, .05)
@ob
def apple(): [sph("red", (.17 * math.cos(T * i / 5), .17 * math.sin(T * i / 5), .5), .47, (1, 1, 1.05)) for i in range(5)]; tube("choc", [(0, 0, .85), (.03, 0, 1.1), (.1, 0, 1.25)], .035); leafs("green", (.28, 0, 1.15), .2, (0, -.4, 0)); sph("white", (-.3, -.42, .75), .07, (1, .4, 1.5), (0, .5, 0))
@ob
def banana(): [tube("yellow", [(-.75, y, .62 + y * .3), (-.45, y, .2), (.1, y, .1 + abs(y) * .2), (.6, y, .4), (.75, y, .72)], .17, taper=[.35, .9, 1, .85, .3]) for y in (-.2, .12)]
@ob
def orange(): sph("orange", (-.1, 0, .5), .5); leafs("green", (.05, -.05, 1.03), .2, (0, -.3, 0)); cyl("orange", (.55, -.4, .32), .34, .12, (UP, 0, .3)); cyl("cream", (.535, -.47, .32), .29, .02, (UP, 0, .3)); [tube("orange", [(.535, -.485, .32), (.535 + .25 * math.cos(a), -.485, .32 + .25 * math.sin(a))], .02) for a in [T * i / 8 for i in range(8)]]
@ob
def lemon(): sph("yellow", (-.15, 0, .36), .36, (1.3, 1, 1)); sph("yellow", (-.62, 0, .36), .1); cyl("yellow", (.45, -.35, .28), .28, .1, (UP, 0, .2)); cyl("cream", (.44, -.41, .28), .235, .02, (UP, 0, .2)); leafs("green", (.1, .05, .75), .18, (0, -.4, .3))
@ob
def carrot():
    for x, r in [(-.28, -.2), (.1, .12)]: cyl("orange", (x, 0, .5), .05, 1.0, (0, r, 0), r2=.22, bev=.05); [tube("green", [(x + math.sin(r) * .5, 0, 1.0), (x + math.sin(r) * .5 + d, 0, 1.3), (x + math.sin(r) * .6 + 1.5 * d, 0, 1.45)], .04) for d in (-.12, 0, .12)]
@ob
def broccoli(): cyl("lime", (0, 0, .35), .18, .7, r2=.24); [sph("leaf", (.36 * math.cos(a) * (i > 0), .25 * math.sin(a) * (i > 0), .85 + .2 * (i == 0)), .3) for i, a in enumerate([0] + [T * k / 7 for k in range(7)])]; [sph("green", (.5 * math.cos(a), .3 * math.sin(a) - .15, .95), .12) for a in [T * k / 9 for k in range(9)]]
@ob
def tomato(): [(sph("tomato", (x, y, .36 * s), .42 * s, (1, 1, .85)), ring(5, .13 * s, lambda a, b, t, i: leafs("green", (x + a, y + b, .72 * s), .12 * s, (0, .2, t)))) for x, y, s in [(-.3, .1, 1.1), (.42, -.2, .85)]]
@ob
def greens(): [leafs("leaf" if i % 2 else "green", (.28 * math.sin(i * 1.05 - 2.6), -.02 * i, .72 + .05 * (i % 3)), .5, (0, UP + .34 * (i - 2.5), 0)) for i in range(6)]; tor("red", (0, -.08, .25), .17, .05); [tube("lime", [(.04 * (i - 2), -.05, 0), (.03 * (i - 2), -.05, .4)], .045) for i in range(5)]
@ob
def egg(): [cyl("teal", (x, y, .16), .28, .3, bev=.05, r2=.24) for x in (-.5, 0, .5) for y in (-.25, .28)]; [sph(c, (x, y, .42), .24, (1, 1, 1.3)) for x, y, c in [(-.5, -.25, "cream"), (0, -.25, "white"), (.5, -.25, "tan"), (-.5, .28, "white"), (0, .28, "tan"), (.5, .28, "cream")]]
@ob
def friedegg(): plate("teal", .9); sph("white", (0, 0, .13), .55, (1.1, .85, .12)); sph("white", (.25, -.2, .13), .35, (1, 1, .12)); sph("amber", (0, 0, .2), .22, (1, 1, .7))
@ob
def fish(): plate("white", 1.05); sph("sky", (-.1, 0, .25), .6, (1.15, .42, .35)); flat("sky", [(0, 0), (.4, .3), (.32, 0), (.4, -.3)], .1, (.5, 0, .25), (0, 0, 0)); sph("dark", (-.6, -.13, .38), .04); cyl("yellow", (.1, -.5, .13), .2, .05); leafs("green", (-.3, -.55, .14), .18)
@ob
def milk(): lathe("glass", [(.3, 0), (.36, 1.0), (.34, 1.0), (.29, .06), (0.001, .06)]); cyl("white", (0, 0, .42), .3, .76, r2=.33)
@ob
def water(): lathe("glass", [(.3, 0), (.36, 1.0), (.34, 1.0), (.29, .06), (0.001, .06)]); cyl("sky", (0, 0, .4), .3, .7, r2=.33); cyl("yellow", (.28, -.05, 1.02), .18, .05, (UP, .3, 0))
@ob
def bottle(): cyl("sky", (0, 0, .6), .3, 1.15, bev=.12); cyl("navy", (0, 0, 1.28), .17, .24); cyl("white", (0, 0, .62), .31, .3); tor("navy", (0, 0, 1.46), .1, .035, (UP, 0, 0)); [sph("blue", (0, -.31, .62), .09, (.8, .2, 1.1))]
@ob
def chai(): cyl("tomato", (0, 0, .38), .34, .74, r2=.4); cyl("tan", (0, 0, .74), .35, .03); tor("tomato", (.45, 0, .4), .2, .06, (UP, 0, 0)); steam(.82, (-.12, .12)); plate("cream", .68)
@ob
def coffee(): plate("white", .75); cyl("white", (0, 0, .32), .28, .48, r2=.42); cyl("choc", (0, 0, .55), .37, .03); tor("white", (.45, 0, .33), .16, .05, (UP, 0, 0)); steam(.64, (-.12, .14))
@ob
def cola(): cyl("red", (0, 0, .55), .32, 1.0, bev=.07); cyl("steel", (0, 0, 1.06), .27, .05); cyl("white", (0, 0, .55), .325, .16); tube("white", [(.05, 0, 1.0), (.12, 0, 1.45), (.35, 0, 1.6)], .035)
@ob
def energy(): cyl("navy", (0, 0, .62), .26, 1.18, bev=.07); cyl("steel", (0, 0, 1.22), .21, .05); flat("yellow", [(.05, .3), (-.14, -.02), (0, -.02), (-.06, -.3), (.15, .06), (.01, .06)], .05, (0, -.27, .62))
@ob
def mocktail(): lathe("glass", [(.3, 0), (.04, .06), (.04, .55), (.42, 1.1), (.39, 1.1), (0.001, .6)]); cyl("rose", (0, 0, .83), .06, .4, r2=.33); cyl("lime", (.36, 0, 1.12), .17, .05, (UP, 0, 0)); tube("teal", [(-.05, 0, .8), (-.22, 0, 1.45)], .03)
@ob
def legumes(): [(bowl(c, f, .42, .34, p), [sph(f, (p[0] + .24 * math.cos(i * 2.4) * math.sqrt(i / 11), p[1] + .24 * math.sin(i * 2.4) * math.sqrt(i / 11), .36), .075) for i in range(12)]) for c, f, p in [("teal", "red", (-.5, .1, 0)), ("amber", "choc", (.48, .15, 0)), ("rose", "green", (0, -.42, 0))]]
@ob
def jars(): [(cyl(c, (x, y, h * .46), r, h * .92, bev=.08), cyl("cream", (x, y, h * .98), r * .93, h * .12), cyl("wood", (x, y, h * 1.1), r * .9, .15), box("white", (x, y - r, h * .45), (r * .9, .04, h * .3), bev=.015)) for c, x, y, r, h in [("dal", -.55, .1, .38, .8), ("tomato", .1, -.2, .34, .62), ("green", .6, .15, .34, .95)]]
@ob
def spices(): cyl("steel", (0, 0, .12), .95, .24); [(cyl("steel", (x, y, .26), .25, .12), cyl(c, (x, y, .33), .21, .04), sph(c, (x, y, .33), .18, (1, 1, .45))) for x, y, c in [(0, 0, "amber")] + [(.58 * math.cos(T * i / 6), .58 * math.sin(T * i / 6), k) for i, k in enumerate(["red", "brown", "green", "orange", "choc", "cream"])]]
@ob
def laddoo(): box("rose", (0, 0, .14), (1.4, 1, .28)); [sph("amber" if i % 2 else "orange", (-.42 + .42 * (i % 3), -.22 + .45 * (i // 3), .4), .22) for i in range(6)]
@ob
def cupcake(): cyl("teal", (0, 0, .28), .3, .55, r2=.42, bev=.02); [sph("pink", (0, 0, .62 + .17 * i), .44 - .11 * i, (1, 1, .55)) for i in range(4)]; sph("red", (0, 0, 1.25), .1)
@ob
def cookie(): [(cyl("tan", (x, y, z), .48, .13, r_, bev=.05), [sph("choc", (x + dx, y + dy, z + .06), .065) for dx, dy in [(-.2, .1), (.1, .22), (.22, -.1), (-.08, -.2), (0, 0)]]) for x, y, z, r_ in [(-.2, .1, .08, (0, 0, 0)), (.2, -.1, .22, (0, 0, 0))]]
@ob
def candy(): [(sph(c, (x, y, .22), .22), flat(c, [(0, 0), (.22, .16), (.22, -.16)], .05, (x + .18, y, .22)), flat(c, [(0, 0), (-.22, .16), (-.22, -.16)], .05, (x - .18, y, .22))) for x, y, c in [(-.4, .2, "rose"), (.4, .15, "teal"), (0, -.3, "amber")]]
@ob
def bread(): box("tan", (0, 0, .35), (1.3, .6, .6), bev=.2); sph("wood", (0, 0, .55), .5, (1.3, .62, .5)); [tube("cream", [(x, -.2, .78), (x + .1, .1, .82)], .03) for x in (-.35, 0, .35)]
@ob
def sandwich(): [flat(c, [(-.7, 0), (.7, 0), (0, .9)], d, (0, y, .02)) for c, d, y in [("cream", .16, -.2), ("green", .06, -.08), ("tomato", .07, 0), ("yellow", .06, .07), ("cream", .16, .19)]]
@ob
def corn(): cyl("yellow", (0, 0, .75), .24, 1.3, r2=.12, bev=.1); [sph("amber", (.23 * (1 - .035 * j) * math.cos(T * i / 12), .23 * (1 - .035 * j) * math.sin(T * i / 12), .25 + .1 * j), .058) for j in range(11) for i in range(12)]; [leafs("green", (.25 * s, -.05, .42), .52, (0, -s * 1.25, 0)) for s in (-1, 1)]
@ob
def pumpkin(): [sph("orange", (.3 * math.cos(T * i / 8), .3 * math.sin(T * i / 8), .4), .38, (.8, .8, 1)) for i in range(8)]; tube("leaf", [(0, 0, .7), (.02, 0, .95), (.14, 0, 1.05)], .07)
@ob
def coconut(): sph("brown", (-.25, .25, .5), .5); lathe("brown", [(0.001, 0), (.35, .06), (.5, .3), (.48, .45), (.4, .45), (.001, .3)], (.35, -.35, 0)); tor("white", (.35, -.35, .44), .42, .06); cyl("white", (.35, -.35, .36), .4, .05); leafs("green", (-.75, .1, .5), .45, (0, 1.0, 0))
@ob
def mango(): sph("amber", (0, 0, .42), .45, (1.25, .9, .95), (0, -.3, 0)); sph("tomato", (.32, -.02, .55), .3, (1, .95, .9)); leafs("green", (-.3, 0, .95), .22, (0, .4, 0))
@ob
def grapes(): [sph("purple", (.2 * (i - (n - 1) / 2), -.12 * (j % 2), .95 - .2 * j), .14) for j, n in enumerate([4, 5, 4, 3, 1]) for i in range(n)]; tube("choc", [(0, 0, 1.05), (.04, 0, 1.3)], .04); leafs("green", (.25, 0, 1.15), .2)
@ob
def berries(): bowl("white", "rose"); [sph(["red", "navy", "rose"][i % 3], (.5 * math.cos(i * 2.4) * math.sqrt(i / 18), .5 * math.sin(i * 2.4) * math.sqrt(i / 18), .6 - .1 * (i / 18)), .13) for i in range(19)]; leafs("green", (.1, -.2, .74), .12)
@ob
def nuts(): bowl("amber", "tan"); [sph(["tan", "brown", "wood"][i % 3], (.5 * math.cos(i * 2.4) * math.sqrt(i / 18), .5 * math.sin(i * 2.4) * math.sqrt(i / 18), .58 - .08 * (i / 18)), .14, (1.3, .8, .7), (0, 0, i)) for i in range(19)]
@ob
def cheese(): flat("amber", [(-.7, 0), (.7, 0), (.7, .62), (-.7, .3)], .7, (0, 0, 0)); [sph("gold", (x, -.35, z), r, (1, .25, 1)) for x, z, r in [(.35, .3, .12), (-.1, .18, .08), (.0, .38, .07), (-.4, .15, .06)]]
@ob
def paneer(): plate("teal", .9); [box("white", (x, y, z), (.3, .3, .3), (0, 0, a), .05) for x, y, z, a in [(-.35, .1, .25, .2), (.05, .25, .25, -.1), (.4, .0, .25, .4), (-.1, -.25, .25, 0), (.05, .05, .54, .5)]]; leafs("green", (.4, -.4, .15), .15)
@ob
def tofu(): box("cream", (0, 0, .25), (1.0, .7, .45), bev=.07); box("white", (.05, -.05, .6), (.55, .45, .25), (0, 0, .3), .05); [tor("green", (x, y, .74), .07, .025) for x, y in [(0, -.1), (.2, 0)]]
@ob
def taco(): [(cyl("amber", (x, 0, .42), .55, .06, (UP, 0, a)), [sph(c, (x - .35 + .17 * i, -.08, .72 + .1 * math.sin(i * .8)), .13) for i, c in enumerate(["green", "tomato", "green", "brown", "tomato"])], cyl("yellow", (x, -.17, .36), .55, .06, (UP - .12, 0, a))) for x, a in [(0, 0)]]
@ob
def leafmeal(): sph("leaf", (0, 0, .06), 1.15, (1.1, .62, .06)); tube("lime", [(-1.2, 0, .12), (1.2, 0, .12)], .03); sph("rice", (0, -.28, .12), .3, (1.2, .8, .6)); [sph(c, (-.75 + .3 * i, .3, .12), .13, (1, 1, .6)) for i, c in enumerate(["red", "amber", "lime", "orange", "brown", "white"])]; sph("dal", (.55, -.2, .12), .2, (1, 1, .5))
@ob
def salt(): lathe("white", [(.3, 0), (.34, .1), (.26, .75), (.001, .75)]); sph("steel", (0, 0, .78), .27, (1, 1, .75)); [sph("dark", (x, -.14, .95), .025) for x in (-.08, 0, .08)]; txt("blue", "S", (0, -.31, .42), .36)
@ob
def pickle(): jar("lime", "red", .42, .9); [sph("leaf", (.2 * (i % 3 - 1), -.36, .2 + .22 * (i // 3)), .12, (.7, .3, 1.5)) for i in range(6)]
@ob
def powder(): cyl("dark", (0, 0, .55), .45, 1.05); cyl("red", (0, 0, 1.14), .46, .16); cyl("white", (0, 0, .55), .455, .5); txt("dark", "?", (0, -.47, .55), .5)
@ob
def icecream(): cyl("tan", (0, 0, .42), .04, .8, r2=.33, bev=.02); sph("pink", (0, 0, .95), .36); sph("white", (.02, 0, 1.3), .29); sph("red", (.02, 0, 1.6), .08)
@ob
def popcorn(): cyl("red", (0, 0, .4), .36, .8, r2=.5, bev=.02); [box("white", (.43 * math.cos(a), .43 * math.sin(a), .4), (.12, .05, .78), (0, .13 * 0, a + UP)) for a in [T * i / 8 for i in range(8)]]; [sph("cream", (.4 * math.cos(i * 2.4) * math.sqrt(i / 16), .4 * math.sin(i * 2.4) * math.sqrt(i / 16), .95 - .1 * i / 16), .15) for i in range(17)]
@ob
def salad(): bowl("wood", "green", .8, .55); [leafs(["green", "lime", "leaf"][i % 3], (.5 * math.cos(i * 2.4) * math.sqrt(i / 10), .5 * math.sin(i * 2.4) * math.sqrt(i / 10), .62), .24, (.3, .4, i)) for i in range(11)]; [sph("tomato", (x, y, .68), .12) for x, y in [(-.25, -.3), (.3, -.2), (0, .2)]]; [cyl("mint", (x, y, .7), .14, .04, (.3, .2, 0)) for x, y in [(.05, -.4), (-.4, 0)]]
@ob
def dates(): plate("gold", .85); [sph(["choc", "brown"][i % 2], (.45 * math.cos(i * 2.4) * math.sqrt(i / 10), .45 * math.sin(i * 2.4) * math.sqrt(i / 10), .2 + .18 * (i < 4)), .17, (1.5, .8, .75), (0, 0, i * 1.1)) for i in range(11)]
# --- kitchen
@ob
def pot(): cyl("red", (0, 0, .4), .62, .75, bev=.1); tor("red", (-.7, 0, .55), .13, .045); tor("red", (.7, 0, .55), .13, .045); cyl("tomato", (0, 0, .82), .64, .09); sph("gold", (0, 0, .95), .09)
@ob
def simmer(): cyl("teal", (0, 0, .35), .68, .68, bev=.1); tor("teal", (0, 0, .69), .65, .045); cyl("dal", (0, 0, .69), .6, .04); tube("wood", [(.15, 0, .65), (.75, .1, 1.35)], .05); [leafs("green", (x, y, .73), .1) for x, y in [(-.25, -.2), (0, -.35), (.3, -.15)]]; steam(.75, (-.3, -.05))
@ob
def pan(): lathe("dark", [(.58, 0), (.72, .2), (.68, .2), (.56, .05), (0.001, .05)]); tube("wood", [(.7, -.05, .16), (1.45, -.2, .3)], .06); sph("white", (-.05, 0, .08), .42, (1, .9, .12)); sph("amber", (-.08, 0, .13), .16, (1, 1, .6))
@ob
def cooker(): cyl("steel", (0, 0, .42), .62, .8, bev=.08); sph("steel", (0, 0, .82), .6, (1, 1, .22)); cyl("dark", (0, 0, 1.0), .07, .2); sph("red", (0, 0, 1.14), .09); tube("dark", [(.6, 0, .78), (1.3, -.1, .78)], .075); steam(1.2, (0,))
@ob
def ricecooker(): cyl("white", (0, 0, .42), .62, .8, bev=.16); sph("white", (0, 0, .8), .58, (1, 1, .3)); box("teal", (0, -.6, .32), (.4, .1, .26)); sph("red", (0, -.66, .32), .05); steam(1.0, (0,)); cyl("dark", (0, 0, .99), .07, .08)
@ob
def board(): box("wood", (0, 0, .06), (1.6, .95, .12), bev=.05); [cyl("orange", (-.5 + .17 * i, -.15, .16), .13, .07) for i in range(4)]; sph("tomato", (-.35, .25, .26), .17); flat("steel", [(0, 0), (.75, 0), (.7, .14), (0, .2)], .03, (0, .05, .14), (.25, 0, -.1)); box("dark", (.35 - .55, .12, .2), (.02, .02, .02)); box("dark", (.95, 0, .2), (.45, .08, .13), (0, 0, -.1))
@ob
def microwave(): box("white", (0, 0, .42), (1.5, .75, .84), bev=.07); box("dark", (-.2, -.38, .44), (.9, .04, .56)); [sph("teal", (.55, -.39, z), .07, (1, .4, 1)) for z in (.62, .4)]; box("amber", (-.2, -.39, .34), (.4, .05, .1))
@ob
def fridge(): box("mint", (0, 0, .8), (.85, .7, 1.6), bev=.12); box("teal", (0, -.355, 1.08), (.8, .01, .02)); [box("steel", (-.3, -.4, z), (.05, .06, .28)) for z in (1.32, .78)]; [box(c, (x, -.37, z), (.16, .03, .16), (0, r, 0)) for c, x, z, r in [("yellow", .12, 1.35, .1), ("rose", .22, .7, -.1)]]
@ob
def tiffin(): [cyl("steel", (0, 0, .18 + .33 * i), .48, .3) for i in range(3)]; tube("steel", [(-.56, 0, .2), (-.56, 0, 1.1), (0, 0, 1.5), (.56, 0, 1.1), (.56, 0, .2)], .04); cyl("red", (0, 0, 1.38), .06, .4, (0, UP, 0)); sph("steel", (0, 0, 1.0), .46, (1, 1, .2))
@ob
def lunchbox(): box("teal", (0, 0, .15), (1.5, 1.0, .3)); sph("rice", (-.4, .0, .28), .28, (1, 1.4, .5)); [sph("green", (.1 + .18 * (i % 2), -.28 + .2 * (i // 2), .32), .12) for i in range(6)]; [cyl("orange", (.52, -.3 + .19 * i, .33), .12, .05) for i in range(4)]
@ob
def basket(): lathe("wood", [(.55, 0), (.75, .55), (.7, .55), (.5, .06), (0.001, .06)]); tube("wood", [(-.7, 0, .5), (-.6, 0, 1.2), (.6, 0, 1.2), (.7, 0, .5)], .05); [sph(c, (x, y, .6), r) for c, x, y, r in [("tomato", -.3, -.2, .22), ("green", .1, -.3, .2), ("amber", .4, -.1, .22), ("purple", 0, .2, .25)]]; [tube("tan", [(-.35 + d, .2, .5), (-.55 + d, .2, 1.15)], .07) for d in (0, .15)]
@ob
def grocerybag(): box("tan", (0, 0, .48), (.9, .55, .95), bev=.03); [leafs("green", (-.25 + .12 * i, 0, 1.1), .3, (0, UP + .2 * (i - 1), 0)) for i in range(3)]; tube("wood", [(.15, 0, .8), (.3, 0, 1.45)], .09); sph("red", (.02, -.12, .98), .17); leafs("leaf", (0, -.29, .5), .2, (0, -.6, 0))
@ob
def takeout(): cyl("white", (0, 0, .42), .42, .8, (0, 0, math.pi / 4), bev=.02, r2=.62, n=4); tube("steel", [(-.42, 0, .8), (-.3, 0, 1.2), (.3, 0, 1.2), (.42, 0, .8)], .025); flat("red", heartp(.013), .03, (0, -.4, .45)); [tube("wood", [(.1 + d, 0, .7), (.3 + d, 0, 1.5)], .03) for d in (0, .1)]
@ob
def packet(): box("amber", (0, 0, .62), (.85, .35, 1.2), bev=.04); box("white", (0, -.18, .5), (.62, .03, .72)); [box("dark", (0, -.2, .75 - .12 * i), (.48 if i % 2 else .54, .02, .035)) for i in range(5)]; box("red", (0, -.18, 1.04), (.62, .03, .16))
@ob
def can(): cyl("tomato", (0, 0, .42), .36, .8); cyl("steel", (0, 0, .83), .34, .04); cyl("steel", (0, 0, .02), .37, .05); cyl("cream", (0, 0, .42), .365, .4); sph("red", (0, -.36, .42), .15, (1, .3, 1))
@ob
def timer(): sph("tomato", (0, 0, .5), .5, (1, 1, .92)); cyl("white", (0, -.4, .5), .32, .12, (UP, 0, 0)); tube("dark", [(0, -.48, .5), (.12, -.48, .68)], .025); leafs("green", (.1, 0, .98), .18); leafs("green", (-.12, 0, .98), .18)
# --- health and knowing things
@ob
def pills(): cyl("orange", (-.2, .1, .5), .34, .9); cyl("white", (-.2, .1, 1.04), .37, .22); cyl("white", (-.2, .1, .48), .345, .42); [(cyl("rose", (x, y, .1), .1, .2, (0, UP, a)), sph("white", (x + .12 * math.cos(a), y + .12 * math.sin(a), .1), .1)) for x, y, a in [(.4, -.3, .3), (.65, 0, -.5)]]
@ob
def tablets(): box("steel", (0, 0, .06), (1.3, .8, .06), (0, 0, .1), .02); [sph(["white", "teal"][j % 2], (-.42 + .28 * i, -.2 + .4 * j, .12), .11, (1, 1, .5)) for i in range(4) for j in range(2)]
@ob
def heart(): flat("red", heartp(.044), .32, (0, 0, .78), bev=.12)
@ob
def bone(): cyl("white", (0, 0, .62), .13, .85, (0, .5, 0)); [sph("white", (math.sin(.5) * s * .45 + dx, 0, .62 + math.cos(.5) * s * .45 + dz), .19) for s in (-1, 1) for dx, dz in [(-.13, .07), (.13, -.07)]]
@ob
def dna():
    f = lambda t, s: (.36 * math.cos(t + s), .36 * math.sin(t + s), .1 + t * .155); tube("teal", [f(i * .3, 0) for i in range(31)], .06); tube("rose", [f(i * .3, math.pi) for i in range(31)], .06)
    [tube(["amber", "lilac"][i % 2], [f(.5 + i * .75, 0), f(.5 + i * .75, math.pi)], .035) for i in range(12)]
@ob
def steth(): tube("navy", [(-.35, 0, 1.35), (-.35, 0, .8), (0, 0, .5), (.35, 0, .8), (.35, 0, 1.35)], .05); tube("navy", [(0, 0, .6), (.1, -.1, .1), (.6, -.1, .05), (.65, -.1, .4)], .05); cyl("steel", (.65, -.14, .42), .2, .1, (UP, 0, 0)); [sph("dark", (x, 0, 1.4), .07) for x in (-.35, .35)]
@ob
def clipboard(): box("wood", (0, 0, .7), (1.0, .08, 1.35)); box("white", (0, -.05, .66), (.84, .03, 1.12)); box("steel", (0, -.08, 1.34), (.4, .08, .14)); [(box("grey", (.1, -.08, 1.02 - .26 * i), (.46, .02, .05)), tube("green", [(-.32, -.08, 1.02 - .26 * i), (-.27, -.08, .96 - .26 * i), (-.18, -.08, 1.1 - .26 * i)], .025)) for i in range(3)]
@ob
def magnifier(): tor("navy", (0, 0, .95), .42, .07, (UP, 0, 0)); cyl("glass", (0, 0, .95), .4, .04, (UP, 0, 0)); tube("wood", [(.3, 0, .62), (.68, 0, .08)], .085)
@ob
def balance(): cyl("gold", (0, 0, .06), .35, .12); tube("gold", [(0, 0, .1), (0, 0, 1.25)], .05); tube("gold", [(-.7, 0, 1.15), (.7, 0, 1.15)], .04); sph("gold", (0, 0, 1.28), .08); [(lathe("gold", [(0.001, 0), (.2, .03), (.32, .14), (.29, .14), (0.001, .05)], (s * .7, 0, .45)), tube("grey", [(s * .7 - .28, 0, .58), (s * .7, 0, 1.15)], .012), tube("grey", [(s * .7 + .28, 0, .58), (s * .7, 0, 1.15)], .012)) for s in (-1, 1)]; sph("red", (-.7, 0, .68), .16); sph("white", (.7, 0, .66), .14)
@ob
def shield(): flat("teal", [(-.55, .5), (0, .68), (.55, .5), (.5, -.1), (.3, -.5), (0, -.75), (-.3, -.5), (-.5, -.1)], .2, (0, 0, .78), bev=.07); tick(0, -.14, .8, .95)
@ob
def drop(): flat("tomato", [(.42 * math.sin(t) * (math.sin(t / 2)) ** 1.2, .55 * math.cos(t)) for t in [T * i / 50 for i in range(50)]], .3, (0, 0, .6), bev=.12)
@ob
def question(): box("lilac", (0, 0, .55), (1.0, .9, 1.05), bev=.14); txt("white", "?", (0, -.48, .55), .85)
@ob
def check(): cyl("green", (0, 0, .62), .6, .22, (UP, 0, 0), bev=.07); tick(0, -.15, .62)
@ob
def flask(): lathe("glass", [(.55, 0), (.58, .08), (.17, .75), (.17, 1.15), (.22, 1.18), (.14, 1.15), (.14, .75), (.5, .1), (0.001, .06)]); cyl("teal", (0, 0, .24), .5, .34, r2=.33, bev=.04); [sph("mint", (x, -.1, z), .05) for x, z in [(-.1, .5), (.1, .6), (0, .75)]]
@ob
def chart(): box("white", (0, 0, .65), (1.35, .08, 1.15)); [box(c, (-.42 + .28 * i, -.07, .22 + h / 2), (.18, .08, h)) for i, (c, h) in enumerate([("sky", .25), ("mint", .42), ("amber", .6), ("tomato", .8)])]
@ob
def book(): [box(c, (dx, 0, .12 + .24 * i), (1.1, .75, .22), (0, 0, r), .04) for i, (c, dx, r) in enumerate([("navy", 0, 0), ("amber", .05, .12), ("rose", -.03, -.1)])]; [box("white", (dx + .02, -.36, .12 + .24 * i), (1.0, .06, .14), (0, 0, 0), .01) for i, dx in enumerate([0])]
@ob
def notebook(): box("teal", (0, 0, .07), (1.5, 1.05, .1)); box("white", (-.36, 0, .14), (.68, .95, .06)); box("white", (.36, 0, .14), (.68, .95, .06)); [box("sky", (x, .25 - .18 * i, .175), (.45, .03, .01), bev=.003) for x in (-.36, .36) for i in range(4)]; cyl("amber", (.55, -.2, .24), .05, .9, (UP, 0, .5))
@ob
def phone(): box("dark", (0, 0, .7), (.72, .1, 1.35), (-.1, 0, 0), .05); box("sky", (0, -.055, .7), (.6, .03, 1.1), (-.1, 0, 0), .02); box("white", (-.08, -.1, .92), (.36, .03, .16), (-.1, 0, 0)); box("mint", (.08, -.07, .64), (.36, .03, .16), (-.1, 0, 0))
@ob
def laptop(): box("steel", (0, -.15, .05), (1.4, .9, .08)); box("steel", (0, .33, .52), (1.4, .06, .92), (-.15, 0, 0)); box("sky", (0, .29, .52), (1.25, .04, .76), (-.15, 0, 0)); box("dark", (0, -.12, .095), (1.15, .45, .01), bev=.004); flat("red", heartp(.012), .03, (0, .25, .52))
@ob
def speech(): box("amber", (0, 0, .85), (1.2, .25, .75), bev=.12); flat("amber", [(-.3, .1), (.05, .1), (-.35, -.3)], .2, (0, 0, .42)); [sph("white", (x, -.13, .85), .085) for x in (-.28, 0, .28)]
@ob
def envelope(): box("cream", (0, 0, .48), (1.3, .12, .9), bev=.03); tube("tan", [(-.6, -.08, .88), (0, -.08, .45)], .025); tube("tan", [(.6, -.08, .88), (0, -.08, .45)], .025); flat("red", heartp(.012), .05, (0, -.1, .46))
@ob
def puzzle(): [(box(c, (x, 0, z), (.55, .22, .55), bev=.05)) for c, x, z in [("teal", -.29, .3), ("amber", .29, .3), ("rose", -.29, .88), ("green", .33, .95)]]; [sph(c, (x, -.0, z), .12, (1, .85, 1)) for c, x, z in [("teal", 0, .3), ("rose", -.29, .6), ("rose", 0, .88)]]
@ob
def shoe(): box("white", (0, 0, .08), (1.5, .52, .16), bev=.07); sph("teal", (.28, 0, .28), .36, (1.25, .68, .6)); box("teal", (-.38, 0, .42), (.62, .46, .58), bev=.14); sph("cream", (-.4, 0, .7), .2, (1, .75, .25)); [tube("white", [(.0 + .14 * i, -.17, .62 - .08 * i), (.0 + .14 * i, .17, .62 - .08 * i)], .03) for i in range(4)]; tube("amber", [(-.45, -.25, .25), (-.1, -.27, .35), (.2, -.26, .18)], .035)
# --- sport
@ob
def dumbbell(): cyl("steel", (0, 0, .4), .08, 1.1, (0, UP, 0)); [cyl(c, (s * x, 0, .4), r, .17, (0, UP, 0), bev=.05) for s in (-1, 1) for x, r, c in [(.45, .38, "teal"), (.63, .3, "navy")]]
@ob
def kettlebell(): sph("rose", (0, 0, .48), .48, (1, 1, .95)); tor("rose", (0, 0, 1.0), .27, .08, (UP, 0, 0)); cyl("white", (0, -.44, .48), .2, .06, (UP, 0, 0))
@ob
def barbell(): cyl("steel", (0, 0, .5), .05, 2.1, (0, UP, 0)); [cyl(c, (s * x, 0, .5), r, .13, (0, UP, 0), bev=.04) for s in (-1, 1) for x, r, c in [(.62, .5, "tomato"), (.78, .42, "amber"), (.92, .28, "navy")]]
@ob
def ball(): sph("white", (0, 0, .5), .5); [sph("navy", Vector((0, 0, .5)) + .42 * Vector(v).normalized(), .15) for v in [(0, -1, .1), (.85, -.6, .5), (-.85, -.6, .5), (.6, -.8, -.6), (-.6, -.8, -.6), (0, -.4, 1)]]
@ob
def cricket(): box("tan", (-.1, 0, .6), (.3, .12, 1.05), (0, .25, 0)); cyl("red", (.1, 0, 1.36), .06, .5, (0, .25, 0)); sph("red", (.5, -.2, .2), .2); tor("white", (.5, -.2, .2), .2, .012, (.5, .3, 0))
@ob
def medal(): [tube(c, [(s * .3, 0, 1.5), (s * .04, -.02 * s, .85)], .075) for s, c in [(-1, "red"), (1, "blue")]]; cyl("gold", (0, -.05, .5), .42, .12, (UP, 0, 0)); flat("amber", star(.24, .11), .06, (0, -.14, .5))
@ob
def trophy(): cyl("choc", (0, 0, .1), .35, .2); cyl("gold", (0, 0, .33), .07, .3); lathe("gold", [(.08, .45), (.3, .55), (.46, .95), (.5, 1.3), (.45, 1.3), (.35, .9), (0.001, .65)]); [tor("gold", (s * .52, 0, 1.0), .18, .045, (UP, 0, 0)) for s in (-1, 1)]
@ob
def yogamat(): cyl("lilac", (-.2, .2, .3), .3, 1.4, (0, UP, 0)); box("lilac", (-.2, -.35, .03), (1.4, 1.0, .05), bev=.02); [tor("navy", (x, .2, .3), .3, .03, (0, UP, 0)) for x in (-.6, .2)]
@ob
def floatring(): tor("white", (0, 0, .55), .42, .18, (UP - .3, 0, 0)); [tor("tomato", (.42 * math.cos(a), .12 * math.sin(a) * 0, .55 + .42 * math.sin(a)), .12, .08, (0, -a, 0)) for a in [T * i / 4 + .6 for i in range(4)]]
@ob
def backpack(): box("orange", (0, 0, .62), (.9, .5, 1.15), bev=.2); box("amber", (0, -.28, .4), (.62, .16, .46), bev=.07); tor("choc", (0, 0, 1.22), .13, .035, (UP, 0, 0)); box("choc", (0, -.27, .86), (.6, .04, .05)); cyl("teal", (.55, 0, .45), .13, .7)
@ob
def mountain(): flat("leaf", [(-.95, 0), (.95, 0), (.25, 1.15), (.0, .85), (-.25, 1.0)], .5); flat("white", [(.25, 1.17), (.47, .8), (.28, .88), (.12, .75), (.08, .95)], .56); tube("amber", [(-.6, -.35, .02), (-.1, -.35, .05), (.3, -.35, .02), (.75, -.4, .02)], .05); tube("choc", [(.25, 0, 1.1), (.25, 0, 1.55)], .025); flat("red", [(0, 0), (.35, .1), (0, .22)], .04, (.26, 0, 1.3))
@ob
def bike(): [tor("dark", (x, 0, .4), .36, .045, (UP, 0, 0)) for x in (-.6, .6)]; [tube("teal", [a, b], .045) for a, b in [((-.6, 0, .4), (-.2, 0, .9)), ((-.2, 0, .9), (.45, 0, .9)), ((.45, 0, .9), (0, 0, .4)), ((0, 0, .4), (-.6, 0, .4)), ((0, 0, .4), (-.25, 0, 1.02)), ((.6, 0, .4), (.42, 0, 1.1))]]; box("choc", (-.26, 0, 1.06), (.34, .14, .08)); tube("dark", [(.25, 0, 1.18), (.42, 0, 1.12), (.55, 0, 1.2)], .04)
@ob
def road(): box("grey", (0, 0, .04), (.8, 1.9, .06), (0, 0, -.35), .02); [box("white", (.33 * t * 1.02, .9 * t, .08), (.07, .24, .02), (0, 0, -.35), .005) for t in (-.8, -.27, .27, .8)]; cyl("wood", (.75, -.2, .55), .045, 1.1); flat("teal", [(-.35, -.14), (.2, -.14), (.38, 0), (.2, .14), (-.35, .14)], .08, (.75, -.26, 1.0)); [sph("green", (x, y, .16), .2) for x, y in [(-.75, .2), (-.6, -.1)]]
# --- time, home, travel, feast
@ob
def clock(): cyl("tomato", (0, 0, .62), .55, .28, (UP, 0, 0), bev=.08); cyl("white", (0, -.13, .62), .45, .06, (UP, 0, 0)); tube("dark", [(0, -.18, .62), (0, -.18, .92)], .03); tube("dark", [(0, -.18, .62), (.2, -.18, .55)], .035); [sph("amber", (s * .36, 0, 1.18), .17, (1, 1, .8)) for s in (-1, 1)]; [tube("dark", [(s * .3, 0, .2), (s * .42, 0, 0)], .05) for s in (-1, 1)]
@ob
def moon(): flat("yellow", moonpts(.62), .22, (0, 0, .75), bev=.08); flat("amber", star(.17, .07), .08, (.35, -.05, .85)); flat("amber", star(.1, .045), .08, (.55, -.05, 1.2))
@ob
def sun(): sph("yellow", (0, 0, .75), .4); [tube("amber", [(.52 * math.cos(a), 0, .75 + .52 * math.sin(a)), (.7 * math.cos(a), 0, .75 + .7 * math.sin(a))], .06) for a in [T * i / 10 for i in range(10)]]
@ob
def cloud(): [sph("white", (x, 0, z), r) for x, z, r in [(-.45, .5, .3), (-.1, .7, .4), (.35, .6, .34), (.6, .45, .22), (0, .42, .3)]]
@ob
def snow(): [(tube("sky", [(0, 0, .75), (.6 * math.cos(a), 0, .75 + .6 * math.sin(a))], .05), [tube("sky", [(.36 * math.cos(a), 0, .75 + .36 * math.sin(a)), (.36 * math.cos(a) + .2 * math.cos(a + d), 0, .75 + .36 * math.sin(a) + .2 * math.sin(a + d))], .04) for d in (-.8, .8)]) for a in [T * i / 6 + UP for i in range(6)]]
@ob
def bed(): box("wood", (0, 0, .2), (1.2, 1.5, .25)); box("wood", (0, .75, .55), (1.25, .12, 1.0), bev=.1); box("white", (0, 0, .4), (1.12, 1.4, .22), bev=.09); [box("cream", (s * .28, .48, .58), (.48, .34, .18), bev=.08) for s in (-1, 1)]; box("blue", (0, -.25, .48), (1.18, .95, .2), bev=.08)
@ob
def lamp(): cyl("wood", (0, 0, .05), .28, .1); tube("wood", [(0, 0, .1), (0, 0, .75)], .045); cyl("yellow", (0, 0, .98), .46, .55, r2=.28, bev=.02)
@ob
def calendar(): box("white", (0, 0, .55), (1.1, .18, 1.0), bev=.05); box("tomato", (0, -.02, .98), (1.12, .18, .24), bev=.05); [box("green" if i in (5,) else "sky", (-.36 + .24 * (i % 4), -.1, .68 - .22 * (i // 4)), (.15, .03, .13), bev=.02) for i in range(12)]; [tube("steel", [(x, -.02, 1.02), (x, -.02, 1.22)], .035) for x in (-.3, .3)]
@ob
def candle(): cyl("cream", (0, 0, .4), .24, .8); tube("dark", [(0, 0, .8), (0, 0, .9)], .02); sph("amber", (0, 0, 1.05), .1, (1, 1, 1.7)); plate("teal", .5)
@ob
def diya(): lathe("wood", [(.2, 0), (.5, .15), (.65, .32), (.58, .32), (.4, .18), (0.001, .14)]); cyl("gold", (0, 0, .26), .5, .03); cyl("amber", (0, -.3, .62), .13, .4, r2=.01, bev=.005); sph("amber", (0, -.3, .42), .135); sph("yellow", (0, -.4, .45), .07, (1, 1, 1.5)); [sph(c, (x, y, .1), .13, (1, 1, .7)) for x, y, c in [(-.75, -.2, "orange"), (.75, -.15, "amber"), (-.55, -.5, "amber"), (.55, -.5, "orange")]]
@ob
def lantern(): cyl("gold", (0, 0, .06), .36, .12, n=6); cyl("amber", (0, 0, .5), .28, .76, n=6); [tube("gold", [(.32 * math.cos(a), .32 * math.sin(a), .1), (.32 * math.cos(a), .32 * math.sin(a), .9)], .035) for a in [T * i / 6 for i in range(6)]]; cyl("gold", (0, 0, 1.06), .4, .32, r2=.06, n=6); tor("gold", (0, 0, 1.34), .11, .03, (UP, 0, 0))
@ob
def kite(): flat("rose", [(0, .6), (.45, .05), (0, -.6), (-.45, .05)], .05, (0, 0, .95)); flat("amber", [(0, .6), (.45, .05), (0, .05)], .07, (0, 0, .95)); flat("teal", [(0, .05), (0, -.6), (-.45, .05)], .07, (0, 0, .95)); tube("choc", [(0, 0, .37), (.22, 0, .25), (.1, 0, .05), (.55, 0, .02), (.75, 0, .2)], .025); [sph(c, (x, -.02, z), .065) for c, x, z in [("amber", .15, .24), ("teal", .26, .06), ("amber", .6, .07)]]
@ob
def marigold(): [ring(n, R, lambda x, y, t, i, z=z, c=c: sph(c, (x, y, z), .13, (1, 1, .7))) for n, R, z, c in [(14, .5, .18, "orange"), (11, .36, .28, "amber"), (7, .2, .36, "orange")]]; sph("amber", (0, 0, .4), .13); [leafs("leaf", (s * .62, -.1, .08), .25, (0, 0, s * .3)) for s in (-1, 1)]
@ob
def gift(): box("teal", (0, 0, .42), (.95, .85, .8)); box("amber", (0, 0, .42), (.17, .88, .83), bev=.02); box("amber", (0, 0, .42), (.98, .17, .83), bev=.02); [tor("amber", (s * .18, 0, .95), .15, .045, (UP, s * .4, 0)) for s in (-1, 1)]
@ob
def umbrella(): cyl("rose", (0, 0, .95), .8, .5, r2=.06, bev=.02, n=10); [tube("white", [(.8 * math.cos(a), .8 * math.sin(a), .71), (0, 0, 1.22)], .02) for a in [T * i / 10 for i in range(10)]]; tube("wood", [(0, 0, .9), (0, 0, 0)], .04); sph("amber", (0, 0, 1.24), .07); cyl("cream", (0, 0, .03), .85, .05)
@ob
def suitcase(): box("rose", (0, 0, .5), (1.2, .42, .9), bev=.1); tor("choc", (0, 0, 1.0), .16, .04, (UP, 0, 0)); [box("choc", (x, -.01, .5), (.09, .45, .92), bev=.02) for x in (-.35, .35)]; [cyl("white", (x, -.22, z), .1, .02, (UP, 0, 0)) for x, z in [(0, .62)]]; flat("teal", star(.09, .045), .03, (0, -.24, .62))
@ob
def plane(): cyl("white", (0, 0, .7), .2, 1.4, (0, UP, 0), bev=.18); sph("sky", (.5, -.12, .78), .1, (1.2, .6, .6)); flat("teal", [(-.3, 0), (.2, 0), (-.25, .85), (-.45, .85)], .07, (0, 0, .68), (0, 0, 0)); flat("teal", [(-.3, 0), (.2, 0), (-.25, -.85), (-.45, -.85)], .07, (0, 0, .68), (0, 0, 0)); flat("tomato", [(0, 0), (.3, 0), (-.05, .45), (-.2, .45)], .07, (-.65, 0, .8))
@ob
def car(): box("teal", (0, 0, .36), (1.6, .75, .38), bev=.14); box("sky", (-.05, 0, .66), (.85, .64, .4), bev=.13); [cyl("dark", (x, -.36, .2), .2, .14, (UP, 0, 0)) for x in (-.48, .48)]; [cyl("steel", (x, -.44, .2), .09, .03, (UP, 0, 0)) for x in (-.48, .48)]; sph("yellow", (.78, -.22, .4), .07)
@ob
def train(): box("red", (-.25, 0, .55), (.6, .5, .65)); cyl("teal", (.3, 0, .45), .25, .75, (0, UP, 0)); cyl("gold", (.5, 0, .8), .09, .25); sph("white", (.5, 0, 1.05), .13); sph("white", (.35, 0, 1.22), .1); [cyl("dark", (x, -.27, .17), .17, .09, (UP, 0, 0)) for x in (-.4, 0, .42)]; box("wood", (0, 0, .0), (1.8, .75, .04)); box("sky", (-.25, -.25, .68), (.34, .03, .26)); box("dark", (-.25, 0, .92), (.72, .6, .08))
@ob
def house(): box("cream", (0, 0, .42), (1.0, .7, .8), bev=.03); flat("tomato", [(-.68, 0), (.68, 0), (0, .55)], .85, (0, 0, .82)); box("teal", (0, -.36, .28), (.24, .05, .5)); [box("sky", (x, -.36, .48), (.2, .04, .22)) for x in (-.32, .32)]; box("wood", (.32, .1, 1.2), (.15, .15, .4))
@ob
def chair(): box("wood", (0, 0, .55), (.8, .75, .1)); [cyl("wood", (x, y, .27), .05, .54) for x in (-.32, .32) for y in (-.3, .3)]; [cyl("wood", (x, .32, .95), .05, .8) for x in (-.32, .32)]; box("wood", (0, .32, 1.22), (.8, .08, .26)); box("rose", (0, -.02, .64), (.7, .62, .12), bev=.06)
@ob
def sprout(): cyl("wood", (0, 0, .3), .3, .58, r2=.42); tor("wood", (0, 0, .58), .42, .06); cyl("choc", (0, 0, .58), .38, .05); tube("green", [(0, 0, .6), (.03, 0, .9), (0, 0, 1.15)], .04); [leafs("green", (s * .24, 0, 1.18), .28, (0, -s * .5, 0)) for s in (-1, 1)]
@ob
def tree(): cyl("brown", (0, 0, .35), .12, .7); [sph(c, (x, y, z), r) for c, x, y, z, r in [("leaf", 0, 0, 1.15, .48), ("green", -.35, -.1, .92, .32), ("green", .36, -.1, .95, .33)]]; [sph("red", (x, -.42, z), .08) for x, z in [(-.3, .95), (.1, 1.2), (.35, .85), (0, .88)]]
@ob
def star_(): flat("yellow", star(.65, .3), .25, (0, 0, .72), bev=.08)
@ob
def coins(): [cyl("gold", (-.35, .05, .05 + .1 * i), .3, .09, bev=.02) for i in range(6)]; [cyl("amber", (.35, -.1, .05 + .1 * i), .3, .09, bev=.02) for i in range(3)]; cyl("gold", (.1, -.5, .28), .28, .08, (UP - .2, 0, .2))
@ob
def purse(): sph("rose", (0, 0, .42), .55, (1.1, .6, .8)); tor("gold", (0, 0, .78), .3, .045, (UP, 0, 0), (1.3, 1, .5)); [sph("gold", (x, 0, .98), .07) for x in (-.06, .08)]; [cyl("amber", (.62 + .05 * i, -.4, .05 + .08 * i), .2, .07, bev=.02) for i in range(2)]
@ob
def signpost(): cyl("wood", (0, 0, .75), .06, 1.5); flat("teal", [(-.15, -.15), (.5, -.15), (.68, 0), (.5, .15), (-.15, .15)], .1, (0, -.08, 1.2)); flat("amber", [(.15, -.15), (-.5, -.15), (-.68, 0), (-.5, .15), (.15, .15)], .1, (0, -.08, .82))
@ob
def globe(): sph("sky", (0, 0, .75), .5); [sph("green", Vector((0, 0, .75)) + .36 * Vector(v).normalized(), r) for v, r in [((-.4, -1, .4), .22), ((.6, -.8, -.1), .2), ((0, -.8, -.8), .17), ((.2, -.5, 1), .18)]]; cyl("wood", (0, 0, .05), .32, .1); tor("gold", (0, 0, .75), .58, .03, (UP, 0, 0)); tube("gold", [(0, 0, .1), (0, 0, .2)], .05)
@ob
def flag(): tube("wood", [(-.45, 0, 0), (-.45, 0, 1.45)], .045); [box("white" if (i + j) % 2 else "dark", (-.33 + .2 * i, 0, 1.3 - .18 * j), (.2, .05, .18), bev=.005) for i in range(5) for j in range(4)]
@ob
def confetti(): [box(["rose", "teal", "amber", "green", "lilac"][i % 5], (.85 * math.cos(i * 2.4) * math.sqrt(i / 22), .5 * math.sin(i * 2.4) * math.sqrt(i / 22), .06), (.14, .09, .03), (.4 * (i % 3), .3, i), .01) for i in range(23)]
@ob
def mirror(): tor("gold", (0, 0, .95), .48, .06, (UP, 0, 0), (1, 1.2, 1)); cyl("sky", (0, .01, .95), .47, .03, (UP, 0, 0)).scale = (1, 1.2, 1); cyl("gold", (0, 0, .05), .32, .1); tube("gold", [(0, 0, .1), (0, 0, .4)], .05)
@ob
def tv(): box("dark", (0, 0, .65), (1.5, .12, .95)); box("sky", (0, -.06, .65), (1.36, .03, .8)); flat("white", [(-.15, -.2), (.22, 0), (-.15, .2)], .04, (0, -.09, .65)); box("dark", (0, 0, .08), (.5, .3, .06)); tube("dark", [(0, 0, .1), (0, 0, .2)], .05)
@ob
def dice(): [(box(c, (x, y, z), (.5, .5, .5), (0, 0, r), .09), [sph("white", (x + math.cos(r) * dx + math.sin(r) * .25, y + math.sin(r) * dx - math.cos(r) * .25, z + dz), .05, (1, 1, 1)) for dx, dz in d]) for c, x, y, z, r, d in [("tomato", -.3, 0, .25, .2, [(-.12, .12), (0, 0), (.12, -.12)]), ("teal", .38, -.15, .25, -.25, [(-.12, .12), (.12, .12), (-.12, -.12), (.12, -.12)])]]
@ob
def bandage(): box("white", (0, 0, .4), (1.0, .55, .72), bev=.08); [box("red", (0, -.28, .42), s, bev=.01) for s in [(.36, .03, .12), (.12, .05, .36)]]; tor("red", (0, 0, .82), .15, .04, (UP, 0, 0))
@ob
def stool(): cyl("amber", (0, 0, .95), .42, .14); [tube("wood", [(.25 * math.cos(a), .25 * math.sin(a), .9), (.4 * math.cos(a), .4 * math.sin(a), 0)], .05) for a in [T * i / 4 + .6 for i in range(4)]]; tor("wood", (0, 0, .4), .33, .03)
@ob
def baby(): cyl("white", (0, 0, .42), .26, .78, bev=.1); cyl("sky", (0, 0, .36), .265, .5, bev=.03); cyl("teal", (0, 0, .86), .24, .14); lathe("amber", [(.2, 0), (.16, .12), (.07, .18), (.06, .3), (.001, .34)], (0, 0, .93)); [box("white", (-.12, -.265, .25 + .12 * i), (.12, .02, .025), bev=.003) for i in range(4)]
@ob
def blocks(): [(box(c, (x, 0, z), (.46, .46, .46), (0, 0, r), .06), txt("white", s, (x, -.25, z), .32, (UP, 0, r))) for c, x, z, r, s in [("tomato", -.28, .24, .0, "A"), ("teal", .26, .24, .0, "B"), ("amber", 0, .71, .0, "C")]]

def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); mats.clear(); sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.cycles.samples = 40; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"; sc.render.threads_mode = "FIXED"; sc.render.threads = 10
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 600; sc.render.image_settings.color_mode = "RGBA"; sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, .96, .9, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .62
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 3.0; co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
    e = math.radians(24); tgt = Vector((0, 0, .72)); co.location = tgt + Vector((0, -10 * math.cos(e), 10 * math.sin(e))); co.rotation_euler = (math.pi / 2 - e, 0, 0)
    for loc, en, size in [((-4, -5, 7), 520, 3), ((5, -3, 4), 130, 4), ((0, 5, 5), 160, 3)]:
        l = bpy.data.lights.new("l", "AREA"); l.energy = en; l.size = size; l.color = (1, .95, .87); lo = bpy.data.objects.new("l", l); lo.location = loc; lo.rotation_euler = (Vector((0, 0, .4)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(lo)
    bpy.ops.mesh.primitive_plane_add(size=30); A().is_shadow_catcher = True
    return sc
os.makedirs(OUT, exist_ok=True)
for name, f in O.items():
    if ONLY and name not in ONLY: continue
    p = os.path.join(OUT, name + ".png")
    if os.path.exists(p) and not ONLY: continue
    sc = scene()
    try: f()
    except Exception as e: print("FAILED", name, repr(e)); continue
    sc.render.filepath = p; bpy.ops.render.render(write_still=True); print("DONE", name, flush=True)
