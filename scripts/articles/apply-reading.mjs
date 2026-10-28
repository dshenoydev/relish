// Merges a "reading" patch (beats, marks, skim lines) into an article without touching its words.
//   node scripts/articles/apply-reading.mjs <patch.json> [more patches…]
// Patch: { "slug": "...", "skim": ["…", "…", "…"], "sections": [ [ { "beats": ["…"], "mark": "…" }, … ], … ] }
// Each entry lines up with the article's sections and steps. A patch that would change a step's text is refused,
// then run scripts/articles/check-articles.mjs <slug> to validate the result.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
let bad = 0;
for (const p of process.argv.slice(2)) {
  const patch = JSON.parse(fs.readFileSync(p, "utf8"));
  const file = path.join(ROOT, "src/articles/content", `${patch.slug}.json`);
  if (!fs.existsSync(file)) { console.log(`SKIP ${p}: no article ${patch.slug}`); bad++; continue; }
  const a = JSON.parse(fs.readFileSync(file, "utf8"));
  const problems = [];
  if ((patch.sections || []).length !== a.sections.length) problems.push(`patch has ${patch.sections?.length} sections, article ${a.sections.length}`);
  else a.sections.forEach((s, i) => {
    const ps = patch.sections[i] || [];
    if (ps.length !== s.steps.length) { problems.push(`section ${i + 1}: patch ${ps.length} steps, article ${s.steps.length}`); return; }
    s.steps.forEach((st, j) => {
      const q = ps[j] || {};
      if (q.beats && norm(q.beats.join(" ")) !== norm(st.text)) problems.push(`section ${i + 1} step ${j + 1}: beats don't rebuild the text`);
      if (q.mark && !st.text.includes(q.mark)) problems.push(`section ${i + 1} step ${j + 1}: mark not in text`);
    });
  });
  if (problems.length) { console.log(`REFUSED ${patch.slug}:\n  ${problems.join("\n  ")}`); bad++; continue; }
  a.sections.forEach((s, i) => s.steps.forEach((st, j) => {
    const q = patch.sections[i][j] || {};
    if (q.beats) st.beats = q.beats;
    if (q.mark) st.mark = q.mark;
  }));
  if (Array.isArray(patch.skim)) a.skim = patch.skim;
  // keep `skim` next to `dek` so the file reads top to bottom
  const out = {};
  for (const [k, v] of Object.entries(a)) { if (k === "skim") continue; out[k] = v; if (k === "dek" && a.skim) out.skim = a.skim; }
  fs.writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`ok ${patch.slug}`);
}
process.exit(bad ? 1 : 0);
