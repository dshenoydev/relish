# Black mustard seed: a small round seed, reddish brown with a dark rim and a finely pitted coat, and a tiny
# two-leaf seedling just coming out of the top. Exec'd inside build_body.py (uses its helpers).
P = dict(
    cz=1.035, hz=0.765, rx=0.745, ry=0.69,
    skin=lin("#8e4526"), light=lin("#c67e48"), dark=lin("#5a2a16"), deep=lin("#2f140a"), tip=lin("#e2b77c"),
    blush=lin("#f0665a"), brow=lin("#331408"), limb=lin("#753820"), foot=lin("#4a2413"), lid=lin("#b96f3f"),
)
ARM_X = 0.715
LEAF, LEAF_LIGHT, LEAF_DARK = lin("#7cb83f"), lin("#b9df6a"), lin("#4e8628")

# pit centres spread evenly over the seed (a Fibonacci sphere)
PITS = []
for _i in range(150):
    _z = 1 - 2 * (_i + 0.5) / 150
    _r = math.sqrt(1 - _z * _z)
    _a = _i * 2.399963
    PITS.append((_r * math.cos(_a), _r * math.sin(_a), _z))

def pit(theta, t):
    """0 on the net of ridges, 1 at the middle of a pit."""
    r = math.sqrt(max(0.0, 1 - t * t))
    d = (r * math.sin(theta), -r * math.cos(theta), t)
    best = max(d[0] * q[0] + d[1] * q[1] + d[2] * q[2] for q in PITS)
    ang = math.acos(max(-1.0, min(1.0, best)))
    return smooth(0.17, 0.02, ang)

def facemask(theta, t):
    return math.exp(-((theta / 0.80) ** 4)) * math.exp(-(((t - 0.04) / 0.60) ** 4))

def radius(theta, t):
    base = max(0.0, 1 - t * t) ** 0.5
    return base * (1 - 0.017 * pit(theta, t) * (1 - 0.95 * facemask(theta, t)))

def skin_colour(theta, t, p):
    face = facemask(theta, t)
    k = pit(theta, t) * (1 - 0.85 * face)
    c = P["skin"]
    rim = smooth(0.75, 1.9, abs(theta))
    c = mix(c, P["dark"], rim * 0.75)
    c = mix(c, P["dark"], k * 0.42)
    c = mix(c, P["light"], (1 - pit(theta, t)) * 0.16 * (1 - face))
    c = mix(c, P["light"], face * 0.88)
    c = mix(c, P["deep"], smooth(-0.35, -1.0, t) * 0.65)
    glow = math.exp(-(((theta + 0.75) / 0.45) ** 2)) * math.exp(-(((t - 0.62) / 0.2) ** 2))
    c = mix(c, P["tip"], glow * 0.45)                          # a soft shine, up and to the left
    for s in (-1, 1):
        d = ((p.x - s * 0.45) / 0.13) ** 2 + ((p.z - 1.02) / 0.08) ** 2
        if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.8)
    return c

def BODY_SHAPE():
    SEG, RING = 112, 64
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            verts.append(p); cols.append(skin_colour(th, t, p)); grp.append(body_weights(p.z))
    make("seed", verts, grid_faces(RING + 1, SEG, True), cols, grp)

def leaf(name, base, side, length, width, lift):
    """A heart-shaped seed leaf: thin, cupped, notched at its far end, leaning out to one side."""
    out = Vector((side * math.cos(lift), 0, math.sin(lift)))
    across = Vector((0, 1, 0))
    up = Vector((-side * math.sin(lift), 0, math.cos(lift)))
    across = (across * 0.82 - up * 0.57).normalized()      # tip the blade so its face shows to the reader
    normal = across.cross(out).normalized()
    if normal.z < 0: normal = -normal
    n, m = 14, 12
    verts, cols = [], []
    if True:
        for i in range(n + 1):
            u = i / n
            half = width * (math.sin(math.pi * min(u * 0.80, 1.0)) ** 0.75) * (0.35 + 0.65 * smooth(0.0, 0.55, u))
            if i == n: half = width * 0.45
            for j in range(2 * m):
                face_side = 1 if j <= m else -1
                v = -1 + 2 * (j if j <= m else 2 * m - j) / m
                notch = 1 - 0.20 * smooth(0.6, 1.0, u) * max(0.0, 1 - abs(v) * 2.2)
                lobe = 1 - 0.30 * smooth(0.75, 1.0, u) * smooth(0.5, 1.0, abs(v))
                q = base + out * (length * u * notch * lobe) + across * (v * half)
                q += normal * (0.055 * (v * v) * u + 0.030 * math.sin(math.pi * u) + face_side * 0.014 * max(0.0, 1 - v * v) ** 0.5)
                verts.append(q)
                c = mix(LEAF, LEAF_LIGHT, smooth(0.2, 1.0, abs(v)) * 0.55 + u * 0.25)
                c = mix(c, LEAF_DARK, math.exp(-((v / 0.13) ** 2)) * smooth(0.95, 0.4, u) * 0.75)
                c = mix(c, LEAF_DARK, smooth(0.4, 0.0, u) * 0.7)
                cols.append(c)
    faces = grid_faces(n + 1, 2 * m, True)
    faces.append(tuple(range(n * 2 * m, (n + 1) * 2 * m)))
    make(name, verts, faces, cols, [{"tuft2": 1}] * len(verts))

def TOPPER():
    base = Vector((0, 0, P["cz"] + P["hz"] - 0.04))
    node = base + Vector((0.012, -0.01, 0.17))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = node
    w = lambda t: {"tuft1": 1 - smooth(0.6, 1.0, t), "tuft2": smooth(0.6, 1.0, t)}
    tube("stem", [base, base + Vector((-0.018, 0, 0.09)), node], lambda t: 0.040 - 0.012 * t,
         lambda t: mix(lin("#d9e59a"), LEAF, t), w, 10, N=10)
    # the split seed coat the stem pushes out of
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.35
        o = Vector((math.cos(a), math.sin(a), 0))
        tube("coat%d" % k, [base + o * 0.035 + Vector((0, 0, 0.015)), base + o * 0.075 + Vector((0, 0, 0.045)), base + o * 0.11 + Vector((0, 0, 0.06))],
             lambda t: 0.030 - 0.025 * t, lambda t: mix(P["dark"], P["tip"], t), lambda t: {"top": 1}, 8, N=8)
    leaf("leafL", node - Vector((0.0, 0, 0.012)), -1, 0.34, 0.150, 0.46)
    leaf("leafR", node - Vector((0.0, 0, 0.012)), 1, 0.30, 0.135, 0.64)
