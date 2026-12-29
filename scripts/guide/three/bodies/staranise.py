# star anise: an eight-pointed star of boat-shaped pods, a glossy seed in each, face on the plump hub.
# surf() is a smooth hull for the costumes; the visible star is built in BODY_SHAPE.
P = dict(
    cz=1.12, hz=0.83, rx=0.55, ry=0.36,
    skin=lin("#8c431f"), light=lin("#e2a06a"), dark=lin("#642c13"), deep=lin("#3c1707"), tip=lin("#c57c46"),
    blush=lin("#f27661"), brow=lin("#3d1807"), limb=lin("#e9a764"), foot=lin("#6e3318"), lid=lin("#f4c58f"),
)
HUB_R, HUB_D = 0.60, 0.34
ARM_X = 0.545
INNER, SEED, SEED_HI = lin("#dc9a5e"), lin("#e59a2c"), lin("#ffd36e")

def radius(theta, t):
    return max(0.0, 1 - t * t) ** 0.5

def hub_r(a):
    return HUB_R * (1 + 0.035 * math.cos(8 * (a - math.pi / 8)))

def front_y(x, z):
    q = math.hypot(x, z - P["cz"]) / hub_r(math.atan2(z - P["cz"], x))
    if z < 1.57 and q < 0.985:
        return -HUB_D * (1 - q * q) ** 0.35
    t = max(-0.98, min(0.98, (z - P["cz"]) / P["hz"]))
    w = P["rx"] * radius(0, t)
    return -P["ry"] * radius(0, t) * math.sqrt(max(0.05, 1 - (x / w) ** 2))

def hub():
    SEG, RING = 72, 30
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        v = math.pi * i / RING
        q, c = math.sin(v), math.cos(v)
        for j in range(SEG):
            a = 2 * math.pi * j / SEG
            R = hub_r(a) * q
            x, z = R * math.cos(a), P["cz"] + R * math.sin(a)
            y = -math.copysign(HUB_D * abs(c) ** 0.7, c) * (1 if c > 0 else 0.75)
            verts.append(Vector((x, y, z)))
            col = P["skin"]
            # creases where one pod meets the next
            crease = math.exp(-((math.sin(4 * (a - math.pi / 8 - math.pi / 8)) ** 2 - 1) / 0.12) ** 2)
            crease = math.exp(-(math.cos(4 * (a - math.pi / 8)) + 1) ** 2 / 0.02)
            col = mix(col, P["deep"], crease * smooth(0.62, 0.95, q) * 0.75)
            face_ = math.exp(-(((x / 0.50) ** 2 + ((z - 1.14) / 0.47) ** 2) ** 3))
            col = mix(col, lin("#f6cb96"), face_ if c > 0 else 0)
            col = mix(col, P["dark"], smooth(0.85, 1.0, q) * 0.45)
            if c > 0:
                for s in (-1, 1):
                    d = ((x - s * 0.39) / 0.11) ** 2 + ((z - 1.03) / 0.075) ** 2
                    col = mix(col, P["blush"], math.exp(-d) * 0.85)
            if c < 0:                                          # ridges down the back, one for each pod
                ridge = math.cos(4 * (a - math.pi / 8)) ** 8 * smooth(0.12, 0.45, q)
                col = mix(col, P["light"], max(0.0, math.cos(8 * (a - math.pi / 8))) ** 3 * smooth(0.12, 0.45, q) * 0.3)
                col = mix(col, P["deep"], math.exp(-(q / 0.13) ** 2) * 0.8)
            cols.append(col); grp.append(body_weights(z))
    make("hub", verts, grid_faces(RING + 1, SEG, True), cols, grp)

def pod_arm(k):
    a = math.pi / 8 + k * math.pi / 4
    top = math.sin(a)
    L = 0.93 if top > 0.7 else 0.90 if top > 0 else 0.80 if top > -0.7 else 0.86   # lower side pods short, clear of the arms
    d = Vector((math.cos(a), 0, math.sin(a)))
    e = Vector((-math.sin(a), 0, math.cos(a)))
    base = Vector((0, 0.085, P["cz"]))       # set back, so the arms pass in front of the pods
    RING, SEG = 28, 30
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        u = 0.15 + 0.85 * i / RING
        W = 0.188 * max(0.0, 1 - u ** 3.2) ** 0.82 + 0.004
        D = 0.18 * max(0.0, 1 - u ** 3) ** 0.6 + 0.004
        for j in range(SEG):
            f = 2 * math.pi * j / SEG
            c, s = math.cos(f), math.sin(f)
            g = math.exp(-((c / 0.42) ** 2)) * smooth(0.5, 0.63, u) * smooth(0.97, 0.8, u) if s > 0 else 0.0
            y = -D * s * (1 - 0.6 * g) - 0.05 * u ** 4
            p = base + d * (u * L) + e * (W * c) + Vector((0, y, 0))
            verts.append(p)
            col = mix(P["skin"], P["dark"], 0.25 + 0.35 * abs(math.sin(19 * u + 2.5 * c + k)) ** 3)
            col = mix(col, P["deep"], smooth(0.55, 0.9, abs(c)) * 0.45)
            col = mix(col, P["tip"], smooth(0.86, 1.0, u))
            if s > 0:
                col = mix(col, INNER, min(1.0, g * 1.5))
                lip = math.exp(-(((abs(c) - 0.5) / 0.12) ** 2)) * smooth(0.55, 0.65, u) * smooth(0.97, 0.85, u)
                col = mix(col, P["light"], lip * 0.55)
            cols.append(col); grp.append(body_weights(p.z))
    faces = grid_faces(RING + 1, SEG, True)
    faces.append(tuple(range(SEG))[::-1])
    make("ray%d" % k, verts, faces, cols, grp)
    c = base + d * 0.685 + Vector((0, -0.098, 0))
    R = Matrix((d, e, Vector((0, 1, 0)))).transposed()
    ellipsoid("seed%d" % k, c, (0.092, 0.056, 0.050),
              lambda v: mix(SEED, SEED_HI, smooth(0.0, 0.055, v.x * 0.3 - v.z) * 0.8), body_weights(c.z), 14, 10, "eye", R)

def BODY_SHAPE():
    hub()
    for k in range(8):
        pod_arm(k)

def TOPPER():
    base = Vector((0, -0.01, 1.62))
    pts = [base, base + Vector((0.0, 0, 0.16)), base + Vector((-0.025, -0.01, 0.30)), base + Vector((-0.11, -0.02, 0.35)), base + Vector((-0.16, -0.02, 0.29))]
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((-0.01, -0.01, 0.25))
    tube("stalk", pts, lambda t: 0.052 - 0.022 * t, lambda t: mix(P["dark"], P["tip"], t),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 10)
    ellipsoid("bud", pts[-1], (0.047, 0.047, 0.047), SEED, {"tuft2": 1}, 12, 9)
