"""Fold agent re-read results into research/sources-read.json and list claim problems.

Usage:  python -P scripts/sources/merge-reread.py <reread dir>

Reads <dir>/result-*.json. For each source sets read, read_note, channel, claim_verdicts.
Never downgrades: a FULL already in the ledger is not replaced by a weaker read.
Writes <dir>/claim-problems.md (every PARTLY / CONTRADICTS / NOT IN PAPER verdict) and prints counts.
"""
import glob
import json
import os
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LEDGER = os.path.join(ROOT, "research", "sources-read.json")
RANK = {"FULL": 4, "PART": 3, "ABSTRACT": 2, "SUMMARY": 1, "NOT READ": 0, "NOT RECORDED": -1}


def main():
    d = sys.argv[1]
    ledger = json.load(open(LEDGER, encoding="utf-8"))
    problems, verdicts = [], Counter()
    for f in sorted(glob.glob(os.path.join(d, "result-*.json"))):
        try:
            rows = json.load(open(f, encoding="utf-8"))
        except ValueError:
            print("unreadable", f)
            continue
        for r in rows:
            e = ledger.get(r.get("key"))
            if not e:
                print("unknown key", r.get("key"))
                continue
            new = r.get("read", "NOT READ")
            if RANK.get(new, 0) >= RANK.get(e["read"], -1):
                e.update(read=new, read_note=r.get("read_note", ""), channel=r.get("channel", ""),
                         unit=os.path.basename(f))
            e["claim_verdicts"] = r.get("claims", [])
            for c in r.get("claims", []):
                verdicts[c.get("verdict")] += 1
                if c.get("verdict") != "SUPPORTS":
                    problems.append((c.get("verdict"), c.get("article"), e["url"], c.get("claim"), c.get("evidence")))
    with open(LEDGER, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(ledger, fh, ensure_ascii=False, indent=1)
    with open(os.path.join(d, "claim-problems.md"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("# Claims the full paper does not plainly support\n\n")
        for v, a, u, c, ev in sorted(problems, key=lambda p: (str(p[0]), str(p[1]))):
            fh.write(f"- **{v}** `{a}` <{u}>\n  - claim: {c}\n  - paper: {ev}\n")
    live = [e for e in ledger.values() if e["cited_by"]]
    sch = [e for e in live if e["kind"] == "scholarly"]
    print("all sources by read:", dict(Counter(e["read"] for e in live)))
    print("scholarly by read:", dict(Counter(e["read"] for e in sch)))
    print("claim verdicts:", dict(verdicts))


if __name__ == "__main__":
    main()
