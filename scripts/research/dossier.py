# One article beside the abstracts it cites and who was studied.   python -P scripts/research/dossier.py slug [slug ...]
import json, sys
sys.stdout.reconfigure(encoding="utf-8")
sx = json.load(open("research/sex-split.json", encoding="utf-8")); rec = json.load(open("C:/Temp/relish/sex/records.json", encoding="utf-8"))
try: rd = json.load(open("research/sources-read.json", encoding="utf-8"))
except Exception: rd = {}
rd = {v.get("url", "").rstrip("/"): v for v in rd.values() if isinstance(v, dict)}
prob = open("research/sources-reread-problems-2026-12-14.md", encoding="utf-8").read().split("\n- **")
for s in sys.argv[1:]:
    a = json.load(open(f"src/articles/content/{s}.json", encoding="utf-8"))
    print(f"\n######## {s}\n{a['title']} | {a['dek']}\nsensitive={a.get('sensitive')} tags={a.get('tags')}\nSKIM: {a.get('skim')}")
    for sec in a["sections"]:
        print("==", sec["title"])
        for st in sec["steps"]: f = st.get("fact") or {}; print(" -", st["text"], f"\n     CLAIM[{f['src']}] {f['claim']}" if f else "")
    print("CHECKLIST:", a["takeaway"]["checklist"]); print("CARE:", a["careLine"])
    for k, r in a["refs"].items():
        u = r["url"].rstrip("/"); e = sx.get(u, {}); p = rec.get(e.get("pmid") or "", {})
        print(f"\nREF {k} | {r['title']} | {u}\n   studied: {e.get('sex', 'not looked up')} ({e.get('basis')}) | earlier read: {rd.get(u, {}).get('read', 'none')}\n   {p.get('abstract', '')[:1900] or 'no abstract on PubMed'}")
    for q in prob:
        if f"`{s}`" in q[:120] and "(myth line)" not in q: print("KNOWN PROBLEM: **" + q.strip())
