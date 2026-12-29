# Popcorn: one popped kernel, a cluster of soft cream puffs with buttery tops, warm creases between them,
# a few flecks of amber hull and a baby puff bobbing on top. The big front puff carries the face.
# Exec'd inside build_body.py.
from mathutils import noise

P = dict(
    cz=1.07, hz=0.85, rx=0.68, ry=0.56,
    skin=lin("#ffeeb8"), light=lin("#fff8dc"), dark=lin("#efc66a"), deep=lin("#c98a2e"), tip=lin("#f6bd35"),
    blush=lin("#f58468"), brow=lin("#7a4310"), limb=lin("#e9ad45"), foot=lin("#c4802a"), lid=lin("#fbdc90"),
)

# (centre, radii, butter): the first is the face
PUFFS = [
    ((0.0, -0.02, 1.19), (0.60, 0.55, 0.57), 0.0),
    ((-0.46, 0.00, 0.71), (0.33, 0.33, 0.32), 0.15),
    ((0.46, 0.00, 0.71), (0.33, 0.33, 0.32), 0.9),
    ((-0.56, 0.05, 1.36), (0.29, 0.29, 0.31), 0.9),
    ((0.58, 0.06, 1.43), (0.26, 0.28, 0.26), 0.35),
    ((-0.23, 0.02, 1.66), (0.29, 0.28, 0.26), 0.15),
    ((0.24, 0.07, 1.66), (0.27, 0.27, 0.24), 1.0),
    ((0.02, 0.05, 0.60), (0.40, 0.40, 0.36), 0.0),
    ((0.0, 0.23, 1.10), (0.50, 0.44, 0.50), 0.1),
    ((-0.31, 0.27, 0.77), (0.32, 0.30, 0.31), 0.8),
    ((0.33, 0.26, 0.90), (0.31, 0.30, 0.31), 0.1),
    ((-0.26, 0.30, 1.47), (0.31, 0.29, 0.30), 0.2),
    ((0.29, 0.31, 1.42), (0.31, 0.29, 0.30), 0.9),
]

def _inside(p, k):
    c, r, _ = PUFFS[k]
    return math.sqrt(sum(((p[i] - c[i]) / r[i]) ** 2 for i in range(3)))

def front_y(x, z):
    best = None
    for c, r, _ in PUFFS:
        q = 1 - ((x - c[0]) / r[0]) ** 2 - ((z - c[2]) / r[2]) ** 2
        if q > 0:
            y = c[1] - r[1] * math.sqrt(q)
            if best is None or y < best: best = y
    if z > 1.6:     # above the face only the goggles ask: they sit on the hull the caps are built on
        t = (1.615 - P["cz"]) / P["hz"]      # the cap dome starts at the brim and is widest there
        ring = [surf(-0.8 + 0.05 * i, t) for i in range(33)]
        y = min(ring, key=lambda v: abs(v.x - x)).y
        best = y - 0.03 if best is None else min(best, y - 0.03)
    return best if best is not None else 0.0

def _reach(theta, z):
    """How far the cluster reaches from the upright axis towards theta at height z (the hull the costumes sit on)."""
    d = (math.sin(theta), -math.cos(theta))
    best = 0.06
    for c, r, _ in PUFFS:
        h = 1 - ((z - c[2]) / r[2]) ** 2
        if h <= 0: continue
        a = (d[0] / r[0]) ** 2 + (d[1] / r[1]) ** 2
        b = -2 * (d[0] * c[0] / r[0] ** 2 + d[1] * c[1] / r[1] ** 2)
        k = (c[0] / r[0]) ** 2 + (c[1] / r[1]) ** 2 - h
        q = b * b - 4 * a * k
        if q > 0: best = max(best, (-b + math.sqrt(q)) / (2 * a))
    return best

def surf(theta, t, push=0.0):
    z = P["cz"] + P["hz"] * t
    # smoothed a little, so bands lie over the lumps instead of dipping into each crease
    r = sum(_reach(theta + o, z) for o in (-0.22, -0.11, 0.0, 0.11, 0.22)) / 5
    r = max(r, _reach(theta, z) - 0.012)
    p = Vector((r * math.sin(theta), -r * math.cos(theta), z))
    if push:
        n = Vector((math.sin(theta), -math.cos(theta), 0.5 * t)).normalized()
        p += n * push
    return p

def skin_colour(theta, t, p, k=0):
    c = P["skin"]
    butter = PUFFS[k][2]
    centre, r, _ = PUFFS[k]
    up = (p.z - centre[2]) / r[2]
    c = mix(c, P["light"], smooth(0.1, 0.9, up) * 0.7)
    face = math.exp(-((p.x / 0.5) ** 2) - (((p.z - 1.15) / 0.42) ** 2)) if p.y < -0.2 else 0.0
    n = noise.noise(Vector((p.x * 3.4, p.y * 3.4, p.z * 3.4)))
    c = mix(c, P["tip"], butter * smooth(-0.25, 0.75, up + n * 0.8) * 0.85)
    c = mix(c, P["tip"], smooth(0.25, 0.6, n) * 0.35 * (1 - face))
    crease = 0.0
    for j in range(len(PUFFS)):
        if j != k: crease = max(crease, 1 - smooth(1.0, 1.22, _inside(p, j)))
    c = mix(c, P["dark"], crease * 0.85 * (1 - 0.6 * face))
    c = mix(c, P["dark"], smooth(0.75, 0.25, p.z) * 0.55)
    for s in (-1, 1):
        d = ((p.x - s * 0.385) / 0.11) ** 2 + ((p.z - 1.035) / 0.075) ** 2
        if p.y < -0.2: c = mix(c, P["blush"], math.exp(-d) * 0.85)
    return c

def BODY_SHAPE():
    for k, (centre, r, _) in enumerate(PUFFS):
        seg, ring = (56, 40) if k == 0 else (26, 18)
        verts, cols = [], []
        for i in range(ring + 1):
            ph = -math.pi / 2 + math.pi * i / ring
            for j in range(seg):
                th = 2 * math.pi * j / seg
                u = Vector((math.cos(ph) * math.cos(th), math.cos(ph) * math.sin(th), math.sin(ph)))
                swell = 1.0
                if k:   # the outer puffs are a little knobbly
                    swell += 0.075 * noise.noise(u * 2.3 + Vector((k * 3.1, 0, 0)))
                p = Vector((centre[0] + r[0] * u.x * swell, centre[1] + r[1] * u.y * swell, centre[2] + r[2] * u.z * swell))
                verts.append(p); cols.append(skin_colour(0, 0, p, k))
        faces = grid_faces(ring + 1, seg, True)
        hidden = [any(_inside(v, j) < 0.9 for j in range(len(PUFFS)) if j != k) for v in verts]
        faces = [f for f in faces if not all(hidden[i] for i in f)]
        used = sorted({i for f in faces for i in f})
        new = {old: n for n, old in enumerate(used)}
        make("puff%d" % k, [verts[i] for i in used], [tuple(new[i] for i in f) for f in faces],
             [cols[i] for i in used], [body_weights(verts[i].z) for i in used])

    # flecks of the amber hull it popped out of
    for i, (x, z, a, s) in enumerate([(-0.52, 0.66, 0.7, 0.8), (0.17, 0.43, -0.4, 0.85), (0.60, 1.45, 1.1, 0.7),
                                      (-0.30, 0.52, -1.0, 0.7)]):
        y = front_y(x, z)
        ellipsoid("hull%d" % i, (x, y + 0.002, z), (0.070 * s, 0.022, 0.040 * s), lin("#b9671a"), body_weights(z), 12, 8, "skin",
                  Matrix.Rotation(a, 3, "Y"))

def TOPPER():
    # a baby puff bobbing on a springy stalk
    base = Vector((0.0, 0.03, 1.84))
    pts = [base, base + Vector((0.0, -0.01, 0.09)), base + Vector((0.05, -0.02, 0.17)), base + Vector((0.12, -0.02, 0.19))]
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((0.03, -0.01, 0.14))
    tube("stalk", pts, lambda t: 0.030 - 0.010 * t, lin("#d8912c"),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 8, True, 10)
    c = pts[-1] + Vector((0.035, 0, 0.0))
    for i, (o, r, col) in enumerate([((0, 0, 0), 0.085, "#fff1c0"), ((0.075, 0.01, 0.035), 0.062, "#f8c545"),
                                     ((0.01, 0.0, 0.085), 0.060, "#fff8dc"), ((0.065, -0.02, -0.04), 0.055, "#ffedb0")]):
        ellipsoid("baby%d" % i, c + Vector(o), (r, r, r), lin(col), {"tuft2": 1}, 14, 10)

ARM_X = 0.70
