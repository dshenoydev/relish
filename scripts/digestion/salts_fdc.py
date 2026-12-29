"""usage: python -P salts_fdc.py <SR Legacy CSV dir>  -> rows used for the banana and table-salt journeys."""
import csv, os, sys
d = sys.argv[1]
want = {"173944": "banana, raw", "173468": "salt, table"}
read = lambda n: csv.DictReader(open(os.path.join(d, n), encoding="utf-8"))
names = {r["id"]: (r["name"], r["unit_name"]) for r in read("nutrient.csv")}
for r in read("food.csv"):
    if r["fdc_id"] in want: print(r["fdc_id"], r["description"])
for r in read("food_nutrient.csv"):
    if r["fdc_id"] in want:
        n, u = names[r["nutrient_id"]]
        if any(k in n for k in ("Water", "Protein", "lipid", "Carbohydrate", "Fiber", "Sugars", "Starch", "Potassium", "Sodium", "Ash")):
            print(r["fdc_id"], n, r["amount"], u)
for r in read("food_portion.csv"):
    if r["fdc_id"] in want: print(r["fdc_id"], r["amount"], r["modifier"], r["gram_weight"], "g")
