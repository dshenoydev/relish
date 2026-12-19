"""Cut public/story/title-fruit.webp into its separate pieces: one sprite atlas + src/intro/pieces.json."""
import json
import numpy as np
from PIL import Image
from scipy import ndimage

im = np.array(Image.open("public/story/title-fruit.webp").convert("RGBA"))
rgb = im[..., :3].astype(int)
# saturation only: the soft grey shadows would otherwise glue neighbouring pieces together
solid = (im[..., 3] > 60) & (rgb.max(2) - rgb.min(2) > 80)
solid = ndimage.binary_fill_holes(solid)
lab, n = ndimage.label(solid, structure=np.ones((3, 3)))
cut = []
for i, sl in enumerate(ndimage.find_objects(lab), 1):
    m = lab[sl] == i
    if m.sum() < 120:
        continue
    tile = im[sl].copy()
    soft = ndimage.binary_dilation(m, iterations=1)
    tile[..., 3] = np.where(soft, tile[..., 3], 0)
    cut.append((int(m.sum()), sl[1].start, sl[0].start, Image.fromarray(tile)))
cut.sort(key=lambda c: -c[3].height)
W, x, y, row, pos = 1024, 0, 0, 0, []
half = []
for area, sx, sy, t in cut:
    s = t.resize((max(1, t.width // 2 + 1), max(1, t.height // 2 + 1)), Image.LANCZOS)
    if x + s.width > W:
        x, y, row = 0, y + row + 2, 0
    pos.append((x, y)); half.append(s); x += s.width + 2; row = max(row, s.height)
atlas = Image.new("RGBA", (W, y + row), (0, 0, 0, 0))
pieces = []
for (area, sx, sy, t), s, (ax, ay) in zip(cut, half, pos):
    atlas.paste(s, (ax, ay))
    pieces.append([ax, ay, s.width, s.height, sx + t.width // 2, sy + t.height // 2, t.width, t.height])
atlas.save("public/story/fruit-pieces.webp", quality=88, method=6)
json.dump({"w": 1600, "h": 909, "pieces": pieces}, open("src/intro/pieces.json", "w"), separators=(",", ":"))
print(len(pieces), "pieces; atlas", atlas.size)
