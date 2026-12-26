# Take checked summaries into the repo. Only entries a second reader passed ("checked": true) are taken; the rest wait.
#   python -P scripts/sources/merge-summaries.py D:/scratch/relish-sources/units
# Reads <units>/checked-NNN.json, writes research/sources/summaries/unit-NNN.json (the quotes the writers and checkers
# kept as evidence stay outside the repo). Then run build-records.py so the panel shows them.
import sys, os, re, json, glob
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out = os.path.join(ROOT, "research/sources/summaries"); os.makedirs(out, exist_ok=True)
KEEP = ("id", "url", "kindPlain", "who", "found", "limits", "read", "channel", "checked", "checkedNote")
BAD = re.compile(r"\u2014|\b(clean eating|cheat|detox|guilt[- ]free)\b", re.I)
took = wait = 0
for f in sorted(glob.glob(os.path.join(sys.argv[1], "checked-*.json"))):
    rows = []
    for x in json.load(open(f, encoding="utf-8")):
        ok = x.get("checked") is True and x.get("found") and x.get("limits") and x.get("read") in ("FULL", "PART", "ABSTRACT")
        if ok and BAD.search(" ".join(str(x.get(k, "")) for k in ("kindPlain", "who", "found", "limits"))):
            print("  held (house style):", x["id"]); ok = False
        if ok: rows.append({k: x[k] for k in KEEP if x.get(k) not in (None, "")}); took += 1
        else: wait += 1
    name = os.path.basename(f).replace("checked-", "unit-")
    json.dump(rows, open(os.path.join(out, name), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
print(f"summaries taken: {took}; waiting (not checked, not read or held): {wait}")
