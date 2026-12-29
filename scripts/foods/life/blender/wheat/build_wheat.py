# Builds the wheat life-cycle models and their stills (whole grain cut lengthwise, bran and endosperm section, endosperm cell).
#   python -P D:/Users/ashenoy00000/.pycharm/Master_Session_Maker/global/heavy.py D:/scratch/tools/blender/blender-4.2.23-windows-x64/blender.exe --background \
#     --python scripts/foods/life/blender/wheat/build_wheat.py -- --only wheat,tissue,cell --tmp D:/scratch/relish-anatomy/wheat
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
ap.add_argument("--only", default="wheat,tissue,cell")
ap.add_argument("--tmp", required=True)
ap.add_argument("--out", default=os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "..", "public", "foods", "life", "wheat")))
ap.add_argument("--samples", type=int, default=48)
a = ap.parse_args(argv)
os.makedirs(a.tmp, exist_ok=True)
os.makedirs(a.out, exist_ok=True)

MODULE = {"wheat": "wheat_kernel", "tissue": "wheat_tissue", "cell": "wheat_cell"}
VIEW = {"wheat": (2, -8), "tissue": (8, -10), "cell": (10, -25)}

for name in a.only.split(","):
    L.C.reset()
    objs = importlib.import_module(MODULE[name]).build(a.tmp)
    L.export_glb(os.path.join(a.out, name + ".glb"), objs)
    elev, azim = VIEW[name]
    L.still(os.path.join(a.out, name + ".webp"), objs, elev, azim, a.samples)
