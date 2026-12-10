// Calendar (.ics) builder for active mode (docs/active-mode-plan.md). Pure, RFC 5545.
//   buildIcs({ calName, url, missions: [{ id, title, how, minutes }], start: "YYYY-MM-DD", meals: [{ date, meal, name }], now })
// Missions: the batch spread over 7 days from `start` as all-day events. Meals: 30-minute floating-time events.
// No affiliate links ever go in a calendar.

const DOMAIN = "relish.org.uk";
const MEAL_TIME = { breakfast: [8, 0], lunch: [12, 30], snack: [15, 30], dinner: [18, 30] };
const enc = new TextEncoder();

/** TEXT escaping: backslash, semicolon, comma, newline. */
export function escapeText(s) {
  return String(s ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/** Fold a content line to at most 75 octets per physical line, never splitting a UTF-8 character. */
export function foldLine(line) {
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = "", curLen = 0, limit = 75;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (curLen + n > limit) {
      out.push(cur);
      cur = ""; curLen = 0; limit = 74; // continuation lines start with one space
    }
    cur += ch; curLen += n;
  }
  out.push(cur);
  return out.map((s, i) => (i ? " " + s : s)).join("\r\n");
}

const pad = (n) => String(n).padStart(2, "0");
const parseDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
};
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const ymd = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const stamp = (ms) => { const d = new Date(ms); return `${ymd(d)}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`; };
const uidPart = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "x";

export function buildIcs({ calName = "Relish", url = "", missions = [], start, meals = [], now = Date.now() } = {}) {
  url = String(url ?? "").replace(/[\u0000-\u001f\u007f\s]+/g, "");
  const lines = [];
  const L = (s) => lines.push(s);
  const dtstamp = stamp(now);
  L("BEGIN:VCALENDAR");
  L("VERSION:2.0");
  L("PRODID:-//Relish//Active mode//EN");
  L("CALSCALE:GREGORIAN");
  L("METHOD:PUBLISH");
  L(`X-WR-CALNAME:${escapeText(calName)}`);
  L("REFRESH-INTERVAL;VALUE=DURATION:PT6H");
  L("X-PUBLISHED-TTL:PT6H");

  const day0 = parseDate(start) || parseDate(new Date(now).toISOString().slice(0, 10));
  const list = (Array.isArray(missions) ? missions : []).filter((m) => m && m.id && m.title);
  list.forEach((m, i) => {
    const d = addDays(day0, Math.floor((i * 7) / list.length));
    const desc = [m.how, url].filter(Boolean).join("\n");
    L("BEGIN:VEVENT");
    L(`UID:${uidPart(m.id)}-${iso(d)}@${DOMAIN}`);
    L(`DTSTAMP:${dtstamp}`);
    L(`DTSTART;VALUE=DATE:${ymd(d)}`);
    L(`DTEND;VALUE=DATE:${ymd(addDays(d, 1))}`);
    L(`SUMMARY:${escapeText(`Relish: ${m.title}`)}`);
    if (desc) L(`DESCRIPTION:${escapeText(desc)}`);
    if (url) L(`URL:${url}`);
    L("TRANSP:TRANSPARENT");
    L("END:VEVENT");
  });

  for (const meal of Array.isArray(meals) ? meals : []) {
    const d = parseDate(meal?.date);
    if (!d || !meal?.name) continue;
    const key = String(meal.meal || "").toLowerCase();
    const [h, mi] = MEAL_TIME[key] || [12, 0];
    const startMin = h * 60 + mi, endMin = startMin + 30;
    const t = (min) => `${pad(Math.floor(min / 60))}${pad(min % 60)}00`;
    const label = key ? key[0].toUpperCase() + key.slice(1) : "Meal";
    L("BEGIN:VEVENT");
    L(`UID:meal-${iso(d)}-${uidPart(key || "meal")}@${DOMAIN}`);
    L(`DTSTAMP:${dtstamp}`);
    L(`DTSTART:${ymd(d)}T${t(startMin)}`);
    L(`DTEND:${ymd(d)}T${t(endMin)}`);
    L(`SUMMARY:${escapeText(`${label}: ${meal.name}`)}`);
    if (url) L(`DESCRIPTION:${escapeText(url)}`);
    L("END:VEVENT");
  }

  L("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
