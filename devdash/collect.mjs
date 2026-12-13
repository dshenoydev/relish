#!/usr/bin/env node
// Dev-dashboard collector: one JSON snapshot of a Relish build's state, for the private dev dashboard and the daily red-team.
//   node devdash/collect.mjs --repo ../relish-og [--checks] [--out devdash/data]
// --checks also runs the fast check suite (no build, no network link checks). Read-only on the target repo.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const REPO = path.resolve(opt("--repo", path.join(here, "../../relish-og")));
const OUT = path.resolve(opt("--out", path.join(here, "data")));
const NODE = process.execPath;
const j = (p) => JSON.parse(fs.readFileSync(path.join(REPO, p), "utf8"));
const exists = (p) => fs.existsSync(path.join(REPO, p));
const git = (...a) => { try { return execFileSync("git", ["-C", REPO, ...a], { encoding: "utf8" }).trim(); } catch { return "?"; } };
const run = (script, ...a) => spawnSync(NODE, [script, ...a], { cwd: REPO, encoding: "utf8", timeout: 600000, env: { ...process.env, PATH: `${path.dirname(NODE)}${path.delimiter}${process.env.PATH}` } });

const snap = { generated: new Date().toISOString(), repo: REPO, branch: git("rev-parse", "--abbrev-ref", "HEAD"), head: git("log", "-1", "--format=%h %s (%cs)") };

// Content inventory
const dir = "src/articles/content";
const A = fs.readdirSync(path.join(REPO, dir)).filter((f) => f.endsWith(".json")).map((f) => j(`${dir}/${f}`));
const count = (k) => A.reduce((m, a) => { for (const v of [].concat(a[k] || [])) m[v] = (m[v] || 0) + 1; return m; }, {});
const refs = A.flatMap((a) => (Array.isArray(a.refs) ? a.refs : Object.values(a.refs || {})));
snap.articles = {
  total: A.length, kinds: count("kind"), sensitive: A.filter((a) => a.sensitive).length,
  withCareLine: A.filter((a) => a.careLine).length, refEntries: refs.length,
  // Same rule as kit/count-numbers.mjs: lower-case, drop http(s)://, www. and a trailing slash, so one written rule
  // gives one number on every dashboard.
  distinctSources: new Set(refs.map((r) => String(typeof r === "string" ? r : r.url || r.doi || r.title || "").trim().toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "")).filter(Boolean)).size,
  noRefs: A.filter((a) => !(Array.isArray(a.refs) ? a.refs.length : Object.keys(a.refs || {}).length)).map((a) => a.slug),
};
try { const idx = j("src/nutrients/data/index.json"); snap.nutrients = { total: (idx.nutrients || []).length }; } catch { snap.nutrients = null; }
try { snap.games = (fs.readFileSync(path.join(REPO, "src/play/registry.js"), "utf8").match(/genre:/g) || []).length; } catch { snap.games = null; }
try { const g = j("src/content/glossary.json"); snap.glossary = Object.keys(g.entries || {}).length; } catch { snap.glossary = null; }
try { const f = j("src/plate/build/foods.json"); snap.plateFoods = Array.isArray(f) ? f.length : Object.keys(f.foods || f).length; } catch { snap.plateFoods = null; }
snap.routes = [...fs.readFileSync(path.join(REPO, "src/App.jsx"), "utf8").matchAll(/path="([^"]+)"/g)].map((m) => m[1]);

// The article checker: errors, planned-but-unwritten, persona coverage
const ca = run("scripts/articles/check-articles.mjs");
const caOut = (ca.stdout || "") + (ca.stderr || "");
snap.articleCheck = {
  pass: ca.status === 0,
  errors: caOut.split("\n").filter((l) => l.startsWith("ERROR")).map((l) => l.slice(6)),
  warnings: caOut.split("\n").filter((l) => l.startsWith("warn")).length,
  notWritten: (caOut.match(/not written yet \(\d+\): (.*)/) || [, ""])[1].split(" ").filter(Boolean),
  personasUncovered: (caOut.match(/(\d+) personas not yet in any article/) || [, "0"])[1] * 1,
};

// Policy scans outside article bodies (the article checker covers those): fake social proof, credentials, banned words
const SCAN = [
  ["fake-proof", /\b438 articles\b|\b27 contributors\b/i, "invented counts on the page"],
  ["testimonial", /testimonial/i, "a testimonial component or text"],
  ["outcome-claim", /lost \d+ to \d+ (lbs|pounds)/i, "a weight-loss outcome claim"],
  ["fictional-expert", /Mira Solanki|Anjali Mehra|Marcus Okonkwo|Lin Wei/, "a fictional credentialed expert"],
  ["unverified-badge", /Updated this week|Cited throughout/i, "a trust badge nobody verifies"],
  ["banned-word", /\b(clean eating|eat clean|cheat (day|meal)|detox|guilt[- ]free)\b/i, "diet-culture wording"],
];
const files = [];
(function walk(d) { for (const e of fs.readdirSync(path.join(REPO, d), { withFileTypes: true })) {
  const p = `${d}/${e.name}`;
  if (e.isDirectory()) { if (!/articles\/(content|voices)|atlas\/data|node_modules/.test(p)) walk(p); }
  else if (/\.(jsx?|json)$/.test(e.name) && !/catalog|lexicon/.test(e.name)) files.push(p);
} })("src");
snap.policy = SCAN.map(([id, re, what]) => {
  const hits = [];
  for (const f of files) { const t = fs.readFileSync(path.join(REPO, f), "utf8"); t.split("\n").forEach((line, i) => { if (re.test(line) && !/^\s*(\/\/|\*|\/\*|\{\s*\/\*)/.test(line.replace(/^\uFEFF/, ""))) hits.push(`${f}:${i + 1}`); }); }
  return { id, what, hits };
});

// Optional: the fast check suite, one PASS/FAIL per check (glossary/link checks need the network; skipped here)
if (args.includes("--checks")) {
  const CHECKS = [["shop", "scripts/shop/test-shop.mjs"], ["planner", "scripts/atlas/test-planner.mjs"], ["recommend", "scripts/articles/test-recommend.mjs"],
    ["music", "scripts/music/check-music.mjs"], ["play", "scripts/play/check-play.mjs"], ["worlds", "scripts/ui/check-worlds.mjs"],
    ["story-copy", "scripts/story/check-copy.mjs"], ["you-plan", "scripts/you/test-plan.mjs"], ["from-scratch", "scripts/play/test-from-scratch.mjs"]];
  snap.checks = CHECKS.filter(([, s]) => exists(s)).map(([name, s]) => { const r = run(s); return { name, pass: r.status === 0, tail: r.status === 0 ? "" : ((r.stdout || "") + (r.stderr || "")).trim().split("\n").slice(-6).join("\n") }; });
}

fs.mkdirSync(OUT, { recursive: true });
const file = path.join(OUT, `snapshot-${snap.generated.slice(0, 10)}.json`);
fs.writeFileSync(file, JSON.stringify(snap, null, 2));
fs.writeFileSync(path.join(OUT, "latest.json"), JSON.stringify(snap, null, 2));
console.log(`wrote ${file}: ${A.length} articles, ${snap.articleCheck.errors.length} article errors, ${snap.policy.reduce((t, p) => t + p.hits.length, 0)} policy hits${snap.checks ? `, ${snap.checks.filter((c) => c.pass).length}/${snap.checks.length} checks` : ""}`);
