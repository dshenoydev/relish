// The judged meaning of each single word per card: senses/*.tsv, one row per (word, card id):
//   word <tab> card id <tab> always | as-written | near <word, word> | never | new-card <id> <tab> why
// Read by build-store.mjs (puts the rules into public/terms/index.json) and sense-gate.mjs. Later files win.
import fs from "node:fs";
import path from "node:path";

export function readSenses(dir) {
  const rows = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith(".tsv")).sort((a, b) => a.localeCompare(b, "en", { numeric: true })) : []) {
    for (const line of fs.readFileSync(path.join(dir, f), "utf8").split(/\r?\n/)) {
      const [word, id, decision, why] = line.split("\t").map((x) => x?.trim());
      if (!word || !id || !decision || word.startsWith("#") || word === "word") continue;
      rows.push({ word: word.toLowerCase(), id, decision, why: why || "", file: f });
    }
  }
  return rows;
}

/** decision -> the rule the matcher reads: null = always opens */
export function ruleOf(decision) {
  const d = decision.trim();
  if (d === "always") return null;
  if (d === "as-written") return "written";
  if (d === "never" || d.startsWith("new-card")) return "never";
  if (d.startsWith("near ")) {
    const words = d.slice(5).split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
    if (words.length) return words;
  }
  throw new Error(`senses: unknown decision "${decision}"`);
}
