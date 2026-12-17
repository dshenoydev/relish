// Two data-driven dashboard sections: who was studied (research/sex-split.json + research/25-arc) and what the
// plate builder's pantry covers (scripts/plate/pantry-coverage.json). Markdown in, cards out, like curated/*.md.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const j = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const esc = (s) => String(s).replace(/\|/g, "/");

export function womenMd() {
  const S = Object.entries(j("research/sex-split.json")), n = (k) => S.filter(([, e]) => e.sex === k).length;
  const dir = path.join(ROOT, "research/25-arc"), arcs = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) : [];
  const men = S.filter(([, e]) => e.sex === "men only").sort((a, b) => b[1].cited_by.length - a[1].cited_by.length), lean = new Set(men.flatMap(([, e]) => e.cited_by));
  const rec = S.length - n("no pubmed record"), known = n("both") + n("women only") + n("men only");
  const st = {}; for (const a of arcs) if (a.women) st[a.women.status] = (st[a.women.status] || 0) + 1;
  const added = new Set(arcs.flatMap((a) => Object.values(a.refs || {}).map((r) => r.url)));
  const nofind = arcs.filter((a) => /didn.t find/i.test(a.women?.text || ""));
  return `Amit asked (16 Dec) for more studies in women, and a takeaway for women wherever a study tested men. This page counts who was studied behind every article.

### The count
Our articles cite **${S.length.toLocaleString("en")}** sources. PubMed, the US index of medical papers, has a record for ${rec}; ${known} of those show who was studied.

| Who was studied | Sources |
|---|---|
| Women and men | ${n("both")} |
| Women only | ${n("women only")} |
| Men only | ${n("men only")} |
| The record doesn't say | ${n("not stated")} |
| Not a study of people | ${n("not a human study")} |
| No PubMed record (guidelines, data pages, other fields) | ${n("no pubmed record")} |

**${lean.size} articles** cite at least one men-only study.

### How it was counted, and what would change the number
PubMed's indexers tag each study "Male", "Female" or both. Where there were no tags, the title and abstract were searched for words such as "women" or "men".

| Assumption | The other choice | What it would do |
|---|---|---|
| Both tags means women and men were studied | Ask for a fair share of women | More studies would count as mostly men. The tags cannot show the split |
| "Doesn't say" is kept apart | Count it as both sexes | ${n("not stated")} more would look balanced with no evidence for it |
| The indexers' tags are right | Check each by hand | At least one looks wrong: a hospital cafeteria trial is tagged "Male", though its abstract counts sales, not men |
| A PubMed record is needed | Read every page by hand | Some of the ${n("no pubmed record")} others are studies too |

Method: \`scripts/research/sex-split.py\`. Result: \`research/sex-split.json\`.

### What the articles now say
${arcs.length} of 302 articles have the new opening. ${Object.values(st).reduce((a, b) => a + b, 0)} carry a "For women" box: ${Object.entries(st).map(([k, v]) => `${v} ${k.replace("-", " ")}`).join(", ") || "none yet"}. Writing them added **${added.size}** new sources.

${nofind.length ? `In ${nofind.length} we looked and did not find a study in women, and the box says so. That means "not found in one or two PubMed searches", not "does not exist".\n\n| Article | What the box says |\n|---|---|\n${nofind.map((a) => `| ${a.slug} | ${esc(a.women.text)} |`).join("\n")}` : ""}

### The men-only studies we lean on
| Study | Articles using it |
|---|---|
${men.map(([u, e]) => `| [${esc(e.title)}](${u}) | ${e.cited_by.length} |`).join("\n")}
`;
}

export function foodsMd() {
  const d = j("scripts/plate/pantry-coverage.json");
  return `Amit asked (16 Dec) for a much wider range of foods. This is what the plate builder holds and where it is thin.

### The count
**${d.total.toLocaleString("en")} foods**. Numbers come from national food tables or are added up from weighed ingredients. Survey foods and dishes are calculated, not each measured in a lab.

| Where the numbers come from | Foods |
|---|---|
| US survey foods (USDA FNDDS) | ${d.fndds.toLocaleString("en")} |
| US laboratory reference (USDA SR Legacy) | ${d.sr.toLocaleString("en")} |
| Indian Food Composition Tables (IFCT) | ${d.ifct} |
| Dishes worked out from their ingredients | ${d.dishes} |
| Our first hand-picked set | ${d.core} |

${d.vegan.toLocaleString("en")} are marked vegan and ${d.vegetarian} vegetarian. A food whose name doesn't settle it is left unmarked rather than guessed.

### Coverage by cuisine and need
| Group | Foods | Vegan | Not marked | Worked-out dishes |
|---|---|---|---|---|
${d.rows.map((r) => `| ${r.label} | ${r.foods} | ${r.vegan} | ${r.notMarked} | ${r.dishesWorkedOut} |`).join("\n")}

### Known gaps
Of 228 foods searched for by name, 220 were found. Missing: nutritional yeast, ackee, haggis, salmon jerky, kangaroo, alligator, crickets and sea urchin. They stay missing until a table with measured values is added. Check: \`scripts/plate/test-pantry.mjs\`.
`;
}
