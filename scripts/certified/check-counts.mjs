// Check src/certified/atlas/counts.js: every holder count is an official, linked, dated figure.
// Each entry needs an https url, a positive integer count, an ISO asOf date, a publisher, a read date, a known method,
// and an id that matches a credential on /certified/compare. Exits 1 on any problem.
// Run: node scripts/certified/check-counts.mjs
import { COUNTS, SAME_REGISTER } from "../../src/certified/atlas/counts.js";
import { ROUTES } from "../../src/certified/routes.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const METHODS = new Set(["FULL", "PART", "SCAN"]);
const routeIds = new Set(ROUTES.map((r) => r.id));
const errors = [];
const seen = new Set();
const isDate = (s) => typeof s === "string" && ISO.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

if (!Array.isArray(COUNTS)) errors.push("COUNTS is not an array");
for (const [i, c] of (COUNTS || []).entries()) {
  const at = `COUNTS[${i}] (${c?.id ?? "no id"})`;
  if (!c || typeof c !== "object") { errors.push(`${at}: not an object`); continue; }
  if (!c.id || !routeIds.has(c.id)) errors.push(`${at}: id does not match a credential on the compare page`);
  if (seen.has(c.id)) errors.push(`${at}: duplicate id`);
  seen.add(c.id);
  if (typeof c.label !== "string" || !c.label.trim()) errors.push(`${at}: missing label`);
  if (!Number.isInteger(c.count) || c.count <= 0) errors.push(`${at}: count must be a positive integer, got ${JSON.stringify(c.count)}`);
  if (!isDate(c.asOf)) errors.push(`${at}: asOf must be a YYYY-MM-DD date string`);
  let url = null;
  try { url = new URL(c.url); } catch { /* reported below */ }
  if (!url || url.protocol !== "https:") errors.push(`${at}: url must be https, got ${JSON.stringify(c.url)}`);
  if (typeof c.url === "string" && /UNRESOLVED/i.test(c.url)) errors.push(`${at}: UNRESOLVED entries belong in the comments, not in COUNTS`);
  if (typeof c.publisher !== "string" || !c.publisher.trim()) errors.push(`${at}: missing publisher`);
  if (!isDate(c.read)) errors.push(`${at}: read must be a YYYY-MM-DD date string`);
  if (isDate(c.read) && isDate(c.asOf) && c.asOf > c.read) errors.push(`${at}: asOf ${c.asOf} is after the read date ${c.read}`);
  if (!METHODS.has(c.method)) errors.push(`${at}: method must be one of ${[...METHODS].join(", ")}`);
}
for (const [from, to] of Object.entries(SAME_REGISTER || {})) {
  if (!routeIds.has(from) || !routeIds.has(to)) errors.push(`SAME_REGISTER ${from} -> ${to}: unknown route id`);
  if (seen.has(from)) errors.push(`SAME_REGISTER ${from}: also has its own count`);
}

if (errors.length) {
  console.error(`check-counts: ${errors.length} problem(s)`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check-counts: ${COUNTS.length} official count(s) OK; ${routeIds.size - COUNTS.length - Object.keys(SAME_REGISTER || {}).length} credential(s) show "No official count published".`);
