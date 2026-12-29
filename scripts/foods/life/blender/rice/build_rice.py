# Builds the rice life-cycle models and their stills: rice (whole grain cut lengthwise), tissue (bran and endosperm
# slice, not to scale), cell (endosperm storage cell with starch).
#   python -P D:/Users/ashenoy00000/.pycharm/Master_Session_Maker/global/heavy.py <blender.exe> --background \
#     --python scripts/foods/life/blender/rice/build_rice.py -- --only rice,tissue,cell --tmp <dir>
import argparse
import importlib
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BLENDER = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, BLENDER)
sys.dont_write_bytecode = True

import bpy  # noqa: E402,F401

import lib as L  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--only", default="rice,tissue,cell")
ap.add_argument("--tmp", required=True)
ap.add_argument("--out", default=os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "..", "public", "foods", "life", "rice")))
ap.add_argument("--samples", type=int, default=48)
a = ap.parse_args(argv)
os.makedirs(a.tmp, exist_ok=True)
os.makedirs(a.out, exist_ok=True)

MODULE = {"rice": "rice_grain", "tissue": "rice_tissue", "cell": "rice_cell"}
VIEW = {"rice": (8, -8), "tissue": (20, 26), "cell": (24, 20)}

for name in a.only.split(","):
    L.C.reset()
    objs = importlib.import_module(MODULE[name]).build(a.tmp)
    L.export_glb(os.path.join(a.out, name + ".glb"), objs)
    elev, azim = VIEW[name]
    L.still(os.path.join(a.out, name + ".webp"), objs, elev, azim, a.samples)
