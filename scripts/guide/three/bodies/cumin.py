# Cumin: a long, slim, ridged seed standing on end, slightly curved like a crescent, with the two little
# dried styles curling off its tip. Exec'd inside build_body.py (uses its helpers).
P = dict(
    cz=1.06, hz=0.88, rx=0.52, ry=0.47,
    skin=lin("#ab8a5c"), light=lin("#dfc795"), dark=lin("#77592f"), deep=lin("#452d14"), tip=lin("#846538"),
    blush=lin("#ee8468"), brow=lin("#3f280f"), limb=lin("#96784b"), foot=lin("#72552d"), lid=lin("#c7aa77"),
)
ARM_X = 0.47
RIBS = 5          # |sin(RIBS * theta)| gives 2 * RIBS ribs round the seed

def bend(t):
    """Sideways drift of the two ends; zero across the face."""
    return 0.17 * (max(0.0, t - 0.3) / 0.7) ** 2 + 0.07 * (max(0.0, -t - 0.4) / 0.6) ** 2

def facemask(theta, t):
    return math.exp(-((theta / 0.74) ** 4)) * math.exp(-(((t - 0.08) / 0.47) ** 4))

def radius(theta, t, ribbed=False):
    """The smooth hull (face parts and costumes sit on it); ribbed=True is the skin itself."""
    base = max(0.0, 1 - t * t) ** (0.56 if t < 0 else 0.66)
    if not ribbed: return base * 1.004
    rib = abs(math.sin(RIBS * theta)) ** 0.45 - 0.75
    ends = smooth(1.0, 0.8, abs(t))
    return base * (1 + rib * 0.13 * (1 - 0.93 * facemask(theta, t)) * ends)

def surf(theta, t, push=0.0, ribbed=False):
    r = radius(theta, t, ribbed)
    p = Vector((bend(t) + P["rx"] * r * math.sin(theta), -P["ry"] * r * math.cos(theta), P["cz"] + P["hz"] * t))
    if push:
        n = Vector((math.sin(theta) / P["rx"], -math.cos(theta) / P["ry"], 0.6 * t / P["hz"])).normalized()
        p += n * push
    return p

def skin_colour(theta, t, p):
    face = facemask(theta, t)
    g = abs(math.sin(RIBS * theta))
    c = mix(P["skin"], P["light"], smooth(0.8, 1.0, g) * 0.8)                    # pale crest of each rib
    c = mix(c, P["deep"], (1 - smooth(0.0, 0.42, g)) * 0.95 * (1 - 0.86 * face))  # dark groove between ribs
    h = math.sin(p.x * 91.7 + p.z * 47.3) * math.sin(p.y * 83.1 - p.z * 71.9)     # fine bristly flecks
    c = mix(c, P["dark"], smooth(0.35, 0.9, h) * 0.35 * (1 - face))
    c = mix(c, P["light"], face * 0.68)
    c = mix(c, P["dark"], smooth(-0.4, -1.0, t) * 0.75)
    c = mix(c, P["dark"], smooth(0.78, 1.0, t) * 0.8)
    for s in (-1, 1):
        d = ((p.x - s * 0.335) / 0.10) ** 2 + ((p.z - 1.03) / 0.07) ** 2
        if p.y < 0: c = mix(c, P["blush"], math.exp(-d) * 0.95)
    return c

def BODY_SHAPE():
    SEG, RING = 100, 56
    verts, cols, grp = [], [], []
    for i in range(RING + 1):
        t = -math.cos(math.pi * i / RING)
        for j in range(SEG):
            th = 2 * math.pi * j / SEG - math.pi
            p = surf(th, t, ribbed=True)
            verts.append(p); cols.append(skin_colour(th, t, p)); grp.append(body_weights(p.z))
    make("seed", verts, grid_faces(RING + 1, SEG, True), cols, grp)

def TOPPER():
    base = Vector((bend(1.0), 0, P["cz"] + P["hz"] - 0.05))
    node = base + Vector((0.025, 0, 0.11))
    JOINTS["tuft1"] = base; JOINTS["tuft2"] = node
    w1 = lambda t: {"tuft1": 1 - smooth(0.6, 1.0, t), "tuft2": smooth(0.6, 1.0, t)}
    tube("neck", [base, base + Vector((0.008, 0, 0.06)), node], lambda t: 0.052 - 0.012 * t,
         lambda t: mix(P["dark"], P["tip"], t), w1, 10, N=8)
    ellipsoid("knob", node, (0.050, 0.046, 0.036), P["tip"], {"tuft2": 1}, 12, 8)
    for s, reach, high in ((-1, 0.16, 0.19), (1, 0.13, 0.14)):   # two curls, one taller than the other
        pts = [node,
               node + Vector((s * reach * 0.25, 0, high * 0.7)),
               node + Vector((s * reach * 0.8, -0.01, high)),
               node + Vector((s * reach * 1.15, -0.015, high * 0.68)),
               node + Vector((s * reach * 0.88, -0.02, high * 0.50))]
        tube("style%d" % (s + 1), pts, lambda t: 0.031 - 0.012 * t, lambda t: mix(P["tip"], P["light"], t),
             lambda t: {"tuft2": 1}, 8, N=18)
        ellipsoid("styleend%d" % (s + 1), pts[-1], (0.030, 0.030, 0.030), P["light"], {"tuft2": 1}, 10, 8)
