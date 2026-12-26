# One record per source the site cites, for the in-page source panel (src/sources/).
#   python -P scripts/sources/build-records.py --cache D:/scratch/relish-sources/cache [--offline]
# Reads the site's own source lists (collect()), asks Europe PMC, PubMed and Crossref for each scholarly record
# (cached on disk, generic client name, nothing personal), and writes:
#   research/sources/records.json        every record (abstract text only where the licence allows reuse)
#   research/sources/claims.json         the sentences on our pages that rest on each source (for writers and checkers)
#   research/sources/report.md           how many resolve, title mismatches, retractions and corrections
#   research/sources/title-mismatch.tsv  record title against the title our pages give
#   public/sources/<nn>.json             64 shards the panel fetches on demand (id -> record + checked summary)
# Nothing is ever filled in from memory: a field the record does not carry stays empty.
import sys, os, re, json, glob, time, html, argparse, difflib, collections
import urllib.request, urllib.parse, urllib.error
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser()
ap.add_argument("--cache", required=True)
ap.add_argument("--offline", action="store_true", help="use only what is cached")
A = ap.parse_args()
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UA = "citation-check/1.0"
SHARDS = 64
OPEN_LICENCES = {"cc by": "CC BY", "cc0": "CC0"}  # abstracts shown verbatim only under these (see ABSTRACTS.md)


# ---------- keys ----------
def norm(url):
    u = url.strip()
    u = re.sub(r"#.*$", "", u)
    u = re.sub(r"^https?://", "", u, flags=re.I)
    u = re.sub(r"^www\.", "", u, flags=re.I)
    return u.rstrip("/").lower()


def fnv(s):
    h = 0x811C9DC5
    for b in s.encode("utf-8"):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h


def ids_of(url):
    k = norm(url)
    m = re.match(r"pubmed\.ncbi\.nlm\.nih\.gov/(\d+)", k)
    if m: return {"pmid": m.group(1)}
    m = re.match(r"(?:pmc\.ncbi\.nlm\.nih\.gov|ncbi\.nlm\.nih\.gov/pmc)/articles/(pmc\d+)", k)
    if m: return {"pmcid": m.group(1).upper()}
    m = re.match(r"(?:dx\.)?doi\.org/(10\..+)$", k)
    if m: return {"doi": urllib.parse.unquote(m.group(1))}
    m = re.match(r"europepmc\.org/(?:article/med|abstract/med)/(\d+)", k)
    if m: return {"pmid": m.group(1)}
    return {}


# ---------- the site's own source lists ----------
def collect():
    """-> {key: {url, titles:set, cited_by:set, uses:int}}, claims {key: [{page, text}]}"""
    S, claims = {}, collections.defaultdict(list)

    def add(url, title, page):
        if not url or not re.match(r"https?://", url): return None
        k = norm(url)
        s = S.setdefault(k, {"url": url, "titles": [], "cited_by": [], "uses": 0})
        if title and title not in s["titles"]: s["titles"].append(title)
        if page not in s["cited_by"]: s["cited_by"].append(page)
        return k

    for f in sorted(glob.glob(os.path.join(ROOT, "src/articles/content/*.json"))):
        d = json.load(open(f, encoding="utf-8"))
        page = "/articles/" + d["slug"]
        refs = d.get("refs") or {}
        key = {rid: add(r.get("url"), r.get("title"), page) for rid, r in refs.items()}

        def use(rid, text):
            k = key.get(rid)
            if k and text:
                S[k]["uses"] += 1
                claims[k].append({"page": page, "text": text})

        for sec in d.get("sections") or []:
            for st in sec.get("steps") or []:
                if st.get("fact"): use(st["fact"].get("src"), st["fact"].get("claim") or st.get("text"))
        for it in (d.get("checkpoint") or {}).get("items") or []:
            use(it.get("src"), it.get("why"))
        arc = d.get("arc") or {}
        for part in ("proof", "why", "women"):
            p = arc.get(part) or {}
            for rid in p.get("src") or []: use(rid, p.get("text"))
    return S, claims


# ---------- fetching, cached ----------
def fetch(kind, name, url, headers=None):
    p = os.path.join(A.cache, kind, re.sub(r"[^\w.-]+", "_", name)[:140])
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    if A.offline: return None
    os.makedirs(os.path.dirname(p), exist_ok=True)
    err = None
    for k in range(4):
        time.sleep(0.5 + 2 * k)
        try:
            rq = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
            t = urllib.request.urlopen(rq, timeout=60).read().decode("utf-8")
            open(p, "w", encoding="utf-8").write(t)
            return t
        except urllib.error.HTTPError as e:
            err = e
            if e.code in (404, 400): open(p, "w", encoding="utf-8").write(""); return ""
            if e.code in (401, 403): return None  # a wall is a stop
        except Exception as e:
            err = e
    print("  not answering:", kind, name, err, file=sys.stderr)
    return None


def epmc(queries, tag):
    """queries: list of Europe PMC query atoms; -> list of core results"""
    out = []
    for i in range(0, len(queries), 20):
        q = " OR ".join(queries[i:i + 20])
        t = fetch("epmc", f"{tag}-{fnv(q)}", "https://www.ebi.ac.uk/europepmc/webservices/rest/search?" + urllib.parse.urlencode(
            {"query": q, "format": "json", "resultType": "core", "pageSize": 100}))
        if t: out += json.loads(t).get("resultList", {}).get("result", [])
    return out


def pubmed(pmids):
    out = {}
    pmids = sorted(set(pmids), key=int)
    for i in range(0, len(pmids), 100):
        chunk = pmids[i:i + 100]
        t = fetch("pubmed", "efetch-" + fnv(",".join(chunk)), "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?" + urllib.parse.urlencode(
            {"db": "pubmed", "id": ",".join(chunk), "retmode": "xml", "tool": "citation-check"}))
        if not t: continue
        for a in ET.fromstring(t):
            pm = a.findtext(".//PMID")
            if pm: out[pm] = a
    return out


def crossref(doi):
    t = fetch("crossref", doi, "https://api.crossref.org/works/" + urllib.parse.quote(doi, safe="/"))
    return json.loads(t)["message"] if t else None


# ---------- reading a record ----------
def text(el):
    return re.sub(r"\s+", " ", "".join(el.itertext())).strip() if el is not None else ""


def strip_tags(s):
    s = re.sub(r"<h4>(.*?)</h4>", lambda m: m.group(1).strip().rstrip(":") + ": ", s or "", flags=re.S | re.I)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


AGES = ["Infant, Newborn", "Infant", "Child, Preschool", "Child", "Adolescent", "Young Adult", "Adult", "Middle Aged", "Aged", "Aged, 80 and over", "Pregnancy"]
DESIGN = ["Cohort Studies", "Prospective Studies", "Retrospective Studies", "Longitudinal Studies", "Follow-Up Studies", "Cross-Sectional Studies",
          "Case-Control Studies", "Cross-Over Studies", "Double-Blind Method", "Single-Blind Method", "Surveys and Questionnaires", "Nutrition Surveys",
          "Mendelian Randomization Analysis", "Feeding Trials", "Pilot Projects"]
NOTICE = {"RetractionIn": "retracted", "ErratumIn": "corrected", "ExpressionOfConcernIn": "concern", "CorrectedandRepublishedIn": "corrected",
          "RetractedandRepublishedIn": "retracted", "UpdateIn": "updated"}


def from_pubmed(a):
    art = a.find(".//Article")
    r = {"from": "PubMed", "pmid": a.findtext(".//PMID"), "title": text(art.find("ArticleTitle")).rstrip(".") if art is not None else text(a.find(".//BookTitle"))}
    au = []
    for x in (art.findall("./AuthorList/Author") if art is not None else a.iter("Author")):
        if x.findtext("LastName"): au.append({"family": x.findtext("LastName"), "initials": x.findtext("Initials") or ""})
        elif x.findtext("CollectiveName"): au.append({"group": x.findtext("CollectiveName")})
    r["authors"] = au
    r["journal"] = a.findtext(".//Journal/ISOAbbreviation") or a.findtext(".//Journal/Title") or ""
    r["journalFull"] = a.findtext(".//Journal/Title") or ""
    y = a.findtext(".//JournalIssue/PubDate/Year") or (a.findtext(".//JournalIssue/PubDate/MedlineDate") or "")[:4] or a.findtext(".//PubMedPubDate[@PubStatus='pubmed']/Year") or ""
    r["year"] = y
    r["types"] = [t.text for t in a.iter("PublicationType")]
    mesh = [m.text for m in a.iter("DescriptorName")]
    r["mesh"] = mesh
    for i in a.findall("./PubmedData/ArticleIdList/ArticleId"):  # not .iter(): the reference list carries other papers' ids
        if i.get("IdType") == "doi" and i.text: r["doi"] = i.text.lower()
        if i.get("IdType") == "pmc" and i.text: r["pmcid"] = i.text
    notes = []
    for c in a.findall("./MedlineCitation/CommentsCorrectionsList/CommentsCorrections"):
        k = NOTICE.get(c.get("RefType"))
        if k: notes.append({"kind": k, "where": c.findtext("RefSource") or "", "pmid": c.findtext("PMID") or ""})
    if any("Retracted Publication" == t for t in r["types"]) and not any(n["kind"] == "retracted" for n in notes):
        notes.append({"kind": "retracted", "where": "PubMed publication type", "pmid": ""})
    r["notices"] = notes
    r["hasAbstract"] = a.find(".//Abstract/AbstractText") is not None
    return r


def from_epmc(e):
    r = {"from": "Europe PMC", "title": strip_tags(e.get("title", "")).rstrip("."), "year": e.get("pubYear", ""), "journal": (e.get("journalInfo") or {}).get("journal", {}).get("isoabbreviation") or (e.get("journalInfo") or {}).get("journal", {}).get("title") or (e.get("bookOrReportDetails") or {}).get("publisher", ""),
         "journalFull": (e.get("journalInfo") or {}).get("journal", {}).get("title", "")}
    au = []
    for x in (e.get("authorList") or {}).get("author", []):
        if x.get("lastName"): au.append({"family": x["lastName"], "initials": x.get("initials", "")})
        elif x.get("collectiveName"): au.append({"group": x["collectiveName"]})
    r["authors"] = au
    r["types"] = (e.get("pubTypeList") or {}).get("pubType", [])
    r["mesh"] = [m.get("descriptorName") for m in (e.get("meshHeadingList") or {}).get("meshHeading", [])]
    for k in ("pmid", "pmcid"):
        if e.get(k): r[k] = e[k]
    if e.get("doi"): r["doi"] = e["doi"].lower()
    r["notices"] = []
    r["hasAbstract"] = bool(e.get("abstractText"))
    return r


def from_crossref(m):
    r = {"from": "Crossref", "title": strip_tags(" ".join(m.get("title") or [])).rstrip("."), "doi": (m.get("DOI") or "").lower(),
         "journal": " ".join(m.get("short-container-title") or m.get("container-title") or []) or m.get("publisher", ""), "journalFull": " ".join(m.get("container-title") or [])}
    au = []
    for x in m.get("author") or []:
        if x.get("family"): au.append({"family": x["family"], "initials": "".join(w[0] for w in re.split(r"[\s.-]+", x.get("given", "")) if w)})
        elif x.get("name"): au.append({"group": x["name"]})
    r["authors"] = au
    dp = (m.get("published") or m.get("issued") or {}).get("date-parts") or [[None]]
    r["year"] = str(dp[0][0]) if dp[0] and dp[0][0] else ""
    r["types"] = [m.get("type", "")]
    r["mesh"] = []
    notes = []
    for u in m.get("updated-by") or []:
        t = (u.get("type") or "").lower()
        k = "retracted" if "retract" in t else "concern" if "concern" in t else "corrected" if ("correct" in t or "errat" in t) else None
        if k: notes.append({"kind": k, "where": "doi:" + (u.get("DOI") or ""), "pmid": ""})
    r["notices"] = notes
    r["hasAbstract"] = bool(m.get("abstract"))
    return r


def study_kind(types, mesh):
    """Plain label, only from how the index files the paper. '' when the index says nothing useful."""
    T, M = set(types), set(mesh)
    order = [("Meta-Analysis", "Meta-analysis"), ("Systematic Review", "Systematic review"), ("Randomized Controlled Trial", "Randomised controlled trial"),
             ("Practice Guideline", "Practice guideline"), ("Guideline", "Guideline"), ("Consensus Development Conference", "Consensus statement"),
             ("Clinical Trial", "Clinical trial"), ("Controlled Clinical Trial", "Controlled trial"), ("Observational Study", "Observational study"),
             ("Review", "Review"), ("Case Reports", "Case report"), ("Editorial", "Editorial"), ("Comment", "Commentary"), ("Letter", "Letter"),
             ("Comparative Study", "Comparative study")]
    kind = next((lab for t, lab in order if t in T), "")
    design = [d for d in DESIGN if d in M]
    if not kind:
        for d, lab in (("Cohort Studies", "Cohort study"), ("Prospective Studies", "Cohort study"), ("Longitudinal Studies", "Cohort study"), ("Case-Control Studies", "Case-control study"),
                       ("Cross-Sectional Studies", "Cross-sectional study"), ("Cross-Over Studies", "Cross-over study"), ("Surveys and Questionnaires", "Survey"), ("Nutrition Surveys", "Survey")):
            if d in M: kind = lab; break
    return kind, design


def who(mesh):
    M = set(mesh)
    if not M: return None
    w = {"humans": "Humans" in M, "animals": "Animals" in M and "Humans" not in M, "female": "Female" in M, "male": "Male" in M, "ages": [a for a in AGES if a in M]}
    for sp in ("Mice", "Rats", "Swine", "Dogs", "Rabbits"):
        if sp in M and w["animals"]: w["species"] = sp
    return w


def tnorm(s):
    return re.sub(r"[^a-z0-9 ]+", " ", html.unescape(s or "").lower()).split()


def title_score(ours, theirs):
    """How well one of our titles matches the record's: 1 = same, under .6 = looks like a different paper."""
    a, b = tnorm(ours), tnorm(theirs)
    if not a or not b: return 0.0
    ratio = difflib.SequenceMatcher(None, " ".join(a), " ".join(b)).ratio()
    sb = set(b); stop = {"the", "a", "an", "of", "and", "in", "on", "for", "to", "with", "by", "from"}
    aw = [w for w in a if w not in stop]; bw = [w for w in b if w not in stop]
    cover = sum(w in set(aw) for w in bw) / max(1, len(bw))      # how much of the record's title our title carries
    inside = sum(w in sb for w in aw) / max(1, len(aw))          # how much of our title is in the record's
    return round(max(ratio, min(cover, 1) * .5 + inside * .5, cover if len(bw) >= 4 else 0), 3)


# ---------- main ----------
S, CLAIMS = collect()
print(f"sources on the site: {len(S)} links, {sum(len(v['cited_by']) for v in S.values())} citations")
for k, s in S.items(): s["ids"] = ids_of(s["url"])
pmids = {s["ids"]["pmid"] for s in S.values() if "pmid" in s["ids"]}
pmcids = {s["ids"]["pmcid"] for s in S.values() if "pmcid" in s["ids"]}
dois = {s["ids"]["doi"] for s in S.values() if "doi" in s["ids"]}
print(f"with an identifier: {len(pmids)} PubMed, {len(pmcids)} PMC, {len(dois)} DOI")

E = {}  # by 'pmid:..', 'pmcid:..', 'doi:..'
def take(results):
    for e in results:
        if e.get("pmid") and e.get("source") == "MED": E["pmid:" + e["pmid"]] = e
        if e.get("pmcid"): E.setdefault("pmcid:" + e["pmcid"].upper(), e)
        if e.get("doi"):
            cur = E.get("doi:" + e["doi"].lower())
            if not cur or (e.get("source") == "MED" and cur.get("source") != "MED"): E["doi:" + e["doi"].lower()] = e
take(epmc([f"(EXT_ID:{p} AND SRC:MED)" for p in sorted(pmids, key=int)], "pmid"))
take(epmc([f"PMCID:{p}" for p in sorted(pmcids)], "pmc"))
take(epmc([f'DOI:"{d}"' for d in sorted(dois)], "doi"))

for s in S.values():
    i = s["ids"]
    e = E.get("pmid:" + i["pmid"]) if "pmid" in i else E.get("pmcid:" + i["pmcid"]) if "pmcid" in i else E.get("doi:" + i["doi"]) if "doi" in i else None
    s["epmc"] = e
    if e and e.get("pmid") and e.get("source") == "MED": s["pmid"] = e["pmid"]
    if "pmid" in i: s["pmid"] = i["pmid"]
PM = pubmed([s["pmid"] for s in S.values() if s.get("pmid")])

read = {}
p = os.path.join(ROOT, "research/sources-read.json")
if os.path.exists(p):
    for v in json.load(open(p, encoding="utf-8")).values(): read[norm(v["url"])] = v

sums = {}
for f in glob.glob(os.path.join(ROOT, "research/sources/summaries/*.json")):
    for x in json.load(open(f, encoding="utf-8")): sums[x["id"]] = x

records, mismatch, flagged, unresolved = [], [], [], []
for k, s in sorted(S.items()):
    i = s["ids"]; scholarly = bool(i)
    r = {"id": fnv(k), "key": k, "url": s["url"], "ourTitle": s["titles"][0] if s["titles"] else "", "ourTitles": s["titles"], "citedBy": sorted(s["cited_by"]), "uses": s["uses"],
         "scholarly": scholarly, "resolved": False}
    rec = None
    if s.get("pmid") and s["pmid"] in PM: rec = from_pubmed(PM[s["pmid"]])
    elif s.get("epmc"): rec = from_epmc(s["epmc"])
    elif "doi" in i:
        m = crossref(i["doi"])
        if m: rec = from_crossref(m)
    if rec:
        r["resolved"] = True
        kind, design = study_kind(rec["types"], rec["mesh"])
        r.update({"from": rec["from"], "title": rec["title"], "authors": rec["authors"], "journal": rec["journal"], "journalFull": rec.get("journalFull", ""), "year": rec["year"],
                  "types": rec["types"], "studyKind": kind, "design": design, "who": who(rec["mesh"]), "notices": rec["notices"],
                  "pmid": rec.get("pmid") or s.get("pmid") or "", "pmcid": rec.get("pmcid") or i.get("pmcid") or (s.get("epmc") or {}).get("pmcid", ""), "doi": rec.get("doi") or i.get("doi") or ""})
        e = s.get("epmc") or {}
        lic = (e.get("license") or "").strip().lower()
        r["licence"] = lic
        r["hasAbstract"] = rec["hasAbstract"] or bool(e.get("abstractText"))
        if lic in OPEN_LICENCES and e.get("abstractText"):
            r["abstract"] = strip_tags(e["abstractText"])
            r["abstractLicence"] = OPEN_LICENCES[lic]
        # Europe PMC also lists retraction and correction notes
        for c in (e.get("commentCorrectionList") or {}).get("commentCorrection", []):
            t = (c.get("type") or "").lower()
            kd = "retracted" if "retraction in" in t else "concern" if "concern in" in t else "corrected" if ("erratum in" in t or "corrected and republished" in t) else None
            if kd and not any(n["kind"] == kd for n in r["notices"]): r["notices"].append({"kind": kd, "where": c.get("reference", ""), "pmid": c.get("id", "") if c.get("source") == "MED" else ""})
        sc = max((title_score(t, rec["title"]) for t in s["titles"]), default=0)
        r["titleMatch"] = sc
        if sc < 0.6: mismatch.append(r)
        if r["notices"]: flagged.append(r)
    elif scholarly:
        unresolved.append(r)
    v = read.get(k)
    r["read"] = v["read"] if v and v["read"] in ("FULL", "PART", "ABSTRACT", "NOT READ", "SUMMARY") else ""
    if v and v.get("read_note"): r["readNote"] = v["read_note"]
    if not scholarly: r["host"] = k.split("/")[0]
    r["_paper"] = "pmid:" + r["pmid"] if r.get("pmid") else "doi:" + r["doi"] if r.get("doi") else ""
    records.append(r)

# a checked summary belongs to the paper, so the same paper cited under another link (PubMed, DOI, PMC) gets it too
by_paper = {r["_paper"]: sums[r["id"]] for r in records if r["_paper"] and sums.get(r["id"], {}).get("checked")}
for r in records:
    pk = r.pop("_paper")
    sm = sums.get(r["id"]) or by_paper.get(pk)
    if sm and sm.get("checked"):
        r["summary"] = {x: sm[x] for x in ("found", "limits", "who", "kindPlain") if sm.get(x)}
        if not r["read"] and sm.get("read") in ("FULL", "PART", "ABSTRACT"): r["read"] = sm["read"]  # the checker's own reading

out = os.path.join(ROOT, "research/sources"); os.makedirs(out, exist_ok=True)
json.dump(records, open(os.path.join(out, "records.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=0)
json.dump({fnv(k): v for k, v in sorted(CLAIMS.items())}, open(os.path.join(out, "claims.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=0)

pub = os.path.join(ROOT, "public/sources"); os.makedirs(pub, exist_ok=True)
KEEP = ("url", "title", "ourTitle", "authors", "journal", "journalFull", "year", "studyKind", "design", "who", "notices", "pmid", "doi", "from", "read", "abstract", "abstractLicence", "hasAbstract", "summary", "host", "scholarly", "resolved")
shards = collections.defaultdict(dict)
for r in records:
    shards[int(r["id"], 16) % SHARDS][r["id"]] = {x: r[x] for x in KEEP if r.get(x) not in (None, "", [], False)}
for n in range(SHARDS):
    json.dump(shards[n], open(os.path.join(pub, "%02d.json" % n), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))

sch = [r for r in records if r["scholarly"]]
res = [r for r in sch if r["resolved"]]
with open(os.path.join(out, "title-mismatch.tsv"), "w", encoding="utf-8", newline="\n") as f:
    f.write("score\tid\turl\tour title\trecord title\tcited by\n")
    for r in sorted(mismatch, key=lambda r: r["titleMatch"]):
        f.write(f"{r['titleMatch']}\t{r['id']}\t{r['url']}\t{r['ourTitle']}\t{r['title']}\t{', '.join(r['citedBy'])}\n")
L = [f"# Source records: build report ({time.strftime('%Y-%m-%d')})", "",
     f"- Links cited on the pages read: **{len(records)}** ({sum(len(r['citedBy']) for r in records)} citations).",
     f"- With a scholarly identifier (PubMed, PMC or DOI): **{len(sch)}**. Resolved to a record: **{len(res)}** ({collections.Counter(r['from'] for r in res).most_common()}). Not resolved: **{len(unresolved)}**.",
     f"- Other links (guidelines, agencies, data pages; no bibliographic record asked for): **{len(records) - len(sch)}**.",
     f"- Record title does not match our title (score under 0.6; see title-mismatch.tsv): **{len(mismatch)}**.",
     f"- Records carrying a retraction, correction, update or expression-of-concern note: **{len(flagged)}** (retracted: {sum(any(n['kind'] == 'retracted' for n in r['notices']) for r in flagged)}).",
     f"- Abstract shown on the panel (licence CC BY or CC0 in Europe PMC): **{sum(1 for r in records if r.get('abstract'))}**; has an abstract we may not copy: {sum(1 for r in res if r.get('hasAbstract') and not r.get('abstract'))}.",
     f"- Licences as Europe PMC reports them: {collections.Counter(r.get('licence') or 'none stated' for r in res).most_common()}.",
     f"- How we read it (research/sources-read.json): {collections.Counter(r['read'] or 'not recorded' for r in records).most_common()}.",
     f"- Summaries checked and live: **{sum(1 for r in records if r.get('summary'))}**.", "",
     "## Retracted, corrected or flagged", ""]
for r in sorted(flagged, key=lambda r: (min(["retracted", "concern", "corrected", "updated"].index(n["kind"]) for n in r["notices"]), -len(r["citedBy"]))):
    L.append(f"- **{', '.join(sorted({n['kind'] for n in r['notices']}))}** {r['url']} | {r['title']} ({r['journal']} {r['year']}) | notes: {'; '.join(n['where'] for n in r['notices'])} | cited by: {', '.join(r['citedBy'])}")
L += ["", "## Not resolved (identifier given, no record found in Europe PMC, PubMed or Crossref)", ""]
for r in unresolved: L.append(f"- {r['url']} | our title: {r['ourTitle']} | cited by: {', '.join(r['citedBy'])}")
open(os.path.join(out, "report.md"), "w", encoding="utf-8", newline="\n").write("\n".join(L) + "\n")
print("\n".join(L[2:11]))
