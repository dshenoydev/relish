# Mochi: a soft, squashed rice cake that has settled on its bottom, floured white, with a pink blush of dusting
# on one shoulder and a cherry blossom and leaf on top. Exec'd inside build_body.py.

P = dict(
    cz=1.025, hz=0.775, rx=0.79, ry=0.655,
    skin=lin("#f6e6d2"), light=lin("#fffaf0"), dark=lin("#dcb59c"), deep=lin("#a46a66"), tip=lin("#f6a9bd"),
    blush=lin("#f67f8e"), brow=lin("#8c5650"), limb=lin("#efd6bc"), foot=lin("#eeb3ba"), lid=lin("#fbf1e2"),
)
ARM_X = 0.765

def radius(theta, t):
    if t >= 0:
        r = max(0.0, 1 - t ** 2.15) ** 0.50 * (1 - 0.11 * t)
    else:
        r = max(0.0, 1 - (-t) ** 3.0) ** 0.46
    return r * (1 + 0.095 * math.exp(-(((t + 0.55) / 0.26) ** 2)))     # the soft bulge where it sags

def skin_colour(theta, t, p):
    face = math.exp(-((theta / 0.85) ** 2)) * math.exp(-(((t - 0.05) / 0.55) ** 2))
    c = mix(P["skin"], P["light"], face)
    c = mix(c, P["dark"], smooth(-0.30, -0.95, t) * 0.9)
    # pink dusting: a soft ragged patch on the reader's right shoulder, running back over the top
    wob = 0.10 * math.sin(7 * theta + 9 * t) + 0.07 * math.sin(13 * theta - 17 * t)
    d = math.hypot((p.x - 0.50) / 0.55, (p.z - 1.66) / 0.38) + wob
    c = mix(c, P["tip"], smooth(1.25, 0.45, d))
    # flour: faint flecks
    h = math.sin(p.x * 127.1 + p.y * 311.7 + p.z * 74.7) * 43758.5453
    if h - math.floor(h) > 0.93: c = mix(c, (1, 1, 1), 0.55 * (1 - face))
    for s in (-1, 1):
        d = ((p.x - s * 0.41) / 0.125) ** 2 + ((p.z - 1.035) / 0.078) ** 2
        if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.8)
    return c

def _petal(name, centre, frame, angle, length, width, weight):
    """A rounded petal with a notch in its end, cupped a little, lying in the frame's XY plane."""
    rows, cols_n = 8, 9
    verts, cols = [], []
    q = frame @ Matrix.Rotation(angle, 3, "Z")
    for i in range(rows):
        u = i / (rows - 1)
        for j in range(cols_n):
            v = -1 + 2 * j / (cols_n - 1)
            w = width * (0.16 + 0.84 * math.sin(math.pi * min(u * 0.74, 0.74)) ** 0.8)
            end = 1 - 0.22 * max(0.0, 1 - abs(v) * 2.2) - 0.20 * v * v * v * v
            y = length * u * end
            z = 0.075 * u * u + 0.022 * v * v
            verts.append(Vector(centre) + q @ Vector((v * w, y, z)))
            cols.append(mix(lin("#ee6f93"), lin("#ffc3d2"), smooth(0.0, 0.75, u)))
    make(name, verts, grid_faces(rows, cols_n, False), cols, [weight] * len(verts))

def TOPPER():
    z = P["cz"] + P["hz"]
    base = Vector((0, 0.0, z - 0.04))
    heart = base + Vector((-0.07, -0.09, 0.20))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((-0.02, -0.03, 0.11))
    tube("stem", [base, base + Vector((0.0, -0.02, 0.09)), heart], lambda t: 0.030, lin("#7f9c3c"),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 8)
    # the blossom faces the reader and a bit up
    n = Vector((-0.10, -0.72, 0.68)).normalized()
    frame = n.to_track_quat("Z", "Y").to_matrix()
    for k in range(5):
        _petal("petal%d" % k, heart, frame, 2 * math.pi * k / 5, 0.250, 0.135, {"tuft2": 1})
    ellipsoid("eye_of_flower", heart + n * 0.022, (0.062, 0.062, 0.042), lin("#f7b82c"), {"tuft2": 1}, 14, 8, "skin", frame)
    for k in range(5):
        a = 2 * math.pi * (k + 0.5) / 5
        ellipsoid("stamen%d" % k, heart + frame @ Vector((0.092 * math.cos(a), 0.092 * math.sin(a), 0.046)),
                  (0.021, 0.021, 0.021), lin("#d9486f"), {"tuft2": 1}, 8, 6)
    # one leaf lying out to the side on the crown
    verts, cols = [], []
    rows, m = 10, 7
    for i in range(rows):
        u = i / (rows - 1)
        for j in range(m):
            v = -1 + 2 * j / (m - 1)
            w = 0.165 * math.sin(math.pi * min(max(u, 0.02), 0.98)) ** 0.75 * (1 - 0.35 * u)
            verts.append(base + Vector((0.05 + 0.44 * u, -0.03 + v * w * 0.9, 0.055 + 0.10 * math.sin(math.pi * u * 0.8) - 0.04 * u + v * w * 0.35 + 0.025 * v * v)))
            cols.append(mix(lin("#5f8a2c"), lin("#9cc255"), smooth(0.0, 0.5, abs(v))))
    make("leaf", verts, grid_faces(rows, m, False), cols, [{"top": 1}] * len(verts))
