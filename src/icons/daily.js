// The daily Relish mark: the brand mark's geometry (src/assets/relish-mark.svg: a tapering brush ring, eight
// wedges round a centre, two leaves, a dot), repainted each day in that day's food colours (catalogue.js).
// The shape never changes, so it stays recognisably Relish; the colours and a small turn of the wedges change.
// Pure string output (no DOM), so the same code runs in the browser (favicon, /icons) and in Node (build script).
import { DAYS, dayIndex } from "./catalogue.js";

export const BRAND = { ring: "#7e7230", olive: "#736d2e", pink: "#e99781", gold: "#e29e18", cream: "#fffaf0" };
const C = [483, 606];

function mix(hex, into, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [p(hex), p(into)];
  return "#" + a.map((v, i) => Math.round(v * (1 - t) + b[i] * t).toString(16).padStart(2, "0")).join("");
}
// pale foods (kheer, rice, coconut) would vanish on the cream tile: darken any colour above this lightness
function lum(hex) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
const ink = (hex) => (lum(hex) > 0.72 ? mix(hex, "#5a4a2a", 0.45) : hex);
// one segment pointing straight up, traced from the original mark; the others are the same shape turned round the centre
const SEG = "M470.9 548.0 L403.0 384.0 C383.0 335.0 421.0 296.0 483.0 296.0 C545.0 296.0 583.0 335.0 563.0 384.0 L495.1 548.0 C490.1 561.0 475.9 561.0 470.9 548.0 Z";
const wedge = (theta, fill) => `<path d="${SEG}" fill="${fill}" transform="rotate(${theta} ${C[0]} ${C[1]})"/>`;

// the mark's inner drawing, in the mark's own 30 14 1014 1014 coordinate space
// day = "brand" draws the original colours (the install icon, which cannot change daily on most phones)
export function markBody(day) {
  const brand = day === "brand";
  const d = brand ? { a: BRAND.gold } : DAYS[((day % 365) + 365) % 365];
  const colours = brand ? [BRAND.pink, BRAND.gold, BRAND.olive] : [ink(d.a), ink(d.b), BRAND.olive];
  const turn = brand ? 0 : (day % 3) * 15 - 15; // -15, 0 or +15 degrees: a small daily turn of the plate
  const shift = brand ? 0 : day;
  const wedges = Array.from({ length: 8 }, (_, k) => wedge(45 * k + turn, colours[(k + shift) % 3])).join("");
  return `<path d="M846.5 480.5 A403.3 403.3 0 1 0 734.1 893.1 A374.4 374.4 0 1 1 846.5 480.5 Z" fill="${BRAND.ring}"/>${wedges}` +
    `<path d="M848 393 C800 290 716 245 715 150 C715 105 720 60 726 33 C790 85 830 140 843 182 C864 250 856 320 848 393 Z" fill="${BRAND.ring}"/>` +
    `<path d="M869 392 C884 318 930 280 1027 277 C1000 345 950 388 869 392 Z" fill="${BRAND.olive}"/>` +
    `<circle cx="965" cy="522" r="42" fill="${brand ? d.a : ink(d.a)}"/>`;
}

// tile: a square app icon with a soft background in the day's colour. maskable: the mark sits inside the central
// safe zone (Android may crop the icon to a circle or squircle), so it is drawn smaller.
export function markSvg(day = dayIndex(), { tile = false, maskable = false, label = true } = {}) {
  const d = day === "brand" ? { name: "Relish", a: BRAND.gold } : DAYS[((day % 365) + 365) % 365];
  const aria = label ? ` role="img" aria-label="Relish mark for ${esc(d.name)}"` : ` aria-hidden="true"`;
  if (!tile) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 14 1014 1014"${aria}>${markBody(day)}</svg>`;
  const bg = mix(d.a, BRAND.cream, 0.82);
  const s = maskable ? 0.62 : 0.8;
  const off = (1000 * (1 - s)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"${aria}><rect width="1000" height="1000" rx="${maskable ? 0 : 180}" fill="${bg}"/>` +
    `<g transform="translate(${off} ${off}) scale(${s}) translate(-37 -21)">${markBody(day)}</g></svg>`;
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
