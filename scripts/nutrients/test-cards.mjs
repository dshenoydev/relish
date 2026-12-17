// Renders every imported deep card to HTML, so a card whose data has the wrong shape fails here and not on the live page.
//   node scripts/nutrients/test-cards.mjs
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { pathToFileURL } from "node:url";
const out = path.resolve("node_modules/.cache/test-cards.mjs");
const entry = `import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import DeepCard from "./src/nutrients/deep/DeepCard.jsx";
export const render = (card) => renderToString(<MemoryRouter><DeepCard card={card} /></MemoryRouter>);`;
await build({ stdin: { contents: entry, resolveDir: process.cwd(), loader: "jsx" }, bundle: true, format: "esm", platform: "node", outfile: out, jsx: "automatic", loader: { ".css": "empty" },
  packages: "external", logLevel: "error" });
const { render } = await import(pathToFileURL(out).href + "?" + Date.now());
let bad = 0; const ids = JSON.parse(fs.readFileSync("src/nutrients/deep/index.json", "utf8"));
for (const id of ids) {
  try { const h = render(JSON.parse(fs.readFileSync(`src/nutrients/deep/${id}.json`, "utf8")));
    const odd = h.match(/\[object Object\]|>undefined<|>NaN</g); if (odd) { bad++; console.log("FAIL", id, odd.length, "x", odd[0]); } }
  catch (e) { bad++; console.log("FAIL", id, e.message.slice(0, 120)); }
}
console.log(`cards: ${ids.length} rendered, ${bad} failed`); process.exit(bad ? 1 : 0);
