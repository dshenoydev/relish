"""Resize an image to fit max_px (longest side) and save it as WebP under max_kb, lowering quality as needed.
Usage: python -I to-webp.py <in> <out.webp> [max_px=1200] [max_kb=150]
Prints: <width> <height> <bytes> <quality>
Used by scripts/images/fetch-article-photos.mjs (sharp is not installed here; Pillow is)."""
import sys
from PIL import Image, ImageOps

src, out = sys.argv[1], sys.argv[2]
max_px = int(sys.argv[3]) if len(sys.argv) > 3 else 1200
max_kb = int(sys.argv[4]) if len(sys.argv) > 4 else 150

im = Image.open(src)
im = ImageOps.exif_transpose(im)
if im.mode not in ("RGB", "RGBA"):
    im = im.convert("RGBA" if "A" in im.mode or "transparency" in im.info else "RGB")
im.thumbnail((max_px, max_px), Image.LANCZOS)

q = 80
while True:
    im.save(out, "WEBP", quality=q, method=6)
    import os
    size = os.path.getsize(out)
    if size <= max_kb * 1024 or q <= 40:
        break
    q -= 6
if size > max_kb * 1024:  # still too big at q40: shrink
    while size > max_kb * 1024 and max(im.size) > 600:
        im = im.resize((int(im.width * 0.85), int(im.height * 0.85)), Image.LANCZOS)
        im.save(out, "WEBP", quality=q, method=6)
        size = os.path.getsize(out)
print(im.width, im.height, size, q)
