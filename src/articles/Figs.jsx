// Every percentage in an article opens what it rests on. Records: checked/<slug>.json, keyed by the figure as written,
// built from two readers' work (null = not a factual claim, left as text). A figure with no record says "unverified".
import { createContext, useContext, useEffect, useState } from "react";
import Pct from "../sources/Pct.jsx";
import { PCT_RE } from "../nutrients/Pcts.jsx";

const FILES = import.meta.glob("./checked/*.json", { import: "default" });
const Ctx = createContext(null);

export function FigRecords({ slug, children }) {
  const [rec, setRec] = useState(null);
  useEffect(() => {
    let on = true;
    setRec(null);
    FILES[`./checked/${slug}.json`]?.().then((d) => on && setRec(d));
    return () => { on = false; };
  }, [slug]);
  return <Ctx.Provider value={rec}>{children}</Ctx.Provider>;
}

/** `text` with its percentages tappable; `words(piece, key)` draws the text between them (glossary words). */
export function useFigs() {
  const rec = useContext(Ctx);
  return (text, words = (s) => s, key = "f") => {
    const found = rec && typeof text === "string" ? [...text.matchAll(PCT_RE)] : [];
    if (!found.length) return words(text, key);
    const out = [];
    let at = 0;
    found.forEach((m, j) => {
      const r = rec[m[0]];
      if (r === null) return;
      out.push(<span key={`t${j}`}>{words(text.slice(at, m.index), `${key}-${j}`)}</span>, <Pct key={`p${j}`} rec={r || { fig: m[0] }} rest={text}>{m[0]}</Pct>);
      at = m.index + m[0].length;
    });
    out.push(<span key="end">{words(text.slice(at), `${key}-end`)}</span>);
    return out;
  };
}

export function Figs({ text }) {
  return useFigs()(text);
}
