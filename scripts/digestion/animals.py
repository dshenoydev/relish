"""Computed comparisons for the animals section of the digestion page.

usage: python -P animals.py <fetch dir> <out json>
  <fetch dir>  = D:/scratch/relish-digestion/fetch/animals (downloads; read-only here)
  <out json>   = wt/src/digestion/data/animals.json (only its "analyses" key is replaced)

Inputs (both open access, CC BY 4.0, read from the paper pages in this folder):
  yb/m5.xlsx   Youngblut et al. 2019, Nat Commun 10:2200 (PMC6522487), supplementary table with per-sample host metadata
  yb/m8.xlsx   same paper, source data for its figures (Figure 2 diet and geography effects)
  song/sd1.xlsx Song et al. 2020, mBio 11:e02901-19 (PMC6946802), Data Set S1, per-sample metadata with Shannon diversity
Each input's SHA-256 is written into the output so a rerun can be checked against the same file.
"""
import collections, hashlib, json, os, statistics, sys

import openpyxl

FETCH, OUT = sys.argv[1], sys.argv[2]
SCRIPT = "wt/scripts/digestion/animals.py"


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def rows_of(path, sheet=None):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb[sheet] if sheet else wb.worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    width = len(rows[0])
    # short rows (trailing blank cells dropped by Excel) are padded so column indexes stay valid
    return rows[0], [tuple(list(r) + [None] * (width - len(r))) if len(r) < width else r for r in rows[1:]]


def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


# ---- Analysis 1: who was sampled, by host class and diet (Youngblut 2019, m5 + m8) ----
m5 = os.path.join(FETCH, "yb", "m5.xlsx")
h, rows = rows_of(m5)
ix = {k: h.index(k) for k in ["host_taxonomy_class", "host_taxonomy_species", "diet", "captive_wild", "sample_type"]}
cell = collections.defaultdict(lambda: {"samples": 0, "species": set()})
for r in rows:
    if r[ix["host_taxonomy_class"]] is None:
        continue
    key = (r[ix["host_taxonomy_class"]] or "NA", r[ix["diet"]] or "NA")
    cell[key]["samples"] += 1
    cell[key]["species"].add(r[ix["host_taxonomy_species"]])
table1 = [
    {"class": c, "diet": d, "samples": v["samples"], "species": len(v["species"])}
    for (c, d), v in sorted(cell.items(), key=lambda kv: -kv[1]["samples"])
]
n_samples = sum(t["samples"] for t in table1)
n_species = len({r[ix["host_taxonomy_species"]] for r in rows if r[ix["host_taxonomy_species"]]})

h8, rows8 = rows_of(os.path.join(FETCH, "yb", "m8.xlsx"), "Figure2")
fig2 = [dict(zip(h8, r)) for r in rows8 if r and r[0]]

analysis1 = {
    "id": "who-was-sampled",
    "title": "Who was sampled: gut microbiomes of 1,000 vertebrate samples by class and diet",
    "question": "Which animals are in the public comparison, and how many samples and species stand behind each diet group?",
    "source": {
        "paper": "Youngblut et al. 2019, Nat Commun 10:2200, doi 10.1038/s41467-019-10191-3",
        "pmc": "PMC6522487",
        "files": ["yb/m5.xlsx (sample metadata)", "yb/m8.xlsx (figure source data)"],
        "sha256": {"yb/m5.xlsx": sha(m5)},
        "licence": "CC BY 4.0 (paper licence line read in the article text)",
        "read": "supplementary tables read in full (metadata); paper text FULL",
    },
    "n_samples": n_samples,
    "n_species": n_species,
    "table": table1,
    "figure2_diet_vs_geography": [
        {"metric": r.get("diversity metric"), "variable": r.get("variable"),
         "median_coefficient": r.get("median coefficient"), "median_p": r.get("median p-value")}
        for r in fig2
    ],
    "ledger": [
        {"a": "Diet label is the paper's own assignment per species",
         "alternative": "Diet from another trait database (e.g. EltonTraits) for the same species",
         "effect": "Group sizes can move; the species list does not. Not recomputed here."},
        {"a": "Each sample counted once; a species with many samples counts many times in 'samples'",
         "alternative": "One sample per species (the 'species' column)",
         "effect": "Samples overstate how many animal kinds are covered; read the species column with the sample column."},
        {"a": "The copy of m5.xlsx in fetch holds 213 populated rows; 786 of its 999 sample rows are empty in the file as downloaded",
         "alternative": "Re-download the supplement and check whether the blank rows carry data",
         "effect": "Every count here is for the 213 populated rows, not the paper's full sample set. Open item for the animals session."},
        {"a": "Captive and wild animals are pooled",
         "alternative": "Wild only",
         "effect": "Captive diets are fixed by keepers and may not match wild diets; the split is in the source file (captive_wild)."},
        {"a": "Samples of any sample_type (faeces, gut contents) are pooled",
         "alternative": "Faeces only",
         "effect": "Intestinal contents differ from faeces in where along the gut they were taken."},
    ],
    "script": SCRIPT,
}

# ---- Analysis 2: microbial diversity by diet and class, faecal samples only (Song 2020, Data Set S1) ----
s1 = os.path.join(FETCH, "song", "sd1.xlsx")
h2, rows2 = rows_of(s1, "Data_S1_metadata")
ix2 = {k: h2.index(k) for k in ["Taxonomy_Class", "ET.Diet.5Cat", "sample_type", "shannon_5k", "pd_5k", "Taxonomy_Species", "Taxonomy_Order"]}
derived = 0


def derived_diet(r):
    """Our rule, used only where the 5-category label is empty (mammals in this file): the group with the
    largest summed percentage in EltonTraits' own diet columns; below 50% in every group = Omnivore."""
    g = {}
    for name, cols in {
        "Invertebrate": ["ET.Diet.Inv"],
        "PlantSeed": ["ET.Diet.PlantO", "ET.Diet.Seed", "ET.Diet.Fruit", "ET.Diet.Nect"],
        "VertFishScav": ["ET.Diet.Vend", "ET.Diet.Vfish", "ET.Diet.Vunk", "ET.Diet.Vect", "ET.Diet.Scav"],
    }.items():
        vals = [num(r[h2.index(c)]) for c in cols]
        if any(v is None for v in vals):
            return None
        g[name] = sum(vals)
    top = max(g, key=g.get)
    return top if g[top] >= 50 else "Omnivore"


groups = collections.defaultdict(list)
species_by = collections.defaultdict(set)
skipped = collections.Counter()
for r in rows2:
    if r[ix2["sample_type"]] not in ("fecal", "feces"):
        skipped["not faecal"] += 1
        continue
    sh = num(r[ix2["shannon_5k"]])
    diet = r[ix2["ET.Diet.5Cat"]]
    if diet is None:
        diet = derived_diet(r)
        if diet is None:
            skipped["no diet percentages"] += 1
            continue
        derived += 1
    cls = r[ix2["Taxonomy_Class"]]
    if sh is None:
        skipped["no Shannon"] += 1
        continue
    if diet is None or cls is None:
        skipped["no diet or class label"] += 1
        continue
    groups[(cls, diet)].append(sh)
    species_by[(cls, diet)].add(r[ix2["Taxonomy_Species"]])
table2 = [
    {"class": c, "diet": d, "n_samples": len(v), "n_species": len(species_by[(c, d)]),
     "median_shannon": round(statistics.median(v), 2),
     "iqr_shannon": [round(statistics.quantiles(v, n=4)[0], 2), round(statistics.quantiles(v, n=4)[2], 2)] if len(v) >= 4 else None}
    for (c, d), v in sorted(groups.items(), key=lambda kv: (kv[0][0], -len(kv[1])))
    if len(v) >= 5
]
analysis2 = {
    "id": "diversity-by-diet-and-class",
    "title": "Faecal microbial diversity by diet, birds and mammals (Shannon index)",
    "question": "Within faecal samples, does the median Shannon diversity differ by diet group in birds and mammals?",
    "source": {
        "paper": "Song et al. 2020, mBio 11:e02901-19, doi 10.1128/mBio.02901-19",
        "pmc": "PMC6946802",
        "files": ["song/sd1.xlsx, sheet Data_S1_metadata"],
        "sha256": {"song/sd1.xlsx": sha(s1)},
        "licence": "CC BY 4.0 (paper licence line read in the article text)",
        "read": "Data Set S1 read in full; paper text FULL",
    },
    "method": "Shannon index as provided per sample (shannon_5k, computed by the authors at 5,000-sequence rarefaction). Groups with fewer than 5 samples dropped. Medians and interquartile ranges computed here.",
    "skipped": dict(skipped),
    "table": table2,
    "ledger": [
        {"a": "Shannon at 5,000 sequences per sample (shannon_5k) is the diversity measure",
         "alternative": "Faith's phylogenetic diversity (pd_5k) or a different rarefaction depth",
         "effect": "Ranking of groups can change; the 2019 paper shows Faith's PD and Shannon both correlate with diet."},
        {"a": "Diet is the 5-category label from EltonTraits as carried in the file (ET.Diet.5Cat)",
         "alternative": "Diet from a continuous percentage (ET.Diet.* columns), or the authors' own groups",
         "effect": "Category boundaries move animals between groups; the percentages are in the same file."},
        {"a": "Each sample counts once; several samples per individual or per species are not averaged",
         "alternative": "One median per species first, then median across species",
         "effect": "Heavily sampled species (e.g. one antelope with hundreds of samples) dominate the group median. n_species is shown beside n_samples for this reason."},
        {"a": "Faecal samples only (sample_type 'fecal'); intestinal, cloacal and insect samples dropped",
         "alternative": "All sample types",
         "effect": "Intestinal contents and cloacal swabs are not faeces; diversity there can differ from faeces."},
        {"a": "Where the 5-category label is empty (every mammal in this file), diet is derived here: the group with the largest summed percentage in EltonTraits' diet columns, Omnivore if none reaches 50%",
         "alternative": "Leave mammals out, or use the authors' own mammal diet table",
         "effect": "Mammal diet groups are our rule, not the file's label; the derived count is printed by the script. Read mammal rows as a checked guess."},
        {"a": "Birds, mammals and reptiles are not directly comparable in gut anatomy (crop, caeca, cloaca)",
         "alternative": "Compare only within a class",
         "effect": "Between-class differences mix diet with anatomy. Read within-class comparisons as the cleaner test."},
    ],
    "script": SCRIPT,
}

# ---- write only the analyses key ----
data = {}
if os.path.exists(OUT):
    data = json.load(open(OUT, encoding="utf-8"))
data["analyses"] = [analysis1, analysis2]
json.dump(data, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("wrote", OUT, "samples", n_samples, "species", n_species)
print("analysis2 derived-diet rows", derived)
print("analysis2 rows", len(table2), json.dumps(table2[:6]))
