#!/usr/bin/env node
// 3D plate checks that need no browser: every food has a look, and more grams is never smaller.
//   node scripts/plate/test-plate3d.mjs
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const B = path.join(ROOT, "src/plate/build");
const { lookOf, sizeOf, crowd } = await import(pathToFileURL(path.join(B, "plate3d/look.js")).href);
const data = JSON.parse(fs.readFileSync(path.join(B, "foods.json"), "utf8"));
const foods = Array.isArray(data.foods) ? data.foods : Object.values(data.foods);
let fail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fail++; if (fail < 25) console.log("FAIL", m); } };
for (const f of foods) {
  const look = lookOf(f);
  ok(look && look.kind, `no look for ${f.k}`);
  let prev = { r: 0, h: 0 };
  for (const g of [1, 5, 20, 50, 100, 200, 400, 800, 1500]) {
    const s = sizeOf(look, g);
    ok(Number.isFinite(s.r) && Number.isFinite(s.h) && s.r > 0 && s.h > 0, `${f.k} ${g} g gives a bad size`);
    ok(s.r >= prev.r - 1e-9 && s.h >= prev.h * .93, `${f.k}: ${g} g is smaller than less`);
    ok(s.r <= .7, `${f.k}: ${g} g is wider than the plate (${s.r})`);
    prev = s;
  }
}
const c = crowd([.3, .3, .3, .3]); ok(c > 0 && c <= 1, "crowd stays between 0 and 1");
console.log(`${n} checks, ${fail} failed, ${foods.length} foods`);
process.exit(fail ? 1 : 0);
