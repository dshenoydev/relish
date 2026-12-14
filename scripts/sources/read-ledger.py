"""Build / refresh the read-method ledger for every distinct source the articles cite.

Usage:  python -P scripts/sources/read-ledger.py            (writes research/sources-read.json + prints counts)

Why: Amit's rule (2026-12-14) - every source record carries how it was read:
FULL, ABSTRACT, SUMMARY (a model's digest), PART, or NOT READ / NOT RECORDED.
Article refs hold only {title, url}, so the read method lives in this sidecar ledger,
keyed by the same normalised URL that kit/count-numbers.mjs uses for "distinct sources".
Existing ledger entries are kept; only new URLs are added (as NOT RECORDED).

Kind is a heuristic from the URL: "scholarly" (DOI, PubMed, PMC, journal hosts) needs the
open-full-text check; "web" (an organisation's own page) is the primary record itself.
"""
import glob
import json
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "research", "sources-read.json")
SCHOLARLY = re.compile(
    r"(doi\.org/|pubmed|ncbi\.nlm\.nih\.gov/pmc|europepmc|sciencedirect|springer|wiley|"
    r"nature\.com|thelancet|bmj\.com|jamanetwork|nejm|academic\.oup|cambridge\.org/core|"
    r"tandfonline|sagepub|frontiersin|mdpi\.com|plos|biomedcentral|cochranelibrary|"
    r"medrxiv|biorxiv|ajcn|jn\.nutrition|cell\.com|annals\.org|ahajournals|diabetesjournals)", re.I)


def norm(u):
    u = u.strip().lower()
    u = re.sub(r"^https?://", "", u)
    u = re.sub(r"^www\.", "", u)
    return u.rstrip("/")


def main():
    ledger = {}
    if os.path.exists(OUT):
        ledger = json.load(open(OUT, encoding="utf-8"))
    seen = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "src", "articles", "content", "*.json"))):
        d = json.load(open(f, encoding="utf-8"))
        slug = os.path.splitext(os.path.basename(f))[0]
        for r in (d.get("refs") or {}).values():
            if not r.get("url"):
                continue
            k = norm(r["url"])
            e = seen.setdefault(k, {"url": r["url"], "title": r.get("title", ""), "cited_by": []})
            if slug not in e["cited_by"]:
                e["cited_by"].append(slug)
    for k, e in seen.items():
        old = ledger.get(k, {})
        ledger[k] = {
            "url": e["url"], "title": e["title"],
            "kind": "scholarly" if SCHOLARLY.search(e["url"]) else "web",
            "read": old.get("read", "NOT RECORDED"),
            "read_note": old.get("read_note", ""),
            "open_copy": old.get("open_copy", ""),
            "cited_by": sorted(e["cited_by"]),
        }
    for k in list(ledger):
        if k not in seen:
            ledger[k]["cited_by"] = []
    with open(OUT, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(dict(sorted(ledger.items())), fh, ensure_ascii=False, indent=1)
    live = [v for v in ledger.values() if v["cited_by"]]
    print("distinct sources:", len(live))
    print("by kind:", dict(Counter(v["kind"] for v in live)))
    print("by read:", dict(Counter(v["read"] for v in live)))
    print("scholarly by read:", dict(Counter(v["read"] for v in live if v["kind"] == "scholarly")))


if __name__ == "__main__":
    sys.exit(main())
