# Pretzel: a fat baked rope knotted round a soft dough face, the two ends twisting together under the chin, coarse
# salt on the crust. surf() is a smooth disc-shaped hull for the face and costumes; the knot is built in BODY_SHAPE.
P = dict(
    cz=1.07, hz=0.85, rx=0.80, ry=0.31,
    skin=lin("#b86c2c"), light=lin("#eeb869"), dark=lin("#8f4a19"), deep=lin("#5c2b0c"), tip=lin("#f0b062"),
    blush=lin("#ec6a55"), brow=lin("#5a2a0a"), limb=lin("#a45c22"), foot=lin("#7c3f14"), lid=lin("#e3a557"),
)
ARM_X = 0.66

def yenv(x, z):
    rho2 = (x / P["rx"]) ** 2 + ((z - P["cz"]) / P["hz"]) ** 2
    return P["ry"] * max(0.0, 1 - rho2 * rho2) ** 0.5

def surf(theta, t, push=0.0):
    w = max(0.0, 1 - t * t) ** 0.5
    x, z = P["rx"] * w * math.sin(theta), P["cz"] + P["hz"] * t
    y = yenv(x, z) * (-1 if math.cos(theta) >= 0 else 1)
    p = Vector((x, y, z))
    if push:
        n = Vector((math.sin(theta) * w / P["rx"], -math.cos(theta) / P["ry"] * 0.5, t / P["hz"])).normalized()
        p += n * push
    return p

def front_y(x, z):
    return -yenv(x, z)

def rope(name, pts, radius_of, colour_of, seg=14, wt=None):
    n = len(pts) - 1
    verts, cols, grp = [], [], []
    prev = None
    for i in range(n + 1):
        u = i / n
        p = pts[i]
        d = (pts[min(i + 1, n)] - pts[max(i - 1, 0)]).normalized()
        a = prev - d * prev.dot(d) if prev else d.orthogonal()
        a.normalize(); prev = a.copy(); b = d.cross(a)
        r = radius_of(u)
        for j in range(seg):
            th = 2 * math.pi * j / seg
            nv = a * math.cos(th) + b * math.sin(th)
            v = p + nv * r
            verts.append(v); cols.append(colour_of(u, v, nv)); grp.append(wt or body_weights(v.z))
    faces = grid_faces(n + 1, seg, True)
    for end, i, sign in ((0, 0, -1), (1, n, 1)):
        d = (pts[min(i + 1, n)] - pts[max(i - 1, 0)]).normalized()
        k = len(verts)
        v = pts[i] + d * sign * radius_of(end) * 0.75
        verts.append(v); cols.append(colour_of(end, v, d * sign)); grp.append(wt or body_weights(v.z))
        for j in range(seg):
            f = (i * seg + j, i * seg + (j + 1) % seg, k)
            faces.append(f if sign > 0 else f[::-1])
    return make(name, verts, faces, cols, grp)

def crust(u, v, nv):
    """Deep glossy bake on the outward side, paler and golden where it sat on the tray."""
    c = mix(P["skin"], P["dark"], smooth(-0.3, 0.9, math.sin(u * 29)) * 0.45)
    front = -nv.y if v.y < 0.03 else nv.y
    c = mix(c, P["deep"], smooth(0.2, -0.7, front) * 0.7)
    hi = max(0.0, nv.dot(Vector((-0.4, -0.7, 0.6)).normalized()))
    return mix(c, P["tip"], hi ** 4 * 0.85)

def spline(keys, per=9):
    out = []
    n = len(keys)
    for i in range(n - 1):
        p0, p1, p2, p3 = keys[max(i - 1, 0)], keys[i], keys[i + 1], keys[min(i + 2, n - 1)]
        for k in range(per):
            u = k / per
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3))
    out.append(keys[-1])
    return out

FZ, FX, FH = 1.16, 0.62, 0.55        # the dough face: centre height, half width, half height

def dough():
    SEG, RING = 64, 20
    for name, side in (("doughf", -1), ("doughb", 1)):
        verts, cols, grp = [], [], []
        for i in range(RING + 1):
            s = i / RING
            for j in range(SEG):
                a = 2 * math.pi * j / SEG
                x, z = s * FX * math.sin(a), FZ + s * FH * math.cos(a)
                y = side * yenv(x, z) * max(0.0, 1 - s ** 8) ** 0.5 * (1.0 if side < 0 else 0.22)
                if side < 0:
                    c = mix(P["light"], P["skin"], smooth(0.55, 1.0, s))
                    for e in (-1, 1):
                        d = ((x - e * 0.37) / 0.10) ** 2 + ((z - 1.035) / 0.070) ** 2
                        c = mix(c, P["blush"], math.exp(-d) * 0.85)
                else:
                    c = mix(P["light"], P["skin"], smooth(0.0, 1.0, s))
                verts.append(Vector((x, y, z))); cols.append(c); grp.append(body_weights(z))
        make(name, verts, grid_faces(RING + 1, SEG, True), cols, grp)

def pretzel():
    dough()
    V = lambda x, y, z: Vector((x, y, z))
    # one rope: left end, over the twist, up the right side, round the two humps, down the left, under the twist, right end
    half = [V(-0.55, -0.12, 0.43), V(-0.30, -0.19, 0.50), V(-0.09, -0.25, 0.585), V(0.09, -0.11, 0.65), V(0.33, -0.09, 0.69),
            V(0.56, -0.07, 0.87), V(0.66, -0.05, 1.14), V(0.66, -0.04, 1.42), V(0.53, -0.03, 1.66), V(0.30, -0.02, 1.76),
            V(0.09, -0.02, 1.70), V(0, -0.02, 1.66)]
    other = [V(-p.x, p.y, p.z) for p in reversed(half[:-1])]
    # where the ends cross, one passes in front of the other
    other[-4:] = [V(-0.09, -0.07, 0.65), V(0.09, -0.03, 0.585), V(0.30, -0.10, 0.50), V(0.55, -0.12, 0.43)]
    path = spline(half + other)
    # seen from behind, the two arms cross over the middle: the pretzel's knot from the other side
    for e, lift in ((-1, 0.10), (1, 0.14)):
        arm = spline([V(e * 0.40, 0.03, 0.74), V(e * 0.20, lift, 0.92), V(-e * 0.08, lift + 0.02, 1.18), V(-e * 0.42, 0.06, 1.56)])
        rope("back%d" % (e + 1), arm, lambda u: 0.088 + 0.030 * math.sin(math.pi * u), crust, 12)
    thick = lambda u: (0.105 + 0.045 * smooth(0.02, 0.3, u) * smooth(0.98, 0.7, u)
                       + 0.022 * (smooth(0.06, 0.0, u) + smooth(0.94, 1.0, u)))      # knobby baked ends
    rope("knot", path, thick, crust)
    # coarse salt, on the side facing out
    k = 0
    n = len(path) - 1
    for u, a, b in ((0.04, 0.0, 0.2), (0.17, 0.3, -0.1), (0.22, -0.4, 0.3), (0.28, 0.2, 0.5), (0.33, -0.2, -0.2), (0.38, 0.4, 0.3),
                    (0.41, -0.1, 0.6), (0.46, 0.1, 0.1), (0.54, -0.3, 0.4), (0.59, 0.3, 0.6), (0.63, -0.3, 0.1), (0.68, 0.2, -0.2),
                    (0.73, -0.1, 0.4), (0.79, 0.3, 0.1), (0.84, -0.3, 0.3), (0.96, 0.0, 0.2)):
        i = int(u * n)
        p = path[i]
        d = (path[min(i + 1, n)] - path[max(i - 1, 0)]).normalized()
        side = d.cross(Vector((0, -1, 0))).normalized()
        nv = (Vector((0, -1, 0)) + side * a + Vector((0, 0, b * 0.5))).normalized()
        nv = (nv - d * nv.dot(d)).normalized()
        for back in (False, True):
            m = Vector((nv.x, -nv.y, nv.z)) if back else nv
            if back and k % 3 == 0: continue
            c = p + m * (thick(u) + 0.002)
            ellipsoid("salt%d_%d" % (k, back), c, (0.031, 0.026, 0.028), lin("#fffaf0"), body_weights(c.z), 6, 4, "skin",
                      Matrix.Rotation(k * 0.9, 3, "Y") @ Matrix.Rotation(0.6, 3, "X"))
        k += 1

def twist():
    """A little curl of spare dough with one grain of salt on it."""
    z = 1.76
    base = Vector((0, -0.01, z))
    pts = [base, base + Vector((-0.01, 0, 0.09))]
    c = Vector((0.075, -0.01, z + 0.16))
    for i in range(1, 25):
        u = i / 24
        a = math.pi + 0.3 - u * 1.9 * math.pi
        r = 0.09 * (1 - 0.45 * u)
        pts.append(c + Vector((r * math.cos(a), -0.01 * u, r * math.sin(a))))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((0, 0, 0.11))
    ob = rope("twist", pts, lambda u: 0.052 - 0.022 * u, crust, 10, {"tuft2": 1})
    low = ob.vertex_groups.new(name="tuft1")
    for i in range(70):
        w = smooth(0.2, 1.0, (i // 10) / 7)
        ob.vertex_groups["tuft2"].add([i], w, "REPLACE"); low.add([i], 1 - w, "REPLACE")
    ellipsoid("twistsalt", c + Vector((0, -0.04, 0.12)), (0.028, 0.026, 0.028), lin("#fffaf0"), {"tuft2": 1}, 6, 4)

BODY_SHAPE = pretzel
TOPPER = twist
