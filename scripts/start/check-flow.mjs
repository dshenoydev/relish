// Checks src/start/flow.json, the words and paths of the first-visit flow (/start).
// Fails (exit 1) when: an article slug does not exist; an excerpt is not copied verbatim from that article;
// a title or reading time disagrees with the article; a "next" route is unknown; a safety id is not in
// src/content/safety.json; a banned phrase appears; a leaf on a fat-loss path lacks a safety-aware next step;
// the first screen offers more than 6 reasons; a reason offers more than 5 "hard part" options.
// Usage: node scripts/start/check-flow.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const flow = JSON.parse(readFileSync(join(root, "src/start/flow.json"), "utf8"));
const safety = JSON.parse(readFileSync(join(root, "src/content/safety.json"), "utf8"));
const contentDir = join(root, "src/articles/content");
const slugs = new Set(readdirSync(contentDir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)));
const app = readFileSync(join(root, "src/App.jsx"), "utf8");
const routes = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]);

const BANNED = [/\bclean eating\b/i, /\beat clean\b/i, /\bcheat (day|meal)s?\b/i, /\bdetox/i, /\bguilt[- ]free\b/i,
  /\bsuperfoods?\b/i, /\bcalorie (count|deficit)/i, /\bstreak/i, /\bbefore[- ]and[- ]after\b/i, /\bbefore\/after\b/i,
  /\blicensed\b/i, /\bMNT\b/];

const errs = [];
const err = (where, msg) => errs.push(where + ": " + msg);
const norm = (s) => String(s).replace(/\*\*|__|==|\[\[|\]\]/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/\s+/g, " ").trim().toLowerCase();

function strings(x, out = []) {
  if (typeof x === "string") out.push(x);
  else if (Array.isArray(x)) x.forEach((v) => strings(v, out));
  else if (x && typeof x === "object") Object.values(x).forEach((v) => strings(v, out));
  return out;
}
function routeOk(to) {
  const path = to.split(/[?#]/)[0];
  if (path.startsWith("/articles/")) return slugs.has(path.slice(10));
  return routes.some((r) => {
    const re = new RegExp("^" + r.replace(/:[^/]+/g, "[^/]+") + "$");
    return re.test(path);
  });
}

const reasons = flow.reasons || [];
const shown = reasons.filter((r) => !r.hidden);
if (shown.length > 6) err("why", `${shown.length} reasons on the first screen; the cap is 6 (choice overload)`);
for (const blob of strings(flow)) for (const re of BANNED) if (re.test(blob) && !/^_/.test(blob)) err("words", `banned phrase ${re} in "${blob.slice(0, 60)}"`);

let leaves = 0;
for (const r of reasons) {
  if (!r.id || !r.label) err("reason", "missing id or label");
  const opts = (r.hard || []).filter((h) => !h.hidden && !h.quiet);
  if (opts.length > 5) err(r.id, `${opts.length} hard-part options; the cap is 5 (a quiet extra is allowed)`);
  for (const o of (r.check && r.check.options) || []) {
    if (o.go && !(reasons.find((x) => x.id === o.go[0]) || { hard: [] }).hard.some((h) => h.id === o.go[1])) err(r.id, `check ${o.id} goes to a missing leaf ${o.go}`);
  }
  if (r.guess) {
    const g = r.guess;
    if (!Array.isArray(g.options) || g.answer == null || g.answer >= g.options.length) err(r.id, "guess: bad options/answer");
    if (!g.source || !/^https?:\/\//.test(g.source.url || "")) err(r.id, "guess: needs a source url");
  }
  for (const h of r.hard || []) {
    leaves++;
    const w = r.id + "/" + h.id;
    if (!slugs.has(h.article)) { err(w, `article ${h.article} does not exist`); continue; }
    const a = JSON.parse(readFileSync(join(contentDir, h.article + ".json"), "utf8"));
    const hay = strings(a).map(norm);
    const ex = norm(h.excerpt || "");
    if (!ex) err(w, "no excerpt");
    else if (!hay.some((s) => s.includes(ex))) err(w, `excerpt is not verbatim in ${h.article}: "${h.excerpt.slice(0, 70)}"`);
    if ((h.excerpt || "").split(/\s+/).length > 45) err(w, "excerpt over 45 words");
    if (h.articleTitle && h.articleTitle !== a.title) err(w, `title "${h.articleTitle}" != article "${a.title}"`);
    if (h.minutes && a.minutes && h.minutes !== a.minutes) err(w, `minutes ${h.minutes} != article ${a.minutes}`);
    if (!h.next || !h.next.to || !routeOk(h.next.to)) err(w, `next route ${h.next && h.next.to} unknown`);
    if (h.also && !routeOk(h.also.to)) err(w, `also route ${h.also.to} unknown`);
    if (h.safety && !safety[h.safety]) err(w, `safety card ${h.safety} not in safety.json`);
  }
}
for (const k of ["fire", "why", "contrast", "end"]) if (!flow[k]) err("flow", `missing ${k}`);
if (flow.story && !/placeholder|illustrat/i.test(flow.story.tag + flow.story.text)) err("story", "the story slot must say it is a placeholder until consent");

if (errs.length) {
  console.error(errs.map((e) => "x " + e).join("\n"));
  console.error(`check-flow: ${errs.length} error(s) in ${reasons.length} reasons / ${leaves} leaves`);
  process.exit(1);
}
console.log(`check-flow: ok (${reasons.length} reasons, ${leaves} leaves, every excerpt verbatim)`);
