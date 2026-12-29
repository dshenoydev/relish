# Dried red chilli: broad wrinkled shoulders narrowing to a curled tip, with an olive cap and a bent stalk.
# Exec'd inside build_body.py.
P = dict(
    cz=1.06, hz=0.84, rx=0.59, ry=0.51,
    skin=lin("#c4301f"), light=lin("#e85234"), dark=lin("#951a14"), deep=lin("#66100e"), tip=lin("#a39440"),
    blush=lin("#ff9c8c"), brow=lin("#4c0b08"), limb=lin("#b92a1c"), foot=lin("#8a1b14"), lid=lin("#d23a26"),
)
STALK, STALK_D = lin("#7f8c32"), lin("#55621f")

# half width against height
PROF = [(0.22, 0.0), (0.245, 0.15), (0.33, 0.265), (0.50, 0.350), (0.72, 0.430), (0.96, 0.505), (1.22, 0.570),
        (1.48, 0.598), (1.68, 0.555), (1.80, 0.455), (1.87, 0.290), (1.895, 0.13), (1.90, 0.0)]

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

def bend(z):
    return 0.045 * smooth(0.85, 0.25, z)        # the lower half leans to one side

def calm(theta, z):
    """1 on the face, 0 elsewhere: wrinkles stay off the eyes and mouth."""
    return math.exp(-((theta / 0.82) ** 4)) * math.exp(-(((z - 1.2) / 0.42) ** 4))

def creases(theta, z):
    a = (1 - abs(math.sin(3.5 * theta + 0.9 * math.sin(4.1 * z) + 0.35))) ** 5
    b = (1 - abs(math.sin(6.5 * theta - 1.3 * math.sin(6.3 * z + 1.0) + 2.0))) ** 5
    c = (1 - abs(math.sin(10.0 * z + 2.2 * math.sin(2.0 * theta + 0.6)))) ** 7 * (0.5 + 0.5 * math.sin(3 * theta + 2 * z))
    return a, b, c

def radius(theta, t):
    z = P["cz"] + P["hz"] * t
    a, b, c = creases(theta, z)
    k = 1 - 0.93 * calm(theta, z)
    return width(z) / P["rx"] * (1 + k * (0.032 - 0.080 * a - 0.048 * b - 0.062 * c))

def surf(theta, t, push=0.0):
    z = P["cz"] + P["hz"] * t
    r = radius(theta, t)
    p = Vector((bend(z) + P["rx"] * r * math.sin(theta), -P["ry"] * r * math.cos(theta), z))
    if push:
        dr = (width(min(z + 0.02, 1.89)) - width(max(z - 0.02, 0.23))) / 0.04
        n = Vector((math.sin(theta) / P["rx"], -math.cos(theta) / P["ry"], 0.0)).normalized()
        p += Vector((n.x, n.y, max(-1.6, min(1.6, -dr)))).normalized() * push
    return p

def skin_colour(theta, t, p):
    z = p.z
    a, b, c = creases(theta, z)
    f = calm(theta, z); k = 1 - 0.9 * f
    col = mix(P["skin"], P["light"], f * 0.55)
    col = mix(col, P["dark"], min(1.0, a * 1.3) * k)
    col = mix(col, P["dark"], b * 0.8 * k)
    col = mix(col, P["deep"], (a ** 2) * 0.7 * k + c * 0.55 * k)
    col = mix(col, P["dark"], smooth(0.75, 0.3, z) * 0.6)
    sheen = math.exp(-(((theta + 0.85) / 0.22) ** 2)) * math.exp(-(((z - 1.4) / 0.28) ** 2))   # waxy shine
    col = mix(col, lin("#ff9a6e"), sheen * 0.65)
    for s in (-1, 1):
        d = ((p.x - s * 0.385) / 0.11) ** 2 + ((p.z - 1.025) / 0.07) ** 2
        if p.y < 0: col = mix(col, P["blush"], math.exp(-d) * 0.95)
    return col

def chilli_body():
    SEG, RING = 120, 70
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t)
            verts.append(p); cols.append(skin_colour(th, t, p)); grp.append(body_weights(p.z))
    make("pod", verts, grid_faces(RING + 1, SEG, True), cols, grp)
    # the tip: out of the bottom, behind the right foot, and curling up
    pts = [Vector(v) for v in ((0.075, 0.02, 0.37), (0.17, 0.06, 0.25), (0.33, 0.09, 0.21), (0.49, 0.09, 0.27),
                               (0.55, 0.08, 0.40), (0.50, 0.07, 0.48), (0.445, 0.07, 0.44))]
    tube("tail", pts, lambda t: 0.135 * (1 - t) ** 0.9 + 0.020, lambda t: mix(P["dark"], P["skin"], smooth(0.2, 0.8, t)),
         lambda t: {"hips": 1}, 14, N=36)
    ellipsoid("tailtip", pts[-1], (0.021, 0.021, 0.021), P["skin"], {"hips": 1}, 10, 8)

def chilli_top():
    # the dried cap: a five-pointed olive star hugging the shoulders
    SEG, RING = 90, 10
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        k = i / RING
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            low = 1.785 - 0.135 * max(0.0, math.cos(5 * th)) ** 3
            z = low + (1.898 - low) * k
            p = surf(th, (z - P["cz"]) / P["hz"], 0.020 * (1 - 0.3 * k))
            p.z += 0.012 * k
            verts.append(p); cols.append(mix(STALK, STALK_D, smooth(0.35, 0.0, k) * 0.8)); grp.append({"top": 1})
    make("cap", verts, grid_faces(RING + 1, SEG, True), cols, grp)
    base = Vector((0, 0, 1.875))
    pts = [base, base + Vector((0.0, 0, 0.11)), base + Vector((0.045, -0.01, 0.21)), base + Vector((0.135, -0.02, 0.265)),
           base + Vector((0.215, -0.02, 0.245))]
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = base + Vector((0.03, -0.01, 0.18))
    w = lambda t: {"tuft1": 1 - smooth(0.3, 0.7, t), "tuft2": smooth(0.3, 0.7, t)}
    tube("stalk", pts, lambda t: 0.090 - 0.075 * min(t, 0.45) + 0.010 * smooth(0.8, 1.0, t),
         lambda t: mix(STALK_D, STALK, smooth(0.0, 0.5, t)), w, 12, N=20)
    d = (pts[-1] - pts[-2]).normalized()
    R = d.to_track_quat("Z", "Y").to_matrix()
    ellipsoid("cut", pts[-1], (0.066, 0.066, 0.030), lin("#d2c277"), {"tuft2": 1}, 14, 8, "skin", R)

BODY_SHAPE = chilli_body
TOPPER = chilli_top
ARM_X = 0.455
