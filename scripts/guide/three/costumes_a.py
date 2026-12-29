# Interest costumes: dancing, music, gardening. Exec'd by costumes.py (helpers and JOINTS come from there).
# Hats (hide the stalk or curls): music (the headband goes over the crown), gardening (straw hat). Dancing is not.

def _a_flower(name, centre, normal, r, petal, heart, weight, petals=5):
    n = Vector(normal).normalized()
    F = n.to_track_quat("Z", "Y").to_matrix()
    c = Vector(centre)
    for k in range(petals):
        a = 2 * math.pi * k / petals + math.pi / 2
        ellipsoid("%sp%d" % (name, k), c + F @ Vector((r * 0.62 * math.cos(a), r * 0.62 * math.sin(a), 0)),
                  (r * 0.56, r * 0.46, r * 0.24), petal, weight, 8, 5, "skin", F @ Matrix.Rotation(a, 3, "Z"))
    ellipsoid(name + "c", c + n * r * 0.18, (r * 0.36, r * 0.36, r * 0.26), heart, weight, 10, 6, "skin", F)

def _a_strip(name, pts, half, colour, weight):
    """A flat ribbon along pts, facing the reader, with a little thickness."""
    verts, cols = [], []
    for i, p in enumerate(pts):
        u = i / (len(pts) - 1)
        d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]
        side = Vector((-d.z, 0, d.x)).normalized() * half(u)
        for off, y in ((side, 0), (Vector(), -0.010), (-side, 0), (Vector(), 0.010)):
            verts.append(p + off + Vector((0, y, 0))); cols.append(colour(u))
    faces = grid_faces(len(pts), 4, True) + [(3, 2, 1, 0), tuple(range(4 * len(pts) - 4, 4 * len(pts)))]
    make(name, verts, faces, cols, [weight] * len(verts))

def dancing():
    # a twirly two-layer tutu, a blossom tucked by one brow, and a ribbon wand
    z0 = 0.62
    for name, drop, out, lift, c_in, c_out in (("tutulow", 0.20, 0.235, 0.0, lin("#8a45c4"), lin("#b672e6")),
                                               ("tututop", 0.10, 0.195, 0.022, lin("#d957a8"), lin("#ffa6d8"))):
        verts, cols, grp = [], [], []
        seg, n = 84, 4
        for i in range(n + 1):
            k = i / n
            for j in range(seg):
                th = 2 * math.pi * j / seg - math.pi
                pleat = math.cos(14 * th + (0 if lift == 0 else math.pi))
                p = at(th, z0, 0.015 + lift * 0.6)
                w = out * k * (1 + 0.10 * pleat * k)
                v = Vector((p.x + w * math.sin(th), p.y - w * math.cos(th),
                            z0 + lift - drop * k ** 1.5 + 0.030 * pleat * k))
                verts.append(v); cols.append(mix(mix(c_in, c_out, k), (1, 1, 1), 0.18 * max(0, pleat) * k)); grp.append(body_weights(z0))
        make(name, verts, grid_faces(n + 1, seg, True), cols, grp)
    band("sash", z0 + 0.035, 0.035, 0.040, lambda th: lin("#ffd34d"))
    y = front_y(0, z0 + 0.035) - 0.07
    for s in (-1, 1):
        ellipsoid("bow%d" % (s + 1), (s * 0.062, y, z0 + 0.04), (0.066, 0.028, 0.042), lin("#ffd34d"), body_weights(z0), 10, 7,
                  "skin", Matrix.Rotation(-s * 0.4, 3, "Y"))
    ellipsoid("knot", (0, y - 0.012, z0 + 0.035), (0.032, 0.028, 0.032), lin("#e8a91c"), body_weights(z0), 10, 7)
    # the blossom, with two leaves
    fz = BRIM + 0.045
    p = at(-0.72, fz, 0.075)
    for k, (dx, dz, a) in enumerate(((-0.13, -0.035, 0.35), (0.11, 0.055, 0.55))):
        ellipsoid("fleaf%d" % k, p + Vector((dx, 0.035, dz)), (0.095, 0.022, 0.048), lin("#4f9a45"), body_weights(fz), 10, 7,
                  "skin", Matrix.Rotation(a if k == 0 else -a, 3, "Y"))
    _a_flower("rose", p, (-0.45, -0.85, 0.25), 0.155, lin("#ff5f8f"), lin("#ffd34d"), body_weights(fz))
    # ribbon wand in the reader's-right hand
    hc = JOINTS["palm_R"]
    w = {"hand_R": 1}
    up = Vector((0.45, -0.25, 0.86)).normalized()
    tube("wand", [hc - up * 0.08, hc + up * 0.23], lambda t: 0.020, lin("#f4f2ea"), lambda t: w, 8, True, 4)
    tip = hc + up * 0.23
    ellipsoid("wandtip", tip, (0.036, 0.036, 0.036), lin("#ffd34d"), w, 10, 7)
    pts = []
    for i in range(33):
        u = i / 32
        pts.append(tip + Vector((0.02 * u + 0.105 * math.sin(u * 2.7 * math.pi) * u ** 0.4, -0.03 * u, 0.55 * u)))
    _a_strip("streamer", pts, lambda u: 0.014 + 0.040 * math.sin(math.pi * min(u, 0.9)) ** 0.7,
             lambda u: mix(lin("#0fa6a0"), lin("#62e2d6"), 0.5 + 0.5 * math.sin(14 * u)), w)

def _a_uke():
    # across the belly, neck up towards the reader's left, on a woven strap
    wood, edge, neck, dark = lin("#e9a443"), lin("#fbe3b0"), lin("#8a4a22"), lin("#3a1c0e")
    y0 = min(front_y(x, z) for x in (-0.22, -0.08, 0.06, 0.18, 0.28) for z in (0.45, 0.55, 0.66)) - 0.062
    d = Vector((-0.88, 0, 0.475)).normalized()       # along the neck
    e = Vector((-d.z, 0, d.x))                       # across it
    o = Vector((0.17, y0, 0.47))                     # middle of the sound box
    wt = body_weights(0.55)
    def width(u):
        lo = max(0.0, 0.176 ** 2 - (u + 0.065) ** 2) ** 0.5
        hi = max(0.0, 0.128 ** 2 - (u - 0.125) ** 2) ** 0.5
        waist = 0.088 if -0.065 < u < 0.125 else 0.0
        return max(lo, hi, waist, 0.008)
    verts, cols = [], []
    seg, n = 18, 22
    u0, u1 = -0.239, 0.251
    for i in range(n + 1):
        u = u0 + (u1 - u0) * (0.5 - 0.5 * math.cos(math.pi * i / n))
        W = width(u)
        for j in range(seg):
            f = 2 * math.pi * j / seg
            c, s = math.cos(f), math.sin(f)
            cx = math.copysign(abs(c) ** 0.6, c)
            cy = math.copysign(abs(s) ** 0.35, s)
            verts.append(o + d * u + e * (W * cx) + Vector((0, 0.045 * cy, 0)))
            rim = abs(c) > 0.82 or i <= 1 or i >= n - 1
            cols.append(edge if rim else (wood if s < 0 else neck))
    make("ukebox", verts, grid_faces(n + 1, seg, True), cols, [wt] * len(verts))
    face = o + Vector((0, -0.047, 0))
    F = Matrix((d, e, d.cross(e))).transposed()
    ellipsoid("ukehole", face + d * 0.045, (0.054, 0.054, 0.009), dark, wt, 14, 6, "skin",
              Matrix((d, e, Vector((0, -1, 0)))).transposed())
    tube("ukebridge", [face - d * 0.125 - e * 0.06, face - d * 0.125 + e * 0.06], lambda t: 0.017, dark, lambda t: wt, 8, True, 4)
    n0, n1 = o + d * 0.20 + Vector((0, -0.022, 0)), o + d * 0.52 + Vector((0, -0.022, 0))
    tube("ukeneck", [n0, n1], lambda t: 0.038, neck, lambda t: wt, 10, True, 6)
    head = o + d * 0.575 + Vector((0, -0.022, 0))
    ellipsoid("ukehead", head, (0.075, 0.036, 0.062), wood, wt, 14, 9, "skin", F)
    for k, (a, b) in enumerate(((-0.028, -1), (0.028, -1), (-0.028, 1), (0.028, 1))):
        ellipsoid("peg%d" % k, head + d * a + e * (b * 0.070), (0.022, 0.022, 0.022), edge, wt, 8, 6)
    for k, s in enumerate((-0.018, 0.018)):
        tube("string%d" % k, [face - d * 0.125 + e * s, o + d * 0.21 + e * s + Vector((0, -0.066, 0)), n1 + e * s * 0.8 + Vector((0, -0.040, 0))],
             lambda t: 0.0055, WHITE, lambda t: wt, 5, False, 12)
    # the strap: from the headstock end, round the back, to the bottom of the sound box
    pts = [n0 + d * 0.22 + Vector((0, 0.04, 0)), at(-1.0, 0.84, 0.035), at(-1.9, 0.83, 0.035), at(-math.pi + 0.01, 0.70, 0.035),
           at(1.9, 0.52, 0.035), at(1.05, 0.40, 0.035), o - d * 0.17 + Vector((0, 0.035, 0))]
    tube("ukestrap", pts, lambda t: 0.028, lambda t: lin("#1f9e98") if int(t * 26) % 4 else lin("#f4f2ea"),
         lambda t: body_weights(0.65), 6, True, 40)

def music():
    shell, deep, soft, disc = lin("#e8473f"), lin("#b3302c"), lin("#33303a"), lin("#fbe9c8")
    z = 1.215
    sides = {}
    for s in (-1, 1):
        x = abs(at(s * math.pi / 2, z).x)
        c = Vector((s * (x + 0.062), -0.085, z))
        R = Matrix.Rotation(s * 0.55, 3, "Z")          # turned a little to the reader
        sides[s] = c
        ellipsoid("pad%d" % (s + 1), c + R @ Vector((-s * 0.048, 0, 0)), (0.064, 0.150, 0.188), soft, body_weights(z), 14, 9, "skin", R)
        ellipsoid("cup%d" % (s + 1), c + R @ Vector((s * 0.028, 0, 0)), (0.084, 0.132, 0.170), shell, body_weights(z), 16, 10, "skin", R)
        ellipsoid("disc%d" % (s + 1), c + R @ Vector((s * 0.108, 0, 0)), (0.020, 0.074, 0.096), disc, body_weights(z), 14, 8, "skin", R)
    # the band: a rounded arch from cup to cup, just clear of the body as built (_body_pts, in costumes_b.py)
    crown = max(p.z for p in _body_pts() if abs(p.x) < 0.45 and abs(p.y) < 0.3) + 0.065
    z0 = z + 0.13
    pts = []
    for i in range(15):
        q = -1 + i / 7
        x = (abs(sides[1 if q > 0 else -1].x) - 0.008) * math.copysign(abs(math.sin(q * math.pi / 2)) ** 0.85, q)
        pts.append(Vector((x, -0.085, z0 + (crown - z0) * max(0.0, math.cos(q * math.pi / 2)) ** 0.6)))
    tube("hpband", pts, lambda t: 0.040, lambda t: soft if 0.3 < t < 0.7 else deep, lambda t: body_weights(1.4 + 0.5 * math.sin(math.pi * t)), 8, True, 40)
    _a_uke()

def gardening():
    straw, straw2, shade = lin("#f0cd73"), lin("#d9aa48"), lin("#b8862f")
    weave = lambda k, th: straw2 if (int(k * 9) + int((th + math.pi) / (2 * math.pi) * 36)) % 2 else straw
    rise = TOP + 0.095 - BRIM
    def crown(k, th):
        p = at(th, BRIM, 0.060)
        a = k * math.pi / 2
        c = max(0.02, math.cos(a)) ** 0.55
        return Vector((p.x * c, p.y * c, BRIM + rise * math.sin(a) ** 0.85))
    lathe("straw", crown, weave, 44)
    def edge(th, k):
        p = at(th, BRIM, 0.045)
        front = max(0.0, math.cos(th))
        wide = 0.25 - 0.08 * front ** 2                              # shorter in front, clear of the eyes
        return Vector((p.x + wide * k * math.sin(th), p.y - wide * k * math.cos(th),
                       BRIM + 0.020 + (0.085 * front ** 2 - 0.095 * math.sin(th) ** 2 - 0.05 * max(0.0, -math.cos(th))) * k))
    seg, n = 48, 4
    # one closed solid (top out to the edge, underside back in), so its faces all point outwards
    rows = [(i / n, 0.016, None) for i in range(n + 1)] + [(i / n, -0.016, shade) for i in range(n, -1, -1)]
    verts, cols, grp = [], [], []
    for i, (k, dz, colour) in enumerate(rows):
        for j in range(seg):
            th = 2 * math.pi * j / seg - math.pi
            verts.append(edge(th, k) + Vector((0, 0, dz))); grp.append(body_weights(BRIM))
            cols.append(colour or (straw2 if (i + j // 2) % 2 else straw))
    faces = grid_faces(len(rows), seg, True)
    last = (len(rows) - 1) * seg
    faces += [(last + j, last + (j + 1) % seg, (j + 1) % seg, j) for j in range(seg)]
    make("sunbrim", verts, faces, cols, grp)
    tube("brimedge", [edge(2 * math.pi * j / 24 - math.pi, 1.0) for j in range(25)], lambda t: 0.028,
         lambda t: straw2 if int(t * 36) % 2 else straw, lambda t: body_weights(BRIM), 6, False, 48)
    # the ribbon round the crown (on the crown's own shape, so it is never buried in it)
    def ribbon(k, th):
        q = crown(0.04 + 0.22 * k, th)
        return q + Vector((math.sin(th), -math.cos(th), 0)) * 0.014
    lathe("hatribbon", ribbon, lin("#3f8f4f"), 44)
    p = at(-0.62, BRIM + 0.08, 0.125)
    _a_flower("daisy", p, (-0.35, -0.9, 0.25), 0.112, lin("#ffffff"), lin("#f7a91f"), body_weights(BRIM), 7)
    # a watering can in the reader's-right hand, hanging from its top handle
    can, can2, rim = lin("#2f9fc4"), lin("#1f7699"), lin("#bfeaf5")
    hc = JOINTS["palm_R"]
    w = {"hand_R": 1}
    c = hc + Vector((0.0, -0.075, -0.185))
    verts, cols = [], []
    seg = 28
    prof = ((-0.125, 0.02, can2), (-0.125, 0.112, can2), (-0.11, 0.125, can2), (-0.085, 0.124, can), (0.03, 0.115, can),
            (0.035, 0.119, rim), (0.065, 0.116, rim), (0.07, 0.108, can), (0.105, 0.098, can), (0.122, 0.070, can2), (0.126, 0.01, can2))
    for dz, r, col in prof:
        for j in range(seg):
            th = 2 * math.pi * j / seg
            verts.append(c + Vector((r * math.cos(th), r * 0.82 * math.sin(th), dz))); cols.append(col)
    make("can", verts, grid_faces(len(prof), seg, True), cols, [w] * len(verts))
    tube("canhandle", [c + Vector((-0.095, 0, 0.08)), c + Vector((-0.065, 0, 0.185)), c + Vector((0.01, 0, 0.21)), c + Vector((0.075, 0, 0.17)),
                       c + Vector((0.08, 0, 0.09))], lambda t: 0.022, can2, lambda t: w, 8, False, 20)
    end = c + Vector((0.235, -0.03, 0.135))
    tube("spout", [c + Vector((0.085, -0.008, -0.06)), c + Vector((0.165, -0.02, 0.03)), end], lambda t: 0.040 - 0.016 * t, can,
         lambda t: w, 10, True, 10)
    n = Vector((0.75, -0.1, 0.65)).normalized()
    F = n.to_track_quat("Z", "Y").to_matrix()
    ellipsoid("rose_head", end + n * 0.012, (0.062, 0.062, 0.032), rim, w, 16, 8, "skin", F)
    for k, (dx, dy, dz) in enumerate(((0.070, -0.015, 0.035), (0.095, 0.0, -0.040), (0.050, -0.01, -0.085))):
        ellipsoid("drop%d" % k, end + Vector((dx, dy, dz)), (0.019, 0.019, 0.029), lin("#6fd0ff"), w, 8, 6, "skin",
                  Matrix.Rotation(-0.6, 3, "Y"))

COSTUME_BUILDERS.update(dancing=dancing, music=music, gardening=gardening)
