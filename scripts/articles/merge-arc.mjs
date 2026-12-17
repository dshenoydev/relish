// The instructive top of each article: the point, the proof, why, this week's plan, and what it means for women.
// Written one file per article in research/25-arc/<slug>.json; this checks them and merges `arc` + new refs into
// src/articles/content/<slug>.json.   node scripts/articles/merge-arc.mjs [--write] [--also ../relish-og] [slug ...]
import fs from "node:fs"; import path from "node:path";
const args = process.argv.slice(2), WRITE = args.includes("--write"), ai = args.indexOf("--also"), ALSO = ai >= 0 ? args[ai + 1] : null;
const only = args.filter((x, i) => !x.startsWith("--") && !(ai >= 0 && i === ai + 1));
const DIR = "research/25-arc", words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const STATUS = new Set(["men-only", "mostly-men", "tested", "women-only", "unclear"]);
const BAN = [/\bclean(ing|se|er)? eat/i, /\beat clean\b/i, /\bcheat/i, /detox/i, /guilt[- ]free/i, /superfood/i, /boosts? (your )?immun/i, /fat[- ]burning/i, /\bcalori/i, /\bkcal\b/i, /dietitian/i, /licensed/i, /wansink/i, /storhaug/i, /streak/i, /—/];
const SUPP = /\b(take|try|buy|start|add)\b[^.]{0,30}\b(supplements?|capsules?|protein powder|multivitamin)\b/i;
let errors = 0, done = 0; const err = (s, m) => { errors++; console.log(`ERROR ${s}: ${m}`); };
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith(".json")).sort()) {
  const slug = f.slice(0, -5); if (only.length && !only.includes(slug)) continue;
  let a, c; try { a = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch (e) { err(slug, "bad JSON " + e.message); continue; }
  const cf = `src/articles/content/${slug}.json`; if (!fs.existsSync(cf)) { err(slug, "no such article"); continue; }
  c = JSON.parse(fs.readFileSync(cf, "utf8")); const before = errors;
  for (const k of Object.keys(a)) if (!["slug", "point", "proof", "why", "plan", "women", "refs", "who"].includes(k)) err(slug, `unknown key ${k}`);
  const refs = { ...c.refs, ...(a.refs || {}) };
  for (const [k, r] of Object.entries(a.refs || {})) { if (!r.title || !/^https:\/\//.test(r.url || "")) err(slug, `ref ${k} needs title and https url`); if (c.refs?.[k] && c.refs[k].url !== r.url) err(slug, `ref id ${k} already means something else`); }
  const cite = (w, l) => { if (!Array.isArray(l)) return err(slug, `${w}.src must be a list`); for (const k of l) if (!refs[k]) err(slug, `${w}: no ref "${k}"`); };
  if (!a.point || words(a.point) > 26) err(slug, `point ${words(a.point)} words (max 26)`);
  if (words(a.proof?.text) < 8 || words(a.proof?.text) > 42) err(slug, `proof ${words(a.proof?.text)} words (8-42)`); cite("proof", a.proof?.src); if (!a.proof?.src?.length) err(slug, "proof needs a source");
  if (words(a.why?.text) < 8 || words(a.why?.text) > 50) err(slug, `why ${words(a.why?.text)} words (8-50)`); cite("why", a.why?.src);
  if (a.plan?.length !== 3 || a.plan.some((x) => words(x) > 18)) err(slug, "plan must be 3 lines of 18 words or fewer");
  if (a.women) { if (!STATUS.has(a.women.status)) err(slug, `women.status ${a.women.status}`); if (words(a.women.text) > 55) err(slug, `women ${words(a.women.text)} words (max 55)`); cite("women", a.women.src); }
  const menOnly = Object.entries(a.who || {}).filter(([, w]) => w.men > 0 && w.women === 0).map(([k]) => k);
  if (menOnly.length && !a.women) err(slug, `uses men-only studies (${menOnly}) but has no women line`);
  for (const k of [...(a.proof?.src || []), ...(a.why?.src || []), ...(a.women?.src || [])]) if (/pubmed|doi\.org|PMC/.test(refs[k]?.url || "") && !a.who?.[k]) err(slug, `who: missing study "${k}"`);
  for (const [k, w] of Object.entries(a.who || {})) { if (!refs[k]) err(slug, `who: no ref "${k}"`); if (!["FULL", "ABSTRACT", "SUMMARY", "NOT READ"].includes(w.read)) err(slug, `who.${k}.read`); if (w.n != null && w.women != null && w.men != null && w.women + w.men !== w.n) err(slug, `who.${k}: ${w.women}+${w.men} is not ${w.n}`); }
  const own = JSON.stringify([a.point, a.proof, a.why, a.plan, a.women]); for (const r of BAN) if (r.test(own)) err(slug, `banned ${r}`); if (SUPP.test(own)) err(slug, "reads like a supplement recommendation");
  if (errors > before) continue; done++;
  if (WRITE) for (const root of [".", ALSO].filter(Boolean)) {
    const p = path.join(root, cf), raw = fs.readFileSync(p, "utf8"), x = JSON.parse(raw); const { point, proof, why, plan, women } = a;
    x.arc = { point, proof, why, plan, ...(women ? { women } : {}) }; x.refs = { ...x.refs, ...(a.refs || {}) };
    const ind = raw.match(/^\{\r?\n( +)/)?.[1].length ?? 0; let t = JSON.stringify(x, null, ind) + (raw.endsWith("\n") ? "\n" : ""); if (raw.includes("\r\n")) t = t.replace(/\n/g, "\r\n"); fs.writeFileSync(p, t);
  }
}
console.log(`${done} arcs ok, ${errors} errors${WRITE ? ", written" : ""}`); process.exit(errors ? 1 : 0);
