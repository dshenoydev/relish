#!/usr/bin/env node
// Test of the on-site source card (src/sources/SourcePanel.jsx -> SourceCard) and the paper-link catcher
// (src/sources/intercept.js). Renders the card on the server (react-dom/server) for:
//   1. a source with no record and no extra data (title and link only),
//   2. a source with page-given metadata (authors, venue, year, read method, usedFor),
//   3. every built record in public/sources/*.json (the card for each must still carry its own external link),
//   4. every percentage in src/sources/percentages.json.
// Each card must hold: the title, the external link (href = the source's own address, target=_blank), "Copy citation",
// and a dialog role. Then checks cardFromLink: which links are caught, and what title and read method it reads.
//   node scripts/sources/test-source-card.mjs
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
// the bundle sits under node_modules so its bare "react" imports resolve to the site's own copy
fs.mkdirSync(path.join(ROOT, "node_modules/.cache"), { recursive: true });
const tmp = fs.mkdtempSync(path.join(ROOT, "node_modules/.cache/src-card-"));
const entry = path.join(tmp, "entry.jsx");
fs.writeFileSync(entry, `
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SourceCard, citationText } from ${JSON.stringify(path.join(ROOT, "src/sources/SourcePanel.jsx"))};
export { cardFromLink, paperHost } from ${JSON.stringify(path.join(ROOT, "src/sources/intercept.js"))};
export const render = (props) => renderToStaticMarkup(h(SourceCard, props));
export { citationText };
`);
const out = path.join(tmp, "bundle.mjs");
await build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", outfile: out, jsx: "automatic",
  loader: { ".css": "empty", ".js": "jsx" }, nodePaths: [path.join(ROOT, "node_modules")], logLevel: "error", external: ["react", "react-dom", "react-dom/*", "react/*", "react-router-dom"] });
const M = await import(pathToFileURL(out).href);

let fail = 0, pass = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL", msg); } };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const hasLink = (html, url) => html.includes(`href="${esc(url)}"`) && /target="_blank"/.test(html);

// 1. nothing known but the link
{
  const src = { url: "https://example.org/report", title: "" };
  const html = M.render({ src, r: null });
  ok(hasLink(html, src.url), "bare source keeps its link");
  ok(html.includes(">Source</h2>"), "bare source shows a fallback title");
  ok(html.includes("Copy citation"), "bare source has Copy citation");
  ok(html.includes('role="dialog"') && html.includes('aria-modal="true"'), "card is a modal dialog");
  ok(html.includes("Leaves Relish"), "bare source says the link leaves the site");
  ok(M.citationText(src, null) === "https://example.org/report", "citation of a bare source is its link");
}
// 2. page-given metadata, no record yet (still fetching) and no record at all
for (const r of [undefined, null]) {
  const src = { url: "https://doi.org/10.3390/nu12061735", title: "Inadequacy of Immune Health Nutrients", authors: "Reider CA, Chung RY, Devarshi PP",
    venue: "Nutrients", year: 2020, read: "FULL", usedFor: "How many adults eat less vitamin C than they need." };
  const html = M.render({ src, r, rest: ["Nearly half of adults fall short on vitamin C."] });
  ok(hasLink(html, src.url), "metadata source keeps its link");
  for (const s of ["Inadequacy of Immune Health Nutrients", "Reider CA, Chung RY, Devarshi PP", "<i>Nutrients</i>, 2020", "We read the whole paper",
    "What Relish uses it for", "How many adults eat less vitamin C", "Nearly half of adults", "Open at the publisher", "Copy citation"]) ok(html.includes(s), `metadata card (r=${r}) shows "${s}"`);
  ok(M.citationText(src, r) === "Reider CA, Chung RY, Devarshi PP. Inadequacy of Immune Health Nutrients. Nutrients. 2020. https://doi.org/10.3390/nu12061735", "citation text");
}
// 3. every built record
let recs = 0;
const dir = path.join(ROOT, "public/sources");
for (const f of fs.readdirSync(dir).filter((x) => /^\d\d\.json$/.test(x))) {
  const shard = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  for (const [id, r] of Object.entries(shard)) {
    recs++;
    if (!r.url) { ok(false, `record ${id} has no url`); continue; }
    let html;
    try { html = M.render({ src: { url: r.url, title: r.ourTitle }, r }); } catch (e) { ok(false, `record ${id} threw ${e.message}`); continue; }
    ok(hasLink(html, r.url), `record ${id} keeps its link ${r.url}`);
    ok(html.includes("Copy citation"), `record ${id} has Copy citation`);
    ok(M.citationText({ url: r.url }, r).endsWith(r.url), `record ${id} citation ends with its link`);
  }
}
// 4. every percentage
const pct = JSON.parse(fs.readFileSync(path.join(ROOT, "src/sources/percentages.json"), "utf8"));
for (const p of Object.values(pct)) {
  const html = M.render({ src: { url: p.url, title: p.title, read: p.read }, figure: p, r: null });
  ok(hasLink(html, p.url), `percentage ${p.id} keeps its link`);
}
// 5. the paper-link catcher
const L = M.cardFromLink;
ok(L("https://doi.org/10.1/x", "Some paper title here")?.title === "Some paper title here", "doi link caught with its words as title");
ok(L("https://pubmed.ncbi.nlm.nih.gov/123/", "[3]", "A trial of oats (read: ABSTRACT)")?.title === "A trial of oats", "number link takes the title hint");
ok(L("https://pubmed.ncbi.nlm.nih.gov/123/", "[3]", "A trial of oats (read: ABSTRACT)")?.read === "ABSTRACT", "read method from hint");
ok(L("https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1/", "Full text at PubMed Central") !== null, "old PubMed Central path caught");
ok(L("https://www.ncbi.nlm.nih.gov/books/NBK1/", "A book") === null, "other NCBI pages not caught");
ok(L("https://academic.oup.com/ajcn/article/1", "Paper") !== null, "journal site caught");
for (const u of ["https://www.tiktok.com/@x", "https://fdc.nal.usda.gov/food-details/1", "https://www.amazon.com/x", "mailto:a@b.c", "/articles/oats", "not a url"])
  ok(L(u, "x") === null, `not caught: ${u}`);
ok(L("https://doi.org/10.1/x", "x").url === "https://doi.org/10.1/x", "caught link keeps its exact address");

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`source card: ${pass} passed, ${fail} failed (${recs} built records, ${Object.keys(pct).length} percentages)`);
process.exit(fail ? 1 : 0);
