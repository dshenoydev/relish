"""usage: python -P calcium_milk.py <sr_legacy.zip>  - milk calcium per 100 g and per cup from USDA SR Legacy (nutrient 1087)"""
import sys, zipfile, csv, io, re
sys.stdout.reconfigure(encoding="utf-8")
z = zipfile.ZipFile(sys.argv[1])
def rows(n):
    name = [x for x in z.namelist() if x.split('/')[-1] == n][0]
    return csv.DictReader(io.TextIOWrapper(z.open(name), encoding="utf-8-sig"))
ids = {r["fdc_id"]: r["description"] for r in rows("food.csv") if re.match(r"^Milk, (whole|reduced|nonfat|lowfat)", r["description"])}
ca = {}
for r in rows("food_nutrient.csv"):
    if r["fdc_id"] in ids and r["nutrient_id"] == "1087":
        ca[r["fdc_id"]] = r["amount"]
portion = {}
for r in rows("food_portion.csv"):
    if r["fdc_id"] in ids and "cup" in (r.get("portion_description") or "").lower() and r.get("gram_weight"):
        portion.setdefault(r["fdc_id"], r["gram_weight"])
for k, v in ids.items():
    if k in ca:
        print(k, v, "| Ca mg/100g:", ca[k], "| cup grams:", portion.get(k))
