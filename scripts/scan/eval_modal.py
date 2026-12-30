"""Builds Scan's text vectors and tests the shipped picture models on labelled plate photos, on Modal (not this PC).

  node scripts/scan/dump-dishes.mjs > <dir>/dishes.json
  modal run scripts/scan/eval_modal.py --dishes <dir>/dishes.json --testdata <testdata> --out <dir>

Each ONNX file is run exactly as the browser would get it (CPU, same 224x224 squash of the marked square), so the
numbers describe the shipped model, not the full-precision one. Writes vectors-<model>.json and results.json.
"""
import base64
import io
import json
import pathlib

import modal

app = modal.App("relish-scan-eval")
image = modal.Image.debian_slim(python_version="3.11").pip_install(
    "onnxruntime==1.22.1", "numpy<2.3", "pillow", "huggingface_hub", "tokenizers==0.21.4"
)
SIG = ("onnx-community/siglip2-base-patch16-224-ONNX", "dedd1e35000301332db9d8d769b3c0f9d5af72ad")
TINY = ("onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX", "9463a9c508a344c837ffefe9d724f3827bf2dc79")
NOT_FOOD_ID = "not-food"
REGIONS = [(0.0, 0.0)] + [(0.56, i * 60) for i in range(6)]
REGION_R = 0.34


def crop(img, x, y, r, mean, std):
    import numpy as np
    from PIL import Image

    c = img.crop((round(x - r), round(y - r), round(x + r), round(y + r))).resize((224, 224), Image.BICUBIC)  # outside the photo = black
    a = np.asarray(c, dtype=np.float32) / 255.0
    return ((a - np.array(mean, np.float32)) / np.array(std, np.float32)).transpose(2, 0, 1)[None].astype(np.float32)


@app.function(image=image, cpu=8, memory=16384, timeout=3600)
def run(dishes, not_food, labels, images):
    import math

    import numpy as np
    import onnxruntime as ort
    from huggingface_hub import hf_hub_download
    from PIL import Image, ImageOps
    from tokenizers import Tokenizer

    def get(repo, name):
        return hf_hub_download(repo[0], name, revision=repo[1])

    pics = {n: ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert("RGB") for n, b in images.items()}
    prompts = [(d["id"], f"a photo of {w}.") for d in dishes for w in d["words"]]
    prompts += [(NOT_FOOD_ID, f"a photo of {w}.") for w in not_food]

    def norm(v):
        return v / np.linalg.norm(v, axis=-1, keepdims=True)

    # ---- text vectors, once per family, from the full-precision text half
    tok = Tokenizer.from_file(get(SIG, "tokenizer.json"))
    txt = ort.InferenceSession(get(SIG, "onnx/text_model.onnx"))
    raw = [tok.encode(p.lower()).ids[:64] for _, p in prompts]
    ids = np.array([e + [0] * (64 - len(e)) for e in raw], np.int64)   # SigLIP was trained with padding to 64
    sig_text = norm(txt.run(["pooler_output"], {"input_ids": ids})[0])

    ttok = Tokenizer.from_file(get(TINY, "tokenizer.json"))
    enc = [ttok.encode(p.lower()).ids[:77] for _, p in prompts]
    n = max(map(len, enc))
    tids = np.array([e + [e[-1]] * (n - len(e)) for e in enc], np.int64)
    mask = np.array([[1] * len(e) + [0] * (n - len(e)) for e in enc], np.int64)
    tfull = ort.InferenceSession(get(TINY, "onnx/model.onnx"))
    blank = np.zeros((len(prompts), 3, 224, 224), np.float32)
    tiny_text = norm(tfull.run(["text_embeds"], {"input_ids": tids, "attention_mask": mask, "pixel_values": blank})[0])

    CLIP_MEAN, CLIP_STD = [0.48145466, 0.4578275, 0.40821073], [0.26862954, 0.26130258, 0.27577711]
    models = [
        ("siglip2-fp32", SIG, "onnx/vision_model.onnx"),
        ("siglip2-int8", SIG, "onnx/vision_model_int8.onnx"),
        ("siglip2-q4", SIG, "onnx/vision_model_q4.onnx"),
        ("siglip2-q4f16", SIG, "onnx/vision_model_q4f16.onnx"),
        ("siglip2-bnb4", SIG, "onnx/vision_model_bnb4.onnx"),
        ("tinyclip8m-fp32", TINY, "onnx/model.onnx"),
        ("tinyclip8m-int8", TINY, "onnx/model_int8.onnx"),
    ]
    dish_ids = list(dict.fromkeys(i for i, _ in prompts))
    out = {"models": {}, "vectors": {}}

    for name, repo, file in models:
        path = get(repo, file)
        size = round(pathlib.Path(path).stat().st_size / 1e6, 1)
        try:
            sess = ort.InferenceSession(path)
        except Exception as e:  # a variant this runtime cannot load is a result too
            out["models"][name] = {"mb": size, "error": str(e)[:300]}
            continue
        tiny = repo == TINY
        text = tiny_text if tiny else sig_text
        scale = 100.0 if tiny else 112.0
        mean, std = (CLIP_MEAN, CLIP_STD) if tiny else ([0.5] * 3, [0.5] * 3)
        dummy_ids, dummy_mask = tids[:1], mask[:1]

        def embed(img, x, y, r):
            px = crop(img, x, y, r, mean, std)
            if tiny:
                v = sess.run(["image_embeds"], {"pixel_values": px, "input_ids": dummy_ids, "attention_mask": dummy_mask})[0][0]
            else:
                v = sess.run(["pooler_output"], {"pixel_values": px})[0][0]
            return norm(v)

        def rank(v):
            sims = text @ v
            best = {}
            for (i, _), s in zip(prompts, sims):
                best[i] = max(best.get(i, -9), float(s))
            top = max(best.values())
            exp = {i: math.exp(scale * (s - top)) for i, s in best.items()}
            tot = sum(exp.values())
            return sorted(((i, exp[i] / tot, best[i]) for i in dish_ids), key=lambda t: -t[1])

        rec = {"mb": size, "items": [], "plates": []}
        for lab in labels:
            img = pics[lab["file"]]
            for it in lab["items"]:
                hits = [h for h in rank(embed(img, it["x"], it["y"], it["r"])) if h[0] != NOT_FOOD_ID]
                rec["items"].append({"file": lab["file"], "set": lab["set"], "truth": it["id"], "unsure": bool(it.get("unsure")),
                                     "top3": [h[0] for h in hits[:3]], "score": round(hits[0][1], 3), "sim": round(hits[0][2], 4)})
            ring = lab["plate"]
            regions = []
            for dist, deg in REGIONS:
                x = ring["x"] + dist * ring["r"] * math.cos(math.radians(deg))
                y = ring["y"] + dist * ring["r"] * math.sin(math.radians(deg))
                allh = rank(embed(img, x, y, REGION_R * ring["r"]))
                regions.append({"id": allh[0][0], "sim": round(allh[0][2], 4), "x": round(x), "y": round(y)})
            rec["plates"].append({"file": lab["file"], "set": lab["set"], "truth": [i["id"] for i in lab["items"]], "regions": regions})
        out["models"][name] = rec

        labs = []
        for (i, _), v in zip(prompts, text):
            q = np.clip(np.round(v / np.abs(v).max() * 127), -127, 127).astype(np.int8)
            labs.append({"id": i, "v": base64.b64encode(q.tobytes()).decode()})
        out["vectors"][name] = {"repo": repo[0], "revision": repo[1], "file": file.split("/")[-1], "mb": size, "scale": scale, "dim": int(text.shape[1]), "labels": labs}
        print(name, size, "done", flush=True)
    return out


@app.local_entrypoint()
def main(dishes: str, testdata: str, out: str):
    d = json.loads(pathlib.Path(dishes).read_text(encoding="utf-8"))
    root = pathlib.Path(testdata)
    labels = json.loads((root / "labels.json").read_text(encoding="utf-8"))
    images = {}
    for lab in labels:
        p = (root / lab["file"]) if (root / lab["file"]).exists() else (root / "images" / lab["file"])
        images[lab["file"]] = p.read_bytes()
    res = run.remote(d["dishes"], d["notFood"], labels, images)
    o = pathlib.Path(out)
    o.mkdir(parents=True, exist_ok=True)
    for name, vec in res.pop("vectors").items():
        (o / f"vectors-{name}.json").write_text(json.dumps(vec), encoding="utf-8")
    (o / "results.json").write_text(json.dumps(res["models"]), encoding="utf-8")
    print("written", o)
