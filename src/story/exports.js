// Every way a reader can take something out of the story, in ONE table so behaviour changes in one place.
// Behaviour follows the "Button → behaviour" table in docs/story-exports.md (research read 2026-10-23). Things that
// doc marks UNVERIFIED are either left out or kept behind a flag (Amazon AFX form POST: AMAZON_AFX below).
// The doc asks for a 10-minute manual check of every button on the preview deploy before launch.
//
// Rules: run only from a click; send nothing to any service except Instacart (server-side, food names and grams
// only); never auto-send a prompt. Personal numbers (age, weight, height) never go into a URL: builders that take
// `includeBody` only put those numbers into text that is copied; URL-prefill targets always get the body-free text.
import { coverageRows, lowestRows, batchTitle, daysLabel, listName, shopName } from "../atlas/chat/exports";
import { checkLine, labelChecks, mergeChecks } from "../lib/labelCheck.js";
import { PATTERNS, GOALS } from "../atlas/planner/PlanBuilder";
import { NUTRIENTS } from "../atlas/planner/engine";

import { copyText, download } from "../lib/clip";
import { EXPORT_TARGETS } from "./exportCore";
import { heightText, weightText } from "../ui/units.jsx";
export { copyText, download };
export { EXPORT_TARGETS, SHOP_TARGETS, COACH_TARGETS, MEAL_TARGETS, AMAZON_AFX, canShare, copyRich, amazonAfxPost, runExport } from "./exportCore";

const label = (pairs, k) => pairs.find(([x]) => x === k)?.[1] || k;
const fmtG = (g) => (g >= 1000 ? `${(Math.round(g / 100) / 10).toLocaleString()} kg` : `${Math.max(1, Math.round(g))} g`);
// ---------- the three meals ----------
/** The "check the label" line for one of the solver's meals ("" when nothing to check). */
export const mealCheck = (m) => checkLine(labelChecks([...(m.items || []).map((i) => i.as), m.method || "", /\b(masala|curry)\b/i.test(m.name) ? "spice blend" : ""]));
const SLOT = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };
const COV_LABEL = Object.fromEntries(NUTRIENTS.map(([k, l]) => [k, l]));
const EXTRA = { vitaminK: "Vitamin K", choline: "Choline", vitaminB6: "Vitamin B6" };

export function mealsMarkdown(sol, title = "The bare-minimum three") {
  if (!sol) return "";
  const meals = sol.complete?.meals || [];
  const out = [`# ${title}`, "", `_${sol.label}_`, ""];
  for (const m of meals) {
    out.push(`## ${SLOT[m.slot] || m.slot}: ${m.name}`, "");
    if (m.cuisine) out.push(`_${m.cuisine}_`, "");
    for (const i of m.items || []) out.push(`- [ ] ${Math.max(1, Math.round(i.grams))} g ${i.as}`);
    out.push("");
    if (mealCheck(m)) out.push(mealCheck(m), "");
    if (m.method) out.push(`**Method.** ${m.method}`, "");
    if (m.keeps) out.push(`**Keeps.** ${m.keeps}`, "");
  }
  const cov = sol.complete?.coverage || {};
  if (Object.keys(cov).length) {
    out.push("## Coverage", "", "| Nutrient | % of target |", "| --- | --- |");
    for (const [k, v] of Object.entries(cov)) out.push(`| ${COV_LABEL[k] || EXTRA[k] || k} | ${v}% |`);
    out.push("");
  }
  out.push("_From the Relish Nutrient Atlas. A solver picked the grams; not medical advice._");
  return out.join("\n");
}

const csvCell = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function mealsCsv(sol) {
  if (!sol) return "";
  // one row per meal (imports into Notion as a database: rows -> pages, columns -> properties)
  const rows = [["Day", "Meal", "Dish", "Ingredients", "Method", "Prep note"]];
  for (const m of sol.complete?.meals || []) {
    rows.push(["Every day", SLOT[m.slot] || m.slot, m.name, (m.items || []).map((i) => `${Math.max(1, Math.round(i.grams))} g ${i.as}`).join("; "), m.method || "", [m.keeps, mealCheck(m)].filter(Boolean).join(" ")]);
  }
  return "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}

const pad = (n) => String(n).padStart(2, "0");
const icsDate = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const icsEsc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function nextSunday(hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  d.setHours(hour, 0, 0, 0);
  return d;
}
// fold lines at 75 octets-ish (characters; close enough for ASCII-heavy text)
const fold = (line) => { const out = []; let s = line; while (s.length > 74) { out.push(s.slice(0, 74)); s = ` ${s.slice(74)}`; } out.push(s); return out.join("\r\n"); };

export const PREP_RULE = "FREQ=WEEKLY;BYDAY=SU,WE;COUNT=8";
function prepDetails(sol) {
  return (sol?.complete?.meals || []).map((m) => `${SLOT[m.slot] || m.slot}: ${m.name}${m.keeps ? ` (${m.keeps})` : ""}${mealCheck(m) ? `. ${mealCheck(m)}` : ""}`).join("\n");
}

export function mealsIcs(sol, title = "Relish prep: the three meals") {
  if (!sol) return "";
  const start = nextSunday(10);
  const end = new Date(start.getTime() + 90 * 60000);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}@relish`;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relish//Story//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${stamp}`, `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`, `RRULE:${PREP_RULE}`,
    `SUMMARY:${icsEsc(title)}`, `DESCRIPTION:${icsEsc(prepDetails(sol))}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(title)}`, "TRIGGER:-PT30M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function mealsGcalUrl(sol, title = "Relish prep: the three meals") {
  if (!sol) return "";
  const start = nextSunday(10);
  const end = new Date(start.getTime() + 90 * 60000);
  // single event only: Google's deep-link parser does not handle recur= (story-exports.md §7); repeats live in the .ics
  const p = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${icsDate(start)}/${icsDate(end)}`, details: prepDetails(sol).slice(0, 900) });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** The same content as mealsMarkdown, as HTML for the rich clipboard (Notion pastes it as headings, to-dos, a table). */
export function mealsHtml(sol, title = "The bare-minimum three") {
  if (!sol) return "";
  const meals = (sol.complete?.meals || []).map((m) => `<h2>${esc(SLOT[m.slot] || m.slot)}: ${esc(m.name)}</h2>${m.cuisine ? `<p><i>${esc(m.cuisine)}</i></p>` : ""}`
    + `<ul>${(m.items || []).map((i) => `<li><input type="checkbox" disabled> ${Math.max(1, Math.round(i.grams))} g ${esc(i.as)}</li>`).join("")}</ul>`
    + `${mealCheck(m) ? `<p>${esc(mealCheck(m))}</p>` : ""}${m.method ? `<p><b>Method.</b> ${esc(m.method)}</p>` : ""}${m.keeps ? `<p><b>Keeps.</b> ${esc(m.keeps)}</p>` : ""}`).join("");
  const cov = sol.complete?.coverage || {};
  const table = Object.keys(cov).length
    ? `<h2>Coverage</h2><table><thead><tr><th>Nutrient</th><th>% of target</th></tr></thead><tbody>${Object.entries(cov).map(([k, v]) => `<tr><td>${esc(COV_LABEL[k] || EXTRA[k] || k)}</td><td>${v}%</td></tr>`).join("")}</tbody></table>`
    : "";
  return `<h1>${esc(title)}</h1><p><i>${esc(sol.label)}</i></p>${meals}${table}<p><i>From the Relish Nutrient Atlas. A solver picked the grams; not medical advice.</i></p>`;
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function mealsPrintHtml(sol, title = "The bare-minimum three") {
  if (!sol) return "";
  const meals = (sol.complete?.meals || []).map((m) => `
    <section><h2>${esc(SLOT[m.slot] || m.slot)}: ${esc(m.name)}</h2>${m.cuisine ? `<p class="c">${esc(m.cuisine)}</p>` : ""}
    <ul>${(m.items || []).map((i) => `<li>☐ ${Math.max(1, Math.round(i.grams))} g ${esc(i.as)}</li>`).join("")}</ul>
    ${mealCheck(m) ? `<p>${esc(mealCheck(m))}</p>` : ""}${m.method ? `<p><b>Method.</b> ${esc(m.method)}</p>` : ""}${m.keeps ? `<p><b>Keeps.</b> ${esc(m.keeps)}</p>` : ""}</section>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    body{font:15px/1.5 Georgia,serif;color:#1a1a17;max-width:720px;margin:32px auto;padding:0 16px}
    h1{font-weight:400;font-size:32px;margin:0 0 4px}h2{font-size:18px;margin:24px 0 4px}.c,.l{color:#6f6a5c;margin:0}
    ul{list-style:none;padding:0;columns:2}li{padding:2px 0}section{break-inside:avoid}
  </style></head><body><h1>${esc(title)}</h1><p class="l">${esc(sol.label)}</p>${meals}
  <p class="l" style="margin-top:28px">From the Relish Nutrient Atlas. Not medical advice.</p></body></html>`;
}

// ---------- shopping ----------
/** The batch's shop list as editable rows. */
export const shopRows = (b) => (b?.shop || []).map((s) => ({ id: s.food, name: shopName(s), display: listName(s), grams: Math.round(s.grams) }));

export function shopText(rows, title, check = []) {
  const lines = [title || "Relish shopping list", ""];
  for (const r of rows) lines.push(`- ${r.display}: ${fmtG(r.grams)}`);
  if (check.length) lines.push("", checkLine(check));
  return lines.join("\n");
}
export const shopTitle = (b) => `Relish shopping list${b ? `: ${batchTitle(b)}` : ""}`;

// ---------- coach prompt ----------
/** Built like assistantPrompt() in atlas/chat/exports.js, with the story's own intro. */
export function coachPrompt(s, model, { intro = "", includeBody = false } = {}) {
  const { t, plan, monthAvg } = model;
  const rows = coverageRows(t, monthAvg);
  const low = lowestRows(rows);
  const b = plan?.batches?.[0];
  const about = [
    s.sex === "female" ? "Woman" : "Man",
    includeBody ? `${s.age} years, ${weightText(s.weightKg)}, ${heightText(s.heightCm)}` : "",
    `eats ${label(PATTERNS, s.pattern).toLowerCase()}`,
    `goal: ${label(GOALS, s.goal).toLowerCase()}`,
    daysLabel(s) ? `days: ${daysLabel(s)}` : "",
  ].filter(Boolean).join("; ");
  const lines = [
    intro.trim(),
    "",
    "Ground rules: whole foods only (no supplements), no calorie counting, practical for an Indian home kitchen, and tell me plainly when something needs a doctor or a registered dietitian.",
    "",
    `About me: ${about}.`,
    (s.allergies || []).length ? `Allergies: ${s.allergies.join(", ")}.` : "",
    (s.excludes || []).length ? `I avoid: ${s.excludes.join(", ")}.` : "",
    t ? `Daily protein aim: about ${Math.round(t.protein)} g; water about ${t.water.toFixed(1)} L.` : "",
    "",
    rows.length ? "My plan's average day, as % of my target (sodium is % of the daily limit):" : "",
    ...rows.map((r) => `- ${r.label}: ${r.pct}%`),
    "",
    rows.length ? (low.length ? `Lowest: ${low.map((r) => `${r.label} (${r.pct}%)`).join(", ")}.` : "Every tracked nutrient is met.") : "",
    "",
    b ? `This batch, ${batchTitle(b)}: ${b.dishes.map((d) => d.name).join("; ")}${b.addons.length ? `; daily add-ons: ${b.addons.map((a) => a.name).join(", ")}` : ""}.` : "",
    b ? checkLine(mergeChecks([...b.dishes, ...b.addons])) : "",
    "",
    "Source of the plan: the Relish Nutrient Atlas.",
    "",
    // Ends on an instruction, so the reader can just press Enter.
    "Let's start: ask me your first few questions, then give me this week's plan.",
  ];
  return lines.filter((l, i, a) => !(l === "" && (i === 0 || a[i - 1] === ""))).join("\n");
}
