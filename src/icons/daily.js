// The daily Relish mark: the brand mark's geometry (src/assets/relish-mark.svg: a plate ring with a gap, eight
// wedges round a centre, two leaves, a dot), repainted each day in that day's food colours (catalogue.js).
// The shape never changes, so it stays recognisably Relish; the colours and a small turn of the wedges change.
// Pure string output (no DOM), so the same code runs in the browser (favicon, /icons) and in Node (build script).
import { DAYS, dayIndex } from "./catalogue.js";

export const BRAND = { ring: "#857a35", olive: "#76702f", pink: "#ea9a84", gold: "#e3a01c", cream: "#fffaf0" };
const C = [455, 592];

function mix(hex, into, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [p(hex), p(into)];
  return "#" + a.map((v, i) => Math.round(v * (1 - t) + b[i] * t).toString(16).padStart(2, "0")).join("");
}
// pale foods (kheer, rice, coconut) would vanish on the cream tile: darken any colour above this lightness
function lum(hex) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
const ink = (hex) => (lum(hex) > 0.72 ? mix(hex, "#5a4a2a", 0.45) : hex);
const pt = (r, deg) => {
  const t = (deg * Math.PI) / 180;
  return [(C[0] + r * Math.cos(t)).toFixed(1), (C[1] + r * Math.sin(t)).toFixed(1)];
};

function wedge(theta, fill) {
  const [ax, ay] = pt(95, theta);
  const [bx, by] = pt(268, theta - 13);
  const [cx, cy] = pt(268, theta + 13);
  return `<path d="M${ax} ${ay} L${bx} ${by} A268 268 0 0 1 ${cx} ${cy} Z" fill="${fill}" stroke="${fill}" stroke-width="44" stroke-linejoin="round"/>`;
}

// the mark's inner drawing, in the original 50 20 1000 1000 coordinate space
// day = "brand" draws the original colours (the install icon, which cannot change daily on most phones)
export function markBody(day) {
  const brand = day === "brand";
  const d = brand ? { a: BRAND.gold } : DAYS[((day % 365) + 365) % 365];
  const colours = brand ? [BRAND.olive, BRAND.pink, BRAND.gold] : [ink(d.a), ink(d.b), BRAND.olive];
  const turn = brand ? 0 : (day % 3) * 15 - 15; // -15, 0 or +15 degrees: a small daily turn of the plate
  const shift = brand ? 0 : day;
  const wedges = Array.from({ length: 8 }, (_, k) => wedge(-130 + 45 * k + turn, colours[(k + shift) % 3])).join("");
  return `<path d="M656.4 269.7 A380 380 0 1 0 790.5 413.6" fill="none" stroke="${BRAND.ring}" stroke-width="38" stroke-linecap="round"/>${wedges}` +
    `<path d="M838 392 Q667.5 248.8 726 34 Q845.0 193.3 838 392 Z" fill="${BRAND.olive}"/>` +
    `<path d="M870 392 Q914.3 287.1 1028 280 Q968.1 362.9 870 392 Z" fill="${BRAND.olive}"/>` +
    `<circle cx="955" cy="555" r="44" fill="${brand ? d.a : ink(d.a)}"/>`;
}

// tile: a square app icon with a soft background in the day's colour. maskable: the mark sits inside the central
// safe zone (Android may crop the icon to a circle or squircle), so it is drawn smaller.
export function markSvg(day = dayIndex(), { tile = false, maskable = false, label = true } = {}) {
  const d = day === "brand" ? { name: "Relish", a: BRAND.gold } : DAYS[((day % 365) + 365) % 365];
  const aria = label ? ` role="img" aria-label="Relish mark for ${esc(d.name)}"` : ` aria-hidden="true"`;
  if (!tile) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="50 20 1000 1000"${aria}>${markBody(day)}</svg>`;
  const bg = mix(d.a, BRAND.cream, 0.82);
  const s = maskable ? 0.62 : 0.8;
  const off = (1000 * (1 - s)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"${aria}><rect width="1000" height="1000" rx="${maskable ? 0 : 180}" fill="${bg}"/>` +
    `<g transform="translate(${off} ${off}) scale(${s}) translate(-50 -20)">${markBody(day)}</g></svg>`;
}

export function today(date = new Date()) {
  const i = dayIndex(date);
  return { index: i, ...DAYS[i] };
}

function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

// swap the tab icon for today's mark (browsers re-read <link rel=icon> when its href changes)
export function setDailyFavicon(date = new Date()) {
  if (typeof document === "undefined") return;
  const href = "data:image/svg+xml," + encodeURIComponent(markSvg(dayIndex(date), { tile: true, label: false }));
  let link = document.querySelector('link[rel="icon"][data-daily]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon"; link.type = "image/svg+xml"; link.setAttribute("data-daily", "");
    document.head.appendChild(link);
  }
  link.href = href;
}
