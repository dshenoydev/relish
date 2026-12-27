#!/usr/bin/env node
// Checks every picture-strip file (src/articles/pics/data/*.json) against its article.
//   node scripts/articles/check-pics.mjs [slug ...]        exit 1 on any error
// Errors: a key that points at no step; an unknown frame kind or object; a frame with no caption; a choice whose
// options have no frames; a NUMBER in a picture (caption, amount words, names, minutes) that the step's own sentence
// (or its cited fact) does not contain; a strip on a quiet page.
// --queue <file.tsv> also (re)writes the sweep queue: one row per article section and per plan step.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const DATA = path.join(ROOT, "src/articles/pics/data"), CONTENT = path.join(ROOT, "src/articles/content");
const src = (f) => fs.readFileSync(path.join(ROOT, "src/articles/pics", f), "utf8");
const KINDS = src("frames.jsx").match(/const KINDS = \{([^}]+)\}/)[1].split(",").map((x) => x.split(":")[0].trim());
const OBJECTS = [...src("objects.jsx").match(/const OBJECTS = \{([\s\S]+?)\};/)[1].matchAll(/(\w+):/g)].map((m) => m[1])
  .concat([...src("objects2.jsx").match(/export const OBJECTS2 = \{([\s\S]+?)\};/)[1].matchAll(/(\w+):/g)].map((m) => m[1]), [...src("objects3.jsx").match(/export const OBJECTS3 = \{([\s\S]+?)\};/)[1].matchAll(/(\w+):/g)].map((m) => m[1]), "spoon");

const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twice: 2, half: 0.5, "½": 0.5, "¼": 0.25, "¾": 0.75, a: null };
/** every number in a text, digits and words alike, as a set of strings */
function numbers(text) {
  const out = new Set();
  const t = String(text).toLowerCase().replace(/(\d)\s*\/\s*(\d)/g, (_, a, b) => ` ${a / b} `);
  for (const m of t.matchAll(/\d+(?:\.\d+)?|½|¼|¾|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twice|half)\b/g)) {
    const v = WORDS[m[0]] ?? Number(m[0]);
    if (v !== null && !Number.isNaN(v)) out.add(String(v));
  }
  return out;
}
const stringsOf = (v, out = []) => { if (typeof v === "string") out.push(v); else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (!["o", "k", "fill", "liquid", "stream", "band", "color", "lid", "size", "where", "vessel", "flame", "label"].includes(k)) stringsOf(x, out); } return out; };
const objectsOf = (v, out = []) => { if (v && typeof v === "object") { if (typeof v.o === "string") out.push(v.o); for (const x of Object.values(v)) objectsOf(x, out); } return out; };

const args = process.argv.slice(2), qi = args.indexOf("--queue"), queue = qi >= 0 ? args.splice(qi, 2)[1] : null;
const files = fs.existsSync(DATA) ? fs.readdirSync(DATA).filter((f) => f.endsWith(".json") && (!args.length || args.includes(f.slice(0, -5)))) : [];
let errors = 0, strips = 0, frames = 0;
const err = (slug, k, msg) => { errors++; console.log(`ERROR ${slug} ${k}: ${msg}`); };
// same rule as src/guide/quiet.js
const quiet = (a) => a.sensitive || (a.tags || []).some((t) => /eating-disorder|binge|arfid|crisis|grief|recovery|body-image/i.test(t));

for (const f of files) {
  const slug = f.slice(0, -5), raw = JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
  const artFile = path.join(CONTENT, f);
  if (!fs.existsSync(artFile)) { err(slug, "-", "no such article"); continue; }
  const a = JSON.parse(fs.readFileSync(artFile, "utf8"));
  if (raw.slug !== slug) err(slug, "-", `slug field says ${raw.slug}`);
  if (quiet(a)) err(slug, "-", "quiet page: no picture strips here");
  const textFor = (k) => {
    let m = k.match(/^plan\.(\d+)$/); if (m) return a.arc?.plan?.[+m[1]];
    m = k.match(/^s(\d+)\.(\d+)$/); const st = m && a.sections?.[+m[1]]?.steps?.[+m[2]];
    return st ? `${st.text} ${st.fact?.claim || ""}` : undefined;
  };
  for (const [k, s0] of Object.entries(raw.strips || {})) {
    strips++;
    const own = textFor(k);
    if (own === undefined) { err(slug, k, "no such step in the article"); continue; }
    let s = s0, lists;
    if (s0.same) {
      s = raw.strips[s0.same];
      if (!s || s.same) { err(slug, k, `"same" points at ${s0.same}, which is not a plain strip`); continue; }
      lists = s0.only ? [[s0.only, s.frames?.[s0.only]]] : null;
      if (s0.only && !s.frames?.[s0.only]) { err(slug, k, `no "${s0.only}" frames in ${s0.same}`); continue; }
    }
    if (!s.title) err(slug, k, "no title");
    if (s.badge && !["tested", "tradition"].includes(s.badge)) err(slug, k, `unknown badge ${s.badge}`);
    if (!lists) lists = s.choice ? s.choice.options.map((o) => [o.id, s.frames?.[o.id]]) : [["", s.frames]];
    // a reused strip may also draw on the sentence it was first made for
    const allowed = numbers(`${own} ${s0.same ? textFor(s0.same) || "" : ""}`);
    for (const [opt, list] of lists) {
      const at = opt ? `${k}[${opt}]` : k;
      if (!Array.isArray(list) || !list.length) { err(slug, at, "no frames"); continue; }
      list.forEach((fr, i) => {
        frames++;
        if (!KINDS.includes(fr.k)) err(slug, `${at}#${i + 1}`, `unknown kind ${fr.k}`);
        if (!fr.cap) err(slug, `${at}#${i + 1}`, "no caption");
        for (const o of objectsOf(fr)) if (!OBJECTS.includes(o)) err(slug, `${at}#${i + 1}`, `unknown object ${o}`);
        const seen = numbers(stringsOf(fr).join(" "));
        if (fr.minutes !== undefined) seen.add(String(fr.minutes));
        for (const n of seen) if (!allowed.has(n)) err(slug, `${at}#${i + 1}`, `the picture says ${n}, the sentence does not: "${String(own).slice(0, 90)}"`);
      });
    }
  }
}
console.log(`pics: ${files.length} articles, ${strips} strips, ${frames} frames, ${errors} errors`);

if (queue) {
  // keep what earlier passes recorded; add rows for anything new
  const head = ["article", "part", "what", "has_picture", "kind", "right_picture", "checked_by", "gist", "pass"];
  const old = new Map();
  if (fs.existsSync(queue)) for (const line of fs.readFileSync(queue, "utf8").split(/\r?\n/).slice(1)) { const c = line.split("\t"); if (c[1]) old.set(`${c[0]}\t${c[1]}`, c); }
  const rank = (a) => (a.kind === "rescue" ? 0 : 1);
  const arts = fs.readdirSync(CONTENT).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(CONTENT, f), "utf8")));
  arts.sort((x, y) => (y.slug === "swap-it-in") - (x.slug === "swap-it-in") || rank(x) - rank(y) || x.slug.localeCompare(y.slug));
  const rows = [];
  for (const a of arts) {
    const pf = path.join(DATA, `${a.slug}.json`), p = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, "utf8")).strips : {};
    const kindOf = (s) => { const b = s?.same ? p[s.same] : s; const fr = b && (Array.isArray(b.frames) ? b.frames : Object.values(b.frames || {})[0]); return fr ? [...new Set(fr.map((x) => x.k))].join("+") : ""; };
    const row = (part, what, has, kind) => { const o = old.get(`${a.slug}\t${part}`) || []; rows.push([a.slug, part, what, quiet(a) ? "quiet" : has ? "yes" : "no", kind, o[5] || "", o[6] || "", o[7] || "", o[8] || "0"]); };
    (a.arc?.plan || []).forEach((t, i) => row(`plan.${i}`, t.slice(0, 70), !!p[`plan.${i}`], kindOf(p[`plan.${i}`])));
    (a.sections || []).forEach((s, i) => { const ks = s.steps.map((_, j) => `s${i}.${j}`).filter((k) => p[k]); row(`s${i}`, s.title.slice(0, 70), ks.length > 0, ks.length ? `${ks.length}/${s.steps.length} steps` : ""); });
  }
  fs.writeFileSync(queue, [head, ...rows].map((r) => r.join("\t")).join("\n") + "\n");
  const n = (f) => rows.filter(f).length;
  console.log(`queue: ${arts.length} articles, ${rows.length} rows; plan steps with a picture ${n((r) => r[1].startsWith("plan") && r[3] === "yes")}/${n((r) => r[1].startsWith("plan"))}; sections ${n((r) => !r[1].startsWith("plan") && r[3] === "yes")}/${n((r) => !r[1].startsWith("plan"))}; quiet rows ${n((r) => r[3] === "quiet")}`);
}
process.exit(errors ? 1 : 0);
