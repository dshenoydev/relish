// src/nutrients/foodlist/<nutrient>.json: every food in the plate table (151 everyday foods) that gives at least 10% of
// a day's need in one USDA household measure. Amounts and serving weights: USDA SR Legacy CSV. Daily needs: the same
// ones as scripts/alive/build-nutrient-foods.mjs (US figure, women 19-50).
//   node scripts/nutrients/build-food-list.mjs [--dir C:/Temp/relish-food-data]
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const i = process.argv.indexOf("--dir"), dir = i > 0 ? process.argv[i + 1] : process.env.FOOD_DATA_DIR || "C:/Temp/relish-food-data";
const SR = path.join(dir, "sr/FoodData_Central_sr_legacy_food_csv_2018-04");
// nutrient page, SR nutrient id, need, unit
const N = [["vitamin-c", 1162, 75, "mg"], ["vitamin-a", 1106, 700, "µg"], ["vitamin-e", 1109, 15, "mg"], ["vitamin-d", 1114, 15, "µg"], ["vitamin-k1", 1185, 90, "µg"], ["thiamin", 1165, 1.1, "mg"], ["riboflavin", 1166, 1.1, "mg"],
  ["niacin", 1167, 14, "mg"], ["pantothenic-acid", 1170, 5, "mg"], ["vitamin-b6", 1175, 1.3, "mg"], ["folate", 1190, 400, "µg"], ["vitamin-b12", 1178, 2.4, "µg"], ["choline", 1180, 425, "mg"],
  ["calcium", 1087, 1000, "mg"], ["iron", 1089, 18, "mg"], ["magnesium", 1090, 320, "mg"], ["phosphorus", 1091, 700, "mg"], ["potassium", 1092, 2600, "mg"], ["zinc", 1095, 8, "mg"], ["copper", 1098, 0.9, "mg"],
  ["manganese", 1101, 1.8, "mg"], ["selenium", 1103, 55, "µg"], ["fiber", 1079, 25, "g"]];
const csv = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"'));
const rows = async (file, fn) => { let head = true; for await (const line of readline.createInterface({ input: fs.createReadStream(path.join(SR, file)) })) { if (head) { head = false; continue; } fn(csv(line)); } };

const foods = JSON.parse(fs.readFileSync(path.join(root, "src/plate/build/foods.json"), "utf8")).foods
  // dry grains and pulses are left out: a cup of them uncooked is several meals, and the cooked entries are here
  .filter((f) => f.g !== "extra" && f.g !== "fat" && !/, dry\b|flour|uncooked|lemon juice|nori/i.test(f.name));
const by = new Map(foods.map((f) => [String(f.fdc), { f, n: {}, portions: [] }]));
const want = new Set(N.map((x) => String(x[1])));
await rows("food_nutrient.csv", (c) => { const x = by.get(c[1]); if (x && want.has(c[2])) x.n[c[2]] = +c[3]; });
// food_portion.csv: id, fdc_id, seq_num, amount, measure_unit_id, portion_description, modifier, data_points, gram_weight, …
await rows("food_portion.csv", (c) => { const x = by.get(c[1]); const g = +c[7]; if (x && g) x.portions.push({ seq: +c[2], amount: +c[3] || 1, what: (c[6] || c[5]).trim(), g }); });
// one measure per food: a cup for dishes, grains, vegetables, fruit and milk; an ounce for nuts; 3 oz for meat and fish
const PREFER = { nut: [/^oz\b/i], protein: [/^(3 )?oz\b/i], pulse: [/^cup\b/i], grain: [/^cup\b/i, /^(piece|slice|roti|bread)/i], veg: [/^cup\b/i], fruit: [/^(fruit|medium|large)\b/i, /^cup\b/i], dairy: [/^cup\b/i, /^(oz|slice)\b/i] };
// foods nobody eats by the cup
const BY_NAME = [[/raisin/i, [/^small box|^miniature box|^oz\b/i]], [/onion/i, [/^tbsp\b|^slice/i]], [/strawberr/i, [/^cup, whole|^cup\b/i]], [/tempeh/i, [/^oz\b/i]],[/egg noodles/i, [/^cup\b/i]], [/pineapple|mango|papaya/i, [/^cup\b/i]], [/juice/i, [/^cup\b/i]], [/bread/i, [/^slice/i]], [/sunflower/i, [/^oz\b/i, /^tbsp\b/i, /^cup, hulled/i]], [/^egg|boiled egg|scrambled egg/i, [/^large\b/i]], [/garlic/i, [/^clove/i]], [/bacon/i, [/^slice/i]], [/pumpkin seed|sesame|flax|chia/i, [/^oz\b/i, /^tbsp\b/i]],
  [/cheese|feta|parmesan|mozzarella|cheddar|paneer/i, [/^oz\b/i, /^tbsp\b/i, /^slice/i]], [/peanut butter|tahini|hummus/i, [/^tbsp\b/i]]];
const serving = (x) => {
  const list = x.portions.sort((a, b) => a.seq - b.seq);
  for (const re of (BY_NAME.find(([n]) => n.test(x.f.name))?.[1]) || PREFER[x.f.g] || []) { const p = list.find((q) => re.test(q.what)); if (p) return p; }
  return list[0];
};
const out = path.join(root, "src/nutrients/foodlist");
fs.mkdirSync(out, { recursive: true });
let skipped = 0;
for (const [id, nid, need, unit] of N) {
  const list = [];
  for (const [fdc, x] of by) {
    const half = /granola|tempeh|rolled oats/i.test(x.f.name);
    let p = /sunflower/i.test(x.f.name) ? { amount: 1, what: "oz", g: 28.35 } : serving(x);
    if (half && p) p = { ...p, amount: p.amount / 2, g: p.g / 2 };
    const per = x.n[nid];
    if (!p) { skipped++; continue; }
    if (per == null) continue;
    const amount = (per * p.g) / 100, pct = Math.round((amount / need) * 100);
    if (pct >= 10) list.push({ fortified: /\benriched|\bfortified|with added|with calcium/i.test(x.f.usda + " " + x.f.name) || undefined, food: x.f.name, serving: `${p.amount} ${p.what}`, g: Math.round(p.g), amount: +amount.toPrecision(3), pct, fdc: +fdc });
  }
  list.sort((a, b) => b.pct - a.pct);
  if (list.length) fs.writeFileSync(path.join(out, `${id}.json`), JSON.stringify({ need: `${need.toLocaleString("en-US")} ${unit}`, unit, foods: list }) + "\n");
  console.log(id, list.length, list.slice(0, 3).map((r) => `${r.food} [${r.serving}] ${r.pct}%`).join(" | "));
}
console.log("foods", by.size, "without a USDA measure", new Set([...by].filter(([, x]) => !x.portions.length).map(([k]) => k)).size);
