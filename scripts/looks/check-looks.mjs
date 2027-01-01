// Checks the Looks unit (asks A265 loading screens + A146 heading styles): node scripts/looks/check-looks.mjs
//  1. every option id in the picker (src/looks/store.js) has CSS in src/looks/looks.css
//  2. each loader has its animation and a still version (reduced motion + html[data-still])
//  3. the store read/write round-trips and rejects junk (pure functions, no browser)
//  4. the loader file has the 150 ms gate, aria-busy and the hidden words; no image files in src/looks
//  5. heading text over the Scrapbook tape keeps contrast >= 4.5:1 in both looks
//  6. the .jsx files parse (esbuild transform only; not a build)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { KEY, LOADING, HEADS, parse, serialize, effective } from "../../src/looks/store.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const css = readFileSync(join(root, "src/looks/looks.css"), "utf8");
const jsx = readFileSync(join(root, "src/looks/RouteLoading.jsx"), "utf8");
const bar = readFileSync(join(root, "src/ui/TopBar.jsx"), "utf8");
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("FAIL " + msg); } };

// 1 + 2
for (const [id] of HEADS) ok(css.includes(`data-heads="${id}"`), `heading style "${id}" has no CSS`);
const loaderSel = { citrus: [".rl-load-citrus", ".rl-load-seg"], lettering: [".rl-load-letters"], quiet: [".rl-load-quiet"] };
for (const [id] of LOADING) {
  ok(loaderSel[id], `loading option "${id}" has no selector map in this check`);
  for (const sel of loaderSel[id] || []) ok(css.includes(sel + " "), `loading option "${id}": ${sel} missing from looks.css`);
  ok(jsx.includes(`kind === "${id}"`), `loading option "${id}" is not rendered by RouteLoading.jsx`);
}
for (const k of ["rl-load-seg", "rl-load-draw", "rl-load-slide"]) ok(new RegExp(`@keyframes ${k}\\b`).test(css), `keyframes ${k} missing`);
const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
ok(/animation: none/.test(reduced), "no reduced-motion still version");
for (const sel of [".rl-load-seg", ".rl-load-letters text", ".rl-load-quiet::after"]) {
  ok(reduced.includes(sel), `reduced-motion still version missing for ${sel}`);
  ok(css.includes(`html[data-still="1"] ${sel}`), `"Keep things still" version missing for ${sel}`);
}
ok(!/url\(/.test(css), "looks.css must not load images");
const imgs = readdirSync(join(root, "src/looks")).filter((f) => /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(f) && statSync(join(root, "src/looks", f)).size > 5 * 1024);
ok(imgs.length === 0, `images over 5 KB in src/looks: ${imgs.join(", ")}`);
ok(!/@font-face|@import/.test(css), "looks.css must not add web fonts");

// 3: store round-trip
ok(KEY === "relish.looks.v1", "storage key");
for (const [l] of LOADING) for (const [h] of HEADS) {
  const p = { loading: l, heads: h };
  ok(JSON.stringify(parse(serialize(p))) === JSON.stringify(p), `round-trip ${l}/${h}`);
}
ok(JSON.stringify(parse(null)) === "{}", "null -> {}");
ok(JSON.stringify(parse("not json")) === "{}", "bad JSON -> {}");
ok(JSON.stringify(parse('["citrus"]')) === "{}", "array -> {}");
ok(JSON.stringify(parse('{"loading":"disco","heads":"pixel","x":1}')) === '{"heads":"pixel"}', "unknown values dropped");
ok(serialize({ loading: "quiet", evil: "<script>" }) === '{"loading":"quiet"}', "serialize keeps known fields only");
ok(effective({}, "cozy").loading === "citrus", "default loading in cozy = citrus");
ok(effective({}, "real").loading === "quiet", "default loading in real = quiet");
ok(effective({}, "real").heads === "clean", "default headings = clean");
ok(effective({ loading: "lettering" }, "cozy").loading === "lettering", "a reader's pick beats the default");

// 4: loader + picker wiring
ok(/setTimeout\(.*,\s*150\)/.test(jsx), "150 ms gate missing");
ok(jsx.includes('aria-busy="true"') && jsx.includes("Loading the page"), "aria-busy / hidden words missing");
ok(/export function RouteLoading\b/.test(jsx) && !/export default/.test(jsx), "RouteLoading must be a named export with no default");
ok(bar.includes('import "../looks/apply.js"') && bar.includes("<LooksPicker />"), "TopBar does not load apply.js / the picker");
const picker = readFileSync(join(root, "src/looks/LooksPicker.jsx"), "utf8");
ok(picker.includes("aria-pressed") && css.includes("min-height: 44px"), "picker buttons need aria-pressed and 44 px");

// 5: contrast of heading ink over the tape (30% --rl-warm over the paper)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v * t + b[i] * (1 - t)));
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const looks = { real: { paper: "#fbfaf7", ink: "#16211b", warm: "#c25a38" }, cozy: { paper: "#fff6ea", ink: "#3b2a24", warm: "#f2a93b" } };
for (const [w, t] of Object.entries(looks)) {
  const r = ratio(hex(t.ink), mix(hex(t.warm), hex(t.paper), 0.3));
  ok(r >= 4.5, `${w}: ink over tape ${r.toFixed(2)}:1 < 4.5`);
  console.log(`  ${w}: heading ink over Scrapbook tape ${r.toFixed(2)}:1`);
}

// 6: parse the JSX
try {
  const { transformSync } = await import("esbuild");
  for (const f of ["RouteLoading.jsx", "LooksPicker.jsx"]) {
    try { transformSync(readFileSync(join(root, "src/looks", f), "utf8"), { loader: "jsx", jsx: "automatic" }); passes++; }
    catch (e) { ok(false, `${f} does not parse: ${e.message.split("\n")[0]}`); }
  }
  try { transformSync(bar, { loader: "jsx", jsx: "automatic" }); passes++; } catch (e) { ok(false, `TopBar.jsx does not parse: ${e.message.split("\n")[0]}`); }
} catch { console.log("  (esbuild not found; JSX parse skipped)"); }

console.log(`check-looks: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
