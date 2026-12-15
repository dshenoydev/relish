// One article as pages (Amit, 2026-12-15: "scroll to the right instead of down ... more like a book"). A trial on ONE
// article, opt-in, with the third layout the evidence asks for: "pages" moves down, "book" moves sideways, same words,
// so a later comparison can tell "fixed pages" from "sideways" (research/23-design/raw/w1-learning.md, question 5).
// Nothing is measured or sent yet. Buttons, arrow keys and swiping all work; the native scroll does the moving.
import { useEffect, useRef, useState } from "react";
import SectionText from "./ReadScrolly";
import { W, WorldImage } from "../ui/world.jsx";
import "./book.css";

export const BOOK_SLUGS = ["journey-of-dal-chawal"];
export const LAYOUTS = [["scroll", "Scroll", "Scroll"], ["pages", "Pages, down", "Flip down"], ["book", "Pages, sideways", "Like a book"]];

export default function BookView({ a, words, art, photo, layout, gloss, slug, mode }) {
  const box = useRef(null), [at, setAt] = useState(0);
  const side = layout === "book";
  const pages = a.sections.flatMap((s, i) => s.steps.map((st, j) => ({ s, st, i, j })));
  const n = pages.length;
  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    el.scrollTo(0, 0); setAt(0);
    const on = () => setAt(Math.round(side ? el.scrollLeft / el.clientWidth : el.scrollTop / el.clientHeight));
    el.addEventListener("scroll", on, { passive: true }); return () => el.removeEventListener("scroll", on);
  }, [side]);
  const turn = (k) => {
    const el = box.current, to = Math.max(0, Math.min(n - 1, k)), calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: side ? to * el.clientWidth : 0, top: side ? 0 : to * el.clientHeight, behavior: calm ? "auto" : "smooth" });
  };
  const key = (e) => { const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1, ...(side ? {} : { ArrowDown: 1, ArrowUp: -1 }) }[e.key]; if (d && !e.target.closest("textarea,input,select")) { e.preventDefault(); turn(at + d); } };
  return (
    <section className={"bk is-" + layout} aria-label={`${a.title}, in ${n} pages`} onKeyDown={key}>
      <div className="bk-box" ref={box} tabIndex={0}>
        {pages.map(({ s, st, i, j }, k) => (
          <div className="bk-page" key={k} aria-label={`Page ${k + 1} of ${n}`} role="group">
            {j === 0 && <h2 className="bk-h"><W real={words.real.sections[i].title} cozy={words.cozy.sections[i].title} /></h2>}
            {k === 0 && (art || photo) && <WorldImage real={photo || art} cozy={art || photo} className="bk-fig" />}
            <SectionText steps={[st]} real={words.real.sections[i].texts && [words.real.sections[i].texts[j]]} cozy={words.cozy.sections[i].texts && [words.cozy.sections[i].texts[j]]}
              k={`s${i}.${j}`} gloss={gloss} slug={slug} mode={mode} />
          </div>
        ))}
      </div>
      <div className="bk-nav">
        <button type="button" className="bk-btn" disabled={at === 0} onClick={() => turn(at - 1)}>Back</button>
        <span aria-live="polite">Page {at + 1} of {n}</span>
        <button type="button" className="bk-btn" disabled={at === n - 1} onClick={() => turn(at + 1)}>{at === n - 1 ? "The end" : "Next"}</button>
      </div>
    </section>
  );
}
