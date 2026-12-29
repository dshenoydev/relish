"""usage: python -P calcium_pdb.py "<protein name>" [n] - RCSB PDB text search, prints id, title, organism, method (RCSB public search API)"""
import sys, json, urllib.request
sys.stdout.reconfigure(encoding="utf-8")
q = {"query": {"type": "terminal", "service": "full_text", "parameters": {"value": sys.argv[1]}},
     "return_type": "entry", "request_options": {"paginate": {"start": 0, "rows": int(sys.argv[2]) if len(sys.argv) > 2 else 8},
     "sort": [{"sort_by": "score", "direction": "desc"}]}}
req = urllib.request.Request("https://search.rcsb.org/rcsbsearch/v2/query?json=" + urllib.parse.quote(json.dumps(q)), headers={"User-Agent": "relish-research/1.0"})
import urllib.parse
ids = [h["identifier"] for h in json.loads(urllib.request.urlopen(req, timeout=60).read()).get("result_set", [])]
for i in ids:
    d = json.loads(urllib.request.urlopen("https://data.rcsb.org/rest/v1/core/entry/" + i, timeout=60).read())
    org = ""
    try:
        org = d["rcsb_entity_source_organism"][0]["ref_organism_name"] if "rcsb_entity_source_organism" in d else ""
    except Exception:
        pass
    print(i, "|", d["struct"]["title"][:120], "|", d.get("exptl", [{}])[0].get("method"), "|", d.get("rcsb_entry_info", {}).get("resolution_combined"), "|", org)
