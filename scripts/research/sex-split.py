# Who was studied? For every source the articles cite: find its PubMed record (NCBI E-utilities), read the indexers'
# "Male"/"Female" check tags and the abstract, and count. Cached, so nothing is fetched twice.
#   python -P scripts/research/sex-split.py CACHE_DIR      -> research/sex-split.json
import json, re, sys, os, time, glob, urllib.request, urllib.parse
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
sys.stdout.reconfigure(encoding="utf-8")
C = sys.argv[1]; os.makedirs(C, exist_ok=True)
B = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
def get(path, **q):
    q["tool"] = "citation-check"; time.sleep(.4)
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(B + path, data=urllib.parse.urlencode(q).encode()), timeout=60).read().decode("utf-8")
        except Exception as e: print("retry", e, flush=True); time.sleep(4 * (k + 1))
    raise SystemExit("E-utilities not answering")
refs = defaultdict(lambda: dict(title="", by=set(), claims=[]))
for f in sorted(glob.glob("src/articles/content/*.json")):
    a = json.load(open(f, encoding="utf-8"))
    for i, r in (a.get("refs") or {}).items():
        x = refs[r["url"].rstrip("/")]; x["title"] = r["title"]; x["by"].add(a["slug"])
idf = os.path.join(C, "ids.json"); ids = json.load(open(idf)) if os.path.exists(idf) else {}
def save(): json.dump(ids, open(idf, "w"))
for n, u in enumerate(refs):
    if u in ids: continue
    m = re.search(r"pubmed\.ncbi\.nlm\.nih\.gov/(\d+)", u); d = re.search(r"(10\.\d{4,9}/[^\s?#]+)", urllib.parse.unquote(u)); p = re.search(r"PMC(\d+)", u)
    if m: ids[u] = m[1]
    elif p:
        t = get("elink.fcgi", dbfrom="pmc", db="pubmed", id=p[1], linkname="pmc_pubmed", retmode="json"); s = re.findall(r'"links":\s*\[\s*"?(\d+)', t); ids[u] = s[0] if s else None
    elif d:
        t = json.loads(get("esearch.fcgi", db="pubmed", term=f'"{d[1]}"[aid]', retmode="json"))["esearchresult"]["idlist"]; ids[u] = t[0] if len(t) == 1 else None
    else: ids[u] = None
    if n % 50 == 0: save(); print(n, len(refs), flush=True)
save()
recf = os.path.join(C, "records.json"); rec = json.load(open(recf, encoding="utf-8")) if os.path.exists(recf) else {}
todo = sorted({p for p in ids.values() if p and p not in rec})
for k in range(0, len(todo), 150):
    root = ET.fromstring(get("efetch.fcgi", db="pubmed", id=",".join(todo[k:k + 150]), retmode="xml"))
    for a in root.iter("PubmedArticle"):
        rec[a.findtext(".//PMID")] = dict(title="".join(a.find(".//ArticleTitle").itertext()), year=a.findtext(".//PubDate/Year") or (a.findtext(".//PubDate/MedlineDate") or "")[:4],
            mesh=[m.text for m in a.iter("DescriptorName")], types=[t.text for t in a.iter("PublicationType")], abstract=" ".join("".join(t.itertext()) for t in a.iter("AbstractText")))
    json.dump(rec, open(recf, "w", encoding="utf-8"), ensure_ascii=False); print("records", len(rec), flush=True)
W, M = r"\b(women|woman|females?|girls|mothers|postmenopausal|premenopausal|pregnan\w+)\b", r"\b(men|males?|boys|fathers)\b"
out = {}
for u, x in refs.items():
    r = rec.get(ids[u] or ""); e = dict(title=x["title"], cited_by=sorted(x["by"]), pmid=ids[u])
    if r:
        mesh = set(r["mesh"]); t = r["title"] + " " + r["abstract"]; f, m = "Female" in mesh, "Male" in mesh; w, n = bool(re.search(W, t, re.I)), bool(re.search(M, t, re.I))
        e.update(year=r["year"], human="Humans" in mesh or not mesh, types=r["types"], basis="pubmed tags" if f or m else "abstract words" if w or n else "none",
                 sex="both" if f and m else "women only" if f else "men only" if m else "both" if w and n else "women only" if w else "men only" if n else "not stated")
        if mesh and "Humans" not in mesh: e["sex"] = "not a human study"
    else: e.update(sex="no pubmed record", basis="none")
    out[u] = e
json.dump(out, open("research/sex-split.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
print(Counter(e["sex"] for e in out.values())); print(Counter((e["sex"], e["basis"]) for e in out.values()))
