// science/*.txt (one card per line: term ~ kind ~ plain words ~ how it works ~ figure) + the forms in vocab.txt
// -> src/glossary/science.json. A term the main glossary already covers only lends it the missing forms.
//   node scripts/glossary/build-science.mjs
import fs from "node:fs";
const main = JSON.parse(fs.readFileSync("src/content/glossary.json", "utf8")).entries;
const formsOf = new Map(fs.readFileSync("scripts/glossary/vocab.txt", "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#")).map((l) => l.split("|")).map((v) => [v[0], v]));
const byForm = new Map(main.flatMap((e) => [e.term, ...(e.aliases || [])].map((f) => [f.toLowerCase(), e.id])));
const KINDS = new Set(["nutrient", "body", "evidence", "food", "habit", "culture"]), FIGS = new Set(["", "redox", "soluble", "malabsorption", "enzyme", "membrane", "bond", "diffusion", "reaction", "micelle", "atom", "trial", "glucose"]);
const entries = [], extra = {}, bad = [], done = new Set();
for (const file of fs.readdirSync("scripts/glossary/science").sort())
  for (const line of fs.readFileSync("scripts/glossary/science/" + file, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const [term, kind, short, how = "", figure = ""] = line.split("~").map((x) => x.trim()), forms = formsOf.get(term);
    if (!forms || !KINDS.has(kind) || !short || !FIGS.has(figure) || done.has(term)) { bad.push(line.slice(0, 60)); continue; }
    done.add(term);
    const owner = forms.map((f) => byForm.get(f.toLowerCase())).find(Boolean);
    const rest = forms.filter((f) => !byForm.has(f.toLowerCase()));
    if (owner) { if (rest.length) extra[owner] = [...(extra[owner] || []), ...rest]; continue; }
    entries.push({ id: "s-" + term.toLowerCase().replace(/[^a-z0-9]+/g, "-"), term: term[0].toUpperCase() + term.slice(1), aliases: forms, kind, short, ...(how && { how }), ...(figure && { figure }), links: [] });
  }
// words the main glossary already names under another form still need every form listed
for (const [term, forms] of formsOf) if (!done.has(term)) { const owner = forms.map((f) => byForm.get(f.toLowerCase())).find(Boolean), rest = forms.filter((f) => !byForm.has(f.toLowerCase())); if (owner && rest.length) extra[owner] = [...(extra[owner] || []), ...rest]; }
fs.writeFileSync("src/glossary/science.json", JSON.stringify({ entries, extra }));
console.log(`science: ${entries.length} cards, ${Object.keys(extra).length} main entries given more forms`);
if (bad.length) { console.error("bad lines:\n" + bad.join("\n")); process.exit(1); }
