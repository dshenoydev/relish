"""Ask OpenAlex whether each scholarly source in research/sources-read.json has a legal open copy.

Usage:  python -P scripts/sources/oa-check.py [max_new_calls]

Adapted from C:/Temp/llm-access-atlas/tools/oa_check.py (sibling session's script), changed to
look works up by DOI, PubMed id or PMC id taken from our own URLs.
API   : https://api.openalex.org/works/<doi:|pmid:|pmcid:...> (documented public endpoint, no key).
Policy: keyless callers get 10 requests/s; this sends at most 2/s, one at a time, stops at the first 429.
Client: generic tool name only. Every response cached under C:/Temp/relish/oa-cache, never re-fetched;
every call logged to C:/Temp/relish/oa-cache/api_calls.log.
Writes the result into each ledger entry's "open_copy" field: "" (not asked), "none",
"no-id", "not-found", or "<oa_status> <url>".
"""
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LEDGER = os.path.join(ROOT, "research", "sources-read.json")
CACHE = "C:/Temp/relish/oa-cache"
UA = "oa-coverage-check/0.1 (research script)"
SELECT = "id,doi,title,publication_year,is_retracted,open_access,best_oa_location"


def work_id(url):
    u = urllib.parse.unquote(url)
    m = re.search(r"(10\.\d{4,9}/[^\s?#]+)", u)
    if m:
        return "doi:" + m.group(1).rstrip(".").lower()
    m = re.search(r"(PMC\d+)", u, re.I)
    if m:
        return "pmcid:" + m.group(1).upper()
    m = re.search(r"pubmed(?:\.ncbi\.nlm\.nih\.gov)?/(\d{5,9})", u)
    if m:
        return "pmid:" + m.group(1)
    return ""


def main():
    max_new = int(sys.argv[1]) if len(sys.argv) > 1 else 600
    os.makedirs(CACHE, exist_ok=True)
    log = open(os.path.join(CACHE, "api_calls.log"), "a", encoding="utf-8", newline="\n")
    ledger = json.load(open(LEDGER, encoding="utf-8"))
    new, stopped = 0, ""
    for k, e in ledger.items():
        if e["kind"] != "scholarly" or not e["cited_by"]:
            continue
        wid = work_id(e["url"])
        if not wid:
            e["open_copy"] = "no-id"
            continue
        path = os.path.join(CACHE, hashlib.sha1(wid.encode()).hexdigest() + ".json")
        if not os.path.exists(path):
            if stopped or new >= max_new:
                continue
            url = "https://api.openalex.org/works/" + urllib.parse.quote(wid, safe="/:") + "?select=" + SELECT
            stamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30) as r:
                    body, code = r.read().decode("utf-8"), r.status
            except urllib.error.HTTPError as ex:
                code, body = ex.code, json.dumps({"_error": ex.code})
            except Exception as ex:
                log.write(f"{stamp}\tGET\t{url}\tEXC {type(ex).__name__}\n")
                time.sleep(2)
                continue
            new += 1
            log.write(f"{stamp}\tGET\t{url}\t{code}\n")
            log.flush()
            if code == 429:
                stopped = "429"
                continue
            with open(path, "w", encoding="utf-8", newline="\n") as fh:
                fh.write(body)
            time.sleep(0.5)
        d = json.load(open(path, encoding="utf-8"))
        if "_error" in d:
            e["open_copy"] = "not-found"
            continue
        oa = d.get("open_access") or {}
        best = d.get("best_oa_location") or {}
        link = best.get("pdf_url") or best.get("landing_page_url") or oa.get("oa_url") or ""
        e["open_copy"] = f"{oa.get('oa_status')} {link}".strip() if oa.get("is_oa") else "none"
        if d.get("is_retracted"):
            e["retracted"] = True
    with open(LEDGER, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(ledger, fh, ensure_ascii=False, indent=1)
    sch = [e for e in ledger.values() if e["kind"] == "scholarly" and e["cited_by"]]
    print("new calls", new, "stopped", stopped or "no")
    print("open_copy:", Counter((e["open_copy"].split(" ")[0] or "not-asked") for e in sch))
    print("retracted:", [e["url"] for e in sch if e.get("retracted")])


if __name__ == "__main__":
    main()
