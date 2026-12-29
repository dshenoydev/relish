"""Write the data-only part of orchard.json from the output of residues.py
and the USDA NASS Quick Stats apple chemical-use CSV.

  python -P residues.orchard.py res.json nass_apple.csv orchard.json
"""
import csv
import json
import re
import sys

res = json.load(open(sys.argv[1], encoding="utf-8"))
y = res["2025"]

share, kind = {}, {}
for r in csv.DictReader(open(sys.argv[2], encoding="utf-8-sig")):
    if r["Year"] != "2025" or "PCT OF AREA" not in r["Data Item"] or "TOTAL" in r["Domain Category"]:
        continue
    m = re.search(r": \((.*) = \w+\)", r["Domain Category"])
    if not m:
        continue
    name, cls = m.group(1).lower(), r["Domain"].split(", ")[-1].lower()
    kind[name] = cls
    try:
        share[name] = float(r["Value"])
    except ValueError:
        pass

NOTES = {
    "Carbendazim (MBC)": "Compared with the thiophanate-methyl limit, which counts this breakdown product (40 CFR 180.371).",
    "Chlorpropham": "No apple limit is set; the database marks these results as a presumptive violation.",
    "Propiconazole": "No apple limit is listed; the database marks this result as a presumptive violation.",
    "DDT p,p'": "Limit shown is an FDA action level, not an EPA tolerance.",
    "Chlorpyrifos": "Limit from the current rule (40 CFR 180.342). The database reference table lists 0.1.",
}
rows = []
for r in y["rows"]:
    limit = r["tolerancePpm"]
    cfr = [v for c, v in r["cfrRows"] if "pomace" not in c.lower()]
    src = ["o-pdp"]
    if cfr:
        limit = float(cfr[0])
        src.append("o-cfr")
    row = {
        "pesticide": r["pesticide"], "what": kind.get(r["pesticide"].lower(), "class not stated in the survey"),
        "samples": r["samples"], "detectedPct": r["detectedPct"], "maxPpm": r["maxPpm"],
        "tolerancePpm": limit, "year": 2025, "src": src,
    }
    if r["pesticide"] in NOTES:
        row["note"] = NOTES[r["pesticide"]]
    rows.append(row)

top = sorted(((v, k) for k, v in share.items() if kind[k] in ("fungicide", "insecticide")), reverse=True)[:8]

doc = {
    "id": "orchard",
    "title": "In the orchard",
    "line": "What growers reported spraying, and what was measured on apples, beside the legal limit.",
    "cards": [
        {
            "id": "o-residues",
            "title": "What was measured on apples",
            "line": "Most samples carried small traces; the table puts each highest reading beside its legal limit.",
            "more": [
                f"In the first half of 2025 the USDA Pesticide Data Program analysed {y['samples']} apple samples for {y['compoundsTested']} compounds. It found {y['compoundsDetected']} of them at least once. {y['samplesWithNoDetection']} samples had none detected.",
                "A tolerance is the most residue the law allows on a food. It is measured in ppm (parts per million): milligrams of a chemical in each kilogram of apple.",
                f"Of {y['organicSamples']} samples labelled organic, {y['organicWithNoDetection']} had nothing detected. The data does not say how residues reached the others.",
            ],
            "facts": [
                {"k": "Compounds found on a typical (median) sample", "v": str(y["medianCompoundsPerSample"]), "src": ["o-pdp"]},
                {"k": "Most compounds on one sample", "v": str(y["maxCompoundsPerSample"]), "src": ["o-pdp"]},
                {"k": "Results marked as over a set tolerance", "v": "none", "src": ["o-pdp"]},
                {"k": "Results for a compound with no apple tolerance", "v": "3 (chlorpropham 2, propiconazole 1)", "src": ["o-pdp", "o-cfr"]},
            ],
            "src": ["o-pdp", "o-cfr"],
            "links": ["o-sprays"],
        },
        {
            "id": "o-sprays",
            "title": "What growers reported spraying",
            "line": "In 2025, growers put insecticides on 77% of apple acres and fungicides on 75%.",
            "more": [
                "The USDA NASS (National Agricultural Statistics Service) asks growers what they applied. The figures are the share of bearing apple acres that got each material at least once, in the surveyed states.",
                "An insecticide acts on insects and a fungicide on fungi. A share of acres says how widely a material was used, not how much was left on the fruit.",
            ],
            "facts": [{"k": k.capitalize() + f" ({kind[k]})", "v": f"{v:g}% of acres", "src": ["o-nass"]} for v, k in top],
            "src": ["o-nass", "o-nass-data"],
            "links": ["o-residues"],
        },
    ],
    "terms": {
        "tolerance": "The most residue of a pesticide the law allows on a food.",
        "ppm": "Parts per million. One ppm is one milligram in one kilogram.",
        "median": "The middle value: half the samples are at or below it, half at or above.",
    },
    "sources": {
        "o-pdp": {"label": "USDA Agricultural Marketing Service, Pesticide Data Program database, 2025 (Ag Data Commons)", "href": "https://doi.org/10.15482/USDA.ADC/1520764", "type": "dataset", "year": 2026, "read": "FULL", "quote": "The metadata also includes EPA tolerance levels or action levels for each pesticide/commodity pair."},
        "o-cfr": {"label": "40 CFR part 180, tolerances for pesticide residues in food (eCFR, as of 23 December 2026)", "href": "https://www.ecfr.gov/current/title-40/chapter-I/subchapter-E/part-180", "type": "regulation", "year": 2026, "read": "PART", "quote": "Compliance with the tolerance levels specified in Table 1 to Paragraph (a) is to be determined by measuring only diphenylamine, in or on the commodity."},
        "o-nass": {"label": "USDA NASS 2026, 2025 Agricultural Chemical Use: Fruit Crops (highlights)", "href": "https://www.nass.usda.gov/sites/default/files/Surveys/Guide_to_NASS_Surveys/Chemical_Use/2025_Fruits/fruit-chem-highlights2025.pdf", "type": "agency", "year": 2026, "read": "FULL", "quote": "Apple growers applied insecticides and fungicides to 77% and 75% of acres, respectively."},
        "o-nass-data": {"label": "USDA NASS Quick Stats, apple chemical use, 2025", "href": "https://quickstats.nass.usda.gov/results/BED65C8D-DB89-3E5A-85A0-C0C759D33849", "type": "dataset", "year": 2026, "read": "PART", "quote": "APPLES, BEARING - TREATED, MEASURED IN PCT OF AREA BEARING, AVG"},
    },
    "season": [],
    "residues": rows,
    "unknown": [
        "The season timeline, and cards on bees, frost, thinning, irrigation, insects, natural enemies, diseases and organic methods, are not written yet.",
        "Apple sampling in the 2025 file covers January to June only.",
        "How samples were prepared (for example washed) before testing was not checked.",
        "The USDA annual summary report was not opened: its web host refused automated access.",
    ],
    "ledger": [
        {"kind": "datasets", "status": "read", "note": "USDA PDP 2025 and 2024 files; NASS Quick Stats apple table 2025"},
        {"kind": "regulator", "status": "read", "note": "40 CFR part 180 via the eCFR public API (apple and pome-fruit rows)"},
        {"kind": "regulator", "status": "found, not opened", "note": "https://www.ams.usda.gov/datasets/pdp (HTTP 403)"},
        {"kind": "trade press", "status": "not searched", "note": ""},
        {"kind": "other languages", "status": "not searched", "note": ""},
    ],
}
with open(sys.argv[3], "w", encoding="utf-8", newline="\n") as fh:
    json.dump(doc, fh, indent=1, ensure_ascii=False)
print(len(rows), "residue rows")
for c in doc["cards"]:
    print(max(len(p.split()) for p in c["more"]), [f["k"] + " " + f["v"] for f in c["facts"]])
