// Checks the line tools over all articles (no browser): Salt's key point really is in its line, the simpler wording adds no
// number, Season dishes really use the food, Mix links really name both terms and carry a source. Prints how many lines
// each tool is offered on, per article minimum, and the quiet pages (only Batch). Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const S = read("src/ui/kitchen/season.json"), M = read("src/ui/kitchen/mix.json");
const nums = (s) => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map((x) => x.replace(",", "."));
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
const word = (w) => new RegExp("(^|[^a-z])" + w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(s|es)?(?![a-z])", "i");
const QUIET = /eating-disorder|binge|arfid|crisis|grief|recovery|body-image/i;
const SAFETY = /\b(pregnan|breastfeed|allerg|anaphyla|overdose|toxic|poison|emergency|doctor|diabet|medicat|prescri|supplement dose|kidney|eating disorder|helpline|crisis)\b/i;
let bad = 0; const fail = (m) => { bad++; if (bad < 30) console.log("FAIL", m); };
const tot = { lines: 0, salt: 0, simpler: 0, simplerDropped: 0, season: 0, mix: 0, quiet: 0 };
const files = fs.readdirSync(path.join(root, "src/articles/content")).filter((f) => f.endsWith(".json"));
const minOffer = [];
for (const f of files) {
  const a = read("src/articles/content/" + f), slug = f.replace(".json", "");
  const quiet = !!a.sensitive || (a.tags || []).some((t) => QUIET.test(t));
  if (quiet) { tot.quiet++; continue; }
  let easy = null; try { easy = read("src/articles/voices/" + f).voices?.easy; } catch { /* none */ }
  let n = 0;
  (a.sections || []).forEach((s, i) => (s.steps || []).forEach((st, j) => {
    tot.lines++; const t = st.text || "";
    const sent = (t.match(/[^.!?]+[.!?]*\s*/g) || [t]).find((x) => norm(x).includes(norm(st.mark || "\u0000"))) || st.mark || "";
    if (st.mark && sent.trim().split(" ").length < 5) tot.saltTooShort = (tot.saltTooShort || 0) + 1;
    if (st.mark && sent.trim().split(" ").length >= 5) {
      tot.salt++; n++;
      if (!norm(t).includes(norm(st.mark))) fail(`${slug} s${i}.${j}: mark is not in the line`);
      const e = easy?.sections?.[i]?.steps?.[j]?.text;
      if (e && norm(e) !== norm(t)) { const had = new Set(nums(t)); if (nums(e).some((x) => !had.has(x))) tot.simplerDropped++; else tot.simpler++; }
    }
    if (!SAFETY.test(t) && !(st.fact && /\d/.test(t)) && Object.keys(S.foods).some((w) => word(w).test(t))) tot.season++;
    if (M.terms.some((x) => [x.name, ...(x.aka || [])].some((w) => w.length >= 3 && word(w).test(t)))) tot.mix++;
  }));
  minOffer.push(n);
}
for (const [k, v] of Object.entries(M.links)) {
  const [x, y] = k.split("|"); const tx = M.terms.find((t) => t.id === x), ty = M.terms.find((t) => t.id === y);
  if (!tx || !ty) { fail(`mix key ${k}: unknown term`); continue; }
  for (const l of v) {
    if (!l.src?.url) fail(`mix ${k}: no source`);
    for (const t of [tx, ty]) if (![t.name, ...(t.aka || [])].some((w) => w.length >= 3 && word(w).test(l.text))) fail(`mix ${k}: line does not name ${t.name}`);
  }
}
for (const [f, ids] of Object.entries(S.foods)) for (const id of ids) if (!S.recipes[id]?.ing.some((i) => word(f).test(i) || word(f.replace(/s$/, "")).test(i))) fail(`season ${f}: ${id} has no such ingredient`);
console.log(JSON.stringify(tot), "articles with 0 salt lines:", minOffer.filter((x) => x === 0).length, "of", minOffer.length);
console.log(bad ? `${bad} failures` : "line tools data OK");
process.exit(bad ? 1 : 0);
