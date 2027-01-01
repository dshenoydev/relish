#!/usr/bin/env node
// Share card text for an insight (src/insights/share.js): the exact insight, the full production link, "From Relish",
// the page title and the insight's own source if it has one; nothing else.  node scripts/insights/test-share.mjs
import assert from "node:assert/strict";
import { shareParts, SITE } from "../../src/insights/share.js";

const long = ("A long sample line that stands in for a sentence collected from an article, long enough to wrap "
  + "many times inside a phone-width panel. ").repeat(5).trim();
const cases = [
  { item: { id: "article:salt-channel", kind: "article", ref: "salt-channel", title: "The salt channel" }, page: "The salt channel",
    url: `${SITE}/articles/salt-channel` },
  { item: { id: "line:x", kind: "line", ref: "iron-and-tea#ln-3", title: long.slice(0, 90), text: long, source: "Sample source (test only)" },
    page: "Iron and tea", url: `${SITE}/articles/iron-and-tea#ln-3`, source: "Sample source (test only)" },
  { item: { id: "term:satiety", kind: "term", ref: "satiety", title: "Satiety" }, page: "Glossary", url: `${SITE}/glossary#satiety` },
];

for (const c of cases) {
  const p = shareParts(c.item, c.page);
  const insight = c.item.text || c.item.title;
  assert.ok(p.full.includes(insight), "exact insight text");
  assert.ok(p.full.includes(c.url) && /^https:\/\//.test(p.url) && p.url === c.url, "full https link");
  assert.ok(p.full.includes("From Relish"), "From Relish");
  assert.ok(!p.text.includes(p.url), "share text leaves the link to navigator.share's url field");
  if (c.source) assert.ok(p.full.includes(`Source: ${c.source}`), "source kept");
  // nothing beyond the parts: strip each known part and its fixed label, only whitespace may remain
  let rest = p.full;
  for (const part of [insight, c.source && `Source: ${c.source}`, c.page !== insight && `From Relish: ${c.page}`, "From Relish", c.url].filter(Boolean)) {
    rest = rest.replace(part, "");
  }
  assert.equal(rest.trim(), "", `extra text in share card: ${JSON.stringify(rest)}`);
  assert.ok(!/\d/.test(p.full.replace(insight, "").replace(c.url, "").replace(c.source || "", "")), "no added numbers");
  console.log("ok", c.item.id, JSON.stringify(p.full));
}
console.log(`test-share: ${cases.length} cases passed`);
