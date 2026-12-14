"""Split scholarly sources into re-read units for agents, with the claims each one backs.

Usage:  python -P scripts/sources/make-waves.py <out dir> [per_unit]

Writes <out dir>/unit-NN.json, one per unit of `per_unit` sources (default 15). Each item:
{key, url, title, open_copy, claims: [{article, claim}]}. Open-copy sources come first, so the
early waves are the ones that can actually be read in full. Sources already marked FULL are skipped.
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def norm(u):
    u = re.sub(r"^https?://", "", u.strip().lower())
    return re.sub(r"^www\.", "", u).rstrip("/")


def walk(o, out):
    if isinstance(o, dict):
        if "claim" in o and "src" in o:
            out.append((o["src"], o["claim"]))
        for v in o.values():
            walk(v, out)
    elif isinstance(o, list):
        for v in o:
            walk(v, out)


def main():
    outdir = sys.argv[1]
    per = int(sys.argv[2]) if len(sys.argv) > 2 else 15
    ledger = json.load(open(os.path.join(ROOT, "research", "sources-read.json"), encoding="utf-8"))
    claims = {}
    for f in glob.glob(os.path.join(ROOT, "src", "articles", "content", "*.json")):
        d = json.load(open(f, encoding="utf-8"))
        refs = d.get("refs") or {}
        found = []
        walk(d.get("sections"), found)
        walk(d.get("checkpoint"), found)
        for key, claim in found:
            r = refs.get(key)
            if r and r.get("url"):
                claims.setdefault(norm(r["url"]), []).append({"article": d["slug"], "claim": claim})
    items = []
    for k, e in ledger.items():
        if e["kind"] != "scholarly" or not e["cited_by"] or e["read"] == "FULL":
            continue
        items.append({"key": k, "url": e["url"], "title": e["title"], "open_copy": e.get("open_copy", ""),
                      "claims": claims.get(k, [])})
    items.sort(key=lambda i: (0 if i["open_copy"][:4] in ("gold", "gree", "hybr", "bron", "diam") else 1, i["key"]))
    os.makedirs(outdir, exist_ok=True)
    n = 0
    for i in range(0, len(items), per):
        n += 1
        with open(os.path.join(outdir, f"unit-{n:02d}.json"), "w", encoding="utf-8", newline="\n") as fh:
            json.dump(items[i:i + per], fh, ensure_ascii=False, indent=1)
    openable = sum(1 for i in items if i["open_copy"][:4] in ("gold", "gree", "hybr", "bron", "diam"))
    print("items", len(items), "with open copy", openable, "units", n,
          "with no claim found", sum(1 for i in items if not i["claims"]))


if __name__ == "__main__":
    main()
