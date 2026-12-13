#!/usr/bin/env node
// Consultation prep pack: intake answers -> one private HTML page for Diya before a first call.
//   node tools/consult/make-prep-pack.mjs <intake.json> [--out tools/consult/out] [--site https://og.relish-nutrient-atlas.pages.dev]
// Deterministic: no model call, no network. Everything it says comes from knowledge.json (each fact carries its source)
// and the article catalog. It never sends anything; delivery is a separate, gated step (Amit's yes).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const inFile = args.find((a) => !a.startsWith("--"));
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
if (!inFile) { console.error("usage: make-prep-pack.mjs <intake.json> [--out dir] [--site url] [--catalog path]"); process.exit(2); }

const site = opt("--site", "https://og.relish-nutrient-atlas.pages.dev").replace(/\/$/, "");
const outDir = opt("--out", path.join(here, "out"));
const catalogPath = opt("--catalog", path.resolve(here, "../../src/articles/catalog.json"));
const K = JSON.parse(fs.readFileSync(path.join(here, "knowledge.json"), "utf8"));
const C = JSON.parse(fs.readFileSync(inFile, "utf8"));
const catalog = fs.existsSync(catalogPath) ? JSON.parse(fs.readFileSync(catalogPath, "utf8")) : [];

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const list = (v) => [].concat(v ?? []).filter(Boolean);
const lower = (s) => String(s ?? "").toLowerCase();

// Every answer the client gave, flattened into "signals" the knowledge rules match on.
const freeText = [C.goals_words, C.past_attempts, C.anything_else].map(lower).join(" ");
const signals = new Set([
  ...list(C.conditions), ...list(C.medicines), ...list(C.fasting), ...list(C.hard_moments), ...list(C.household),
  ...list(C.region_food), C.diet, C.relationship, C.weight_goal, C.age_band, C.movement, C.language,
].filter(Boolean).map(lower));
for (const [kw, sig] of Object.entries(K.textSignals || {})) if (freeText.includes(kw)) signals.add(sig);

const matches = (rule) => list(rule.when).some((w) => signals.has(lower(w)));
const rules = K.rules.filter(matches);
const always = K.rules.filter((r) => r.always);
const active = [...always, ...rules.filter((r) => !r.always)];

const sourceOf = (id) => K.sources[id];
const usedSources = new Set();
const cite = (ids) => list(ids).map((id) => { usedSources.add(id); return `<sup><a href="#src-${esc(id)}">[${esc(id)}]</a></sup>`; }).join("");

// Articles: score by tag/intent/title overlap with the rule's article queries.
function findArticles(queries, n = 3) {
  const qs = list(queries).map(lower);
  const scored = catalog.map((a) => {
    const hay = [a.title, a.dek, ...(a.tags || []), ...(a.intents || [])].map(lower).join(" | ");
    const s = qs.reduce((t, q) => t + (hay.includes(q) ? (lower(a.title).includes(q) ? 3 : 1) : 0), 0);
    return { a, s };
  }).filter((x) => x.s > 0).sort((x, y) => y.s - x.s);
  return scored.slice(0, n).map((x) => x.a);
}

const flags = active.flatMap((r) => list(r.refer).map((t) => ({ t, r })));
const say = active.flatMap((r) => list(r.say).map((t) => ({ t, r })));
const ask = active.flatMap((r) => list(r.ask));
const facts = [...new Map(active.flatMap((r) => list(r.facts)).map((f) => [f.t, f])).values()];
const swipe = [];
const seen = new Set();
// Round-robin: the best article for every topic first, then second-best, so no topic is crowded out.
for (const k of [0, 1]) for (const r of active) {
  const a = findArticles(r.articles, 4).filter((x) => !seen.has(x.slug))[0];
  if (a && swipe.length < 14 && (k === 0 || swipe.length < 10)) { seen.add(a.slug); swipe.push({ a, why: r.label }); }
}

const row = (k, v) => v && list(v).length ? `<tr><th>${esc(k)}</th><td>${esc(list(v).join(", "))}</td></tr>` : "";
const now = new Date().toISOString().slice(0, 10);
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Prep pack: ${esc(C.first_name)}</title>
<style>
:root{--bg:#fbf1e4;--card:#fffaf2;--ink:#2a2118;--mute:#6e5c4a;--line:#e2cdb4;--coral:#c9452e;--amber:#b8791a;--ok:#4f6b2a}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,sans-serif}
main{max-width:760px;margin:0 auto;padding:20px 16px 60px} h1,h2{font-family:Georgia,serif;line-height:1.15} h1{font-size:30px;margin:.2em 0}
h2{font-size:21px;margin:28px 0 8px;border-top:1px solid var(--line);padding-top:18px} .mute{color:var(--mute)} .warn{background:#fdecea;border:1px solid #f2b8ae;border-radius:14px;padding:12px 14px}
table{width:100%;border-collapse:collapse;font-size:15px} th,td{text-align:left;vertical-align:top;padding:6px 8px;border-bottom:1px solid var(--line)} th{width:38%;color:var(--mute);font-weight:600}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:8px 0} .say{border-left:4px solid var(--amber)}
.flag{border-left:4px solid var(--coral)} q{font-style:italic} sup a{color:var(--amber);text-decoration:none} li{margin:4px 0} .tag{font-size:12px;color:var(--mute)}
</style></head><body><main>
<p class="mute">Relish · private prep pack · made ${now} · ${C.$comment ? "<b>TEST CLIENT, not a real person</b>" : "contains health information: do not forward"}</p>
<h1>Before you meet ${esc(C.first_name)}</h1>
<p>${esc(C.goals_words || "")}</p>

<h2>1. Check first: reasons to involve a doctor or dietitian</h2>
${flags.length ? flags.map((f) => `<div class="card flag">${esc(f.t)} <span class="tag">(${esc(f.r.label)})</span></div>`).join("") : `<p class="mute">Nothing in the form triggers a referral. Ask about medicines anyway.</p>`}
<p class="warn">${esc(K.scope)}</p>

<h2>2. Who she is, in her answers</h2>
<table>${row("Age", C.age_band)}${row("Most comfortable language", C.language)}${row("Food she grew up on", C.region_food)}${row("How she eats", C.diet)}${row("Who cooks and eats with her", C.household)}${row("Weight goal", C.weight_goal)}${row("Doctor has mentioned", C.conditions)}${row("Medicines", C.medicines)}${row("Fasting", C.fasting)}${row("Hardest moments", C.hard_moments)}${row("How food feels now", C.relationship)}${row("Movement", C.movement)}</table>
${C.past_attempts ? `<p><b>Tried before:</b> ${esc(C.past_attempts)}</p>` : ""}${C.anything_else ? `<p><b>Also:</b> ${esc(C.anything_else)}</p>` : ""}

<h2>3. Things you could say</h2>
${say.map((s) => `<div class="card say"><q>${esc(s.t)}</q> <span class="tag">(${esc(s.r.label)})</span></div>`).join("")}

<h2>4. Questions to ask her</h2>
<ol>${[...new Set(ask)].map((q) => `<li>${esc(q)}</li>`).join("")}</ol>

<h2>5. Facts to have ready, with sources</h2>
<ul>${facts.map((f) => `<li>${esc(f.t)}${cite(f.src)}</li>`).join("")}</ul>

<h2>6. Swipe file: Relish pages to send her</h2>
${swipe.length ? `<ul>${swipe.map((x) => `<li><a href="${site}/articles/${esc(x.a.slug)}">${esc(x.a.title)}</a>: ${esc(x.a.dek || "")} <span class="tag">(${esc(x.why)})</span></li>`).join("")}</ul>` : `<p class="mute">No matching articles found in the catalog.</p>`}

<h2>Sources</h2>
<ol class="mute">${[...usedSources].map((id) => { const s = sourceOf(id) || { t: "UNRESOLVED source id" }; return `<li id="src-${esc(id)}">[${esc(id)}] ${esc(s.t)}${s.url ? ` · <a href="${esc(s.url)}">${esc(s.url)}</a>` : ""}${s.read ? ` · read: ${esc(s.read)}` : ""}</li>`; }).join("")}</ol>
<p class="mute">Matched topics: ${esc(active.map((r) => r.label).join(" · "))}. Generated by tools/consult/make-prep-pack.mjs from knowledge.json; not medical advice.</p>
</main></body></html>`;

fs.mkdirSync(outDir, { recursive: true });
const slug = lower(C.first_name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client";
const out = path.join(outDir, `prep-${slug}-${now}.html`);
fs.writeFileSync(out, html);
console.log(`wrote ${out}: ${active.length} topics, ${flags.length} referral checks, ${say.length} lines, ${facts.length} facts, ${swipe.length} articles`);
const missing = [...usedSources].filter((id) => !K.sources[id]);
if (missing.length) { console.error(`UNRESOLVED source ids: ${missing.join(", ")}`); process.exit(1); }
