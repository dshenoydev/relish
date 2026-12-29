# Samosa: a plump golden pastry triangle, point up, with a pinched crimped seam round the edge,
# fried blisters on the crust, a few cumin seeds and a coriander sprig on the tip.
# Exec'd inside build_body.py.
from mathutils import noise

P = dict(
    cz=1.075, hz=0.845, rx=0.66, ry=0.47,
    skin=lin("#e9a843"), light=lin("#fbd47c"), dark=lin("#c87d26"), deep=lin("#8d4f14"), tip=lin("#b96f22"),
    blush=lin("#f0704f"), brow=lin("#5a2c0a"), limb=lin("#d08a2e"), foot=lin("#a55f1c"), lid=lin("#f0b752"),
)

# half width and half depth of the pastry at each height
_W = [(0.23, 0.0), (0.245, 0.34), (0.29, 0.60), (0.38, 0.75), (0.53, 0.79), (0.72, 0.745), (0.95, 0.675),
      (1.24, 0.585), (1.45, 0.50), (1.62, 0.375), (1.76, 0.25), (1.86, 0.15), (1.905, 0.08), (1.92, 0.0)]
_D = [(0.23, 0.0), (0.245, 0.17), (0.29, 0.30), (0.38, 0.40), (0.55, 0.47), (0.95, 0.49), (1.24, 0.46),
      (1.45, 0.39), (1.62, 0.29), (1.76, 0.20), (1.86, 0.12), (1.905, 0.07), (1.92, 0.0)]

def _prof(table, z):
    if z <= table[0][0] or z >= table[-1][0]:
        return 0.0
    n = len(table)
    for i in range(n - 1):
        (z0, v0), (z1, v1) = table[i], table[i + 1]
        if z <= z1:
            u = (z - z0) / (z1 - z0)
            return v0 + (v1 - v0) * u

def _soft(table, z, h=0.035):
    return (_prof(table, z - h) + 2 * _prof(table, z) + _prof(table, z + h)) / 4

def surf(theta, t, push=0.0):
    z = P["cz"] + P["hz"] * t
    w, d = max(0.012, _soft(_W, z)), max(0.012, _soft(_D, z))
    c = math.cos(theta)
    p = Vector((w * math.sin(theta), -d * math.copysign(abs(c) ** 0.72, c), z))
    if push:
        slope = (_soft(_W, z - 0.05) - _soft(_W, z + 0.05)) / 0.1
        n = Vector((math.sin(theta) / w, -c / d, 0.0)).normalized()
        n.z = max(-0.9, min(0.9, slope * 0.8))
        p += n.normalized() * push
    return p

def front_y(x, z):
    w, d = max(0.012, _soft(_W, z)), max(0.012, _soft(_D, z))
    s = max(-0.985, min(0.985, x / w))
    return -d * math.sqrt(1 - s * s) ** 0.72

def skin_colour(theta, t, p):
    c = P["skin"]
    front = math.exp(-((theta / 0.9) ** 2))
    face = front * math.exp(-(((p.z - 1.13) / 0.45) ** 2))
    n1 = noise.noise(Vector((p.x * 5.5, p.y * 5.5, p.z * 5.5)))
    n2 = noise.noise(Vector((p.x * 12 + 7, p.y * 12, p.z * 12)))
    calm = 1 - 0.75 * face
    c = mix(c, P["dark"], smooth(0.05, 0.55, n1) * 0.75 * calm)        # where the oil browned it
    c = mix(c, P["light"], smooth(0.15, 0.6, n2) * 0.8 * calm)         # blisters
    c = mix(c, P["light"], face * 0.6)
    edge = abs(math.sin(theta)) ** 6
    c = mix(c, P["dark"], edge * 0.6)
    c = mix(c, P["dark"], smooth(0.62, 0.26, p.z) * 0.85)
    for s in (-1, 1):
        d = ((p.x - s * 0.40) / 0.11) ** 2 + ((p.z - 1.03) / 0.072) ** 2
        if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.85)
    return c

def BODY_SHAPE():
    SEG, RING = 72, 52
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        u = i / RING
        z = 0.232 + (1.918 - 0.232) * (0.5 * u + 0.5 * (0.5 - 0.5 * math.cos(math.pi * u)))
        t = (z - P["cz"]) / P["hz"]
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            face = math.exp(-((th / 1.0) ** 2)) * math.exp(-(((z - 1.15) / 0.45) ** 2))
            bump = noise.noise(Vector((p.x * 12 + 7, p.y * 12, p.z * 12)))
            q = surf(th, t, 0.014 * max(0.0, bump) * (1 - face))
            verts.append(q); cols.append(skin_colour(th, t, q)); grp.append(body_weights(q.z))
    make("pastry", verts, grid_faces(RING + 1, SEG, True), cols, grp)

    # the crimped seam: pinched pleats set slantwise all the way round the outline
    path = []
    zs = [0.30 + (1.885 - 0.30) * i / 90 for i in range(91)]
    path += [Vector((_soft(_W, z), 0, z)) for z in zs]
    path += [Vector((-_soft(_W, z), 0, z)) for z in reversed(zs)]
    bx = _soft(_W, 0.30)
    path += [Vector((-bx + 2 * bx * i / 30, 0, 0.30 - 0.05 * math.sin(math.pi * i / 30))) for i in range(1, 30)]
    path.append(path[0])
    lengths = [0.0]
    for a, b in zip(path, path[1:]): lengths.append(lengths[-1] + (b - a).length)
    total = lengths[-1]
    def along(s):
        s %= total
        for i in range(len(path) - 1):
            if lengths[i + 1] >= s:
                u = (s - lengths[i]) / max(1e-6, lengths[i + 1] - lengths[i])
                return path[i].lerp(path[i + 1], u), (path[i + 1] - path[i]).normalized()
        return path[0], Vector((0, 0, 1))
    count = 40
    for k in range(count):
        p, d = along(total * k / count)
        out = Vector((-d.z, 0, d.x))
        if out.dot(p - Vector((0, 0, 0.9))) < 0: out = -out
        axis = (d + out * 0.75).normalized()
        R = axis.to_track_quat("Z", "Y").to_matrix()
        small = 1 - 0.35 * smooth(1.55, 1.9, p.z)
        shade = lambda v: mix(lin("#c57a24"), lin("#efb453"), smooth(-0.02, 0.06, -v.y))
        ellipsoid("pleat%d" % k, p + out * 0.008, (0.052 * small, 0.072 * small, 0.092 * small), shade,
                  body_weights(p.z), 10, 7, "skin", R)

    # cumin seeds, kept clear of the face
    for k, (x, z, a) in enumerate([(-0.20, 1.69, 0.6), (0.13, 1.74, -0.9), (-0.42, 0.62, -0.5), (-0.27, 0.50, 1.0),
                                   (0.44, 0.68, 0.4), (0.31, 0.47, -1.1)]):
        y = front_y(x, z)
        ellipsoid("seed%d" % k, (x, y - 0.006, z), (0.014, 0.012, 0.042), lin("#6b4214"), body_weights(z), 8, 6, "skin",
                  Matrix.Rotation(a, 3, "Y"))

def TOPPER():
    # a sprig of coriander stuck in the point
    base = Vector((0, 0, 1.88))
    pts = [base, base + Vector((0.0, -0.01, 0.09)), base + Vector((0.025, -0.02, 0.17))]
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = pts[-1]
    green, pale = lin("#4f9d3a"), lin("#9fd566")
    tube("stalk", pts, lambda t: 0.028 - 0.008 * t, green,
         lambda t: {"tuft1": 1 - smooth(0.4, 0.9, t), "tuft2": smooth(0.4, 0.9, t)}, 8, True, 8)
    top = pts[-1]
    for k, (ang, size) in enumerate([(-1.05, 1.0), (0.05, 0.85), (1.12, 1.05)]):
        d = Vector((math.sin(ang), 0, math.cos(ang)))
        side = Vector((d.z, 0, -d.x))
        for m, (along, off, r) in enumerate([(0.11, 0.0, 0.066), (0.07, 0.052, 0.046), (0.07, -0.052, 0.046)]):
            c = top + (d * along + side * off) * size + Vector((0, -0.006 * m, 0))
            R = Matrix.Rotation(ang + off * 9, 3, "Y")
            ellipsoid("leaf%d_%d" % (k, m), c, (r * size * 0.98, 0.024, r * size * 1.3),
                      lambda v: mix(green, pale, smooth(-0.04, 0.07, v.z)), {"tuft2": 1}, 12, 8, "skin", R)

ARM_X = 0.69
