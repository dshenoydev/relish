// Render check of every route at 390 and 1280 in both looks (Amit, 2026-12-15): runs phone-shots once per
// width and look, then lists what sticks out, overlaps or fails to render. First-visit layers are folded (?tour=0&intros=0
// for a "returning" pass, ?intros=1 for a "first visit" pass).
//   node scripts/alive/audit-all.mjs --base http://localhost:4173 --out C:/Temp/relish/audit
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const base = opt("--base", "http://localhost:4173"), out = opt("--out", "C:/Temp/relish/audit"), intros = opt("--intros", "0");
const R = ["/", "/v2-home", "/article", "/creator", "/lean", "/strength", "/longevity", "/welcome", "/diya", "/demo/chat", "/start", "/icons", "/kitchen", "/nutrients", "/nutrients#minerals", "/nutrients#macros", "/nutrients#bioactives", "/nutrients/iron", "/nutrients/vitamin-c", "/nutrients/omega-3-epa", "/plate", "/plate/build", "/foods", "/foods/orange", "/atlas", "/articles", "/articles/sleep-more-eat-less", "/articles/journey-of-dal-chawal", "/for", "/for/lifters", "/play", "/play/thali-match", "/you", "/glossary", "/account", "/privacy", "/body", "/active", "/story"];
const rows = [];
for (const [w, h] of [[390, 844], [1280, 800]]) for (const world of ["cozy", "real"]) {
  const dir = `${out}/${w}-${world}`;
  const routes = R.map((r) => { const [p, x] = r.split("#"); return `${p}?tour=0&boot=0&start=0&intros=${intros}${x ? "#" + x : ""}`; });
  const r = spawnSync(process.execPath, ["scripts/ui/phone-shots.mjs", "--base", base, "--out", dir, "--width", w, "--height", h, "--world", world, "--wait", "2600", "--max", "3600", ...routes], { encoding: "utf8", maxBuffer: 1e9 });
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(`${dir}/audit.txt`, r.stdout + "\n" + r.stderr);
  rows.push(`${dir}: exit ${r.status}, ${r.stdout.length} chars`);
}
console.log(rows.join("\n"));
