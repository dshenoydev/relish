# The six costumes, as separate parts on the same skeleton (objects c_<name> in the body's file, hidden until worn).
# Exec'd by build_body.py, so it shares its shape functions and mesh helpers. No brands, badges or team colours.
RED, WHITE, DARK = lin("#cc3628"), lin("#f4f2ea"), lin("#26262a")
GREEN = lin("#2f6b46")
BLUE, BLUE2, YELLOW = lin("#2a6fdb"), lin("#1c56ac"), lin("#f2c230")
TOP = P["cz"] + P["hz"]
BRIM = 1.615          # hats and headbands start here: just above the highest the brows go

def at(theta, z, off=0.0):
    return surf(theta, max(-0.99, min(0.99, (z - P["cz"]) / P["hz"])), off)

def lathe(name, rows, colour, seg=56):
    """rows(k, theta) -> point, k in 0..1; colour(k, theta)."""
    n = 10
    verts, cols, grp = [], [], []
    for i in range(n + 1):
        for j in range(seg):
            th = 2 * math.pi * j / seg - math.pi
            v = rows(i / n, th)
            verts.append(v); cols.append(colour(i / n, th) if callable(colour) else colour); grp.append(body_weights(v.z))
    make(name, verts, grid_faces(n + 1, seg, True), cols, grp)

def band(name, z, half, off, colour):
    lathe(name, lambda k, th: at(th, z - half + 2 * half * k, off + 0.016 * math.sin(math.pi * k)), lambda k, th: colour(th))

def dome(name, z0, off, colour):
    rise = TOP - z0 + 0.075
    def rows(k, th):
        p0 = at(th, z0, off)
        a = k * math.pi / 2
        c = max(0.02, math.cos(a)) ** 0.7
        return Vector((p0.x * c, p0.y * c, z0 + rise * math.sin(a)))
    lathe(name, rows, colour)

def ring(name, centre, rx, rz, thick, colour, flat=False, N=40, seg=10):
    pts = []
    for i in range(17):
        a = 2 * math.pi * i / 16
        v = Vector((rx * math.cos(a), 0, rz * math.sin(a))) if not flat else Vector((rx * math.cos(a), rz * math.sin(a), 0))
        pts.append(Vector(centre) + v)
    tube(name, pts, lambda t: thick, colour, lambda t, z=centre[2]: body_weights(z), seg, False, N)

def topper():
    """Hats hide the stalk or the curls."""
    (TOPPER or (scrolls if QUILL else tuft))()

def boxing():
    for S, s in (("L", -1), ("R", 1)):
        wr, hc = JOINTS["hand_" + S], JOINTS["palm_" + S]
        d = (hc - wr).normalized()
        R = d.to_track_quat("Z", "Y").to_matrix()
        w = {"hand_" + S: 1}
        ellipsoid("glove" + S, hc + d * 0.025, (0.150, 0.128, 0.162), RED, w, 20, 14, "skin", R)
        ellipsoid("gthumb" + S, hc + Vector((-s * 0.105, -0.075, 0.02)), (0.055, 0.055, 0.082), RED, w, 12, 9, "skin",
                  Matrix.Rotation(s * -0.7, 3, "Y"))
        ellipsoid("cuff" + S, wr + d * -0.005, (0.098, 0.098, 0.052), WHITE, w, 16, 8, "skin", R)
    band("headband", BRIM + 0.03, 0.05, 0.022, lambda th: RED if int((th + math.pi) / (2 * math.pi) * 20) % 4 == 0 else WHITE)

def climbing():
    dome("helmet", BRIM, 0.055, lambda k, th: DARK if (0.3 < k < 0.75 and abs(abs(th) - 0.55) < 0.09) else YELLOW)
    band("helmrim", BRIM, 0.028, 0.062, lambda th: lin("#c9950f"))
    for s in (-1, 1):
        pts = [at(s * 1.25, z, 0.03) for z in (BRIM - 0.02, 1.42, 1.2, 1.02)]
        tube("strap%d" % (s + 1), pts, lambda t: 0.022, DARK, lambda t: {"body": 1}, 6)
    c = at(-0.62, 0.62, 0.045)
    for i, r in enumerate((0.125, 0.09)):
        ring("rope%d" % i, (c.x, c.y - 0.012 * i, c.z), r, r * 0.92, 0.026, lin("#2f8fbf"))
    b = at(0.85, 0.55, 0.075)
    ellipsoid("chalk", b, (0.11, 0.09, 0.135), lin("#7a4bbf"), {"hips": 1})
    ring("chalkrim", (b.x, b.y, b.z + 0.11), 0.082, 0.068, 0.022, WHITE, flat=True)

def cricket():
    dome("cap", BRIM + 0.02, 0.062, lambda k, th: GREEN if k > 0.04 else WHITE)
    band("capband", BRIM + 0.035, 0.035, 0.07, lambda th: WHITE)
    for name, dz in (("brimtop", 0.012), ("brimunder", -0.012)):
        verts, cols, grp = [], [], []
        for i in range(5):
            k = i / 4
            for j in range(17):
                th = -1.05 + 2.1 * j / 16
                p = at(th, BRIM + 0.015, 0.058)
                p += Vector((0, -0.23 * k * math.cos(th * 1.45), -0.055 * k + dz))
                verts.append(p); cols.append(GREEN if dz > 0 else lin("#1f4a30")); grp.append(body_weights(BRIM))
        make(name, verts, grid_faces(5, 17, False), cols, grp)
    hc = JOINTS["palm_R"]
    w = {"hand_R": 1}
    up = Vector((0.34, -0.12, 0.93)).normalized()
    R = up.to_track_quat("Z", "Y").to_matrix()
    tube("handle", [hc - up * 0.1, hc + up * 0.19], lambda t: 0.032, lin("#7a4424"), lambda t: w, 10)
    ellipsoid("blade", hc + up * 0.41, (0.098, 0.088, 0.262), lin("#e0ae52"), w, 20, 14, "skin", R)

def running():
    band("sweatband", BRIM + 0.02, 0.062, 0.022, lambda th: WHITE if abs(math.sin(th * 7)) < 0.2 else lin("#2fb06a"))

def swimming():
    dome("swimcap", BRIM, 0.046, lambda k, th: BLUE2 if k < 0.12 or abs(th) < 0.09 else BLUE)
    z = BRIM + 0.065
    band("gstrap", z, 0.022, 0.068, lambda th: DARK)
    for s in (-1, 1):
        y = front_y(s * 0.14, z) - 0.093
        ellipsoid("lens%d" % (s + 1), (s * 0.135, y + 0.012, z), (0.082, 0.034, 0.062), lin("#8fdcff"), body_weights(z), 16, 10)
        ring("goggle%d" % (s + 1), (s * 0.135, y, z), 0.092, 0.07, 0.022, DARK)
    zr = 0.53
    R = max(at(math.pi / 2, zr).x, -at(0, zr).y) + 0.085
    pts = [Vector((R * math.sin(2 * math.pi * i / 24), -R * 0.93 * math.cos(2 * math.pi * i / 24), zr)) for i in range(25)]
    tube("float", pts, lambda t: 0.085, lambda t: WHITE if int(t * 10) % 2 else lin("#f0503c"), lambda t: body_weights(zr), 14, False, 80)

COSTUME_BUILDERS = dict(boxing=boxing, climbing=climbing, cricket=cricket, running=running, swimming=swimming)
# the interest costumes, in their own files; each adds itself to COSTUME_BUILDERS
for _f in ("costumes_a.py", "costumes_b.py"):
    _p = os.path.join(os.path.dirname(os.path.abspath(__file__)), _f)
    if os.path.exists(_p):
        exec(open(_p, encoding="utf-8").read())
