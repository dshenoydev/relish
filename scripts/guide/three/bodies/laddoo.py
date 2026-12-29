# Laddoo: a round golden sweet made of hundreds of little boondi pearls, studded with pistachio and almond,
# with slivers and a curl of saffron on top. Exec'd inside build_body.py.
import random

P = dict(
    cz=1.035, hz=0.81, rx=0.755, ry=0.69,
    skin=lin("#f5bd34"), light=lin("#ffd862"), dark=lin("#d8871a"), deep=lin("#8f5210"), tip=lin("#ffe08a"),
    blush=lin("#f2744f"), brow=lin("#6e3804"), limb=lin("#eeab2a"), foot=lin("#d68c1c"), lid=lin("#fccb47"),
)
ARM_X = 0.715
BEAD_R = 0.082

def radius(theta, t):
    return max(0.0, 1 - t * t) ** 0.5 * (1 + 0.025 * math.exp(-(((t + 0.35) / 0.4) ** 2)))   # settles a little

def face_d(p):
    """< 1 inside the smooth clearing round the face."""
    if p.y > -0.2: return 9.0
    return math.sqrt((p.x / 0.50) ** 2 + ((p.z - 1.18) / 0.43) ** 2)

def skin_colour(theta, t, p):
    k = smooth(0.82, 1.22, face_d(p))                        # 0 on the face, 1 among the pearls
    c = mix(P["light"], P["dark"], k)
    c = mix(c, P["skin"], (1 - k) * smooth(0.35, 1.0, face_d(p)))
    c = mix(c, P["dark"], smooth(-0.45, -1.0, t) * 0.5)
    # a ghee glaze catching the light on the forehead
    c = mix(c, P["tip"], math.exp(-(((theta + 0.45) / 0.28) ** 2)) * math.exp(-(((t - 0.52) / 0.13) ** 2)) * 0.8 * (1 - k))
    for s in (-1, 1):
        d = ((p.x - s * 0.40) / 0.12) ** 2 + ((p.z - 1.035) / 0.078) ** 2
        if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.85)
    return c

def _normal(theta, t):
    return Vector((math.sin(theta) * radius(theta, t) / P["rx"], -math.cos(theta) * radius(theta, t) / P["ry"], t / P["hz"])).normalized()

def _pearls():
    rnd = random.Random(7)
    N, SEG = 390, 7
    verts, faces, cols, grp = [], [], [], []
    golden = math.pi * (3 - math.sqrt(5))
    tones = [lin(h) for h in ("#f7c038", "#f9c945", "#f2ae28", "#fbd252", "#eda222", "#f8bd30")]
    for i in range(N):
        t = 1 - 2 * (i + 0.5) / N
        th = (i * golden) % (2 * math.pi) - math.pi
        p = surf(th, t, -0.043)
        d = face_d(p)
        if d < 1.0: continue
        size = BEAD_R * (0.55 + 0.45 * smooth(1.0, 1.3, d)) * rnd.uniform(0.9, 1.1)
        n = _normal(th, t)
        a = n.orthogonal().normalized(); b = n.cross(a)
        col = rnd.choice(tones)
        col = mix(col, P["dark"], smooth(-0.3, -1.0, t) * 0.45)
        high = mix(col, P["tip"], 0.45)
        low = mix(col, P["dark"], 0.55)
        base = len(verts)
        h = size * (0.60 - 0.22 * smooth(1.50, 1.64, p.z))          # flatter under hats and bands
        verts.append(p + n * h); cols.append(high)
        for rr, lift, c in ((0.62, 0.78, col), (1.0, 0.05, low)):
            for j in range(SEG):
                an = 2 * math.pi * j / SEG + (0.4 if rr < 1 else 0)
                verts.append(p + (a * math.cos(an) + b * math.sin(an)) * size * rr + n * h * lift); cols.append(c)
        for j in range(SEG):
            k = (j + 1) % SEG
            faces.append((base, base + 1 + j, base + 1 + k))
            faces.append((base + 1 + j, base + 1 + SEG + j, base + 1 + SEG + k, base + 1 + k))
        grp += [body_weights(p.z)] * (1 + 2 * SEG)
    make("boondi", verts, faces, cols, grp)

def _nuts():
    # flat slivers lying on the pearls; kept low so hats cover them
    bits = [(-1.15, 0.42, "p"), (1.05, 0.55, "a"), (-0.85, -0.45, "a"), (0.95, -0.30, "p"), (0.25, -0.62, "p"),
            (-1.60, -0.05, "p"), (1.55, 0.10, "p"), (2.25, 0.45, "a"), (-2.30, 0.30, "p"), (3.05, -0.20, "a"),
            (2.55, -0.50, "p"), (-2.75, -0.45, "a"), (1.95, -0.10, "p"), (-1.95, 0.62, "a"), (3.0, 0.55, "p"),
            (-0.38, -0.50, "a"), (-0.95, 0.68, "p"), (0.80, 0.74, "p")]
    for i, (th, t, kind) in enumerate(bits):
        p = surf(th, t, -0.004 if t > 0.6 else 0.006); n = _normal(th, t)
        q = n.to_track_quat("Z", "Y").to_matrix() @ Matrix.Rotation(i * 2.1, 3, "Z")
        r, c = ((0.085, 0.044, 0.030), lin("#8fb83c")) if kind == "p" else ((0.080, 0.048, 0.028), lin("#fbe6c0"))
        edge = lin("#6d7f22") if kind == "p" else lin("#b8743a")
        ellipsoid("nut%d" % i, p, r, lambda v, c=c, edge=edge, r=r: mix(c, edge, smooth(0.55, 1.0, abs(v.y) / r[1])),
                  body_weights(p.z), 10, 6, "skin", q)

def BODY_SHAPE():
    SEG, RING = 64, 40
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            sunk = surf(th, t, -0.043 * smooth(0.82, 1.1, face_d(p)))
            verts.append(sunk); cols.append(skin_colour(th, t, p)); grp.append(body_weights(p.z))
    ball = make("ball", verts, grid_faces(RING + 1, SEG, True), cols, grp)
    # the dip round the face can fool Blender's normal recalculation into turning the ball inside out
    ball.data.update()
    front = min(ball.data.polygons, key=lambda f: f.center.y)
    if front.normal.y > 0: ball.data.flip_normals()
    _pearls()
    _nuts()

def TOPPER():
    z = P["cz"] + P["hz"]
    base = Vector((0, -0.02, z - 0.02))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((0.03, -0.01, 0.17))
    # pistachio slivers standing in a little cluster
    for k, (dx, dy, ry_, rz_, h, c) in enumerate([
            (-0.12, -0.03, -0.75, 0.135, 0.045, "#93bd3e"), (0.11, -0.05, 0.85, 0.125, 0.040, "#a9cc52"),
            (-0.01, 0.09, -0.15, 0.115, 0.050, "#7fa833"), (0.02, -0.12, 1.35, 0.095, 0.020, "#fbe6c0")]):
        col = lin(c)
        ellipsoid("sliver%d" % k, base + Vector((dx, dy, h)), (0.045, 0.030, rz_),
                  lambda v, col=col, r=rz_: mix(col, lin("#6a5a20"), smooth(0.6, 1.0, abs(v.z) / r) * 0.45),
                  {"top": 1}, 12, 8, "skin", Matrix.Rotation(ry_, 3, "Y"))
    # one saffron thread, curling
    pts = [base, base + Vector((0.0, -0.01, 0.15)), base + Vector((0.05, -0.02, 0.25)), base + Vector((0.14, -0.02, 0.26)),
           base + Vector((0.17, -0.02, 0.19)), base + Vector((0.12, -0.02, 0.16))]
    tube("saffron", pts, lambda t: 0.022 + 0.012 * smooth(0.6, 1.0, t), lambda t: mix(lin("#e0561a"), lin("#b4230f"), t),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 8, N=22)
    ellipsoid("tip", pts[-1], (0.036, 0.036, 0.036), lin("#b4230f"), {"tuft2": 1}, 10, 8)
