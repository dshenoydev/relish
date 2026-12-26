#!/usr/bin/env node
// Tests for the "Let's go" tools' logic (src/articles/go/match.js, when.js). node scripts/articles/test-go.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { matchRecipes, dishIn, slotFoods, foodFor, storeOf, recipeText } from "../../src/articles/go/match.js";
import { suggest, blocksIcs, gcalLink, minutesFor } from "../../src/articles/go/when.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { recipes } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/go/data/recipes.json"), "utf8"));
const { foods } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/go/data/foods.json"), "utf8"));
let fail = 0;
const ok = (cond, name, got) => { if (!cond) { fail++; console.error("FAIL", name, got === undefined ? "" : JSON.stringify(got)); } };

// --- recipe match ---
const m1 = matchRecipes(dishIn("If I'm home late, then I make egg bhurji."), recipes);
ok(m1.best?.recipe.id === recipes.find((r) => /Egg bhurji/.test(r.name)).id, "egg bhurji finds egg bhurji", m1.best?.recipe.name);
ok(m1.best.recipe.contains.includes("egg"), "egg bhurji lists egg");
ok(m1.others.length === 2, "two others offered", m1.others.length);
const m2 = matchRecipes(dishIn("If I'm home late, then I make a yogurt bowl"), recipes);
ok(/dahi|yogurt/i.test(m2.best?.recipe.name || ""), "yogurt bowl finds a dahi or yogurt dish", m2.best?.recipe.name);
ok(/yogurt|curd/.test(m2.best?.why || ""), "says why", m2.best?.why);
const m3 = matchRecipes("xylophone surprise", recipes);
ok(m3.none && !m3.best, "nonsense matches nothing", m3);
const m4 = matchRecipes("pizza", recipes);
ok(!m4.best, "pizza is not forced onto a recipe", m4.best?.recipe.name);
const m5 = matchRecipes("boiled eggs", recipes);
ok(/boiled eggs/i.test(m5.best?.recipe.name || ""), "boiled eggs", m5.best?.recipe.name);
const m6 = matchRecipes("dal", recipes);
ok(/dal|dhal/i.test(m6.best?.recipe.name || ""), "dal finds a dal", m6.best?.recipe.name);
ok(!matchRecipes("masala omelette", recipes).best && matchRecipes("masala omelette", recipes).others.length > 0, "masala omelette: no close match, nearest offered");
ok(!matchRecipes("peanut butter banana toast", recipes).best, "pb toast is not forced");
ok(dishIn("If I'm home late, then I make egg bhurji.") === "egg bhurji", "dishIn", dishIn("If I'm home late, then I make egg bhurji."));
ok(matchRecipes("", recipes).none, "empty text");
for (const r of recipes) ok(recipeText(r).includes("Contains:"), `recipe text carries allergens: ${r.id}`);

// --- chooser and food cards ---
ok(slotFoods("a protein", foods)?.foods.length > 8, "protein slot has foods");
ok(slotFoods("a plant", foods)?.foods.some((f) => /Spinach/.test(f.name)), "plant slot has spinach");
ok(slotFoods("something filling", foods)?.foods.some((f) => /rice/i.test(f.name)), "filling slot has rice");
ok(slotFoods("egg bhurji", foods) === null, "a dish is not a food group");
ok(/Lentils/.test(foodFor("dal", foods)?.name || ""), "dal card", foodFor("dal", foods)?.name);
ok(/Peas/.test(foodFor("frozen peas", foods)?.name || ""), "frozen peas card", foodFor("frozen peas", foods)?.name);
ok(/rice/i.test(foodFor("rice", foods)?.name || ""), "rice card", foodFor("rice", foods)?.name);
ok(foodFor("eggs", foods)?.name === "Egg", "eggs card", foodFor("eggs", foods)?.name);
ok(foodFor("a manual can opener", foods) === null, "no card for a can opener", foodFor("a manual can opener", foods)?.name);
ok(storeOf("Moong dal") === "desi" && storeOf("Eggs") === "any" && storeOf("Green plantains") === "world" && storeOf("frozen peas") === "any", "stores");

// --- times ---
const wed10 = new Date(2026, 11, 30, 10, 0); // a Wednesday morning
const s1 = suggest({ kind: "shop", when: "week", minutes: 45, afterWork: "17:30", now: wed10 });
ok(s1.day === 0 && s1.start === 17 * 60 + 30, "shop today after work", s1);
const s2 = suggest({ kind: "cook", when: "sunday", minutes: 60, now: wed10 });
ok(s2.day === 4 && s2.start === 11 * 60, "Sunday cook lands on Sunday at 11", s2);
const s3 = suggest({ kind: "cook", when: "tonight", minutes: 20, now: new Date(2026, 11, 30, 21, 50) });
ok(s3.day === 1, "tonight after it is too late moves to tomorrow", s3);
const s4 = suggest({ kind: "cook", when: "week", minutes: 30, afterWork: "18:00", now: wed10, taken: [{ day: 1, start: 18 * 60 + 30, minutes: 30 }] });
ok(!(s4.day === 1 && s4.start < 19 * 60), "does not double-book", s4);
ok(minutesFor("cook", "cook one pot of dal") === 60 && minutesFor("cook", "make boiled eggs") === 20 && minutesFor("move", "", 10) === 10, "lengths");
const blocks = [{ title: "Shop: dal, rice; peas", day: 0, start: 1050, minutes: 45, alert: 10, place: "Corner, Store", note: "Line one\nLine two" }, { title: "Walk", day: 1, start: 1170, minutes: 10, repeat: "daily", alert: 0 }];
const ics = blocksIcs(blocks, { url: "https://relish.org.uk/articles/x", now: wed10 });
ok(/BEGIN:VCALENDAR[\s\S]*END:VCALENDAR\r\n$/.test(ics) && (ics.match(/BEGIN:VEVENT/g) || []).length === 2, "ics shape");
ok(ics.includes("DTSTART:20261230T173000") && ics.includes("DTEND:20261230T181500"), "ics local times", ics.match(/DTSTART.*/g));
ok(ics.includes("SUMMARY:Shop: dal\\, rice\\; peas") && ics.includes("TRIGGER:-PT10M") && ics.includes("RRULE:FREQ=DAILY;COUNT=7"), "ics escaping, alert, repeat");
ok(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75), "ics lines folded");
const g = gcalLink(blocks[0], { now: wed10 });
ok(g.startsWith("https://calendar.google.com/calendar/r/eventedit?action=TEMPLATE") && g.includes(`dates=${new Date(2026, 11, 30, 17, 30).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z")}%2F`) && g.includes("stz=") && g.includes("location=Corner"), "google link", g);

// checked-card bank: a card is found by its dish words, labelled as a card, its amounts survive, and it never forces a match
{
  const cardFile = path.join(ROOT, "src/articles/go/data/cards.json");
  if (fs.existsSync(cardFile)) {
    const cards = JSON.parse(fs.readFileSync(cardFile, "utf8")).recipes;
    const all = [...recipes, ...cards];
    const eggs = matchRecipes("boiled eggs", all);
    ok(eggs.best && eggs.best.recipe.source === "card", "boiled eggs matches the checked card", eggs.best && eggs.best.recipe.id);
    if (eggs.best) {
      ok(/\(8 large eggs|large eggs.*8 \(6 to 12/.test(recipeText(eggs.best.recipe)), "card amounts reach the shopping text");
      ok(eggs.best.recipe.contains.join() === "egg", "card allergens come from its note", eggs.best.recipe.contains);
    }
    const none = matchRecipes("tuna sandwich", all);
    ok(!none.best, "no card is forced onto an unrelated dish", none.best && none.best.recipe.id);
  } else {
    console.log("skip: no card bank (build with scripts/articles/build-cards-bank.mjs)");
  }
}
// The activities table (docs/lets-go-activities.md) must list every kind in the data, with the same step counts.
{
  const byArticle = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/go/data/steps.json"), "utf8")).steps || {};
  const counts = {};
  for (const list of Object.values(byArticle)) for (const s of list) counts[s.t] = (counts[s.t] || 0) + 1;
  const rows = fs.readFileSync(path.join(ROOT, "docs/lets-go-activities.md"), "utf8").split("\n")
    .filter((l) => /^\| /.test(l) && !/^\| Kind \|/.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  const tabled = {};
  for (const r of rows) { const k = r[0].split(" ")[0]; tabled[k] = Number(r[1]); }
  for (const [k, n] of Object.entries(counts)) ok(tabled[k] === n, `activities table lists ${k} with ${n} steps`, tabled[k]);
  ok(Object.keys(tabled).length === Object.keys(counts).length, "activities table has no extra kinds", Object.keys(tabled));
}
console.log(fail ? `${fail} failed` : "go: all passed");
process.exit(fail ? 1 : 0);
