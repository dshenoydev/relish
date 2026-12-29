"""usage: python -P calcium_fetch.py search "<query>" [n] | get <outdir> PMCID... (Europe PMC, open access only)"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

BASE = "https://www.ebi.ac.uk/europepmc/webservices/rest"


def fetch(url):
    time.sleep(0.4)
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "relish-research/1.0"}), timeout=60).read()


sys.stdout.reconfigure(encoding="utf-8")
if sys.argv[1] == "search":
    n = sys.argv[3] if len(sys.argv) > 3 else "6"
    q = urllib.parse.urlencode({"query": sys.argv[2], "format": "json", "pageSize": n, "resultType": "lite"})
    d = json.loads(fetch(BASE + "/search?" + q))
    print("##", sys.argv[2], "hits", d.get("hitCount"))
    for r in d["resultList"]["result"]:
        print(r.get("pmid"), r.get("pmcid"), "OA=" + str(r.get("isOpenAccess")), r.get("pubYear"), r.get("journalTitle"), "|", r.get("title"))
else:
    for p in sys.argv[3:]:
        try:
            x = fetch(f"{BASE}/{p}/fullTextXML").decode("utf-8")
        except Exception as e:
            print(p, "FAIL", e)
            continue
        t = re.sub(r"<xref[^>]*>.*?</xref>", "", x, flags=re.S)
        t = re.sub(r"<ref-list.*?</ref-list>", "", t, flags=re.S)
        t = re.sub(r"</(p|title|sec|article-title|caption|tr)>", "\n", t)
        t = html.unescape(re.sub(r"<[^>]+>", " ", t))
        t = re.sub(r"[ \t]+", " ", t)
        open(os.path.join(sys.argv[2], p + ".txt"), "w", encoding="utf-8").write(t)
        lic = re.search(r"<license[^>]*>.*?</license>", x, re.S)
        print(p, len(t), re.sub(r"<[^>]+>", " ", lic.group(0))[:160] if lic else "no licence tag")
