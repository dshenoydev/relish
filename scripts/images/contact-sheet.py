"""Contact sheets for reviewing fetched photos: python -I contact-sheet.py <list.tsv: slug\\tpath> <out_prefix>"""
import os
import sys
from PIL import Image, ImageDraw

rows = [l.rstrip("\n").split("\t") for l in open(sys.argv[1], encoding="utf8") if "\t" in l]
prefix = sys.argv[2]
os.makedirs(os.path.dirname(prefix), exist_ok=True)
W, H, COLS, PER = 300, 200, 5, 20
for s in range(0, len(rows), PER):
    chunk = rows[s:s + PER]
    sheet = Image.new("RGB", (W * COLS, (H + 22) * ((len(chunk) + COLS - 1) // COLS)), "white")
    d = ImageDraw.Draw(sheet)
    for i, (slug, p) in enumerate(chunk):
        x, y = (i % COLS) * W, (i // COLS) * (H + 22)
        try:
            im = Image.open(p).convert("RGB")
            im.thumbnail((W - 6, H - 6))
            sheet.paste(im, (x + (W - im.width) // 2, y + (H - im.height) // 2))
        except Exception as e:  # noqa
            d.text((x + 5, y + 90), "ERR " + str(e)[:40], fill="red")
        d.text((x + 4, y + H + 4), slug[:44], fill="black")
    out = f"{prefix}-{s // PER + 1:02d}.jpg"
    sheet.save(out, quality=70)
    print(out)
