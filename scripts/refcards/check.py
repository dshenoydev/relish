"""Check a reference card against docs/card-depth-schema.md.

Usage: python -P scripts/refcards/check.py <card.json> <cache dir> [--no-check-by]
Every quote must be in the saved text <cache dir>/<file>.txt; every phrase must lead somewhere; the ladder
phrase -> pathway -> evidence must exist. Prints the counts, exits 1 on any problem.
"""
import json, os, re, sys

MARK = re.compile(r"\[\[([^\]|]+)\|([^\]]+)\]\]")
SLOTS = ["itself", "bound", "main-job", "other-jobs", "zeitgeist", "short", "kitchen", "foods", "word"]
KINDS = {"explain", "pathway", "evidence", "short", "kitchen", "foods", "word", "puzzle"}
norm = lambda s: re.sub(r"\W+", " ", s.replace("\u2013", "-")).lower().strip()
strip = lambda t: MARK.sub(r"\1", t or "")


def main():
    path, cache = sys.argv[1], sys.argv[2]
    root = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
    d = json.load(open(path, encoding="utf-8"))
    bad = []
    err = lambda *a: bad.append(" ".join(str(x) for x in a))
    layers, sources = d.get("layers", {}), d.get("sources", {})

    # 1 base line equals the live definition
    frm = d["base"].get("from", "")
    if "#" in frm:
        f, sel = frm.split("#"); eid, field = sel.split(".", 1)
        g = json.load(open(os.path.join(root, f), encoding="utf-8"))
        if "entries" in g:
            live = next((e[field] for e in g["entries"] if e["id"] == eid), None)
        else:  # a nutrient data file: "src/nutrients/data/<id>.json#lede.real" (dotted path; eid = first key)
            live = g
            for k in sel.split("."):
                live = live.get(k) if isinstance(live, dict) else None
        if live != strip(d["base"]["text"]):
            err("BASE differs from", frm, "| live:", live, "| card:", strip(d["base"]["text"]))
    else:
        err("BASE has no 'from'")

    # sources and quotes
    texts, nq = {}, 0
    for sid, s in sources.items():
        if s.get("read") not in ("FULL", "DATABASE"):
            err("SOURCE", sid, "read is", s.get("read"))
        for k in ("title", "year", "url", "licence", "file", "quotes"):
            if not s.get(k):
                err("SOURCE", sid, "has no", k)
        p = os.path.join(cache, str(s.get("file")) + ".txt")
        if not os.path.exists(p):
            err("SOURCE", sid, "saved text missing:", p); continue
        texts[sid] = norm(open(p, encoding="utf-8", errors="replace").read())
        for i, q in enumerate(s.get("quotes") or []):
            nq += 1
            if len(norm(q)) < 15 or norm(q) not in texts[sid]:
                err("QUOTE not in saved text:", sid + ":" + str(i), q[:90])

    used_src, edges = set(), {}

    def refs(where, src, need=True, o=None):
        o = o or {}
        if not src:
            if need and not (o.get("plain") or o.get("ours")):
                err("NO SOURCE:", where)
            return
        for r in src:
            m = re.match(r"^([^:]+):(\d+)$", r)
            if not m or m.group(1) not in sources or int(m.group(2)) >= len(sources[m.group(1)].get("quotes") or []):
                err("BAD REF", r, "at", where)
            else:
                used_src.add(m.group(1))

    def marks(where, text, frm_id):
        for _, lid in MARK.findall(text or ""):
            if lid not in layers:
                err("PHRASE points at missing layer", lid, "at", where)
            else:
                edges.setdefault(frm_id, set()).add(lid)
        if len(strip(text).split()) > 75:
            err("TOO LONG (" + str(len(strip(text).split())) + " words):", where)

    marks("base", d["base"]["text"], "@base")

    # 7 slides
    slides = d.get("carousel") or []
    if not 3 <= len(slides) <= 8:
        err("SLIDES: need 3 to 8, have", len(slides))
    order = [SLOTS.index(s["slot"]) if s.get("slot") in SLOTS else -1 for s in slides]
    if -1 in order: err("SLIDE with unknown slot")
    if order != sorted(order) or len(set(order)) != len(order): err("SLIDE slots repeated or out of order:", [s.get("slot") for s in slides])
    for s in slides:
        w = "slide " + s["id"]
        marks(w, s["line"]["t"], "@slide:" + s["id"])
        if len(strip(s["line"]["t"]).split()) > 40: err("SLIDE line too long:", w)
        if s.get("layer"):
            if s["layer"] not in layers: err("SLIDE layer missing:", s["layer"])
            else: edges.setdefault("@slide:" + s["id"], set()).add(s["layer"])
        refs(w, s["line"].get("src"), need=not s.get("layer"), o=s["line"])
        media(w, s.get("media"), root, err, refs)

    # layers
    nexp = 0
    for lid, L in layers.items():
        w = "layer " + lid
        if L.get("id") != lid: err("LAYER id mismatch", lid)
        if L.get("kind") not in KINDS: err("LAYER kind", L.get("kind"), "at", w)
        if not L.get("title"): err("LAYER no title", w)
        for i, p in enumerate(L.get("body") or []):
            marks(w + " body " + str(i), p["t"], lid); refs(w + " body " + str(i), p.get("src"), o=p)
        for s in L.get("steps") or []:
            marks(w + " step", s["t"], lid); refs(w + " step " + str(s.get("n")), s.get("src"), o=s)
        for i, x in enumerate(L.get("experiments") or []):
            nexp += 1
            for k in ("who", "system", "did", "found"):
                if not x.get(k): err("EXPERIMENT missing", k, "at", w, i)
            marks(w + " exp", (x.get("did") or "") + " " + (x.get("found") or ""), lid)
            refs(w + " experiment " + str(i), x.get("src"))
            if not x.get("caveats"): err("EXPERIMENT without a caveat at", w, i)
            for c in x.get("caveats") or []:
                marks(w + " caveat", c["t"], lid); refs(w + " exp caveat " + str(i), c.get("src"), o=c)
        for i, x in enumerate(L.get("examples") or []):
            marks(w + " example", (x.get("why") or "") + " " + (x.get("what") or ""), lid); refs(w + " example " + str(i), x.get("src"))
        for c in L.get("caveats") or []:
            marks(w + " caveat", c["t"], lid); refs(w + " caveat", c.get("src"), o=c)
        media(w, L.get("media"), root, err, refs)
        k = L.get("kind")
        if k == "evidence" and not L.get("experiments"): err("EVIDENCE layer with no experiment:", lid)
        if k == "short" and len(L.get("examples") or []) < 2: err("SHORT layer needs 2+ examples:", lid)
        if k in ("explain", "word", "puzzle") and not L.get("body"): err("LAYER needs body:", lid)

    # 2 reachability, 3 the ladder
    seen, stack = set(), [k for k in edges if k.startswith("@")]
    while stack:
        n = stack.pop()
        for m in edges.get(n, ()):
            if m not in seen: seen.add(m); stack.append(m)
    for lid in layers:
        if lid not in seen: err("UNREACHABLE layer:", lid)
    for lid, L in layers.items():
        if L.get("kind") in ("pathway", "kitchen") and not any(layers[m]["kind"] == "evidence" for m in edges.get(lid, ())):
            err("NO 'how we know': layer", lid, "(" + L["kind"] + ") has no phrase to an evidence layer")
    ladder = any(layers[a]["kind"] in ("pathway", "kitchen") and any(layers[b]["kind"] == "evidence" for b in edges.get(a, ())) for a in edges.get("@base", ()))
    if not ladder: err("NO LADDER from the base line: phrase -> pathway -> evidence")
    if not any(L.get("kind") == "short" for L in layers.values()): err("NO 'short' layer")

    def deepest(n, path):
        return max([len(path)] + [deepest(m, path + [m]) for m in edges.get(n, ()) if m not in path])
    depth = deepest("@base", [])

    for sid in sources:
        if sid not in used_src: err("SOURCE never cited:", sid)
    c = d.get("check") or {}
    if "--no-check-by" not in sys.argv and not c.get("by"): err("CHECK: no independent checker recorded")

    for b in bad: print(b)
    print("%s: %d slides, %d layers, deepest chain %d, %d experiments, %d sources, %d quotes, %d problems" % (d["id"], len(slides), len(layers), depth, nexp, len(sources), nq, len(bad)))
    sys.exit(1 if bad else 0)


def media(where, m, root, err, refs):
    if not m: return
    t = m.get("type")
    if t == "image":
        for k in ("src", "alt", "credit", "licence", "page"):
            if not m.get(k): err("IMAGE missing", k, "at", where)
        if m.get("src", "").startswith("/") and not os.path.exists(os.path.join(root, "public", m["src"].lstrip("/"))): err("IMAGE file missing:", m["src"])
    elif t == "viewer":
        for k in ("file", "format", "label", "credit", "licence", "url"):
            if not m.get(k): err("VIEWER missing", k, "at", where)
        if not os.path.exists(os.path.join(root, "public", m.get("file", "x").lstrip("/"))): err("VIEWER file missing:", m.get("file"))
    elif t == "bars":
        if not m.get("rows"): err("BARS with no rows at", where)
        refs(where + " bars", m.get("src"))
    elif t == "figure":
        fig = open(os.path.join(root, "src", "refcards", "figures.jsx"), encoding="utf-8").read() + open(os.path.join(root, "src", "refcards", "figures-cardwave.jsx"), encoding="utf-8").read()
        if '"%s"' % m.get("name") not in fig: err("FIGURE not drawn:", m.get("name"), "at", where)
    else:
        err("MEDIA type", t, "at", where)


if __name__ == "__main__":
    main()
