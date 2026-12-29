"""Apple residue table from the official USDA Pesticide Data Program (PDP) files.

Inputs (all public domain):
  - PDP database zip for a calendar year, unpacked into a folder
    (USDA Ag Data Commons, DOI 10.15482/USDA.ADC/1520764):
    PDP<yy>Results.txt, PDP<yy>Samples.txt, "PDP ReferenceTables <year>.xlsx"
  - 40 CFR part 180 as XML from the eCFR public API
    https://www.ecfr.gov/api/versioner/v1/full/<date>/title-40.xml?part=180

Usage (the data folders are untrusted input; run with -P and keep them apart):
  python -P residues.py --pdp 2025=DIR --pdp 2024=DIR --cfr part180.xml --out residues.out.json
"""
import argparse
import collections
import json
import os
import re
import xml.etree.ElementTree as ET

import openpyxl

APPLE = "AP"
DETECT = {"O", "A", "R"}  # PDP "mean result" codes that mean a detection
UNIT_TO_PPM = {"M": 1.0, "B": 1e-3, "T": 1e-6}
# Apple rows, and the crop groups that include apple
CFR_APPLE_ROWS = re.compile(r"^(apple\b|apple,|fruit, pome|fruit, pome, group|pome fruit)", re.I)


def sheet(wb, name):
    return list(wb[name].iter_rows(values_only=True))


def pipe_rows(path):
    with open(path, encoding="latin-1") as fh:
        for line in fh:
            yield line.rstrip("\r\n").split("|")


def load_year(year, folder):
    yy = year[2:]
    wb = openpyxl.load_workbook(os.path.join(folder, f"PDP ReferenceTables {year}.xlsx"), read_only=True)
    names = {str(r[0]): r[1] for r in sheet(wb, "Pest Code") if r[0] is not None and r[1]}
    tol = {}
    for r in sheet(wb, "Tolerance"):
        if r[1] == APPLE:
            tol[str(r[0])] = {"value": str(r[2]), "unit": r[3], "note": r[4] or "", "comment": r[5] or ""}
    samples = {}
    for r in pipe_rows(os.path.join(folder, f"PDP{yy}Samples.txt")):
        if r[6] == APPLE:
            samples[r[0]] = {"month": r[3], "variety": r[8], "origin": r[9], "claim": r[13]}
    analyzed = collections.Counter()
    detected = collections.defaultdict(dict)  # pest -> sample -> ppm
    flags = collections.Counter()
    lods = collections.defaultdict(list)
    for r in pipe_rows(os.path.join(folder, f"PDP{yy}Results.txt")):
        if r[1] != APPLE:
            continue
        sample, pest, concen, lod, unit, annotate, mean = r[0], r[4], r[6], r[7], r[8], r[11], r[13]
        analyzed[(pest, sample)] += 1
        lods[pest].append(float(lod) * UNIT_TO_PPM[unit])
        if mean in DETECT and concen.strip():
            ppm = float(concen) * UNIT_TO_PPM[unit]
            detected[pest][sample] = max(ppm, detected[pest].get(sample, 0.0))
            if "V" in annotate or "X" in annotate:
                flags[(pest, annotate)] += 1
    per_pest = collections.Counter(p for p, _ in analyzed)
    return {
        "names": names, "tol": tol, "samples": samples, "per_pest": per_pest,
        "detected": detected, "flags": flags, "lods": lods,
    }


def cfr_tolerances(path):
    """section number -> {title, rows: [(commodity, ppm)]} for apple / pome-fruit rows."""
    out = {}
    for sec in ET.parse(path).getroot().iter("DIV8"):
        head = (sec.findtext("HEAD") or "").strip()
        rows = []
        for tr in sec.iter("TR"):
            cells = ["".join(c.itertext()).strip() for c in tr if c.tag in ("TD", "TH")]
            if len(cells) >= 2 and CFR_APPLE_ROWS.match(cells[0]):
                rows.append((cells[0], cells[1]))
        out[sec.attrib.get("N", "")] = {"head": head, "rows": rows}
    return out


def find_section(cfr, name):
    """Match a PDP compound name to a part 180 section by its heading."""
    base = re.sub(r"\(.*?\)", "", name).strip().lower()
    base = re.sub(r"\s+(sulfoxide|sulfone|metabolite)$", "", base)
    for num, sec in cfr.items():
        head = sec["head"].lower()
        if re.search(r"(^|[^a-z-])" + re.escape(base) + r"($|[^a-z-])", head):
            return num, sec
    return None, None


def num(text):
    try:
        return float(text)
    except ValueError:
        return None


def summarise(year, d, cfr):
    n = len(d["samples"])
    rows = []
    for pest, hits in d["detected"].items():
        tested = d["per_pest"][pest]
        name = d["names"].get(pest, pest)
        t = d["tol"].get(pest)
        tol_ppm = num(t["value"]) * UNIT_TO_PPM[t["unit"]] if t and num(t["value"]) is not None else None
        values = sorted(hits.values())
        section, sec = find_section(cfr, name)
        rows.append({
            "code": pest, "pesticide": name, "year": int(year), "samples": tested,
            "detections": len(hits), "detectedPct": round(100 * len(hits) / tested, 1),
            "medianOfDetectsPpm": round(values[len(values) // 2], 4),
            "maxPpm": round(values[-1], 4), "tolerancePpm": tol_ppm,
            "toleranceRaw": t, "cfrSection": section,
            "cfrRows": sec["rows"] if sec else [],
            "maxShareOfLimitPct": round(100 * values[-1] / tol_ppm, 1) if tol_ppm else None,
        })
    rows.sort(key=lambda r: (-r["detections"], r["pesticide"]))
    per_sample = collections.Counter()
    for hits in d["detected"].values():
        for s in hits:
            per_sample[s] += 1
    organic = [s for s, v in d["samples"].items() if v["claim"] == "PO"]
    org_hits = collections.Counter()
    for pest, hits in d["detected"].items():
        for s in hits:
            if d["samples"][s]["claim"] == "PO":
                org_hits[d["names"].get(pest, pest)] += 1
    counts = sorted(per_sample.get(s, 0) for s in d["samples"])
    return {
        "year": int(year), "samples": n,
        "months": sorted({v["month"] for v in d["samples"].values()}),
        "domestic": sum(v["origin"] == "1" for v in d["samples"].values()),
        "imported": sum(v["origin"] == "2" for v in d["samples"].values()),
        "compoundsTested": len(d["per_pest"]),
        "compoundsDetected": len(rows),
        "samplesWithNoDetection": sum(c == 0 for c in counts),
        "medianCompoundsPerSample": counts[n // 2],
        "maxCompoundsPerSample": counts[-1],
        "organicSamples": len(organic),
        "organicWithNoDetection": sum(per_sample.get(s, 0) == 0 for s in organic),
        "organicDetections": dict(org_hits.most_common()),
        "flags": {f"{d['names'].get(p, p)}|{a}": c for (p, a), c in d["flags"].items()},
        "rows": rows,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdp", action="append", required=True, help="YEAR=folder")
    ap.add_argument("--cfr", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    cfr = cfr_tolerances(a.cfr)
    out = {}
    for item in a.pdp:
        year, folder = item.split("=", 1)
        out[year] = summarise(year, load_year(year, folder), cfr)
    with open(a.out, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(out, fh, indent=1)


if __name__ == "__main__":
    main()
