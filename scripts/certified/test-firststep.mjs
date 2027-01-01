// Ask C051: every /certified track card's "first step" preview must show that track's first step exactly as the data
// has it (first step of the track's first route in routes.js), and its button must link to that step.
// Renders the real FirstStep component (bundled with esbuild, rendered to HTML with react-dom/server) for every track.
// node scripts/certified/test-firststep.mjs
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { TRACKS } from "../../src/certified/tracks.js";
import { routeById } from "../../src/certified/routes.js";
import { firstStep } from "../../src/certified/firststep.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const err = console.error, fail = (m) => { fails++; err("FAIL " + m); };
console.error = (m, ...a) => { if (!String(m).includes("useLayoutEffect does nothing on the server")) err(m, ...a); };   // router noise, server render only
const unesc = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// 1. the landing page uses the component on every track card
const land = readFileSync(join(root, "src/certified/LandingPage.jsx"), "utf8");
if (!/TRACKS\.map\([\s\S]*<FirstStep track=\{t\} \/>[\s\S]*<\/li>/.test(land)) fail("LandingPage.jsx does not render <FirstStep track={t} /> inside each track card");

// 2. render the real component for each track and compare with the data
const dir = mkdtempSync(join(tmpdir(), "c051-"));
const entry = join(dir, "entry.jsx");
writeFileSync(entry, `import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import FirstStep from ${JSON.stringify(join(root, "src/certified/FirstStep.jsx").replace(/\\/g, "/"))};
import { TRACKS } from ${JSON.stringify(join(root, "src/certified/tracks.js").replace(/\\/g, "/"))};
export const html = TRACKS.map((t) => [t.id, renderToStaticMarkup(<MemoryRouter><FirstStep track={t} /></MemoryRouter>)]);`);
const out = join(dir, "out.cjs");
try {
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: out, jsx: "automatic", loader: { ".css": "empty", ".json": "json" }, nodePaths: [join(root, "node_modules")], logLevel: "error" });
  const { html } = (await import(pathToFileURL(out).href)).default;
  if (html.length !== TRACKS.length || TRACKS.length < 3 || TRACKS.length > 4) fail(`expected 3 or 4 track cards, got ${html.length}`);
  for (const [id, h] of html) {
    const t = TRACKS.find((x) => x.id === id), want = routeById(t.routes[0]).steps[0];
    const shown = unesc((h.match(/<p class="tk-first-t">([^<]*)<\/p>/) || [])[1] ?? "");
    const href = unesc((h.match(/<a class="tk-first-go" href="([^"]*)"/) || [])[1] ?? "");
    const label = (h.match(/<a class="tk-first-go"[^>]*>([^<]*)<\/a>/) || [])[1];
    if (shown !== want.t) fail(`${id}: preview shows "${shown}", data says "${want.t}"`);
    if (href !== `/certified/${t.routes[0]}#ct-step-${want.id}`) fail(`${id}: button links to "${href}"`);
    if (label !== "Start with this step") fail(`${id}: button reads "${label}"`);
    if (firstStep(t).step !== want) fail(`${id}: firstStep() is not the data's first step`);
    if (!h.includes('data-anim="none"')) fail(`${id}: first paint is not the still, visible version`);
    console.log(`ok ${id}: "${shown}" -> ${href}`);
  }
} finally { rmSync(dir, { recursive: true, force: true }); }

if (fails) { console.error(`${fails} failure(s)`); process.exit(1); }
console.log(`test-firststep: all ${TRACKS.length} track cards show their first step from the data`);
