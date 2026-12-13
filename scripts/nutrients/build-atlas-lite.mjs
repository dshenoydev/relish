// Builds src/nutrients/atlas-lite.json (outside data/, which build-nutrients.mjs empties; runs in prebuild after it): for the simple Nutrient Atlas on /nutrients (AtlasLite.jsx), the three
// foods listed first in each nutrient's own article (its `foods`, already sourced there). Re-run after editing articles:
//   node scripts/nutrients/build-atlas-lite.mjs
import fs from "node:fs";
import path from "node:path";
const dir = path.resolve("src/nutrients/data");
const index = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8"));
const out = {};
for (const n of index.nutrients) {
  const f = path.join(dir, n.id + ".json");
  if (!fs.existsSync(f)) continue;
  const a = JSON.parse(fs.readFileSync(f, "utf8"));
  out[n.id] = (a.foods || []).slice(0, 3).map((x) => x.food.replace(/\s*\(.*?\)\s*/g, " ").replace(/;.*$/, "").replace(/\s+,/g, ",").replace(/,(?![^,]* and ).*$/, "").trim());
// a comma starts a qualifier ("Milk, 2%", "Black gram, whole") and is cut, unless what follows is a list ("Red, blue and purple berries")
}
fs.writeFileSync(path.resolve("src/nutrients/atlas-lite.json"), JSON.stringify(out, null, 0) + "\n");
console.log("atlas-lite:", Object.keys(out).length, "nutrients");
