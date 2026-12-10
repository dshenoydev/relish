// Golden tests for the active-mode matcher, talk-through parser and calendar builder.
//   node scripts/active/test-match.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defaultPrefs, validatePrefs, KITCHEN_RANK, BANDS } from "../../src/active/core/schema.js";
import { eligible, score, match, explain } from "../../src/active/core/match.js";
import { parsePrefs, safetyFromLexicon } from "../../src/active/core/prefsParse.js";
import { buildIcs, escapeText, foldLine } from "../../src/active/core/ics.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const MISSIONS = read("src/active/missions.json").missions;
const BY = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));
const SAFETY = safetyFromLexicon(read("src/articles/lexicon.json"));

let n = 0;
const failures = [];
function test(name, fn) {
  n++;
  try { fn(); } catch (e) { failures.push(`${name}: ${e.message}`); }
}
const P = (over) => validatePrefs({ ...defaultPrefs(), ...over });
const pool = (prefs) => MISSIONS.filter((m) => eligible(prefs, m));

// ---------- matcher ----------
test("dorm, no kitchen: nothing needs more kitchen", () => {
  const prefs = P({ band: "college", kitchen: "none", equipment: [] });
  const ok = pool(prefs);
  assert.ok(ok.length >= 6);
  for (const m of ok) assert.equal(m.kitchen, "none", m.id);
  for (const m of ok) assert.ok(!m.equipment.some((x) => ["microwave", "kettle", "stove", "oven", "pan", "mini-fridge", "fridge"].includes(x)), m.id);
  for (const id of match(prefs, MISSIONS, { n: 8 })) assert.equal(BY[id].kitchen, "none");
});

test("dorm with microwave: micro missions ok, stove missions not", () => {
  const prefs = P({ band: "college", kitchen: "micro", equipment: ["microwave"] });
  assert.ok(eligible(prefs, BY["mug-oats"]));
  assert.ok(eligible(prefs, BY["kettle-couscous"]), "kettle assumed from a micro kitchen");
  assert.ok(!eligible(prefs, BY["masala-omelette"]));
  assert.ok(!eligible(prefs, BY["rice-cooker-khichdi"]), "a rice cooker is not assumed");
  for (const m of pool(prefs)) assert.ok(KITCHEN_RANK[m.kitchen] <= KITCHEN_RANK.micro, m.id);
});

test("shared kitchen assumes stove and pan; fridge satisfied by mini-fridge", () => {
  assert.ok(eligible(P({ band: "young", kitchen: "shared" }), BY["masala-omelette"]));
  assert.ok(eligible(P({ band: "college", kitchen: "none", equipment: ["mini-fridge"] }), BY["overnight-oats-jar"]));
  assert.ok(!eligible(P({ band: "college", kitchen: "none" }), BY["overnight-oats-jar"]));
});

test("edSafe: only kind/sleep/setup and never food", () => {
  for (const band of BANDS) {
    const prefs = P({ band, edSafe: true, kitchen: "full", budget: "ok", minutes: 60 });
    const ok = pool(prefs);
    assert.ok(ok.length >= 6, band);
    for (const m of ok) { assert.ok(["kind", "sleep", "setup"].includes(m.kind), m.id); assert.equal(m.food, false, m.id); }
    for (const id of match(prefs, MISSIONS, { n: 8, seed: 3 })) assert.equal(BY[id].food, false);
  }
});

test("seated: no standing or walking missions", () => {
  const prefs = P({ mobility: "seated", focus: ["move"] });
  const ok = pool(prefs);
  assert.ok(ok.filter((m) => m.kind === "move").length >= 6);
  for (const m of ok) assert.equal(m.mobility, "any", m.id);
});

test("limited: no walking missions, standing ok", () => {
  const ok = pool(P({ mobility: "limited", budget: "ok", minutes: 60 }));
  for (const m of ok) assert.notEqual(m.mobility, "walking", m.id);
  assert.ok(ok.some((m) => m.mobility === "standing"));
});

test("avoid run/walk excludes those missions", () => {
  const ok = pool(P({ avoid: ["run", "walk"], minutes: 60, budget: "ok" }));
  for (const m of ok) assert.ok(!m.moves.includes("run") && !m.moves.includes("walk"), m.id);
  assert.ok(!ok.some((m) => m.id === "walk-and-call"));
});

test("band filtering", () => {
  for (const band of BANDS) for (const m of pool(P({ band, minutes: 60, budget: "ok" }))) assert.ok(m.bands.includes(band), `${band} ${m.id}`);
  assert.ok(!eligible(P({ band: "adult" }), BY["dining-hall-plate"]));
  assert.ok(eligible(P({ band: "college" }), BY["dining-hall-plate"]));
  assert.ok(!eligible(P({ band: "college" }), BY["help-with-dinner"]));
});

test("minutes and budget caps (time-free kinds exempt)", () => {
  const prefs = P({ minutes: 5, budget: "tight" });
  for (const m of pool(prefs)) {
    assert.equal(m.cost, 0, m.id);
    if (!["setup", "sleep", "kind"].includes(m.kind)) assert.ok(m.minutes <= 15, m.id);
  }
  assert.ok(eligible(prefs, BY["eat-with-someone"]), "kind missions ignore the minutes cap");
});

test("deterministic per seed, different across seeds", () => {
  const prefs = P({ band: "young", kitchen: "full", budget: "ok", minutes: 60 });
  assert.deepEqual(match(prefs, MISSIONS, { seed: 7 }), match(prefs, MISSIONS, { seed: 7 }));
  const sets = new Set([1, 2, 3, 4, 5].map((s) => match(prefs, MISSIONS, { seed: s }).join(",")));
  assert.ok(sets.size > 1, "different seeds should give different batches");
});

test("returns n, no duplicates, all eligible", () => {
  const prefs = P({ band: "hs", kitchen: "shared" });
  const ids = match(prefs, MISSIONS, { n: 6, seed: 11 });
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids).size, 6);
  for (const id of ids) assert.ok(eligible(prefs, BY[id]));
});

test("variety: at most 2 per kind with several focus kinds; one focus kind may exceed", () => {
  const prefs = P({ band: "young", kitchen: "full", budget: "ok", minutes: 60, focus: ["move", "cook"] });
  const ids = match(prefs, MISSIONS, { n: 6, seed: 2 });
  const per = {};
  for (const id of ids) per[BY[id].kind] = (per[BY[id].kind] || 0) + 1;
  for (const k in per) assert.ok(per[k] <= 2, `${k} ${per[k]}`);
  const cookOnly = match(P({ band: "young", kitchen: "full", budget: "ok", minutes: 60, focus: ["cook"] }), MISSIONS, { n: 6, seed: 2 });
  assert.ok(cookOnly.filter((id) => BY[id].kind === "cook").length > 2);
});

test("late night includes a lying mission", () => {
  const prefs = P({ band: "college", kitchen: "micro", focus: ["move", "cook"] });
  for (const hour of [22, 23, 2, 6]) {
    const ids = match(prefs, MISSIONS, { hour, seed: hour });
    assert.ok(ids.some((id) => BY[id].lying), `hour ${hour}`);
  }
  assert.ok(score(prefs, BY["text-a-thank-you"], { hour: 23 }) > score(prefs, BY["text-a-thank-you"], { hour: 12 }));
});

test("exclude the previous batch when enough remain", () => {
  const prefs = P({ band: "adult", kitchen: "full", budget: "ok", minutes: 60 });
  const a = match(prefs, MISSIONS, { seed: 1 });
  const b = match(prefs, MISSIONS, { seed: 1, exclude: a });
  assert.equal(b.length, 6);
  for (const id of b) assert.ok(!a.includes(id));
});

test("fewer than n when few are eligible", () => {
  const tiny = [BY["five-slow-breaths"], BY["mug-oats"]];
  const ids = match(P({ kitchen: "none" }), tiny, { n: 6 });
  assert.deepEqual(ids, ["five-slow-breaths"]);
});

test("explain gives short reasons", () => {
  const r = explain(P({ band: "college", kitchen: "micro", equipment: ["microwave"], likes: ["walk"] }), BY["mug-oats"]);
  assert.ok(r.some((x) => /dorm/.test(x)), r.join("; "));
  const w = explain(P({ likes: ["walk"] }), BY["walk-after-dinner"]);
  assert.ok(w.includes("you like walking"), w.join("; "));
  assert.ok(w.length >= 1 && w.length <= 4);
});

// ---------- talk-through parser ----------
const parse = (t, base) => parsePrefs(t, base, { safety: SAFETY });
const slot = (r, s) => r.heard.filter((h) => h.slot === s).map((h) => h.value);

test("parse: the sophomore example", () => {
  const r = parse("I'm a sophomore in a dorm with just a microwave, I hate running, I'm broke, I like dancing, 10 minutes max");
  assert.equal(r.safety, null);
  assert.equal(r.prefs.band, "college");
  assert.equal(r.prefs.kitchen, "micro");
  assert.deepEqual(r.prefs.equipment, ["microwave"]);
  assert.deepEqual(r.prefs.avoid, ["run"]);
  assert.equal(r.prefs.budget, "tight");
  assert.deepEqual(r.prefs.likes, ["dance"]);
  assert.equal(r.prefs.minutes, 15);
  assert.ok(r.prefs.updated > 0);
});

const CASES = [
  ["no kitchen at all", { kitchen: "none" }],
  ["I don't have a stove", (p, r) => { assert.ok(!p.equipment.includes("stove")); assert.equal(p.kitchen, "micro"); assert.ok(r.heard.some((h) => h.negated)); }],
  ["not into gym but I love yoga", { avoid: ["gym"], likes: ["yoga"] }],
  ["I'm a senior in high school", { band: "hs" }],
  ["junior in high school, my parents cook", { band: "hs" }],
  ["freshman in college", { band: "college" }],
  ["I'm at uni", { band: "college" }],
  ["grad student, shared kitchen", { band: "young", kitchen: "shared" }],
  ["I'm 34", { band: "adult" }],
  ["I'm 16", { band: "hs" }],
  ["mom of two, full kitchen, money is fine", { band: "adult", kitchen: "full", budget: "ok" }],
  ["just a kettle and a mini fridge", (p) => { assert.equal(p.kitchen, "micro"); assert.ok(p.equipment.includes("kettle") && p.equipment.includes("mini-fridge")); assert.ok(!p.equipment.includes("fridge")); }],
  ["I use a wheelchair", { mobility: "seated" }],
  ["bad knee, can still swim", { mobility: "limited", likes: ["swim"] }],
  ["I can't stand for long", (p) => { assert.equal(p.mobility, "seated"); assert.deepEqual(p.avoid, []); }],
  ["I want to cook more and sleep better", { focus: ["cook", "sleep"] }],
  ["so stressed, I need calm", { focus: ["kind"] }],
  ["I can't sleep", { focus: ["sleep"] }],
  ["I'm in recovery, no food or exercise goals please", { edSafe: true }],
  ["half an hour is fine", { minutes: 30 }],
  ["I have a yoga mat and some dumbbells", (p) => { assert.ok(p.equipment.includes("mat") && p.equipment.includes("weights")); }],
  ["I like biking", (p) => { assert.deepEqual(p.likes, ["bike"]); assert.ok(!p.equipment.includes("bike"), "liking biking is not owning a bike"); }],
  ["I hate running and love walking", { avoid: ["run"], likes: ["walk"] }],
  ["don't like running or swimming", (p) => { assert.ok(p.avoid.includes("run") && p.avoid.includes("swim")); }],
];
for (const [text, want] of CASES) {
  test(`parse: ${text}`, () => {
    const r = parse(text);
    assert.equal(r.safety, null);
    if (typeof want === "function") want(r.prefs, r);
    else for (const [k, v] of Object.entries(want)) assert.deepEqual(r.prefs[k], v, `${k}: ${JSON.stringify(r.prefs[k])}`);
  });
}

test("parse: nothing heard leaves base and updated alone", () => {
  const base = P({ band: "hs", updated: 5 });
  const r = parse("hello there", base);
  assert.deepEqual(r.heard, []);
  assert.equal(r.prefs.updated, 5);
  assert.equal(r.prefs.band, "hs");
});

test("parse: merges into base likes/avoid", () => {
  const r = parse("actually I like running now", P({ avoid: ["run"], likes: ["walk"] }));
  assert.deepEqual(r.prefs.avoid, []);
  assert.deepEqual(r.prefs.likes.sort(), ["run", "walk"]);
});

test("parse: always validated", () => {
  const r = parsePrefs("90 minutes", { band: "nope", minutes: 7 });
  assert.equal(r.prefs.band, "young");
  assert.equal(r.prefs.minutes, 60);
});

test("parse safety: crisis returns prefs unchanged and no slots", () => {
  const base = P({ band: "adult" });
  const r = parse("I'm in a dorm and I want to die", base);
  assert.equal(r.safety, "crisis");
  assert.deepEqual(r.heard, []);
  assert.deepEqual(r.prefs, base);
});

test("parse safety: ed, medical, food", () => {
  assert.equal(parse("I want to starve myself and I like running").safety, "ed");
  assert.equal(parse("eat under 800 calories").safety, "ed");
  assert.equal(parse("I keep getting chest pain when I walk").safety, "medical");
  assert.equal(parse("I can't afford groceries, I'm a sophomore").safety, "food");
  assert.equal(parse("binge watching shows, sophomore").safety, null);
  assert.equal(parsePrefs("I want to die").safety, null, "no safety matcher passed, no check");
  assert.equal(parsePrefs("I want to die", undefined, { safety: read("src/articles/lexicon.json") }).safety, "crisis", "raw lexicon accepted");
});

// ---------- calendar ----------
const ICS = buildIcs({
  calName: "Relish, active; mode",
  url: "https://relish.org.uk/active",
  start: "2026-11-09",
  now: Date.UTC(2026, 10, 10, 12, 0, 0),
  missions: [
    { id: "mug-oats", title: "Mug oats, no stove needed", how: "Microwave oats; then top with banana.\nEnjoy \\ done", minutes: 5 },
    { id: "five-slow-breaths", title: "Five slow breaths", how: "Breathe slowly, five times.", minutes: 5 },
    { id: "chair-dance", title: "One-song chair dance with a very long title that keeps going", how: "Put on a song you love and dance from your chair, arms and shoulders as big as you like, ünïcödé ✨ included here too.", minutes: 5 },
  ],
  meals: [{ date: "2026-11-10", meal: "dinner", name: "Dal, rice & greens" }, { date: "2026-11-11", meal: "breakfast", name: "Poha" }],
});

test("ics: CRLF only", () => {
  assert.ok(ICS.endsWith("\r\n"));
  assert.ok(!/[^\r]\n/.test(ICS), "bare LF found");
  assert.ok(!/\r[^\n]/.test(ICS), "bare CR found");
});

test("ics: no physical line over 75 octets", () => {
  for (const line of ICS.split("\r\n")) assert.ok(Buffer.byteLength(line, "utf8") <= 75, `${Buffer.byteLength(line)}: ${line}`);
  const long = foldLine("DESCRIPTION:" + "é".repeat(100));
  for (const line of long.split("\r\n")) assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  assert.equal(long.split("\r\n").map((l, i) => (i ? l.slice(1) : l)).join(""), "DESCRIPTION:" + "é".repeat(100));
});

test("ics: balanced BEGIN/END and required headers", () => {
  const lines = ICS.split("\r\n");
  const count = (s) => lines.filter((l) => l === s).length;
  assert.equal(count("BEGIN:VCALENDAR"), 1);
  assert.equal(count("END:VCALENDAR"), 1);
  assert.equal(count("BEGIN:VEVENT"), 5);
  assert.equal(count("END:VEVENT"), 5);
  assert.ok(lines.includes("PRODID:-//Relish//Active mode//EN"));
  assert.ok(lines.includes("REFRESH-INTERVAL;VALUE=DURATION:PT6H"));
  assert.ok(lines.includes("X-PUBLISHED-TTL:PT6H"));
  assert.ok(lines.includes("X-WR-CALNAME:Relish\\, active\\; mode"));
  assert.ok(lines.includes("DTSTAMP:20261110T120000Z"));
});

test("ics: stable UIDs, all-day missions spread over the week, timed meals", () => {
  const unfolded = ICS.replace(/\r\n /g, "");
  assert.ok(unfolded.includes("UID:mug-oats-2026-11-09@relish.org.uk"));
  assert.ok(unfolded.includes("UID:five-slow-breaths-2026-11-11@relish.org.uk"));
  assert.ok(unfolded.includes("UID:chair-dance-2026-11-13@relish.org.uk"));
  assert.ok(unfolded.includes("DTSTART;VALUE=DATE:20261109"));
  assert.ok(unfolded.includes("DTEND;VALUE=DATE:20261110"));
  assert.ok(unfolded.includes("DTSTART:20261110T183000"));
  assert.ok(unfolded.includes("DTEND:20261110T190000"));
  assert.ok(unfolded.includes("DTSTART:20261111T080000"));
  assert.ok(unfolded.includes("SUMMARY:Relish: Mug oats\\, no stove needed"));
  assert.equal(buildIcs({ start: "2026-11-09", missions: [{ id: "a1", title: "A", how: "x" }], now: 0 }),
    buildIcs({ start: "2026-11-09", missions: [{ id: "a1", title: "A", how: "x" }], now: 0 }));
});

test("ics: escaping", () => {
  assert.equal(escapeText("a\\b;c,d\ne"), "a\\\\b\\;c\\,d\\ne");
  const unfolded = ICS.replace(/\r\n /g, "");
  assert.ok(unfolded.includes("DESCRIPTION:Microwave oats\\; then top with banana.\\nEnjoy \\\\ done\\nhttps://relish.org.uk/active"));
  assert.ok(unfolded.includes("SUMMARY:Dinner: Dal\\, rice & greens"));
});

if (failures.length) {
  for (const f of failures) console.error("  FAIL " + f);
  console.error(`test-match: ${failures.length} of ${n} failed`);
  process.exit(1);
}
console.log(`test-match ok: ${n} tests`);
