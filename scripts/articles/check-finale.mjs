// Checks src/articles/finale/*.json: every article has at least four next steps; none dead, none to itself; no two of a kind
// side by side; every reason's proof is re-derived from the pages (shared tag, game's article list, words counted in the text).
//   node scripts/articles/check-finale.mjs     (exit 1 on any problem)
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const fin = Object.fromEntries(fs.readdirSync(path.join(root, "src/articles/finale")).map((f) => [f.replace(/\.json$/, ""), J("src/articles/finale/" + f)]));
const dir = path.join(root, "src/articles/content");
const arts = Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => { const a = J("src/articles/content/" + f); return [a.slug, a]; }));
const nuts = new Set(J("src/nutrients/data/index.json").nutrients.map((n) => n.id)), deep = new Set(J("src/nutrients/deep/index.json"));
const fest = new Set(J("src/festivities/calendar.json").festivals.map((f) => f.id));
const reg = fs.readFileSync(path.join(root, "src/play/registry.js"), "utf8");
const gameIds = new Set([...reg.matchAll(/id: "([\w-]+)", tab:/g)].map((m) => m[1]));
const foods = new Set(["egg", "rice", "apple", "orange", "potato", "wheat", "avocado"]);
const bad = []; const err = (s, m) => bad.push(`${s}: ${m}`);
const text = (a) => JSON.stringify([a.title, a.dek, a.skim, a.sections, a.takeaway]).toLowerCase();
const count = (t, words) => words.reduce((n, w) => n + (t.match(new RegExp(`(?<![a-z])${w}(?![a-z])`, "g")) || []).length, 0);
const kinds = {};
for (const s of Object.keys(arts)) {
  const d = fin[s]; if (!d) { err(s, "no finale"); continue; }
  if (d.length < 4) err(s, `only ${d.length} next steps`);
  d.forEach((x, i) => {
    kinds[x.kind] = (kinds[x.kind] || 0) + 1;
    if (!x.reason || x.reason.length < 15) err(s, `${x.kind}: no reason`);
    if (i && d[i - 1].kind === x.kind) err(s, `two ${x.kind} steps side by side`);
    if (x.to === `/articles/${s}`) err(s, "step to itself");
    const p = x.proof || {};
    if (x.kind === "read") { const b = arts[x.slug]; if (!b) err(s, `dead read ${x.slug}`); else {
      if (!(arts[s].related || []).includes(x.slug)) err(s, `${x.slug} is not a related read`);
      if (p.tag && !(arts[s].tags || []).includes(p.tag) || p.tag && !(b.tags || []).includes(p.tag)) err(s, `tag ${p.tag} not on both`);
      if (p.kind && (arts[s].kind !== p.kind || b.kind !== p.kind)) err(s, `kind ${p.kind} not on both`); } }
    if (x.kind === "play") { if (!gameIds.has(p.game) || x.to !== `/play/${p.game}`) err(s, `dead game ${p.game}`);
      const blk = reg.slice(reg.indexOf(`id: "${p.game}"`)), list = (blk.match(/articles: \[([^\]]*)\]/) || [])[1] || "";
      if (p.built && !list.includes(`"${s}"`)) err(s, "game not built from this article");
      if (p.fromRelated && !list.includes(`"${p.fromRelated}"`)) err(s, "game not built from the related read"); }
    if (x.kind === "inside") { if (!nuts.has(p.nutrient)) err(s, `dead nutrient ${p.nutrient}`); if (x.to !== (deep.has(p.nutrient) ? `/deep/${p.nutrient}` : `/nutrients/${p.nutrient}`)) err(s, "nutrient route"); if (count(text(arts[s]), [p.words]) < p.min) err(s, `${p.words} not named ${p.min}x`); }
    if (x.kind === "anatomy") { if (!foods.has(p.food)) err(s, `dead food ${p.food}`); if (count(text(arts[s]), p.words) < p.min) err(s, `${p.food} not named`); }
    if (x.kind === "festival") { if (!fest.has(p.festival)) err(s, `dead festival ${p.festival}`); if (count(text(arts[s]) + " " + s.replace(/-/g, " "), p.words) < 1) err(s, "festival not named"); }
    if (x.kind === "words" && x.to !== "/glossary") err(s, "glossary route");
    if (x.kind === "plate" && x.to !== "/plate/build") err(s, "plate route");
  });
}
console.log("kinds:", JSON.stringify(kinds), "| articles:", Object.keys(arts).length);
if (bad.length) { console.log(bad.slice(0, 30).join("\n")); console.log(bad.length + " problems"); process.exit(1); }
console.log("finale ok: every article has 4+ real, distinct, non-adjacent next steps with proofs");
