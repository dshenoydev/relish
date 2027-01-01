// Validates src/active/missions.json (docs/active-mode-plan.md). Exits 1 on any error.
//   node scripts/active/check-active.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BANDS, KITCHENS, EQUIPMENT, MINUTES, MOVES, KINDS } from "../../src/active/core/schema.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const data = read("src/active/missions.json");
const slugs = new Set(read("src/articles/catalog.json").map((a) => a.slug));

const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;
const WHERE = ["any", "home", "dorm", "school", "work", "outside"];
const MOBILITY = ["any", "standing", "walking"];
const BANNED = ["streak", "burn", "burning", "clean eating", "cheat", "guilt", "detox", "earn your", "punish", "fat-burning", "toned", "skinny"];
const KEYS = ["id", "title", "cozy", "how", "kind", "bands", "where", "kitchen", "equipment", "minutes", "cost", "mobility", "moves", "food", "lying", "article", "source"];
const banRe = new RegExp(`\\b(${BANNED.map((w) => w.replace(/[-]/g, "\\-")).join("|")})`, "i");
const isSubset = (v, list) => Array.isArray(v) && v.every((x) => list.includes(x)) && new Set(v).size === v.length;

if (!data || typeof data._readme !== "string" || !Array.isArray(data.missions)) {
  console.error("active: missions.json must be { _readme, missions: [] }");
  process.exit(1);
}
const M = data.missions;
const seen = new Set();
for (const [i, m] of M.entries()) {
  const id = m?.id || `#${i}`;
  if (!m || typeof m !== "object") { err(id, "not an object"); continue; }
  for (const k of Object.keys(m)) if (!KEYS.includes(k)) err(id, `unknown key ${k}`);
  if (!ID_RE.test(m.id || "")) err(id, "bad id");
  if (seen.has(m.id)) err(id, "duplicate id");
  seen.add(m.id);
  if (typeof m.title !== "string" || !m.title.trim() || m.title.length > 60) err(id, "title missing or > 60 chars");
  if (m.cozy !== undefined && (typeof m.cozy !== "string" || !m.cozy.trim() || m.cozy.length > 60)) err(id, "cozy must be a string ≤ 60 chars");
  if (typeof m.how !== "string" || m.how.length < 10 || m.how.length > 200) err(id, "how must be one sentence (10..200 chars)");
  else if ((m.how.match(/[.!?](\s|$)/g) || []).length > 1) err(id, "how must be one sentence");
  if (!KINDS.includes(m.kind)) err(id, `bad kind ${m.kind}`);
  if (!isSubset(m.bands, BANDS) || !m.bands.length) err(id, "bands must be a non-empty subset of BANDS");
  if (!WHERE.includes(m.where)) err(id, `bad where ${m.where}`);
  if (!KITCHENS.includes(m.kitchen)) err(id, `bad kitchen ${m.kitchen}`);
  if (!isSubset(m.equipment, EQUIPMENT)) err(id, "equipment must be a subset of EQUIPMENT");
  if (!MINUTES.includes(m.minutes)) err(id, `bad minutes ${m.minutes}`);
  if (![0, 1, 2].includes(m.cost)) err(id, `bad cost ${m.cost}`);
  if (!MOBILITY.includes(m.mobility)) err(id, `bad mobility ${m.mobility}`);
  if (!isSubset(m.moves, MOVES)) err(id, "moves must be a subset of MOVES");
  if (typeof m.food !== "boolean") err(id, "food must be boolean");
  if (typeof m.lying !== "boolean") err(id, "lying must be boolean");
  if (m.article !== null && !slugs.has(m.article)) err(id, `article ${m.article} not in catalog.json`);
  if (m.source !== null) err(id, "source must be null (articles carry the sources)");
  if (!m.food && m.kitchen !== "none") err(id, "non-food missions need kitchen none");
  if (m.kind === "move" && m.food) err(id, "move missions are not food");
  // every string field, including the article slug, is checked for banned words
  for (const k of ["id", "title", "cozy", "how", "article"]) {
    const v = m[k];
    if (typeof v === "string") { const hit = v.replace(/-/g, " ").match(banRe) || v.match(banRe); if (hit) err(id, `banned word "${hit[1]}" in ${k}`); }
  }
  // no body numbers: calories, weight, steps targets
  const text = `${m.title} ${m.cozy || ""} ${m.how}`;
  if (/\b(calorie|calories|kcal|kg|kilos?|lbs?|pounds|steps|weigh|weight loss|bmi)\b/i.test(text)) err(id, "mentions bodies, calories, weight or steps");
}
if (banRe.test(data._readme.replace(/banned words?/gi, ""))) err("_readme", "banned word in _readme");

// coverage
const per = {}, perKind = {};
for (const b of BANDS) {
  const list = M.filter((m) => m.bands?.includes(b));
  per[b] = list.length;
  if (list.length < 16) err("coverage", `band ${b} has ${list.length} missions (need ≥ 16)`);
  for (const k of KINDS) {
    const c = list.filter((m) => m.kind === k).length;
    if (c < 2) err("coverage", `band ${b} has ${c} ${k} missions (need ≥ 2)`);
  }
}
for (const k of KINDS) perKind[k] = M.filter((m) => m.kind === k).length;
const lying = M.filter((m) => m.lying).length;
const edSafe = M.filter((m) => !m.food && ["kind", "sleep", "setup"].includes(m.kind)).length;
const noKitchenFood = M.filter((m) => m.food && m.kitchen === "none").length;
const seatedMove = M.filter((m) => m.kind === "move" && m.mobility === "any").length;
if (lying < 18) err("coverage", `${lying} lying missions (need ≥ 18)`);
if (edSafe < 12) err("coverage", `${edSafe} edSafe missions (need ≥ 12)`);
if (noKitchenFood < 10) err("coverage", `${noKitchenFood} no-kitchen food missions (need ≥ 10)`);
if (seatedMove < 6) err("coverage", `${seatedMove} seated-friendly move missions (need ≥ 6)`);

// weekly check-in: the rough-week script must say exactly what the sourced back-on-track article says
{
  const ci = await import(new URL("../../src/active/checkin.js", import.meta.url).href);
  const art = JSON.parse(fs.readFileSync(new URL("../../src/articles/content/" + ci.RESCUE + ".json", import.meta.url), "utf8"));
  if (JSON.stringify(ci.ROUGH_STEPS) !== JSON.stringify(art.skim)) err("checkin", "ROUGH_STEPS differ from back-on-track skim");
  if (ci.CARE_LINE !== art.careLine) err("checkin", "CARE_LINE differs from back-on-track careLine");
}

if (errors.length) {
  for (const e of errors) console.error("  " + e);
  console.error(`active: ${errors.length} error(s)`);
  process.exit(1);
}
console.log(`active ok: ${M.length} missions; ${BANDS.map((b) => `${b} ${per[b]}`).join(", ")}; ${KINDS.map((k) => `${k} ${perKind[k]}`).join(", ")}; lying ${lying}, edSafe ${edSafe}, no-kitchen food ${noKitchenFood}, seated move ${seatedMove}`);
