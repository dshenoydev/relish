#!/usr/bin/env node
// Cook-along logic (src/articles/go/cookalong.js) on the real recipes.json. Checks: times come only from a number with a
// time unit right after it (never "2 cups", "180 C", "within an hour"), a range gives its lower number, every recipe
// yields at least one step, the storage line and every step are carried word for word. Prints how many steps get a timer.
//   node scripts/articles/test-cookalong.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stepTimes, timerFor, timerLabel, clock, cookScreens } from "../../src/articles/go/cookalong.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const recipes = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/go/data/recipes.json"), "utf8")).recipes;
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.error("FAIL", msg); } };
const eq = (a, b, msg) => ok(a === b, `${msg}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);

// a step text from the data (never typed here), found by recipe id and a phrase in it
const step = (id, bit) => {
  const r = recipes.find((x) => x.id === id);
  const s = r?.steps.find((t) => t.includes(bit));
  ok(s, `data still has ${id} step with "${bit}"`);
  return s || "";
};

// real steps, expected minutes
const cases = [
  ["chia-pudding-mango", "rest ten minutes", 10],
  ["salmon-dill-egg-muffins", "20 to 22 minutes", 20], // range -> lower; "180 °C" ignored
  ["khaman-dhokla", "fifteen to eighteen", 15],
  ["ragi-milk-porridge", "six to eight minutes", 6],
  ["gado-gado-tempeh", "one to two minutes", 1],
  ["mackerel-miso-ginger-rice", "12 to 15 minutes", 12],
  ["punjabi-chicken-curry-roti", "twenty-five minutes", 25],
  ["minestrone-parmesan", "Simmer 20 minutes", 20], // first time named, not "ten minutes more"
  ["salmon-quinoa-beet-bowl", "35 minutes", 35], // "for the last 12" has no unit
  ["gigantes-plaki-feta", "about an hour", 60],
  ["idli-sambar", "five hours", 300],
  ["addon-dahi-bowl", "six to eight hours", 360],
  ["spinach-ricotta-lasagne", "190 °C", 30],
];
for (const [id, bit, want] of cases) eq(timerFor(step(id, bit)), want, `${id} "${bit}"`);

// real steps that name no time to count: no timer
const none = [
  ["miso-tofu-rice-breakfast", "within an hour"],
  ["bibimbap-egg-tofu", "within an hour"],
  ["chia-pudding-mango", "overnight"],
  ["kwati-rice", "two days"],
  ["moong-khichdi-dahi", "five cups water"],
  ["chicken-keema-matar-roti", "no pink remains"],
  ["ful-medames", "taste before"],
];
for (const [id, bit] of none) eq(timerFor(step(id, bit)), null, `${id} "${bit}" has no timer`);

// numbers that are not times (typed: the data has few of these)
for (const s of ["Add 2 cups of water.", "Bake at 180 C until golden.", "Heat to 180 °C.", "Cut into 4 pieces.", "Use 2 tbsp oil.", "Serves 4; 30 g each."])
  eq(timerFor(s), null, `"${s}" has no timer`);
eq(timerFor("Simmer 5 to 7 min."), 5, "digit range with min");
eq(timerFor("Stir 2 minutes."), 2, "digits with minutes");
eq(timerFor("Cook 5-7 mins"), 5, "hyphen range");
eq(stepTimes("Simmer 20 minutes; add beans and cook ten minutes more.").length, 2, "two times named");
eq(timerLabel(10), "10-minute", "label minutes");
eq(timerLabel(60), "1-hour", "label hour");
eq(timerLabel(90), "90-minute", "label 90");
eq(clock(65), "1:05", "clock");
eq(clock(3725), "1:02:05", "clock hours");

// every recipe: at least one step, steps and storage word for word, first screen has every ingredient
let steps = 0, timed = 0, withKeep = 0;
for (const r of recipes) {
  const sc = cookScreens(r);
  const st = sc.filter((s) => s.kind === "step");
  ok(st.length >= 1, `${r.id} yields at least one step`);
  ok(sc[0]?.kind === "ready" && sc[0].ing.length === r.ing.length, `${r.id} first screen lists every ingredient`);
  ok(JSON.stringify(sc[0]?.contains?.length) === JSON.stringify(r.contains?.length), `${r.id} allergens carried`);
  st.forEach((s, i) => { ok(s.text === r.steps[i], `${r.id} step ${i + 1} word for word`); eq(s.of, r.steps.length, `${r.id} step count`); });
  if (r.keeps) { withKeep++; ok(sc.at(-1).kind === "keep" && sc.at(-1).text === r.keeps, `${r.id} storage line last, word for word`); }
  steps += st.length;
  timed += st.filter((s) => s.minutes).length;
  for (const s of st) if (s.minutes) ok(s.minutes >= 1 && s.minutes <= 24 * 60, `${r.id} timer in range: ${s.minutes}`);
}
eq(cookScreens({ steps: [] }).length, 0, "no steps -> no screens");

console.log(`cook-along: ${recipes.length} recipes, ${steps} steps, ${timed} get a timer; ${withKeep} recipes end on a storage line`);
if (fails) { console.error(`${fails} failure(s)`); process.exit(1); }
console.log("test-cookalong: ok");
