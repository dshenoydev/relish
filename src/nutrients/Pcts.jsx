// Makes every percentage in a nutrient article's sentence open its source (src/sources/Pct.jsx).
// Records: src/nutrients/pct/<id>.json = { "<sentence exactly as in data/<id>.json>": { "<figure>": record } }.
// A figure with no record is shown as "unverified": never bare, never filled in.
import { createContext, useContext } from "react";
import Pct from "../sources/Pct.jsx";

// the same pattern as scripts/sources/list-percentages.mjs
export const PCT_RE = /\d+(?:[.,]\d+)?(?:\s?(?:-|to|–)\s?\d+(?:[.,]\d+)?)?\s?(?:%|per ?cent\b)/g;
export const PctRecords = createContext({});

export default function Pcts({ text, refs }) {
  const records = useContext(PctRecords);
  if (typeof text !== "string") return text ?? null;
  const found = [...text.matchAll(PCT_RE)];
  if (!found.length) return text;
  const out = [];
  let at = 0;
  for (const [i, m] of found.entries()) {
    const fig = m[0];
    const rec = records[text]?.[fig] || { id: `none-${i}-${fig}`, fig, status: "unverified", url: refs?.[0]?.url, title: refs?.[0]?.title };
    out.push(text.slice(at, m.index), <Pct key={m.index} rec={rec} rest={text} />);
    at = m.index + fig.length;
  }
  out.push(text.slice(at));
  return <>{out}</>;
}
