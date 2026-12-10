#!/usr/bin/env node
// Tests the 4-week insights engine (src/plate/build/suggest.js) on hand-built plans:
//   node scripts/plate/test-suggest.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const B = path.join(ROOT, "src/plate/build");
// lib.js imports foods.json the Vite way; copy lib/plan/suggest into a temp folder Node can run.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "relish-suggest-"));
fs.writeFileSync(path.join(tmp, "lib.js"), fs.readFileSync(path.join(B, "lib.js"), "utf8")
  .replace(/import DATA from "\.\/foods\.json";/, `const DATA = ${fs.readFileSync(path.join(B, "foods.json"), "utf8")};`));
fs.writeFileSync(path.join(tmp, "plan.js"), fs.readFileSync(path.join(B, "plan.js"), "utf8"));
fs.writeFileSync(path.join(tmp, "suggest.js"), fs.readFileSync(path.join(B, "suggest.js"), "utf8"));
fs.writeFileSync(path.join(tmp, "package.json"), '{"type":"module"}');
const S = await import(pathToFileURL(path.join(tmp, "suggest.js")).href);
const P = await import(pathToFileURL(path.join(tmp, "plan.js")).href);
const L = await import(pathToFileURL(path.join(tmp, "lib.js")).href);
fs.rmSync(tmp, { recursive: true, force: true });

let fail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fail++; console.log("FAIL", m); } };

// the RDAs for a woman 19–50 from src/atlas/data/planner.json (rda.female_19_50), protein 0.8 g/kg x 62 kg, fibre 25 g, sodium limit 2000 mg
const planner = JSON.parse(fs.readFileSync(path.join(ROOT, "src/atlas/data/planner.json"), "utf8"));
const daily = { ...planner.rda.female_19_50, protein: 0.8 * 62, fiber: 25, sodium: planner.baseline.sodiumMaxMg };

const it = (k, q, unit) => ({ id: L.uid(), k, q, unit, x: 0.5, y: 0.5 });
const plate = (items) => ({ id: L.uid(), name: "", serves: 1, items });
function planOf(meals) {
  const p = P.emptyPlan();
  const d = p.days[0];
  d.meals.breakfast = plate(meals.breakfast || []);
  d.meals.lunch = plate(meals.lunch || []);
  d.meals.dinner = plate(meals.dinner || []);
  return P.autoSchedule({ ...p, batch: 3, outPerWeek: 1 });
}

// --- 1. a low-folate plan (white rice, chicken, white bread): a swap or add with a real folate gain
// (enriched white rice, pasta and bread carry added folic acid in USDA's records, so this plan avoids them)
const low = planOf({
  breakfast: [it("egg", 2, "p:large"), it("butter", 1, "tsp"), it("apple", 1, "p:medium")],
  lunch: [it("brown-rice", 1, "cup"), it("chicken-breast", 1, "cup"), it("cucumber", 0.5, "cup")],
  dinner: [it("potato", 1, "p:potato"), it("salmon", 120, "g"), it("carrot", 1, "p:medium")],
});
const ad = S.adequacy(low, [0], daily);
const fol = ad.find((r) => r.k === "folate");
ok(fol.ref === daily.folate * 6, `folate reference = daily x 6 home days (${fol.ref})`);
ok(fol.pct < 1, `folate is short (${(fol.pct * 100).toFixed(0)}%)`);
ok(S.lowestFirst(ad)[0].kind === "target", "lowest first puts a target first");
const sFol = S.suggest(low, "folate", { week: 0, daily, pattern: "omnivore" });
ok(sFol.length > 0, "folate suggestions exist");
ok(sFol.every((s) => s.gain > 0), "every suggestion raises folate");
ok(sFol.some((s) => s.gainPct >= 0.05), `a suggestion adds >= 5% of the week's folate (best ${(sFol[0]?.gainPct * 100).toFixed(1)}%)`);
for (const s of sFol) { const d = S.describeSuggestion(s); ok(d.where && d.what, `described: ${d.where}: ${d.what} (+${s.gain.toFixed(0)} µg/week)`); }
console.log("  folate:", sFol.map((s) => `${S.describeSuggestion(s).where}: ${S.describeSuggestion(s).what} (+${s.gain.toFixed(0)} µg)`).join(" | "));

// --- 2. a vegan plan short of B12: never a plant food with ~0 B12; animal foods only if the person eats them
const vegan = planOf({
  breakfast: [it("oats", 0.5, "cup"), it("banana", 1, "p:medium")],
  lunch: [it("chickpeas", 1, "cup"), it("spinach", 1, "cup"), it("rice", 1, "cup")],
  dinner: [it("lentils", 1, "cup"), it("wholewheat-roti", 2, "p:piece")],
});
const sB12v = S.suggest(vegan, "vitaminB12", { week: 0, daily, pattern: "vegan" });
for (const s of sB12v) {
  const f = L.food(s.to.k);
  ok(S.dietOf(f) === "plant", `vegan plan: ${f.k} is plant`);
  const perPortion = (f.n.vitaminB12 * L.gramsOf(f, s.to.q, s.to.unit)) / 100;
  ok(perPortion >= daily.vitaminB12 * 0.1, `vegan B12 source ${f.k} gives a real amount per portion (${perPortion.toFixed(2)} µg)`);
}
ok(!sB12v.some((s) => s.to.k === "edamame" || s.to.k === "tofu" || s.to.k === "chickpeas"), "no soy/chickpea swap for B12");
console.log("  B12 (vegan):", sB12v.map((s) => S.describeSuggestion(s).what).join(" | ") || "none");
const sB12o = S.suggest(vegan, "vitaminB12", { week: 0, daily, pattern: "vegetarian" });
ok(sB12o.length > 0, "vegetarian: B12 suggestions exist");
ok(sB12o.every((s) => ["plant", "dairy"].includes(S.dietOf(L.food(s.to.k)))), "vegetarian: only plant or dairy");
ok(sB12o.every((s) => L.food(s.to.k).n.vitaminB12 > 0.1), "vegetarian: every B12 suggestion carries B12");
console.log("  B12 (vegetarian):", sB12o.map((s) => S.describeSuggestion(s).what).join(" | "));
const sB12any = S.suggest(vegan, "vitaminB12", { week: 0, daily, pattern: "omnivore" });
ok(sB12any.every((s) => L.food(s.to.k).n.vitaminB12 > 0.1), "omnivore: B12 suggestions are real B12 sources (eggs, dairy, fish, meat)");

// --- 3. applying from week 2 leaves week 1 unchanged and changes weeks 2–4
const s0 = sFol[0];
const next = S.applySuggestion(low, s0, 1);
const before = (plan, w) => JSON.stringify(P.weekItems(plan, w).map((x) => [x.k, x.q, x.unit]));
ok(before(next, 0) === before(low, 0), "week 1 unchanged");
ok(before(next, 1) !== before(low, 1), "week 2 changed");
ok(before(next, 3) !== before(low, 3), "week 4 changed");
const fol2 = S.adequacy(next, [1], daily).find((r) => r.k === "folate").total;
const fol1 = S.adequacy(low, [1], daily).find((r) => r.k === "folate").total;
ok(fol2 > fol1, `week 2 folate rose ${fol1.toFixed(0)} -> ${fol2.toFixed(0)} µg`);
const fromWeek0 = S.applySuggestion(low, s0, 0);
ok(fromWeek0.days.length === low.days.length, "applying from week 1 edits the day in place (no clone)");

// --- 4. contributions add up, macros carry no energy
const c = S.contributions(low, [0, 1, 2, 3]);
const sum = c.iron.foods.reduce((a, x) => a + x.amount, 0);
ok(Math.abs(sum - c.iron.total) < 1e-6, "food parts sum to the total");
const m = S.macrosByWeek(low);
ok(m.length === 4 && m.every((w) => !("energy" in w)), "macros by week, no energy");
ok(S.homeDays(low, [0]) === 6 && S.outDays(low, [0]) === 1, "6 home days + 1 out");

// --- 5. typical sources are ranked and real
const ts = S.typicalSources("calcium", { limit: 5 });
ok(ts.length === 5 && ts.every((x, i) => i === 0 || ts[i - 1].amount >= x.amount), "typical sources ranked");

console.log(`${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
