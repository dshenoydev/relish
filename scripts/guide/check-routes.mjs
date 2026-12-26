// Route coverage for the reading guide: every route in src/App.jsx must resolve to a steps file (target: none missing).
//   node scripts/guide/check-routes.mjs            (exit 1 if any route has no steps)
// Parameterised routes are tried with a sample value; the sample must be a real page (see SAMPLES).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { stepsKey } = await import(pathToFileURL(path.join(root, "src/guide/steps-key.js")).href);

const SAMPLES = {
  slug: "first-time-cook", id: null, route: "exam-facts", track: "nestle",
};
// per-route sample values for :params (by route pattern)
function sampleFor(route) {
  if (route.startsWith("/articles/")) return route.replace(/:slug/, SAMPLES.slug);
  if (route.startsWith("/nutrients/")) return route.replace(/:id/, "iron");
  if (route.startsWith("/foods/")) return route.replace(/:id/, "egg");
  if (route.startsWith("/play/")) return route.replace(/:id/, "thali-match");
  if (route.startsWith("/deep/")) return route.replace(/:id/, "iron");
  if (route.startsWith("/for/")) return route.replace(/:id/, "students");
  if (route.startsWith("/festivities/")) return route.replace(/:id/, "christmas");
  if (route.startsWith("/certified/track/")) return route.replace(/:track/, SAMPLES.track);
  if (route.startsWith("/certified/") && route.includes(":route")) return route.replace(/:route/, SAMPLES.route);
  return route;
}

const app = fs.readFileSync(path.join(root, "src/App.jsx"), "utf8");
// a route that only redirects (<Navigate>) is not a page of its own: the guide follows the redirect's target
const redirects = new Set([...app.matchAll(/path="([^"]+)"[^\n]*<Navigate/g)].map((m) => m[1]));
const routes = [...new Set([...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]))].filter((r) => r !== "*" && !redirects.has(r));
const dirs = { articles: "steps/articles", nutrients: "steps/nutrients", pages: "steps/pages" };

const missing = [];
const rows = [];
for (const r of routes) {
  const sample = sampleFor(r);
  const [dir, name] = stepsKey(sample);
  const file = path.join(root, "src/guide", dirs[dir], `${name}.json`);
  const ok = fs.existsSync(file);
  rows.push(`${ok ? "ok     " : "MISSING"} ${r.padEnd(28)} -> ${dir}/${name}`);
  if (!ok) missing.push(r);
}
console.log(rows.join("\n"));
console.log(`\n${routes.length} routes; ${missing.length} with no steps${missing.length ? ": " + missing.join(", ") : ""}`);
process.exit(missing.length ? 1 : 0);
