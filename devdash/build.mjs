#!/usr/bin/env node
// Builds the private Relish dev dashboard: devdash/site/index.html (+ site/img/, site/briefs/).
//   node devdash/build.mjs
// Design (2026-12-13 redesign): a glanceable landing (the road to the first client, who we're waiting on, four numbers,
// what's new, the sections as tiles), then one page per section whose cards open as drop-downs. Search covers every
// card. Client code: devdash/app.js + app.css (inlined). The pre-redesign page: node devdash/build-legacy.mjs.
// Inputs: data/latest.json (collect.mjs), newest data/redteam-*.md, curated.json, curated/*.md, curated/waiting.json,
// inbox/food-worlds/ (gitignored), img/*.png (screenshots of the og preview).
import { womenMd, foodsMd } from "./evidence-sections.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const rd = (p) => fs.readFileSync(path.join(here, p), "utf8");
const has = (p) => fs.existsSync(path.join(here, p));
const S = JSON.parse(rd("data/latest.json"));
const C = JSON.parse(rd("curated.json"));
const cur = (k) => (has(`curated/${k}.md`) ? rd(`curated/${k}.md`) : "");
const rtFiles = fs.readdirSync(path.join(here, "data")).filter((f) => /^redteam-\d{4}-\d{2}-\d{2}\.md$/.test(f)).sort();
const RT = rtFiles.length ? rd(`data/${rtFiles.at(-1)}`) : "No red-team run yet.";
const FW = path.join(here, "..", "inbox", "food-worlds");
function foodWorlds() {
  const files = fs.existsSync(FW) ? fs.readdirSync(FW).filter((f) => /\.(md|json)$/.test(f)).sort() : [];
  if (!files.length) return "The relish-food-worlds research team delivers here: personas weighted by real data, the kitchen building, the savings and pricing study, coaching puzzles.\n\n### Not delivered yet\nNothing has arrived in `inbox/food-worlds/` so far. This section fills itself on the next build after it does.";
  return files.map((f) => {
    const t = fs.readFileSync(path.join(FW, f), "utf8");
    if (f.endsWith(".md")) return "### " + f.replace(/\.md$/, "") + "\n" + t.replace(/^#{1,3} /gm, "#### ");
    let n = "?"; try { const j = JSON.parse(t); n = Array.isArray(j) ? j.length : Object.keys(j).length; } catch {}
    return "### " + f + "\nData file with " + n + " items.";
  }).join("\n\n");
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inline = (t) => esc(t)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${a}</a>`)
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<i>$2</i>").replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
const plain = (t) => String(t).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`#>|]/g, "").replace(/\s+/g, " ").trim();
function md(src) {
  const out = []; const L = String(src).replace(/\r/g, "").split("\n"); let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (/^#{1,6} /.test(l)) { const n = Math.min(6, l.match(/^#+/)[0].length + 1); out.push(`<h${n}>${inline(l.replace(/^#+ /, ""))}</h${n}>`); i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < L.length && /^\|/.test(L[i])) { if (!/^\|[-| :]+\|\s*$/.test(L[i])) rows.push(L[i].trim().slice(1, -1).split("|").map((c) => c.trim())); i++; }
      const h = rows[0];
      out.push(`<div class="tw"><table><thead><tr>${h.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c, k) => `<td data-l="${esc(plain(h[k] || ""))}">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.) /.test(l)) {
      const ord = /^\s*\d+\. /.test(l); const it = [];
      while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) { const ind = L[i].match(/^\s*/)[0].length; it.push({ ind, t: L[i].replace(/^\s*([-*]|\d+\.) /, "") }); i++; }
      const base = it[0].ind; const tag = ord ? "ol" : "ul"; let h = `<${tag}>`; let inSub = false; let first = true;
      for (const x of it) {
        if (x.ind > base) { h += (inSub ? "" : "<ul>") + `<li>${inline(x.t)}</li>`; inSub = true; }
        else { if (inSub) { h += "</ul>"; inSub = false; } h += (first ? "" : "</li>") + `<li>${inline(x.t)}`; first = false; }
      }
      if (inSub) h += "</ul>";
      out.push(h + `</li></${tag}>`); continue;
    }
    if (/^> /.test(l)) { const q = []; while (i < L.length && /^> /.test(L[i])) { q.push(L[i].slice(2)); i++; } out.push(`<blockquote>${inline(q.join(" "))}</blockquote>`); continue; }
    if (!l.trim()) { i++; continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(#|\||\s*([-*]|\d+\.) |> )/.test(L[i])) { p.push(L[i]); i++; }
    out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("\n");
}
const firstSentence = (t, n = 170) => { const s = plain(String(t).replace(/^\s*([-*]|\d+\.)\s+/gm, "")).replace(/^Status:\s*/i, "").replace(/\.{2,}/g, ".").replace(/\.\s*\./g, "."); const m = s.match(/^(.{20,}?[.!?])(\s|$)/); const r = m ? m[1] : s; return r.length > n ? r.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : r; };
const slug = (t) => plain(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "card";

// Split a Markdown section into an intro and cards. Cards = "### " blocks; failing that "## " blocks; failing that the
// rows of its first table (title = the bold text in the row, else the first non-number cell).
function toCards(src) {
  const text = String(src).replace(/\r/g, "");
  for (const lvl of ["### ", "## "]) {
    const parts = text.split(new RegExp(`^${lvl}`, "m"));
    if (parts.length > 1) {
      const used = new Set();
      return { intro: md(parts[0]), introText: plain(parts[0]), cards: parts.slice(1).map((p) => {
        const nl = p.indexOf("\n"); const title = (nl < 0 ? p : p.slice(0, nl)).trim(); const body = nl < 0 ? "" : p.slice(nl + 1);
        let id = slug(title); while (used.has(id)) id += "-2"; used.add(id);
        return { id, title: plain(title).replace(/:$/, ""), glance: firstSentence(body), html: md(body), text: plain(title + " " + body) };
      }) };
    }
  }
  const tm = text.match(/^\|.*\|\s*$(\n^\|.*\|\s*$)+/m);
  if (tm) {
    const rows = tm[0].split("\n").filter((r) => r.trim() && !/^\|[-| :]+\|\s*$/.test(r)).map((r) => r.trim().slice(1, -1).split("|").map((c) => c.trim()));
    const h = rows[0]; const intro = text.slice(0, tm.index); const after = text.slice(tm.index + tm[0].length);
    const used = new Set();
    const cards = rows.slice(1).map((r) => {
      const bold = r.map((c) => (c.match(/\*\*(.+?)\*\*/) || [])[1]).find(Boolean);
      const ti = bold ? -1 : r.findIndex((c) => !/^\d+$/.test(c));
      const title = plain(bold || r[ti] || r[0]).replace(/[:.]$/, "");
      let id = slug(title); while (used.has(id)) id += "-2"; used.add(id);
      const rest = plain(r.slice(0, -1).filter((_, k) => k !== ti).join(". ").replace(bold ? `**${bold}**` : "\u0000", "")).replace(/^\d+[.\s]*/, "").replace(/^[.:\s]+/, "").replace(/^./, (c) => c.toUpperCase());
      const html = `<dl class="kv">${r.map((c, k) => (/^#?$/.test(h[k] || "") && /^\d+$/.test(c)) ? "" : `<dt>${inline(h[k] || "")}</dt><dd>${inline(c)}</dd>`).join("")}</dl>`;
      return { id, title, glance: firstSentence(rest), html, text: plain(r.join(" ")) };
    });
    if (after.trim()) cards.push({ id: "notes", title: "Notes", glance: firstSentence(after), html: md(after), text: plain(after) });
    return { intro: md(intro), introText: plain(intro), cards };
  }
  return { intro: "", introText: "", cards: [{ id: "all", title: "Everything here", glance: firstSentence(text), html: md(text), text: plain(text) }] };
}

// ---- sections, in reading order (the spine). band = which group of tiles on the landing page.
const readyCards = C.readiness.map((r) => ({ id: slug(r.item), title: plain(r.item), status: r.status, glance: firstSentence(r.note), html: `<p>${inline(r.note)}</p>`, text: plain(r.item + " " + r.note) }));
const checks = [...(S.checks || []).map((c) => ({ name: c.name, pass: c.pass, note: c.tail })), { name: "articles", pass: S.articleCheck.pass, note: S.articleCheck.errors.join("; ") }, ...(C.extraChecks || [])];
const policyHits = S.policy.reduce((t, p) => t + p.hits.length, 0);
readyCards.unshift({ id: "checks", title: "Automated checks and policy scans", glance: `${checks.filter((c) => c.pass).length} of ${checks.length} checks pass; ${policyHits} policy hits outside the articles.`, html: `<div data-chart="checks"></div><div data-chart="policy"></div><details class="inner"><summary>Planned articles not written yet (${S.articleCheck.notWritten.length})</summary><p>${S.articleCheck.notWritten.map((x) => `<code>${esc(x)}</code>`).join(" ")}</p></details>`, text: "checks policy scans " + checks.map((c) => c.name).join(" ") });
readyCards.unshift({ id: "library", title: "The library in one chart", glance: `${S.articles.total} articles from ${S.articles.distinctSources.toLocaleString("en")} distinct sources; tap a bar for its count.`, html: `<div data-chart="kinds"></div>`, text: "articles library kinds sources" });

const SECTIONS = [
  { id: "signups", band: "now", title: "Client sign-ups", img: "diya.png", glance: "The priority. One missing piece blocks bookings: Diya's booking link.", src: cur("signups") },
  { id: "ready", band: "now", title: "Is it ready?", img: "articles.png", glance: firstSentence(C.verdict), custom: { intro: `<p class="verdict">${inline(C.verdict)}</p>`, introText: plain(C.verdict), cards: readyCards } },
  { id: "changelog", band: "now", title: "What changed", glance: "Every default taken without asking, newest first, with how to reverse it.", src: cur("changelog") },
  { id: "women", band: "now", title: "Who was studied", glance: "How many of our sources tested women, men or both, and what each article says to women.", src: womenMd() },
  { id: "foods", band: "product", title: "Foods in the plate builder", img: "plate.png", glance: "11,751 foods by cuisine and diet, and the gaps we know about.", src: foodsMd() },
  { id: "alive", band: "now", title: "The site comes alive", img: "alive.png", glance: "First-visit tour, tab intros, look switch, sample chat: watch the two recordings.", src: cur("alive") },
  { id: "design", band: "product", title: "Design that teaches", img: "design.png", glance: "How the best-funded sites hold attention, what is fair to borrow, and the rules we now build by. Starts with a question to guess.", src: cur("design") },
  { id: "landing", band: "product", title: "First-visit flow", img: "start.png", glance: "\"Why are you here?\" in one or two minutes, to one useful thing. Two skins, an experiment, the psychology.", src: cur("landing") },
  { id: "features", band: "product", title: "Why each feature exists", img: "home.png", glance: "Every feature: the psychology behind it, the rule it follows, and the source.", src: cur("features") },
  { id: "pwa", band: "product", title: "Installable app", img: "icons.png", glance: "Relish installs from the phone browser, with a mark for every day of the year. What platforms allow, with sources.", src: "Built 2026-12-13 on the og preview: manifest, install icons, offline service worker, today's mark in the tab, and `/icons`. Try https://og.relish-nutrient-atlas.pages.dev/icons\n\n" + cur("pwa") },
  { id: "kitchen", band: "product", title: "Diya's food calendar", img: "kitchen.png", glance: "Her meals by week; each photo opens a recipe that scales to your table. Samples until she posts.", src: "Live on the og preview: https://og.relish-nutrient-atlas.pages.dev/kitchen\n\n### What it does\n- Weekly photo strips, and an all-photos grid.\n- Each photo opens its recipe: scale by people (1-12) and portion (lighter, usual, hearty). Ingredients rescale in grams.\n- Per serving: protein, fibre, iron, calcium, from the USDA and Indian (IFCT 2017) food tables via the plan builder. No day totals, no targets.\n- Diya's taste and fusion swaps under each recipe.\n\n### Where the data lives\n`src/content/kitchen.json`: one entry per meal (date, slot, photo, caption, recipe id, swaps). Entries with `placeholder: true` are labelled samples; delete them when she starts posting.\n\n### Phase 2 (needs her accounts and Amit's yes)\n- One-tap photo from her phone that adds an entry.\n- An admin page to edit captions, recipes and swaps.\n- Photo storage under her account." },
  { id: "worlds", band: "people", title: "Food worlds", glance: "Personas weighted by real data, the kitchen building, savings and pricing, coaching puzzles.", src: foodWorlds() },
  { id: "coaching", band: "people", title: "Coaching prep", glance: "What each client brings into the room, culture and family, and a 3-minute brief before each session.", src: cur("coaching") },
  { id: "people", band: "people", title: "Who it fails, who it serves", glance: firstSentence(cur("people")), src: cur("people") },
  { id: "gaps", band: "people", title: "Biggest gaps", glance: "Ranked by how many first-client personas each one touches.", src: cur("gaps") },
  { id: "competitors", band: "people", title: "Competitors", glance: "32 services checked on their own pages, and what each lacks for our first client.", src: cur("competitors") },
  { id: "learn", band: "people", title: "Competitors: people to learn from", glance: "Three levels (sites, coaches, resources), each entry with what it does really well, our critique and what to borrow. Internal.", src: cur("learn-from") },
  { id: "diya", band: "people", title: "For Diya", glance: firstSentence(cur("diya")), src: cur("diya") },
  { id: "redteam", band: "work", title: "Red team", glance: "The newest daily attack on the site, and what it found.", src: RT },
  { id: "meta", band: "work", title: "Meta ideas", glance: firstSentence(cur("meta")), src: cur("meta") },
  { id: "how", band: "work", title: "How this updates", glance: "What rebuilds this page and from which files.", src: cur("how") },
].map((s) => { const p = s.custom || toCards(s.src); delete s.src; delete s.custom; return { ...s, ...p }; });

// ---- landing data
// recordings: markdown has no video, so one marker in a curated file becomes the two players
const VID = ["390", "1280"].map((w) => `<p><b>${w === "390" ? "Phone" : "Desktop"} (84 seconds, no sound)</b></p><video controls muted playsinline preload="metadata" style="max-width:100%;${w === "390" ? "width:300px;" : ""}border-radius:12px" src="img/relish-alive-${w}.mp4"></video>`).join("");
for (const s of SECTIONS) for (const c of s.cards) if (c.html.includes("VIDEOS")) { c.html = c.html.replace(/<p>VIDEOS<\/p>|VIDEOS/, VID); c.glance = "Two recordings of the live preview, phone and desktop."; c.text = c.text.replace("VIDEOS", "recordings"); }
// teardown gallery: one folded entry per site, from the research file; pictures only of sites whose rules allow a visit
const TEAR = (() => {
  const f = path.join(here, "../research/23-design/raw/w3-sites.json"); const j = JSON.parse(fs.readFileSync(f, "utf8")); const L = Array.isArray(j) ? j : j.sites;
  const KIND = { "PUBLISHED-BY-COMPANY": "the company says", "PEER-REVIEWED": "study", "INDEPENDENT TEARDOWN": "outside reviewer", INFERRED: "our reading" };
  const tag = (t) => esc(String(t)).replace(/\[(PUBLISHED-BY-COMPANY|PEER-REVIEWED|INDEPENDENT TEARDOWN|INFERRED)\]/g, (_, k) => `<small class="tk">${KIND[k]}:</small>`);
  const rows = [["Built to impress", "impress"], ["Built not to overwhelm", "calm"], ["What brings people back", "returns"], ["Criticised for", "criticised"], ["Relish can borrow", "borrow"], ["Relish must not", "never"]];
  return `<p>${L.length} sites. Each line says who is speaking. Only three are pictured, because the others bar automated visits or we could not read their terms.</p>` + L.map((s) => {
    const im = `td-${s.id}.png`, has = fs.existsSync(path.join(here, "img", im));
    return `<details class="tear"><summary><b>${esc(s.name)}</b>${has ? " <small>with a picture</small>" : ""}</summary>${has ? `<img src="img/${im}" alt="${esc(s.name)} front page on a phone, 2026-12-15" loading="lazy">` : `<p><small>Not pictured. Its rule: ${esc(s.robots)}</small></p>`}` +
      rows.map(([h, k]) => (s[k] ? `<p><b>${h}.</b> ${tag(s[k])}</p>` : "")).join("") + `<ul>${s.sources.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a> <small>(read: ${esc(x.read)})</small></li>`).join("")}</ul></details>`;
  }).join("");
})();
for (const s of SECTIONS) for (const c of s.cards) {
  if (c.html.includes("GALLERY")) { c.html = c.html.replace("<p>GALLERY</p>", TEAR); c.glance = "Sixteen sites: what impresses, what calms, what we borrow, what we refuse."; c.text = c.text.replace("GALLERY", plain(TEAR.replace(/<[^>]+>/g, " "))); }
  if (c.html.includes("<p>ANSWER</p>")) { const [q, a] = c.html.split("<p>ANSWER</p>"); c.html = `${q}<details class="tear"><summary><b>Open the answer</b></summary>${a}</details>`; c.text = c.text.replace("ANSWER", ""); }
}
const funnel = (() => {
  const m = cur("signups").replace(/\r/g, "").match(/^\| Step .*\n\|[-| :]+\|\n((?:\|.*\|\n?)+)/m);
  if (!m) return [];
  return m[1].trim().split("\n").map((r) => r.trim().slice(1, -1).split("|").map((c) => c.trim())).map(([step, where, state]) => ({
    step: plain(step).replace(/^\d+\.\s*/, ""), where: plain(where), state: plain(state),
    s: /missing/i.test(state) ? "bad" : /^built/i.test(plain(state)) && !/not resolve|not live/i.test(state) ? "ok" : "warn",
  }));
})();
const waiting = has("curated/waiting.json") ? JSON.parse(rd("curated/waiting.json")) : [];
const news = cur("changelog").replace(/\r/g, "").split(/^### /m).slice(1, 4).map((p) => { const title = p.slice(0, p.indexOf("\n")).trim(); return { title: plain(title), card: slug(title) }; });
const DATA = {
  generated: S.generated, head: S.head, branch: S.branch,
  stats: { articles: S.articles.total, sources: S.articles.distinctSources, refs: S.articles.refEntries, checksPass: checks.filter((c) => c.pass).length, checksAll: checks.length, policy: policyHits, glossary: S.glossary, games: S.games },
  kinds: S.articles.kinds, checks, policy: S.policy.map((p) => ({ what: p.what, n: p.hits.length, where: p.hits.slice(0, 8) })),
  funnel, waiting, news,
  bands: { now: "Right now", product: "The product", people: "The people it's for", work: "How we work" },
  sections: SECTIONS,
};

// ---- write
const site = path.join(here, "site");
fs.mkdirSync(path.join(site, "img"), { recursive: true });
for (const f of fs.existsSync(path.join(here, "img")) ? fs.readdirSync(path.join(here, "img")) : []) fs.copyFileSync(path.join(here, "img", f), path.join(site, "img", f));
// Design values come from the shared Dashboard Kit (C:\\Temp\\dashboard-kit\\dist\\tokens.css, vendored here so a
// cleaned C:\\Temp cannot break the build). app.css maps its own names onto those tokens.
const css = rd("vendor/kit-tokens.css") + "\n" + rd("app.css"); const js = rd("app.js");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>Relish dev dashboard</title>
<meta name="theme-color" content="#0f1b2d">
<style>${css}</style></head><body>
<header class="top"><a class="brand" href="#/"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 5v22M6.5 10.5l19 11M6.5 21.5l19-11" stroke="currentColor" stroke-width="2"/></svg><span>Relish <small>dev dashboard</small></span></a>
<label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2"/></svg><input id="q" type="search" placeholder="Search every card" autocomplete="off" aria-label="Search every card"></label>
<button id="theme" class="ghost" aria-label="Switch between light and dark">◐</button></header>
<div id="results" hidden></div>
<main id="app" tabindex="-1"></main>
<footer class="foot">Private, not indexed. Snapshot ${esc(S.generated.slice(0, 16).replace("T", " "))} UTC from ${esc(S.branch)} at ${esc(S.head.split(" ")[0])}. Built by devdash/build.mjs.</footer>
<script>const DATA=${JSON.stringify(DATA).replace(/</g, "\\u003c")};</script>
<script>${js}</script></body></html>`;
fs.writeFileSync(path.join(site, "index.html"), html);
console.log(`wrote devdash/site/index.html (${Math.round(html.length / 1024)} KB): ${SECTIONS.length} sections, ${SECTIONS.reduce((t, s) => t + s.cards.length, 0)} cards, funnel ${funnel.length}, waiting ${waiting.length}`);
