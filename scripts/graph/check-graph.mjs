#!/usr/bin/env node
// Checks src/graph/graph.json (built by scripts/graph/build-graph.mjs):
//   every node has id, a known type, a label, and a path that matches a <Route path> in src/App.jsx
//   (query string and #hash ignored; ":param" segments match one segment)
//   every edge has a, b, kind and a non-empty `why` starting "from:", and both ends are nodes (no orphan edges)
//   no duplicate node ids
// Exits 1 on any problem.   node scripts/graph/check-graph.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const g = JSON.parse(fs.readFileSync(path.join(ROOT, "src/graph/graph.json"), "utf8"));
const app = fs.readFileSync(path.join(ROOT, "src/App.jsx"), "utf8");

const patterns = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== "*");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const routes = patterns.map((p) => ({ p, re: new RegExp("^" + p.split("/").map((seg) => (seg.startsWith(":") ? "[^/]+" : esc(seg))).join("/") + "/?$") }));

const TYPES = new Set(["nutrient", "food", "condition", "article"]);
const errs = [];
const ids = new Set();
for (const n of g.nodes || []) {
  if (!n.id) { errs.push(`node without id: ${JSON.stringify(n)}`); continue; }
  if (ids.has(n.id)) errs.push(`duplicate node id ${n.id}`);
  ids.add(n.id);
  if (!TYPES.has(n.type)) errs.push(`${n.id}: unknown type ${n.type}`);
  if (!n.label || typeof n.label !== "string") errs.push(`${n.id}: no label`);
  const bare = String(n.path || "").split(/[?#]/)[0];
  if (!bare.startsWith("/")) errs.push(`${n.id}: no path`);
  else if (!routes.some((r) => r.re.test(bare))) errs.push(`${n.id}: path ${n.path} matches no route in src/App.jsx`);
}
const kinds = {};
for (const e of g.edges || []) {
  const tag = `${e.a} -> ${e.b}`;
  if (!e.why || typeof e.why !== "string" || !e.why.startsWith("from:")) errs.push(`edge ${tag}: no "why" (must start "from:")`);
  if (!e.kind) errs.push(`edge ${tag}: no kind`);
  if (!ids.has(e.a)) errs.push(`edge ${tag}: orphan end ${e.a}`);
  if (!ids.has(e.b)) errs.push(`edge ${tag}: orphan end ${e.b}`);
  kinds[e.kind] = (kinds[e.kind] || 0) + 1;
}
console.log(`${ids.size} nodes, ${(g.edges || []).length} edges, ${routes.length} route patterns read from src/App.jsx`);
console.log("edges by kind:", kinds);
if (errs.length) {
  console.error(`${errs.length} problem(s):`);
  for (const x of errs.slice(0, 50)) console.error("  " + x);
  process.exit(1);
}
console.log("check-graph: OK");
