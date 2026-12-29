# turmeric: a plump knobbly ringed rhizome, one snapped finger showing the bright orange inside, a young shoot on top.
P = dict(
    cz=1.06, hz=0.76, rx=0.575, ry=0.50,
    skin=lin("#d3913c"), light=lin("#efbe69"), dark=lin("#ac6c27"), deep=lin("#7f4716"), tip=lin("#c98a44"),
    blush=lin("#f0664c"), brow=lin("#5a2c08"), limb=lin("#c48334"), foot=lin("#9a5f20"), lid=lin("#dc9c45"),
)
ARM_X = 0.53
FLESH, FLESH_HI, CORE = lin("#f4700a"), lin("#ffa61c"), lin("#ffc43c")
RINGS = (-0.74, -0.50, -0.27, 0.50, 0.70, 0.87)

def ring_at(theta, t):
    """How deep in one of the leaf-scar rings (t of each ring wanders a little round the body)."""
    best = 0.0
    for i, r in enumerate(RINGS):
        w = t - r - 0.035 * math.sin(2 * theta + 1.7 * i) - 0.015 * math.sin(5 * theta + i)
        best = max(best, math.exp(-((w / 0.026) ** 2)))
    return best

def face_mask(theta, t):
    return math.exp(-(((theta / 0.95) ** 2 + ((t - 0.02) / 0.47) ** 2) ** 2))

def radius(theta, t):
    base = max(0.0, 1 - abs(t) ** 2.3) ** 0.46
    f = face_mask(theta, t)
    def knob(th0, t0, sw, sh, h):
        d = math.atan2(math.sin(theta - th0), math.cos(theta - th0))
        return h * math.exp(-((d / sw) ** 2) - ((t - t0) / sh) ** 2)
    lumps = (knob(-1.45, 0.38, 0.55, 0.22, 0.11) + knob(1.6, -0.42, 0.55, 0.25, 0.10) + knob(-1.9, -0.5, 0.6, 0.25, 0.09)
             + knob(2.7, 0.2, 0.7, 0.35, 0.10) + knob(-0.75, -0.66, 0.4, 0.16, 0.06))
    return base * (1 + lumps * (1 - f) - 0.032 * ring_at(theta, t) * (1 - 0.9 * f))

def skin_colour(theta, t, p):
    f = face_mask(theta, t)
    c = P["skin"]
    mottled = math.sin(7 * theta + 9 * t) * math.sin(11 * theta - 13 * t + 1.3)
    c = mix(c, P["light"], max(0.0, mottled) * 0.35)
    c = mix(c, P["dark"], max(0.0, -mottled) * 0.35)
    c = mix(c, P["dark"], smooth(-0.3, -1.0, t) * 0.7)
    c = mix(c, P["light"], f * 0.85)
    c = mix(c, P["deep"], ring_at(theta, t) * 0.85 * (1 - 0.85 * f))
    for th0, t0 in ((-1.05, 0.62), (-0.95, -0.38), (0.9, -0.62), (1.15, 0.12), (0.35, 0.78), (2.4, -0.1), (-2.5, 0.35)):
        d = (math.atan2(math.sin(theta - th0), math.cos(theta - th0)) / 0.085) ** 2 + ((t - t0) / 0.042) ** 2
        c = mix(c, P["deep"], math.exp(-d * d) * 0.85)          # root scars
    for s in (-1, 1):
        d = ((p.x - s * 0.37) / 0.11) ** 2 + ((p.z - 1.03) / 0.072) ** 2
        if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.8)
    return c

def finger(name, pts, r0, r1, cut):
    """A side shoot of the root: a ringed tube ending in a rounded tip, or in a clean snap showing the flesh."""
    pts = [Vector(p) for p in pts]
    SEG, N = 32, 26
    def cr(t):
        n = len(pts) - 1
        i = min(int(t * n), n - 1); u = t * n - i
        p0, p1, p2, p3 = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, n)]
        return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3)
    verts, cols, grp = [], [], []
    prev = None
    for i in range(N + 1):
        t = i / N
        p = cr(t)
        d = (cr(min(t + 0.02, 1)) - cr(max(t - 0.02, 0))).normalized()
        a = prev - d * prev.dot(d) if prev else d.orthogonal()
        a.normalize(); prev = a.copy(); b = d.cross(a)
        rings = max(math.exp(-(((t - q) / 0.035) ** 2)) for q in (0.45, 0.68, 0.87))
        rr = (r0 + (r1 - r0) * t) * (1 - 0.07 * rings)
        if not cut: rr *= max(0.05, 1 - smooth(0.62, 1.0, t) ** 2) ** 0.5
        for j in range(SEG):
            th = 2 * math.pi * j / SEG
            v = p + (a * math.cos(th) + b * math.sin(th)) * rr
            verts.append(v)
            col = mix(P["skin"], P["light"], max(0.0, math.sin(th * 3 + t * 9)) * 0.25)
            cols.append(mix(col, P["deep"], rings * 0.8)); grp.append(body_weights(v.z))
    faces = grid_faces(N + 1, SEG, True)
    faces.append(tuple(range(SEG))[::-1])
    if not cut:
        faces.append(tuple(range(N * SEG, (N + 1) * SEG)))
    make(name, verts, faces, cols, grp)
    if not cut: return
    end, a, b = cr(1.0), prev, d.cross(prev)
    profile = ((1.0, 0.0, P["light"]), (0.90, 0.010, P["light"]), (0.82, 0.013, FLESH), (0.60, 0.018, FLESH),
               (0.50, 0.020, FLESH_HI), (0.42, 0.021, CORE), (0.30, 0.022, FLESH_HI), (0.0, 0.026, FLESH_HI))
    verts, cols, grp = [], [], []
    for q, lift, col in profile:
        for j in range(SEG):
            th = 2 * math.pi * j / SEG
            v = end + d * lift + (a * math.cos(th) + b * math.sin(th)) * r1 * q * 0.995
            verts.append(v); cols.append(col); grp.append(body_weights(v.z))
    make(name + "cut", verts, grid_faces(len(profile), SEG, True), cols, grp)

def BODY_SHAPE():
    pod()
    # the snapped finger, up and to the reader's right, its face tipped towards the reader
    finger("snap", [(0.30, 0.04, 1.40), (0.54, -0.01, 1.53), (0.66, -0.19, 1.70)], 0.195, 0.165, True)
    finger("nub", [(-0.33, 0.05, 1.42), (-0.55, 0.03, 1.54), (-0.63, 0.01, 1.70)], 0.155, 0.105, False)
    finger("toe", [(-0.40, 0.05, 0.66), (-0.54, 0.02, 0.58), (-0.65, 0.01, 0.55)], 0.13, 0.085, False)

def TOPPER():
    base = Vector((-0.04, 0, 1.79))
    mid = base + Vector((0.0, -0.01, 0.12))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = mid
    w = lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}
    tube("shoot", [base - Vector((0, 0, 0.05)), base + Vector((0, 0, 0.05)), mid], lambda t: 0.062 - 0.022 * t,
         lambda t: mix(lin("#f1cf8e"), lin("#a9c255"), t), lambda t: {"tuft1": 1}, 10)
    for name, side, length, wide in (("leafa", 1, 0.27, 0.090), ("leafb", -1, 0.19, 0.068)):
        RING, SEG = 16, 16
        verts, cols, grp = [], [], []
        for i in range(RING + 1):
            u = i / RING
            c = mid + Vector((side * length * (0.35 * u + 0.55 * u * u), -0.01, length * (1.05 * u - 0.38 * u * u * u) - 0.02))
            tan = Vector((side * (0.35 + 1.1 * u), 0, 1.05 - 1.14 * u * u)).normalized()
            nrm = Vector((-tan.z, 0, tan.x))
            W = wide * math.sin(math.pi * min(0.97, 0.06 + 0.94 * u)) ** 0.8
            for j in range(SEG):
                f = 2 * math.pi * j / SEG
                p = c + nrm * (0.022 * math.sin(math.pi * u) + 0.006) * math.sin(f) + Vector((0, W * math.cos(f), 0))
                # turn the blade to face the reader
                p = c + (p - c).x * Vector((1, 0, 0)) + (p - c).z * Vector((0, 0, 1)) + nrm * (W * math.cos(f) * 0.85) - Vector((0, W * math.cos(f) * 0.5, 0))
                verts.append(p)
                col = mix(lin("#4f8a2c"), lin("#9ccb4a"), u * 0.7)
                cols.append(mix(col, lin("#d6e88a"), math.exp(-((math.cos(f) / 0.2) ** 2)) * 0.8))
                grp.append(w(0.4 + 0.6 * u))
        faces = grid_faces(RING + 1, SEG, True)
        faces.append(tuple(range(SEG))[::-1]); faces.append(tuple(range(RING * SEG, (RING + 1) * SEG)))
        make(name, verts, faces, cols, grp)
