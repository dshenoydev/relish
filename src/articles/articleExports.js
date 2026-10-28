// Payload builders for an article's "Take it with you" block. The buttons themselves run through
// src/story/exportCore.js (runExport), so behaviour matches the story and docs/story-exports.md.
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SITE = typeof window !== "undefined" ? window.location.origin : "";
export const articleUrl = (a) => `${SITE}/articles/${a.slug}`;

// ---------- checklist ----------
export function checklistPayload(a) {
  const tk = a.takeaway || {};
  const title = tk.title || a.title;
  const items = tk.checklist || [];
  const markdown = [`# ${title}`, "", `_${a.dek}_`, "", ...items.map((x) => `- [ ] ${x}`), "", a.careLine ? `> ${a.careLine}` : "", "", `From Relish: ${a.title} (${articleUrl(a)})`].join("\n");
  const html = `<h1>${esc(title)}</h1><p><i>${esc(a.dek)}</i></p><ul>${items.map((x) => `<li><input type="checkbox" disabled> ${esc(x)}</li>`).join("")}</ul>`
    + `${a.careLine ? `<blockquote>${esc(a.careLine)}</blockquote>` : ""}<p><i>From Relish: <a href="${esc(articleUrl(a))}">${esc(a.title)}</a></i></p>`;
  const text = [title, "", ...items.map((x) => `☐ ${x}`), "", `From Relish: ${articleUrl(a)}`].join("\n");
  const printHtml = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    body{font:18px/1.6 Georgia,serif;color:#1a1a17;max-width:640px;margin:40px auto;padding:0 20px}
    h1{font-weight:400;font-size:40px;margin:0 0 6px}p.d{color:#6f6a5c;margin:0 0 24px}
    ul{list-style:none;padding:0}li{padding:8px 0;border-bottom:1px dashed #ccc}li::before{content:"☐  "}
    blockquote{margin:24px 0;padding:12px 16px;border-left:4px solid #c25a38;background:#f8f2e6}small{color:#6f6a5c}
  </style></head><body><h1>${esc(title)}</h1><p class="d">${esc(a.dek)}</p><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  ${a.careLine ? `<blockquote>${esc(a.careLine)}</blockquote>` : ""}<small>From Relish · ${esc(articleUrl(a))}</small></body></html>`;
  return { title, text, markdown, html, printHtml, slug: `relish-${a.slug}`, items: items.map((x) => ({ name: x, display: x })) };
}

// ---------- shopping list ----------
export function shopPayload(a) {
  const items = (a.takeaway?.shop || []).map((x) => ({ name: x, display: x }));
  const title = `Relish list: ${a.title}`;
  return { title, text: [title, "", ...items.map((x) => `- ${x.display}`)].join("\n"), items, slug: `relish-${a.slug}-list` };
}

// ---------- calendar ----------
const pad = (n) => String(n).padStart(2, "0");
const icsDate = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const icsEsc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const fold = (line) => { const out = []; let s = line; while (s.length > 74) { out.push(s.slice(0, 74)); s = ` ${s.slice(74)}`; } out.push(s); return out.join("\r\n"); };

/** Next time this event should first happen: today if the time is still ahead, else tomorrow; weekdays skip Sat/Sun. */
export function firstStart(ev, now = new Date()) {
  const [h, m] = (ev.time || "09:00").split(":").map(Number);
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  if (d <= now) d.setDate(d.getDate() + 1);
  if (ev.repeat === "weekdays") while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d;
}
const RULE = { weekdays: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR", daily: "FREQ=DAILY", weekly: "FREQ=WEEKLY" };

export function calendarIcs(a, now = new Date()) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relish//Articles//EN", "CALSCALE:GREGORIAN"];
  (a.takeaway?.calendar || []).forEach((ev, i) => {
    const start = firstStart(ev, now);
    const end = new Date(start.getTime() + (ev.minutes || 15) * 60000);
    lines.push("BEGIN:VEVENT", `UID:${a.slug}-${i}-${Date.now().toString(36)}@relish`, `DTSTAMP:${stamp}`, `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`);
    if (RULE[ev.repeat]) lines.push(`RRULE:${RULE[ev.repeat]};COUNT=${Math.max(1, Math.min(120, ev.count || 14))}`);
    lines.push(`SUMMARY:${icsEsc(ev.title)}`, `DESCRIPTION:${icsEsc([ev.note, `From Relish: ${articleUrl(a)}`].filter(Boolean).join("\n"))}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(ev.title)}`, "TRIGGER:-PT5M", "END:VALARM", "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function calendarPayload(a) {
  const evs = a.takeaway?.calendar || [];
  const first = evs[0];
  let gcalUrl = "";
  if (first) {
    const start = firstStart(first);
    const end = new Date(start.getTime() + (first.minutes || 15) * 60000);
    const p = new URLSearchParams({ action: "TEMPLATE", text: first.title, dates: `${icsDate(start)}/${icsDate(end)}`, details: `${first.note || ""}\nFrom Relish: ${articleUrl(a)}`.trim() });
    gcalUrl = `https://calendar.google.com/calendar/render?${p.toString()}`;
  }
  return {
    title: a.title, text: evs.map((e) => `${e.time} ${e.title}`).join("\n"), slug: `relish-${a.slug}`,
    ics: calendarIcs(a), icsName: `relish-${a.slug}.ics`,
    icsNote: `Downloaded. Open the file to add ${evs.length > 1 ? `these ${evs.length} reminders` : "the reminder"} to your calendar.`,
    gcalUrl, gcalNote: evs.length > 1 ? "Google Calendar is open with the first reminder filled in. The .ics has all of them, with repeats." : "Google Calendar is open with the reminder filled in. The .ics adds the repeats.",
  };
}

export const repeatLabel = (ev) => ({ weekdays: "weekdays", daily: "daily", weekly: "weekly", once: "once" }[ev.repeat] || "");

// ---------- AI coach prompt ----------
export function promptPayload(a) {
  const body = String(a.takeaway?.prompt || "").trim();
  // context first, so the prompt still ends on its instruction and the reader can just press Enter
  const text = `(I just read the Relish article "${a.title}": ${articleUrl(a)})\n\n${body}`;
  return { title: a.title, text, slug: `relish-${a.slug}-prompt`, shortQ: "Paste the prompt I copied from Relish here." };
}
