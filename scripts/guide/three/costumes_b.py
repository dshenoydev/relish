# Interest costumes: reading, gaming, football. Exec'd by costumes.py (inside build_body.py).
# None of the three is a hat: the headset arches over the crown and the stalk or topper stays, poking past the band.

_LIMBS = ("armm", "shoulder", "palm", "thumb", "legg", "shoe", "lid", "brow")
_pts_cache = []

def _body_pts():
    """The body as really built (not the smooth hull), without limbs: for things that wrap right round it."""
    if not _pts_cache:
        for group in ("skin", "eye"):
            for ob in parts.get(group, []):
                if not ob.name.startswith(_LIMBS):
                    _pts_cache.extend(v.co.copy() for v in ob.data.vertices)
    return _pts_cache

def _slab(name, corner, colour, weight, nu=2, nv=2):
    """A thin closed solid from corner(u, v, side): u, v in 0..1, side 0 = front, 1 = back. Every face points outwards."""
    verts = [corner(j / (nu - 1), i / (nv - 1), k) for k in (0, 1) for i in range(nv) for j in range(nu)]
    at_ = lambda k, i, j: k * nv * nu + i * nu + j
    # the outline of the sheet, anticlockwise in (u, v)
    edge = [(0, j) for j in range(nu)] + [(i, nu - 1) for i in range(1, nv)] + \
           [(nv - 1, j) for j in range(nu - 2, -1, -1)] + [(i, 0) for i in range(nv - 2, 0, -1)]
    faces = []
    for i in range(nv - 1):
        for j in range(nu - 1):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            faces.append(tuple(at_(1, *c) for c in q))
            faces.append(tuple(at_(0, *c) for c in reversed(q)))
    for n, c in enumerate(edge):
        d = edge[(n + 1) % len(edge)]
        faces.append((at_(0, *c), at_(0, *d), at_(1, *d), at_(1, *c)))
    # wind them outwards here (some slabs are mirrored, so go by the signed volume)
    mid = sum(verts, Vector()) / len(verts)
    vol = sum((verts[f[0]] - mid).dot((verts[f[i]] - mid).cross(verts[f[i + 1]] - mid)) for f in faces for i in (1, 2))
    if vol < 0: faces = [f[::-1] for f in faces]
    ob = make(name, verts, faces, [colour] * len(verts), [weight] * len(verts))
    for f in ob.data.polygons: f.use_smooth = False      # hard edges

def reading():
    frame = lin("#27386b")
    w = {"body": 1}
    # round spectacles, just in front of the lids
    y = min(eyes["L"].y, eyes["R"].y) - EYE_R * 1.10 - 0.018
    for S, s in (("L", -1), ("R", 1)):
        ex, ez = eyes[S].x, eyes[S].z
        r = min(EYE_R * 1.09, abs(ex) - 0.022)
        ring("spec" + S, (ex, y, ez), r, r, 0.024, frame, N=36, seg=8)
        side = at(s * 1.3, ez + 0.03, 0.02)
        tube("temple" + S, [Vector((ex + s * r, y, ez + 0.03)), Vector(((ex + s * r + side.x) / 2, (y + side.y) / 2 - 0.05, ez + 0.045)), side],
             lambda t: 0.019, frame, lambda t: w, 7, True, 12)
    gap = eyes["R"].x - min(EYE_R * 1.09, eyes["R"].x - 0.022)
    tube("bridge", [Vector((-gap, y, EYE_Z + 0.04)), Vector((0, y - 0.012, EYE_Z + 0.075)), Vector((gap, y, EYE_Z + 0.04))],
         lambda t: 0.018, frame, lambda t: w, 7, True, 8)

    # an open book held up in one hand, facing the reader
    hc = JOINTS["palm_R"]
    hw = {"hand_R": 1}
    R = Matrix.Rotation(-0.10, 3, "Z") @ Matrix.Rotation(-0.24, 3, "X") @ Matrix.Rotation(0.08, 3, "Y")
    o = hc + Vector((-0.10, -0.15, 0.13))
    W, H = 0.29, 0.37
    def P3(x, yy, z): return o + R @ Vector((x, yy, z))
    def bend(u): return -0.075 * u + 0.038 * math.sin(math.pi * u)        # the two halves open towards the reader
    for s in (-1, 1):
        _slab("cover%d" % (s + 1), lambda u, v, k: P3(s * u * (W + 0.036), bend(u) * 0.8 + 0.030 + 0.026 * k, (v - 0.5) * (H + 0.072)),
              lin("#c8423a"), hw, 5, 2)
        _slab("page%d" % (s + 1), lambda u, v, k: P3(s * u * W, bend(u) * 1.0 - 0.022 + 0.05 * k, (v - 0.5) * H + 0.012 * math.sin(math.pi * u)),
              lin("#fffdf2"), hw, 6, 2)
        for i in range(4):
            z = 0.102 - i * 0.064
            x1 = 0.86 if i < 3 else 0.55
            _slab("line%d_%d" % (s + 1, i),
                  lambda u, v, k: P3(s * (0.16 + (x1 - 0.16) * u) * W, bend(0.16 + (x1 - 0.16) * u) - 0.029 + 0.006 * k,
                                     z + (v - 0.5) * 0.026 + 0.012 * math.sin(math.pi * (0.16 + (x1 - 0.16) * u))),
                  lin("#7d7468"), hw, 4, 2)
    _slab("spine", lambda u, v, k: P3((u - 0.5) * 0.022, -0.030 + 0.02 * k, (v - 0.5) * H), lin("#c9b99a"), hw)
    _slab("ribbon", lambda u, v, k: P3((u - 0.5) * 0.038 + 0.02, -0.035 + 0.008 * k, -H / 2 - 0.10 + 0.13 * v + (0.028 * (1 - abs(2 * u - 1)) if v == 0 else 0)),
          lin("#f2b21f"), hw, 3, 2)

def gaming():
    shell, accent, pad = lin("#343247"), lin("#35d3c0"), lin("#7b5cd6")
    pts = _body_pts()
    zc = EYE_Z - 0.04
    def side_x(s):
        return max([s * p.x for p in pts if abs(p.z - zc) < 0.09 and abs(p.y) < 0.24] or [P["rx"]])
    apex = max(p.z for p in pts if abs(p.x) < 0.45 and abs(p.y) < 0.3) + 0.065
    xs = {s: side_x(s) for s in (-1, 1)}
    z0 = zc + 0.12
    path = []
    for i in range(15):
        q = -1 + i / 7
        side = xs[1] if q > 0 else xs[-1]
        x = (side + 0.055) * math.copysign(abs(math.sin(q * math.pi / 2)) ** 0.85, q)
        path.append(Vector((x, 0, z0 + (apex - z0) * max(0.0, math.cos(q * math.pi / 2)) ** 0.6)))
    bw = lambda t: {"body": 1}
    bandw = lambda t: body_weights(P["cz"] + P["hz"] * math.sin(math.pi * t))
    tube("hband", path, lambda t: 0.042, shell, bandw, 10, True, 40)
    tube("hpad", path[4:-4], lambda t: 0.057, accent, lambda t: body_weights(P["cz"] + P["hz"]), 10, True, 16)
    for s in (-1, 1):
        x = xs[s] + 0.045
        R = Matrix.Rotation(-s * 0.40, 3, "Z")                 # turned a little to the reader, so the cup shows
        c = Vector((s * x, -0.03, zc))
        ellipsoid("cup%d" % (s + 1), c, (0.092, 0.165, 0.200), shell, {"body": 1}, 18, 12, "skin", R)
        o = c + R @ Vector((s * 0.068, 0, 0))
        ellipsoid("cupface%d" % (s + 1), o, (0.050, 0.112, 0.140), accent, {"body": 1}, 16, 8, "skin", R)
        ellipsoid("cupdot%d" % (s + 1), o + R @ Vector((s * 0.040, 0, 0)), (0.022, 0.048, 0.060), pad, {"body": 1}, 10, 6, "skin", R)
    # the microphone, round to the corner of the mouth
    tip = Vector((-0.34, front_y(-0.34, 0.93) - 0.085, 0.93))
    start = Vector((-(xs[-1] + 0.04), -0.10, zc - 0.13))
    mid = Vector((-(xs[-1] * 0.5 + 0.30), min(front_y(-min(xs[-1] * 0.8, 0.5), 0.98) - 0.13, tip.y), 0.95))
    tube("boom", [start, mid, tip], lambda t: 0.018, shell, bw, 7, True, 16)
    ellipsoid("mic", tip, (0.062, 0.045, 0.045), accent, {"body": 1}, 12, 8)

    # a chunky controller in the other hand
    hc = JOINTS["palm_R"]
    w = {"hand_R": 1}
    R = Matrix.Rotation(-0.22, 3, "Z") @ Matrix.Rotation(-0.30, 3, "X") @ Matrix.Rotation(-0.16, 3, "Y")
    o = hc + Vector((-0.02, -0.12, 0.085))
    def P3(x, y, z): return o + R @ Vector((x, y, z))
    ellipsoid("padmid", o, (0.185, 0.066, 0.108), pad, w, 20, 12, "skin", R)
    for s in (-1, 1):
        ellipsoid("grip%d" % (s + 1), P3(s * 0.145, 0.004, -0.050), (0.095, 0.064, 0.135), pad, w, 16, 10, "skin",
                  R @ Matrix.Rotation(-s * 0.45, 3, "Y"))
    for name, size in (("dpadh", (0.064, 0.016, 0.023)), ("dpadv", (0.023, 0.016, 0.064))):
        _slab(name, lambda u, v, k: P3(-0.108 + (2 * u - 1) * size[0], -0.082 + 0.03 * k, 0.012 + (2 * v - 1) * size[2]), lin("#f4f2ea"), w)
    for i, (dx, dz, col) in enumerate(((0, 0.047, "#f2c230"), (0.047, 0, "#f0503c"), (0, -0.047, "#35d3c0"), (-0.047, 0, "#5aa7ff"))):
        ellipsoid("btn%d" % i, P3(0.112 + dx, -0.064, 0.012 + dz), (0.024, 0.022, 0.024), lin(col), w, 10, 6, "skin", R)
    for s in (-1, 1):
        ellipsoid("stick%d" % (s + 1), P3(s * 0.038, -0.066, -0.050), (0.030, 0.024, 0.030), shell, w, 10, 6, "skin", R)

def football():
    a, b, trim = lin("#2457d6"), lin("#ffc21f"), lin("#fbf8ee")
    pts = _body_pts()
    low = max(0.43, min(p.z for p in pts) + 0.05)
    high = 1.04
    LEVELS, ROWS, COLS = 11, 9, 64
    dirs = [(2 * math.pi * k / 40) for k in range(40)]
    levels = []
    for i in range(LEVELS):
        z = low + (high - low) * i / (LEVELS - 1)
        sl = [p for p in pts if abs(p.z - z) < 0.045]
        if not sl: sl = [at(q, z) for q in dirs]
        cy = (min(p.y for p in sl) + max(p.y for p in sl)) / 2
        levels.append((cy, [max(p.x * math.sin(q) - (p.y - cy) * math.cos(q) for p in sl) for q in dirs]))
    def top(th):
        # a V neck under the chin, rising to shoulders at the arms
        q = abs(math.atan2(math.sin(th), math.cos(th)))
        return 0.705 + 0.120 * min(1.0, q / 0.40) + 0.20 * smooth(0.55, 1.35, q)
    def point(z, th, off):
        u = max(0.0, min(0.999, (z - low) / (high - low))) * (LEVELS - 1)
        i, f = int(u), u - int(u)
        def rad(cy, sup):
            return min(h / math.cos(th - q) for q, h in zip(dirs, sup) if math.cos(th - q) > 0.35), cy
        r0, c0 = rad(*levels[i]); r1, c1 = rad(*levels[i + 1])
        r = r0 + (r1 - r0) * f + off
        return Vector((r * math.sin(th), c0 + (c1 - c0) * f - r * math.cos(th), z))
    # one closed shell (outside up, inside back down), so its faces all point outwards
    rows = [(i / (ROWS - 1), 0.030) for i in range(ROWS)] + [(i / (ROWS - 1), 0.004) for i in range(ROWS - 1, -1, -1)]
    verts = []
    for k, off in rows:
        for j in range(COLS):
            th = 2 * math.pi * j / COLS - math.pi
            verts.append(point(low + (top(th) - low) * k, th, off))
    faces = grid_faces(len(rows), COLS, True)
    last = (len(rows) - 1) * COLS
    faces += [(last + j, last + (j + 1) % COLS, (j + 1) % COLS, j) for j in range(COLS)]
    make("shirt", verts, faces, [a] * len(verts), [body_weights(v.z) for v in verts])
    def rim(name, zf, th0, th1, thick, colour, off, N):
        ang = [th0 + (th1 - th0) * j / 48 for j in range(49)]
        loop = [point(zf(th), th, off) for th in ang]
        tube(name, loop, lambda t: thick, colour, lambda t: body_weights(zf(th0 + (th1 - th0) * t)), 8, th1 - th0 < 6, N)
    rim("hem", lambda th: low, -math.pi, math.pi, 0.026, trim, 0.026, 96)
    rim("neckrim", top, -math.pi, math.pi, 0.022, a, 0.020, 96)
    rim("collar", top, -0.52, 0.52, 0.032, trim, 0.038, 32)
    # a big shirt number on the front, laid on the cloth
    def on_front(x, z):
        th = 0.0
        for _ in range(6):
            p = point(z, th, 0.044)
            th += (x - p.x) / max(0.3, math.hypot(p.x, p.y))
        return point(z, th, 0.040)
    z1, z0 = 0.625, low + 0.040
    seven = [(-0.085, z1), (0.0, z1), (0.085, z1), (0.042, (z0 + z1) / 2 + 0.012), (-0.004, z0)]
    for name, path in (("num1", seven[:3]), ("num2", seven[2:])):
        tube(name, [on_front(x, z) for x, z in path], lambda t: 0.028, trim, lambda t: body_weights((z0 + z1) / 2), 8, True, 14)
    # short sleeves, standing proud of the arms
    for S in "LR":
        sh, el = JOINTS["arm_" + S], JOINTS["fore_" + S]
        d = (el - sh).normalized()
        w = {"arm_" + S: 1}
        tube("sleeve" + S, [sh - d * 0.05, sh + d * 0.10, sh + d * 0.235], lambda t: 0.142 - 0.030 * t, a, lambda t, w=w: w, 14, True, 8)
        tube("sleevetrim" + S, [sh + d * 0.210, sh + d * 0.262], lambda t: 0.120, trim, lambda t, w=w: w, 14, True, 2)
    band("fbband", BRIM + 0.035, 0.052, 0.026, lambda th: a if abs(math.sin(th * 8)) > 0.35 else trim)

    # boots with studs
    for S, s in (("L", -1), ("R", 1)):
        c = JOINTS["foot_" + S] + Vector((s * 0.02, -0.075, -0.012))
        w = {"foot_" + S: 1}
        ellipsoid("boot" + S, c, (0.148, 0.210, 0.094), lambda v: trim if abs(v.y + 0.02) < 0.035 and v.z > 0 else lin("#2b2a36"), w, 18, 10)
        ellipsoid("toe" + S, c + Vector((0, -0.150, 0.004)), (0.096, 0.070, 0.064), b, w, 10, 6)
        for n, (dx, dy) in enumerate(((-0.08, -0.11), (0.08, -0.11), (-0.08, 0.09), (0.08, 0.09))):
            ellipsoid("stud%s%d" % (S, n), c + Vector((dx, dy, -0.077)), (0.028, 0.028, 0.030), trim, w, 6, 3)

    # a ball resting on one hand
    hc = JOINTS["palm_R"]
    w = {"hand_R": 1}
    r = 0.205
    o = hc + Vector((0.0, -0.085, 0.175))
    ellipsoid("ball", o, (r, r, r), trim, w, 20, 14)
    g = (1 + 5 ** 0.5) / 2
    ico = [Vector(v).normalized() for s in (-1, 1) for t in (-g, g) for v in ((0, s, t), (s, t, 0), (t, 0, s))]
    turn = ico[0].rotation_difference(Vector((-0.12, -1, 0.18)).normalized()).to_matrix()   # one patch faces the reader
    for n, d in enumerate(ico):
        d = turn @ d
        e = d.orthogonal().normalized(); f = d.cross(e)
        near = min((turn @ q for q in ico if (turn @ q - d).length > 0.1), key=lambda q: (q - d).length)
        start = math.atan2(near.dot(f), near.dot(e))
        verts = [o + d * (r + 0.007)]
        for ang in (0.20, 0.375):
            for j in range(10):
                q = start + 2 * math.pi * j / 10
                corner = 1.0 if j % 2 == 0 else math.cos(math.pi / 5)
                t = ang * corner
                verts.append(o + (d * math.cos(t) + (e * math.cos(q) + f * math.sin(q)) * math.sin(t)) * (r + 0.006))
        faces = [(0, 1 + j, 1 + (j + 1) % 10) for j in range(10)] + grid_faces(2, 10, True, 1)
        make("patch%d" % n, verts, faces, [lin("#26262e")] * len(verts), [w] * len(verts))

COSTUME_BUILDERS.update(reading=reading, gaming=gaming, football=football)
