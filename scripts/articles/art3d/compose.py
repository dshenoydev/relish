# Stands the object sprites side by side on a soft backdrop: one illustration per article.
#   python compose.py SPRITES_DIR OUT_DIR [slug,slug...]
import sys, os, hashlib, math
from PIL import Image, ImageChops, ImageDraw, ImageFilter
SP, OUT = sys.argv[1], sys.argv[2]; only = sys.argv[3].split(",") if len(sys.argv) > 3 else None
W, H, K = 1024, 720, 2
BACK = ["FFE3C2", "FFD9CF", "DDEFD2", "D6ECF2", "FFEDB8", "EADFF6", "F9DCE6", "D5EEE3"]
TINY = {"drop", "dice", "coins", "candy", "cookie", "laddoo", "dates"}
WIDE = {"leafmeal", "board", "pan", "cooker", "road", "dosa", "barbell", "thali"}
FADE = Image.new("L", (600, 600), 0); ImageDraw.Draw(FADE).ellipse((50, 130, 550, 560), fill=255); FADE = FADE.filter(ImageFilter.GaussianBlur(38))
SAY = {"dal": "a bowl of dal", "rice": "a bowl of rice", "curd": "a bowl of curd", "soup": "a bowl of soup", "thali": "a steel thali", "meal": "a plate of food", "roti": "a stack of rotis", "dosa": "a dosa with chutneys", "greens": "a bunch of greens", "egg": "a tray of eggs", "friedegg": "a fried egg", "fish": "a fish on a plate", "milk": "a glass of milk", "water": "a glass of water", "bottle": "a water bottle", "chai": "a cup of chai", "coffee": "a cup of coffee", "cola": "a can of cola", "energy": "an energy drink", "legumes": "bowls of beans and lentils", "jars": "pantry jars", "spices": "a spice box", "laddoo": "a box of laddoos", "cookie": "cookies", "candy": "sweets", "bread": "a loaf of bread", "corn": "an ear of corn", "berries": "a bowl of berries", "nuts": "a bowl of nuts", "paneer": "paneer cubes", "tofu": "a block of tofu", "dates": "a plate of dates", "leafmeal": "a banana-leaf meal", "salt": "a salt shaker", "pickle": "a jar of pickles", "powder": "a tub of powder", "popcorn": "popcorn", "salad": "a bowl of salad", "simmer": "a simmering pot", "pan": "a frying pan", "cooker": "a pressure cooker", "ricecooker": "a rice cooker", "board": "a chopping board", "tiffin": "a steel tiffin", "lunchbox": "a lunch box", "grocerybag": "a bag of groceries", "takeout": "a takeout box", "packet": "a food packet with its label", "can": "a tin", "timer": "a kitchen timer", "pills": "a pill bottle", "tablets": "a strip of tablets", "dna": "a DNA helix", "steth": "a stethoscope", "magnifier": "a magnifying glass", "balance": "a pair of scales", "drop": "a drop", "question": "a question mark", "check": "a green tick", "chart": "a bar chart", "book": "a stack of books", "notebook": "an open notebook", "speech": "a speech bubble", "envelope": "a letter", "puzzle": "puzzle pieces", "shoe": "a running shoe", "cricket": "a cricket bat and ball", "yogamat": "a yoga mat", "floatring": "a swim ring", "bike": "a bicycle", "clock": "an alarm clock", "moon": "the moon", "sun": "the sun", "snow": "a snowflake", "diya": "a lit diya", "marigold": "marigolds", "coins": "coins", "baby": "a baby's bottle", "blocks": "toy blocks", "confetti": "confetti", "dice": "dice", "carrot": "carrots", "tomato": "tomatoes", "banana": "bananas", "grapes": "grapes", "cheese": "a wedge of cheese", "bandage": "a first-aid kit", "sprout": "a sprouting plant", "tv": "a television"}
def alt(names):
    w = [SAY.get(n, ("an " if n[0] in "aeiou" else "a ") + n) for n in names]; t = ", ".join(w[:-1]) + " and " + w[-1] if len(w) > 1 else w[0]; return t[0].upper() + t[1:]
ALTS = {}
def sprite(n, s):
    im = Image.open(os.path.join(SP, n + ".png")).convert("RGBA")
    # the soft shadow reaches the sprite's edge: fade it out so no box shows. Objects keep their own pixels (alpha near 255).
    a = im.getchannel("A"); soft = ImageChops.multiply(a, FADE); im.putalpha(Image.composite(a, soft, a.point(lambda v: 255 if v > 150 else 0)))
    w = int(600 * s); return im.resize((w, w), Image.LANCZOS)
for line in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "scenes.txt"), encoding="utf-8"):
    if line.startswith("#") or ": " not in line: continue
    slug, names = line.strip().split(": "); names = names.split(); ALTS[slug] = alt(names[:3])
    if only and slug not in only: continue
    h = int(hashlib.md5(slug.encode()).hexdigest(), 16); col = BACK[h % len(BACK)]; flip = -1 if (h >> 8) & 1 else 1
    bg = Image.new("RGBA", (W * K, H * K), (0, 0, 0, 0)); d = ImageDraw.Draw(bg); rgb = tuple(int(col[i:i + 2], 16) for i in (0, 2, 4))
    ph = (h >> 16) % 628 / 100
    d.polygon([((W / 2 + 480 * math.cos(t) * (1 + .035 * math.sin(3 * t + ph))) * K, (H / 2 + 5 + 325 * math.sin(t) * (1 + .05 * math.sin(2 * t + ph))) * K) for t in [math.tau * i / 240 for i in range(240)]], fill=(*rgb, 255))
    im = bg.resize((W, H), Image.LANCZOS)
    # the sprite camera looks at z = .72: the ground under an object sits at 300 + .72 * cos(24) * 200 = 432 px of its 600
    blob = im.getchannel("A")
    def put(n, x, ground, s):
        s *= 1.2 if n in TINY else .82 if n in WIDE and s < 1 else 1; a = sprite(n, s); layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); layer.paste(a, (int(x - 300 * s), int(ground - 432 * s)))
        la = layer.getchannel("A"); layer.putalpha(Image.composite(la, ImageChops.multiply(la, blob), la.point(lambda v: 255 if v > 150 else 0)))  # shadows stay on the backdrop
        return Image.alpha_composite(im, layer)
    side = names[1:]
    if side: im = put(side[0], W / 2 - flip * 285, 430, .98)
    if len(side) > 1: im = put(side[1], W / 2 + flip * 290, 455, .98)
    im = put(names[0], W / 2, 545, 1.42)
    os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, slug + ".webp"), quality=84, method=5)
import json; json.dump(ALTS, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../src/articles/scenes.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=0, sort_keys=True); print("composed", len(ALTS))
