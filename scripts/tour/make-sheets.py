# Pack the turntable frames from tour_kit.py into one WebP sprite sheet per object, and the thali layers into one WebP each.
#   python scripts/tour/make-sheets.py C:/Temp/relish/tour public/tour [--cell 240]
import os, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]; cell = int(sys.argv[sys.argv.index("--cell") + 1]) if "--cell" in sys.argv else 240; COLS = 6
os.makedirs(dst, exist_ok=True)
for name in sorted(os.listdir(src)):
    d = os.path.join(src, name); fr = sorted(f for f in os.listdir(d) if f.endswith(".png"))
    if name == "layers":
        for f in fr:
            im = Image.open(os.path.join(d, f)).convert("RGBA").resize((480, 480), Image.LANCZOS); o = os.path.join(dst, "thali-" + f[:-4] + ".webp"); im.save(o, quality=82, method=6); print(o, os.path.getsize(o) // 1024, "KB")
        continue
    if len(fr) != 24: print("skip", name, len(fr), "frames"); continue
    sheet = Image.new("RGBA", (COLS * cell, 4 * cell))
    for i, f in enumerate(fr): sheet.paste(Image.open(os.path.join(d, f)).convert("RGBA").resize((cell, cell), Image.LANCZOS), (i % COLS * cell, i // COLS * cell))
    o = os.path.join(dst, name + ".webp"); sheet.save(o, quality=78, method=6); print(o, os.path.getsize(o) // 1024, "KB")
