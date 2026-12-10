#!/usr/bin/env node
// Copies the slices of the atlas data the arcade uses into src/play/data/, so /play does not pull the whole atlas-data
// chunk (vite.config.js puts every src/atlas/data/*.json there). Nothing is edited: rows are copied as they are.
//   node scripts/play/build-play-data.mjs          write the extracts
//   node scripts/play/build-play-data.mjs --check  fail if an extract is out of date with the atlas
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const check = process.argv.includes("--check");

const images = read("src/atlas/data/images.json");
const kitchen = read("src/atlas/data/kitchen.json");
const myths = read("src/atlas/data/myths.json");
const planner = read("src/atlas/data/planner.json");
// reference intakes (US DRIs as tabulated by NIH ODS) for From Scratch's orders: two adult columns and their refs
const rdaRefs = new Set(planner.rda.refs);

// myths: everyday beliefs only (no stated harm beyond displacing food); the game picks its pool from these
const mythRows = myths.myths.filter((m) => m.harm === "none" || m.harm === "displaces-food");
const mythRefs = new Set(mythRows.flatMap((m) => m.refs || []));

// images: only the keys the arcade names as a string literal somewhere in src/play (registry photos, kit/photos.js,
// photoCredits([...]) calls), so the hub chunk stays small. From Scratch's engine and voice parser are skipped: they name
// food keys ("apple", "salmon"…) as data, never photos.
const NO_PHOTOS = new Set(["scratchEngine.js", "scratchVoice.js"]);
const playSrc = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "data") walk(p); } else if (/\.(jsx?|mjs)$/.test(e.name) && !NO_PHOTOS.has(e.name)) playSrc.push(fs.readFileSync(p, "utf8")); } };
walk(path.join(root, "src/play"));
const all = playSrc.join("\n");
const usedImages = Object.fromEntries(Object.entries(images).filter(([k]) => all.includes(JSON.stringify(k))));

const out = {
  "src/play/data/atlas-images.json": { _from: "src/atlas/data/images.json", images: usedImages },
  "src/play/data/atlas-kitchen.json": { _from: "src/atlas/data/kitchen.json", pantry: kitchen.pantry.map(({ id, name, kind, why, keeps, refs }) => ({ id, name, kind, why, keeps, refs })),
    storage: kitchen.storage.map(({ id, title, numbers, refs }) => ({ id, title, numbers, refs })), refs: kitchen.refs },
  "src/play/data/atlas-myths.json": { _from: "src/atlas/data/myths.json", categories: myths.categories, myths: mythRows,
    refs: myths.refs.filter((r) => mythRefs.has(r.id)) },
  "src/play/data/atlas-rda.json": { _from: "src/atlas/data/planner.json", female_19_50: planner.rda.female_19_50, male_19_50: planner.rda.male_19_50,
    notes: planner.rda.notes, refs: planner.refs.filter((r) => rdaRefs.has(r.id)).map(({ id, title, publisher, url }) => ({ id, title, publisher, url })) },
};

let stale = 0;
for (const [p, data] of Object.entries(out)) {
  const text = JSON.stringify(data, null, 1) + "\n";
  const file = path.join(root, p);
  if (check) {
    const cur = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    if (cur !== text) { console.error(`stale: ${p} (run node scripts/play/build-play-data.mjs)`); stale++; }
  } else {
    fs.writeFileSync(file, text);
    console.log(`wrote ${p} (${(text.length / 1024).toFixed(1)} KB)`);
  }
}
if (stale) process.exit(1);
if (check) console.log("play data extracts are current");
