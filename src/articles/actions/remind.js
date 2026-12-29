// A one-off shopping reminder on the reader's own shopping day, as an .ics file their calendar opens. Nothing is sent.
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const pad = (n) => String(n).padStart(2, "0");
const stamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
// RFC 5545 3.1: at most 75 octets a line (the leading space of a continuation counts), never splitting a character.
const octets = (c) => { const p = c.codePointAt(0); return p < 0x80 ? 1 : p < 0x800 ? 2 : p < 0x10000 ? 3 : 4; };
const fold = (line) => { let out = "", n = 0; for (const c of line) { const w = octets(c); if (n + w > 75) { out += "\r\n "; n = 1; } out += c; n += w; } return out; };

/** The next time it is `day` (0 = Sunday) at 10:00; today counts only while 10:00 is still ahead. */
export function nextDay(day, now = new Date()) {
  const d = new Date(now);
  d.setHours(10, 0, 0, 0);
  d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7));
  if (d <= now) d.setDate(d.getDate() + 7);
  return d;
}

export function shopIcs({ slug, i, title, note, day, now = new Date() }) {
  const start = nextDay(day, now);
  const end = new Date(start.getTime() + 30 * 60000);
  const made = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relish//Actions//EN", "BEGIN:VEVENT", `UID:${slug}-${i}-shop@relish`, `DTSTAMP:${made}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(note)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
