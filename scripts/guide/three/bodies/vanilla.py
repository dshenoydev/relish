# Vanilla: a long, glossy, dark-brown cured pod with fine ridges, a gentle S-bend, a warm caramel face
# and a cream vanilla orchid on a curled stem. Exec'd inside build_body.py.
P = dict(
    cz=1.06, hz=0.85, rx=0.505, ry=0.455,
    skin=lin("#5a311a"), light=lin("#a87440"), dark=lin("#3d2010"), deep=lin("#241107"), tip=lin("#2e180b"),
    blush=lin("#e8705c"), brow=lin("#2a1206"), limb=lin("#5c331a"), foot=lin("#43240f"), lid=lin("#a06c3c"),
)

def radius(theta, t):
    base = max(0.0, 1 - abs(t) ** 2.7) ** 0.55
    return base * (1 - 0.24 * smooth(0.35, 1.0, t) - 0.10 * smooth(0.45, 1.0, -t))

def bend(t):
    """A sideways lean at the two ends only, so the face stays square to the reader."""
    return 0.19 * smooth(0.40, 1.0, t) ** 1.6 - 0.12 * smooth(0.45, 1.0, -t) ** 1.5

def surf(theta, t, push=0.0):
    r = radius(theta, t)
    p = Vector((P["rx"] * r * math.sin(theta) + bend(t), -P["ry"] * r * math.cos(theta), P["cz"] + P["hz"] * t))
    if push:
        n = Vector((math.sin(theta) / P["rx"], -math.cos(theta) / P["ry"], 0.6 * t / P["hz"])).normalized()
        p += n * push
    return p

def face_mask(theta, z):
    return math.exp(-((theta / 0.92) ** 4)) * math.exp(-(((z - 1.17) / 0.40) ** 4))

def skin_colour(theta, t, p):
    face = face_mask(theta, p.z)
    groove = abs(math.sin(8 * theta + 0.5 * math.sin(3 * t)))
    c = P["skin"]
    c = mix(c, P["dark"], (1 - smooth(0.0, 0.6, groove)) * (1 - 0.92 * face))
    c = mix(c, P["light"], smooth(0.75, 1.0, groove) * 0.16 * (1 - face))
    c = mix(c, P["light"], face * 0.96)
    c = mix(c, P["deep"], smooth(-0.55, -1.0, t) * 0.8)
    c = mix(c, P["tip"], smooth(0.8, 1.0, t))
    # the pale shine that runs down a cured pod
    shine = math.exp(-(((theta + 1.05) / 0.13) ** 2)) * (1 - smooth(0.45, 0.85, abs(t - 0.05)))
    c = mix(c, lin("#e0b47c"), shine * 0.8)
    if p.y < 0:
        for s in (-1, 1):
            d = ((p.x - s * 0.32) / 0.10) ** 2 + ((p.z - 1.025) / 0.068) ** 2
            c = mix(c, P["blush"], math.exp(-d) * 0.85)
            # vanilla-seed freckles
            for fx, fz in ((0.285, 1.04), (0.345, 1.065), (0.355, 1.005)):
                q = ((p.x - s * fx) ** 2 + (p.z - fz) ** 2) / 0.011 ** 2
                c = mix(c, P["dark"], math.exp(-q * q) * 0.9)
    return c

def pod_body():
    SEG, RING = 128, 72
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            face = face_mask(th, p.z)
            ridge = (abs(math.sin(8 * th + 0.5 * math.sin(3 * t))) ** 0.5 - 1.0) * 0.030 * (1 - face) * (1 - abs(t) ** 4)
            out = Vector((math.sin(th), -math.cos(th), 0))
            v = p + out * ridge
            verts.append(v); cols.append(skin_colour(th, t, p)); grp.append(body_weights(v.z))
    make("pod", verts, grid_faces(RING + 1, SEG, True), cols, grp)

BODY_SHAPE = pod_body

def petal(name, base, direction, length, width, colour_in, colour_out, weight, curl=0.25):
    """A soft, thin, pointed petal from base along direction, cupped towards the reader."""
    d = Vector(direction).normalized()
    front = Vector((0, -1, 0)); front = (front - d * front.dot(d)).normalized()
    side = d.cross(front)
    SEG, RING = 14, 10
    verts, cols = [], []
    for i in range(RING + 1):
        u = i / RING
        w = width * math.sin(math.pi * min(0.97, 0.08 + 0.9 * u)) ** 0.8 * (1 - 0.35 * u ** 3)
        for j in range(SEG):
            a = 2 * math.pi * j / SEG
            lateral = math.cos(a) * w
            thick = math.sin(a) * 0.016 * (1 - 0.6 * u)
            cup = curl * length * u * u + 0.35 * lateral * lateral / max(width, 0.01)
            verts.append(Vector(base) + d * (length * u) + side * lateral + front * (thick + cup))
            cols.append(mix(colour_in, colour_out, smooth(0.0, 0.7, u)))
    faces = grid_faces(RING + 1, SEG, True)
    faces.append(tuple(range(SEG))[::-1]); faces.append(tuple(range(RING * SEG, (RING + 1) * SEG)))
    make(name, verts, faces, cols, [weight] * len(verts))

BLOOM = 1.36

def orchid():
    top = surf(0, 0.99)
    base = Vector((top.x, 0.0, P["cz"] + P["hz"] - 0.035))
    mid = base + Vector((-0.015, 0.0, 0.10))
    head = base + Vector((-0.125, -0.03, 0.17))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = mid
    green = lin("#7f9a3c")
    tube("stem", [base, mid, head, head + Vector((-0.02, -0.02, 0.01))], lambda t: 0.042 - 0.012 * t, lambda t: mix(P["deep"], green, smooth(0.0, 0.5, t)),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 10)
    # a curly tendril, the vine's signature
    pts = []
    for i in range(20):
        u = i / 19; a = u * 2.9 * math.pi; r = 0.085 * (1 - 0.7 * u)
        pts.append(base + Vector((0.095 - r * math.cos(a) + 0.04 * u, 0.0, 0.10 + r * math.sin(a))))
    tube("tendril", [base + Vector((0, 0, 0.02))] + pts, lambda t: 0.022 - 0.011 * t, green,
         lambda t: {"tuft1": 1 - smooth(0.2, 0.6, t), "tuft2": smooth(0.2, 0.6, t)}, 8, N=40)
    w = {"tuft2": 1}
    c = head + Vector((-0.01, -0.035, 0.03))
    cream, edge = lin("#e9d27a"), lin("#fff6d8")
    for k, deg in enumerate((90, 162, 18, 222, 318)):
        a = math.radians(deg)
        petal("petal%d" % k, c + Vector((0, 0.012 + 0.003 * k, 0)), (math.cos(a), 0, math.sin(a)), 0.215 * BLOOM, 0.064 * BLOOM, cream, edge, w, 0.22)
    # the trumpet-shaped lip, with its golden throat
    seg = 20
    verts, cols = [], []
    for i in range(7):
        u = i / 6
        r = (0.028 + 0.048 * u ** 1.6) * BLOOM
        for j in range(seg):
            a = 2 * math.pi * j / seg
            frill = 1 + 0.12 * math.sin(5 * a) * u ** 3
            verts.append(c + Vector((r * frill * math.cos(a), -0.015 - 0.11 * u, r * frill * math.sin(a) - 0.06 * u)))
            cols.append(mix(lin("#f2a81c"), lin("#ffe9a0"), smooth(0.45, 1.0, u)))
    make("lip", verts, grid_faces(7, seg, True), cols, [w] * len(verts))
    ellipsoid("throat", c + Vector((0, -0.04, -0.012)), (0.044, 0.044, 0.044), lin("#e8890e"), w, 12, 8)

TOPPER = orchid
ARM_X = 0.44
