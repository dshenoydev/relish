# Builds the life-cycle models and their stills.
#   blender -b --factory-startup -P scripts/foods/life/blender/build.py -- --only apple,tissue,cell --tmp <dir>
#     [--apart] also renders a fully-apart preview into <tmp> (a check, not shipped)
import argparse
import importlib
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import lib as L  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--only", default="apple,tissue,cell")
ap.add_argument("--tmp", required=True)
ap.add_argument("--out", default=os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "foods", "life", "apple")))
ap.add_argument("--apart", action="store_true")
ap.add_argument("--samples", type=int, default=48)
a = ap.parse_args(argv)
os.makedirs(a.tmp, exist_ok=True)
os.makedirs(a.out, exist_ok=True)

VIEW = {"apple": (37, 24), "tissue": (20, 26), "cell": (30, 20)}

for name in a.only.split(","):
    L.C.reset()
    objs = importlib.import_module(name).build(a.tmp)
    L.export_glb(os.path.join(a.out, name + ".glb"), objs)
    elev, azim = VIEW[name]
    L.still(os.path.join(a.out, name + ".webp"), objs, elev, azim, a.samples)
    if a.apart:
        for o in objs:
            e = o["explode"]
            o.location = o.location + Vector((e[0], -e[2], e[1]))      # glTF -> Blender
        for n in ("key", "fill", "rim"):
            bpy.data.objects.remove(bpy.data.objects[n])
        bpy.data.objects.remove(bpy.context.scene.camera)
        L.still(os.path.join(a.tmp, name + "-apart.png.webp"), objs, 8, 8, 24, margin=1.02)
