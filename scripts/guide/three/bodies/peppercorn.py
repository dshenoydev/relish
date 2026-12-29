# Black peppercorn: a round, deeply wrinkled, near-black berry with a warm brown face, a short woody stalk
# and one young pepper leaf. Exec'd inside build_body.py.
from mathutils import noise

P = dict(
    cz=1.06, hz=0.79, rx=0.71, ry=0.65,
    skin=lin("#382a20"), light=lin("#9a7150"), dark=lin("#291d15"), deep=lin("#140d09"), tip=lin("#6d5138"),
    blush=lin("#ea6e58"), brow=lin("#1c0f07"), limb=lin("#3f2f23"), foot=lin("#2c2018"), lid=lin("#8f6849"),
)

def radius(theta, t):
    """The smooth hull: the face and the costumes sit on this, the wrinkles are cut into it."""
    return max(0.0, 1 - abs(t) ** 2.15) ** 0.5

def face_mask(theta, z):
    return math.exp(-((theta / 0.84) ** 4)) * math.exp(-(((z - 1.12) / 0.43) ** 4))

def wrinkle(p):
    """0 in the bottom of a pit .. 1 on top of a wrinkle: a wandering, uneven net of low ridges."""
    d = Vector((p.x / P["rx"], p.y / P["ry"], (p.z - P["cz"]) / P["hz"])) * 2.55
    d += noise.noise_vector(d * 1.1) * 0.55
    a = 1 - smooth(0.0, 0.36, abs(noise.noise(d)))
    b = 1 - smooth(0.0, 0.34, abs(noise.noise(d * 1.9 + Vector((5.2, 1.3, 8.1)))))
    return max(a, b * 0.85)

def skin_colour(theta, t, p):
    w = wrinkle(p)
    face = face_mask(theta, p.z)
    c = mix(P["deep"], P["skin"], smooth(0.0, 0.75, w))
    c = mix(c, P["tip"], smooth(0.7, 1.0, w) * 0.5)
    c = mix(c, P["dark"], smooth(-0.45, -1.0, t) * 0.6)
    inside = mix(P["light"], P["tip"], (1 - w) * 0.45)          # the face keeps a hint of the creases
    c = mix(c, inside, smooth(0.06, 0.85, face))
    if p.y < 0:
        for s in (-1, 1):
            d = ((p.x - s * 0.40) / 0.12) ** 2 + ((p.z - 1.03) / 0.078) ** 2
            c = mix(c, P["blush"], math.exp(-d) * 0.85)
    return c

def berry():
    SEG, RING = 128, 76
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            cut = 0.052 * (1 - wrinkle(p)) * (1 - 0.93 * face_mask(th, p.z)) * (1 - abs(t) ** 6)
            n = Vector((p.x / P["rx"] ** 2, p.y / P["ry"] ** 2, (p.z - P["cz"]) / P["hz"] ** 2)).normalized()
            v = p - n * cut
            verts.append(v); cols.append(skin_colour(th, t, p)); grp.append(body_weights(v.z))
    make("berry", verts, grid_faces(RING + 1, SEG, True), cols, grp)

BODY_SHAPE = berry

def leaf(name, base, direction, length, width, weight):
    d = Vector(direction).normalized()
    front = Vector((0, -0.75, 0.65)); front = (front - d * front.dot(d)).normalized()
    side = d.cross(front)
    SEG, RING = 24, 16
    verts, cols = [], []
    for i in range(RING + 1):
        u = i / RING
        w = width * math.sin(math.pi * min(0.99, 0.04 + 0.95 * u ** 0.75)) ** 0.9   # broad heart, pointed tip
        for j in range(SEG):
            a = 2 * math.pi * j / SEG
            x = math.cos(a)
            thick = math.sin(a) * 0.017 * (1 - 0.6 * u)
            lift = 0.45 * abs(x) * w - 0.20 * length * u * u
            verts.append(Vector(base) + d * (length * u) + side * (x * w) + front * (thick + lift))
            vein = math.exp(-((x / 0.14) ** 2)) + 0.6 * math.exp(-(((abs(x) - 0.55) / 0.10) ** 2))
            cols.append(mix(mix(lin("#3f7a2c"), lin("#74ac3e"), u), lin("#c6de7a"), min(1.0, vein) * 0.75))
    faces = grid_faces(RING + 1, SEG, True)
    faces.append(tuple(range(SEG))[::-1]); faces.append(tuple(range(RING * SEG, (RING + 1) * SEG)))
    make(name, verts, faces, cols, [weight] * len(verts))

def sprig():
    base = Vector((0, 0, P["cz"] + P["hz"] - 0.05))
    mid = base + Vector((-0.005, 0, 0.13))
    end = base + Vector((-0.07, -0.01, 0.24))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = mid
    wood = lin("#8a6a3e")
    tube("stalk", [base, mid, end], lambda t: 0.052 - 0.018 * t, lambda t: mix(P["tip"], wood, t),
         lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}, 10)
    ellipsoid("knob", end, (0.044, 0.044, 0.038), wood, {"tuft2": 1}, 12, 8)
    ellipsoid("collar", base + Vector((0, 0, 0.022)), (0.095, 0.095, 0.042), P["tip"], {"top": 1}, 18, 8)
    leaf("leaf", mid + Vector((0.012, -0.005, -0.015)), (1.0, -0.05, 0.36), 0.40, 0.145, {"tuft2": 1})

TOPPER = sprig
ARM_X = 0.665
