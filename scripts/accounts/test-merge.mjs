#!/usr/bin/env node
// Saved-progress merge tests with simulated devices and a simulated account (no Firebase, no network):
//   node scripts/accounts/test-merge.mjs   -> "test-merge ok: N checks"
// Runs the real SPECS (src/account/specs.js), merge functions (merge.js) and per-field decision (syncCore.js).
// What it proves:
//   - two or three devices that sync in any order end with the same points total, and no award is lost or counted twice
//   - nothing about a sensitive article ever reaches the account copy
//   - collections (reading, parts, insights, stickers, garden, checklists) end as the union on every device
//   - repeated syncs settle: after everything has met, another round writes nothing
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { registerHooks } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
// Vite-isms for Node: JSON imports without an attribute, and import.meta.env (empty here).
registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".json"))
      return { format: "module", source: `export default ${readFileSync(fileURLToPath(url), "utf8")};`, shortCircuit: true };
    if (url.startsWith("file:") && url.includes("/src/account/") && url.endsWith(".js")) {
      const src = readFileSync(fileURLToPath(url), "utf8").replaceAll("import.meta.env", "({})");
      return { format: "module", source: src, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
const load = (p) => import(pathToFileURL(join(ROOT, p)).href);

// one fake localStorage per device; specs.js reads whichever is current
class Store { constructor() { this.m = new Map(); } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } }
globalThis.localStorage = new Store();

const { SPECS } = await load("src/account/specs.js");
const { planDoc } = await load("src/account/syncCore.js");
const M = await load("src/account/merge.js");
const SENS = JSON.parse(readFileSync(join(ROOT, "src/account/sensitive.json"), "utf8"));
const MAX = 100_000;
const DOCS = [...new Set(SPECS.map((s) => s.doc))];

let n = 0; const fails = [];
const ok = (c, name, extra) => { n++; if (!c) fails.push(`${name}${extra !== undefined ? ` -> ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

// ---------- simulation ----------
let clock = 1_700_000_000_000;
const tick = () => (clock += 1000);
function device(name) { return { name, store: new Store(), meta: {}, base: {} }; }
const use = (d) => { globalThis.localStorage = d.store; };
function write(d, key, value) { use(d); d.store.setItem(key, value); d.meta[key] = tick(); }   // what noted() records
const read = (d, key) => d.store.getItem(key);
function account() { return { docs: {}, writes: 0 }; }
// one sync of every document, as sync.js does it (planDoc in the transaction, then applyLocal and touches)
function sync(d, acct) {
  use(d);
  for (const doc of DOCS) {
    const specs = SPECS.filter((s) => s.doc === doc);
    const plan = planDoc(specs, acct.docs[doc] || {}, (k) => d.store.getItem(k), d.meta, tick(), MAX, d.base);
    if (plan.next) { acct.docs[doc] = plan.next; acct.writes++; }
    for (const [key, t] of plan.touches) d.meta[key] = t;
    for (const [spec, c, merged] of plan.pulls) {
      const localRaw = d.store.getItem(spec.key);
      const next = c.s == null ? null : (merged || !spec.in ? c.s : spec.in(c.s, localRaw));
      if (next == null) d.store.removeItem(spec.key); else d.store.setItem(spec.key, next);
      d.meta[spec.key] = c.t || clock;
    }
    for (const [k, v] of plan.bases) d.base[k] = v;
    for (const s of specs) if (!d.meta[s.key] && d.store.getItem(s.key) != null) d.meta[s.key] = tick();
  }
}
const deviceIdOf = (d) => d.store.getItem("relish-device");
const total = (d) => M.pointsTotal(read(d, "relish.points.v1"), deviceIdOf(d));
// award like the guide will: one entry per award id, value fixed by id
const VALUE = (id) => 1 + (id.length % 5);
function award(d, id) {
  const cur = M.parse(read(d, "relish.points.v1")) || { v: 1, earned: {} };
  if (cur.earned[id]) return;
  cur.earned[id] = { n: VALUE(id), at: tick() };
  write(d, "relish.points.v1", JSON.stringify(cur));
}
const cloudText = (acct) => JSON.stringify(acct.docs);
const sensSlug = SENS.slugs.includes("is-this-binge-eating") ? "is-this-binge-eating" : SENS.slugs[0];
const plainSlug = "batch-cooking-sunday";
function leaksSensitive(acct) {
  const t = cloudText(acct);
  return SENS.slugs.filter((s) => t.includes(`"${s}`) || t.includes(`:${s}`) || t.includes(`${s}:`) || t.includes(`\\"${s}\\"`) || t.includes(`article:${s}`));
}

// ---------- 1. points: two devices, one sensitive award ----------
{
  const acct = account(), A = device("A"), B = device("B");
  award(A, `read:${plainSlug}`); award(A, `read:${sensSlug}`); award(A, "game:sprout:sticker");
  award(B, "read:dal-basics"); award(B, "game:sprout:sticker"); // same award on both: must count once
  sync(A, acct); sync(B, acct); sync(A, acct); sync(B, acct);
  const expect = VALUE(`read:${plainSlug}`) + VALUE(`read:${sensSlug}`) + VALUE("game:sprout:sticker") + VALUE("read:dal-basics");
  ok(total(A) === expect, "points: device A total is the union", { a: total(A), expect });
  ok(total(B) === expect, "points: device B total matches A (sensitive award carried as an anonymous sum)", { b: total(B), expect });
  ok(leaksSensitive(acct).length === 0, "points: no sensitive article named in the account", leaksSensitive(acct));
  const w = acct.writes; sync(A, acct); sync(B, acct); sync(A, acct);
  ok(acct.writes === w, "points: once both devices have met, more syncs write nothing", { before: w, after: acct.writes });
  ok(total(A) === expect && total(B) === expect, "points: totals stable after repeated syncs");
  // A earns more later; B picks it up without doubling
  award(A, `read:${sensSlug}-again`.replace(sensSlug, "never-big-enough")); // a second sensitive award on A
  sync(A, acct); sync(B, acct);
  const expect2 = expect + VALUE("read:never-big-enough-again");
  ok(total(A) === expect2 && total(B) === expect2, "points: a later sensitive award updates the anonymous sum, not doubles it", { a: total(A), b: total(B), expect2 });
}

// ---------- 2. points: random property test, three devices ----------
{
  const POOL = Array.from({ length: 24 }, (_, i) => (i % 6 === 0 ? `read:${SENS.slugs[i % SENS.slugs.length]}` : `read:plain-${i}`));
  let bad = 0, leak = 0, unsettled = 0;
  let seed = 7; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % k; };
  for (let trial = 0; trial < 150; trial++) {
    const acct = account(), devs = [device("A"), device("B"), device("C")];
    const owner = new Map(); // sensitive award -> the one device that earns it (the known limit is the same sensitive award on two devices)
    for (let step = 0; step < 40; step++) {
      const d = devs[rnd(3)];
      if (rnd(3) === 0) sync(d, acct);
      else {
        const id = POOL[rnd(POOL.length)];
        if (M.isSensitiveId(id)) { if (owner.has(id) && owner.get(id) !== d) continue; owner.set(id, d); }
        award(d, id);
      }
    }
    for (let r = 0; r < 3; r++) for (const d of devs) sync(d, acct);
    const union = new Set();
    for (const d of devs) for (const id of Object.keys(M.parse(read(d, "relish.points.v1"))?.earned || {})) if (!id.startsWith("device:")) union.add(id);
    // every device must know every NON-sensitive award; sensitive ones live only on their device
    const expect = [...union].reduce((a, id) => a + VALUE(id), 0);
    if (devs.some((d) => read(d, "relish.points.v1") != null && total(d) !== expect)) bad++;
    if (leaksSensitive(acct).length) leak++;
    const w = acct.writes; for (const d of devs) sync(d, acct); if (acct.writes !== w) unsettled++;
  }
  ok(bad === 0, "points (150 random 3-device runs): every device ends with the same total, nothing lost or doubled", { bad });
  ok(leak === 0, "points (random): no sensitive article ever named in the account", { leak });
  ok(unsettled === 0, "points (random): syncing settles", { unsettled });
}

// ---------- 3. reading progress, parts, insights ----------
{
  const acct = account(), A = device("A"), B = device("B");
  write(A, "relish.read.v1", JSON.stringify({ [plainSlug]: { p: 1, t: 90, done: true }, [sensSlug]: { p: 1, t: 60, done: true } }));
  write(B, "relish.read.v1", JSON.stringify({ [plainSlug]: { p: 0.4, t: 20, done: false, off: true }, "dal-basics": { p: 0.5, t: 30, done: false } }));
  write(A, "rl-read-folds", JSON.stringify([`${plainSlug}:0`, `${sensSlug}:1`]));
  write(B, "rl-read-folds", JSON.stringify(["dal-basics:2"]));
  write(A, "relish.insights.v1", JSON.stringify([
    { id: `article:${plainSlug}`, kind: "article", ref: plainSlug, title: "Batch", at: "2026-12-01" },
    { id: "term:binge-eating", kind: "term", ref: "binge-eating", title: "Binge eating", at: "2026-12-02" },
    { id: "term:fibre", kind: "term", ref: "fibre", title: "Fibre", at: "2026-12-03" },
  ]));
  write(B, "relish.insights.v1", JSON.stringify([{ id: "term:iron", kind: "term", ref: "iron", title: "Iron", at: "2026-12-04" }]));
  sync(A, acct); sync(B, acct); sync(A, acct);
  const rA = M.parse(read(A, "relish.read.v1")), rB = M.parse(read(B, "relish.read.v1"));
  ok(rB[plainSlug]?.done === true && !rB[plainSlug]?.off, "read: finished on A wins over unticked on B", rB[plainSlug]);
  ok(rA["dal-basics"] && rB["dal-basics"], "read: both devices have both articles");
  ok(rA[sensSlug]?.done === true, "read: the sensitive article stays on A");
  ok(!rB[sensSlug], "read: the sensitive article never reaches B");
  const fB = M.parse(read(B, "rl-read-folds"));
  ok(fB.includes(`${plainSlug}:0`) && fB.includes("dal-basics:2") && !fB.some((x) => x.startsWith(sensSlug)), "parts: union, minus sensitive", fB);
  const iB = M.parse(read(B, "relish.insights.v1")).map((x) => x.id);
  ok(iB.includes("term:fibre") && iB.includes("term:iron") && iB.includes(`article:${plainSlug}`), "insights: union", iB);
  ok(!iB.includes("term:binge-eating"), "insights: a sensitive glossary term never leaves A", iB);
  ok(M.parse(read(A, "relish.insights.v1")).some((x) => x.id === "term:binge-eating"), "insights: and A keeps it");
  ok(leaksSensitive(acct).length === 0 && !cloudText(acct).includes("binge-eating"), "read/insights: nothing sensitive in the account");
  // the 60 cap after a union
  const many = (p) => JSON.stringify(Array.from({ length: 50 }, (_, i) => ({ id: `term:${p}${i}`, kind: "term", ref: `${p}${i}`, title: "t", at: `2026-11-${String(1 + (i % 28)).padStart(2, "0")}` })));
  const merged = M.parse(M.threeInsights(many("x"), many("y"), null).local);
  ok(merged.length === 60, "insights: union keeps the newest 60", merged.length);
}

// ---------- 4. stickers, garden, checklists ----------
{
  const acct = account(), A = device("A"), B = device("B");
  write(A, "relish-play-v1", JSON.stringify({ stickers: { sprout: { at: 5, shiny: false } }, best: { sprout: 10 } }));
  write(B, "relish-play-v1", JSON.stringify({ stickers: { sprout: { at: 9, shiny: true }, spice: { at: 7, shiny: false } }, best: { sprout: 4, spice: 3 } }));
  write(A, "relish-story-v1", JSON.stringify({ planted: [{ id: "c1", kind: "a" }], basket: { c1: "x" }, have: {} }));
  write(B, "relish-story-v1", JSON.stringify({ planted: [{ id: "c2", kind: "b" }], basket: { c2: "y" }, have: { seen: true } }));
  write(A, "relish.nutcert.v1", JSON.stringify({ v: 1, last: {}, routes: { "us-dietitian": { done: { s1: "2026-12-01" }, notes: {}, ask: {} } } }));
  write(B, "relish.nutcert.v1", JSON.stringify({ v: 1, last: {}, routes: { "us-dietitian": { done: { s2: "2026-12-02" }, notes: { s2: "call" }, ask: {} } } }));
  sync(A, acct); sync(B, acct); sync(A, acct);
  for (const d of [A, B]) {
    const p = M.parse(read(d, "relish-play-v1"));
    ok(p.stickers.sprout?.shiny === true && p.stickers.spice && p.best.sprout === 10 && p.best.spice === 3, `stickers on ${d.name}: union, shiny kept, best = max`, p);
    const g = M.parse(read(d, "relish-story-v1"));
    ok(g.planted.length === 2 && g.basket.c1 && g.basket.c2 && g.have.seen, `garden on ${d.name}: union`, g);
    const c = M.parse(read(d, "relish.nutcert.v1"));
    ok(c.routes["us-dietitian"].done.s1 && c.routes["us-dietitian"].done.s2 && c.routes["us-dietitian"].notes.s2 === "call", `checklists on ${d.name}: union`, c);
  }
  const w = acct.writes; sync(A, acct); sync(B, acct);
  ok(acct.writes === w, "collections: settle after both devices meet", { before: w, after: acct.writes });
}

// ---------- 5. settings: newest change wins; body numbers stay home ----------
{
  const acct = account(), A = device("A"), B = device("B");
  write(A, "relish.world", "real"); sync(A, acct);
  write(B, "relish.world", "cozy"); sync(B, acct); sync(A, acct);
  ok(read(A, "relish.world") === "cozy", "settings: the newer choice reaches the other device", read(A, "relish.world"));
  write(A, "relish-plan-v2", JSON.stringify({ pattern: "thali", goal: "lean", weightKg: 61, heightCm: 160 }));
  write(B, "relish-plan-v2", JSON.stringify({ pattern: "x", goal: "gain", weightKg: 80 }));
  write(A, "relish-plan-v2", JSON.stringify({ pattern: "thali", goal: "lean", weightKg: 61, heightCm: 160 }));
  sync(A, acct); sync(B, acct);
  ok(!cloudText(acct).includes("weightKg") && !cloudText(acct).includes("heightCm"), "plate: weight and height never uploaded without the box");
  const pB = M.parse(read(B, "relish-plan-v2"));
  ok(pB.pattern === "thali" && pB.weightKg === 80 && pB.goal === "gain", "plate: B gets A's plan but keeps its own weight and goal", pB);
  write(A, "relish-you-v1", JSON.stringify({ name: "me", body: { heightCm: 170, weightKg: 70 }, busy: [{ s: 1, e: 2 }] }));
  sync(A, acct);
  ok(!cloudText(acct).includes("heightCm") && !cloudText(acct).includes("busy"), "Future You: height, weight and calendar never uploaded");
}

// ---------- 6. never saved ----------
{
  const acct = account(), A = device("A");
  write(A, "relish.start", JSON.stringify({ v: 1, reason: "food-feelings", hard: "f-binge" }));
  write(A, "relish-experiment-v1", JSON.stringify({ id: "x", days: {} }));
  write(A, "relish-account-pending", JSON.stringify({ email: "a@example.com" }));
  write(A, "relish.world", "real");
  sync(A, acct);
  const t = cloudText(acct);
  ok(!t.includes("f-binge") && !t.includes("food-feelings") && !t.includes("example.com") && !t.includes("days"), "never saved: first-visit answers, experiment tracker, pending email");
  ok(!SPECS.some((s) => /relish\.start|experiment|account-pending|relish-device|sync-meta|relish-dishes|nutcert\.plan/.test(s.key)), "never saved: none of those keys is in SPECS");
}

// ---------- 7. reviewer's attacks, kept as tests ----------
{
  // A2: a sensitive insight on one device must not make the two devices overwrite each other forever
  const acct = account(), A = device("A"), B = device("B");
  const shared = Array.from({ length: 60 }, (_, i) => ({ id: `term:t${i}`, kind: "term", ref: `t${i}`, title: "t", at: `2026-10-${String(1 + (i % 28)).padStart(2, "0")}` }));
  write(B, "relish.insights.v1", JSON.stringify(shared));
  write(A, "relish.insights.v1", JSON.stringify([{ id: "term:binge-eating", kind: "term", ref: "binge-eating", title: "x", at: "2026-12-20" }, ...shared.slice(0, 59)]));
  for (let r = 0; r < 3; r++) { sync(A, acct); sync(B, acct); }
  const w = acct.writes; for (let r = 0; r < 5; r++) { sync(A, acct); sync(B, acct); }
  ok(acct.writes === w, "insights: a sensitive item on one device does not cause endless rewrites (reviewer A2)", { writes: acct.writes - w });
}
{
  // A3: a removal on one device sticks, and reaches the account
  const acct = account(), A = device("A"), B = device("B");
  write(A, "relish.insights.v1", JSON.stringify([{ id: "term:iron", kind: "term", ref: "iron", title: "Iron", at: "2026-12-01" }, { id: "term:fibre", kind: "term", ref: "fibre", title: "Fibre", at: "2026-12-02" }]));
  write(A, "rl-read-folds", JSON.stringify(["dal-basics:2", "dal-basics:3"]));
  sync(A, acct); sync(B, acct);
  write(A, "relish.insights.v1", JSON.stringify([{ id: "term:fibre", kind: "term", ref: "fibre", title: "Fibre", at: "2026-12-02" }])); // removed iron
  write(B, "rl-read-folds", JSON.stringify(["dal-basics:3"]));                                                                   // B un-marked part 2
  for (let r = 0; r < 2; r++) { sync(A, acct); sync(B, acct); }
  ok(!cloudText(acct).includes("term:iron") && !read(B, "relish.insights.v1").includes("term:iron") && !read(A, "relish.insights.v1").includes("term:iron"), "removal: an insight removed on A is gone from the account and from B (reviewer A3)");
  ok(read(A, "rl-read-folds") === JSON.stringify(["dal-basics:3"]), "removal: a part un-marked on B is un-marked on A too", read(A, "rl-read-folds"));
  // clearing a whole collection on A removes only what A had agreed with the account, never B's unsynced award
  award(A, "read:a1"); sync(A, acct); sync(B, acct);
  award(B, "read:b-new");                       // B earns, not yet synced
  use(A); A.store.removeItem("relish.points.v1"); A.meta["relish.points.v1"] = tick();
  sync(A, acct); sync(B, acct); sync(A, acct);
  ok(M.parse(read(B, "relish.points.v1"))?.earned?.["read:b-new"], "clear on A never wipes B's newer award (reviewer A3/M2)", read(B, "relish.points.v1"));
}
{
  // A8: the anonymous points line holds a number only
  const acct = account(), A = device("A");
  award(A, `read:${sensSlug}`); sync(A, acct);
  const line = Object.entries(M.parse(acct.docs.guide.points.s).earned).find(([k]) => k.startsWith("device:"));
  ok(line && JSON.stringify(line[1]) === JSON.stringify({ n: VALUE(`read:${sensSlug}`) }), "points: the anonymous line carries only the sum, no date (reviewer A8)", line);
}
{
  // A12: odd id shapes and unreadable values never leak
  const acct = account(), A = device("A");
  write(A, "relish.read.v1", JSON.stringify({ [sensSlug.toUpperCase()]: { p: 1, t: 1, done: true }, [`${sensSlug}/`]: { p: 1, t: 1, done: true }, [plainSlug]: { p: 1, t: 1, done: true } }));
  write(A, "rl-read-folds", JSON.stringify([`${sensSlug}#2`, `${plainSlug}:1`]));
  write(A, "relish.insights.v1", JSON.stringify([{ id: "x1", kind: "article", ref: `/articles/${sensSlug}`, title: "t", at: "2026-12-01" }]));
  write(A, "relish-you-v1", "{not json");
  write(A, "relish-plan-v2", JSON.stringify({ goal: "lean", pattern: "veg", weightKg: 60 }));
  write(A, "relish-you-v1", JSON.stringify({ name: "me", note: "want to lose weight" }));
  write(A, "relish.sim", "{broken");
  sync(A, acct);
  const t = cloudText(acct).toLowerCase();
  ok(!t.includes(sensSlug), "privacy: upper-case, trailing slash, #part and /articles/ paths are all caught (reviewer A12)");
  ok(!t.includes("lean") && t.includes("veg"), "privacy: the plan's goal stays home without the body box (reviewer A11)");
  ok(!t.includes("lose weight"), "privacy: the Future You note stays home (reviewer A11)");
  write(A, "relish-you-v1", "{not json"); sync(A, acct);
  ok(!cloudText(acct).includes("not json"), "privacy: a value that doesn't parse is never uploaded through a filter (reviewer A12)");
}
{
  // glossary terms from the reviewer's leak list
  const list = ["anad", "ssri", "samhsa", "reds", "intuitive-eating", "energy-availability", "lapse", "relapse", "visceral-fat", "self-compassion", "niaaa", "pcos"];
  const up = M.parse(M.threeInsights(null, JSON.stringify(list.map((id, i) => ({ id: `term:${id}`, kind: "term", ref: id, title: id, at: `2026-12-${String(i + 1).padStart(2, "0")}` }))), null).up);
  ok(up.length === 0, "privacy: every glossary term on the reviewer's list stays home (reviewer A1)", up.map((x) => x.ref));
  ok(SENS.terms.length > 50, "privacy: sensitive.json lists glossary terms one by one", SENS.terms.length);
}

// ---------- 8. merge laws on random inputs (with no base: a plain union) ----------
{
  let seed = 11; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % k; };
  const slugs = [plainSlug, "dal-basics", sensSlug, "rice-101"];
  const genRead = () => JSON.stringify(Object.fromEntries(slugs.filter(() => rnd(2)).map((s) => [s, { p: rnd(11) / 10, t: rnd(100), done: !!rnd(2), ...(rnd(3) ? {} : { off: true }) }])));
  const genSet = () => JSON.stringify(slugs.filter(() => rnd(2)).map((s) => `${s}:${rnd(3)}`));
  const genLedger = () => JSON.stringify({ v: 1, earned: Object.fromEntries(slugs.filter((s) => s !== sensSlug && rnd(2)).map((s) => [`read:${s}`, { n: VALUE(`read:${s}`), at: 1 + rnd(9) }])) });
  const laws = [["read", M.threeRead, genRead], ["parts", M.threeParts, genSet], ["points", (c, l, b) => M.threeLedger(c, l, b, { deviceId: "d1" }), genLedger]];
  for (const [name, f, gen] of laws) {
    let comm = 0, idem = 0;
    for (let i = 0; i < 300; i++) {
      const a = gen(), b = gen();
      if (f(a, b, null).local !== f(b, a, null).local) comm++;
      const ab = f(a, b, null).local;
      if (f(ab, b, null).local !== ab) idem++;
    }
    ok(comm === 0 && idem === 0, `${name}: order-free and repeat-safe (300 random cases)`, { comm, idem });
  }
  ok(M.canon({ b: 1, a: { d: 2, c: 3 } }) === '{"a":{"c":3,"d":2},"b":1}', "canon sorts keys at every depth");
}

if (fails.length) { console.error(`test-merge FAILED ${fails.length} of ${n}:\n  - ${fails.join("\n  - ")}`); process.exit(1); }
console.log(`test-merge ok: ${n} checks`);
