# Every NEW source in research/25-arc must be the paper it says it is: compare our title with PubMed's for that PMID.
#   python -P scripts/research/check-arc-refs.py CACHE_DIR
import json, glob, re, sys, os, time, difflib, urllib.request, urllib.parse
sys.stdout.reconfigure(encoding="utf-8")
cf = os.path.join(sys.argv[1], "titles.json"); T = json.load(open(cf, encoding="utf-8")) if os.path.exists(cf) else {}
R = {}
for f in glob.glob("research/25-arc/*.json"):
    a = json.load(open(f, encoding="utf-8"))
    for k, r in (a.get("refs") or {}).items():
        m = re.search(r"pubmed\.ncbi\.nlm\.nih\.gov/(\d+)", r["url"]); R.setdefault((m and m[1], r["title"], r["url"]), []).append(a["slug"])
todo = sorted({p for p, _, _ in R if p and p not in T})
for i in range(0, len(todo), 150):
    u = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi"; time.sleep(.5)
    d = json.loads(urllib.request.urlopen(u, data=urllib.parse.urlencode(dict(db="pubmed", id=",".join(todo[i:i + 150]), retmode="json", tool="citation-check")).encode(), timeout=60).read())["result"]
    for p in d["uids"]: T[p] = dict(title=d[p].get("title", ""), types=d[p].get("pubtype", []))
json.dump(T, open(cf, "w", encoding="utf-8"), ensure_ascii=False)
n = lambda s: re.sub(r"\W+", " ", re.sub(r"<[^>]+>", "", s).lower()).strip(); bad = 0
for (p, t, u), by in R.items():
    if not p: bad += 1; print("NOT A PUBMED LINK", u, by); continue
    x = T.get(p, {}); q = difflib.SequenceMatcher(None, n(t), n(x.get("title", ""))).ratio()
    if q < .9: bad += 1; print(f"TITLE DIFFERS {p} {by}\n   ours   {t}\n   pubmed {x.get('title')}")
    if any("Retract" in y for y in x.get("types", [])): bad += 1; print("RETRACTED", p, by)
print(len(R), "new sources,", bad, "problems")
