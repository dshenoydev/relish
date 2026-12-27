#!/usr/bin/env node
// Nothing lost: every entry, spelling, picture, drawing and link of the old glossary (src/content/glossary.json and
// src/glossary/science.json) is looked up in the new store (public/terms). Writes docs/terms-before-after.tsv.
//   node scripts/glossary-terms/build-store.mjs && node scripts/glossary-terms/before-after.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildMatcher } from "../../src/glossary/match.js";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const live = J("src/content/glossary.json").entries, sci = J("src/glossary/science.json");
const quiet = J("src/glossary/quiet.json");
const index = J("public/terms/index.json").entries;
const find = buildMatcher(index, quiet);
const owner = new Map(); for (const e of index) for (const f of e.forms) owner.set(f.toLowerCase(), e.id);
const old = [...live.map((e) => ({ ...e, src: "glossary", aliases: [...(e.aliases || []), ...(sci.extra[e.id] || [])] })), ...sci.entries.map((e) => ({ ...e, src: "science" }))];
const rows = [["source", "old id", "term", "new id", "spellings kept", "spellings not opening", "short", "how", "key idea", "picture", "drawing", "say", "links kept", "note"]];
const tot = { entries: old.length, found: 0, forms: 0, formsKept: 0, pictures: 0, picturesKept: 0, figures: 0, figuresKept: 0, links: 0, linksKept: 0, shortSame: 0, problems: 0 };
const same = (a, b) => String(a || "").trim() === String(b || "").trim();
for (const e of old) {
  const forms = [e.term, ...(e.aliases || [])];
  const ids = new Map(), lost = [];
  for (const f of forms) {
    const h = find(f);
    const whole = h.find((x) => x.start === 0 && x.end === f.length);
    if (whole) ids.set(whole.id, (ids.get(whole.id) || 0) + 1); else lost.push(f + (quiet.words.map((w) => w.toLowerCase()).includes(f.toLowerCase()) ? " (quieted on purpose)" : owner.has(f.toLowerCase()) ? ` (now ${owner.get(f.toLowerCase())})` : ""));
  }
  const termHit = find(e.term).find((x) => x.start === 0 && x.end === e.term.length);
  const cardPath = (id) => path.join(ROOT, "public/terms/cards", `${id}.json`);
  const id = fs.existsSync(cardPath(e.id)) ? e.id : termHit?.id || [...ids.keys()][0];
  const card = id && fs.existsSync(cardPath(id)) ? JSON.parse(fs.readFileSync(cardPath(id), "utf8")) : null;
  tot.forms += forms.length; tot.formsKept += forms.length - lost.length;
  const note = [];
  if (!card) { rows.push([e.src, e.id, e.term, "MISSING", 0, forms.join("; "), "", "", "", "", "", "", "", "no card"]); tot.problems++; continue; }
  tot.found++;
  const short = same(card.short, e.short) ? "same" : "CHANGED"; if (short === "same") tot.shortSame++; else note.push("short differs");
  const how = !e.how ? "-" : same(card.how, e.how) ? "same" : "CHANGED";
  const key = !e.connotation ? "-" : same(card.connotation, e.connotation) ? "same" : "CHANGED";
  let pic = "-"; if (e.image) { tot.pictures++; pic = card.picture?.src === e.image ? "same" : card.picture ? "OTHER PICTURE" : "LOST"; if (pic === "same") tot.picturesKept++; }
  let fig = "-"; if (e.figure) { tot.figures++; fig = card.figure === e.figure ? "same" : "LOST"; if (fig === "same") tot.figuresKept++; }
  const say = !e.say ? "-" : card.say === e.say ? "same" : "LOST";
  const hrefs = new Set([...(card.links || []), ...(card.sources || [])].map((l) => l.href));
  const ln = (e.links || []).length, kept = (e.links || []).filter((l) => hrefs.has(l.href)).length; tot.links += ln; tot.linksKept += kept;
  if ([how, key, pic, fig, say].some((x) => /CHANGED|LOST|OTHER/.test(x)) || kept < ln || short !== "same") tot.problems++;
  if (id !== e.id) note.push("id changed");
  rows.push([e.src, e.id, e.term, id, `${forms.length - lost.length}/${forms.length}`, lost.join("; "), short, how, key, pic, fig, say, `${kept}/${ln}`, note.join("; ")]);
}
fs.writeFileSync(path.join(ROOT, "docs/terms-before-after.tsv"), rows.map((r) => r.join("\t")).join("\n") + "\n");
console.log(JSON.stringify(tot));
