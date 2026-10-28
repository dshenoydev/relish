#!/usr/bin/env node
// Checks src/story/copy.js against the story rules (docs/story-plan.md):
// - every src.url appears among the refs of some src/atlas/data/*.json file,
//   and its title matches that ref's title word for word
// - no URL from research/00-king/do-not-cite.json
// - every step text is 30 words or fewer
// - no banned health-language words anywhere
// - no em dashes in copy (source titles excepted)
// - every chapter has a checkpoint; quiz answers are in range
// Exit 1 with a list of problems, or print a short OK summary.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dataDir = join(root, 'src', 'atlas', 'data');
const copyPath = join(root, 'src', 'story', 'copy.js');

const { CHAPTERS, UI } = await import(pathToFileURL(copyPath).href);
const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

// ---- collect every ref {url -> Set(titles), files} from the data files ----
const refIndex = new Map();
const dataFiles = readdirSync(dataDir).filter((f) => f.endsWith('.json'));
function collectRefs(node, file) {
  if (Array.isArray(node)) { node.forEach((n) => collectRefs(n, file)); return; }
  if (!node || typeof node !== 'object') return;
  for (const [k, v] of Object.entries(node)) {
    if (k === 'refs' && Array.isArray(v)) {
      for (const r of v) {
        if (r && typeof r === 'object' && typeof r.url === 'string') {
          const e = refIndex.get(r.url) || { titles: new Set(), files: new Set() };
          if (r.title) e.titles.add(r.title);
          e.files.add(file);
          refIndex.set(r.url, e);
        }
      }
    }
    if (v && typeof v === 'object') collectRefs(v, file);
  }
}
for (const f of dataFiles) collectRefs(JSON.parse(readFileSync(join(dataDir, f), 'utf8')), f);

// ---- do-not-cite list ----
const dnc = JSON.parse(readFileSync(join(root, 'research', '00-king', 'do-not-cite.json'), 'utf8'));
const dncDois = (dnc.entries || []).map((e) => e.doi).filter(Boolean).map((d) => d.toLowerCase());

// ---- walk copy: strings and src objects ----
const BANNED = [
  /clean[\s-]+eating/i, /\bcheat/i, /\bdetox/i, /guilt[\s-]*free/i, /\bsinful/i,
  /calories?\s+counting/i, /counting\s+calories/i, /burn\s+(it\s+)?off/i, /earn\s+your/i,
  /\bskinny/i, /bad\s+foods?\b/i,
];
const strings = []; // [path, text, isSrcField]
const srcs = []; // [path, src]
function walk(node, path, inSrc = false) {
  if (typeof node === 'string') { strings.push([path, node, inSrc]); return; }
  if (Array.isArray(node)) { node.forEach((n, i) => walk(n, `${path}[${i}]`, inSrc)); return; }
  if (!node || typeof node !== 'object') return;
  for (const [k, v] of Object.entries(node)) {
    const isSrc = k === 'src' || /Src$/.test(k); // src, foodsSrc, ...
    if (isSrc && v && typeof v === 'object') srcs.push([`${path}.${k}`, v]);
    walk(v, `${path}.${k}`, inSrc || isSrc);
  }
}
walk(CHAPTERS, 'CHAPTERS');
walk(UI, 'UI');

for (const [p, s, inSrc] of strings) {
  for (const re of BANNED) if (re.test(s)) fail(p, `banned wording ${re} in "${s.slice(0, 80)}"`);
  if (!s.trim() && !p.endsWith('.latin')) fail(p, 'empty string');
  if (!inSrc && /—/.test(s)) fail(p, 'em dash in copy');
}

let factCount = 0;
for (const [p, src] of srcs) {
  if (!src.url || !src.title) { fail(p, 'src needs title and url'); continue; }
  const e = refIndex.get(src.url);
  if (!e) fail(p, `url not in any data refs: ${src.url}`);
  else if (!e.titles.has(src.title)) fail(p, `title does not match the data ref for ${src.url}: "${src.title}" (expected one of ${[...e.titles].map((t) => `"${t}"`).join(', ')})`);
  const low = src.url.toLowerCase();
  if (dncDois.some((d) => low.includes(d)) || /wansink/i.test(src.title)) fail(p, `cites a do-not-cite source: ${src.url}`);
  factCount++;
}

// ---- structure ----
if (!Array.isArray(CHAPTERS) || CHAPTERS.length !== 11) fail('CHAPTERS', `expected 11 chapters, got ${CHAPTERS && CHAPTERS.length}`);
const wc = (t) => t.trim().split(/\s+/).filter(Boolean).length;
let stepCount = 0;
CHAPTERS.forEach((ch, i) => {
  const w = `CHAPTERS[${i}] ${ch.id}`;
  if (ch.n !== i) fail(w, `n should be ${i}`);
  if (!ch.title || wc(ch.title) < 2 || wc(ch.title) > 5) fail(w, 'title must be 2 to 5 words');
  const steps = ch.steps || [];
  const edge = ch.id === 'cover' || ch.id === 'finale';
  if (steps.length > 6 || steps.length < (edge ? 1 : 3)) fail(w, `has ${steps.length} steps`);
  steps.forEach((s, j) => {
    stepCount++;
    if (!s.text) fail(`${w}.steps[${j}]`, 'missing text');
    else if (wc(s.text) > 30) fail(`${w}.steps[${j}]`, `${wc(s.text)} words (max 30)`);
    if (s.fact && (!s.fact.src || !s.fact.file || !s.fact.claim)) fail(`${w}.steps[${j}]`, 'fact needs claim, src and file');
    if (s.fact && s.fact.file && !dataFiles.includes(s.fact.file)) fail(`${w}.steps[${j}]`, `fact.file ${s.fact.file} is not a data file`);
  });
  const cp = ch.checkpoint;
  if (!cp || !cp.type) { fail(w, 'missing checkpoint'); return; }
  if (cp.type === 'quiz') {
    (cp.items || []).forEach((q, j) => {
      if (!Array.isArray(q.options) || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length)
        fail(`${w}.checkpoint.items[${j}]`, `answer ${q.answer} out of range`);
      if (!q.src) fail(`${w}.checkpoint.items[${j}]`, 'quiz item needs src');
    });
  }
  if (cp.type === 'pairs') (cp.pairs || []).forEach((pr, j) => {
    if (!['match', 'clash'].includes(pr.verdict)) fail(`${w}.checkpoint.pairs[${j}]`, `verdict ${pr.verdict}`);
  });
  if (cp.type === 'swipe') (cp.items || []).forEach((it, j) => {
    if (![true, false, 'kind of'].includes(it.verdict)) fail(`${w}.checkpoint.items[${j}]`, `verdict ${it.verdict}`);
    if (it.truth && wc(it.truth) > 25) fail(`${w}.checkpoint.items[${j}]`, `truth is ${wc(it.truth)} words (max 25)`);
  });
  if (ch.hand && (!ch.hand.word || !ch.hand.gloss)) fail(w, 'hand needs word and gloss');
});

const gaps = CHAPTERS.find((c) => c.id === 'gaps');
const KEYS = ['iron', 'vitaminB12', 'vitaminD', 'calcium', 'folate', 'zinc', 'magnesium', 'potassium', 'fiber', 'vitaminA', 'vitaminC', 'omega3'];
if (gaps && gaps.checkpoint && gaps.checkpoint.nutrients) {
  for (const k of KEYS) {
    const n = gaps.checkpoint.nutrients[k];
    if (!n) fail('gaps.checkpoint.nutrients', `missing ${k}`);
    else if (!n.why || !n.src || !Array.isArray(n.foods) || n.foods.length < 2 || n.foods.length > 4) fail(`gaps.checkpoint.nutrients.${k}`, 'needs why, src and 2 to 4 foods (Plan3 shows the first 3 the eating pattern allows)');
  }
} else fail('gaps', 'plan3 checkpoint needs nutrients');

if (problems.length) {
  console.error(`check-copy: ${problems.length} problem(s)`);
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
console.log(`check-copy OK: ${CHAPTERS.length} chapters, ${stepCount} steps, ${factCount} sourced items, ${strings.length} strings checked against ${refIndex.size} data refs in ${dataFiles.length} files.`);
