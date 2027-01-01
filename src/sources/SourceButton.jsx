// A source button: opens the source panel in place (src/sources/SourcePanel.jsx). It never leaves the site; the panel
// carries the one labelled way out. Plain <a href> paper links elsewhere open the same panel (intercept.js). `rest` = the sentence(s) on this page that rest on the source.
//   <SourceButton src={{ url, title }} rest="…" n={2} />      a numbered chip
//   <SourceButton src={…} rest="…" className="ar2-src">…</SourceButton>   any look, own children
//   className="src-link" looks like a link in running text. `quotes` = passages from the source itself ([{quote, loc}]).
//   `src` may carry authors, year, venue and read (FULL, ABSTRACT, DATABASE) for sources that have no built record.
import { lazy, Suspense, useEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import { openSource, closeSource, subscribe, getOpen } from "./store.js";
import { installIntercept } from "./intercept.js";
import { closeAll } from "../glossary/stack.js"; // a source opened from inside a word card: the card closes, the panel takes over
import "./sources.css";

const Panel = lazy(() => import("./SourcePanel.jsx"));

export default function SourceButton({ src, rest, quotes, figure, n, className = "", children, label }) {
  if (!src?.url) return null;
  const name = src.title || "source";
  return (
    <button type="button" className={`${n ? "src-num " : ""}${className}`.trim()} aria-haspopup="dialog"
      aria-label={label || (n ? `Source ${n}: ${name}. Opens here.` : `Source: ${name}. Opens here.`)} title={src.title}
      onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); const b = ev.currentTarget; if (b.closest(".gl-pop")) closeAll(); openSource(src, rest, b, quotes, figure); }}>
      {children ?? n}
    </button>
  );
}

/** Mounted once in App: draws the open panel, loading its code only when a source is first opened. */
export function SourceHost() {
  const cur = useSyncExternalStore(subscribe, getOpen, () => null);
  const { pathname } = useLocation();
  useEffect(() => installIntercept(), []); // plain paper links on any page open this card first (intercept.js)
  useEffect(() => () => { if (getOpen()) closeSource(); }, [pathname]); // a new page starts with no panel
  if (!cur) return null;
  return <Suspense fallback={null}><Panel key={cur.src.url + (cur.figure?.id || "")} {...cur} /></Suspense>;
}
