// Checks src/articles/actions/data against the articles: one entry per plan step, known kinds and recipes, an aisle for
// every item, nothing to buy on a "do" step. Exit 1 on any problem.
import fs from "node:fs";
const root = new URL("../../src/articles/", import.meta.url);
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, root), "utf8"));
const actions = read("actions/data/actions.json"), aisles = read("actions/data/aisles.json");
const recipes = new Set(read("go/data/recipes.json").recipes.map((r) => r.id));
const errs = [];
for (const f of fs.readdirSync(new URL("content/", root)).filter((x) => x.endsWith(".json"))) {
  const a = read(`content/${f}`), e = actions[a.slug];
  if (!a.arc?.plan) continue;
  if (e?.length !== a.arc.plan.length) { errs.push(`${a.slug}: ${e?.length || 0} actions for ${a.arc.plan.length} plan steps`); continue; }
  e.forEach((x, i) => {
    const at = `${a.slug}.${i}`;
    if (!["swap", "shop", "cook", "do"].includes(x.kind)) errs.push(`${at}: kind ${x.kind}`);
    if (x.kind === "do" && (x.items || x.recipe)) errs.push(`${at}: a "do" step has items or a recipe`);
    for (const id of [].concat(x.recipe || [])) if (!recipes.has(id)) errs.push(`${at}: unknown recipe ${id}`);
    if (x.remind && x.remind.length > 60) errs.push(`${at}: reminder over 60 characters`);
    for (const it of x.items || []) if (!aisles[it]) errs.push(`${at}: no aisle for ${it}`);
  });
}
console.log(errs.length ? errs.join("\n") : `actions: ok (${Object.keys(actions).length} articles)`);
process.exit(errs.length ? 1 : 0);
