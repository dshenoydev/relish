// Checks for Future You (/you): src/you/plan.js with src/you/rates.json. Plain node, no deps.
//   node scripts/you/test-plan.mjs
// 1. .ics round-trips (toIcs -> parseIcs -> busyFromEvents gives back the same titles, days and times)
// 2. placeInWeek never overlaps a busy block or another placed item, and stays inside 6am-10pm
// 3. projections cite only rate ids that exist in rates.json, and every rate has a source URL
// 4. under 18: no weight-based output even if a weight sneaks in; appearance goals return the help card, not a plan
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "../../src/you/plan.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rates = JSON.parse(fs.readFileSync(path.join(ROOT, "src/you/rates.json"), "utf8"));
const R = P.rateIndex(rates);
let fails = 0; let passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.error(`FAIL ${msg}`); } };

// --- rates are well-formed
for (const r of rates.rates) {
  ok(r.id && r.text && r.sourceLabel, `rate ${r.id} has id/text/sourceLabel`);
  ok(/^https:\/\//.test(r.sourceUrl || ""), `rate ${r.id} has an https source`);
}
ok(new Set(rates.rates.map((r) => r.id)).size === rates.rates.length, "rate ids are unique");

// deterministic pseudo-random
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const someOf = (a) => a.filter(() => rnd() < 0.35);

const ADULT = ["18-60", "61-64", "65+"];
const inputs = [];
for (let i = 0; i < 400; i++) {
  const mode = rnd() < 0.5 ? "effort" : "outcome";
  inputs.push({
    age: pick([...ADULT, "13-17"]), mode, effort: pick([0, 1, 2]), months: pick(P.HORIZONS),
    interests: someOf(P.INTERESTS.map((x) => x.id)), outcomes: someOf(P.OUTCOMES.map((x) => x.id)),
    weightKg: pick([undefined, 48, 62, 85, 120, 10]), wake: pick(["05:30", "06:30", "07:00", "08:15"]),
    now: { moveDays: pick([0, 1, 2, 3]), cookNights: pick([0, 2, 5]), sleep: pick(["under", "mixed", "enough"]), friends: rnd() < 0.5 },
    friend: rnd() < 0.5,
  });
}

// --- 3. only rates.json ids
for (const inp of inputs) {
  const plan = P.planFor(inp, rates);
  for (const id of plan.rateIds) ok(R[id], `plan cites unknown rate ${id}`);
  if (plan.safety || plan.blocked) continue;
  const pr = P.project(inp, plan, rates);
  for (const id of pr.rateIds) ok(R[id], `projection cites unknown rate ${id}`);
  for (const s of pr.stats) { ok(s.rateIds.length > 0, `stat ${s.id} cites a rate`); ok(s.rough <= s.likely && s.now <= s.rough && s.likely <= 95, `stat ${s.id} now<=rough<=likely<=95 (${s.now},${s.rough},${s.likely})`); }
  for (const m of pr.milestones) { ok(m.rateIds.every((x) => R[x]), `milestone ${m.id} rates exist`); ok(m.needWeeks > 0, `milestone ${m.id} has a need`); }
  for (const o of pr.outcomes) ok(o.rateIds.every((x) => R[x]), `outcome ${o.id} rates exist`);
  ok(pr.assumptions.every((a) => P.ASSUMPTIONS.some((x) => x.id === a)), "assumptions are labelled ones");
  if (plan.protein.perDay) ok(plan.protein.perDay[0] <= plan.protein.perDay[1], "protein lo <= hi");
}
// a rate that doesn't exist must throw, not silently invent
let threw = false;
try { P.planFor({ age: "18-60", mode: "effort", effort: 1, months: 6, interests: ["running"] }, { rates: rates.rates.filter((r) => r.id !== "c25k-weeks") }); } catch { threw = true; }
ok(threw, "missing rate throws");

// --- 4. under 18
for (const inp of inputs.filter((x) => x.age === "13-17")) {
  const plan = P.planFor({ ...inp, weightKg: 60 }, rates);
  if (plan.safety) { ok(plan.safety === "ed" && !plan.sessions, "teen body goal -> help card, no plan"); continue; }
  ok(plan.protein.perDay === null && plan.protein.perStop === null, "teen: no protein grams from weight");
  const s = JSON.stringify(plan);
  ok(!/g\/kg|weight|bmi/i.test(s), "teen plan mentions no weight/BMI/g-per-kg");
  ok(plan.rateIds.every((id) => !id.startsWith("protein-") || id === "protein-spread"), "teen plan cites no g/kg protein rate");
  ok(plan.sleep.rateIds.includes("sleep-teen"), "teen sleep uses the teen rate");
}
ok(P.planFor({ age: "13-17", mode: "outcome", outcomes: ["losefat"], months: 6 }, rates).safety === "ed", "teen + lose fat -> ed card");
ok(P.planFor({ age: "13-17", mode: "outcome", outcomes: ["stronger"], months: 6 }, rates).safety === "ed", "teen + look stronger -> ed card");
ok(P.planFor({ age: "u13", mode: "effort" }, rates).blocked === "u13", "12 and under is blocked");
ok(!P.outcomesFor("13-17").some((o) => o.body), "teen outcome menu has no appearance goals");
ok(P.planFor({ age: "18-60", mode: "effort", effort: 1, months: 6, weightKg: 70, interests: ["lifting"] }, rates).protein.perDay?.[1] === 110, "adult lifter 70 kg -> up to 110 g/day (1.6 g/kg, rounded to 5)");

// safety phrases
const lex = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/lexicon.json"), "utf8")).safety;
ok(P.safetyFor("I want to lose 10 kg in a week", lex) === "ed", "safety: crash goal -> ed");
ok(P.safetyFor("i want to die", lex) === "crisis", "safety: crisis");
ok(P.safetyFor("binge watching with friends after runs", lex) === null, "safety: binge watching is TV");
ok(P.safetyFor("I want to run with my sister", lex) === null, "safety: ordinary note");

// --- 2. placement never overlaps busy blocks
for (let i = 0; i < 300; i++) {
  const inp = inputs[i % inputs.length];
  const plan = P.planFor({ ...inp, age: "18-60", mode: "effort" }, rates);
  const busy = [];
  for (let k = 0; k < Math.floor(rnd() * 30); k++) {
    const day = Math.floor(rnd() * 7); const start = 360 + Math.floor(rnd() * 30) * 30; const len = 30 * (1 + Math.floor(rnd() * 8));
    busy.push({ day, start, end: Math.min(1320, start + len) });
  }
  const { placed, unplaced } = P.placeInWeek(plan, busy);
  ok(placed.length + unplaced.length === plan.sessions.length + plan.cookNights, "every item placed or reported unplaced");
  for (const e of placed) {
    ok(e.start >= P.GRID.start && e.end <= P.GRID.end, `inside 6am-10pm (${e.start}-${e.end})`);
    ok(!busy.some((b) => b.day === e.day && e.start < b.end && b.start < e.end), `no overlap with busy (${e.label} d${e.day} ${e.start})`);
    ok(!placed.some((o) => o !== e && o.day === e.day && e.start < o.end && o.start < e.end), "no overlap between placed items");
  }
}
// a fully busy week places nothing and says so
{
  const plan = P.planFor({ age: "18-60", mode: "effort", effort: 1, months: 6, interests: ["running"] }, rates);
  const busy = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, start: 360, end: 1320 }));
  const r = P.placeInWeek(plan, busy);
  ok(r.placed.length === 0 && r.unplaced.length > 0, "full week -> all unplaced");
}

// --- 1. ics round-trip
{
  const plan = P.planFor({ age: "18-60", mode: "effort", effort: 2, months: 6, interests: ["running", "climbing", "cooking"], venues: { climbing: { name: "Brooklyn Boulders, Somerville", address: "12 Sample St; Unit 4" } } }, rates);
  const { placed } = P.placeInWeek(plan, [{ day: 0, start: 1020, end: 1200 }]);
  const from = new Date(2026, 10, 2); // a Monday
  const ics = P.toIcs(placed, { weeks: 26, from, daily: [{ label: "Wind down", start: 22 * 60, minutes: 30 }] });
  ok(ics.includes("BEGIN:VCALENDAR") && ics.endsWith("END:VCALENDAR\r\n"), "ics wrapper");
  ok(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75), "ics lines folded to 75 octets");
  ok((ics.match(/RRULE:FREQ=WEEKLY;COUNT=26/g) || []).length === placed.length, "weekly RRULE on every event");
  const back = P.parseIcs(ics);
  ok(back.length === placed.length + 1, `parsed ${back.length} events, expected ${placed.length + 1}`);
  for (const e of placed) {
    const m = back.find((b) => b.summary === P.titleFor(e) && (b.start.getDay() + 6) % 7 === e.day && b.start.getHours() * 60 + b.start.getMinutes() === e.start);
    ok(m, `round-trip found "${P.titleFor(e)}" on day ${e.day} at ${e.start}`);
    if (!m) continue;
    ok(Math.round((m.end - m.start) / 60000) === e.end - e.start, `round-trip length for ${e.label}`);
    ok(/FREQ=WEEKLY/.test(m.rrule), "round-trip rrule");
    if (e.location) ok(m.location === e.location, "round-trip location with , and ; escaped");
  }
  const blocks = P.busyFromEvents(back.filter((b) => /WEEKLY/.test(b.rrule)), from);
  for (const e of placed) ok(blocks.some((b) => b.day === e.day && b.start <= e.start && b.end >= e.end), `busyFromEvents covers ${e.label}`);
  // third-party style ics: UTC, TZID, all-day, BYDAY, DURATION, folded lines
  const ext = [
    "BEGIN:VCALENDAR", "BEGIN:VEVENT", "DTSTART;TZID=America/New_York:20261103T090000", "DTEND;TZID=America/New_York:20261103T103000",
    "RRULE:FREQ=WEEKLY;BYDAY=TU,TH", "SUMMARY:Standup with a very long title that keeps going and going so that it has to", "  be folded", "END:VEVENT",
    "BEGIN:VEVENT", "DTSTART;VALUE=DATE:20261104", "SUMMARY:Holiday", "END:VEVENT",
    "BEGIN:VEVENT", "DTSTART:20261105T190000", "DURATION:PT90M", "SUMMARY:Dinner", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const ev = P.parseIcs(ext);
  ok(ev.length === 3, "parsed 3 external events");
  ok(ev[0].summary.endsWith("has to be folded"), "unfolded long line");
  ok(ev[1].allDay === true, "all-day detected");
  const bl = P.busyFromEvents(ev, from);
  ok(bl.some((b) => b.day === 1 && b.start === 540 && b.end === 630) && bl.some((b) => b.day === 3 && b.start === 540), "BYDAY TU,TH busy");
  ok(bl.some((b) => b.day === 3 && b.start === 1140 && b.end === 1230), "DURATION one-off busy");
  ok(!bl.some((b) => b.day === 2), "all-day skipped");
  // google link carries title/time only
  const g = P.gcalLink(placed[0], { weeks: 26, from });
  ok(g.startsWith("https://calendar.google.com/calendar/render?action=TEMPLATE") && /recur=RRULE/.test(g) && /dates=\d{8}T\d{6}%2F\d{8}T\d{6}/.test(g), "google link shape");
  const msg = P.friendMessage(placed[0]);
  ok(/^Want to try .+ with me \w+day at \d/.test(msg) && msg.endsWith("Low-key, first one's just to see."), "friend message template");
  ok(P.shareLinks(msg).whatsapp.startsWith("https://wa.me/?text="), "whatsapp link");
}

// busy toggling + venue mapping
{
  let b = P.toggleSlot([], 2, 600);
  ok(b.length === 1 && b[0].start === 600 && b[0].end === 630, "toggle on");
  b = P.toggleSlot(b, 2, 630);
  ok(b.length === 1 && b[0].end === 660, "adjacent slots merge");
  b = P.toggleSlot(b, 2, 600);
  ok(b.length === 1 && b[0].start === 630, "toggle off splits");
  ok(P.toggleSlot(b, 2, 630, true) === b, "force on an already-busy slot is a no-op");
  for (const [kind, want] of [["gym", "lifting"], ["climbing", "climbing"], ["walking", "walk"], ["swimming_pool", "swimming"], ["team", "team"], ["zzz", null]]) ok(P.kindForVenue(kind) === want, `kindForVenue(${kind}) -> ${want}`);
  const plan = P.planFor({ age: "18-60", mode: "effort", effort: 1, months: 6, interests: ["running"], venues: { climbing: { name: "Wall" }, walk: { name: "Park" } } }, rates);
  ok(plan.sessions.some((x) => x.kind === "climbing" && x.venueName === "Wall") && plan.sessions.some((x) => x.kind === "walk" && x.venueName === "Park"), "picked venues add sessions");
}

// adherence model sanity
{
  const e3 = P.effectiveWeeks(3); const e12 = P.effectiveWeeks(12);
  ok(e3.likely < e3.weeks && e3.rough < e3.likely && e12.likely > e3.likely, "adherence: rough < likely < calendar weeks");
  const c = P.checkOutcome("run5k", 3, { sessions: [] }, rates);
  ok(["comfortable", "doable", "tight"].includes(c.verdict), "run5k has a verdict");
  ok(P.checkOutcome("climb", 3, { sessions: [] }, rates).verdict === "unknown", "climb has no invented timeline");
}

console.log(`${fails ? "FAILED" : "OK"}: ${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
