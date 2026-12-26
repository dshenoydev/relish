# Cut the next units of sources for summary writers, most-used first.
#   python -P scripts/sources/cut-units.py D:/scratch/relish-sources/units [--n 3] [--size 8]
# One paper cited under several links (PubMed, DOI, PMC) is written once: the unit carries the most-used link and
# build-records.py gives the checked summary to its twins (same PMID or DOI). Skips sources already in a unit and
# hosts that refused a plain fetch (WALLS).
import sys, os, json, glob, argparse
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("units"); ap.add_argument("--n", type=int, default=3); ap.add_argument("--size", type=int, default=8)
A = ap.parse_args()
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WALLS = ("fsis.usda.gov",)  # 403 to a plain fetch on 2026-12-26: a wall, not retried
R = json.load(open(os.path.join(ROOT, "research/sources/records.json"), encoding="utf-8"))
C = json.load(open(os.path.join(ROOT, "research/sources/claims.json"), encoding="utf-8"))
paper = lambda r: "pmid:" + r["pmid"] if r.get("pmid") else "doi:" + r["doi"] if r.get("doi") else "id:" + r["id"]
by = {r["id"]: r for r in R}
done = set()
for f in glob.glob(os.path.join(A.units, "unit-*.json")):
    for x in json.load(open(f, encoding="utf-8")):
        if x["id"] in by: done.add(paper(by[x["id"]]))
groups = {}
for r in R:
    if any(w in r["key"] for w in WALLS): continue
    g = groups.setdefault(paper(r), {"rs": [], "pages": set(), "claims": []})
    g["rs"].append(r); g["pages"].update(r["citedBy"]); g["claims"] += C.get(r["id"], [])
todo = sorted((g for k, g in groups.items() if k not in done), key=lambda g: (-len(g["pages"]), -len(g["claims"]), g["rs"][0]["id"]))
nxt = 1 + max([int(os.path.basename(f)[5:8]) for f in glob.glob(os.path.join(A.units, "unit-*.json"))] or [0])
for u in range(A.n):
    part = todo[u * A.size:(u + 1) * A.size]
    if not part: break
    rows = []
    for g in part:
        r = max(g["rs"], key=lambda r: len(r["citedBy"]))
        seen, claims = set(), []
        for c in g["claims"]:
            if c["text"] not in seen: seen.add(c["text"]); claims.append(c)
        rows.append({"id": r["id"], "url": r["url"], "title": r.get("title") or r["ourTitle"], "pmid": r.get("pmid", ""), "pmcid": r.get("pmcid", ""), "doi": r.get("doi", ""),
                     "citedOnPages": len(g["pages"]), "claims": claims[:12]})
    json.dump(rows, open(os.path.join(A.units, "unit-%03d.json" % (nxt + u)), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
    print("unit-%03d" % (nxt + u), len(rows), "sources;", [x["citedOnPages"] for x in rows])
print("papers left after these:", max(0, len(todo) - A.n * A.size), "of", len(groups))
