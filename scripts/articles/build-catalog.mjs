// Writes src/articles/catalog.json from src/articles/content/*.json: the metadata the library and the
// "I'm here because…" finder need, without the article bodies. Runs before every build (npm "prebuild").
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const DIR = path.join(ROOT, "src/articles/content");
const OUT = path.join(ROOT, "src/articles/catalog.json");

const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).sort() : [];
const out = [];
for (const f of files) {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
    const steps = (a.sections || []).flatMap((s) => [s.title, ...(s.steps || []).map((x) => x.text)]);
    out.push({
      slug: a.slug, title: a.title, dek: a.dek, kind: a.kind, season: a.season, months: a.months || [], when: a.when,
      personas: a.personas || [], intents: a.intents || [], tags: a.tags || [], motif: a.motif, art: a.art,
      minutes: a.minutes || 3, sensitive: !!a.sensitive, related: a.related || [],
      // lower-case bag of words for search: title, dek, intents, tags, section titles and step text
      text: [a.title, a.dek, a.when, ...(a.intents || []), ...(a.tags || []), ...steps].join(" ").toLowerCase().replace(/\s+/g, " ").slice(0, 1500),
    });
  } catch (e) {
    console.error(`skip ${f}: ${e.message}`);
  }
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 0) + "\n");
console.log(`catalog: ${out.length} articles -> ${path.relative(ROOT, OUT)}`);
// catalog-lite.json: just what a card needs, for article and audience pages (they must not pull the finder's
// search text and lexicon; src/articles/meta.js)
const LITE = path.join(ROOT, "src/articles/catalog-lite.json");
const lite = out.map(({ slug, title, dek, kind, season, when, art, minutes, sensitive }) => ({ slug, title, dek, kind, season, when, art, minutes, sensitive }));
fs.writeFileSync(LITE, JSON.stringify(lite, null, 0) + "\n");
console.log(`catalog-lite: ${lite.length} cards -> ${path.relative(ROOT, LITE)}`);
