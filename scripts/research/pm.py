# Search or read PubMed from the command line (NCBI E-utilities, cached). Read the abstract before citing anything.
#   python -P scripts/research/pm.py find "sleep restriction appetite women" [n]
#   python -P scripts/research/pm.py read 23115396 [pmid ...]
import sys, os, json, re, time, urllib.request, urllib.parse
import xml.etree.ElementTree as ET
sys.stdout.reconfigure(encoding="utf-8")
C = "C:/Temp/relish/sex/pm"; os.makedirs(C, exist_ok=True)
def get(path, **q):
    q["tool"] = "citation-check"; key = os.path.join(C, re.sub(r"\W+", "_", path + json.dumps(q, sort_keys=True))[:150])
    if os.path.exists(key): return open(key, encoding="utf-8").read()
    for k in range(5):
        time.sleep(.8 + 2 * k)
        try: t = urllib.request.urlopen("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/" + path + "?" + urllib.parse.urlencode(q), timeout=40).read().decode("utf-8"); break
        except Exception as e: err = e
    else: raise SystemExit(f"not answering: {err}")
    open(key, "w", encoding="utf-8").write(t); return t
def show(ids, full):
    for a in ET.fromstring(get("efetch.fcgi", db="pubmed", id=",".join(ids), retmode="xml")).iter("PubmedArticle"):
        j = a.findtext(".//Journal/ISOAbbreviation"); y = a.findtext(".//PubDate/Year") or a.findtext(".//PubDate/MedlineDate"); au = a.findtext(".//Author/LastName")
        ab = " ".join((t.get("Label", "") + ": " if t.get("Label") else "") + "".join(t.itertext()) for t in a.iter("AbstractText")); mesh = [m.text for m in a.iter("DescriptorName")]; ty = [t.text for t in a.iter("PublicationType")]
        doi = next((i.text for i in a.iter("ArticleId") if i.get("IdType") == "doi"), ""); print(f"\nPMID {a.findtext('.//PMID')} | {au} {y} {j} | doi {doi}\n{''.join(a.find('.//ArticleTitle').itertext())}\n[{'; '.join(x for x in mesh if x in ('Male', 'Female', 'Animals'))}] {'RETRACTED ' if any('Retract' in t for t in ty) else ''}{', '.join(ty[:3])}\n{ab if full else ab[:420]}")
if sys.argv[1] == "read": show(sys.argv[2:], True)
else:
    ids = json.loads(get("esearch.fcgi", db="pubmed", term=sys.argv[2], retmode="json", retmax=sys.argv[3] if len(sys.argv) > 3 else "6", sort="relevance"))["esearchresult"]["idlist"]
    show(ids, False) if ids else print("nothing found for:", sys.argv[2])
