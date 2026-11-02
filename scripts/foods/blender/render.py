# Renders one food's cross-section in both worlds from the same geometry, plus the 2D label anchors.
#   blender -b -P scripts/foods/blender/render.py -- --food egg --out /scratch/.../out [--samples 96] [--w 1200 --h 900] [--png] [--threads 8]
# Writes <out>/<food>-real.webp (Cycles, photo-real materials, shadow catcher, transparent background),
#        <out>/<food>-cozy.webp (same geometry, cel-shaded emission materials + Freestyle outlines, soft blob shadow),
#        <out>/<food>-anchors.json ({width, height, parts: {part id: [x, y]}}, fractions of the image, y down).
import argparse
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import common as C  # noqa: E402
from foods import BUILDERS  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--food", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--samples", type=int, default=96)
ap.add_argument("--w", type=int, default=1200)
ap.add_argument("--h", type=int, default=900)
ap.add_argument("--threads", type=int, default=8)
ap.add_argument("--png", action="store_true")
ap.add_argument("--only", choices=["real", "cozy"], default=None)
a = ap.parse_args(argv)
os.makedirs(a.out, exist_ok=True)

sc = C.reset()
spec = BUILDERS[a.food]()
objs = [o for o, _, _ in spec["parts"]]
M = C.place_halves(objs)
lo, hi = C.bounds(objs)
size = (hi - lo).length

# materials (real first)
real_m = {k: C.real_material(k, v["real"]) for k, v in spec["mats"].items()}
toon_m = {}
for k, v in spec["mats"].items():
    t = v["toon"]
    toon_m[k] = C.toon_material(k, C.hex_rgb(t[0]), C.hex_rgb(t[1]) if len(t) > 1 else None)
for o, mk, _ in spec["parts"]:
    C.assign(o, real_m[mk])

g = C.ground(lo.z, catcher=True)
cam = C.camera_fit(objs, aspect=a.w / a.h, **spec.get("cam", {}))
c = (lo + hi) / 2
s = size / 2.2  # lights scale with the food
C.area("key", c + Vector((-3.2, -3.0, 4.6)) * s, 260 * s * s, 3.0 * s, (1.0, 0.96, 0.9), c)
C.area("fill", c + Vector((3.6, -2.4, 2.2)) * s, 60 * s * s, 4.0 * s, (0.9, 0.94, 1.0), c)
C.area("rim", c + Vector((0.5, 4.0, 3.2)) * s, 160 * s * s, 2.5 * s, (1, 1, 1), c)

def render(look, path):
    C.setup_render(sc, a.w, a.h, a.samples if look == "real" else max(16, a.samples // 6), a.threads, look)
    if a.png:
        sc.render.image_settings.file_format = "PNG"
        path = path.rsplit(".", 1)[0] + ".png"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("wrote", path, flush=True)

# ---- anchors (same camera for both looks)
sc.render.resolution_x, sc.render.resolution_y = a.w, a.h
bpy.context.view_layer.update()
ids = list(spec["anchors"].keys())
world_pts = [M @ Vector(spec["anchors"][i]) for i in ids]
uv = C.project(sc, cam, world_pts)
with open(os.path.join(a.out, f"{a.food}-anchors.json"), "w") as f:
    json.dump({"food": a.food, "width": a.w, "height": a.h, "parts": {i: list(p) for i, p in zip(ids, uv)}}, f, indent=1)

if a.only in (None, "real"):
    C.world_color(sc, C.hex_rgb("#e9e6df"), 0.18)
    render("real", os.path.join(a.out, f"{a.food}-real.webp"))

if a.only in (None, "cozy"):
    for o, mk, _ in spec["parts"]:
        C.assign(o, toon_m[mk])
    g.hide_render = True
    for L in ("key", "fill", "rim"):
        bpy.data.objects[L].hide_render = True
    C.world_color(sc, (1, 1, 1), 0.0)
    # soft blob shadow on the ground, excluded from the outlines
    nol = bpy.data.collections.new("nolines")
    sc.collection.children.link(nol)
    blob = C.ellipsoid("blob", (hi.x - lo.x) * 0.55, (hi.y - lo.y) * 0.55, 0.001, center=(c.x + 0.04 * size, c.y + 0.05 * size, lo.z - 0.002), nu=64, nv=8)
    sc.collection.objects.unlink(blob)
    nol.objects.link(blob)
    C.assign(blob, C.flat_emission("blob", C.hex_rgb("#f0dcc6")))
    ls = C.freestyle(sc, thickness=max(2.0, a.w / 420))
    ls.select_by_collection = True
    ls.collection = nol
    ls.collection_negation = "EXCLUSIVE"
    render("cozy", os.path.join(a.out, f"{a.food}-cozy.webp"))
