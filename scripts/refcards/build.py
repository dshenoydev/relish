"""Write src/refcards/manifest.json from src/refcards/cards/*.json (which terms and nutrient pages have a card).

Usage: python -P scripts/refcards/build.py
Optionally merge writer units into one card first:
  python -P scripts/refcards/build.py --merge <head.json> <units dir> <media dir> <unit> [<unit>...]
A head file holds schema, id, term, attach, base, updated, check and "slides": the slide ids to keep, in order.
Units are the files sourcing agents deliver: { slides, layers, sources }. A phrase that points at a layer nobody
wrote is turned back into plain words and reported.
"""
import glob, json, os, re, shutil, sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
CARDS = os.path.join(ROOT, "src", "refcards", "cards")
MARK = re.compile(r"\[\[([^\]|]+)\|([^\]]+)\]\]")


def walk(o, f):
    if isinstance(o, dict):
        return {k: (f(v) if k in ("t", "text", "did", "found", "why", "what") and isinstance(v, str) else walk(v, f)) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(x, f) for x in o]
    return o


def merge(head_path, units_dir, media_dir, units):
    head = json.load(open(head_path, encoding="utf-8"))
    layers, sources, slides = {}, {}, {}
    for u in units:
        d = json.load(open(os.path.join(units_dir, u + ".json"), encoding="utf-8"))
        for k, v in d.get("layers", {}).items():
            if k in layers: print("DUPLICATE layer", k)
            v["id"] = k; layers[k] = v
        for k, v in d.get("sources", {}).items():
            if k in sources: print("DUPLICATE source", k)
            sources[k] = v
        for s in d.get("slides", []): slides[s["id"]] = s
    alias = head.get("alias", {})

    def fix(t):
        def r(m):
            lid = alias.get(m.group(2), m.group(2))
            if lid in layers: return "[[%s|%s]]" % (m.group(1), lid)
            print("  dropped phrase ->", m.group(2), "(", m.group(1), ")"); return m.group(1)
        return MARK.sub(r, t)

    card = {k: head[k] for k in ("schema", "id", "term", "updated", "attach", "base")}
    card["base"] = walk(card["base"], fix)
    missing = [s for s in head["slides"] if s not in slides]
    if missing: print("MISSING slides:", missing, "| have:", list(slides))
    card["carousel"] = walk([slides[s] for s in head["slides"] if s in slides], fix)
    for s in card["carousel"]:
        s["layer"] = alias.get(s.get("layer"), s.get("layer"))
        if s.get("layer") not in layers: s.pop("layer", None)
        if s.get("media"): s["media"].pop("figureSpec", None)
    card["layers"] = walk(layers, fix)
    card["sources"] = sources
    card["check"] = head.get("check", {})
    os.makedirs(CARDS, exist_ok=True)
    json.dump(card, open(os.path.join(CARDS, head["id"] + ".json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
    src = os.path.join(media_dir, head["id"])
    if os.path.isdir(src):
        dst = os.path.join(ROOT, "public", "refcards", head["id"]); os.makedirs(dst, exist_ok=True)
        for f in os.listdir(src): shutil.copy2(os.path.join(src, f), os.path.join(dst, f))
    print("merged", head["id"], len(card["carousel"]), "slides", len(layers), "layers", len(sources), "sources")


def manifest():
    m = {"glossary": {}, "nutrient": {}, "cards": {}}
    for p in sorted(glob.glob(os.path.join(CARDS, "*.json"))):
        c = json.load(open(p, encoding="utf-8"))
        for g in c["attach"].get("glossary", []): m["glossary"][g] = c["id"]
        if c["attach"].get("nutrient"): m["nutrient"][c["attach"]["nutrient"]] = c["id"]
        m["cards"][c["id"]] = {"term": c["term"], "base": MARK.sub(r"\1", c["base"]["text"]), "layers": len(c["layers"]), "slides": len(c["carousel"])}
    json.dump(m, open(os.path.join(ROOT, "src", "refcards", "manifest.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
    print("manifest:", list(m["cards"]))


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--merge":
        merge(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:])
    manifest()
