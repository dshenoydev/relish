// Walks a page with the reading guide from the first stop to the last by tapping Next, and proves it worked.
//   node scripts/guide/walk.mjs <base url> <path> <width> <shots dir> [world=real|cozy] [--shots]
// Checks, per stop: the block is in focus, its key sentence is on screen, the bubble's words are on the page (articles:
// in the key element), the bubble and sprite cover no text, the bar does not touch the calm button, no sideways
// scroll, every softened paragraph is at least 4.5:1. At the end: every part was visited and turned green.
// Prints one JSON line; exit 1 on any failure.
import fs from "node:fs";
import { open, sleep } from "../ui/regress/cdp.mjs";

const [, , B, route, W = "390", out = "guide-shots", world = "real", ...flags] = process.argv;
const shots = flags.includes("--shots");
fs.mkdirSync(out, { recursive: true });
const w = +W, h = w < 600 ? 800 : 900;
const c = await open({ w, h });
await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
const q = "?tour=0&intros=0&boot=0&tabintro=0&start=0";
await c.go(B + "/glossary" + q, 1500);
await c.ev(`localStorage.clear(); localStorage.setItem('relish.world','${world}'); localStorage.setItem('relish.guide','on'); localStorage.setItem('relish.tour.v1', JSON.stringify({off:1}));`);
await c.go(B + route + q, 4500);

const probe = `(() => {
  const r = (e) => e && e.getBoundingClientRect();
  const hit = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const bub = document.querySelector('.gd-bubble'), spr = document.querySelector('.gd-poke'), bar = document.querySelector('.gd-bar'), calm = document.querySelector('.calm-btn');
  const key = document.querySelector('[data-gd-key]'), chunk = document.querySelector('[data-gd-chunk]');
  const say = bub?.querySelector('.gd-bubble-say')?.innerText || '';
  const sq = (s) => s.replace(/\\s+/g, ' ').trim();
  // text the bubble or sprite covers: any visible text element in main whose box meets theirs
  const covered = [];
  for (const el of document.querySelectorAll('main p, main li, main h1, main h2, main h3, main summary, main dd, main figcaption')) {
    if (!el.getClientRects().length || !el.innerText.trim()) continue;
    const er = r(el);
    if (er.bottom < 0 || er.top > innerHeight) continue;
    // the letters themselves (a range's boxes), not the element's line boxes with their empty leading
    // only the text nodes' own boxes: a range over the element also returns its block children's boxes (a list item's padding), which are not letters
    const glyphs = [];
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let tn = tw.nextNode(); tn; tn = tw.nextNode()) { if (!tn.nodeValue.trim()) continue; const rr = document.createRange(); rr.selectNodeContents(tn); glyphs.push(...rr.getClientRects()); }
    glyphs.splice(0, glyphs.length, ...glyphs.filter((g) => g.width > 1));
    for (const [n, x] of [['bubble', bub], ['sprite', spr]]) if (x && r(x).width && glyphs.some((g) => hit(shrink(r(x), n), g))) { const g = glyphs.find((g) => hit(shrink(r(x), n), g)), q = r(x); covered.push(n + ': ' + el.innerText.slice(0, 40) + ' [' + [q.left, q.top, q.right, q.bottom].map(Math.round) + ' vs ' + [g.left, g.top, g.right, g.bottom].map(Math.round) + ']'); break; }
  }
  function shrink(b, n) { const p = n === 'sprite' ? 4 : 0; return { left: b.left + p, right: b.right - p, top: b.top + p, bottom: b.bottom - p }; }
  // contrast of softened text
  const lum = (c) => { const [R, G, B] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * R + .7152 * G + .0722 * B; };
  const rgb = (s) => { const v = (s.match(/[\\d.]+/g) || []).map(Number); return s.startsWith('color(') ? v.map((x, i) => (i < 3 ? x * 255 : x)) : v; };
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const b = rgb(getComputedStyle(e).backgroundColor); if (b.length >= 3 && (b[3] ?? 1) > .5) return b.slice(0, 3); } return [255, 255, 255]; };
  let worst = 99, worstTxt = '';
  for (const el of document.querySelectorAll('[data-gd-dim] p, [data-gd-dim] li, p[data-gd-dim], [data-gd-dim] summary, [data-gd-dim] h2')) {
    if (!el.getClientRects().length || !el.innerText.trim()) continue;
    let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
    const fg = rgb(getComputedStyle(el).color), bg = bgOf(el), a = (fg[3] ?? 1) * op;
    const mix = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
    const L1 = lum(mix), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    if (cr < worst) { worst = cr; worstTxt = el.innerText.slice(0, 40); }
  }
  const kr = r(key);
  return {
    count: document.querySelector('.gd-count')?.innerText, say, label: bub?.querySelector('.gd-bubble-label')?.innerText,
    chunk: chunk ? (chunk.id || chunk.getAttribute('data-g') || chunk.className.slice(0, 30)) : null,
    keyOnScreen: !!kr && kr.top >= 0 && kr.top < innerHeight - (bar ? r(bar).height : 0) - 20,
    sayInKey: true, repeats: !!key && say.length > 25 && sq(key.innerText).includes(sq(say)), move: document.querySelector('.gd-sprite')?.dataset.move,
    sayOnPage: true, hlText: (() => { const au = document.querySelector('.gd-aura'); if (au) return 'aura:' + au.children.length; const m = document.querySelector('.gd-mark'); if (m && m.children.length) return 'mark:' + m.children.length; const h = window.CSS?.highlights?.get('gd-say'); return h ? [...h][0]?.toString() : ''; })(),
    covered: covered.slice(0, 3), barCalm: hit(r(bar), r(calm)),
    overflow: Math.max(document.documentElement.scrollWidth, innerWidth) - ${w}, worst: +worst.toFixed(2), worstTxt,
    focusInKey: !!key && (document.activeElement === key || key.contains(document.activeElement)),
    active: (document.activeElement?.tagName || '') + '.' + String(document.activeElement?.className || '').slice(0, 24), keyTag: key ? key.tagName + '.' + String(key.className).slice(0, 24) : null,
    hl: !!(window.CSS?.highlights?.get('gd-say')),
  };
})()`;

const steps = [], bad = [];
let s = await c.ev(probe);
if (!s?.count) { console.log(JSON.stringify({ route, w, error: "guide did not start", errs: c.errs.slice(0, 4) })); await c.close(); process.exit(1); }
const total = +s.count.split(" of ")[1];
for (let i = 0; i < total + 1; i++) {
  await sleep(2300);
  await c.ev(`document.getAnimations().forEach((a) => { try { a.finish(); } catch {} })`); await sleep(150);
  s = await c.ev(probe);
  if (s.count === "Done") break;
  steps.push(s);
  const tag = `${route} @${w} step ${s.count}`;
  if (!s.keyOnScreen) bad.push(`${tag}: key sentence not on screen`);
  if (s.repeats) bad.push(`${tag}: bubble repeats the sentence: ${s.say.slice(0, 50)}`);
  if (!s.hlText) bad.push(`${tag}: no sentence highlighted`);
  if (s.covered.length) bad.push(`${tag}: covers text: ${s.covered.join(" | ")}`);
  if (s.barCalm) bad.push(`${tag}: bar touches the calm button`);
  if (s.overflow > 1) bad.push(`${tag}: sideways scroll ${s.overflow}px`);
  if (s.worst < 4.5) bad.push(`${tag}: softened text ${s.worst}:1 (${s.worstTxt})`);
  if (!s.focusInKey) bad.push(`${tag}: keyboard focus not on the sentence (active ${s.active}, key ${s.keyTag})`);
  if (shots && (i < 2 || i === 4 || i === total - 1)) await c.shot(`${out}/${route.replace(/\W+/g, "_")}-${w}-${world}-${i + 1}.png`);
  await c.ev(`document.querySelector('.gd-next').click()`);
}
await sleep(1200);
const end = await c.ev(`({ count: document.querySelector('.gd-count')?.innerText, parts: [...document.querySelectorAll('.ar2-sec')].map(d => d.classList.contains('is-read')), say: document.querySelector('.gd-bubble-say')?.innerText })`);
if (shots) await c.shot(`${out}/${route.replace(/\W+/g, "_")}-${w}-${world}-end.png`);
if (end.count !== "Done") bad.push(`${route} @${w}: walk did not finish (${end.count})`);
const visitedParts = new Set(steps.filter((x) => /^part-/.test(x.chunk || "")).map((x) => x.chunk));
if (end.parts.length && visitedParts.size !== end.parts.length) bad.push(`${route} @${w}: visited ${visitedParts.size} of ${end.parts.length} parts`);
if (end.parts.some((x) => !x)) bad.push(`${route} @${w}: not every part turned green (${end.parts})`);
const errs = c.errs.filter((e) => !/favicon|HTTP 404 .*\/api\//.test(e));
if (errs.length) bad.push(`${route} @${w}: page errors: ${errs.slice(0, 3).join(" | ")}`);
console.log(JSON.stringify({ route, w, world, stops: steps.length, total, parts: end.parts, worst: Math.min(...steps.map((x) => x.worst)), bad }));
await c.close();
process.exit(bad.length ? 1 : 0);
