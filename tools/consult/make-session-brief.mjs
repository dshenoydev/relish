#!/usr/bin/env node
// Pre-meeting brief: one private HTML page Diya reads before EACH session with a client, to get into the right headspace.
//   node tools/consult/make-session-brief.mjs <client.json> [--out tools/consult/out]
// Input: intake answers (intake-schema.json fields) plus `sessions` (what was agreed, kept, missed, said, notes) and `next`.
// Deterministic: no model call, no network. Moves, analogies and openers come from
// research/22-mentee-culture/raw/blocks.json; culture notes from culture.json. Each carries its source.
// GATE: it only runs on files marked SYNTHETIC or FAKE in $comment. Using it with real clients means storing their
// health information, which waits for Amit's and the client's yes (and a privacy notice). Do not remove the gate.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const inFile = args.find((a) => !a.startsWith("--"));
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
if (!inFile) { console.error("usage: make-session-brief.mjs <client.json> [--out dir]"); process.exit(2); }
const C = JSON.parse(fs.readFileSync(inFile, "utf8"));
if (!/SYNTHETIC|FAKE/.test(C.$comment || "")) {
  console.error("REFUSING: this generator runs on synthetic clients only. Real client data is gated (see header).");
  process.exit(3);
}
const B = JSON.parse(fs.readFileSync(path.resolve(here, "../../research/22-mentee-culture/raw/blocks.json"), "utf8"));
const CU = JSON.parse(fs.readFileSync(path.join(here, "culture.json"), "utf8"));
const outDir = opt("--out", path.join(here, "out"));

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const list = (v) => [].concat(v ?? []).filter(Boolean);
const S = list(C.sessions);
const last = S[S.length - 1] || {};
const fields = [C.goals_words, C.relationship, C.past_attempts, C.anything_else, ...list(C.hard_moments), ...list(C.household),
  ...list(C.conditions), ...list(C.medicines), ...list(C.fasting), ...list(C.region_food), C.diet,
  ...S.flatMap((s) => [s.notes, ...list(s.said), ...list(s.missed)])];
const text = fields.filter(Boolean).join(" | ").toLowerCase();

// Which block each phrase points to. Edit here when a new block or phrasing turns up.
const CUES = {
  M1: /ruined|all or nothing|properly or not|start strong/, M2: /guilt|feel bad after|feel guilty/,
  M3: /runs in the family|it's in my genes|my uncle|lived to 90/, M4: /got it all back|fell off|gave up/,
  M5: /stress|bored|emotional|after a bad day/, M6: /tried everything|diets don't work|nothing works|i'll definitely/,
  M7: /don't understand|confus|read everything|youtube|keto/,
  B1: /i'll definitely|this time will be different|missed|0 of|1 of 5|didn't do/, B2: /late night|10pm|11pm|evenings/,
  B3: /skip(ping)? (breakfast|lunch|dinner)|skipping/, B4: /weekend/, B5: /cannot stop|stop rice|cut out|no carbs|keto/,
  B6: /crazy|no routine|irregular/, B7: /snack|biscuit|farsan|grazing|tea time/,
  E1: /share (the )?kitchen|roommate|mother-in-law does|in-laws/, E2: /parents or in-laws|someone else cooks|cook for others|children at home|for my family/,
  E3: /one supermarket|budget|money/, E4: /commute|leaves 7am|work was crazy|long hours/, E5: /shift|nights/,
  C1: /comment on (my|your) weight|aunt|relatives/, C2: /press food|hurt her feelings|hospitality|refuse food/,
  C3: /festival|diwali|navratri|wedding|eid/, C4: /navratri|ekadashi|ramadan|fast/, C5: /rice is our food|our food|cannot stop rice/,
  C6: /eating out|friends|restaurant/, C7: /modest/,
};
const PUZZLE = {
  "P-A": () => S.some((s) => list(s.missed).length && !list(s.kept).length) || /i'll definitely|this time will be different/.test(text),
  "P-B": () => /didn't land|teach-back|analog|don't understand|stories/.test(text),
  "P-C": () => /pushed back|arms crossed|signed me up|diets don't work|i'm fine|read everything/.test(text),
};
const blocks = B.blocks.map((b) => ({ ...b, hits: (text.match(new RegExp(CUES[b.id]?.source || "$^", "g")) || []).length }))
  .filter((b) => b.hits > 0).sort((a, b) => b.hits - a.hits);
const puzzles = B.puzzles.filter((p) => PUZZLE[p.id]?.());
const notes = CU.notes.filter((n) => n.when.includes("*") || n.when.some((w) => text.includes(w)));
const focus = blocks.slice(0, 2);
const later = blocks.slice(2);

const srcs = [];
const cite = (s) => { if (!s) return ""; let i = srcs.findIndex((x) => x.url === s.url); if (i < 0) { srcs.push(s); i = srcs.length - 1; } return `<sup><a href="#s${i + 1}">[${i + 1}]</a></sup>`; };
const li = (a) => list(a).map((x) => `<li>${esc(x)}</li>`).join("");
const blockCard = (b, full) => `<div class="blk"><b>${esc(b.label)}</b> <span class="k">${esc(b.kind)}</span>
  <p class="shows">Sounds like: ${esc(b.shows)}</p><p><b>Move:</b> ${esc(b.move)}${cite(b.source)}</p>
  ${full ? `<p><b>Analogy</b> (ours, say it your way): ${esc(b.analogy)}</p><p><b>Opener:</b> "${esc(b.opener)}"</p>` : ""}</div>`;

const n = C.next?.n || S.length + 1;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Brief: ${esc(C.first_name)} · session ${n}</title><style>
body{font:16px/1.55 system-ui,sans-serif;max-width:46rem;margin:1.5rem auto;padding:0 1rem;color:#2b2a26;background:#fffaf0}
h1{font-size:1.4rem;margin:.2rem 0}h2{font-size:1.08rem;margin:1.6rem 0 .5rem;border-bottom:2px solid #e9dfc6;padding-bottom:.2rem}
.syn{background:#fde8c8;border-radius:8px;padding:.4rem .7rem;font-size:.9rem}.blk{background:#fff;border:1px solid #eadfc8;border-radius:10px;padding:.6rem .8rem;margin:.5rem 0}
.k{font-size:.75rem;background:#efe6cf;border-radius:99px;padding:0 .5rem}.shows{font-style:italic;margin:.3rem 0}.quote{font-style:italic}
.muted{opacity:.7;font-size:.88rem}details{margin:.4rem 0}summary{cursor:pointer;font-weight:600}sup a{text-decoration:none}
</style></head><body>
<p class="syn">SYNTHETIC CLIENT: a test of the brief generator. Not a real person.</p>
<p class="muted">Before session ${n}${C.next?.date ? ` · ${esc(C.next.date)}` : ""} · read time about 3 minutes</p>
<h1>${esc(C.first_name)}</h1>
<h2>Headspace</h2>
<p class="quote">In their words: "${esc(C.goals_words)}"</p>
<ul>${li([C.relationship && `How they describe food: "${C.relationship}"`, C.age_band && `Age ${C.age_band}`, list(C.region_food).length && `Grew up on ${list(C.region_food).join(", ")} food`, C.diet, list(C.household).length && `Lives/eats with: ${list(C.household).join(", ")}`, C.language && `Most comfortable in ${C.language}`])}</ul>
<p>The point of today is the same as always: help them like food more, not less. Start from what they love to eat.</p>
${S.length ? `<h2>Since last time (session ${esc(last.n)}, ${esc(last.date)})</h2>
<ul>${li([list(last.agreed).length && `Agreed: ${list(last.agreed).join("; ")}`, list(last.kept).length && `Kept: ${list(last.kept).join("; ")}`, list(last.missed).length && `Didn't happen: ${list(last.missed).join("; ")}`, list(last.said).length && `They said: "${list(last.said).join('", "')}"`, last.notes && `Your note: ${last.notes}`])}</ul>
<p class="muted">Missed plans are information about the plan, not about the person. One meal is one meal, not a verdict.</p>` : ""}
${puzzles.length ? `<h2>The puzzle this client is</h2>${puzzles.map((p) => `<div class="blk"><b>${esc(p.title)}</b><p>${esc(p.approach)}${cite(p.source)}</p><ol>${li(p.steps)}</ol></div>`).join("")}` : ""}
<h2>Today: at most two things</h2>
${focus.length ? focus.map((b) => blockCard(b, true)).join("") : "<p>No block stands out: ask what they would like to work on, and follow their agenda.</p>"}
${later.length ? `<h2>Over the coming weeks</h2><details><summary>${later.length} more things to address, one at a time</summary>${later.map((b) => blockCard(b, true)).join("")}</details>` : ""}
${notes.length ? `<h2>Culture and family: be aware, ask, don't assume</h2><ul>${notes.map((x) => `<li>${esc(x.t)}${cite(x.src)}</li>`).join("")}</ul>` : ""}
<h2>Watch-outs: when to pause and refer</h2>
<details><summary>${B.referral.length} referral triggers (scope of practice: needs legal and clinical review)</summary><ul>${B.referral.map((r) => `<li><b>${esc(r.trigger)}</b> → ${esc(r.action)}</li>`).join("")}</ul></details>
${list(C.medicines).length ? `<p><b>On ${esc(list(C.medicines).join(", "))}:</b> any change in eating pattern (fasting, fewer carbs) goes past their doctor first.</p>` : ""}
<h2>Sources</h2><ol class="muted">${srcs.map((s, i) => `<li id="s${i + 1}"><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join("")}</ol>
<p class="muted">Generated ${new Date().toISOString().slice(0, 10)} by tools/consult/make-session-brief.mjs. Analogies are our own words; everything else traces to the sources above (abstract-level reads).</p>
</body></html>`;

fs.mkdirSync(outDir, { recursive: true });
const slug = String(C.first_name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = path.join(outDir, `brief-${slug}-s${n}.html`);
fs.writeFileSync(out, html);
console.log(`wrote ${path.relative(process.cwd(), out)} · focus: ${focus.map((b) => b.id).join(", ") || "-"} · later: ${later.length} · puzzles: ${puzzles.map((p) => p.id).join(", ") || "-"} · culture notes: ${notes.length}`);
