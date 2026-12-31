// Tests Scan's dish list and amount maths.
//   node scripts/scan/test-scan.mjs
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";

// The app imports JSON the Vite way (no import attribute); plain Node needs it served as a module.
registerHooks({
  load(url, context, next) {
    if (!url.endsWith(".json")) return next(url, context);
    return { format: "module", shortCircuit: true, source: `export default ${readFileSync(new URL(url), "utf8")};` };
  },
});
const { DISHES, NOT_FOOD } = await import("../../src/plate/scan/dishes.js");
const { estimate, areaCm2, spreadGrams, rangeOf, toAmount, macroRange, SPREAD_ERR, PIECE_ERR } = await import("../../src/plate/scan/estimate.js");
const { food, registerFoods, gramsOf } = await import("../../src/plate/build/lib.js");
const { loadWorld, ensureFoods } = await import("../../src/plate/build/world.js");

let pass = 0, fail = 0;
const ok = (name, cond, detail = "") => { if (cond) pass++; else fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : "  " + detail}`); };

const world = await loadWorld();
await ensureFoods(DISHES.map((d) => d.k));
const missing = DISHES.filter((d) => !food(d.k)).map((d) => d.id);
ok("every dish points at a food in the tables", !missing.length, missing.join(" "));
ok("dish ids are unique", new Set(DISHES.map((d) => d.id)).size === DISHES.length);
ok("every dish is counted or has a depth, not both", DISHES.every((d) => !!d.piece !== !!d.depth));
ok("protein, carbs, fat and fibre are known for every dish", DISHES.every((d) => ["protein", "carbs", "fat", "fiber"].every((n) => food(d.k).n[n] != null)));
ok("there are things that are not food to choose", NOT_FOOD.length > 2);

ok("a circle as big as the plate has the plate's area", Math.abs(areaCm2(100, 100, 26) - Math.PI * 169) < 1e-6);
ok("a circle cannot be bigger than the plate", areaCm2(500, 100, 26) === areaCm2(100, 100, 26));
const rice = DISHES.find((d) => d.id === "rice"), roti = DISHES.find((d) => d.id === "roti");
const g = spreadGrams(rice, food("rice"), 40, 100, 26);
ok("a third of a dinner plate of rice is a believable helping", g > 40 && g < 160, String(g));
ok("half the radius is a quarter the grams", Math.abs(spreadGrams(rice, food("rice"), 20, 100, 26) - g / 4) < 1e-6);
ok("a counted food starts at one piece", estimate(roti, food(roti.k), 30, 100, 26).grams === 40);
ok("the range is wider below than above for a photo estimate", JSON.stringify(rangeOf(100, SPREAD_ERR)) === "[45,175]");
ok("pieces have their own range", JSON.stringify(rangeOf(80, PIECE_ERR)) === "[50,100]");

const two = toAmount(roti.k, { grams: 80, count: 2 });
ok("two rotis reach the plate as two pieces", two.q === 2 && two.unit.startsWith("p:"), JSON.stringify(two));
ok("...weighing what was shown", Math.abs(gramsOf(food(two.k), two.q, two.unit) - 80) < 1);
ok("a spread food reaches the plate in grams", JSON.stringify(toAmount("rice", { grams: 90.4, count: null })) === '{"k":"rice","q":90,"unit":"g"}');

const m = macroRange([{ k: "rice", grams: 100, err: SPREAD_ERR }]);
ok("macro ranges scale with the grams", Math.abs(m.protein.low - 2.69 * 0.45) < 1e-9 && Math.abs(m.protein.high - 2.69 * 1.75) < 1e-9);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
