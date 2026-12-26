// Times for the "Let's go" tools: a first suggestion for each block, the calendar file, and the Google Calendar link.
// Pure (no imports). All times are the reader's own wall-clock time: nothing here knows or sends a time zone.
// Later, with the reader's sign-in (docs/CALENDAR.md), `busy` is filled from their calendar; today it is empty.

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
export const KIND = {
  shop:  { label: "Shop", minutes: 45, icon: "cart" },
  prep:  { label: "Prep", minutes: 15, icon: "clock" },
  cook:  { label: "Cook", minutes: 30, icon: "bowl" },
  move:  { label: "Move", minutes: 30, icon: "run" },
  reach: { label: "Call or book", minutes: 15, icon: "chat" },
  eat:   { label: "Meal", minutes: 20, icon: "bowl" },
  set:   { label: "Do", minutes: 10, icon: "check" },
  notice:{ label: "Notice", minutes: 5, icon: "search" },
  say:   { label: "Say", minutes: 10, icon: "chat" },
  card:  { label: "Write", minutes: 10, icon: "type" },
  choose:{ label: "Choose", minutes: 10, icon: "list" },
  stock: { label: "Shop", minutes: 45, icon: "cart" },
};
const LONG_COOK = /\b(big pot|one pot|pot of|batch|dried|pintos|rajma|chole|biryani|bake|roast|tray|sheet pan|family dish|from basics|start to finish)\b/i;
const SHORT_COOK = /\b(eggs?|omelette|bhurji|toast|chilla|poha|tadka|chaat|curd rice|salad|ten-minute|upma|sandwich|chaas|raita)\b/i;

export function minutesFor(kind, text = "", stated = null) {
  if (stated) return Math.min(180, Math.max(5, stated));
  if (kind === "cook") return LONG_COOK.test(text) ? 60 : SHORT_COOK.test(text) ? 20 : 30;
  if (kind === "prep") return /\b(soak|freeze|defrost|thaw)\b/i.test(text) ? 10 : 15;
  return KIND[kind]?.minutes || 15;
}

export const pad = (n) => String(n).padStart(2, "0");
export const toMin = (hhmm) => { const [h, m] = String(hhmm).split(":").map(Number); return h * 60 + (m || 0); };
export const fromMin = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
export const dayStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * A first time for one block. when: the typed step's hint ("tonight", "sunday", "week", …). afterWork: "HH:MM", the
 * reader's own setting. taken: blocks already placed [{ day (0..6 from today), start (min), minutes }].
 * Returns { day, start } with day counted from today.
 */
export function suggest({ kind, when = "week", minutes = 30, afterWork = "18:00", now = new Date(), taken = [], busy = [] }) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const aw = toMin(afterWork);
  const today = now.getDay();
  const weekend = (d) => { const wd = (today + d) % 7; return wd === 0 || wd === 6; };
  let days = [0, 1, 2, 3, 4, 5, 6];
  let start = null;
  const wd = DAYS.indexOf(when);
  if (wd >= 0) days = [(wd - today + 7) % 7];
  else if (when === "today" || when === "tonight" || when === "now") days = [0, 1];
  else if (when === "tomorrow") days = [1];
  else if (when === "weekend") days = days.filter(weekend);
  else if (kind === "shop" || kind === "stock") days = [0, 1, 2, 3, 4, 5, 6]; // the shop comes first
  else days = [1, 2, 3, 4, 5, 6, 0];
  if (when === "tonight") start = Math.max(aw, 18 * 60 + 30);
  const want = (d) => start ?? (weekend(d) ? (kind === "shop" || kind === "stock" ? 10 * 60 : 11 * 60) : kind === "move" ? aw + 90 : kind === "reach" ? 12 * 60 + 30 : aw + (kind === "cook" ? 30 : 0));
  const clash = (d, s) => [...taken, ...busy].some((b) => b.day === d && s < b.start + b.minutes && b.start < s + minutes);
  for (const d of days) {
    let s = want(d);
    if (d === 0 && s < nowMin + 30) { if (when === "today" || when === "now") s = Math.ceil((nowMin + 30) / 15) * 15; else continue; }
    for (let k = 0; k < 8 && clash(d, s); k++) s += 30;
    if (s + minutes <= 22 * 60 && !clash(d, s)) return { day: d, start: s };
  }
  return { day: days[0] ?? 1, start: want(days[0] ?? 1) };
}

// ---- calendar output ----
const enc = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
const esc = (s) => String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
function fold(line) {
  if (!enc || enc.encode(line).length <= 75) return line;
  const out = []; let cur = "", len = 0, limit = 75;
  for (const ch of line) { const n = enc.encode(ch).length; if (len + n > limit) { out.push(cur); cur = ""; len = 0; limit = 74; } cur += ch; len += n; }
  out.push(cur);
  return out.map((s, i) => (i ? " " + s : s)).join("\r\n");
}
const stampLocal = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
export function blockDates(b, now = new Date()) {
  const s = addDays(dayStart(now), b.day); s.setMinutes(b.start);
  return { start: s, end: new Date(s.getTime() + b.minutes * 60000) };
}
const RULE = { daily: "FREQ=DAILY;COUNT=7", weekdays: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;COUNT=5" };

/** One .ics for every block. Each event carries its own alert (VALARM), which the reader's calendar app rings. */
export function blocksIcs(blocks, { url = "", now = new Date() } = {}) {
  const utc = new Date(now.getTime()).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relish//Plan//EN", "CALSCALE:GREGORIAN"];
  blocks.forEach((b, i) => {
    const { start, end } = blockDates(b, now);
    L.push("BEGIN:VEVENT", `UID:${String(b.id || `plan-${i}`).replace(/[^A-Za-z0-9.-]/g, "-")}-${Math.abs(hash(b.title))}@relish.org.uk`, `DTSTAMP:${utc}`, `DTSTART:${stampLocal(start)}`, `DTEND:${stampLocal(end)}`);
    if (RULE[b.repeat]) L.push(`RRULE:${RULE[b.repeat]}`);
    L.push(`SUMMARY:${esc(b.title)}`);
    const desc = [b.note, url && `From Relish: ${url}`].filter(Boolean).join("\n");
    if (desc) L.push(`DESCRIPTION:${esc(desc)}`);
    if (b.place) L.push(`LOCATION:${esc(b.place)}`);
    if (b.alert != null && b.alert >= 0) L.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(b.title)}`, `TRIGGER:-PT${b.alert}M`, "END:VALARM");
    L.push("END:VEVENT");
  });
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n") + "\r\n";
}
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

/** Google's documented event link (developers.google.com/workspace/calendar/api/concepts/inviting-attendees-to-events,
 *  read 2026-12-26): /calendar/r/eventedit?action=TEMPLATE with text, dates (UTC, ISO 8601 basic), stz and etz (IANA
 *  zone names), details and location. It opens a filled-in event; nothing is saved until the reader presses Save
 *  there. Repeats and alerts are not part of the documented link, so the .ics carries them. */
export function gcalLink(b, { url = "", now = new Date() } = {}) {
  const { start, end } = blockDates(b, now);
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const p = new URLSearchParams({ action: "TEMPLATE", text: b.title, dates: `${z(start)}/${z(end)}` });
  let zone = "";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* no zone: Google uses the calendar's own */ }
  if (zone) { p.set("stz", zone); p.set("etz", zone); }
  const details = [b.note, url && `From Relish: ${url}`].filter(Boolean).join("\n");
  if (details) p.set("details", details);
  if (b.place) p.set("location", b.place);
  return `https://calendar.google.com/calendar/r/eventedit?${p.toString()}`;
}

export const dayLabel = (d, now = new Date()) => (d === 0 ? "Today" : d === 1 ? "Tomorrow" : addDays(now, d).toLocaleDateString(undefined, { weekday: "long" }));
export const timeLabel = (min) => { const h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? "pm" : "am"; return `${((h + 11) % 12) + 1}${m ? `:${pad(m)}` : ""} ${ap}`; };
