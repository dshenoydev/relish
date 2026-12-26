"""Packs rendered frames into the site's sprite sheets and a grid picture for checking.
   python scripts/guide/sprite/sheets.py <frames dir> <public out dir> <grid png>
Sheets: public/guide/sprites/<body>-<costume>.webp, five poses in a row (idle, blink, speak, hop, cheer), 192 px cells.
Grid: every body (rows) in every costume (columns), idle pose, plus each at 64 px, to look at as one picture."""
import os
import re
import sys
from PIL import Image, ImageDraw

frames, out, grid_png = sys.argv[1], sys.argv[2], sys.argv[3]
POSES = ["idle", "blink", "speak", "hop", "cheer"]
CELL = 192
os.makedirs(out, exist_ok=True)
names = sorted({m.group(1, 2) for f in os.listdir(frames) if (m := re.match(r"(\w+)-(\w+)-idle\.png$", f))})
bodies = sorted({b for b, _ in names}, key=lambda b: ["cardamom", "staranise", "turmeric"].index(b) if b in ("cardamom", "staranise", "turmeric") else 9)
costumes = ["none"] + sorted({c for _, c in names} - {"none"})
for b, c in names:
    sheet = Image.new("RGBA", (CELL * len(POSES), CELL), (0, 0, 0, 0))
    for i, p in enumerate(POSES):
        sheet.alpha_composite(Image.open(os.path.join(frames, f"{b}-{c}-{p}.png")).resize((CELL, CELL), Image.LANCZOS), (i * CELL, 0))
    sheet.save(os.path.join(out, f"{b}-{c}.webp"), quality=88, method=6)
G, S = 180, 64
img = Image.new("RGBA", (G * len(costumes) + 110, (G + S + 12) * len(bodies) + 30), (250, 246, 236, 255))
d = ImageDraw.Draw(img)
for j, c in enumerate(costumes):
    d.text((110 + j * G + 60, 8), c, fill=(40, 40, 40, 255))
for i, b in enumerate(bodies):
    y = 30 + i * (G + S + 12)
    d.text((8, y + G // 2), b, fill=(40, 40, 40, 255))
    for j, c in enumerate(costumes):
        f = os.path.join(frames, f"{b}-{c}-idle.png")
        if not os.path.exists(f):
            d.text((110 + j * G + 40, y + G // 2), "MISSING", fill=(200, 0, 0, 255))
            continue
        im = Image.open(f)
        img.alpha_composite(im.resize((G, G), Image.LANCZOS), (110 + j * G, y))
        img.alpha_composite(im.resize((S, S), Image.LANCZOS), (110 + j * G + (G - S) // 2, y + G))
img.save(grid_png)
print(f"{len(names)} sheets, grid {len(bodies)} bodies x {len(costumes)} costumes -> {grid_png}")
