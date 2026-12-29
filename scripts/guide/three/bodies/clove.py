# Clove: a nail. A tapered stem, a crown of four dark pointed sepals, and a small pale bud cradled in them.
# Exec'd inside build_body.py. The bud is part of the topper, so hats take its place inside the crown.
P = dict(
    cz=1.01, hz=0.79, rx=0.56, ry=0.52,
    skin=lin("#98512a"), light=lin("#cd8a52"), dark=lin("#6c3216"), deep=lin("#3d1808"), tip=lin("#e8b06a"),
    blush=lin("#fa7862"), brow=lin("#240c03"), limb=lin("#8c4822"), foot=lin("#5e2b13"), lid=lin("#b26a3a"),
)
BUD, BUD_L, BUD_D = lin("#d69a5e"), lin("#f3c78e"), lin("#a5602f")
SEPAL, SEPAL_D = lin("#56230e"), lin("#3a1507")

# half width against height: the stem swells upwards into a rounded head
PROF = [(0.22, 0.0), (0.245, 0.14), (0.33, 0.255), (0.52, 0.310), (0.74, 0.365), (0.96, 0.450), (1.20, 0.530),
        (1.42, 0.560), (1.57, 0.535), (1.67, 0.460), (1.75, 0.320), (1.79, 0.170), (1.80, 0.0)]

def width(z):
    n = len(PROF)
    if z <= PROF[0][0] or z >= PROF[-1][0]: return 0.0
    i = 0
    while z > PROF[i + 1][0]: i += 1
    (z0, r0), (z1, r1) = PROF[i], PROF[i + 1]
    u = (z - z0) / (z1 - z0)
    def slope(k):
        a, b = PROF[max(k - 1, 0)], PROF[min(k + 1, n - 1)]
        return (b[1] - a[1]) / (b[0] - a[0])
    lim = 3 * abs(r1 - r0) / (z1 - z0)
    m0 = max(-lim, min(lim, slope(i))) * (z1 - z0); m1 = max(-lim, min(lim, slope(i + 1))) * (z1 - z0)
    u2, u3 = u * u, u * u * u
    return (2*u3 - 3*u2 + 1) * r0 + (u3 - 2*u2 + u) * m0 + (-2*u3 + 3*u2) * r1 + (u3 - u2) * m1

def radius(theta, t):
    z = P["cz"] + P["hz"] * t
    face = math.exp(-((theta / 0.85) ** 4)) * math.exp(-(((z - 1.2) / 0.4) ** 4))
    # four soft flutes running down the stem, and a finely pitted skin
    k = 1 + (0.028 * -math.cos(4 * theta) + 0.006 * math.sin(17 * theta) * math.sin(31 * z)) * (1 - 0.9 * face)
    return width(z) / P["rx"] * k

def surf(theta, t, push=0.0):
    z = P["cz"] + P["hz"] * t
    r = radius(theta, t)
    p = Vector((P["rx"] * r * math.sin(theta), -P["ry"] * r * math.cos(theta), z))
    if push:
        dr = (width(min(z + 0.02, 1.79)) - width(max(z - 0.02, 0.23))) / 0.04
        n = Vector((math.sin(theta) / P["rx"], -math.cos(theta) / P["ry"], 0.0)).normalized()
        p += Vector((n.x, n.y, max(-1.6, min(1.6, -dr)))).normalized() * push
    return p

def skin_colour(theta, t, p):
    z = p.z
    face = math.exp(-((theta / 0.95) ** 4)) * math.exp(-(((z - 1.22) / 0.46) ** 4))
    col = mix(P["skin"], P["light"], face * 0.9)
    col = mix(col, P["dark"], smooth(0.0, 1.0, math.cos(4 * theta)) * 0.45 * (1 - face))
    speck = math.sin(23 * theta + 7 * math.sin(9 * z)) * math.sin(29 * z + 3 * math.sin(5 * theta))
    col = mix(col, P["dark"], smooth(0.55, 0.95, speck) * 0.6 * (1 - 0.8 * face))
    col = mix(col, P["dark"], smooth(0.75, 0.3, z) * 0.55)
    col = mix(col, P["dark"], smooth(1.64, 1.75, z) * 0.8)        # the dish the bud sits in
    for s in (-1, 1):
        d = ((p.x - s * 0.37) / 0.11) ** 2 + ((p.z - 1.025) / 0.07) ** 2
        if p.y < 0: col = mix(col, P["blush"], math.exp(-d) * 0.85)
    return col

def clove_body():
    SEG, RING = 104, 96
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            verts.append(p); cols.append(skin_colour(th, t, p)); grp.append(body_weights(p.z))
    make("pod", verts, grid_faces(RING + 1, SEG, True), cols, grp)
    # the crown: four flat, straight, pointed sepals (leaf-shaped, not curled) that start above the hat line and open
    # up and out like a star-shaped cup. The back pair is taller, so all four points show from the front.
    for k, (th, tall) in enumerate(((-1.05, 0.0), (1.05, 0.0), (-2.55, 0.13), (2.55, 0.13))):
        o = Vector((math.sin(th), -math.cos(th), 0)); side = Vector((math.cos(th), math.sin(th), 0))
        a, b, c = o * 0.27 + Vector((0, 0, 1.66)), o * 0.55 + Vector((0, 0, 1.775 + tall * 0.4)), o * 0.70 + Vector((0, 0, 2.04 + tall))
        N, SEG = 18, 16
        verts, cols, grp = [], [], []
        for i in range(N + 1):
            t = i / N
            q = a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t * t
            d = ((b - a) * (1 - t) + (c - b) * t).normalized()
            n = d.cross(side).normalized()
            w = 0.190 * (1 - t ** 1.6) + 0.008                  # broad at the root, a sharp point
            h = 0.080 * (1 - t) ** 0.6 + 0.008
            col = mix(mix(SEPAL_D, SEPAL, smooth(0.0, 0.5, t)), P["tip"], smooth(0.68, 0.90, t))
            for m in range(SEG):
                an = 2 * math.pi * m / SEG
                verts.append(q + side * (w * math.cos(an)) + n * (h * math.sin(an)))
                cols.append(col); grp.append(body_weights(1.7))
        faces = grid_faces(N + 1, SEG, True)
        faces += [tuple(range(SEG))[::-1], tuple(range(N * SEG, (N + 1) * SEG))]
        make("sepal%d" % k, verts, faces, cols, grp)

def clove_top():
    # the bud: four petals folded into a small ball, creased where they meet
    centre, R = Vector((0, 0, 1.945)), 0.285
    JOINTS["tuft1"] = Vector((0, 0, 1.74)); JOINTS["tuft2"] = Vector((0, 0, 2.10))
    SEG, RING = 64, 32
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        ph = -math.pi / 2 + math.pi * i / RING
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            seam = math.exp(-((math.cos(2 * th) / 0.17) ** 2)) * smooth(-0.3, 0.3, ph)
            r = R * (1 - 0.07 * seam)
            verts.append(centre + Vector((r * math.cos(ph) * math.sin(th), -r * math.cos(ph) * math.cos(th), 0.94 * r * math.sin(ph))))
            col = mix(BUD, BUD_L, smooth(0.1, 1.1, ph))
            col = mix(col, BUD_D, seam * 0.9)
            cols.append(mix(col, BUD_D, smooth(-0.35, -1.2, ph)))
            grp.append({"tuft1": 1})
    make("bud", verts, grid_faces(RING + 1, SEG, True), cols, grp)
    ellipsoid("knob", centre + Vector((0, 0, 0.268)), (0.050, 0.050, 0.038), BUD_L, {"tuft2": 1}, 12, 9)

BODY_SHAPE = clove_body
TOPPER = clove_top
ARM_X = 0.41
