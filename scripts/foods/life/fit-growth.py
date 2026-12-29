#!/usr/bin/env python3
"""Fit a Gompertz growth curve to apple fruit diameter (a FIT, not a measurement).

Run:  python -P wt/scripts/foods/life/fit-growth.py
Reads and rewrites the `fit.params`, `fit.checks` and `fit.scenarios` blocks of
wt/src/foods/life/apple/grow.json. Pure Python, no packages, a few seconds.

Model: D(t) = A * exp(-b * exp(-c * t))
  t = days after full bloom (DAFB); D = fruit diameter in millimetres.
  Gompertz is the usual S-shaped curve for a tissue that first multiplies its cells
  and then only enlarges them. Its slope is D'(t) = c * D(t) * ln(A / D(t)).

Inputs (all from the sources cited in grow.json; see the assumption ledger there):
  D(134) = 55.6 mm   mean diameter, standard crop load, 'Gala', Quebec 2024 (PMC12845755).
                     The day 134 is an ASSUMPTION (the sentence gives no day; 134 is the last harvest day).
  slope at 100 DAFB = 0.6 to 0.7 mm/day   (PMC12845755, same trial)
  slope at 120 DAFB = 0.1 to 0.2 mm/day   (PMC12845755: 'after 115 DAFB'; 120 is our representative day)
Three unknowns (A, b, c) and three constraints. The grid search picks the A and c whose slopes
match the midpoints best, and b follows from D(134) exactly.

Check, not used in the fit: the Empire early-development paper (PMC12642101) reports diameter up
more than six-fold between 6 and 26 DAFB. We print the model's ratio beside that number.
"""
import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[3]  # .../wt
GROW = ROOT / "src" / "foods" / "life" / "apple" / "grow.json"

D134 = 55.6
SLOPE100_MID = 0.65
SLOPE120_MID = 0.15
# Assumed mature diameter (mm). NOT from a source; alternatives are run and reported.
MAIN_ASYMPTOTE_MM = 70.0
ASSUMED_ASYMPTOTE_MM = [60.0, 70.0, 80.0]


def gompertz(t, A, b, c):
    return A * math.exp(-b * math.exp(-c * t))


def slope(t, A, b, c):
    # ln(A/D) equals b*exp(-c*t) exactly; use it directly to avoid underflow at late times.
    D = gompertz(t, A, b, c)
    return c * D * (b * math.exp(-c * t))


def params_for(A, c, d134=D134):
    """b from D(134) exactly, given A and c."""
    u134 = math.log(A / d134)
    return u134 * math.exp(134 * c)


def fit(A, s100, s120):
    """With the asymptote A fixed by assumption, pick c on a grid; b follows from D(134).

    Why fix A: the three measured-or-derived constraints do not pin all three Gompertz
    parameters. Left free, the best fit puts A at the search bound, just above 55.6 mm,
    so the early curve is pure extrapolation. Fixing A makes the assumption explicit
    and lets us show how the early numbers move with it.
    """
    best = None
    c = 0.001
    while c <= 0.3:
        b = params_for(A, c)
        e = (slope(100, A, b, c) - s100) ** 2 + (slope(120, A, b, c) - s120) ** 2
        if best is None or e < best[0]:
            best = (e, A, b, c)
        c += 0.0002
    return best


def summarise(A, b, c):
    # D(t)/A = exp(-b*exp(-c*t)), so the ratio D(26)/D(6) = exp(b*exp(-6c) - b*exp(-26c)): no underflow.
    ratio = math.exp(b * math.exp(-6 * c) - b * math.exp(-26 * c))
    d6 = gompertz(6, A, b, c)
    d26 = gompertz(26, A, b, c)
    return {
        "A_mm": round(A, 2),
        "b": round(b, 4),
        "c_per_day": round(c, 5),
        "D6_mm": round(d6, 4),
        "D26_mm": round(d26, 3),
        "ratio_26_over_6": round(ratio, 2),
        "D100_mm": round(gompertz(100, A, b, c), 2),
        "slope100_mm_per_day": round(slope(100, A, b, c), 3),
        "slope120_mm_per_day": round(slope(120, A, b, c), 3),
        "inflection_day": round(math.log(b) / c, 1) if b > 0 else None,
        "asymptote_mm": round(A, 2),
    }


def main():
    # A is an ASSUMPTION (no source gives a mature diameter for this trial). We show three.
    scenarios = {}
    for A in ASSUMED_ASYMPTOTE_MM:
        e, AA, bb, cc = fit(A, SLOPE100_MID, SLOPE120_MID)
        s = summarise(AA, bb, cc)
        s["residual_sq"] = round(e, 8)
        scenarios[f"A_{int(A)}mm"] = s
    mid = scenarios[f"A_{int(MAIN_ASYMPTOTE_MM)}mm"]
    alt = {k: v for k, v in scenarios.items() if k != f"A_{int(MAIN_ASYMPTOTE_MM)}mm"}

    for name, s100, s120 in [("slow_100_fast_120", 0.6, 0.2), ("fast_100_slow_120", 0.7, 0.1)]:
        e, AA, bb, cc = fit(MAIN_ASYMPTOTE_MM, s100, s120)
        alt[name] = summarise(AA, bb, cc)

    data = json.loads(GROW.read_text(encoding="utf-8")) if GROW.exists() else {"id": "grow"}
    fit_block = data.setdefault("fit", {})
    fit_block["params"] = {"A_mm": mid["A_mm"], "b": mid["b"], "c_per_day": mid["c_per_day"]}
    fit_block["checks"] = {
        "D134_input_mm": D134,
        "slope100_target": SLOPE100_MID,
        "slope120_target": SLOPE120_MID,
        "main_asymptote_assumed_mm": MAIN_ASYMPTOTE_MM,
        "main": mid,
        "ratio_26_over_6_text": "more than 6 (PMC12642101, Empire; not used in the fit)",
    }
    fit_block["scenarios"] = alt
    GROW.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps({"main": mid, "scenarios": alt}, indent=1))


if __name__ == "__main__":
    sys.exit(main())
