#!/usr/bin/env node
// Writes devdash/curated/learn-from.md from the research JSON (sites, coaches, resources). INTERNAL ONLY: critiques of named people.
//   node devdash/gen-learn-from.mjs [DATA_DIR]
import fs from "node:fs"; import path from "node:path";
const D = process.argv[2] || "C:/Temp/relish-atlas/data";
const J = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const SR = J("comp-sites-resources.json"), CO = J("comp-coaches.json");
const c = (s) => String(s ?? "not stated").replace(/\|/g, "/").replace(/\n/g, " ");
const any = (v) => (typeof v === "string" ? v : Array.isArray(v) ? v.map((x) => "- " + c(any(x))).join("\n") : v && typeof v === "object" ? Object.entries(v).map(([k, x]) => `**${k}:** ${c(any(x))}`).join(" ; ") : c(v));
const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
const L = (u) => (u ? `[page](${u})` : "");
let o = [];
o.push("**Competitors, in the sense of people to learn from.** Everyone here has found their own niche. We look at what each does really well, what we would critique and what Relish should borrow. Critiques are **ours**, labelled as such; this page is internal and named-person critiques are not for the public site without Amit's yes. Public professional presence only; \"not stated\" where a page is silent.\n");
o.push(`Research run ${SR.date}. Read method: most pages were read through a summarising fetch tool (SUMMARY, not the full text); the entry says which. Sites that bar AI reading in their own robots file or terms, or that sit behind a bot wall, were not read past that notice (listed at the end).\n`);
const entry = (e, kind) => {
  const x = kind === "coach"
    ? [["Niche", e.niche], ["Does really well", e.doesWell], ["Credentials (own site)", e.credentialsOwnSiteStates], ["Model (own site)", e.businessModel], ["Our critique (ours)", e.critiqueOurs], ["Relish should borrow", e.relishShouldBorrow], ["Not stated", e.notStated], ["Read method", e.readMethod]]
    : [["What it is", e.whatItIs], ["Niche and audience", e.nicheAudience], ["Does really well " + L(e.wellPageUrl), e.doesReallyWell], ["Our critique (ours)", e.critiqueOurs], ["Relish should borrow or do differently", e.relishShouldBorrowOrDoDifferently], ["Price or model (own page)", e.pricingModel], ["Last updated", e.lastUpdated], ["AI terms", e.aiTermsNote], ["Read method", e.readMethod]];
  const url = e.ownSite || e.url;
  return `### ${c(e.name)}\n[${url}](${url})\n\n` + x.map(([k, v]) => `- **${k}:** ${c(v)}`).join("\n") + "\n";
};
o.push("## Level 1: sites and products\n"); SR.level1Sites.forEach((e) => o.push(entry(e)));
o.push("## Level 2: coaches and educators\n"); o.push(`${c(CO.readMethodNote)}\n`); CO.entries.forEach((e) => o.push(entry(e, "coach")));
o.push("## Level 3: resources that compile knowledge accessibly\n"); SR.level3Resources.forEach((e) => o.push(entry(e)));
o.push("## Comparison\n");
const dt = SR.dimensionsTable;
if (Array.isArray(dt) && dt.length && typeof dt[0] === "object") {
  const ks = Object.keys(dt[0]); o.push("| " + ks.join(" | ") + " |\n|" + ks.map(() => "---").join("|") + "|\n" + dt.map((r) => "| " + ks.map((k) => c(r[k])).join(" | ") + " |").join("\n") + "\n");
} else o.push("```\n" + JSON.stringify(dt, null, 1).slice(0, 4000) + "\n```\n");
o.push("## Niche map and what is unclaimed\n");
o.push("**Unclaimed niches (sites and resources):**\n" + arr(SR.unclaimedNiches).map((x) => "- " + c(typeof x === "string" ? x : x.niche || JSON.stringify(x))).join("\n") + "\n");
o.push("**Unclaimed niches (coaches):**\n" + arr(CO.unclaimedNiches).map((x) => "- " + c(typeof x === "string" ? x : x.niche || JSON.stringify(x))).join("\n") + "\n");
o.push("## Who compiles information accessibly (key question)\n" + any(CO.accessiblyCompiledRanking) + "\n");
o.push("## Where we looked, and what came back empty\n" + [...arr(SR.whereLooked), ...arr(CO.searchedWhere)].map((x) => "- " + c(typeof x === "string" ? x : JSON.stringify(x))).join("\n") + "\n");
o.push("**Not read (walls, AI bars, unreachable):**\n" + SR.notRead.map((x) => `- ${c(x.site)}: ${c(x.why)}`).join("\n") + "\n" + (CO.tried_notFound || []).map((x) => `- ${c(x.who)}: ${c(x.result)}`).join("\n") + "\n");
fs.writeFileSync(path.join(import.meta.dirname, "curated/learn-from.md"), o.join("\n"));
console.log("wrote learn-from.md", o.join("\n").length, "chars");
