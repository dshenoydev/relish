// Small accessibility scan of live pages at phone width. NOT axe or Lighthouse: it checks only five things
// (text contrast 4.5:1 or 3:1 large, images without alt, controls with no name, targets under 24 px, html lang),
// skips text over images or gradients, and says how many it skipped. Usage: node scripts/a11y/scan.mjs <base> [out.json]
import { open } from "../ui/regress/cdp.mjs";
import fs from "node:fs";
const base = process.argv[2], out = process.argv[3];
const ROUTES = ["/", "/articles", "/nutrients", "/nutrients/beta-carotene", "/plate/build", "/certified", "/glossary", "/deep/niacin", "/diya"];
setTimeout(() => { console.log("TIMEOUT"); process.exit(1); }, 280000);
const PROBE = `(() => {
  const vis = (el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.1 && !el.closest('[aria-hidden=true],[inert]'); };
  const rgb = (c) => { const m = c.match(/[\\d.]+/g); return m && c.startsWith('rgb') ? { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] } : null; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  let text = 0, low = 0, skipped = 0; const worst = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const el = n.parentElement; if (!n.data.trim() || !el || el.closest('svg,script,style') || !vis(el)) continue;
    let bg = null, unsure = false;
    for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') { unsure = true; break; } const c = rgb(s.backgroundColor); if (c && c.a > 0.5) { bg = c; break; } if (!c && !/transparent|rgba\\(0, 0, 0, 0\\)/.test(s.backgroundColor)) { unsure = true; break; } }
    const s = getComputedStyle(el), fg = rgb(s.color);
    if (unsure || !fg || fg.a < 0.99) { skipped++; continue; }
    bg = bg || { r: 255, g: 255, b: 255 }; text++;
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x), ratio = (a + 0.05) / (b + 0.05);
    const size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) { low++; if (worst.length < 4) worst.push(n.data.trim().slice(0, 30) + ' ' + ratio.toFixed(2)); }
  }
  const noAlt = [...document.images].filter((i) => !i.hasAttribute('alt') && vis(i)).length;
  const controls = [...document.querySelectorAll('a[href],button,input,select,textarea,summary')].filter(vis);
  const noName = controls.filter((c) => !(c.textContent.trim() || c.getAttribute('aria-label') || c.getAttribute('aria-labelledby') || c.title || c.labels?.length || c.querySelector('img[alt]:not([alt=""])'))).length;
  const small = controls.filter((c) => { const r = c.getBoundingClientRect(); return (r.width < 24 || r.height < 24) && getComputedStyle(c).display !== 'inline'; }).length;
  return { text, low, skipped, noAlt, noName, small, controls: controls.length, lang: !!document.documentElement.lang, worst };
})()`;
const c = await open({ w: 390, h: 844 }), rows = [];
for (const r of ROUTES) {
  await c.go(base + r, 4000);
  for (let i = 0; i < 2; i++) {   // the welcome question and the first-visit panel both cover the page
    await c.ev("[...document.querySelectorAll('button')].find((b) => /professional|^\\s*skip\\s*$/i.test(b.textContent))?.click()");
    await new Promise((s) => setTimeout(s, 700));
  }
  const x = await c.ev(PROBE); rows.push({ route: r, ...x });
  console.log(r, JSON.stringify(x));
}
const sum = (k) => rows.reduce((a, x) => a + (x[k] || 0), 0);
console.log("TOTAL low-contrast", sum("low"), "of", sum("text"), "| skipped", sum("skipped"), "| images no alt", sum("noAlt"), "| unnamed controls", sum("noName"), "| small targets", sum("small"), "of", sum("controls"));
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
await c.close(); process.exit(0);
