"""Measures each body's feet and box from its sprite sheet, into src/guide/sprites.json.
   python scripts/guide/sprite/measure.py <sprites dir> <out json>
For each body: box = the body alone (no costume, idle pose), outer = everything it wears in any costume (idle pose),
feet = the lowest row the body or its costume touches, as a fraction of the cell height. Fractions are of the 192 px cell.
"""
import json
import os
import sys

from PIL import Image

POSES = ["idle", "blink", "speak", "hop", "cheer"]
CELL = 192
sprites, out = sys.argv[1], sys.argv[2]
COSTUMES = ["none", "boxing", "climbing", "swimming", "cricket", "running"]

def idle_cell(img):
    return img.crop((0, 0, CELL, CELL)).convert("RGBA")

def frac_box(alpha_img):
    bbox = alpha_img.getbbox()
    if not bbox:
        return None
    x0, y0, x1, y1 = bbox
    return [round(x0 / CELL, 3), round(y0 / CELL, 3), round(x1 / CELL, 3), round(y1 / CELL, 3)]

def union(boxes):
    b = [x for x in boxes if x]
    return [min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b)]

bodies = sorted({f[:-5].split("-")[0] for f in os.listdir(sprites) if f.endswith(".webp")})
result = {"poses": POSES, "cell": CELL, "bodies": {}, "costumes": COSTUMES}
for body in bodies:
    plain = idle_cell(Image.open(os.path.join(sprites, f"{body}-none.webp")))
    box = frac_box(plain.split()[-1])
    outs = []
    for c in COSTUMES:
        im = idle_cell(Image.open(os.path.join(sprites, f"{body}-{c}.webp")))
        outs.append(frac_box(im.split()[-1]))
    outer = union(outs)
    # feet: the lowest opaque row of the body (no costume) is where it stands
    feet = box[3]
    result["bodies"][body] = {"feet": feet, "box": box, "outer": outer}
json.dump(result, open(out, "w", encoding="utf8"), indent=1)
print(json.dumps(result["bodies"], indent=0)[:900])
