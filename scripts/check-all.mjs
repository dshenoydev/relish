// Run every repo check, one PASS/FAIL line each; print the full log only for failures.
//   npm run check:all            all checks, build included
//   npm run check:all -- --fast  skip the build and the pre-render check
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const fast = process.argv.includes("--fast");

const CHECKS = [
  ["active", "npm run test:active"],
  ["shop", "node scripts/shop/test-shop.mjs"],
  ["builder", "npm run test:builder"],
  ["planner", "node scripts/atlas/test-planner.mjs"],
  ["articles", "node scripts/articles/check-articles.mjs"],
  ["recommend", "node scripts/articles/test-recommend.mjs"],
  ["glossary", "node scripts/glossary/check-glossary.mjs"],
  ["glossary-static", "node scripts/glossary/compare-engine.mjs --static-only --static=dist"],
  ["music", "node scripts/music/check-music.mjs"],
  ["play", "node scripts/play/check-play.mjs"],
  ["worlds", "node scripts/ui/check-worlds.mjs"],
  ["story-copy", "node scripts/story/check-copy.mjs"],
  ["you-plan", "node scripts/you/test-plan.mjs"],
  ["from-scratch", "node scripts/play/test-from-scratch.mjs"],
  ["cert-hour", "node scripts/certified/test-hour.mjs"],
  ["cert-field", "node scripts/certified/check-field.mjs"],
  ["unlearn", "node scripts/articles/test-unlearn.mjs"],
  ["insight-share", "node scripts/insights/test-share.mjs"],
  ["deep-split", "node scripts/nutrients/test-split-long.mjs"],
  ["cert-practice", "node scripts/certified/test-practice.mjs"],
  ["dishes", "node scripts/articles/test-dishes.mjs"],
  ["cert-counts", "node scripts/certified/check-counts.mjs"],
  ["cookalong", "node scripts/articles/test-cookalong.mjs"],
  ["looks", "node scripts/looks/check-looks.mjs"],
  ["simulate", "node scripts/simulate/test-sim.mjs"],
  ["simulate2", "node scripts/simulate/test-sims2.mjs"],
  ["simulate3", "node scripts/simulate/test-sims3.mjs"],
  ["cert-firststep", "node scripts/certified/test-firststep.mjs"],
  ["closest-recipe", "node scripts/search/check-closest-recipe.mjs"],
  ["page-style", "node scripts/articles/check-page-style.mjs"],
  ["source-card", "node scripts/sources/test-source-card.mjs"],
  ["backdrop", "node scripts/first/check-backdrop.mjs"],
  ["servings", "node scripts/plate/test-servings.mjs"],
  ["graph", "node scripts/graph/check-graph.mjs"],
  ["research", "node scripts/research/check-index.mjs"],
  ...(fast ? [] : [["build", "npm run build"], ["prerender", "node scripts/seo/check-prerender.mjs"]]),
];

function run(cmd) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const child = spawn(cmd, { cwd: root, shell: true });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => resolve({ code, out, s: ((Date.now() - t0) / 1000).toFixed(1) }));
  });
}

const failed = [];
for (const [name, cmd] of CHECKS) {
  const r = await run(cmd);
  console.log(`${r.code === 0 ? "PASS" : "FAIL"}  ${name.padEnd(13)} ${r.s}s`);
  if (r.code !== 0) failed.push({ name, cmd, out: r.out });
}
for (const f of failed) {
  console.log(`\n===== ${f.name} (${f.cmd}) =====\n${f.out.trimEnd()}`);
}
console.log(`\n${CHECKS.length - failed.length}/${CHECKS.length} passed`);
process.exit(failed.length ? 1 : 0);
