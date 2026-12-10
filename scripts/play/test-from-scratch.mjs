#!/usr/bin/env node
// From Scratch engine checks:  node scripts/play/test-from-scratch.mjs
// Doneness against FoodSafety.gov's minimums, salt timing, yogurt steps, growth from Iowa State's days, the time warp,
// and that every mystery order can be filled with foods the game can make.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const json = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const E = await import(pathToFileURL(path.join(root, "src/play/games/scratchEngine.js")).href);
const D = E.buildData(json("src/plate/build/foods.json"), json("src/play/data/atlas-rda.json"), json("src/play/data/sources.json"));

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error("✗ " + m); } };
const R = (id) => D.recipes.find((r) => r.id === id);

// every id the data names exists
for (const r of D.recipes) for (const id of [...r.needs, ...(r.opt || [])]) ok(D.item(id), `recipe ${r.id}: unknown input ${id}`);
for (const r of D.recipes) {
  const outs = [...(r.stages || []).map(([, o]) => o), r.now].filter(Boolean);
  for (const o of outs) for (const [id] of o.make || []) ok(D.item(id), `recipe ${r.id}: unknown output ${id}`);
  for (const o of outs) if (o.q) ok(D.quote(o.q[0], o.q[1]), `recipe ${r.id}: missing quote ${o.q.join("/")}`);
  if (r.temp) ok(E.safeTemp(D, r.temp.q) > 100, `recipe ${r.id}: safe temperature not read from the quote`);
}
for (const id of [...E.MARKET, ...E.SOURCES.map((s) => s.gives), ...E.CROPS.map((c) => c.gives)]) ok(D.item(id), `unknown item ${id}`);
for (const c of E.CROPS) ok(E.parseRange(D.quote("isu-harvest", c.q)), `crop ${c.id}: no days in quote`);

// numbers read from quotes
ok(E.safeTemp(D, "ground") === 160, "ground meat 160 from the chart");
ok(E.safeTemp(D, "poultry") === 165, "poultry 165 from the chart");
ok(E.safeTemp(D, "fish") === 145, "fish 145 from the chart");
ok(JSON.stringify(E.parseRange(D.quote("nchfp-kraut", "time"))) === "[3,4]", "kraut 3 to 4 weeks");
ok(JSON.stringify(E.parseRange(D.quote("nchfp-yogurt", "incubate"))) === "[4,7]", "yogurt 4 - 7 hours");
ok(JSON.stringify(E.parseRange(D.quote("isu-harvest", "tomato"))) === "[70,90]", "tomato 70-90 days");

// doneness: burger
const burger = R("burger");
const at = (t, heat) => E.resolve(D, burger, 1, t, { heat });
ok(at(1, "med").back && at(1, "med").label === "Still raw", "burger: raw at first");
let pinkT = null, doneT = null;
for (let t = 0.1; t < 60; t += 0.1) { const o = at(t, "med"); if (o.secret === "pink-burger" && pinkT == null) pinkT = t; if (o.make?.[0]?.[0] === "beef-mince" && doneT == null) doneT = t; }
ok(pinkT != null && doneT != null && pinkT < doneT, "burger: pink comes before done");
ok(at(doneT, "med").temp >= 160, "burger: done only at 160 °F or more");
ok(at(60, "low").back, "burger: low heat never reaches 160 °F (game thermometer)");
ok(at(30, "high").burnt, "burger: high heat for long burns");
ok(at(doneT + 4, "med").label.startsWith("Well done") || at(doneT + 4, "med").secret === "burger", "burger: past done gets well done");
const salmon = E.resolve(D, R("salmon-pan"), 1, 12, { heat: "med" });
ok(salmon.make?.[0]?.[0] === "salmon" && salmon.temp >= 145, "salmon: flakes at 145 °F");

// stages, heat, swelling
ok(E.resolve(D, R("rice"), 1, 5, { heat: "med" }).back, "rice: hard at 5 min");
const rice = E.resolve(D, R("rice"), 1, 16, { heat: "med" });
ok(rice.make[0][0] === "rice" && rice.make[0][1] === Math.round(1 / D.food("rice").buy.ratio), "rice: swells by USDA's ratio");
ok(E.resolve(D, R("rice"), 2, 16, { heat: "med" }).make[0][1] === 2 * rice.make[0][1], "rice: two batches make twice");
ok(E.resolve(D, R("rice"), 1, 16, { heat: "low" }).back, "rice: low heat is slower");
ok(E.resolve(D, R("rice"), 1, 90, { heat: "med" }).burnt, "rice: forgotten rice burns");
ok(E.resolve(D, R("boil-egg"), 1, 4, {}).back, "egg: not firm at 4 min");

// salt timing and lids
const W = E.WEEK, DAY = E.DAY;
ok(E.resolve(D, R("kraut"), 1, 3 * W, { lid: "closed" }).secret === "salt-first", "kraut: salt first, 3 weeks closed");
ok(E.resolve(D, R("kraut"), 1, 3 * W, { lid: "closed", saltLate: true }).make[0][0] === "x:spoiled", "kraut: late salt spoils");
ok(E.resolve(D, R("kraut"), 1, 3 * W, { lid: "open" }).make[0][0] === "x:spoiled", "kraut: open lid spoils");
ok(E.resolve(D, R("kraut"), 1, 2 * W, { lid: "closed" }).back, "kraut: not done at 2 weeks");
ok(E.resolve(D, R("no-salt"), 1, W, { lid: "closed" }).secret === "no-salt", "no salt: no brine");
ok(E.resolve(D, R("vinegar"), 1, 3 * W, { lid: "open" }).secret === "vinegar", "vinegar needs air and weeks");
ok(E.resolve(D, R("vinegar"), 1, 3 * W, { lid: "closed" }).make[0][0] === "x:spoiled", "vinegar: sealed jar fails");

// yogurt chain
ok(E.findRecipe(D, "warm", { "x:cool-milk": 1, "x:starter": 1 }).r.id === "yogurt", "yogurt recipe found");
ok(E.resolve(D, R("yogurt"), 1, 4 * 60, {}).secret === "yogurt", "yogurt sets at 4 h");
ok(E.resolve(D, R("yogurt"), 1, 2 * 60, {}).back, "yogurt still liquid at 2 h");
ok(E.resolve(D, R("hot-culture"), 1, 60, {}).secret === "too-hot", "hot milk kills the culture");
ok(E.resolve(D, R("curds"), 1, 5 * 60, {}).secret === "curds", "unheated milk: curds and whey");

// matching, bowls, toppings
ok(E.findRecipe(D, "blender", { chickpeas: 1, tahini: 1, "lemon-juice": 1 }).r.id === "hummus", "hummus with lemon");
ok(E.findRecipe(D, "bowl", { "x:flour": 1, "x:yeast": 1 }).r.id === "dough", "dough over roti dough when yeast is in");
ok(E.findRecipe(D, "bowl", { "x:flour": 1 }).r.id === "roti-dough", "roti dough");
ok(E.findRecipe(D, "pot", { "rice-dry": 1, tomato: 1 }) == null, "no recipe for rice + tomato in a pot");
const dishes = { "d:1": { name: "Banana soft-serve", e: "🍦", parts: ["banana"] } };
const top = E.mixBowl(D, { "d:1": 1, strawberries: 1 }, dishes);
ok(top.secret === "on-top" && top.parts.length === 2, "strawberry on top");
ok(E.mixBowl(D, { lettuce: 1, tomato: 1, cucumber: 1 }, {}).name === "Green salad", "salad named");
const ss = E.resolve(D, R("softserve"), 1, 0, {});
ok(ss.dish?.parts[0] === "banana", "soft-serve is banana");

// growth
const bed = { crop: "tomato", grown: 0, wateredAt: 0, plantedAt: 0 };
const grownWet = E.growBed(bed, 1 * DAY, 1 * DAY);
ok(grownWet.grown === DAY, "bed grows while wet");
const dry = E.growBed({ ...bed, grown: 0 }, 5 * W, 5 * W);
ok(dry.grown === E.GROW.dryAfter, "bed stops when the soil dries");
const st = E.bedState(D, { ...bed, grown: 80 * DAY }, 80 * DAY);
ok(st.ready && st.need === 80 * DAY, "tomato ready at the middle of 70-90 days");

// warp
ok(E.warp({ waits: [] }) === 0, "nothing to wait for: clock rests");
ok(E.warp({ waits: [3 * W] }) === E.DAY * 3, "long waits race (capped)");
ok(E.warp({ waits: [6] }) === 2, "short waits slow down");
ok(E.warp({ busyPace: 1, waits: [3 * W] }) === 1, "a busy pan sets the pace");

// every order can be filled from foods the game can make
const made = new Set();
for (const r of D.recipes) for (const o of [...(r.stages || []).map(([, x]) => x), r.now].filter(Boolean)) { for (const [id] of o.make || []) made.add(id); for (const p of o.dish?.parts || []) made.add(p); }
for (const id of [...E.MARKET, ...E.SOURCES.map((s) => s.gives), ...E.CROPS.map((c) => c.gives)]) made.add(id);
const pool = [...made].filter((k) => !k.startsWith("x:") && !k.endsWith("-dry") && D.food(k));
function solve(order) {
  // greedy by the scarcest target, then check
  const basket = {};
  for (let step = 0; step < order.max; step++) {
    const s = E.scoreOrder(D, order, basket, {});
    if (s.ok) return basket;
    const short = s.rows.filter((r) => !r.ok).sort((a, b) => a.have / a.need - b.have / b.need)[0];
    const needProduce = s.half && !s.half.ok;
    let cands = pool.filter((k) => !(order.noKeys || []).includes(k) && !(order.noGroup || []).includes(D.food(k).g));
    if (needProduce || (order.half && short && ["vitaminC", "vitaminA", "fiber"].includes(short.n))) cands = cands.filter((k) => ["veg", "fruit"].includes(D.food(k).g)).length ? cands.filter((k) => ["veg", "fruit"].includes(D.food(k).g) || !needProduce) : cands;
    const n = short ? short.n : "fiber";
    const pick = cands.sort((a, b) => (D.food(b).n[n] || 0) - (D.food(a).n[n] || 0))[0];
    basket[pick] = (basket[pick] || 0) + 1;
  }
  return E.scoreOrder(D, order, basket, {}).ok ? basket : null;
}
for (const o of E.ORDERS) {
  const b = solve(o);
  ok(b, `order ${o.id} can be filled (greedy)`);
  if (b) console.log(`  ${o.id}: ${Object.entries(b).map(([k, n]) => `${n}× ${k}`).join(", ")}`);
}
// ---------- round 3: elements, combining, stations ----------
const SRCJ = json("src/play/data/sources.json");
const allQ = (q) => !q || !!D.quote(q[0], q[1]);
// catalog
ok(E.ELEMENTS.length === 12, "twelve base elements");
const keys = new Set(D.items.map((i) => i.key));
ok(keys.size === D.items.length, "catalog keys are unique");
for (const it of D.items) {
  ok(["element", "ingredient", "intermediate", "dish", "tool", "source"].includes(it.kind), `${it.key}: kind ${it.kind}`);
  ok(it.name && it.e && Array.isArray(it.aka), `${it.key}: name, emoji, aka`);
}
for (const t of E.TOOLS) ok(keys.has(t.id) && D.item(t.id)?.kind === "tool", `tool ${t.id} in the catalog`);
for (const k of Object.keys(E.DISHES)) for (const p of E.DISHES[k].parts) ok(D.food(p), `dish ${k}: part ${p} has a USDA record`);
// combos: known ids, sourced quotes, no duplicate pairs, order-insensitive
const pairs = new Set();
for (const c of D.combos) {
  ok(D.item(c.a) && D.item(c.b) && D.item(c.key), `combo ${c.a} + ${c.b} -> ${c.key}: unknown id`);
  ok(allQ(c.q), `combo ${c.a} + ${c.b}: missing quote ${c.q}`);
  const pk = [c.a, c.b].sort().join("|");
  ok(!pairs.has(pk), `combo pair listed twice: ${pk}`); pairs.add(pk);
  const r1 = E.combineTwo(D, c.a, c.b), r2 = E.combineTwo(D, c.b, c.a);
  ok(r1?.key === c.key && r2?.key === c.key, `combineTwo is order-insensitive for ${pk}`);
  ok(typeof c.why === "string" && c.why.length > 3, `combo ${pk}: why text`);
}
ok(E.combineTwo(D, "el:fire", "water").key === "x:boiling-water" && E.combineTwo(D, "el:fire", "water").uses.length === 0, "fire + water = boiling water; elements aren't used up");
ok(E.combineTwo(D, "el:seed", "el:soil").key === "bed", "seed + soil = a garden bed");
ok(E.combineTwo(D, "x:wheat", "mill").key === "x:flour" && E.combineTwo(D, "x:wheat", "mill").uses.join() === "x:wheat", "wheat + mill = flour (the mill stays)");
ok(E.combineTwo(D, "x:flour", "water").key === "x:roti-dough", "flour + water = dough");
ok(E.combineTwo(D, "x:roti-dough", "x:yeast").key === "x:dough", "dough + yeast = yeasted dough");
ok(E.combineTwo(D, "x:dough", "el:time").key === "x:risen-dough", "dough + time = rising dough");
ok(E.combineTwo(D, "x:culturing-milk", "el:time").key === "yogurt", "cultured milk + time = yogurt");
ok(E.combineTwo(D, "sesame", "blender").key === "tahini", "instant station recipe via combineTwo");
ok(E.combineTwo(D, "x:hot-milk", "x:starter").key === "x:spoiled", "starter in too-hot milk dies");
ok(E.combineTwo(D, "dish:soft-serve", "strawberries").secret === "on-top", "fruit on top is a secret");
ok(E.combineTwo(D, "x:soaked-kidney", "x:boiling-water").source.quote.includes("30 minutes"), "kidney beans cite the Bad Bug Book");
ok(E.combineTwo(D, "kidney-beans-dry", "x:boiling-water") == null && E.whyNot(D, "kidney-beans-dry", "x:boiling-water").why.includes("5 hours"), "dry kidney beans: soak first (sourced no)");
ok(E.combineTwo(D, "el:sun", "el:fire") == null && E.whyNot(D, "el:sun", "el:fire") == null, "unrelated pair: nothing");
for (const [k, w] of D.whyNotMap) ok(allQ(w.q) && w.why, `whyNot ${k}: quote`);
// reachability: from elements + market + base tools + base farm, through combos, station recipes, beds and sources
const have = new Set([...E.START.items, ...E.START.tools, ...E.START.sources]);
for (;;) {
  const n0 = have.size;
  for (const c of D.combos) if (have.has(c.a) && have.has(c.b)) have.add(c.key);
  for (const r of D.recipes) {
    const tools = E.TOOLS.filter((t) => (t.as || t.id) === r.tool).map((t) => t.id);
    if (!tools.some((t) => have.has(t)) || !r.needs.every((x) => have.has(x))) continue;
    for (const [, o] of r.stages || []) { for (const [id] of o.make || []) have.add(id); }
    for (const o of [r.now, r.temp && { make: [[r.temp.make, 1]] }].filter(Boolean)) for (const [id] of o.make || []) have.add(id);
    for (const [, o] of r.stages || []) if (o.dish) for (const p of o.dish.parts) have.add(p);
  }
  for (const s of E.SOURCES) if (have.has(s.id)) have.add(s.gives);
  if (have.size === n0) break;
}
const unreached = D.items.filter((i) => !have.has(i.key)).map((i) => i.key);
ok(!unreached.length, `every catalog item is reachable (missing: ${unreached.join(", ")})`);
for (const r of D.recipes) {
  const tools = E.TOOLS.filter((t) => (t.as || t.id) === r.tool).map((t) => t.id);
  ok(tools.some((t) => have.has(t)) && r.needs.every((x) => have.has(x)), `process ${r.id} is reachable (tool ${r.tool}, needs ${r.needs})`);
}
for (const t of E.TOOLS.filter((x) => !x.base)) ok(D.combos.some((c) => c.key === t.id), `tool ${t.id} is found by combining`);
for (const s of E.SOURCES.filter((x) => !x.base)) ok(D.combos.some((c) => c.key === s.id), `source ${s.id} is found by combining`);
// no orphans: every element and intermediate is used by some combo or process
const used = new Set([...D.combos.flatMap((c) => [c.a, c.b]), ...D.recipes.flatMap((r) => [...r.needs, ...(r.opt || [])])]);
for (const it of D.items.filter((i) => i.kind === "element" || i.kind === "intermediate")) ok(used.has(it.key), `orphan ${it.kind}: ${it.key} is never used`);
// windows: every process starts under (or fails at once), has a done window unless it is a lesson, and resolve agrees
for (const r of D.recipes) {
  if (r.now) continue;
  for (const heat of r.temp ? ["med", "high"] : ["med"]) {
    const W = E.windows(D, r, heat);
    ok(W.length && ["under", "fail"].includes(W[0].w), `process ${r.id}: first window is under/fail (${W[0]?.w})`);
    if (!r.lesson) ok(W.some((w) => w.w === "done"), `process ${r.id}: has a done window at ${heat}`);
    for (const w of W) {
      const mid = w.to === Infinity ? w.from + 1 : (w.from + w.to) / 2;
      const o = E.resolve(D, r, 1, mid, { heat, lid: r.lid || null });
      ok(o.w === w.w, `process ${r.id}: window ${w.label} (${w.w}) resolves as ${o.w} at ${heat}`);
      if (w.q) ok(allQ(w.q), `process ${r.id}: window quote ${w.q}`);
    }
  }
  if (r.real) ok(E.realTime(D, r)?.text, `process ${r.id}: real-life time quote ${r.real}`);
}
// specific secrets and rules
const kid = R("kidney");
ok(E.resolve(D, kid, 1, 29, { heat: "med" }).w === "under" && E.resolve(D, kid, 1, 31, { heat: "med" }).secret === "kidney", "kidney beans: done only after 30 min of boiling");
ok(E.resolve(D, kid, 1, 200, { heat: "low" }).w === "under", "kidney beans: low heat never counts (slow cookers aren't hot enough)");
ok(E.resolve(D, R("soak-kidney"), 1, 5 * 60, {}).make[0][0] === "x:soaked-kidney", "kidney beans soak 5 hours");
ok(E.resolve(D, R("fridge-thaw-chicken"), 1, 23 * 60, {}).back && E.resolve(D, R("fridge-thaw-chicken"), 1, 25 * 60, {}).make[0][0] === "x:chicken", "thaw in the fridge: a day");
ok(E.resolve(D, R("fridge-thaw-chicken"), 1, 24 * 60 + 2 * DAY + 1, {}).make[0][0] === "x:spoiled", "thawed chicken kept past 1-2 days spoils");
ok(E.resolve(D, R("counter-thaw-chicken"), 1, 2 * 60, {}).secret === "counter-thaw", "thaw on the counter: spoiled at 2 h");
ok(E.resolve(D, R("water-thaw-salmon"), 1, 60, {}).secret === "thaw-water", "cold-water thaw: an hour");
ok(E.resolve(D, R("marinate"), 1, 3 * 60, {}).secret === "marinade" && E.resolve(D, R("counter-marinade"), 1, 3 * 60, {}).make[0][0] === "x:spoiled", "marinate in the fridge, not on the counter");
ok(E.resolve(D, R("marinate-salmon"), 1, 20, {}).secret === "marinade-short", "fish: a short marinade");
ok(E.resolve(D, R("popcorn"), 1, 1, {}).back && E.resolve(D, R("popcorn"), 1, 3, {}).secret === "pop", "popcorn pops");
ok(E.resolve(D, R("old-maids"), 1, 4, {}).secret === "old-maids", "dried-out kernels don't pop");
ok(E.resolve(D, R("af-chips"), 1, 16, {}).secret === "air-crisp" && E.resolve(D, R("af-potato"), 1, 20, {}).back, "air fryer: oil the chips first");
ok(E.resolve(D, R("churn"), 1, 11, {}).make[0][0] === "x:whipped-cream" && E.resolve(D, R("churn"), 1, 15, {}).make.map(([k]) => k).join() === "butter,x:buttermilk", "churn: whipped cream, then butter and buttermilk");
ok(E.resolve(D, R("sprouts"), 1, 3 * DAY, {}).secret === "sprouts" && E.resolve(D, R("sprouts"), 1, 9 * DAY, {}).make[0][0] === "x:spoiled", "sprouts in 3-6 days; too long spoils");
ok(E.resolve(D, R("raisins"), 1, 12 * 60, {}).make[0][0] === "raisins", "raisins after 12 h in the dehydrator");
ok(E.resolve(D, R("sun-tomato"), 1, 3 * DAY, {}).back, "no sun-dried vegetables");
ok(E.resolve(D, R("pc-rice"), 1, 6, { heat: "med" }).secret === "pressure" && E.resolve(D, R("rice"), 1, 6, { heat: "med" }).back, "pressure cooker beats the pot");
ok(E.resolve(D, R("smoke-salmon"), 1, 200, {}).make[0][0] === "salmon", "smoker cooks salmon to its minimum");
ok(E.findRecipe(D, "greenhouse", { "seed:tomato": 1 })?.r.id === "grow-tomato", "the greenhouse grows like a bed");
ok(E.resolve(D, R("grow-tomato"), 1, 71 * DAY, {}).make[0][0] === "tomato", "tomato bed: ready from day 70");
ok(E.pickTool(D, "stove", { "rice-dry": 1 }) === "pot" && E.pickTool(D, "stove", { "x:okra": 1 }) === "pan" && E.pickTool(D, "pan", {}) === "pan", "pickTool: the stove picks pot or pan");
ok(E.sourceStart(D, E.SOURCES.find((s) => s.id === "mushroom-log")) === 6 * E.MONTH, "mushroom log: first flush after six months (from the quote)");
ok(E.searchItems(D, "beans").some((i) => i.key === "kidney-beans") && E.searchItems(D, "rajma")[0].key.startsWith("kidney"), "search finds beans by name and aka");
ok(E.searchItems(D, "fire")[0].key === "el:fire", "search finds elements by aka");
// copy: banned words and no hand-typed nutrient numbers in anything the engine says
const BANNED = /\b(clean eating|cheat|detox|guilt-free|calorie|streak|weight loss|supplement)\b/i;
const texts = [...D.combos.map((c) => c.why), ...D.recipes.flatMap((r) => outcomesOf(r).map((o) => o.label || "")), ...D.items.map((i) => i.name)];
for (const t of texts) { ok(!BANNED.test(t), `banned wording: ${t}`); ok(!/\b\d+(\.\d+)?\s?(mg|µg|mcg|kcal|g protein)\b/.test(t), `hand-typed nutrient number: ${t}`); }
// every source the engine cites is in sources.json with a URL and a read date
const cited = new Set([...D.combos.map((c) => c.q?.[0]), ...D.recipes.flatMap((r) => [r.real?.[0], ...outcomesOf(r).map((o) => o.q?.[0])])].filter(Boolean));
for (const id of cited) { const s = SRCJ.sources.find((x) => x.id === id); ok(s && s.url && s.read, `source ${id}: url and read date`); }
function outcomesOf(r) { return [...(r.stages || []).map(([, x]) => x), r.now].filter(Boolean); }
console.log(`  round 3: ${D.items.length} items (${E.ELEMENTS.length} elements), ${E.TOOLS.length} tools, ${E.SOURCES.length} farm sources, ${D.recipes.length} processes, ${D.combos.length} two-thing combos`);

// a basket that breaks a rule fails
ok(!E.scoreOrder(D, E.ORDERS.find((o) => o.id === "dev"), { sesame: 1, milk: 1 }, {}).ok, "dev: no dairy");
ok(!E.scoreOrder(D, E.ORDERS.find((o) => o.id === "priya"), { salmon: 1 }, {}).ok, "priya: no fish");
ok(!E.scoreOrder(D, E.ORDERS.find((o) => o.id === "asha"), { oats: 2, egg: 1, strawberries: 1 }, {}).ok, "asha: too many portions");

console.log(`from scratch: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
