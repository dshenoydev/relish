// Checks src/first/plan.js against flow.json: ids exist, 3 visible options at most, and NO suggested answer on a
// health, body, diet or family-health question. Usage: node scripts/start/check-first.mjs
import { readFileSync, existsSync } from "node:fs";
import { HEALTHY, SHOW, SUGGEST, SHORT, OBJECTS, CENTRE } from "../../src/first/plan.js";
const at = (p) => new URL("../../" + p, import.meta.url);
const flow = JSON.parse(readFileSync(at("src/start/flow.json"), "utf8"));
const ids = new Set(flow.reasons.flatMap((r) => [r.id, ...r.hard.map((h) => h.id)]));
const errs = [];
if (SHOW.reasons.length > 3 || SHOW.hard > 3) errs.push("more than 3 options visible at first");
for (const id of [...SHOW.reasons, ...Object.values(SUGGEST), ...Object.keys(SHORT)]) if (!ids.has(id)) errs.push("unknown id " + id);
for (const [k, v] of Object.entries(SUGGEST)) if (HEALTHY.includes(k) || HEALTHY.includes(v)) errs.push(`suggested answer on a health question: ${k} -> ${v}`);
for (const r of flow.reasons) if (!r.hidden && r.id !== "everyday" && !HEALTHY.includes(r.id)) errs.push("reason missing from HEALTHY: " + r.id);
for (const o of new Set([...Object.values(OBJECTS).flat(), ...Object.values(CENTRE)])) if (!existsSync(at(`public/tour/${o}.webp`))) errs.push("missing object " + o);
console.log(errs.length ? errs.join("\n") : "first visit ok"); process.exit(errs.length ? 1 : 0);
