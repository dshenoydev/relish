# Builds one guide body (modelled, painted, rigged) in Blender and exports it as a GLB.
#   blender -b --factory-startup -P scripts/guide/three/build_body.py -- <body> <out.glb>
# One skeleton and one set of bone names for every body, so the moves in src/guide/three/ work on all of them:
#   root > hips > body > top > tuft1 > tuft2 ; body > arm_S > fore_S > hand_S ; root > leg_S > foot_S
#   body > pupil_S, lidT_S, lidB_S, brow_S        (S = L or R; L is the reader's left, -X)
# Every bone points straight up, so in three.js each bone's local axes equal the world axes (Y up, +Z to the reader).
# The mouth is its own mesh with morph targets: open, grin, oh, flat (rest = a closed smile).
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
BODY, OUT = argv[0], argv[1]

def lin(hexs):
    h = hexs.lstrip("#")
    def f(c):
        c = int(c, 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(h[0:2]), f(h[2:4]), f(h[4:6]))

def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ the body's shape and paint (per body)
CARDAMOM = dict(
    cz=1.06, hz=0.86, rx=0.66, ry=0.60,
    skin=lin("#a6cc5c"), light=lin("#cde48e"), dark=lin("#668c2e"), deep=lin("#3f5a1c"), tip=lin("#b39a62"),
    blush=lin("#ee8f78"), brow=lin("#48621f"), limb=lin("#86aa48"), foot=lin("#6f8f3c"), lid=lin("#9cc055"),
)
# a rolled quill of bark: a soft-cornered cylinder with two scrolls on top and the seam where the edges curl in
CINNAMON = dict(
    cz=1.05, hz=0.84, rx=0.555, ry=0.52,
    skin=lin("#b4672f"), light=lin("#dc9c60"), dark=lin("#8c4a1f"), deep=lin("#5e2d12"), tip=lin("#c98a50"),
    blush=lin("#ee7a62"), brow=lin("#4a210c"), limb=lin("#a35d2a"), foot=lin("#85461d"), lid=lin("#bd7238"),
)
P = {"cardamom": CARDAMOM, "cinnamon": CINNAMON}.get(BODY)     # every other body brings P in bodies/<body>.py
QUILL = BODY == "cinnamon"
K = 1.15                       # how much bigger than the first soft bodies the eyes are
EYE_X, EYE_Z, EYE_R = 0.228, 1.25, 0.175 * K
MOUTH_Z = 0.965

def radius(theta, t):
    """t: -1 (bottom) .. 1 (top). theta: 0 faces the reader (-Y)."""
    if QUILL:
        base = max(0.0, 1 - abs(t) ** 9) ** 0.3
        face = math.exp(-((theta / 0.9) ** 2))
        ridge = (abs(math.sin(11 * theta + 0.7)) ** 0.35 - 0.8) * 0.012 * (1 - 0.8 * face)
        wrap = math.atan2(math.sin(theta - 2.05), math.cos(theta - 2.05))   # the outer edge of the roll
        seam = 0.045 * math.exp(-((wrap / 0.22) ** 2)) * (1 if wrap < 0 else -1)
        return base * (1 + ridge + seam)
    base = max(0.0, 1 - t * t) ** (0.52 if t < 0 else 0.56)
    base *= 1 - 0.17 * max(t, 0) ** 1.6                      # narrows to a point at the top
    lobe = 1 + 0.038 * math.cos(3 * theta) * (1 - 0.5 * abs(t))  # three lobes, one faces the reader
    face = math.exp(-((theta / 0.85) ** 2)) * math.exp(-(((t - 0.05) / 0.5) ** 2))
    ridge = (abs(math.sin(9 * theta)) ** 0.35 - 0.8) * 0.030 * (1 - 0.85 * face)
    suture = -0.030 * math.exp(-(((math.cos(3 * theta) + 1) / 0.12) ** 2))
    return base * (lobe + ridge + suture)

def surf(theta, t, push=0.0):
    r = radius(theta, t)
    p = Vector((P["rx"] * r * math.sin(theta), -P["ry"] * r * math.cos(theta), P["cz"] + P["hz"] * t))
    if push:
        n = Vector((math.sin(theta) / P["rx"], -math.cos(theta) / P["ry"], 0.6 * t / P["hz"])).normalized()
        p += n * push
    return p

def front_y(x, z):
    """y of the front surface at (x, z): where face parts are stuck on."""
    t = max(-0.98, min(0.98, (z - P["cz"]) / P["hz"]))
    lo, hi = -1.5, 1.5
    for _ in range(40):
        m = (lo + hi) / 2
        if surf(m, t).x < x: lo = m
        else: hi = m
    return surf((lo + hi) / 2, t).y

def skin_colour(theta, t, p):
    c = P["skin"]
    if QUILL:
        face = math.exp(-((theta / 0.85) ** 2)) * math.exp(-(((t - 0.0) / 0.6) ** 2))
        grain = abs(math.sin(11 * theta + 0.7)) * 0.6 + abs(math.sin(27 * theta + 3 * t)) * 0.4
        c = mix(c, P["dark"], (1 - smooth(0.0, 0.6, grain)) * 0.9 * (1 - 0.8 * face))
        c = mix(c, P["light"], face * 0.85)
        wrap = math.atan2(math.sin(theta - 2.05), math.cos(theta - 2.05))
        c = mix(c, P["deep"], math.exp(-(((wrap - 0.06) / 0.09) ** 2)))
        c = mix(c, P["dark"], smooth(-0.45, -1.0, t) * 0.6)
        c = mix(c, P["deep"], smooth(0.9, 1.0, t) * 0.8)
        for s in (-1, 1):
            d = ((p.x - s * 0.34) / 0.11) ** 2 + ((p.z - 1.035) / 0.075) ** 2
            if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.8)
        return c
    groove = abs(math.sin(9 * theta))
    face = math.exp(-((theta / 0.8) ** 2)) * math.exp(-(((t - 0.0) / 0.55) ** 2))
    c = mix(c, P["dark"], (1 - smooth(0.0, 0.55, groove)) * 0.75 * (1 - 0.8 * face))
    c = mix(c, P["deep"], math.exp(-(((math.cos(3 * theta) + 1) / 0.16) ** 2)) * 0.95)
    c = mix(c, P["light"], face * 0.75)
    c = mix(c, P["dark"], smooth(-0.35, -1.0, t) * 0.7)        # weight at the bottom
    c = mix(c, P["light"], math.exp(-(((t - 0.62) / 0.22) ** 2)) * math.exp(-(((theta + 0.7) / 0.5) ** 2)) * 0.5)
    c = mix(c, P["tip"], smooth(0.86, 1.0, t))
    for s in (-1, 1):                                          # blush
        d = ((p.x - s * 0.38) / 0.12) ** 2 + ((p.z - 1.035) / 0.075) ** 2
        if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.85)
    return c

# ------------------------------------------------------------------ mesh helpers
parts = {"skin": [], "eye": []}
GROUP = None    # while set, new meshes go into their own object (a costume, or the stalk a hat hides)

def make(name, verts, faces, cols, groups, kind="skin"):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for i, c in enumerate(cols): ca.data[i].color = (c[0], c[1], c[2], 1)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    names = sorted({g for w in groups for g in w})
    vg = {g: ob.vertex_groups.new(name=g) for g in names}
    for i, w in enumerate(groups):
        for g, v in w.items():
            if v > 0.001: vg[g].add([i], v, "REPLACE")
    if kind: parts.setdefault(GROUP or kind, []).append(ob)
    return ob

def grid_faces(rows, cols, wrap, base=0):
    out = []
    for i in range(rows - 1):
        for j in range(cols if wrap else cols - 1):
            a = base + i * cols + j; b = base + i * cols + (j + 1) % cols
            out.append((a, b, b + cols, a + cols))
    return out

def ellipsoid(name, center, r, colour, weight, seg=16, ring=10, kind="skin", rot=None):
    verts, cols = [], []
    R = rot or Matrix.Identity(3)
    for i in range(ring + 1):
        ph = -math.pi / 2 + math.pi * i / ring
        for j in range(seg):
            th = 2 * math.pi * j / seg
            v = Vector((r[0] * math.cos(ph) * math.cos(th), r[1] * math.cos(ph) * math.sin(th), r[2] * math.sin(ph)))
            verts.append(Vector(center) + R @ v)
            cols.append(colour(v) if callable(colour) else colour)
    return make(name, verts, grid_faces(ring + 1, seg, True), cols, [weight] * len(verts), kind)

def tube(name, pts, radii, colour, weights, seg=10, caps=True, N=14, kind="skin"):
    """A tube along pts (catmull-rom), radius and bone weights by the fraction along it."""
    def cr(t):
        n = len(pts) - 1
        i = min(int(t * n), n - 1); u = t * n - i
        p0, p1, p2, p3 = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, n)]
        return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3)
    # N: rings along the path (more for tight curls)
    verts, cols, grp = [], [], []
    prev = None
    for i in range(N + 1):
        t = i / N
        p = cr(t)
        d = (cr(min(t + 0.02, 1)) - cr(max(t - 0.02, 0))).normalized()
        a = prev - d * prev.dot(d) if prev else d.orthogonal()
        a.normalize(); prev = a.copy(); b = d.cross(a)
        rr = radii(t)
        for j in range(seg):
            th = 2 * math.pi * j / seg
            verts.append(p + (a * math.cos(th) + b * math.sin(th)) * rr)
            cols.append(colour(t) if callable(colour) else colour)
            grp.append(weights(t))
    faces = grid_faces(N + 1, seg, True)
    if caps:
        faces.append(tuple(range(seg))[::-1]); faces.append(tuple(range(N * seg, (N + 1) * seg)))
    return make(name, verts, faces, cols, grp, kind)

# ------------------------------------------------------------------ the pod
def body_weights(z):
    hips = 1 - smooth(0.45, 0.85, z)
    top = smooth(1.45, 1.8, z)
    return {"hips": hips, "body": max(0.0, 1 - hips - top), "top": top}

def pod():
    SEG, RING = 96, 56
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            verts.append(p); cols.append(skin_colour(th, t, p)); grp.append(body_weights(p.z))
    make("pod", verts, grid_faces(RING + 1, SEG, True), cols, grp)

# ------------------------------------------------------------------ face
# The eyes lie almost flat on the face, so a shut eye can be flush with it. rig.js only ever turns the lid bones, so
# each lid vertex takes a share (LID_W) of a turn about a point far behind the eye. A lid is drawn where it shows
# (shut; or happy, for the lower one) and worked back to rest: turned away from there it sinks inside the head, and it
# comes up out of the face as it shuts.
eyes = {}
lid_pivot = {}
EYE_W = 0.165 * K              # half width of the white
EYE_H = 0.175 * K              # half height
LID_W = dict(T=0.4, B=0.3)
# per lid bone: the angle it is drawn at, how far back its pivot is, the pivot's lift
LID = dict(T=(-0.66 + 1.30, 0.82, -0.47), B=(0.98 - 0.92, 1.50, 0.058))

def skin_sampler():
    """colour of the body's front surface at (x, z), so a shut lid matches the face round it exactly"""
    from mathutils.bvhtree import BVHTree
    trees = []
    for ob in parts["skin"]:
        me = ob.data
        trees.append((BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [list(f.vertices) for f in me.polygons]),
                      me, me.color_attributes["Col"].data))
    def sample(x, z):
        best = None
        for tree, me, col in trees:
            hit, _, index, _ = tree.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0)))
            if hit is not None and (best is None or hit.y < best[0].y): best = (hit, me, col, index)
        if best is None: return P["lid"]
        hit, me, col, index = best
        total, out = 0.0, [0.0, 0.0, 0.0]
        for i in me.polygons[index].vertices:
            w = 1 / ((me.vertices[i].co - hit).length_squared + 1e-6)
            total += w
            for k in range(3): out[k] += col[i].color[k] * w
        return tuple(v / total for v in out)
    return sample

def face():
    sample = skin_sampler()
    for s, S in ((-1, "L"), (1, "R")):
        x = s * EYE_X
        cy = front_y(x, EYE_Z)
        eyes[S] = Vector((x, cy + 0.082, EYE_Z))      # where the pupil and brow bones sit
        for L, (A, far, a0) in LID.items():
            lid_pivot["lid" + L + "_" + S] = Vector((x, cy + far * math.cos(a0), EYE_Z + far * math.sin(a0)))
        def eye_y(dx, dz, x=x):
            k = (dx / EYE_W) ** 2 + (dz / EYE_H) ** 2
            # averaged sideways, so a ridge in the body (cardamom's) does not crease the eye
            flat = sum(front_y(x + dx + k * 0.025, EYE_Z + dz) for k in (-2, -1, 0, 1, 2)) / 5
            return min(flat, front_y(x + dx, EYE_Z + dz) + 0.004) - 0.003 - 0.024 * math.sqrt(max(0.0, 1 - k))
        # the white: a soft lens lying on the face
        verts = []
        n, m = 9, 40
        for i in range(n + 1):
            q = i / n
            for j in range(m):
                a = 2 * math.pi * j / m
                dx, dz = math.cos(a) * EYE_W * q, math.sin(a) * EYE_H * q
                verts.append(Vector((x + dx, eye_y(dx, dz), EYE_Z + dz)))
        make("white" + S, verts, grid_faces(n + 1, m, True), [lin("#fbfdf6")] * len(verts), [{"body": 1}] * len(verts), "eye")
        # a fine soft rim, so a flat eye still has an edge on a pale face
        ring = [Vector((x + math.cos(a) * EYE_W, eye_y(math.cos(a) * EYE_W, math.sin(a) * EYE_H) + 0.002, EYE_Z + math.sin(a) * EYE_H))
                for a in (2 * math.pi * j / 32 for j in range(33))]
        tube("eyerim" + S, ring, lambda t: 0.013, mix(P["deep"], (0.01, 0.006, 0.003), 0.55), lambda t: {"body": 1}, 6, False, N=32, kind="eye")
        # iris and pupil: discs just above the white; they slide with the pupil bone
        def dome(name, dx, dz, r, lift, colour):
            verts, cols = [], []
            n, m = 6, 24
            for i in range(n + 1):
                q = i / n
                for j in range(m):
                    a = 2 * math.pi * j / m
                    ux, uz = dx + math.cos(a) * r * q, dz + math.sin(a) * r * q
                    verts.append(Vector((x + ux, eye_y(ux, uz) - lift * (1.0 - 0.3 * q * q), EYE_Z + uz)))
                    cols.append(colour(q, a) if callable(colour) else colour)
            make(name, verts, grid_faces(n + 1, m, True), cols, [{"pupil_" + S: 1}] * len(verts), "eye")
        inx = -s * 0.020
        dome("iris" + S, inx, -0.010, 0.142, 0.007, lambda q, a: mix(lin("#1c0f06"), lin("#8a5522"), max(0, -math.sin(a)) * smooth(0.6, 0.9, q)))
        dome("pupil" + S, inx, -0.004, 0.108, 0.010, lin("#0d0704"))
        dome("glint" + S, inx - 0.046, 0.052, 0.047, 0.013, (1, 1, 1))
        dome("glint2" + S, inx + 0.050, -0.062, 0.021, 0.013, (1, 1, 1))
        # ---- lids
        def place(name, dx, dz, off):
            """the rest point for something that shows at (dx, dz), off in front of the face, with the lid at its angle"""
            p, A, w = lid_pivot[name], LID[name[3]][0], LID_W[name[3]]
            # on a face that swells above the eye the lid rides further out, so it stays over the eye as it slides
            over = min(front_y(x + dx, EYE_Z + min(dz + k, max(dz, 0.25))) for k in (0.0, 0.06, 0.12, 0.18, 0.24))
            t = Vector((x + dx, over - off, EYE_Z + dz))
            f, u = p.y - t.y, t.z - p.z
            c, sn = 1 - w + w * math.cos(A), w * math.sin(A)
            d = c * c + sn * sn
            r = Vector((t.x, p.y - (f * c - u * sn) / d, p.z + (u * c + f * sn) / d))
            if name.startswith("lidB") and dz < -0.10:
                # on a body that tapers below the eye, keep the lower lid's edge inside the face when the eyes shut
                shut = 0.98 - 0.30                       # the lower lid's angle in a blink (rig.js)
                ry, ru = p.y - r.y, r.z - p.z
                c, sn = 1 - w + w * math.cos(shut), w * math.sin(shut)
                my, mz = p.y - (ry * c + ru * sn), p.z + (ru * c - ry * sn)
                over = front_y(t.x, mz) + 0.006 - my
                if over > 0: r.y += min(over, 0.035) * smooth(-0.10, -0.17, dz)
            return r
        def lid(name, off, top, bottom, shade):
            verts, cols = [], []
            n, m = 14, 33
            for i in range(n + 1):
                v = i / n
                for j in range(m):
                    u = -1 + 2 * j / (m - 1)
                    dx = u * EYE_W * 1.17
                    hi, lo = top(u), bottom(u)
                    dz = lo + (hi - lo) * v
                    soft = smooth(1.0, 1.17, math.hypot(dx / EYE_W, dz / EYE_H))    # sinks into the face just past the eye
                    verts.append(place(name, dx, dz, off - (off + 0.012) * soft))
                    cols.append(mix(sample(x + dx, EYE_Z + dz), P["deep"], shade(u, v, dz)))
            make(name, verts, grid_faces(n + 1, m, False), cols, [{name: LID_W[name[3]], "body": 1 - LID_W[name[3]]}] * len(verts))
        def line(mesh, name, off, pts, thick, colour):
            path = [place(name, dx, dz, off) for dx, dz in pts]
            tube(mesh, path, lambda t: thick * (0.35 + 0.65 * math.sin(math.pi * min(max(t, 0.07), 0.93))), colour,
                 lambda t: {name: LID_W[name[3]], "body": 1 - LID_W[name[3]]}, 8, N=24)
        round_ = lambda u: math.sqrt(max(0.0, 1 - min(1.0, u * u)))
        top = lambda u: 0.205 * K * round_(u)
        low = lambda u: -0.205 * K * round_(u)
        arch = lambda u: K * (-0.078 + 0.066 * (1 - u * u))          # the shut eye: a happy upward curve
        T = "lidT_" + S
        lid(T, 0.047, top, low, lambda u, v, dz: max(0.45 * (1 - smooth(0.0, 0.09, v)) * round_(u * 0.8),
                                                    0.07 * math.exp(-((dz - arch(u) + 0.035) / 0.035) ** 2) * round_(u)))
        us = [k / 5 - 1 for k in range(11)]
        line("lash" + S, T, 0.053, [(u * 0.130 * K, arch(u)) for u in us], 0.0230, P["brow"])
        line("flick" + S, T, 0.051, [(s * 0.124 * K, arch(1) + 0.008), (s * 0.150 * K, arch(1) - 0.006), (s * 0.172 * K, arch(1) - 0.010)], 0.013, P["brow"])
        # lower lid: rises into a happy squint
        upper = lambda u: max(under(u), K * (-0.105 + 0.060 * (1 - u * u)))
        under = lambda u: -0.205 * K * round_(u)
        B = "lidB_" + S
        lid(B, 0.040, upper, under, lambda u, v, dz: 0.40 * smooth(0.88, 1.0, v) * round_(u * 0.8))
        # brow: a soft arc
        bz = EYE_Z + EYE_R + 0.072
        pts = [Vector((x + u * 0.12, front_y(x + u * 0.12, bz) - 0.040, bz + 0.028 * (1 - u * u) - 0.008 * s * u)) for u in (-1, -0.5, 0, 0.5, 1)]
        tube("brow" + S, pts, lambda t: 0.017 + 0.018 * math.sin(math.pi * min(max(t, 0.04), 0.96)), P["brow"], lambda t, S=S: {"brow_" + S: 1}, 8)

# mouth: a flat patch laid on the face; every shape has the same vertices
MOUTH_SHAPES = dict(rest=(0.150, 0.052, 0.000, 0.032, 0.5), open=(0.140, 0.040, 0.115, 0.022, 0.55),
                    grin=(0.215, 0.075, 0.145, 0.022, 0.6), oh=(0.072, 0.000, 0.125, 0.020, 0.42), flat=(0.105, 0.004, 0.0, 0.022, 0.4))
MW, MH = 24, 8

def mouth_points(shape):
    w, curve, opening, thick, ex = MOUTH_SHAPES[shape]
    dark, tongue = [], []
    for i in range(MH):
        for j in range(MW):
            u = -1 + 2 * j / (MW - 1); v = i / (MH - 1)
            top = MOUTH_Z + curve * (u * u - 0.35)
            drop = (opening + thick) * max(0.0, 1 - u * u) ** ex + 0.004
            x, z = u * w, top - v * drop
            dark.append(Vector((x, front_y(x, z) - 0.012, z)))
    for i in range(MH):
        for j in range(MW):
            u = -1 + 2 * j / (MW - 1); v = i / (MH - 1)
            x = u * w * 0.62
            base_u = u * 0.62
            top = MOUTH_Z + curve * (base_u * base_u - 0.35)
            bottom = top - (opening + thick) * max(0.0, 1 - base_u * base_u) ** ex + 0.006
            h = opening * 0.48 * max(0.0, 1 - u * u) ** 0.5
            z = bottom + h * (1 - v)
            tongue.append(Vector((x, front_y(x, z) - (0.017 if opening > 0.01 else 0.004), z)))
    return dark + tongue

def mouth():
    rest = mouth_points("rest")
    faces = grid_faces(MH, MW, False) + grid_faces(MH, MW, False, MH * MW)
    cols = [lin("#4a1410")] * (MH * MW) + [lin("#e8766a")] * (MH * MW)
    ob = make("mouth", rest, faces, cols, [{"body": 1}] * len(rest), None)
    ob.shape_key_add(name="Basis")
    for name in ("open", "grin", "oh", "flat"):
        k = ob.shape_key_add(name=name)
        for i, p in enumerate(mouth_points(name)): k.data[i].co = p
    return ob

# ------------------------------------------------------------------ limbs and tuft
JOINTS = {}
def limbs():
    for s, S in ((-1, "L"), (1, "R")):
        ax = ARM_X if ARM_X is not None else P["rx"] - (0.085 if QUILL else 0.035)
        sh = Vector((s * ax, -0.06, 0.91)); el = Vector((s * (ax + 0.2), -0.11, 0.79)); wr = Vector((s * (ax + 0.305), -0.17, 0.63))
        JOINTS.update({"arm_" + S: sh, "fore_" + S: el, "hand_" + S: wr})
        def aw(t, S=S):
            f = smooth(0.38, 0.62, t); h = smooth(0.86, 0.99, t)
            return {"arm_" + S: (1 - f), "fore_" + S: f * (1 - h), "hand_" + S: f * h}
        tube("armm" + S, [sh - Vector((s * 0.05, 0, 0.0)), el, wr], lambda t: 0.086 + 0.004 * t, P["limb"], aw, 12)
        ellipsoid("shoulder" + S, sh, (0.094, 0.094, 0.094), P["limb"], {"arm_" + S: 1}, 12, 8)
        d = (wr - el).normalized()
        hc = wr + d * 0.075
        R = d.to_track_quat("Z", "Y").to_matrix()
        ellipsoid("palm" + S, hc, (0.128, 0.100, 0.138), P["limb"], {"hand_" + S: 1}, 16, 12, "skin", R)
        ellipsoid("thumb" + S, hc + Vector((-s * 0.092, -0.070, 0.034)), (0.049, 0.049, 0.074), P["limb"], {"hand_" + S: 1}, 10, 8, "skin",
                  Matrix.Rotation(s * -0.7, 3, "Y") @ Matrix.Rotation(0.4, 3, "X"))
        hip = Vector((s * 0.22, -0.02, 0.33)); an = Vector((s * 0.25, -0.04, 0.09))
        JOINTS["palm_" + S] = hc
        JOINTS.update({"leg_" + S: hip, "foot_" + S: an})
        tube("legg" + S, [hip, an], lambda t: 0.100 - 0.010 * t, P["foot"], lambda t, S=S: {"leg_" + S: 1 - smooth(0.6, 1, t), "foot_" + S: smooth(0.6, 1, t)}, 12)
        ellipsoid("shoe" + S, an + Vector((s * 0.025, -0.075, 0.008)), (0.170, 0.215, 0.108), P["foot"], {"foot_" + S: 1}, 20, 12)

def scrolls():
    # seen from above, a quill's two edges roll in towards each other; one bark shaving stands up between them
    z = P["cz"] + P["hz"] + 0.075
    for s in (-1, 1):
        pts = []
        for i in range(29):
            u = i / 28; a = u * 3.6 * math.pi; r = 0.205 * (1 - 0.82 * u)
            pts.append(Vector((s * (0.225 - r * math.cos(a)), r * math.sin(a) * 0.8, z + r * math.sin(a) * 0.85 + 0.03 * u)))
        tube("scroll%d" % (s + 1), pts, lambda t: 0.066 - 0.026 * t, lambda t: mix(P["skin"], P["tip"], t),
             lambda t: {"top": 1}, 10, N=48)
    base = Vector((0, 0.02, z - 0.08))
    pts = [base, base + Vector((0.0, -0.01, 0.13)), base + Vector((0.05, -0.02, 0.22)), base + Vector((0.14, -0.02, 0.22)), base + Vector((0.15, -0.02, 0.15))]
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((0.03, -0.01, 0.18))
    tube("shaving", pts, lambda t: 0.042 - 0.024 * t, lambda t: mix(P["dark"], P["tip"], t),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 8)

def tuft():
    top = surf(0, 0.985); z = P["cz"] + P["hz"]
    base = Vector((0, 0, z - 0.04))
    pts = [base, base + Vector((0.005, 0, 0.11)), base + Vector((0.05, -0.01, 0.20)), base + Vector((0.14, -0.02, 0.225)), base + Vector((0.175, -0.02, 0.17))]
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((0.03, -0.01, 0.17))
    tube("stalk", pts, lambda t: 0.050 - 0.026 * t, lambda t: mix(P["tip"], P["dark"], t),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 10)
    ellipsoid("bud", pts[-1], (0.042, 0.042, 0.042), P["dark"], {"tuft2": 1}, 10, 8)
    for k in range(3):   # the dried calyx: three little points round the tip
        a = 2 * math.pi * k / 3 + 0.5
        o = Vector((math.cos(a), math.sin(a), 0))
        tube("calyx%d" % k, [base + Vector((0, 0, 0.0)), base + o * 0.07 + Vector((0, 0, 0.045)), base + o * 0.115 + Vector((0, 0, 0.02))],
             lambda t: 0.030 - 0.024 * t, P["tip"], lambda t: {"top": 1}, 8)

# ------------------------------------------------------------------ armature, materials, export
def armature():
    arm = bpy.data.armatures.new("rig"); ob = bpy.data.objects.new("rig", arm)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode="EDIT")
    def bone(name, head, parent=None):
        b = arm.edit_bones.new(name); b.head = head; b.tail = Vector(head) + Vector((0, 0, 0.1)); b.roll = 0
        if parent: b.parent = arm.edit_bones[parent]
    bone("root", (0, 0, 0)); bone("hips", (0, 0, 0.30), "root"); bone("body", (0, 0, 0.66), "hips"); bone("top", (0, 0, 1.45), "body")
    bone("tuft1", JOINTS["tuft1"], "top"); bone("tuft2", JOINTS["tuft2"], "tuft1")
    for S in "LR":
        bone("arm_" + S, JOINTS["arm_" + S], "body"); bone("fore_" + S, JOINTS["fore_" + S], "arm_" + S); bone("hand_" + S, JOINTS["hand_" + S], "fore_" + S)
        bone("leg_" + S, JOINTS["leg_" + S], "root"); bone("foot_" + S, JOINTS["foot_" + S], "leg_" + S)
        bone("pupil_" + S, eyes[S], "body"); bone("lidT_" + S, lid_pivot["lidT_" + S], "body"); bone("lidB_" + S, lid_pivot["lidB_" + S], "body")
        bone("brow_" + S, (eyes[S].x, eyes[S].y - 0.17, EYE_Z + EYE_R + 0.09), "body")
    bpy.ops.object.mode_set(mode="OBJECT")
    return ob

def material(name, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "Col"
    nt.links.new(at.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    return m

def join(obs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.join()
    obs[0].name = name
    return obs[0]

bpy.ops.wm.read_factory_settings(use_empty=True)
# a body's own file may redefine P, radius, surf, front_y, skin_colour, limbs and set BODY_SHAPE, TOPPER, ARM_X
BODY_SHAPE = TOPPER = ARM_X = None
MODULE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bodies", BODY + ".py")
if os.path.exists(MODULE):
    exec(open(MODULE, encoding="utf-8").read())
assert P, "no shape for " + BODY
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "costumes.py"), encoding="utf-8").read())
(BODY_SHAPE or pod)(); face(); m = mouth(); limbs()
GROUP = "topbit"; topper()
for name, build in COSTUME_BUILDERS.items():
    GROUP = "c_" + name; build()
GROUP = None
skin = join(parts.pop("skin"), "skin"); eye = join(parts.pop("eye"), "eyes")
extras = [join(obs, name) for name, obs in parts.items()]
rig = armature()
cloth = material("skin", 0.6)
for ob, mat in [(skin, cloth), (eye, material("eye", 0.15)), (m, material("mouth", 0.5))] + [(o, cloth) for o in extras]:
    ob.data.materials.clear(); ob.data.materials.append(mat)
    ob.parent = rig
    md = ob.modifiers.new("rig", "ARMATURE"); md.object = rig
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_animations=False, export_morph=True,
                          export_morph_normal=False, export_skins=True, export_texcoords=False, export_normals=True,
                          export_vertex_color="MATERIAL", export_apply=False)
print("BUILT", BODY, sum(len(o.data.vertices) for o in (skin, eye, m)), "verts ->", OUT)
