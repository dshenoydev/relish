#!/usr/bin/env node
// Tests the portion answers and their care rules (src/plate/build/portion.js), and that a bigger portion needs more food
// to count as "enough" on the plate (zoneFill in lib.js). Run: npx esbuild scripts/plate/test-portion.mjs --bundle
// --platform=node --format=esm --outfile=$TMPDIR/tp.mjs && node $TMPDIR/tp.mjs   (lib.js imports foods.json, so it is bundled)
import { boundsFor, startFor, clampScale, cleanStored, savePortion, loadPortion, deletePortion, exportPortion, PORTION_KEY, SCALE_MIN, SCALE_MAX } from "../../src/plate/build/portion.js";
import { zoneFill, food } from "../../src/plate/build/lib.js";
import foods from "../../src/plate/build/foods.json" with { type: "json" };

let pass = 0, fail = 0;
const ok = (name, cond, detail = "") => { if (cond) pass++; else fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : "  " + detail}`); };

// a tiny localStorage stand-in, so save/load/delete run as they do in a browser
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };

const adult = { age: "adult", activity: "mid", goal: "keep", flags: [] };
const child = { ...adult, age: "child" };
const pregnant = { ...adult, flags: ["pregnant"] };
const ease = { ...adult, goal: "ease" };

// 1. adults with no flag: the floor is 0.75, the slider tops out at 1.5
ok("adult floor is the lose-fat floor", boundsFor(adult).min === SCALE_MIN && SCALE_MIN === 0.75);
ok("adult max is 1.5", boundsFor(adult).max === SCALE_MAX);
ok("a cut below the floor is stopped at 0.75", clampScale(0.5, adult) === 0.75, String(clampScale(0.5, adult)));
ok("the top is stopped at 1.5", clampScale(2.4, adult) === 1.5);
ok("a cut is offered to an adult", boundsFor(adult).cut === true);

// 1b. not answered yet, or "not sure": no cut, floor 1 (a child who never answers must not reach 0.75)
ok("no answers: floor is 1, no cut", boundsFor(null).min === 1 && boundsFor(null).cut === false);
ok("no answers: sliding to 0.75 is held at 1", clampScale(0.75, null) === 1, String(clampScale(0.75, null)));
ok("no answers: a note asks the reader to answer", boundsFor(null).notes.some((n) => /Answer the questions/.test(n)));
ok("not sure: floor is 1, no cut", boundsFor({ ...adult, unsure: true }).min === 1 && clampScale(0.5, { ...adult, unsure: true }) === 1);
ok("answering clears not sure: the adult floor returns", clampScale(0.5, { ...adult, unsure: false }) === 0.75);
ok("a stored not-sure record keeps its flag", cleanStored({ v: 1, answers: { ...adult, unsure: true }, scale: 0.8 }).answers.unsure === true);
ok("a stored not-sure record is held at 1", cleanStored({ v: 1, answers: { ...adult, unsure: true }, scale: 0.8 }).scale === 1);

// 2. under 18: never cut, the floor is 1
ok("under 18: floor is 1", boundsFor(child).min === 1 && boundsFor(child).cut === false);
ok("under 18: a cut request is held at 1", clampScale(0.8, child) === 1, String(clampScale(0.8, child)));
ok("under 18: a note says not to cut and to ask a doctor", boundsFor(child).notes.some((n) => /not cut/.test(n) && /doctor/.test(n)));

// 3. any health flag: no cut, floor 1, clinician note
for (const f of ["pregnant", "diabetes", "kidney", "eating", "appetite", "other"]) {
  const a = { ...adult, flags: [f] };
  ok(`flag ${f}: no cut, floor 1`, boundsFor(a).min === 1 && boundsFor(a).cut === false, JSON.stringify(boundsFor(a)));
}
ok("pregnant: clinician note", boundsFor(pregnant).notes.some((n) => /clinician/.test(n)));
ok("eating-disorder flag: a note that the page is not a plan", boundsFor({ ...adult, flags: ["eating"] }).notes.some((n) => /not the place for a plan/.test(n)));
ok("a flagged person asking to cut is held at 1", clampScale(0.75, pregnant) === 1);

// 4. ease goal starts at 0.9 for an adult, and is not offered under a flag
ok("ease starts at 0.9 for an adult", startFor(ease) === 0.9, String(startFor(ease)));
ok("ease is not offered under a flag: start 1", startFor({ ...pregnant, goal: "ease" }) === 1);
ok("ease for under 18 does not cut: start 1", startFor({ ...child, goal: "ease" }) === 1);
ok("ease for an adult carries the referral note", boundsFor(ease).notes.some((n) => /see a doctor you trust/.test(n)));
ok("a slip is not a failure note is shown with ease", boundsFor(ease).notes.some((n) => /not a failure/.test(n)));
// 4b. more goal (B073): starts above 1, higher with hard exercise, never above the max, not offered with an eating or appetite flag
const more = { ...adult, goal: "more" };
ok("more starts at 1.15 for an adult", startFor(more) === 1.15, String(startFor(more)));
ok("more with hard exercise starts at 1.35", startFor({ ...more, activity: "high" }) === 1.35, String(startFor({ ...more, activity: "high" })));
ok("more is not offered with an eating-disorder flag: start 1", startFor({ ...more, flags: ["eating"] }) === 1);
ok("more is not offered with an appetite-medicine flag: start 1", startFor({ ...more, flags: ["appetite"] }) === 1);
for (const f of ["pregnant", "diabetes", "kidney", "other"]) ok(`more is not offered with the ${f} flag: start 1`, startFor({ ...more, flags: [f] }) === 1);
ok("more with an eating flag says it is not offered", boundsFor({ ...more, flags: ["eating"] }).notes.some((n) => /not offered/.test(n)));
ok("more carries the see-a-doctor line", boundsFor(more).notes.some((n) => /see a doctor you trust/.test(n)));
ok("more is not offered under 18: start 1 (decision 1 Jan 2027)", startFor({ ...more, age: "child" }) === 1, String(startFor({ ...more, age: "child" })));
ok("more under 18 shows the clinician note, not the build-muscle start", boundsFor({ ...more, age: "child" }).notes.some((n) => /not offered with these answers/.test(n)) && !boundsFor({ ...more, age: "child" }).more);

// 5. hard exercise starts at 1.25 (an unsourced starting point, stated in portion.js)
ok("hard exercise starts at 1.25", startFor({ ...adult, activity: "high" }) === 1.25);
ok("default answers start at 1", startFor(adult) === 1);

// 6. stored answers are cleaned: unknown values fall back, unknown flags drop, scale is kept inside the rules
const c1 = cleanStored({ v: 1, answers: { age: "robot", activity: "mid", goal: "keep", flags: ["pregnant", "bogus"] }, scale: 0.6 });
ok("unknown age falls back to adult", c1.answers.age === "adult");
ok("unknown flag is dropped", JSON.stringify(c1.answers.flags) === JSON.stringify(["pregnant"]));
ok("stored scale is clamped to the flagged floor of 1", c1.scale === 1, String(c1.scale));
ok("a record with another version is refused", cleanStored({ v: 2, answers: adult, scale: 1 }) === null);

// 7. save, load, export, delete: stays on this device in localStorage under its own key
ok("nothing saved at first", loadPortion() === null);
savePortion(pregnant, 1.2);
ok("the key is the portion key", mem.has(PORTION_KEY));
const back = loadPortion();
ok("loaded answers match what was saved", back && back.answers.flags[0] === "pregnant" && back.scale === 1.2, JSON.stringify(back));
const exp = JSON.parse(exportPortion());
ok("export carries exactly the stored answers", exp.answers && exp.scale === back.scale && exp.relish === "portion answers");
deletePortion();
ok("delete removes the answers", loadPortion() === null && !mem.has(PORTION_KEY));
ok("export after delete says none", JSON.parse(exportPortion()).none === true);

// 8. the plate: a bigger portion needs more food to count as enough, and levels stay in 0..1
const veg = foods.foods ? foods.foods.find((f) => f.hep === "veg") : null;
const fruit = (foods.foods || []).find((f) => f.hep === "fruit");
const fk = (f) => f.k || f.key || f.id;
const pick = (f) => ({ id: Math.random().toString(36).slice(2, 9), k: fk(f), q: 400, unit: "g", x: 0.3, y: 0.3 });
const items = [fruit, veg].filter(Boolean).map(pick);
ok("the foods table has a veg and a fruit to test with", items.length === 2 && food(items[0].k) && food(items[1].k), JSON.stringify(items.map((i) => i.k)));
const small = zoneFill(items, 1), big = zoneFill(items, 3);
ok("levels are between 0 and 1", ["veg", "fruit", "grains", "protein"].every((z) => small.levels[z] >= 0 && small.levels[z] <= 1 && big.levels[z] >= 0 && big.levels[z] <= 1));
ok("a bigger portion never makes more sections enough", ["veg", "fruit", "grains", "protein"].every((z) => !big.enough[z] || small.enough[z]));
ok("with no food, nothing is enough", !zoneFill([], 1).roomy && Object.values(zoneFill([], 1).enough).every((v) => !v));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
