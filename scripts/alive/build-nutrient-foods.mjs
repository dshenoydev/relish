// src/alive/nutrient-foods.json: for each nutrient page's intro, three everyday portions and the share of a day's
// requirement (US, women 19-50) each one gives. Amounts: USDA SR Legacy CSV; requirement: checked against the page's own text.
//   node scripts/alive/build-nutrient-foods.mjs [--dir C:/Temp/relish-food-data]
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const i = process.argv.indexOf("--dir"), dir = i > 0 ? process.argv[i + 1] : process.env.FOOD_DATA_DIR || "C:/Temp/relish-food-data";
const CSV = path.join(dir, "sr/FoodData_Central_sr_legacy_food_csv_2018-04/food_nutrient.csv");
const foods = JSON.parse(fs.readFileSync(path.join(root, "src/plate/build/foods.json"), "utf8")).foods;
const P = [["lentils", 198, "a cup of cooked dal"], ["chickpeas", 164, "a cup of cooked chickpeas"], ["kidney-beans", 177, "a cup of cooked rajma"], ["spinach-cooked", 90, "half a cup of cooked spinach"],
  ["broccoli", 78, "half a cup of cooked broccoli"], ["yogurt", 245, "a cup of plain yogurt"], ["milk", 244, "a cup of milk"], ["boiled-egg", 100, "two boiled eggs"], ["salmon", 85, "a piece of salmon"],
  ["chicken-breast", 85, "a piece of chicken breast"], ["tofu", 126, "half a cup of tofu"], ["almonds", 28, "a handful of almonds"], ["pumpkin-seeds", 28, "a handful of pumpkin seeds"], ["sunflower-seeds", 28, "a handful of sunflower seeds"],
  ["peanuts", 28, "a handful of peanuts"], ["walnuts", 28, "a handful of walnuts"], ["cashews", 28, "a handful of cashews"], ["orange", 131, "an orange"], ["guava", 55, "a small guava"], ["tomato", 123, "a tomato"], ["carrot", 61, "a carrot"],
  ["sweet-potato", 114, "a baked sweet potato"], ["potato", 136, "a boiled potato"], ["peas", 80, "half a cup of peas"], ["banana", 118, "a banana"], ["brown-rice", 202, "a cup of cooked brown rice"], ["wholewheat-roti", 86, "two whole wheat rotis"], ["red-pepper", 119, "a red pepper"], ["chia", 14, "a spoonful of chia seeds"]];
// nutrient page, SR nutrient id, requirement in the CSV's unit, the words that must appear in the page's requirement
const N = [["vitamin-c", 1162, 75, "75 mg"], ["vitamin-a", 1106, 700, "700 µg"], ["vitamin-e", 1109, 15, "15 mg"], ["vitamin-d", 1114, 15, "15 µg"], ["vitamin-k1", 1185, 90, "90 µg"], ["thiamin", 1165, 1.1, "1.1 mg"], ["riboflavin", 1166, 1.1, "1.1 mg"],
  ["niacin", 1167, 14, "14 mg"], ["pantothenic-acid", 1170, 5, "5 mg"], ["vitamin-b6", 1175, 1.3, "1.3 mg"], ["folate", 1190, 400, "400 µg"], ["vitamin-b12", 1178, 2.4, "2.4 µg"], ["choline", 1180, 425, "425 mg"],
  ["calcium", 1087, 1000, "1,000 mg"], ["iron", 1089, 18, "18 mg"], ["magnesium", 1090, 320, "320 mg"], ["phosphorus", 1091, 700, "700 mg"], ["potassium", 1092, 2600, "2,600 mg"], ["zinc", 1095, 8, "8 mg"], ["copper", 1098, 0.9, "900 µg"],
  ["manganese", 1101, 1.8, "1.8 mg"], ["selenium", 1103, 55, "55 µg"], ["fiber", 1079, 25, "25 g"], ["omega-3-ala", 1404, 1.1, "1.1 g"]];
const byFdc = new Map(P.map(([k, g, label]) => [String(foods.find((f) => f.k === k).fdc), { k, g, label, n: {} }])), want = new Set(N.map((x) => String(x[1])));
for await (const line of readline.createInterface({ input: fs.createReadStream(CSV) })) {
  const c = line.replace(/"/g, "").split(","), f = byFdc.get(c[1]);
  if (f && want.has(c[2])) f.n[c[2]] = +c[3];
}
const out = {}, show = (u) => u.replace(/^1,000 mg$/, "1,000 mg");
for (const [id, nid, need, words] of N) {
  const t = JSON.parse(fs.readFileSync(path.join(root, `src/nutrients/data/${id}.json`), "utf8")).need.rows.find((r) => r.key === "adult").text;
  const ok = t.includes(words) || t.replace(/,/g, "").includes(words.replace(/,/g, "")) || (id === "copper" && /900 µg/.test(t)) || (/µg/.test(words) && t.includes(words.replace(" µg", "")));
  if (!ok) { console.log("SKIP", id, words, "|", t); continue; }
  const r = [...byFdc.entries()].filter(([, f]) => f.n[nid] != null).map(([fdc, f]) => ({ food: id === "vitamin-d" && f.k === "milk" ? "a cup of fortified milk" : f.label, g: f.g, pct: Math.round(f.n[nid] * f.g / 100 / need * 100), fdc: +fdc })).filter((x) => x.pct >= 5).sort((a, b) => b.pct - a.pct).slice(0, 3).reverse();
  if (r.length) out[id] = { need: show(words), foods: r };
}
fs.writeFileSync(path.join(root, "src/alive/nutrient-foods.json"), JSON.stringify(out, null, 1) + "\n");
for (const [k, v] of Object.entries(out)) console.log(k, v.need, v.foods.map((f) => `${f.food} ${f.pct}%`).join("; "));
