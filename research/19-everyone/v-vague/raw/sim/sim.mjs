// Queen V simulation: today's finder vs. finder + Queen V lexicon + placeholder articles + rules (see ../finder-rules.md).
// Reads the repo only. Writes patched modules, sim-rows.json and test-recommend.after.mjs to a fresh OS temp folder.
// Run from anywhere:  RULES=R1,R2,R2b,R3,R4,R5,R6,R7,M3,LEX,ART,INT node research/19-everyone/v-vague/raw/sim/sim.mjs
// then:               node <printed temp folder>/test-recommend.after.mjs   (the repo's own goldens against the patched finder)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SRC = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const ROOT = path.resolve(SRC, "../../../../..");
const ME = path.join(ROOT, "research/19-everyone/v-vague");
const HERE = fs.mkdtempSync(path.join(os.tmpdir(), "queen-v-sim-"));
console.log("temp folder:", HERE);
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const RULES = new Set((process.env.RULES || "R1,R2,R3,R4,R5,LEX,ART").split(","));

const baseSrc = read("src/articles/recommend.js");
const catalog = JSON.parse(read("src/articles/catalog.json"));
const lexicon = JSON.parse(read("src/articles/lexicon.json"));

// ---- Queen V lexicon from the README block (as merge-lexicon would read it)
const readme = fs.readFileSync(path.join(ME, "README.md"), "utf8").replace(/\r\n/g, "\n");
const block = readme.split("## Search lexicon")[1].match(/```json\n([\s\S]*?)```/)[1];
const vlex = JSON.parse(block);
let nPhrases = 0;
for (const t of Object.values(vlex)) nPhrases += t.phrases.length;

// ---- proposed articles as bare placeholders (title + slug only, no intents: conservative)
const PROPOSED = [
  ["healthier-for-your-life", "Healthier, for your actual life", "start"],
  ["eat-better-start-here", "Eat better? These five matter", "start"],
  ["first-week-eating-better", "Your first week, one swap", "start"],
  ["feel-better-food-first", "Feeling off? What food can do", "start"],
  ["more-energy-honestly", "More energy, the boring truth", "science"],
  ["doctor-said-eat-better", "Doctor said eat better? Ask this", "start"],
  ["no-best-diet", "There's no best diet. Good.", "science"],
  ["is-this-food-bad", "Is this food bad? Ask better", "science"],
  ["scary-food-headline", "Scary food headline? Read this first", "science"],
  ["seen-it-on-social", "Saw it on TikTok? Check first", "mind"],
  ["less-junk-no-war", "Less junk, no war", "rescue"],
  ["plate-in-any-kitchen", "One plate, any kitchen", "cook"],
  ["easy-default-meals", "Breakfast, lunch, dinner: on repeat", "cook"],
  ["vegetables-for-skeptics", "Vegetables, for the unconvinced", "cook"],
  ["change-the-house-gently", "Changing how the house eats", "home"],
];
const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function build(name, withChanges) {
  let src = baseSrc;
  let cat = catalog, lex = lexicon;
  if (withChanges) {
    lex = JSON.parse(JSON.stringify(lexicon));
    // placeholder intents: the first 8 phrases of each Queen V topic that lists the slug first (every real article has intents)
    const intentsFor = (slug) => Object.values(vlex).filter((t) => t.articles[0] === slug).flatMap((t) => t.phrases.slice(0, 8));
    if (RULES.has("ART")) cat = [...catalog, ...PROPOSED.map(([slug, title, kind]) => ({ slug, title, dek: "", kind, season: "any", months, when: "", personas: [], intents: RULES.has("INT") ? intentsFor(slug) : [], tags: ["starter"], motif: "none", art: "", minutes: 3, sensitive: false, related: [], text: title.toLowerCase() }))];
    if (RULES.has("LEX")) for (const [k, t] of Object.entries(vlex)) lex.topics[k] = { phrases: t.phrases.map((p) => p.toLowerCase()), words: t.words, articles: t.articles };
    // M3: one PRIORITY line in merge-lexicon (the gout article is weight-does-the-work)
    if (RULES.has("M3") && lex.topics["gap-uric-kidney"]) lex.topics["gap-uric-kidney"].articles = ["weight-does-the-work", ...lex.topics["gap-uric-kidney"].articles.filter((s) => s !== "weight-does-the-work")];
    if (RULES.has("R4")) lex.safety.medical = lex.safety.medical.filter((p) => !["always tired", "restless legs", "sleep apnea", "sleep apnoea"].includes(p));
    const patch = (a, b) => { if (!src.includes(a)) throw new Error("anchor missing: " + a.slice(0, 60)); src = src.replace(a, b); };
    // R2: generic and vague words are compared after stemming/repair, and never typo-repaired into anchors
    patch("const stemLine = (s) => words(s).map(tok).join(\" \");",
      "const stemLine = (s) => words(s).map(tok).join(\" \");\n" +
      "const GENERIC_T = new Set([...GENERIC].map(tok));\n" +
      "const VAGUE = new Set(\"fix fixing improve change start begin basic basics beginner beginners simple easy lifestyle wellness habit habits right clean whole balanced balance nutrition nutritious sucks suck terrible awful gross crap garbage trash bad lost tip tips advice idea person myself again better best mas más healthiest wholesome sehat sehatmand acha accha sano saludable comer quiero masustansya kumain gusto kong ko ng maging tryna finna fr lowkey wanna gonna where when which like together stuff thing things everything something anything ever even know dont idk lol bro sis yall kuch sab khana khaye khao banna shuru kare karu karna chahiye mujhe ana ayez akol akl sehi but also still\".split(\" \"));\n" +
      "const VAGUE_T = new Set([...VAGUE].map(tok));\n" +
      "const isSoft = (w) => GENERIC_T.has(w) || (" + RULES.has("R2") + " && VAGUE_T.has(w));\n" +
      "const SOFT_LIST = [...GENERIC_T, ...VAGUE_T].filter((w) => w.length >= 4);\n" +
      "const softRepair = (w) => { if (w.length < 4) return null; const max = w.length >= 8 ? 2 : 1; for (const v of SOFT_LIST) if (v[0] === w[0] && Math.abs(v.length - w.length) <= max && osa(w, v, max) <= max) return v; return null; };");
    if (RULES.has("R2")) {
      patch("const fixed = raw.map((w) => repair(tok(w)));", "const fixed = raw.map((w) => { const t = tok(w); if (isSoft(t)) return [t, 1]; if (" + RULES.has("R2b") + " && t.length < 4) return [t, 1]; if (!VOCAB.has(t)) { const s = softRepair(t); if (s) return [s, 0.7]; } const r = repair(t); return r; });");
      patch("if (!STOP.has(raw[i]) && !STOP.has(w) && !GENERIC.has(w) && !GENERIC.has(raw[i])) key.push([w, conf]);",
        "if (!STOP.has(raw[i]) && !STOP.has(w) && !GENERIC.has(w) && !GENERIC.has(raw[i]) && !isSoft(w)) key.push([w, conf]);");
    }
    // R5: vague-* topics only fire when no specific topic fired and no query word names a non-starter article
    // R6: a one-token phrase of 3 letters or fewer ("mas" from "mass") is too short to match on its own
    if (RULES.has("R5")) {
      patch("const TCOUNT = new Map();", "const TOPICS_ORDERED = [...TOPICS.filter((t) => !t.topic.startsWith(\"vague-\")), ...TOPICS.filter((t) => t.topic.startsWith(\"vague-\"))]" + (RULES.has("R6") ? ".map((t) => ({ ...t, phrases: t.phrases.filter((p) => p.includes(\" \") || p.length > 3) }))" : "") + ";\nconst TCOUNT = new Map();");
      patch("function score(query, month) {", "function score(query, month, allowVague = true) {");
      patch("  for (const t of TOPICS) {\n    let ts = 0;", "  for (const t of TOPICS_ORDERED) {\n    if (t.topic.startsWith(\"vague-\") && !allowVague) continue;\n    let ts = 0;");
      // two passes: specific first; vague topics and starter intents only if nothing specific matched
      // (recommend.js is being edited by a sibling queen: tolerate `fired }` or `fired, minor }`)
      const callRe = /  const \{ list, safety, fired(, minor)? \} = score\(q, month\);/;
      if (!callRe.test(src)) throw new Error("anchor missing: score(q, month) call");
      src = src.replace(callRe,
        "  let { list, safety, fired, minor } = score(q, month, false);\n" +
        "  { const a0 = list.filter((x) => x.anchor); const fl = " + RULES.has("R3") + " && !fired.length && !(a0[0] && a0[0].intent) ? 9 : 4; if (!a0.length || a0[0].s < fl) ({ list, safety, fired, minor } = score(q, month, true)); }");
    }
    if (RULES.has("R5half")) patch("    if (!ts) continue;\n    fired.push(t.topic);", "    if (t.topic.startsWith(\"vague-\")) ts *= 0.5;\n    if (!ts) continue;\n    fired.push(t.topic);");
    // R3: remember which articles were hit by one of their own intent phrases
    patch("for (const phrase of p.intents) if (phrase.length > 6 && line.includes(` ${phrase} `)) { s += 12; anchor = true; }",
      "for (const phrase of p.intents) if (phrase.length > 6 && line.includes(` ${phrase} `)) { s += 12; anchor = true; scores.get(p.a.slug).intent = true; }");
    // R7: starter articles' own intent phrases only count when the query has nothing specific
    if (RULES.has("R7")) patch("for (const phrase of p.intents) if (", "for (const phrase of p.intents) if (!allowVague && p.a.tags.includes(\"starter\")) {} else if (");
    patch("  const anchored = list.filter((x) => x.anchor);\n  if (!anchored.length || anchored[0].s < 4) {",
      "  const anchored = list.filter((x) => x.anchor);\n" +
      "  const floor = " + RULES.has("R3") + " && !fired.length && !(anchored[0] && anchored[0].intent) ? 9 : 4;\n" +
      "  const soft = readQuery(q).key.length === 0;\n" +
      // R1: nothing specific in the words, nothing matched -> the starter hub instead of (none)
      "  if (" + RULES.has("R1") + " && soft && (!anchored.length || anchored[0].s < floor) && safety !== \"crisis\") {\n" +
      "    const pick = [\"healthier-for-your-life\", \"eat-better-start-here\", \"feel-better-food-first\", \"first-week-eating-better\", \"back-on-track\", \"new-year-not-new-you\", \"read-the-back\"].map((s) => BY_SLUG[s]).filter(Boolean);\n" +
      "    return { best: pick[0], more: pick.slice(1, n), matched: true, vague: true, safety, topics: fired };\n  }\n" +
      "  if (!anchored.length || anchored[0].s < floor) {");
  }
  src = src.replace(/import CATALOG from "\.\/catalog\.json";/, `const CATALOG = ${JSON.stringify(cat)};`)
    .replace(/import LEXICON from "\.\/lexicon\.json";/, `const LEXICON = ${JSON.stringify(lex)};`);
  const f = path.join(HERE, `recommend.${name}.mjs`);
  fs.writeFileSync(f, src);
  return f;
}

const beforeF = build("before", false), afterF = build("after", true);
const B = await import(pathToFileURL(beforeF).href), A = await import(pathToFileURL(afterF).href);
const golden = JSON.parse(fs.readFileSync(path.join(ME, "raw/finder-goldens.json"), "utf8"));
const qs = [];
for (const f of ["queries.txt", "queries2.txt", "queries3.txt"]) for (const l of fs.readFileSync(path.join(SRC, f), "utf8").split(/\r?\n/)) if (l.includes("|")) { const [c, q] = l.split("|").map((s) => s.trim()); qs.push([c, q]); }
const rows = [];
const tally = { before: { none: 0, wrong: 0, ok: 0 }, after: { none: 0, wrong: 0, ok: 0 } };
for (const [cat, q] of qs) {
  const b = B.recommend(q, { month: 10 }), a = A.recommend(q, { month: 10 });
  const want = golden[q];
  const judge = (r, isBefore) => !r.best ? "none" : (want ? (want.includes(r.best.slug) ? "ok" : "wrong") : (isBefore ? "ok" : (r.best.slug === b.best?.slug ? "ok" : "changed")));
  const jb = judge(b, true), ja = judge(a, false);
  tally.before[jb === "changed" ? "ok" : jb]++;
  if (ja === "changed") tally.after.changed = (tally.after.changed || 0) + 1; else tally.after[ja]++;
  rows.push({ cat, q, before: b.best?.slug || "(none)", bSafety: b.safety, jb, after: a.best?.slug || "(none)", aSafety: a.safety, ja, vague: !!a.vague, want: want ? want.join(" / ") : "(as today)" });
}
fs.writeFileSync(path.join(HERE, "sim-rows.json"), JSON.stringify(rows, null, 1));
console.log(`rules: ${[...RULES].join(",")}; queen lexicon: ${Object.keys(vlex).length} topics, ${nPhrases} phrases`);
console.log("before", tally.before, "\nafter ", tally.after);
for (const r of rows) if (r.ja !== "ok") console.log(`${r.ja}\t${r.q}\t-> ${r.after}${r.aSafety ? " [" + r.aSafety + "]" : ""}\t(want ${r.want}; today ${r.before})`);

// regression: the repo's own golden test against the patched module
const t = fs.readFileSync(path.join(ROOT, "scripts/articles/test-recommend.mjs"), "utf8");
const i0 = t.indexOf("const src = fs.readFileSync"), i1 = t.indexOf("const { recommend } = await import(pathToFileURL(tmp).href);");
const t2 = t.slice(0, i0) + `const { recommend } = await import(${JSON.stringify(pathToFileURL(afterF).href)});` + t.slice(i1 + "const { recommend } = await import(pathToFileURL(tmp).href);".length);
fs.writeFileSync(path.join(HERE, "test-recommend.after.mjs"), t2.replace('const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\\/([A-Za-z]:)/, "$1")), "../..");', `const ROOT = ${JSON.stringify(ROOT)};`));
