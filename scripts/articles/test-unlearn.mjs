// Checks the "Unlearn it" shelf rule (src/articles/unlearn.js) against the catalog.
// Run: node scripts/articles/test-unlearn.mjs  (after build-catalog has written catalog.json / catalog-lite.json)
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const { unlearnShelf, isMythCheck } = await import(pathToFileURL(path.join(ROOT, "src/articles/unlearn.js")).href);

const CATALOG = read("src/articles/catalog.json");
const LITE = read("src/articles/catalog-lite.json");
const FULL = Object.fromEntries(CATALOG.map((a) => [a.slug, a]));
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

const picked = unlearnShelf(LITE);
ok(picked.length >= 8, `expected at least 8 myth checks, got ${picked.length}`);
ok(new Set(picked.map((a) => a.slug)).size === picked.length, "duplicate slugs on the shelf");

for (const a of picked) {
  const file = path.join(ROOT, "src/articles/content", `${a.slug}.json`);
  if (!fs.existsSync(file)) { fails.push(`${a.slug}: no src/articles/content/${a.slug}.json`); continue; }
  const c = JSON.parse(fs.readFileSync(file, "utf8"));
  ok(c.sensitive !== true, `${a.slug}: content is sensitive: true`);
  ok((FULL[a.slug]?.tags || []).includes("myths"), `${a.slug}: picked but not tagged "myths" (rule too loose)`);
}

// every non-sensitive "mind" myth check whose title is a question should be on the shelf (rule not too tight).
// Statement-titled ones ("Cravings aren't vitamin messages") are about a habit of mind, not one claim; listed, not failed.
const missed = [];
for (const a of CATALOG) {
  if (a.kind === "mind" && !a.sensitive && (a.tags || []).includes("myths") && !isMythCheck(a)) {
    if (/\?\s*$/.test(a.title || "")) fails.push(`${a.slug}: mind + myths + question title, but the rule misses it`);
    else missed.push(a.slug);
  }
}
if (missed.length) console.log(`test-unlearn: note, myth-tagged but not claim checks (left off the shelf): ${missed.join(", ")}`);

// the rule must behave the same on lite and full entries
for (const a of CATALOG) ok(isMythCheck(a) === isMythCheck(LITE.find((l) => l.slug === a.slug)), `${a.slug}: lite/full disagree`);

if (fails.length) {
  console.error(`test-unlearn: ${fails.length} failure(s)\n  ` + fails.join("\n  "));
  process.exit(1);
}
console.log(`test-unlearn: ok, ${picked.length} myth checks: ${picked.map((a) => a.slug).join(", ")}`);
