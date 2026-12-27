# Turns the frames from pics-record.mjs into one GIF, keeping the real time between frames.
#   python scripts/articles/pics-gif.py <frames dir> <out.gif> [scale]
import json, os, sys
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
times = json.load(open(os.path.join(src, "times.json")))
files = sorted(f for f in os.listdir(src) if f.startswith("f") and f.endswith(".png"))
frames, durs, last = [], [], None
for i, f in enumerate(files):
    im = Image.open(os.path.join(src, f)).convert("RGB")
    if scale != 1.0:
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    d = (times[i + 1] - times[i]) if i + 1 < len(times) else 1500
    if last is not None and im.tobytes() == last:   # nothing moved: lengthen the frame before instead of adding one
        durs[-1] += d
        continue
    last = im.tobytes()
    frames.append(im.quantize(colors=128, method=Image.MEDIANCUT, dither=Image.NONE))
    durs.append(d)
frames[0].save(out, save_all=True, append_images=frames[1:], duration=durs, loop=0, optimize=True, disposal=1)
print(len(frames), "frames,", round(sum(durs) / 1000, 1), "s,", round(os.path.getsize(out) / 1e6, 2), "MB ->", out)
