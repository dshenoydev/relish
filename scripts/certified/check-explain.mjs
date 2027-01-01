// Check src/certified/atlas/explain.js: every credential on the compare page is either explained with a source link
// (a sources.js key that the credential's own record cites, with an https URL) or marked "Not explained yet".
// An explanation with no link, an unknown link, a link the record does not cite, or over 80 words fails. Exits 1 on any problem.
// Run: node scripts/certified/check-explain.mjs
import { ROUTES, SOURCES } from "../../src/certified/routes.js";
import { EXPLAIN, NOT_YET } from "../../src/certified/atlas/explain.js";

const errors = [];

// every source key a record cites (quotes, links, cost lines), found by walking the record
const citedBy = (route) => {
  const keys = new Set();
  const walk = (x) => {
    if (Array.isArray(x)) {
      if (x.length === 2 && typeof x[0] === "string" && SOURCES[x[0]] && typeof x[1] === "string") keys.add(x[0]);
      if (x.length === 3 && typeof x[2] === "string" && SOURCES[x[2]]) keys.add(x[2]); // cost line [label, value, key]
      x.forEach(walk);
    } else if (x && typeof x === "object") {
      if (typeof x.link === "string") keys.add(x.link);
      for (const k of Object.keys(x)) walk(x[k]);
    }
  };
  walk(route);
  return keys;
};

const routeIds = new Set(ROUTES.map((r) => r.id));
for (const id of Object.keys(EXPLAIN)) if (!routeIds.has(id)) errors.push(`EXPLAIN ${id}: no credential with this id`);

for (const r of ROUTES) {
  const at = `${r.id}`;
  const e = EXPLAIN[r.id];
  if (!e) { errors.push(`${at}: no entry in explain.js (needs an explanation with a source, or "${NOT_YET}")`); continue; }
  const hasText = typeof e.text === "string" && e.text.trim() !== "";
  if (!hasText) {
    if (e.text !== null && e.text !== undefined && e.text !== "") errors.push(`${at}: text must be a non-empty string or null`);
    if (e.note !== NOT_YET) errors.push(`${at}: no explanation, so note must read exactly "${NOT_YET}"`);
    continue;
  }
  if (e.note) errors.push(`${at}: has an explanation, so it must not carry a note`);
  if (/Not explained yet/i.test(e.text)) errors.push(`${at}: explanation text contains the "Not explained yet" marker`);
  const words = e.text.trim().split(/\s+/).length;
  if (words > 80) errors.push(`${at}: explanation is ${words} words (limit 80)`);
  if (typeof e.src !== "string" || !SOURCES[e.src]) { errors.push(`${at}: explanation has no source link (src ${JSON.stringify(e.src)} is not in sources.js)`); continue; }
  let url = null;
  try { url = new URL(SOURCES[e.src][2]); } catch { /* reported below */ }
  if (!url || url.protocol !== "https:") errors.push(`${at}: source ${e.src} does not have an https link`);
  if (!citedBy(r).has(e.src)) errors.push(`${at}: source ${e.src} is not cited by this credential's record`);
}

if (errors.length) {
  console.error(`check-explain: ${errors.length} problem(s)`);
  for (const m of errors) console.error(`  - ${m}`);
  process.exit(1);
}
const explained = ROUTES.filter((r) => EXPLAIN[r.id]?.text).length;
console.log(`check-explain: ok. ${ROUTES.length} credentials: ${explained} explained with a source link, ${ROUTES.length - explained} marked "${NOT_YET}".`);
