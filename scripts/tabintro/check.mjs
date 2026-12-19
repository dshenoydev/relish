// Checks for the tab intros. Fails (exit 1) on any problem.
//   1. intros.json is what build.mjs produces from today's data (a stale file means an intro shows old numbers)
//   2. the headline numbers, counted a second way that does not share build.mjs's code path
//   3. every scene has a title, 2-4 facts, a short line and at least one actor; no fact is over 120 characters
//   4. every tour selector's class name still appears somewhere in src/ (a renamed class silently drops a pointer)
//   5. banned words (the site's health-safety list) do not appear in any intro or tour text
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const R = (p) => path.join(root, p);
const J = (p) => JSON.parse(fs.readFileSync(R(p), "utf8").replace(/^\uFEFF/, ""));
const bad = []; const fail = (m) => bad.push(m);

// 1. fresh
const before = fs.readFileSync(R("src/tabintro/intros.json"), "utf8");
execFileSync(process.execPath, [R("scripts/tabintro/build.mjs")], { stdio: "ignore" });
const after = fs.readFileSync(R("src/tabintro/intros.json"), "utf8");
const strip = (s) => s.replace(/"built": "[^"]+"/, "");
if (strip(before) !== strip(after)) fail("intros.json was stale: build.mjs changed it. Commit the new file.");
const S = JSON.parse(after).scenes;

// 2. second count
const walk = (dir, out = []) => { for (const f of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, f.name); if (f.isDirectory()) walk(p, out); else out.push(p); } return out; };
const has = (key, i, text) => { if (!S[key].facts[i].includes(String(text))) fail(`${key} fact ${i + 1} should contain "${text}": ${S[key].facts[i]}`); };
{
  const files = fs.readdirSync(R("src/nutrients/data")).filter((f) => f.endsWith(".json") && f !== "index.json");
  const cards = files.map((f) => J(`src/nutrients/data/${f}`));
  has("/nutrients", 0, files.length);
  has("/nutrients", 1, cards.filter((c) => c.group === "vitamins").length);
  has("/nutrients", 2, cards.filter((c) => c.group === "minerals").length);
  has("/nutrients", 3, cards.filter((c) => c.status === "essential").length);
  if (S["/nutrients"].actors.length !== files.length) fail("/nutrients: one bead per card file expected");
  const arts = fs.readdirSync(R("src/articles/content")).filter((f) => f.endsWith(".json"));
  has("/articles", 0, arts.length);
  const games = (fs.readFileSync(R("src/play/registry.js"), "utf8").match(/load: lazy\(/g) || []).length;
  has("/play", 0, games);
  const routes = ["routes-us.js", "routes-uk-in.js", "routes-world.js"].reduce((n, f) => n + (fs.readFileSync(R(`src/certified/${f}`), "utf8").match(/\bcountry: "/g) || []).length, 0);
  has("/certified", 1, routes);
  has("/active", 0, J("src/active/missions.json").missions.length);
  has("/foods", 0, fs.readdirSync(R("src/foods/data")).filter((f) => f.endsWith(".json")).length);
}

// 3. shape
for (const [k, s] of Object.entries(S)) {
  if (!s.title || !s.short || !s.choreo) fail(`${k}: title, short and choreo are required`);
  if (s.facts.length < 2 || s.facts.length > 4) fail(`${k}: ${s.facts.length} facts (2 to 4 wanted)`);
  for (const f of s.facts) if (!f || f.length > 120) fail(`${k}: fact missing or over 120 characters: ${f}`);
  if (!s.actors.length) fail(`${k}: no actors`);
  if (s.choreo === "plate" && s.zones?.reduce((n, z) => n + z.a1 - z.a0, 0) !== 360) fail(`${k}: plate sections do not add to 360 degrees`);
}

// 4. tour selectors
const { PAGE, SHARED } = await import(pathToFileURL(R("src/tabintro/tours.js")).href);
const src = walk(R("src")).filter((f) => /\.(jsx?|css)$/.test(f) && !f.includes(`${path.sep}tabintro${path.sep}`)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
const { KEYS } = { KEYS: [...Object.keys(S), "/nutrients/:id", "/articles/:slug", "/foods/:id", "/certified/track/:id", "/certified/:route"] };
for (const [key, stops] of [["shared", SHARED], ...Object.entries(PAGE)]) {
  if (key !== "shared" && !KEYS.includes(key)) fail(`tour for ${key}: no such intro key`);
  for (const [sel, title, text] of stops) {
    if (!title || !text || text.length > 110) fail(`tour ${key} "${title}": text missing or over 110 characters`);
    for (const cls of sel.match(/\.[a-z][\w-]*/g) || []) if (!new RegExp(`\\b${cls.slice(1)}\\b`).test(src)) fail(`tour ${key}: class ${cls} not found in src/`);
  }
}

// 5. words
const banned = /\b(clean eating|cheat|detox|guilt[- ]free|calorie|streak|before and after)\b/i;
const texts = [...Object.values(S).flatMap((s) => [s.title, s.kicker, s.short, ...s.facts]), ...[...SHARED, ...Object.values(PAGE).flat()].flatMap(([, a, b]) => [a, b])];
for (const t of texts) if (banned.test(t || "") && !/no (ranking, no )?streaks/i.test(t)) fail(`banned word in: ${t}`);

if (bad.length) { console.log(bad.join("\n")); console.log(`tabintro check: ${bad.length} problem(s)`); process.exit(1); }
console.log(`tabintro check: ok (${Object.keys(S).length} scenes, ${Object.values(PAGE).flat().length + SHARED.length} tour stops)`);
