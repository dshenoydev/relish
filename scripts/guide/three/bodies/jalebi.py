# Jalebi: a puffy syrup-glazed coil. surf() is a smooth disc-shaped hull (the outside of the coils) for the face and
# costumes; BODY_SHAPE builds a recessed core, a smooth face in the middle and the fat batter ropes round it.
P = dict(
    cz=1.07, hz=0.85, rx=0.83, ry=0.36,
    skin=lin("#f8901f"), light=lin("#ffbc4e"), dark=lin("#e26a0c"), deep=lin("#a9400a"), tip=lin("#ffd46a"),
    blush=lin("#ee5a50"), brow=lin("#6e2404"), limb=lin("#ee7c14"), foot=lin("#cf5c0a"), lid=lin("#ffa93a"),
)
ARM_X = 0.75

def yenv(x, z):
    """Depth of the hull's front (positive) at (x, z)."""
    rho2 = (x / P["rx"]) ** 2 + ((z - P["cz"]) / P["hz"]) ** 2
    return P["ry"] * max(0.0, 1 - rho2 * rho2) ** 0.5

def surf(theta, t, push=0.0):
    w = max(0.0, 1 - t * t) ** 0.5
    x, z = P["rx"] * w * math.sin(theta), P["cz"] + P["hz"] * t
    y = yenv(x, z) * (-1 if math.cos(theta) >= 0 else 1)
    y *= 1 + 0.05 * smooth(1.5, 1.62, z)      # hats and bands clear the top ropes
    p = Vector((x, y, z))
    if push:
        n = Vector((math.sin(theta) * w / P["rx"], -math.cos(theta) / P["ry"] * 0.5, t / P["hz"])).normalized()
        p += n * push
    return p

def front_y(x, z):
    return -yenv(x, z)

def blush(c, x, z):
    for s in (-1, 1):
        d = ((x - s * 0.385) / 0.11) ** 2 + ((z - 1.035) / 0.072) ** 2
        c = mix(c, P["blush"], math.exp(-d) * 0.85)
    return c

def rope(name, pts, radius_of, colour_of, seg=12, wt=None):
    """A batter rope along explicit points, rounded at both ends; painted by angle round the rope."""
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
    for end, i, sign in ((0, 0, -1), (1, n, 1)):                     # round caps
        d = (pts[min(i + 1, n)] - pts[max(i - 1, 0)]).normalized()
        k = len(verts)
        v = pts[i] + d * sign * radius_of(end) * 0.8
        verts.append(v); cols.append(colour_of(end, v, d * sign)); grp.append(wt or body_weights(v.z))
        for j in range(seg):
            f = (i * seg + j, i * seg + (j + 1) % seg, k)
            faces.append(f if sign > 0 else f[::-1])
    return make(name, verts, faces, cols, grp)

def glaze(u, v, nv, phase=0.0):
    """Three oranges along the rope, dark underneath, a wet syrup streak on the upper front."""
    c = mix(P["skin"], P["dark"], smooth(0.2, 0.9, math.sin(u * 23 + phase)))
    c = mix(c, P["light"], smooth(0.35, 1.0, math.sin(u * 37 + phase * 2 + 1.7)) * 0.7)
    front = -nv.y if v.y < 0 else nv.y
    c = mix(c, P["deep"], smooth(0.60, -0.30, front) * 0.95)
    hi = max(0.0, nv.dot(Vector((-0.45, -0.72 if v.y < 0 else 0.72, 0.53)).normalized()))
    return mix(c, P["tip"], hi ** 7 * 0.9)

def spiral(rho0, rho1, turns, a0, side, r, n, wob=0.0):
    pts = []
    for i in range(n + 1):
        u = i / n
        a = a0 + u * turns * 2 * math.pi
        rho = rho0 + (rho1 - rho0) * u + wob * math.sin(5 * a)
        x, z = rho * P["rx"] * math.sin(a), P["cz"] + rho * P["hz"] * math.cos(a)
        pts.append(Vector((x, side * max(0.02, yenv(x, z) - r * 0.85), z)))
    return pts

def face_rho(x, z):
    return ((x / 0.60) ** 2 + ((z - 1.15) / 0.54) ** 2) ** 0.5

def core():
    SEG, RING = 72, 40
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            p = Vector((p.x * 0.80, p.y, P["cz"] + (p.z - P["cz"]) * 0.80))
            front = p.y < 0
            f = smooth(1.12, 0.86, face_rho(p.x, p.z)) if front else 0.0
            if front: p.y = -(yenv(p.x, p.z) * f + yenv(p.x / 0.80, p.z) * 0.55 * (1 - f))
            else: p.y *= 0.55
            c = mix(P["deep"], lin("#6e2404"), 0.45)          # dark in the gaps, so the coil stands out
            face = mix(lin("#ffc85a"), P["skin"], smooth(0.45, 1.1, face_rho(p.x, p.z)))
            c = mix(c, blush(face, p.x, p.z), smooth(0.0, 0.6, f))
            verts.append(p); cols.append(c); grp.append(body_weights(p.z))
    make("core", verts, grid_faces(RING + 1, SEG, True), cols, grp)

def jalebi():
    core()
    # front: ONE rope, so it reads as a squeezed spiral and not as rings. A loose end flicks out at the upper right,
    # the rope goes once and a quarter round the face, stepping inwards with a dark gap, and curls in under the chin.
    def keys(u, table):
        for (u0, v0), (u1, v1) in zip(table, table[1:]):
            if u <= u1: return v0 + (v1 - v0) * (u - u0) / (u1 - u0)
        return table[-1][1]
    def point(a, rho, r):
        x, z = rho * P["rx"] * math.sin(a), P["cz"] + rho * P["hz"] * math.cos(a)
        return Vector((x, -max(0.04, yenv(x, z) - r * 0.6), z))
    pts = []
    for i in range(231):
        d = 838 * i / 230                                   # degrees travelled, ending just past the bottom
        rho = keys(d, [(0, 1.17), (40, 1.07), (400, 0.89), (760, 0.725), (838, 0.69)])
        pts.append(point(math.radians(62 + d), rho, 0.070))
    # the curl under the chin: carries on round a small circle, winding in, below the mouth
    end = pts[-1]
    rad = 0.082
    cx, cz = end.x, end.z + rad
    for i in range(1, 36):
        u = i / 35
        an = -math.pi / 2 - u * 1.6 * math.pi
        rr = rad * (1 - 0.40 * u)
        x, z = cx + rr * math.cos(an), cz + rr * math.sin(an) - (rad - rr) * 0.3
        pts.append(Vector((x, -(yenv(x, z) * 0.75 + 0.075 + 0.05 * u), z)))
    def front_paint(u, v, nv):
        c = glaze(u, v, nv)
        inward = Vector((-v.x, 0, P["cz"] - v.z)).normalized()
        # a dark seam down the inner side of the rope: one unbroken line, which is what reads as a spiral when small
        c = mix(c, lin("#8a2c05"), smooth(0.25, 0.80, nv.dot(inward)) * 0.95)
        return mix(c, lin("#ffcb52"), smooth(0.2, 0.8, -nv.dot(inward)) * 0.35)
    rope("coilf", pts, lambda u: 0.072 * (0.80 + 0.20 * smooth(0.0, 0.10, u)) * (1 - 0.30 * smooth(0.82, 1.0, u)), front_paint, 14)
    # back: the whole coil, from the rim to the middle; kept inside the front one so it adds no extra ring
    rope("coilb", spiral(0.82, 0.05, 3.3, math.radians(150), 1, 0.11, 170, 0.008), lambda u: 0.108 - 0.012 * u,
         lambda u, v, nv: glaze(u, v, nv, 2.0), 10)
    # the strip of batter joining the two faces, hidden just inside
    pts = []
    for i in range(65):
        a = 2 * math.pi * i / 64
        pts.append(Vector((0.77 * P["rx"] * math.sin(a), 0, P["cz"] + 0.77 * P["hz"] * math.cos(a))))
    rope("rim", pts, lambda u: 0.11, lambda u, v, nv: mix(P["deep"], P["dark"], 0.4), 10)
    # chopped pistachio and a few saffron threads stuck in the syrup
    k = 0
    for a, rho, col in ((-52, 0.84, "#8fbf3a"), (-36, 0.86, "#c2dd62"), (-44, 0.76, "#6f9e2c"), (58, 0.83, "#8fbf3a"),
                        (97, 0.86, "#c2dd62"), (-112, 0.82, "#8fbf3a"), (18, 0.86, "#c92d10"), (132, 0.80, "#c92d10"), (-80, 0.85, "#c92d10")):
        a = math.radians(a)
        x, z = rho * P["rx"] * math.sin(a), P["cz"] + rho * P["hz"] * math.cos(a)
        saffron = col == "#c92d10"
        ellipsoid("nut%d" % k, (x, -yenv(x, z) - 0.028, z), (0.055, 0.010, 0.011) if saffron else (0.036, 0.024, 0.027),
                  lin(col), body_weights(z), 7, 4, "skin", Matrix.Rotation(k * 1.3, 3, "Y"))
        k += 1

def curl():
    z = P["cz"] + P["hz"] - 0.05
    base = Vector((0, 0, z))
    pts = [base, base + Vector((-0.005, 0, 0.06))]
    c = Vector((0.095, 0, z + 0.13))
    for i in range(1, 29):
        u = i / 28
        a = math.pi + 0.35 - u * 2.7 * math.pi
        r = 0.105 * (1 - 0.68 * u)
        pts.append(c + Vector((r * math.cos(a), -0.015 * u, r * math.sin(a))))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((0.0, 0, 0.1))
    n = len(pts) - 1
    half = n // 4
    ob = rope("curl", pts, lambda u: 0.050 - 0.018 * u, lambda u, v, nv: glaze(u, v, nv, 3.0), 10, {"tuft2": 1})
    low = ob.vertex_groups.new(name="tuft1")
    for i in range(half * 10):
        w = smooth(0.3, 1.0, (i // 10) / half)
        ob.vertex_groups["tuft2"].add([i], w, "REPLACE"); low.add([i], 1 - w, "REPLACE")

BODY_SHAPE = jalebi
TOPPER = curl
