#!/usr/bin/env node
// From Scratch voice/typed command checks:  node scripts/play/test-scratch-voice.mjs [-v]
// Each case: an utterance, an optional context ({ have, last }), and the ops it must produce (each expected op is matched
// as a subset of the parsed op, in order; extra fields are fine). Context comes from scratchEngine.voiceContext.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const json = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const E = await import(pathToFileURL(path.join(root, "src/play/games/scratchEngine.js")).href);
const V = await import(pathToFileURL(path.join(root, "src/play/games/scratchVoice.js")).href);
const D = E.buildData(json("src/plate/build/foods.json"), json("src/play/data/atlas-rda.json"), json("src/play/data/sources.json"));
const verbose = process.argv.includes("-v");

const POT = { last: { tool: "pot" } };
const HOLD = (have, last) => ({ have, ...(last ? { last } : {}) });
const CASES = [
  // combining
  ["combine fire with water", null, [{ op: "combine", a: "el:fire", b: "water" }]],
  ["Combine heat and water.", null, [{ op: "combine", a: "el:fire", b: "water" }]],
  ["mix seed and soil", null, [{ op: "combine", a: "el:seed", b: "el:soil" }]],
  ["mix the soil with seeds", null, [{ op: "combine", a: "el:soil", b: "el:seed" }]],
  ["merge water and cold", null, [{ op: "combine", a: "water", b: "el:cold" }]],
  ["combine milk and heat", null, [{ op: "combine", a: "milk", b: "el:fire" }]],
  ["mix flour, water and yeast", HOLD(["x:flour", "water", "x:yeast"]), [{ op: "combine", a: "x:flour", b: "water" }, { op: "combine", a: "@result", b: "x:yeast" }]],
  ["mix the cabbage with salt", null, [{ op: "combine", a: "cabbage", b: "x:salt" }]],
  ["combine the wash with air", HOLD(["x:wash"]), [{ op: "combine", a: "x:wash", b: "el:air" }]],
  ["stir yogurt into the cooled milk", HOLD(["yogurt", "x:cool-milk"]), [{ op: "combine", a: "yogurt", b: "x:cool-milk" }]],
  ["add time to it", HOLD(["x:culturing-milk"], { item: "x:culturing-milk" }), [{ op: "combine", a: "el:time", b: "x:culturing-milk" }]],
  ["drop the strawberries on the banana soft serve", HOLD(["strawberries", "dish:soft-serve"]), [{ op: "combine", a: "strawberries", b: "dish:soft-serve" }]],
  ["mix fire and air", null, [{ op: "combine", a: "el:fire", b: "el:air" }]],
  ["combine pot and pressure", null, [{ op: "combine", b: "el:pressure" }]],
  ["mix sugar water and yeast", HOLD(["x:sweet-water", "x:yeast"]), [{ op: "combine", a: "x:sweet-water", b: "x:yeast" }]],
  // moving onto tools
  ["move the kidney beans to the stove", null, [{ op: "move", item: "kidney-beans", to: "stove" }]],
  ["put the kidney beans in the soaking bowl", HOLD(["kidney-beans-dry"]), [{ op: "move", item: "kidney-beans-dry", to: "soak" }]],
  ["put rice in the pot", HOLD(["rice-dry"]), [{ op: "move", item: "rice-dry", to: "pot" }]],
  ["drop the eggs into the pan", null, [{ op: "move", item: "egg", to: "pan" }]],
  ["place the dough in the oven", HOLD(["x:risen-dough"]), [{ op: "move", item: "x:risen-dough", to: "oven" }]],
  ["throw two tomatoes in the pot", null, [{ op: "move", item: "tomato", to: "pot", n: 2 }]],
  ["put the bananas in the freezer", null, [{ op: "move", item: "banana", to: "freezer" }]],
  ["put the chicken in the fridge", HOLD(["x:frozen-chicken"]), [{ op: "move", item: "x:frozen-chicken", to: "fridge" }]],
  ["put it in the oven", { last: { item: "x:risen-dough" } }, [{ op: "move", item: "x:risen-dough", to: "oven" }]],
  ["move that onto the grill", { last: { item: "x:beef" } }, [{ op: "move", item: "x:beef", to: "grill" }]],
  ["put the cream in the churn", null, [{ op: "move", item: "cream", to: "churn" }]],
  ["put kernels in the popcorn maker", null, [{ op: "move", item: "x:kernels", to: "popper" }]],
  ["load the grapes into the dehydrator", null, [{ op: "move", item: "grapes", to: "dehydrator" }]],
  ["add the oranges to the juicer", null, [{ op: "move", item: "orange", to: "juicer" }]],
  ["put the chips in the air fryer", HOLD(["x:chips-raw"]), [{ op: "move", item: "x:chips-raw", to: "airfryer" }]],
  ["put the broccoli in the steamer", HOLD(["x:broccoli"]), [{ op: "move", item: "x:broccoli", to: "steamer" }]],
  ["put the chickpeas in the pressure cooker", HOLD(["chickpeas-dry"]), [{ op: "move", item: "chickpeas-dry", to: "pressure" }]],
  ["put mung beans in the sprouting jar", HOLD(["mung-dry"]), [{ op: "move", item: "mung-dry", to: "sprout-jar" }]],
  ["put the cabbage and salt in the jar", null, [{ op: "move", item: "cabbage", to: "jar" }, { op: "move", item: "x:salt", to: "jar" }]],
  ["put the frozen salmon on the counter", null, [{ op: "move", item: "x:frozen-salmon", to: "warm" }]],
  ["put the potatos in the pot", HOLD(["x:potato"]), [{ op: "move", item: "x:potato", to: "pot" }]],
  ["put the tomatoe in the pan", null, [{ op: "move", item: "tomato", to: "pan" }]],
  ["put bread in the toaster", HOLD(["wholewheat-bread"]), [{ op: "move", item: "wholewheat-bread", to: "toaster" }]],
  ["put garlic and ginger in the mortar", null, [{ op: "move", item: "garlic", to: "mortar" }, { op: "move", item: "ginger", to: "mortar" }]],
  // several commands at once
  ["put rice in the pot and turn it on high", HOLD(["rice-dry"]), [{ op: "move", item: "rice-dry", to: "pot" }, { op: "start", tool: "pot", heat: "high" }]],
  ["put the egg in the pot, then wait 10 minutes", null, [{ op: "move", item: "egg", to: "pot" }, { op: "wait", minutes: 10 }]],
  ["put the lentils in the pot and cook them on medium for 25 minutes", HOLD(["lentils-dry"]), [{ op: "move", item: "lentils-dry", to: "pot" }, { op: "start", tool: "pot", heat: "med", minutes: 25 }]],
  ["put the milk in the pot, turn it on low and wait half an hour", null, [{ op: "move", item: "milk", to: "pot" }, { op: "start", tool: "pot", heat: "low" }, { op: "wait", minutes: 30 }]],
  ["combine water and fire and then combine it with fire", null, [{ op: "combine", a: "water", b: "el:fire" }, { op: "combine", a: "@result", b: "el:fire" }]],
  ["plant tomatoes and water the beds", null, [{ op: "plant", crop: "tomato" }, { op: "water", bed: null }]],
  // starting, heat, timing
  ["cook it on high for 10 minutes", POT, [{ op: "start", tool: "pot", heat: "high", minutes: 10 }]],
  ["cook for an hour", POT, [{ op: "start", tool: "pot", minutes: 60 }]],
  ["turn on the stove", null, [{ op: "start", tool: "stove" }]],
  ["turn the oven on", null, [{ op: "start", tool: "oven" }]],
  ["switch on the kettle", null, [{ op: "start", tool: "kettle" }]],
  ["turn the heat down", POT, [{ op: "heat", tool: "pot", level: "down" }]],
  ["turn the heat up", { last: { tool: "pan" } }, [{ op: "heat", tool: "pan", level: "up" }]],
  ["lower the heat", POT, [{ op: "heat", tool: "pot", level: "down" }]],
  ["turn the heat to low", POT, [{ op: "heat", tool: "pot", level: "low" }]],
  ["set the heat to high", POT, [{ op: "heat", tool: "pot", level: "high" }]],
  ["boil the rice", HOLD(["rice-dry"]), [{ op: "move", item: "rice-dry", to: "pot" }, { op: "start", tool: "pot" }]],
  ["boil the eggs for twelve minutes", null, [{ op: "move", item: "egg", to: "pot" }, { op: "start", tool: "pot", minutes: 12 }]],
  ["fry the egg", null, [{ op: "move", item: "egg", to: "pan" }, { op: "start", tool: "pan" }]],
  ["bake the sweet potato", null, [{ op: "move", item: "x:sweet-potato", to: "oven" }, { op: "start", tool: "oven" }]],
  ["freeze the bananas", null, [{ op: "move", item: "banana", to: "freezer" }, { op: "start", tool: "freezer" }]],
  ["blend the frozen banana", HOLD(["x:frozen-banana"]), [{ op: "move", item: "x:frozen-banana", to: "blender" }, { op: "start", tool: "blender" }]],
  ["thaw the chicken in the fridge", HOLD(["x:frozen-chicken"]), [{ op: "move", item: "x:frozen-chicken", to: "fridge" }, { op: "start", tool: "fridge" }]],
  ["thaw the chicken on the counter", HOLD(["x:frozen-chicken"]), [{ op: "move", item: "x:frozen-chicken", to: "warm" }, { op: "start", tool: "warm" }]],
  ["marinate the chicken in yogurt", HOLD(["x:chicken", "yogurt"]), [{ op: "move", item: "x:chicken", to: "fridge" }, { op: "move", item: "yogurt", to: "fridge" }, { op: "start", tool: "fridge" }]],
  ["soak the kidney beans", HOLD(["kidney-beans-dry"]), [{ op: "move", item: "kidney-beans-dry", to: "soak" }, { op: "start", tool: "soak" }]],
  ["grind the wheat", null, [{ op: "move", item: "x:wheat", to: "mill" }, { op: "start", tool: "mill" }]],
  ["churn the cream", null, [{ op: "move", item: "cream", to: "churn" }, { op: "start", tool: "churn" }]],
  ["air fry the chips", HOLD(["x:chips-raw"]), [{ op: "move", item: "x:chips-raw", to: "airfryer" }, { op: "start", tool: "airfryer" }]],
  ["pressure cook the chickpeas for 30 minutes", HOLD(["chickpeas-dry"]), [{ op: "move", item: "chickpeas-dry", to: "pressure" }, { op: "start", tool: "pressure", minutes: 30 }]],
  ["sun dry the grapes", null, [{ op: "move", item: "grapes", to: "sunrack" }, { op: "start", tool: "sunrack" }]],
  ["smoke the salmon", null, [{ op: "move", item: "x:salmon", to: "smoker" }, { op: "start", tool: "smoker" }]],
  ["steam the broccoli for 5 minutes", HOLD(["x:broccoli"]), [{ op: "move", item: "x:broccoli", to: "steamer" }, { op: "start", tool: "steamer", minutes: 5 }]],
  ["pop the kernels", null, [{ op: "move", item: "x:kernels", to: "popper" }, { op: "start", tool: "popper" }]],
  ["cook the rice in the pressure cooker", HOLD(["rice-dry"]), [{ op: "move", item: "rice-dry", to: "pressure" }, { op: "start", tool: "pressure" }]],
  ["start the churn", null, [{ op: "start", tool: "churn" }]],
  // taking out
  ["take it out", POT, [{ op: "take", tool: "pot" }]],
  ["take the pot off", null, [{ op: "take", tool: "pot" }]],
  ["take the pot off the heat", null, [{ op: "take", tool: "pot" }]],
  ["take the bread out of the oven", null, [{ op: "take", tool: "oven" }]],
  ["turn it off", POT, [{ op: "take", tool: "pot" }]],
  ["turn off the oven", null, [{ op: "take", tool: "oven" }]],
  ["remove the pan", null, [{ op: "take", tool: "pan" }]],
  ["it's done", POT, [{ op: "take", tool: "pot" }]],
  ["harvest the tomatoes", null, [{ op: "take", tool: "bed" }]],
  ["collect the eggs from the hen house", null, [{ op: "take", tool: "hens" }]],
  // waiting
  ["wait 2 hours", null, [{ op: "wait", minutes: 120 }]],
  ["wait two hours", null, [{ op: "wait", minutes: 120 }]],
  ["wait a day", null, [{ op: "wait", minutes: 1440 }]],
  ["skip ahead three weeks", null, [{ op: "wait", minutes: 3 * 10080 }]],
  ["fast forward 90 minutes", null, [{ op: "wait", minutes: 90 }]],
  ["let it sit overnight", null, [{ op: "wait", minutes: 480 }]],
  ["wait an hour and a half", null, [{ op: "wait", minutes: 90 }]],
  ["wait until it's done", null, [{ op: "wait", minutes: null, until: "next" }]],
  ["wait 6 months", null, [{ op: "wait", minutes: 6 * 43200 }]],
  // search
  ["search beans", null, [{ op: "search", q: "beans" }]],
  ["search for kidney beans", null, [{ op: "search", q: "kidney beans" }]],
  ["find the yogurt", null, [{ op: "search", q: "yogurt" }]],
  ["where is the salt", null, [{ op: "search", q: "salt" }]],
  ["look for mango", null, [{ op: "search", q: "mango" }]],
  // farm
  ["plant tomatoes", null, [{ op: "plant", crop: "tomato" }]],
  ["plant potatoes in bed 2", null, [{ op: "plant", crop: "potato", bed: 2 }]],
  ["sow some carrot seeds", null, [{ op: "plant", crop: "carrot" }]],
  ["plant green beans in bed three", null, [{ op: "plant", crop: "beans", bed: 3 }]],
  ["grow sweet potatoes", null, [{ op: "plant", crop: "sweet-potato" }]],
  ["water the beds", null, [{ op: "water", bed: null }]],
  ["water bed 2", null, [{ op: "water", bed: 2 }]],
  ["water the garden", null, [{ op: "water", bed: null }]],
  // lids
  ["open the jar", null, [{ op: "lid", tool: "jar", lid: "open" }]],
  ["close the lid", { last: { tool: "jar" } }, [{ op: "lid", tool: "jar", lid: "closed" }]],
  // housekeeping
  ["undo", null, [{ op: "undo" }]],
  ["oops, undo that", null, [{ op: "undo" }]],
  ["clear the table", null, [{ op: "clear" }]],
  ["clear the workspace", null, [{ op: "clear" }]],
  ["empty the pot", null, [{ op: "clear", tool: "pot" }]],
  ["help", null, [{ op: "help" }]],
  ["what can I say", null, [{ op: "help" }]],
  ["please put the eggs in the pot now", null, [{ op: "move", item: "egg", to: "pot" }]],
  ["can you mix fire and water", null, [{ op: "combine", a: "el:fire", b: "water" }]],
  // nonsense
  ["sing me a song", null, [{ op: "unknown" }]],
];

let pass = 0, fail = 0;
const sub = (want, got) => Object.entries(want).every(([k, v]) => JSON.stringify(got?.[k] ?? null) === JSON.stringify(v));
for (const [text, opts, want] of CASES) {
  const ctx = E.voiceContext(D, opts || {});
  const got = V.parseCommand(text, ctx);
  const ok = got.length === want.length && want.every((w, i) => sub(w, got[i]));
  if (ok) { pass++; if (verbose) console.log("✓ " + text); }
  else { fail++; console.error(`✗ "${text}"\n    want ${JSON.stringify(want)}\n    got  ${JSON.stringify(got)}`); }
}
// pure helpers
const ok = (c, m) => { if (c) pass++; else { fail++; console.error("✗ " + m); } };
ok(V.parseDuration("2 hours") === 120, "parseDuration 2 hours");
ok(V.parseDuration(V.normalize("half an hour")) === 30, "half an hour");
ok(V.singular("tomatoes") === "tomato" && V.singular("berries") === "berry" && V.singular("leaves") === "leaf", "singular");
ok(V.splitClauses("put rice in the pot and turn it on high").length === 2, "split on 'and turn'");
ok(V.splitClauses("mix flour, water and yeast").length === 1, "a list is one clause");
ok(V.parseCommand("", {})[0].op === "unknown", "empty -> unknown");
ok(V.parseCommand("put the zorblax in the pot", E.voiceContext(D))[0].guess === true, "unknown item flagged as a guess");
console.log(`scratch voice: ${CASES.length} phrasings; ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
