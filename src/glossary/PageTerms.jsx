// Every page, not only the ones that call glossify: known words are underlined with the CSS Custom Highlight API, which
// paints over text ranges without touching the page's elements (so React's tree is left alone). A tap on one opens the
// same card at that word. Once per term in each block of text. Words that are already buttons or links are skipped.
// Older browsers without the API keep the built-in <Term> buttons only; /glossary lists every word for keyboard users.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SOURCE, FLAGS, entryFor } from "./data.js";
import { openTerm, closeFrom, depthOf, closeAll, TermHost } from "./Term.jsx";
import "./glossary.css";

export const SKIP = "button, summary, input, textarea, select, label, script, style, svg, canvas, iframe, code, h1, nav, .gl-term, .wd-term, .wd-card, .gl-pop-term, .gl-chip, [data-no-gloss]";
// a short link is a button: tapping it goes there. A long one is a card with prose, and its words still open.
const shortLink = (el) => { const a = el.closest("a"); return !!a && a.textContent.trim().length < 60; };
const BLOCK = "p, li, dd, dt, td, th, figcaption, blockquote, h2, h3, h4, div, section";

function collect(root) {
  const ranges = [], seen = new WeakMap(), re = new RegExp(SOURCE, FLAGS);
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const el = n.parentElement;
    if (!el || n.length < 3 || el.closest(SKIP) || shortLink(el)) continue;
    const block = el.closest(BLOCK) || el;
    let had = seen.get(block); if (!had) seen.set(block, (had = new Set()));
    const self = el.closest(".gl-pop")?.getAttribute("aria-label")?.toLowerCase();
    re.lastIndex = 0;
    for (let m; (m = re.exec(n.data));) {
      const e = entryFor(m[0]);
      if (!e || had.has(e.id) || e.term.toLowerCase() === self) continue;
      had.add(e.id);
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      ranges.push([r, e.id]);
    }
  }
  return ranges;
}

export default function PageTerms() {
  const { pathname } = useLocation();
  useEffect(() => { closeAll(); }, [pathname]);
  useEffect(() => {
    if (typeof window.Highlight !== "function" || !CSS.highlights) return undefined;
    let found = [], timer = 0;
    const paint = () => {
      found = collect(document.body);
      CSS.highlights.set("gl-auto", new window.Highlight(...found.map((f) => f[0])));
      window.__glTerms = found; // read by scripts/ui/regress/terms.mjs
    };
    const soon = () => { clearTimeout(timer); timer = setTimeout(paint, 250); };
    const mo = new MutationObserver(soon);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    soon();
    const at = (x, y) => found.find(([r]) => [...r.getClientRects()].some((b) => x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 2 && y <= b.bottom + 2) && document.elementFromPoint(x, y)?.contains(r.startContainer));
    const click = (ev) => {
      if (ev.defaultPrevented || ev.target.closest?.("button, summary, input, textarea, select, label") || String(window.getSelection())) return;
      const hit = at(ev.clientX, ev.clientY); if (!hit) return;
      ev.preventDefault(); ev.stopPropagation(); // on a card link the word wins; anywhere else on the card still navigates
      const [r, id] = hit, anchor = { getBoundingClientRect: () => r.getBoundingClientRect(), closest: (s) => r.startContainer.parentElement?.closest(s) };
      openTerm(`auto${Math.round(ev.clientX)}-${Math.round(ev.clientY)}`, id, anchor, depthOf(r.startContainer.parentElement));
    };
    const down = (ev) => { const d = ev.target.closest?.(".gl-pop"); if (d && at(ev.clientX, ev.clientY)) closeFrom(+d.dataset.depth + 1); };
    document.addEventListener("click", click, true); document.addEventListener("pointerdown", down);
    return () => { mo.disconnect(); clearTimeout(timer); CSS.highlights.delete("gl-auto"); document.removeEventListener("click", click, true); document.removeEventListener("pointerdown", down); };
  }, []);
  return <TermHost />;
}
