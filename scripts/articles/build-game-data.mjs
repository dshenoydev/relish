// Writes src/articles/games/foods-lite.json: a small, sourced slice of the atlas food table (src/atlas/data/foods.json,
// USDA FoodData Central + IFCT 2017) for the article mini-games. Article pages must not import atlas data, so the games
// read this copy instead. Re-run after editing POOL or the atlas food table:  node scripts/articles/build-game-data.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const { foods } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/atlas/data/foods.json"), "utf8"));
const NUTRIENTS = ["protein", "fiber", "iron", "calcium", "vitaminC", "potassium"];
// id -> the short name a reader knows it by (and the state it's weighed in)
const POOL = {
  "ifct:B013": "Masoor dal (dry)", "usda:172421": "Lentils (cooked)", "ifct:B010": "Moong dal (dry)", "ifct:B001": "Chana dal (dry)",
  "usda:173757": "Chickpeas (cooked)", "ifct:B020": "Rajma (dry)", "ifct:B024": "Soya beans (dry)", "usda:172475": "Tofu, firm",
  "ifct:L003": "Paneer", "ifct:M004": "Egg (boiled)", "usda:171077": "Chicken breast (raw)", "usda:171955": "Cod (raw)",
  "usda:170894": "Greek yogurt", "usda:171284": "Dahi / plain yogurt", "ifct:L002": "Cow's milk", "usda:173414": "Cheddar",
  "ifct:H012": "Peanuts", "ifct:H001": "Almonds", "ifct:H011": "Til (sesame)", "usda:170187": "Walnuts",
  "ifct:A010": "Ragi", "ifct:A015": "White rice (raw)", "ifct:A019": "Atta", "ifct:A011": "Poha",
  "ifct:C033": "Spinach (palak)", "ifct:C019": "Drumstick leaves", "ifct:C002": "Amaranth leaves", "ifct:C020": "Methi leaves",
  "usda:168421": "Kale", "usda:170379": "Broccoli", "ifct:D036": "Cauliflower", "ifct:D061": "Green peas", "usda:169260": "Okra (bhindi)",
  "ifct:E021": "Amla", "ifct:E028": "Guava", "usda:169097": "Orange", "ifct:E009": "Banana", "usda:169910": "Mango", "usda:171688": "Apple",
  "ifct:E018": "Dates", "ifct:F006": "Potato", "ifct:F014": "Sweet potato", "ifct:D076": "Tomato", "ifct:H007": "Fresh coconut",
};
const out = {};
for (const [id, short] of Object.entries(POOL)) {
  const f = foods[id];
  if (!f) { console.log(`missing ${id}`); continue; }
  const n = {};
  for (const k of NUTRIENTS) if (typeof f.per100g?.[k] === "number") n[k] = Math.round(f.per100g[k] * 10) / 10;
  out[id] = { name: short, full: f.name, source: f.source, url: f.url, per100g: n };
}
fs.mkdirSync(path.join(ROOT, "src/articles/games"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "src/articles/games/foods-lite.json"), `${JSON.stringify({ units: { protein: "g", fiber: "g", iron: "mg", calcium: "mg", vitaminC: "mg", potassium: "mg" }, foods: out }, null, 1)}\n`);
console.log(`ok: ${Object.keys(out).length} foods`);

// the order-out budget tool: only rows with an official price AND official protein (research/17-audiences/o-order-out)
const ORDER = JSON.parse(fs.readFileSync(path.join(ROOT, "research/17-audiences/o-order-out/data.json"), "utf8"));
const rows = (Array.isArray(ORDER) ? ORDER : ORDER.items)
  .filter((r) => typeof r.price_usd === "number" && typeof r.protein_g === "number")
  .map(({ id, place, item, category, price_usd, price_checked, protein_g, fiber_g, veg, plant, url }) => ({ id, place, item, category, price_usd, price_checked, protein_g, fiber_g, veg, plant, url }));
fs.writeFileSync(path.join(ROOT, "src/articles/games/order-out.json"), `${JSON.stringify({ checked: "checked October 2026 at Boston locations where the seller lets you pick a store (Trader Joe's and Taco Bell: their website price)", items: rows }, null, 1)}\n`);
console.log(`ok: ${rows.length} priced order-out items`);
