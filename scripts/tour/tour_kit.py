# 3D objects for the first-visit tour (src/tour/): each one turns a full circle over N frames, transparent background.
# One Blender process, Cycles on CPU, 4 threads. Finished frames are skipped on a rerun; it stops if the guard says HALT.
#   blender -b -P scripts/tour/tour_kit.py -- --out C:/Temp/relish/tour --mol C:/Temp/relish/vitc.json
#       [--frames 24] [--size 320] [--samples 40] [--only mango,book] [--guard <resource-guard.ps1>]
# Then: python scripts/tour/make-sheets.py C:/Temp/relish/tour public/tour
# Vitamin C: coordinates from RDKit (ETKDG + MMFF) for L-ascorbic acid, scripts/tour/make-vitc.py.
import bpy, bmesh, sys, os, math, random, json, subprocess
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d=None): return argv[argv.index(n) + 1] if n in argv else d
OUT = arg("--out"); MOL = arg("--mol"); N = int(arg("--frames", "24")); SIZE = int(arg("--size", "320"))
SAMPLES = int(arg("--samples", "40")); ONLY = arg("--only"); GUARD = arg("--guard")


# ---------- helpers ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(4)

def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

def mat(name, hexc, rough=.4, sss=0., metal=0., coat=0., bump=0., bscale=20., hex2=None, nscale=3.):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hexc), 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal; b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Radius"].default_value = (.2, .1, .06); b.inputs["Coat Weight"].default_value = coat
    if hex2:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = nscale
        r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .4; r.color_ramp.elements[1].position = .65
        r.color_ramp.elements[0].color = (*lin(hexc), 1); r.color_ramp.elements[1].color = (*lin(hex2), 1)
        nt.links.new(n.outputs["Fac"], r.inputs["Fac"]); nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    if bump:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = bscale
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
        nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def fin(o, m, smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    return o

def sphere(r, loc, m, scale=(1, 1, 1), seg=48, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=max(8, seg // 2), rotation=rot)
    o = bpy.context.object; o.scale = scale; return fin(o, m)

def box(size, loc, m, bevel=.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 4
    return fin(o, m)

def cyl(r, a, b, m, seg=32):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a + b) / 2, vertices=seg)
    o = bpy.context.object; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("Z", "Y"); return fin(o, m)

def lathe(profile, m, loc=(0, 0, 0), seg=96):
    bm = bmesh.new(); rings = []
    for r, z in profile:
        if r < 1e-5: rings.append([bm.verts.new((0, 0, z))]); continue
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1: bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1: bm.faces.new((a[i], a[j], b[0]))
            else: bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("lathe"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("lathe", me)
    bpy.context.collection.objects.link(o); o.location = loc; fin(o, m)
    s = o.modifiers.new("s", "SUBSURF"); s.levels = 1; s.render_levels = 2; return o

def tube(points, radii, m, res=16):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = 1; c.bevel_resolution = 8; c.use_fill_caps = True
    s = c.splines.new("NURBS"); s.points.add(len(points) - 1); s.use_endpoint_u = True; s.order_u = 4; s.resolution_u = res
    for p, co, r in zip(s.points, points, radii): p.co = (*co, 1); p.radius = r
    o = bpy.data.objects.new("t", c); bpy.context.collection.objects.link(o); c.materials.append(m); return o

def leaf(length, width, m, loc=(0, 0, 0), rot=(0, 0, 0), curl=.35, wave=.05, vein=None):
    nx, ny = 28, 13; bm = bmesh.new(); g = []
    for i in range(nx):
        t = i / (nx - 1); w = width * (math.sin(math.pi * t ** .72) ** .85 if 0 < t < 1 else 0) + .004; row = []
        for j in range(ny):
            s = j / (ny - 1) * 2 - 1
            z = curl * length * (t ** 2) * -.5 + abs(s) * w * .35 + wave * math.sin(t * 17 + s * 2) * abs(s)
            row.append(bm.verts.new((s * w, t * length, z)))
        g.append(row)
    for i in range(nx - 1):
        for j in range(ny - 1): bm.faces.new((g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]))
    me = bpy.data.meshes.new("leaf"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("leaf", me)
    bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; fin(o, m)
    sd = o.modifiers.new("s", "SOLIDIFY"); sd.thickness = .02; ss = o.modifiers.new("ss", "SUBSURF"); ss.render_levels = 1
    if vein:
        pts = [(0, t * length, curl * length * t * t * -.5 + .02) for t in [k / 6 for k in range(7)]]
        v = tube(pts, [.035 * (1 - .8 * k / 6) * width / .5 for k in range(7)], vein); v.location = loc; v.rotation_euler = rot
    return o


# ---------- objects ----------
def b_mango():
    m = bpy.data.materials.new("mango"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = .34; b.inputs["Coat Weight"].default_value = .25; b.inputs["Subsurface Weight"].default_value = .15
    b.inputs["Subsurface Radius"].default_value = (.3, .15, .05)
    g = nt.nodes.new("ShaderNodeNewGeometry"); d = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(d.outputs["Object"], mp.inputs[0])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.6
    add = nt.nodes.new("ShaderNodeMath"); add.operation = "MULTIPLY_ADD"; add.inputs[1].default_value = .42
    nt.links.new(mp.outputs["X"], add.inputs[0]); nt.links.new(n.outputs["Fac"], add.inputs[2])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    e[0].position = .18; e[0].color = (*lin("#8fae2c"), 1); e[1].position = .88; e[1].color = (*lin("#e2492b"), 1)
    x = e.new(.42); x.color = (*lin("#ffb81c"), 1); x = e.new(.64); x.color = (*lin("#ff8f1f"), 1)
    nt.links.new(add.outputs[0], r.inputs["Fac"]); nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    o = sphere(1, (0, 0, 0), m, seg=96)
    for v in o.data.vertices:
        x, y, z = v.co; t = (z + 1) / 2
        fat = .80 + .16 * math.sin(math.pi * t) + .10 * t
        v.co = (x * fat + .20 * (1 - z * z) * 0 + .22 * (t - .5) ** 2 * 2 - .05, y * fat * .80, z * 1.12)
    tube([(.04, 0, 1.04), (.06, 0, 1.2), (.14, 0, 1.32)], [.06, .045, .05], mat("stem", "#6b4a2a", .8))
    leaf(1.15, .26, mat("leafg", "#3f8f3a", .4, .1), (.1, .05, 1.2), (math.radians(12), 0, math.radians(-70)), .55, .02, mat("vein", "#a9cf7a", .5))

def b_tomato():
    o = sphere(1, (0, 0, 0), mat("tom", "#d8281a", .36, .1, coat=.2), seg=96)
    for v in o.data.vertices:
        x, y, z = v.co; a = math.atan2(y, x); rr = math.hypot(x, y)
        k = 1 + .045 * math.cos(5 * a) * rr; dip = -.15 * math.exp(-(rr / .30) ** 2) if z > 0 else .12 * math.exp(-(rr / .3) ** 2)
        v.co = (x * k * 1.06, y * k * 1.06, z * .80 + dip)
    g = mat("calyx", "#3d8b37", .5, .1)
    for i in range(6):
        a = i * math.pi / 3 + .2; leaf(.66, .13, g, (0, 0, .70), (math.radians(14), 0, a), .42, .02)
    tube([(0, 0, .66), (.02, 0, .86), (.1, 0, 1.02)], [.06, .05, .065], g)

def b_greens():
    g = mat("spin", "#2f7d32", .38, .12, hex2="#4d9c3c", nscale=2.); st = mat("stalk", "#a8d37c", .45, .15)
    for i in range(9):
        a = i * 2.4; tilt = 14 + (i % 3) * 13; L = 1.35 + .25 * random.random(); up = math.radians(90 - tilt)
        dx, dy = math.cos(a), math.sin(a); base = .14 + .05 * (i % 3); h = .7 + .1 * (i % 2)
        top = Vector((dx * (base + h * math.sin(math.radians(tilt)) * .8), dy * (base + h * math.sin(math.radians(tilt)) * .8), h))
        tube([(dx * .07, dy * .07, -.35), (dx * base, dy * base, h * .45), tuple(top)], [.05, .045, .035], st)
        leaf(L, .40 + .06 * (i % 2), g, tuple(top), (up, 0, a - math.pi / 2), .55, .05, st)
    bpy.ops.mesh.primitive_torus_add(major_radius=.185, minor_radius=.04, location=(0, 0, .02)); fin(bpy.context.object, mat("twine", "#d9a75b", .9))

def b_chilli():
    tube([(-1.05, 0, .62), (-.62, 0, .52), (-.1, 0, .22), (.4, 0, -.18), (.85, 0, -.42), (1.22, 0, -.38)], [.21, .27, .25, .20, .12, .015], mat("chi", "#d81f1f", .16, .1, coat=.7), 24)
    g = mat("calyx", "#3d8b37", .5); sphere(.235, (-1.04, 0, .62), g, (.75, 1, 1))
    tube([(-1.1, 0, .64), (-1.35, 0, .76), (-1.5, 0, .98)], [.07, .05, .065], g)

def b_chai():
    clay = mat("clay", "#b8623a", .85, hex2="#c9754a", nscale=6., bump=.25, bscale=40)
    lathe([(0, -1), (.62, -1), (.66, -.97), (.70, -.7), (.80, -.1), (.79, -.04), (.83, 0), (.82, .06), (.92, .62), (.99, .98), (.985, 1.03), (.93, 1.03), (.90, .95), (.84, .6), (.80, .5)], clay)
    lathe([(0, .74), (.84, .74), (.885, .76)], mat("chai", "#b06f3c", .6, .1))
    for i in range(26):
        a = random.random() * 6.28; r = .76 + .07 * random.random(); sphere(.02 + .03 * random.random(), (r * math.cos(a), r * math.sin(a), .75), mat("foam", "#ecc79c", .4), seg=12)
    st = mat("anise", "#6a3516", .6)
    for i in range(8):
        a = i * math.pi / 4; sphere(.13, (.12 + .15 * math.cos(a), -.1 + .15 * math.sin(a), .79), st, (1, .38, .4), 16, (0, 0, a))
    sphere(.05, (.12, -.1, .80), st, seg=12)

def b_book():
    cover = mat("cover", "#1f5a3c", .5, bump=.08, bscale=90); page = mat("page", "#fff8ea", .8, .05); ink = mat("ink", "#5d574d", .8)
    prof = lambda x: .34 * math.sin(math.pi * min(1, (x + .02) / 1.5) ** .55) * (1 - .35 * x / 1.5)
    for s in (-1, 1):
        box((1.62, 2.16, .07), (s * .82, 0, -.04), cover, .03)
        bm = bmesh.new(); K = 24; W = 1.5; rows = []
        for k in range(K + 1):
            x = W * k / K; z = .02 + prof(x)
            rows.append([bm.verts.new((s * x, y, zz)) for y, zz in ((-1, 0), (-1, z), (1, z), (1, 0))])
        for a, b in zip(rows, rows[1:]):
            for q in range(4): bm.faces.new((a[q], a[(q + 1) % 4], b[(q + 1) % 4], b[q]))
        bm.faces.new(rows[0]); bm.faces.new(rows[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new("pg"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("pg", me); bpy.context.collection.objects.link(o); fin(o, page, False)
        def strip(x0, x1, y, h, m):                   # a thin ribbon lying on the curved page
            bm = bmesh.new(); r = []
            for k in range(13):
                x = x0 + (x1 - x0) * k / 12; z = .028 + prof(x); r.append((bm.verts.new((s * x, y - h / 2, z)), bm.verts.new((s * x, y + h / 2, z))))
            for a, b in zip(r, r[1:]): bm.faces.new((a[0], b[0], b[1], a[1]))
            me = bpy.data.meshes.new("ln"); bm.to_mesh(me); bm.free(); q = bpy.data.objects.new("ln", me); bpy.context.collection.objects.link(q); fin(q, m, False)
        if s < 0:
            strip(.25, 1.3, .22, .9, mat("pic", "#ffb648", .7)); strip(.5, 1.05, .22, .42, mat("pic2", "#e0452c", .7))
            for k in range(3): strip(.25, 1.3 - .2 * (k == 2), -.42 - .16 * k, .05, ink)
        else:
            strip(.25, 1.0, .72, .12, mat("acc", "#d2553a", .7))
            for k in range(8): strip(.25, 1.3 - .25 * (k in (3, 7)), .48 - .165 * k, .05, ink)
    tube([(.02, .95, .05), (.05, -.9, .10), (.09, -1.15, .02), (.12, -1.4, -.1)], [.035] * 4, mat("rib", "#d2553a", .5))

def b_lens():
    rim = mat("rim", "#e8a33a", .22, metal=1.)
    bpy.ops.mesh.primitive_torus_add(major_radius=.82, minor_radius=.10, location=(-.3, 0, .35), rotation=(math.pi / 2, 0, 0), major_segments=96, minor_segments=24); fin(bpy.context.object, rim)
    g = bpy.data.materials.new("glass"); g.use_nodes = True; nt = g.node_tree; out = nt.nodes["Material Output"]
    t = nt.nodes.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = (.86, .96, 1, 1); gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = .04
    mx = nt.nodes.new("ShaderNodeMixShader"); lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .35
    nt.links.new(lw.outputs["Fresnel"], mx.inputs[0]); nt.links.new(t.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    sphere(.78, (-.3, 0, .35), g, (1, .14, 1), 64)
    d = Vector((.70, 0, -.70)).normalized(); c = Vector((-.3, 0, .35))
    cyl(.085, c + d * .88, c + d * 1.12, rim); a = c + d * 1.08
    tube([tuple(a), tuple(a + d * .25), tuple(a + d * .9), tuple(a + d * 1.15)], [.12, .15, .17, .12], mat("wood", "#8a4b26", .4, coat=.5, hex2="#a9632f", nscale=5))

def b_vitc():
    d = json.load(open(MOL)); P = [Vector(a[1:]) for a in d["atoms"]]; mid = sum(P, Vector()) / len(P); P = [(p - mid) * .52 for p in P]
    M = {"C": mat("C", "#3b3f46", .25, coat=.6), "O": mat("O", "#e2382b", .22, coat=.6), "H": mat("H", "#f6f3ec", .3, coat=.4)}; R = {"C": .30, "O": .29, "H": .18}; bond = mat("bond", "#cfcabd", .35)
    for a, p in zip(d["atoms"], P): sphere(R[a[0]], p, M[a[0]], seg=40)
    for i, j, o in d["bonds"]:
        if o == 2:
            u = (P[j] - P[i]).normalized(); s = u.cross(Vector((.3, .9, .2))).normalized() * .075
            cyl(.05, P[i] + s, P[j] + s, bond, 16); cyl(.05, P[i] - s, P[j] - s, bond, 16)
        else: cyl(.07, P[i], P[j], bond, 16)

SEEN = set(); GROUP = {}
def tag(name):                                        # everything added since the last tag belongs to layer `name`
    for o in bpy.context.scene.objects:
        if o.name not in SEEN: SEEN.add(o.name); GROUP.setdefault(name, []).append(o)

def b_thali():
    SEEN.clear(); GROUP.clear()
    # half vegetables, a quarter protein (dal), a quarter rice and roti: the plate the site teaches
    steel = mat("steel", "#d9dbe0", .2, metal=1.)
    lathe([(0, 0), (1.75, 0), (1.86, .03), (1.95, .26), (2.02, .28), (2.02, .31), (1.93, .31), (1.83, .08), (1.74, .05), (0, .05)], steel)
    tag("plate")
    # dal katori (front right)
    k = (.86, -.78, .05)
    lathe([(0, 0), (.48, 0), (.55, .04), (.66, .44), (.70, .46), (.70, .49), (.63, .48), (.52, .08), (0, .05)], steel, k)
    lathe([(0, .40), (.60, .39), (.615, .37)], mat("dal", "#eaa21c", .25, .3, coat=.5, hex2="#f4b935", nscale=9), k)
    for i in range(9):
        a = random.random() * 6.28; r = .42 * random.random() ** .5
        leaf(.15, .05, mat("cori", "#3f8f3a", .5), (k[0] + r * math.cos(a), k[1] + r * math.sin(a), .47), (.1, 0, random.random() * 6), .2, .0)
    tag("dal")
    # rice (back right), grains over a mound
    rc = mat("rice", "#fffaf0", .5, .2); c = Vector((.72, .98, .04)); sphere(.60, c, rc, (1, .9, .62))
    grain = sphere(.05, (0, 0, 0), rc, (2.1, .8, .8), 10).data; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.data.objects.remove(bpy.context.object)
    for i in range(650):
        a = random.random() * 6.28; u = random.random(); ph = math.acos(u); n = Vector((math.sin(ph) * math.cos(a) * .61, math.sin(ph) * math.sin(a) * .55, math.cos(ph) * .385))
        o = bpy.data.objects.new("g", grain); bpy.context.collection.objects.link(o); o.location = c + n; o.rotation_euler = (random.random() * 1.2 - .6, random.random() * 1.2 - .6, random.random() * 6.28)
    tag("rice")
    # roti, folded in quarters, leaning at the rim between rice and dal
    rt = mat("roti", "#e7bd7f", .75, .05, hex2="#b9793a", nscale=5., bump=.15)
    for k2 in range(3):
        bm = bmesh.new(); ctr = bm.verts.new((0, 0, .03)); arc = []
        for i in range(25):
            t = i / 24 * math.pi / 2; w = .035 * math.sin(i * 1.3 + k2); arc.append(bm.verts.new((.92 * math.cos(t), .92 * math.sin(t), w)))
        for a, b in zip(arc, arc[1:]): bm.faces.new((ctr, a, b))
        me = bpy.data.meshes.new("roti"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("roti", me); bpy.context.collection.objects.link(o); fin(o, rt)
        o.location = (.98, -.02 + .03 * k2, .12 + .06 * k2); o.rotation_euler = (math.radians(6), math.radians(-8), math.radians(-38 + 9 * k2)); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .045
    tag("roti")
    # the vegetable half (left): greens, carrot, peas, beans, tomato
    gm = mat("sab", "#2f7d32", .4, .1, hex2="#57a23c", nscale=3)
    def spot():
        while True:
            x, y = random.uniform(-1.7, .0), random.uniform(-1.6, 1.6)
            if math.hypot(x, y) < 1.58 and x < .02 - abs(y) * .05: return x, y, .12 + .34 * max(0, 1 - ((x + .75) ** 2 / .75 + y * y / 2.2))
    for i in range(80): x, y, z = spot(); leaf(.42, .17, gm, (x, y, z - .02), (random.uniform(-.4, .5), random.uniform(-.4, .4), random.random() * 6.28), .5, .04)
    car = mat("car", "#f07a1a", .35, .2, coat=.3); pea = mat("pea", "#86c33a", .3, .2, coat=.3); tm = mat("tmc", "#df3524", .2, .2, coat=.5); bean = mat("bean", "#3f9140", .35, .1)
    for i in range(22):
        x, y, z = spot(); bpy.ops.mesh.primitive_cylinder_add(radius=.15, depth=.06, location=(x, y, z + .12), rotation=(random.uniform(-.6, .6), random.uniform(-.6, .6), 0)); o = bpy.context.object
        b = o.modifiers.new("b", "BEVEL"); b.width = .015; b.segments = 2; fin(o, car)
    for i in range(46): x, y, z = spot(); sphere(.085, (x, y, z + .12), pea, seg=20)
    for i in range(9): x, y, z = spot(); sphere(.17, (x, y, z + .12), tm, (1, 1, .8), 32)
    for i in range(16):
        x, y, z = spot(); a = random.random() * 3.14; d = Vector((math.cos(a), math.sin(a), random.uniform(-.1, .2))) * .24; p = Vector((x, y, z + .14)); tube([tuple(p - d), tuple(p + Vector((0, 0, .03))), tuple(p + d)], [.04, .05, .04], bean, 8)

    tag("veg")


# name: (builder, camera elevation in degrees, tilt of the object toward the viewer)
KIT = {"thali": (b_thali, 42, 0), "mango": (b_mango, 14, 8), "tomato": (b_tomato, 26, 8), "greens": (b_greens, 14, 8), "chilli": (b_chilli, 14, 10),
       "chai": (b_chai, 30, 0), "book": (b_book, 44, 0), "lens": (b_lens, 12, 0), "vitc": (b_vitc, 15, 12)}

def stage(elev, tilt):
    sc = bpy.context.scene; objs = [o for o in sc.objects if o.parent is None]
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in objs:
        e = o.evaluated_get(dg); pts += [e.matrix_world @ Vector(c) for c in e.bound_box]
    lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]; mid = Vector([(a + b) / 2 for a, b in zip(lo, hi)])
    spin = bpy.data.objects.new("spin", None); sc.collection.objects.link(spin); spin.location = mid
    for o in objs: o.parent = spin; o.matrix_parent_inverse = spin.matrix_basis.inverted() if False else __import__("mathutils").Matrix.Translation(-mid)
    lean = bpy.data.objects.new("lean", None); sc.collection.objects.link(lean); lean.location = mid; lean.rotation_euler = (math.radians(tilt), 0, 0)
    spin.parent = lean; spin.location = (0, 0, 0)
    rad = max(math.hypot(p.x - mid.x, p.y - mid.y) for p in pts); hz = (hi[2] - lo[2]) / 2; el = math.radians(elev)
    rad = min(rad, max(hi[0] - lo[0], hi[1] - lo[1]) / 2 * 1.12)            # bounding-box corners overstate round things
    span = 2 * max(rad, hz * math.cos(el) + rad * math.sin(el)) * 1.08
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = "ORTHO"; cam.data.ortho_scale = span
    cam.location = mid + Vector((0, -20 * math.cos(el), 20 * math.sin(el))); cam.rotation_euler = (math.pi / 2 - el, 0, 0)
    k = span / 3
    for loc, e, sz, col in (((-3.5, -4, 5.5), 300, 3.6, (1, .95, .86)), ((4.5, -3, 2), 130, 5, (.9, .95, 1)), ((.5, 5, 4), 190, 3, (1, .92, .8))):
        L = bpy.data.objects.new("L", bpy.data.lights.new("L", "AREA")); sc.collection.objects.link(L); L.data.energy = e * k * k; L.data.size = sz * k; L.data.color = col
        L.location = mid + Vector(loc) * k; L.rotation_euler = (mid - L.location).to_track_quat("-Z", "Y").to_euler()
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs[1].default_value = .62
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); rp = nt.nodes.new("ShaderNodeValToRGB")   # soft studio gradient, so metal has something to reflect
    nt.links.new(tc.outputs["Generated"], sp.inputs[0]); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -1; nt.links.new(sp.outputs["Z"], mr.inputs[0]); nt.links.new(mr.outputs[0], rp.inputs[0])
    rp.color_ramp.elements[0].color = (.35, .27, .22, 1); rp.color_ramp.elements[1].color = (1, .98, .95, 1); nt.links.new(rp.outputs[0], bg.inputs[0])
    return spin

def settings():
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6; sc.render.threads_mode = "FIXED"; sc.render.threads = 4; sc.render.use_persistent_data = True
    sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.view_settings.view_transform = "Standard"

def halted():
    if not GUARD: return False
    r = subprocess.run(["powershell", "-NoProfile", "-File", GUARD], capture_output=True, text=True); return r.returncode == 2

# --layers: the thali once, each part on its own transparent image under the same camera, so the parts can fly in
# on the page and land exactly where they belong (src/alive/PlateScene)
if "--layers" in argv:
    reset(); b_thali(); spin = stage(42, 0); settings(); d = os.path.join(OUT, "layers"); os.makedirs(d, exist_ok=True)
    for name in GROUP:
        for g, objs in GROUP.items():
            for o in objs: o.hide_render = g != name
        bpy.context.scene.render.filepath = os.path.join(d, name + ".png"); bpy.ops.render.render(write_still=True); print("DONE layer", name, flush=True)
    KIT = {}

for name, (build, elev, tilt) in KIT.items():
    if ONLY and name not in ONLY.split(","): continue
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    todo = [i for i in range(N) if not os.path.exists(os.path.join(d, "%02d.png" % i))]
    if not todo: print("skip", name); continue
    if halted(): print("guard HALT: stopping before", name); break
    reset(); build(); spin = stage(elev, tilt); settings()
    for i in todo:
        spin.rotation_euler = (0, 0, 2 * math.pi * i / N); p = os.path.join(d, "%02d.png" % i)
        bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True)
    print("DONE", name, flush=True)
