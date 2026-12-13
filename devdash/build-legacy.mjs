#!/usr/bin/env node
// Builds the private Relish dev dashboard: devdash/site/legacy.html, one self-contained file.
//   node devdash/build.mjs
// Inputs: devdash/data/latest.json (collect.mjs), the newest devdash/data/redteam-*.md, devdash/curated.json
// (hand-written audit verdicts, personas, competitors, gaps), devdash/data/glossary-check.txt if present.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const rd = (p) => fs.readFileSync(path.join(here, p), "utf8");
// Deliveries from the relish-food-worlds swarm (gitignored inbox): every .md file is shown as written, in name order;
// JSON files are listed with their item counts. Shown only on this private dashboard.
const FW = path.join(here, "..", "inbox", "food-worlds");
function foodWorlds() {
  if (!fs.existsSync(FW)) return "Not delivered yet.";
  const files = fs.readdirSync(FW).filter((f) => /\.(md|json)$/.test(f)).sort();
  if (!files.length) return "Not delivered yet.";
  return files.map((f) => {
    const t = fs.readFileSync(path.join(FW, f), "utf8");
    if (f.endsWith(".md")) return "### " + f + "\n" + t;
    let n = "?"; try { const j = JSON.parse(t); n = Array.isArray(j) ? j.length : Object.keys(j).length; } catch {}
    return "### " + f + "\nData file: " + n + " items (rendered views to come).";
  }).join("\n\n");
}
const S = JSON.parse(rd("data/latest.json"));
const C = JSON.parse(rd("curated.json"));
for (const k of ["people", "gaps", "competitors", "meta", "diya", "how", "changelog", "landing", "features", "pwa", "signups", "coaching"]) C[k] = fs.existsSync(path.join(here, `curated/${k}.md`)) ? rd(`curated/${k}.md`) : "(not written yet)";
const rtFiles = fs.readdirSync(path.join(here, "data")).filter((f) => /^redteam-\d{4}-\d{2}-\d{2}\.md$/.test(f)).sort();
const RT = rtFiles.length ? rd(`data/${rtFiles.at(-1)}`) : "No red-team run yet.";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Tiny Markdown: headings, tables, lists, bold, code, paragraphs. Enough for the red-team and research notes.
function md(src) {
  const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = []; const L = src.replace(/\r/g, "").split("\n"); let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (/^#{1,4} /.test(l)) { const n = l.match(/^#+/)[0].length; out.push(`<h${n + 2}>${inline(l.replace(/^#+ /, ""))}</h${n + 2}>`); i++; continue; }
    if (/^\|/.test(l)) { const rows = []; while (i < L.length && /^\|/.test(L[i])) { if (!/^\|[-| :]+\|$/.test(L[i])) rows.push(L[i].slice(1, -1).split("|").map((c) => c.trim())); i++; }
      out.push(`<div class="tw"><table class="stack"><thead><tr>${rows[0].map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue; }
    if (/^\s*[-*] /.test(l)) { const it = []; while (i < L.length && /^\s*[-*] /.test(L[i])) { it.push(L[i].replace(/^\s*[-*] /, "")); i++; } out.push(`<ul>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`); continue; }
    if (!l.trim()) { i++; continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(#|\||\s*[-*] )/.test(L[i])) { p.push(L[i]); i++; } out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("\n");
}

const pill = (s) => `<span class="pill ${s}">${{ ok: "Ready", warn: "Needs work", bad: "Blocker", info: "FYI" }[s] || s}</span>`;
const checks = [
  ...(S.checks || []).map((c) => ({ name: c.name, pass: c.pass, note: c.tail })),
  { name: "articles", pass: S.articleCheck.pass, note: S.articleCheck.errors.join("; ") },
  ...(C.extraChecks || []),
];
const policyHits = S.policy.reduce((t, p) => t + p.hits.length, 0);

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Relish dev dashboard</title>
<meta name="claude:search" content="A private developer dashboard for a nutrition library website: a deployment-readiness checklist, automated check results, policy scans, competitor analysis, coaching ideas and a daily red-team log. Tables and plain sections on a warm background; like an engineering status page or audit report.">
<style>
:root{color-scheme:light dark;--bg:#fbf6ee;--card:#fff;--ink:#231b14;--mute:#6b5a49;--line:#e8d9c6;--coral:#c4462c;--amber:#a76d12;--ok:#3f6b22;--warn:#9a6a00;--bad:#b3261e;--chip:#f3e7d6}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#18130f;--card:#221b15;--ink:#f6ecdf;--mute:#c4b29e;--line:#3d3127;--chip:#2e251d;--ok:#8fc56a;--warn:#e2b450;--bad:#ff8a7a;--amber:#e8a92a}}
:root[data-theme="dark"]{--bg:#18130f;--card:#221b15;--ink:#f6ecdf;--mute:#c4b29e;--line:#3d3127;--chip:#2e251d;--ok:#8fc56a;--warn:#e2b450;--bad:#ff8a7a;--amber:#e8a92a}
*{box-sizing:border-box;min-width:0} pre,.scroll{overflow-x:auto} code{overflow-wrap:anywhere} html{scroll-padding-top:60px}
@media(max-width:600px){table{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px}.stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;color:var(--mute)}.stack td:empty{display:none}} body{margin:0;overflow-x:clip;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1100px;margin:0 auto;padding:18px 16px 80px} h1{font:600 30px/1.15 Georgia,serif;margin:6px 0} h2{font:600 22px/1.2 Georgia,serif;margin:34px 0 10px;padding-top:16px;border-top:1px solid var(--line)}
h3,h4,h5,h6{margin:18px 0 6px} .mute{color:var(--mute)} code{font-size:13px;background:var(--chip);padding:1px 5px;border-radius:5px}
nav{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--line);display:flex;gap:4px;overflow-x:auto;padding:8px 16px;z-index:5}
nav a{color:var(--mute);text-decoration:none;font-size:14px;padding:5px 10px;border-radius:99px;white-space:nowrap} nav a:hover{background:var(--chip);color:var(--ink)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px} .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.big{font:600 34px/1 Georgia,serif} .pill{display:inline-block;font-size:12px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid currentColor}
.pill.ok{color:var(--ok)} .pill.warn{color:var(--warn)} .pill.bad{color:var(--bad)} .pill.info{color:var(--mute)}
.tw{overflow-x:auto} table{width:100%;border-collapse:collapse;font-size:14.5px} th,td{text-align:left;vertical-align:top;padding:7px 8px;border-bottom:1px solid var(--line)} th{color:var(--mute);font-weight:600}
details{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:8px 0} summary{cursor:pointer;font-weight:600}
.verdict{font:600 20px/1.3 Georgia,serif;padding:14px 16px;border-radius:14px;border:2px solid var(--warn);background:var(--card)}
.bar{height:10px;border-radius:99px;background:var(--chip);overflow:hidden} .bar i{display:block;height:100%;background:var(--amber)}
</style><script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script></head><body>
<nav><a href="#signups">Sign-ups (priority)</a><a href="#verdict">Verdict</a><a href="#ready">Ready to deploy?</a><a href="#checks">Checks</a><a href="#landing">First-visit flow</a><a href="#features">Why each feature</a><a href="#pwa">Installable app</a><a href="#worlds">Food worlds</a><a href="#coaching">Coaching prep</a><a href="#people">Who fails / thrives</a><a href="#gaps">Gaps</a><a href="#competitors">Competitors</a><a href="#meta">Meta ideas</a><a href="#redteam">Red-team</a><a href="#diya">For Diya</a><a href="#changelog">Changelog</a><a href="#how">How this updates</a></nav>
<main>
<p class="mute">Private · noindex · snapshot ${esc(S.generated.slice(0, 16).replace("T", " "))} UTC · build ${esc(S.branch)} @ ${esc(S.head)}</p>
<h1>Relish dev dashboard</h1>
<p>${esc(C.lede)}</p>

<h2 id="signups">Client sign-ups: the priority</h2>
${md(C.signups)}

<h2 id="verdict">Verdict</h2>
<div class="verdict">${esc(C.verdict)}</div>
<div class="grid" style="margin-top:12px">
<div class="card"><div class="big">${S.articles.total}</div>articles · ${S.articles.refEntries} reference entries · ${S.articles.distinctSources} distinct sources</div>
<div class="card"><div class="big">${checks.filter((c) => c.pass).length}/${checks.length}</div>checks passing</div>
<div class="card"><div class="big">${policyHits}</div>policy hits outside articles (fake proof, fictional experts, badges, wording)</div>
<div class="card"><div class="big">${S.articleCheck.notWritten.length}</div>planned articles not written yet · ${S.articleCheck.personasUncovered} research personas with no article</div>
</div>

<h2 id="ready">Ready to deploy? The checklist</h2>
<div class="tw"><table class="stack"><thead><tr><th>Item</th><th>Status</th><th>Evidence / what to do</th></tr></thead><tbody>
${C.readiness.map((r) => `<tr><td>${esc(r.item)}</td><td>${pill(r.status)}</td><td>${esc(r.note)}</td></tr>`).join("")}
</tbody></table></div>

<h2 id="checks">Automated checks and policy scans</h2>
<div class="tw"><table class="stack"><thead><tr><th>Check</th><th>Result</th><th>Note</th></tr></thead><tbody>
${checks.map((c) => `<tr><td>${esc(c.name)}</td><td>${pill(c.pass ? "ok" : "bad")}</td><td>${esc(c.note || "")}</td></tr>`).join("")}
</tbody></table></div>
<h3>Policy scan (outside article bodies)</h3>
<div class="tw"><table class="stack"><thead><tr><th>Scan</th><th>Hits</th><th>Where</th></tr></thead><tbody>
${S.policy.map((p) => `<tr><td>${esc(p.what)}</td><td>${p.hits.length ? pill("warn") + " " + p.hits.length : pill("ok")}</td><td><code>${esc(p.hits.slice(0, 8).join("  "))}${p.hits.length > 8 ? " …" : ""}</code></td></tr>`).join("")}
</tbody></table></div>
<details><summary>Planned articles not written yet (${S.articleCheck.notWritten.length})</summary><p><code>${esc(S.articleCheck.notWritten.join("  "))}</code></p></details>

<h2 id="landing">First-visit flow: what, why, and the experiment</h2>
${md(C.landing)}

<h2 id="features">Why each feature exists: the psychology and the rules</h2>
${md(C.features)}

<h2 id="pwa">Installable app, daily icons, widgets: what is possible</h2>
<p><b>Built 2026-12-13 (og):</b> manifest, install icons, offline service worker, today's mark in the browser tab, and <code>/icons</code> (today's mark, install button, the 365-day catalogue). Try: https://og.relish-nutrient-atlas.pages.dev/icons</p>
${md(C.pwa)}

<h2 id="coaching">Coaching prep: mentees, culture, the brief before each session</h2>
${md(C.coaching)}

<h2 id="worlds">Food worlds: personas, the kitchen building, savings, coaching puzzles</h2>
${md(foodWorlds())}

<h2 id="people">Who would fail, who would thrive</h2>
${md(C.people)}

<h2 id="gaps">The biggest gaps, ranked</h2>
${md(C.gaps)}

<h2 id="competitors">Competitors</h2>
${md(C.competitors)}

<h2 id="meta">Meta, double-meta, triple-meta</h2>
${md(C.meta)}

<h2 id="redteam">Latest red-team run</h2>
${md(RT)}

<h2 id="diya">For Diya, before her first clients</h2>
${md(C.diya)}

<h2 id="changelog">Changelog: defaults taken without asking</h2>
${md(C.changelog)}

<h2 id="how">How this dashboard updates</h2>
${md(C.how)}
<p class="mute">Built by devdash/build.mjs from devdash/data/latest.json, ${esc(rtFiles.at(-1) || "no red-team file")} and devdash/curated.json.</p>
</main></body></html>`;
fs.mkdirSync(path.join(here, "site"), { recursive: true });
fs.writeFileSync(path.join(here, "site/legacy.html"), html);
console.log(`wrote devdash/site/legacy.html (${Math.round(html.length / 1024)} KB)`);
