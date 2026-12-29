# Converts recipe illustrations (PNG, 1024 px) to 512 px WebP for the app. Usage: python -P make-thumbs.py SRC DST
import os
import sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
n = 0
for f in sorted(os.listdir(src)):
    if not f.endswith(".png"):
        continue
    im = Image.open(os.path.join(src, f)).convert("RGBA").resize((512, 512), Image.LANCZOS)
    im.save(os.path.join(dst, f[:-4] + ".webp"), "WEBP", quality=82, method=6)
    n += 1
print("thumbs written", n)
