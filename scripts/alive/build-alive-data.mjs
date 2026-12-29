#!/usr/bin/env node
// One data file behind every animation on the site (tab intros, landing thumbnails, chat demo): src/alive/data.json.
// Nothing in an animation is typed by hand: requirements come from src/nutrients/data, foods from USDA SR Legacy
// (src/plate/build/foods.json, plus two entries read from the CSV once and cached below), prices from
// src/atlas/data/cost.json, research/17-audiences/o-order-out/data.json and the BLS series in scripts/alive/bls.json.
//   node scripts/alive/build-alive-data.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const foods = J("src/plate/build/foods.json").foods;
const F = (k) => { const x = foods.find((f) => f.k === k); if (!x) throw new Error("no food " + k); return x; };
const extra = J("scripts/alive/sr-extra.json");         // potato chips; vitamin E of almonds (SR Legacy, read from the CSV)
const round = (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d;
const fdc = (id) => `https://fdc.nal.usda.gov/food-details/${id}/nutrients`;

// ---------- 1. the vitamins, as spheres whose VOLUME is in true proportion to a day's requirement ----------
// women 19-50 (US RDA, or AI where no RDA is set), the figures the nutrient articles show
const NEED = [
  ["vitamin-c", "C", 75], ["vitamin-e", "E", 15], ["niacin", "B3", 14], ["pantothenic-acid", "B5", 5, "AI"], ["vitamin-b6", "B6", 1.3],
  ["thiamin", "B1", 1.1], ["riboflavin", "B2", 1.1], ["vitamin-a", "A", 0.7], ["folate", "B9", 0.4], ["vitamin-k1", "K", 0.09, "AI"],
  ["biotin", "B7", 0.03, "AI"], ["vitamin-d", "D", 0.015], ["vitamin-b12", "B12", 0.0024],
];
// check every figure against the nutrient article's own "Adults (US)" line, so the two can never drift apart
const unitText = (mg) => (mg >= 1 ? [`${mg} mg`] : [`${round(mg * 1000, 1)} µg`]);
for (const [id, , mg] of NEED) {
  const t = J(`src/nutrients/data/${id}.json`).need.rows.find((r) => r.key === "adult").text;
  if (!unitText(mg).some((u) => t.includes(u))) throw new Error(`${id}: ${unitText(mg)} not found in "${t}"`);
}
const SHORT = { "vitamin-d": 95, "vitamin-e": 84, "vitamin-c": 46, "vitamin-a": 45 };   // Reider 2020, food only
const index = J("src/nutrients/data/index.json").nutrients;
const vitamins = NEED.map(([id, sym, mg, kind]) => ({
  id, sym, name: index.find((n) => n.id === id).name.replace(/ \(.*\)/, ""), mg, text: unitText(mg)[0], kind: kind || "RDA",
  d: round(Math.cbrt(mg / 75) * 100, 2),                    // diameter, as % of vitamin C's
  ...(SHORT[id] ? { short: SHORT[id] } : {}),
}));

// foods that close the gap: one everyday amount, and the share of the day's requirement it gives
const closer = (nid, k, g, what, per100, src) => {
  const need = NEED.find((n) => n[0] === nid)[2];
  return { nutrient: nid, food: what, g, pct: round((per100 * g / 100) / need * 100), src };
};
const closers = [
  closer("vitamin-c", "guava", 55, "one small guava", F("guava").n.vitaminC / 1, fdc(F("guava").fdc)),
  closer("vitamin-a", "carrot", 61, "one medium carrot", F("carrot").n.vitaminA / 1000, fdc(F("carrot").fdc)),
  closer("vitamin-e", "almonds", 28, "a handful of almonds", extra.almonds.vitaminE, fdc(extra.almonds.fdc)),
  closer("vitamin-d", "salmon", 85, "a piece of farmed salmon", F("salmon").n.vitaminD / 1000, fdc(F("salmon").fdc)),
];

// the same for the minerals (women 19-50; calcium, the largest, is 100)
const MIN = [
  ["potassium", "K", 2600, "AI"], ["sodium", "Na", 1500, "AI"], ["calcium", "Ca", 1000], ["phosphorus", "P", 700], ["magnesium", "Mg", 320],
  ["iron", "Fe", 18], ["zinc", "Zn", 8], ["manganese", "Mn", 1.8, "AI"], ["copper", "Cu", 0.9], ["iodine", "I", 0.15], ["selenium", "Se", 0.055],
];
for (const [id, , mg] of MIN) {
  const t = J(`src/nutrients/data/${id}.json`).need.rows.find((r) => r.key === "adult").text.replace(/,/g, "");
  if (!unitText(mg).some((u) => t.includes(u)) && !t.includes(String(mg))) throw new Error(`${id}: ${mg} not found in "${t}"`);
}
const MSHORT = { magnesium: 48, calcium: 39 };          // the figures in our own magnesium and calcium articles (checked here)
const atlasText = fs.readdirSync(path.join(root, "src/atlas/data")).map((f) => fs.readFileSync(path.join(root, "src/atlas/data", f), "utf8")).join("");
for (const [id, v] of Object.entries(MSHORT)) if (!new RegExp(`${v}% of [^"]{0,160}${id}`).test(atlasText)) throw new Error(id + " shortfall not in the atlas");
const minerals = MIN.map(([id, sym, mg, kind]) => ({ id, sym, name: index.find((n) => n.id === id).name, mg, text: mg >= 1000 ? `${round(mg / 1000, 1)} g` : unitText(mg)[0],
  kind: kind || "RDA", d: round(Math.cbrt(mg / 2600) * 100, 2), ...(MSHORT[id] ? { short: MSHORT[id] } : {}) }));
const mcl = (id, k, g, food) => ({ nutrient: id, food, g, pct: round(F(k).n[id] * g / 100 / MIN.find((m) => m[0] === id)[2] * 100), src: fdc(F(k).fdc) });
const mineralClosers = [mcl("magnesium", "pumpkin-seeds", 28, "a handful of pumpkin seeds"), mcl("calcium", "yogurt", 245, "a cup of plain whole-milk yogurt")];

// ---------- 2. the bowl that changes strength (thumbnail + plate intro) ----------
// shares of the FDA Daily Value; the bands are FDA's label guide: 5% or less is low, 20% or more is high
const DV = { protein: 50, fiber: 28, iron: 18, vitaminC: 90, folate: 400, magnesium: 420, calcium: 1300, potassium: 4700 };
const LABEL = { protein: "Protein", fiber: "Fibre", iron: "Iron", vitaminC: "Vitamin C", folate: "Folate", magnesium: "Magnesium", calcium: "Calcium", potassium: "Potassium" };
const add = (list) => Object.fromEntries(Object.keys(DV).map((n) => [n, list.reduce((s, [k, g]) => s + ((k === "chips" ? extra.chips.n : F(k).n)[n] || 0) * g / 100, 0)]));
const pct = (list) => Object.fromEntries(Object.entries(add(list)).map(([n, v]) => [n, round(v / DV[n] * 100)]));
const band = (p) => (p <= 5 ? "low" : p >= 20 ? "high" : "mid");
const STEP = [
  { label: "Rice", cozy: "Rice", list: [["rice", 158]] },
  { label: "+ dal", cozy: "+ dal", list: [["rice", 158], ["lentils", 198]] },
  { label: "+ spinach", cozy: "+ palak", list: [["rice", 158], ["lentils", 198], ["spinach-cooked", 90]] },
  { label: "+ orange", cozy: "+ an orange", list: [["rice", 158], ["lentils", 198], ["spinach-cooked", 90], ["orange", 131]] },
  { label: "− dal", cozy: "− dal (oops)", list: [["rice", 158], ["spinach-cooked", 90], ["orange", 131]] },
];
const bowl = { nutrients: ["iron", "fiber", "vitaminC", "folate"].map((k) => [k, LABEL[k]]), steps: STEP.map((s) => {
  const p = pct(s.list); return { label: s.label, cozy: s.cozy, pct: p, band: Object.fromEntries(Object.entries(p).map(([k, v]) => [k, band(v)])) };
}) };

// ---------- 3. the chat demo: one made-up working week ----------
const cost = J("src/atlas/data/cost.json").prices;
const price = (food) => cost.filter((c) => c.food === food && c.currency === "USD").sort((a, b) => b.year - a.year)[0].pricePer100g;
const out = J("research/17-audiences/o-order-out/data.json");
const menu = (id) => (Array.isArray(out) ? out : Object.values(out)).find((x) => x.id === id).price_usd;
const bls = J("scripts/alive/bls.json");
const chipsG = 43, colaG = 368;
const snack = bls.chips.usd / 453.592 * chipsG + bls.cola.usd;                       // a 1.5 oz portion of chips + a 12 oz can
const box = [
  ["1 cup cooked dal (65 g dry lentils)", 198 * F("lentils").buy.ratio, price("usda:172420")],
  ["1 cup cooked rice (56 g dry)", 158 * F("rice").buy.ratio, price("usda:168877")],
  ["½ cup spinach, from frozen", 90, price("usda:169287")],
  ["1 tomato", 123, price("usda:170457")],
  ["1 orange (180 g with peel)", 180, price("usda:169917")],
  ["1 small bowl of plain yogurt", 170, price("usda:171284")],
].map(([what, g, p]) => ({ what, usd: round(g * p / 100, 2) }));
const boxUsd = box.reduce((s, x) => s + x.usd, 0);
const dal = menu("ind-dal-tadka"), naan = menu("ind-plain-naan"), rice = 4;          // rice $4: raw/prices-and-protein.md
const before = [["3 takeaway dinners: dal, naan, rice", 3 * (dal + naan + rice)], ["5 afternoons of chips and a cola", 5 * snack]];
const after = [["1 takeaway dinner, without the extra rice", dal + naan], ["7 home dal-chawal boxes: 5 lunches, 2 dinners", 7 * boxUsd]];
const sum = (l) => l.reduce((s, x) => s + x[1], 0);
const boxList = [["lentils", 198], ["rice", 158], ["spinach-cooked", 90], ["tomato", 123], ["orange", 131], ["yogurt", 170]];
const chat = {
  before: before.map(([t, v]) => [t, round(v, 2)]), after: after.map(([t, v]) => [t, round(v, 2)]),
  beforeUsd: round(sum(before)), afterUsd: round(sum(after)), saved: round(sum(before)) - round(sum(after)), box, boxUsd: round(boxUsd, 2),
  coverage: ["protein", "fiber", "iron", "vitaminC", "folate", "magnesium"].map((k) => ({ k, label: LABEL[k],
    before: pct([["chips", chipsG], ["cola", colaG]])[k], after: pct(boxList)[k] })),
  prices: [
    { what: "Takeaway dal $13, naan $4, rice $4", where: "one Boston restaurant's own ordering page, before tax, tip and delivery", date: "28 Oct 2026" },
    { what: `Chips $${bls.chips.usd} per 16 oz, cola $${bls.cola.usd} per 12 oz can`, where: "US city average, Bureau of Labor Statistics", date: bls.date, url: "https://data.bls.gov/timeseries/" + bls.chips.series },
    { what: "Rice, tomato, orange, yogurt", where: "US city average, Bureau of Labor Statistics", date: "Aug 2026", url: "https://data.bls.gov/timeseries/APU0000701312" },
    { what: "Lentils, frozen spinach", where: "US average, USDA Economic Research Service", date: "2023 prices", url: "https://www.ers.usda.gov/data-products/fruit-and-vegetable-prices" },
  ],
};

const counts = {
  articles: fs.readdirSync(path.join(root, "src/articles/content")).filter((f) => f.endsWith(".json")).length,
  nutrients: index.length, foods: foods.length, anatomy: fs.readdirSync(path.join(root, "src/foods/data")).filter((f) => f.endsWith(".json")).length,
  terms: (() => { const g = J("src/content/glossary.json").entries; return (Array.isArray(g) ? g.length : Object.keys(g).length) + J("src/glossary/science.json").entries.length; })(),   // same total as the glossary page (src/glossary/data.js)
  games: (fs.readFileSync(path.join(root, "src/play/registry.js"), "utf8").match(/^\s+id: "[a-z-]+", tab:/gm) || []).length,
};
const res = { "//": "GENERATED by scripts/alive/build-alive-data.mjs; do not edit.", vitamins, closers, minerals, mineralClosers, bowl, chat, counts };
fs.mkdirSync(path.join(root, "src/alive"), { recursive: true });
fs.writeFileSync(path.join(root, "src/alive/data.json"), JSON.stringify(res, null, 1) + "\n");
console.log(JSON.stringify({ minerals: minerals.map((m) => [m.sym, m.d, m.text]), mineralClosers, d: vitamins.map((v) => [v.sym, v.d]), closers: closers.map((c) => [c.food, c.pct]), bowl: bowl.steps.map((s) => [s.label, s.pct]), chat: { ...chat, prices: undefined }, counts }, null, 1));
