// Turns eval_modal.py's raw answers into the tables of docs/plate-scan/results.md, using the page's own amount maths.
// Bundle with esbuild like test-scan.mjs, then:  node score.mjs <labels.json> <results.json> <out.md> <chosen model>
import fs from "node:fs";
import { byId } from "../../src/plate/scan/dishes.js";
import { estimate, rangeOf } from "../../src/plate/scan/estimate.js";
import { food } from "../../src/plate/build/lib.js";
import { loadWorld, ensureFoods } from "../../src/plate/build/world.js";

const [labelsPath, resultsPath, outPath, chosen = "siglip2-q4"] = process.argv.slice(2);
const labels = JSON.parse(fs.readFileSync(labelsPath, "utf8"));
const models = JSON.parse(fs.readFileSync(resultsPath, "utf8"));
await loadWorld();
await ensureFoods([...byId.values()].map((d) => d.k));

const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : "—");
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const SETS = [["indian", "Indian (Wikimedia Commons)"], ["n5k", "Nutrition5k (US cafeteria)"]];
const out = [];
const say = (s = "") => out.push(s);

const known = (i) => byId.has(i.truth) && !i.unsure;
say("### Naming a food inside a circle the reader drew (only foods on our list, labeller sure)");
say("| Model | MB | Set | n | first guess right | in first three |");
say("|---|---|---|---|---|---|");
for (const [name, m] of Object.entries(models)) {
  if (m.error) { say(`| ${name} | ${m.mb} | did not load: ${m.error.replace(/\|/g, " ").slice(0, 80)} | | | |`); continue; }
  for (const [set, title] of SETS) {
    const it = m.items.filter((i) => i.set === set && known(i));
    say(`| ${name} | ${m.mb} | ${title} | ${it.length} | ${pct(it.filter((i) => i.top3[0] === i.truth).length, it.length)} | ${pct(it.filter((i) => i.top3.includes(i.truth)).length, it.length)} |`);
  }
}

const M = models[chosen];
const offList = M.items.filter((i) => !byId.has(i.truth)).length, unsure = M.items.filter((i) => i.unsure).length;
say();
say(`Left out of that table: ${offList} labelled foods that are not on our list (the model cannot name them) and ${unsure} the labeller was unsure of.`);

say();
say(`### Per food, ${chosen} (both sets)`);
say("| Food | n | first guess right | in first three | most often taken for |");
say("|---|---|---|---|---|");
const per = new Map();
for (const i of M.items.filter(known)) (per.get(i.truth) || per.set(i.truth, []).get(i.truth)).push(i);
for (const [id, list] of [...per].sort((a, b) => b[1].length - a[1].length)) {
  const wrong = {};
  for (const i of list) if (i.top3[0] !== id) wrong[i.top3[0]] = (wrong[i.top3[0]] || 0) + 1;
  const [w] = Object.entries(wrong).sort((a, b) => b[1] - a[1]);
  say(`| ${byId.get(id).name} | ${list.length} | ${list.filter((i) => i.top3[0] === id).length} | ${list.filter((i) => i.top3.includes(id)).length} | ${w ? `${byId.get(w[0])?.name || w[0]} (${w[1]})` : ""} |`);
}

// "Guess the foods for me": the threshold is picked on every other photo and reported on the rest.
const plates = M.plates;
function auto(list, min) {
  let hit = 0, guessed = 0, truth = 0;
  for (const p of list) {
    const best = new Map();
    for (const r of p.regions) if (r.id !== "not-food" && r.sim >= min) best.set(r.id, Math.max(best.get(r.id) || 0, r.sim));
    const ids = [...best].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([i]) => i);
    const want = new Set(p.truth.filter((t) => byId.has(t)));
    hit += ids.filter((i) => want.has(i)).length; guessed += ids.length; truth += want.size;
  }
  const precision = hit / (guessed || 1), recall = hit / (truth || 1);
  return { precision, recall, f1: (2 * precision * recall) / (precision + recall || 1), hit, guessed, truth };
}
const tune = plates.filter((_, i) => i % 2 === 0), test = plates.filter((_, i) => i % 2 === 1);
const sims = [...new Set(tune.flatMap((p) => p.regions.map((r) => r.sim)))].sort((a, b) => a - b);
const min = sims.reduce((best, s) => (auto(tune, s).f1 > auto(tune, best).f1 ? s : best), 0);
say();
say(`### "Guess the foods for me" (${chosen}, no help from the reader)`);
say(`Threshold ${min.toFixed(4)} chosen on ${tune.length} photos; the figures are on the other ${test.length}.`);
say("| Set | photos | foods there | guesses made | guesses that were right | foods found |");
say("|---|---|---|---|---|---|");
for (const [set, title] of SETS) {
  const list = test.filter((p) => p.set === set), a = auto(list, min);
  say(`| ${title} | ${list.length} | ${a.truth} | ${a.guessed} | ${pct(a.hit, a.guessed)} | ${pct(a.hit, a.truth)} |`);
}
console.log("minSim", min);

// ---- portions: the page's own maths, the right dish given, against weighed grams
const rows = [], totals = [];
for (const lab of labels.filter((l) => l.set === "n5k")) {
  const sum = { true: {}, est: {} };
  let any = false;
  for (const i of lab.items) {
    const d = byId.get(i.id);
    if (!d || !(i.grams > 0) || i.unsure) continue;
    const f = food(d.k), e = estimate(d, f, i.r, lab.plate.r, lab.plateCm);
    // for counted foods the reader taps the count: give the nearest whole number of pieces
    const grams = d.piece ? d.piece * Math.max(1, Math.round(i.grams / d.piece)) : e.grams;
    const [lo, hi] = rangeOf(grams, e.err);
    rows.push({ file: lab.file, id: d.id, true: i.grams, est: grams, ape: Math.abs(grams - i.grams) / i.grams, inside: i.grams >= lo && i.grams <= hi, by: e.by });
    any = true;
    for (const n of ["protein", "carbs", "fat", "fiber"]) {
      sum.true[n] = (sum.true[n] || 0) + (f.n[n] * i.grams) / 100;
      sum.est[n] = (sum.est[n] || 0) + (f.n[n] * grams) / 100;
    }
  }
  if (any) totals.push(sum);
}
const spread = rows.filter((r) => r.by === "area");
say();
say("### Amounts judged from the photo, against weighed food (Nutrition5k)");
say("The right dish is given, the circle and plate width are the labeller's. This measures the amount maths alone.");
say("| n foods | median error | mean error | within 25% | weighed amount inside the range shown | over / under |");
say("|---|---|---|---|---|---|");
for (const [t, l] of [["spread foods", spread], ["counted foods", rows.filter((r) => r.by !== "area")]]) if (l.length) {
  say(`| ${l.length} (${t}) | ${Math.round(100 * median(l.map((r) => r.ape)))}% | ${Math.round(100 * mean(l.map((r) => r.ape)))}% | ${pct(l.filter((r) => r.ape <= 0.25).length, l.length)} | ${pct(l.filter((r) => r.inside).length, l.length)} | ${l.filter((r) => r.est > r.true).length} / ${l.filter((r) => r.est < r.true).length} |`);
}
say();
say("Worst ten (the failures):");
say("| photo | food | weighed g | estimated g |");
say("|---|---|---|---|");
for (const r of [...rows].sort((a, b) => b.ape - a.ape).slice(0, 10)) say(`| ${r.file} | ${byId.get(r.id).name} | ${Math.round(r.true)} | ${Math.round(r.est)} |`);

say();
say("### What that does to the macros (per plate, same foods, only the amounts wrong)");
say("| Macro | plates | typical weighed g | median miss g | 9 plates in 10 miss by less than |");
say("|---|---|---|---|---|");
for (const [n, label] of [["protein", "Protein"], ["carbs", "Carbohydrate"], ["fat", "Fat"], ["fiber", "Fibre"]]) {
  const miss = totals.map((t) => Math.abs(t.est[n] - t.true[n])).sort((a, b) => a - b);
  say(`| ${label} | ${totals.length} | ${median(totals.map((t) => t.true[n])).toFixed(1)} | ${median(miss).toFixed(1)} | ${miss[Math.floor(0.9 * (miss.length - 1))]?.toFixed(1)} |`);
}

say();
say("### A wrong name costs more than a wrong amount: per 100 g, first guess vs truth");
say("| taken for | instead of | times | protein g | carbs g | fat g |");
say("|---|---|---|---|---|---|");
const conf = new Map();
for (const i of M.items.filter(known)) if (i.top3[0] !== i.truth) conf.set(i.top3[0] + "|" + i.truth, (conf.get(i.top3[0] + "|" + i.truth) || 0) + 1);
for (const [key, times] of [...conf].sort((a, b) => b[1] - a[1]).slice(0, 8)) {
  const [g, t] = key.split("|"), a = food(byId.get(g).k).n, b = food(byId.get(t).k).n;
  const d = (n) => { const x = a[n] - b[n]; return (x > 0 ? "+" : "") + x.toFixed(1); };
  say(`| ${byId.get(g).name} | ${byId.get(t).name} | ${times} | ${d("protein")} | ${d("carbs")} | ${d("fat")} |`);
}
say();
const oil = food("ghee");
say(`One unseen tablespoon of ghee in a dish adds about ${Math.round((oil.n.fat * (oil.ml || 0.9) * 14.8) / 100)} g of fat that no photo shows.`);
fs.writeFileSync(outPath, out.join("\n") + "\n");
fs.writeFileSync(outPath.replace(/\.md$/, ".rows.json"), JSON.stringify(rows));
console.log("rows", rows.length, "plates", totals.length);
