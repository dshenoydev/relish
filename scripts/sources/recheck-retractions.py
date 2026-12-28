# Has any cited paper been retracted or flagged since research/sources/records.json was built?
#   python -P scripts/sources/recheck-retractions.py [--limit N]
# Asks PubMed (by PMID; also PubMed links under src/ that have no record yet) and Crossref (DOI-only records).
# Writes nothing. A link with no record is listed if retracted or under concern, whenever that happened.
# Exit 0: nothing to look at. 1: something to look at. 2: some records could not be checked.
import argparse, glob, json, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AGENT = {"User-Agent": "citation-check"}
KINDS = {"RetractionIn": "retracted", "RetractedandRepublishedIn": "retracted", "ExpressionOfConcernIn": "concern",
         "ErratumIn": "corrected", "CorrectedandRepublishedIn": "corrected"}

ap = argparse.ArgumentParser()
ap.add_argument("--limit", type=int, default=0, help="check only the first N of each kind (a quick test)")
args = ap.parse_args()

records = json.load(open(os.path.join(ROOT, "research/sources/records.json"), encoding="utf-8"))
known, urls, by_doi = {}, {}, {}
for r in records:
    had = {n["kind"] for n in r.get("notices") or []}
    if r.get("pmid"):
        known[r["pmid"]] = had; urls[r["pmid"]] = r["url"]
    elif r.get("doi"):
        by_doi[r["doi"]] = (had, r["url"])
for f in glob.glob(os.path.join(ROOT, "src/**/*.js*"), recursive=True):
    for p in re.findall(r"pubmed\.ncbi\.nlm\.nih\.gov/(\d+)", open(f, encoding="utf-8").read()):
        if p not in known:
            known[p] = set(); urls[p] = f"https://pubmed.ncbi.nlm.nih.gov/{p}/"

new, older, unchecked = [], [], []  # older: notices on links that have no record to compare against
recorded = {r["pmid"] for r in records if r.get("pmid")}
pmids = sorted(known)[: args.limit or None]
for i in range(0, len(pmids), 150):
    batch = pmids[i:i + 150]
    body = urllib.parse.urlencode({"db": "pubmed", "id": ",".join(batch), "retmode": "xml", "tool": "citation-check"}).encode()
    try:
        req = urllib.request.Request("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi", data=body, headers=AGENT)
        root = ET.fromstring(urllib.request.urlopen(req, timeout=60).read())
    except Exception as e:
        print(f"PubMed batch failed: {e}"); unchecked += batch; continue
    seen = set()
    for a in root.findall("PubmedArticle"):
        p = a.findtext("MedlineCitation/PMID"); seen.add(p)
        now = {KINDS[c.get("RefType")] for c in a.iter("CommentsCorrections") if c.get("RefType") in KINDS}
        if any(t.text == "Retracted Publication" for t in a.iter("PublicationType")):
            now.add("retracted")
        for k in sorted(now - known.get(p, set())):
            (new if p in recorded or k != "corrected" else older).append((k, urls.get(p, p)))
    unchecked += [p for p in batch if p not in seen]  # books and withdrawn ids land here
    time.sleep(0.5)

dois = sorted(by_doi)[: args.limit or None]
for d in dois:
    had, url = by_doi[d]
    try:
        req = urllib.request.Request("https://api.crossref.org/works/" + urllib.parse.quote(d, safe="/"), headers=AGENT)
        m = json.load(urllib.request.urlopen(req, timeout=60))["message"]
    except Exception:
        unchecked.append(d); continue
    for u in m.get("updated-by") or []:
        t = (u.get("type") or "").lower()
        k = "retracted" if "retract" in t else "concern" if "concern" in t else "corrected" if "correct" in t or "errat" in t else None
        if k and k not in had:
            new.append((k, url))
    time.sleep(0.2)

for k, url in sorted(set(new), key=lambda x: (x[0] != "retracted", x)):
    print(f"{k.upper()}: {url}")
for k, url in sorted(set(older)):
    print(f"corrected, no record to compare: {url}")
for u in unchecked:
    print(f"NOT CHECKED: {u}")
print(f"{len(pmids)} PubMed ids and {len(dois)} DOIs asked; {len(set(new))} to look at; {len(set(older))} corrections without a record; {len(unchecked)} not checked")
sys.exit(1 if new else 2 if unchecked else 0)
