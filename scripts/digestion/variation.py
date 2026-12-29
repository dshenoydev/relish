"""Computed comparisons for the variation section (Relish digestion project).

Input: the Ensembl REST record for rs4988235 saved to disk (see the ledger in data/variation.json).
Run with:  python -P variation.py <path to ensembl_rs4988235.json> <output json>

What it does, per 1000 Genomes Phase 3 population:
  - reads the allele counts of both alleles (A and G on the forward strand of GRCh38, chr2:135851076);
  - N = (count A + count G) / 2 diploid people;
  - q = frequency of A, which is the lactase-persistence allele -13910*T (the gene is on the reverse strand,
    so the forward-strand A is the T of the sense strand; checked against Enattah et al. and Tishkoff et al.);
  - 95% Wilson interval for q;
  - expected share of people with lactase persistence under Hardy-Weinberg equilibrium (HWE), three models:
      dominant  (one copy is enough):  1 - (1 - q)^2
      recessive (two copies needed):   q^2
  - the same for gnomAD v4 and TOPMed populations where Ensembl returns a frequency only (no counts), reported
    without intervals.
This script does not decide which model is right; the ledger in the JSON states that.
"""
import json
import math
import sys


def wilson(p, n, z=1.959963984540054):
    if n <= 0:
        return None, None
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return max(0.0, c - h), min(1.0, c + h)


def main():
    src, out = sys.argv[1], sys.argv[2]
    rec = json.load(open(src, encoding="utf-8"))
    pops = rec["populations"]

    counts = {}
    freqs = {}
    for p in pops:
        name = p["population"]
        if name.startswith("1000GENOMES:phase_3:"):
            code = name.split(":")[-1]
            counts.setdefault(code, {})[p["allele"]] = p.get("allele_count")
        if name.startswith("gnomADg:"):
            freqs.setdefault(name.split(":")[-1], {})[p["allele"]] = p["frequency"]

    rows = []
    for code in sorted(counts):
        c = counts[code]
        a = c.get("A")
        g = c.get("G")
        if a is None or g is None:
            continue
        n_people = (a + g) / 2.0
        q = a / (a + g)
        lo, hi = wilson(q, a + g)
        rows.append({
            "population": code,
            "n_people": n_people,
            "allele_A_count": a,
            "allele_G_count": g,
            "q_persistence_allele": round(q, 4),
            "ci95": [round(lo, 4), round(hi, 4)],
            "lp_dominant_hwe": round(1 - (1 - q) ** 2, 4),
            "lp_recessive_hwe": round(q * q, 4),
        })

    gnomad = []
    for code in sorted(freqs):
        f = freqs[code]
        if "A" in f:
            q = f["A"]
            gnomad.append({"population": code, "q_persistence_allele": round(q, 4),
                           "lp_dominant_hwe": round(1 - (1 - q) ** 2, 4),
                           "lp_recessive_hwe": round(q * q, 4)})

    # Pooled South Asian groups (1000 Genomes: GIH, PJL, BEB, STU, ITU; SAS is the super-population)
    south_asian = ["GIH", "PJL", "BEB", "STU", "ITU"]
    sa_a = sum(counts[c]["A"] for c in south_asian if c in counts)
    sa_g = sum(counts[c]["G"] for c in south_asian if c in counts)
    sa_q = sa_a / (sa_a + sa_g)
    sa_lo, sa_hi = wilson(sa_q, sa_a + sa_g)
    pooled = {"groups": south_asian, "q": round(sa_q, 4), "ci95": [round(sa_lo, 4), round(sa_hi, 4)],
              "n_people": (sa_a + sa_g) / 2.0}

    result = {
        "variant": rec.get("name"),
        "assembly": "GRCh38",
        "location": rec["mappings"][0]["location"],
        "allele_forward_strand": "A (persistence, -13910*T on the gene's sense strand)",
        "source": "Ensembl REST variation record, 1000 Genomes Phase 3 allele counts; gnomAD frequencies",
        "thousand_genomes": rows,
        "gnomad": gnomad,
        "south_asian_pooled_1000g": pooled,
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(result, fh, indent=1)
    for r in rows:
        print(f"{r['population']:5s} n={r['n_people']:7.1f} q={r['q_persistence_allele']:.3f} "
              f"95%CI={r['ci95'][0]:.3f}-{r['ci95'][1]:.3f} LPdom={r['lp_dominant_hwe']:.3f} LPrec={r['lp_recessive_hwe']:.3f}")
    print("South Asian pooled", pooled)

    # Optional: write the computed block into the variation section file as its "analysis" key.
    if len(sys.argv) > 4 and sys.argv[3] == "--merge-into":
        target = sys.argv[4]
        section = json.load(open(target, encoding="utf-8"))
        section["analysis"] = result
        with open(target, "w", encoding="utf-8") as fh:
            json.dump(section, fh, indent=1, ensure_ascii=False)
        print("merged into", target)


if __name__ == "__main__":
    main()
