"""Every quote in a ladder file must appear in the saved page text. Usage: python check.py <ladder.json> <cache dir>."""
import json, re, sys
d = json.load(open(sys.argv[1], encoding="utf-8"))
norm = lambda s: re.sub(r"\W+", " ", s.replace("\u2013", "-")).lower().strip()
bad = n = 0
for k, s in d["sources"].items():
    t = norm(open("%s/%s.txt" % (sys.argv[2], s["file"]), encoding="utf-8").read())
    for q in s["quotes"]:
        n += 1
        if norm(q) not in t:
            bad += 1; print("MISSING", k, q)
used = [i for x in d["sections"] for q in x["qs"] for i in q["src"]] + d["word"]["src"] + [i for p in d["puzzles"] for i in p["src"]]
for i in set(used) - set(d["sources"]):
    bad += 1; print("UNKNOWN", i)
print(n, "quotes,", len(d["sources"]), "sources,", bad, "problems")
sys.exit(1 if bad else 0)
