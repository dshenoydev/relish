// Builds the reading guide's path for every article: an ordered list of stops, each naming the block to focus, the
// sentence the sprite lands on, and the words its bubble says, copied word for word from the article.
//   node scripts/guide/build-paths.mjs            write src/guide/steps/articles/<slug>.json for all articles
//   node scripts/guide/build-paths.mjs --check    build in memory and verify; exit 1 on any problem (no writes)
// Order: the plan (one stop per line), the point, the proof, why it happens, for women (when there), each part's key
// sentence, then "when to see a professional" (always shown in full contrast). Hand-picked sentences for a part go in
// src/guide/picks.json: { "<slug>": { "<part index>": "<exact sentence from the default text>" } }.
// The bubble's words come in one version per reading voice (Didi = sister, quick, easy, playful, deep) because each
// world shows a different voice; the page shows whichever version is on screen (src/guide/Guide.jsx).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sentences, overlap, takeawayScore } from "./sentences.mjs";
import { isQuiet } from "../../src/guide/quiet.js";
import { lineProblems } from "./lines.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CONTENT = path.join(root, "src/articles/content");
const VOICES = path.join(root, "src/articles/voices");
const OUT = path.join(root, "src/guide/steps/articles");
const PICKS = path.join(root, "src/guide/picks.json");
const LINES = path.join(root, "src/guide/lines");
const strict = process.argv.includes("--strict");
// --dry: build and verify in memory, write nothing, skip the stale-file check (for writers checking their own lines)
// --only=slug,slug: just these articles
const dry = process.argv.includes("--dry");
const only = (process.argv.find((x) => x.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const check = process.argv.includes("--check");
const picks = fs.existsSync(PICKS) ? JSON.parse(fs.readFileSync(PICKS, "utf8")) : {};

const first = (t) => sentences(t)[0] || String(t || "").trim();

/** The best sentence of one part: [step index, sentence]. */
function pickPart(sec, hand) {
  if (hand) {
    for (let j = 0; j < sec.steps.length; j++) if (sec.steps[j].text.includes(hand)) return [j, hand];
    return [-1, hand];                                  // reported by the checker
  }
  let best = [0, first(sec.steps[0]?.text), -1e9];
  sec.steps.forEach((st, j) => {
    for (const s of sentences(st.text)) {
      const sc = takeawayScore(s, st.mark) + (j === sec.steps.length - 1 ? 0.3 : 0);   // ties go to the part's close
      if (sc > best[2]) best = [j, s, sc];
    }
  });
  return [best[0], best[1]];
}

/** The same sentence in another voice: the sentence of that voice's step with the most words in common. */
function inVoice(text, sisterSentence, mark) {
  const cands = sentences(text);
  if (!cands.length) return null;
  let best = null, bs = -1;
  for (const c of cands) {
    const sc = overlap(sisterSentence, c) + overlap(c, sisterSentence) + (mark && c.includes(mark) ? 0.4 : 0) - (/\?\s*$/.test(c) ? 1 : 0);
    if (sc > bs) { bs = sc; best = c; }
  }
  return best;
}

function build(a, ov) {
  const lfp = path.join(LINES, `${a.slug}.json`);
  const own = fs.existsSync(lfp) ? JSON.parse(fs.readFileSync(lfp, "utf8"))._picks || {} : {};
  const stops = [];
  const arc = a.arc || {};
  (arc.plan || []).forEach((t, i) => stops.push({ id: `plan.${i}`, kind: "plan", chunk: '[data-g="plan"]', key: `[data-g="plan.${i}"]`, say: t }));
  if (arc.point) stops.push({ id: "point", kind: "point", chunk: '[data-g="point"]', key: '[data-g="point"]', say: arc.point });
  for (const k of ["proof", "why", "women"]) if (arc[k]?.text) stops.push({ id: k, kind: k, chunk: `[data-g="${k}"]`, key: `[data-g="${k}"] p`, say: first(arc[k].text) });
  a.sections.forEach((sec, i) => {
    const [j, s] = pickPart(sec, own[i] ?? picks[a.slug]?.[i]);
    const say = { sister: s };
    for (const [v, o] of Object.entries(ov || {})) {
      const t = o?.sections?.[i]?.steps?.[j]?.text;
      if (t) { const m = inVoice(t, s, o.sections[i].steps[j].mark); if (m) say[v] = m; }
    }
    stops.push({ id: `part.${i}`, kind: "part", part: i, step: j, chunk: `#part-${i + 1}`, open: `#part-${i + 1}`,
      key: `#part-${i + 1} [data-g="s${i}.${j}"]`, read: `${a.slug}:${i}`, say });
  });
  if (a.careLine) stops.push({ id: "care", kind: "care", chunk: ".ar2-care", key: ".ar2-care p", say: a.careLine, safe: true });
  const quiet = isQuiet(a);
  // the bubble's own words (scripts/guide/lines.mjs): a takeaway or prompt, never the sentence again
  const lf = path.join(LINES, `${a.slug}.json`);
  const lines = fs.existsSync(lf) ? JSON.parse(fs.readFileSync(lf, "utf8")) : {};
  for (const st of stops) if (lines[st.id]) st.line = lines[st.id];
  return { page: `article:${a.slug}`, quiet, stops };
}

/** Every stop's words must be in the text the page renders, every part must be covered. Returns a list of problems. */
function verify(a, ov, p) {
  const bad = [];
  const has = (hay, needle, where) => { if (!needle || !String(hay).includes(needle)) bad.push(`${a.slug} ${where}: "${String(needle).slice(0, 70)}" is not in the text`); };
  const arc = a.arc || {};
  for (const st of p.stops) {
    if (st.kind === "plan") has(arc.plan[+st.id.split(".")[1]], st.say, st.id);
    else if (st.kind === "point") has(arc.point, st.say, st.id);
    else if (["proof", "why", "women"].includes(st.kind)) has(arc[st.kind].text, st.say, st.id);
    else if (st.kind === "care") has(a.careLine, st.say, st.id);
    else if (st.kind === "part") {
      if (st.step < 0) { bad.push(`${a.slug} part ${st.part}: hand pick not found in any step`); continue; }
      has(a.sections[st.part].steps[st.step].text, st.say.sister, `${st.id} sister`);
      for (const [v, s] of Object.entries(st.say)) if (v !== "sister") has(ov[v].sections[st.part].steps[st.step].text, s, `${st.id} ${v}`);
    }
  }
  const all = [a.title, a.dek, ...(arc.plan || []), arc.point, arc.proof?.text, arc.why?.text, arc.women?.text, a.careLine,
    ...a.sections.flatMap((x) => [x.title, ...x.steps.map((y) => y.text)])].join(" ");
  for (const st of p.stops) {
    if (!st.line) continue;
    const own = st.kind === "part" ? a.sections[st.part].steps.map((y) => y.text).join(" ") : st.kind === "plan" ? arc.plan[+st.id.split(".")[1]]
      : st.kind === "care" ? a.careLine : st.kind === "point" ? arc.point : arc[st.kind]?.text;
    for (const x of lineProblems(st.line, own, all, p.quiet)) bad.push(`${a.slug} ${st.id} line "${st.line}": ${x}`);
  }
  if (strict) for (const st of p.stops) if (!st.line) bad.push(`${a.slug} ${st.id}: no bubble line`);
  const parts = new Set(p.stops.filter((s) => s.kind === "part").map((s) => s.part));
  a.sections.forEach((_, i) => { if (!parts.has(i)) bad.push(`${a.slug}: part ${i + 1} has no stop`); });
  if (!p.stops.some((s) => s.kind === "plan")) bad.push(`${a.slug}: no plan stop (the plan comes first)`);
  else if (p.stops[0].kind !== "plan") bad.push(`${a.slug}: first stop is not the plan`);
  return bad;
}

const files = fs.readdirSync(CONTENT).filter((f) => f.endsWith(".json") && (!only.length || only.includes(f.slice(0, -5)))).sort();
if (!check && !dry) fs.mkdirSync(OUT, { recursive: true });
let problems = [], n = 0, stops = 0, quiet = 0, lined = 0;
for (const f of files) {
  const a = JSON.parse(fs.readFileSync(path.join(CONTENT, f), "utf8"));
  const vf = path.join(VOICES, f);
  const ov = fs.existsSync(vf) ? JSON.parse(fs.readFileSync(vf, "utf8")).voices || {} : {};
  const p = build(a, ov);
  problems.push(...verify(a, ov, p));
  n++; stops += p.stops.length; lined += p.stops.filter((x) => x.line).length; if (p.quiet) quiet++;
  if (dry) { /* nothing written */ } else if (check) {
    const on = path.join(OUT, f);
    if (!fs.existsSync(on)) problems.push(`${a.slug}: no path file (run without --check)`);
    else if (fs.readFileSync(on, "utf8") !== JSON.stringify(p, null, 1) + "\n") problems.push(`${a.slug}: path file is stale (run without --check)`);
  } else fs.writeFileSync(path.join(OUT, f), JSON.stringify(p, null, 1) + "\n");
}
if (!check && !dry && !only.length) for (const f of fs.readdirSync(OUT)) if (!files.includes(f)) fs.rmSync(path.join(OUT, f));
console.log(`${n} articles, ${stops} stops (${(stops / n).toFixed(1)} each), ${quiet} quiet, ${lined} with a written line; ${problems.length} problems`);
problems.slice(0, dry ? 400 : 40).forEach((x) => console.log("  " + x));
process.exit(problems.length ? 1 : 0);
