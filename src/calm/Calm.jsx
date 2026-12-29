// "I'm overstimulated": always within reach, four steps, remembered on this device only, nothing sent anywhere.
// 1 and above use the site's existing "keep things still" switch (src/ui/still.js), so every animation, the first-open
// sequence included, shows its still version. 2 takes away moving pictures and adds space. 3 shows one block at a time.
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { isStill, setStill } from "../ui/still.js";
import "./calm.css";

const LEVELS = [
  ["Full page", ""],
  ["Calmer", "Nothing moves by itself."],
  ["Plainer", "Still, fewer pictures, more space."],
  ["One thing at a time", "One block on screen."],
];
const read = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
const write = (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* private mode: lasts for this page */ } };

/** The blocks of the page: main's children, opening up wrappers and very tall blocks. */
function blocksOf() {
  const root = document.querySelector("main");
  if (!root) return [];
  const out = [];
  const add = (el, depth) => {
    const kids = [...el.children].filter((k) => !/^(SCRIPT|STYLE)$/.test(k.tagName));
    if (depth < 4 && (kids.length === 1 || (kids.length > 1 && el.offsetHeight > window.innerHeight * 1.2))) kids.forEach((k) => add(k, depth + 1));
    else if (el.offsetHeight > 8 && el.textContent.trim()) out.push(el);
  };
  [...root.children].forEach((k) => add(k, 0));
  return out;
}

function Focus() {
  const { pathname } = useLocation();
  const [at, setAt] = useState(0);
  const [blocks, setBlocks] = useState([]);
  useEffect(() => { setAt(0); setBlocks([]); const t = setTimeout(() => setBlocks(blocksOf()), 900); return () => clearTimeout(t); }, [pathname]);
  useEffect(() => {
    if (!blocks.length) return undefined;
    // hide the siblings of the current block and of each of its parents, up to main
    const off = [], cur = blocks[Math.min(at, blocks.length - 1)];
    for (let el = cur; el && el.tagName !== "MAIN"; el = el.parentElement)
      for (const sib of el.parentElement.children) if (sib !== el) { sib.setAttribute("data-calm-off", ""); off.push(sib); }
    window.scrollTo(0, 0);
    return () => off.forEach((e) => e.removeAttribute("data-calm-off"));
  }, [blocks, at]);
  if (!blocks.length) return null;
  const n = blocks.length, i = Math.min(at, n - 1);
  return (
    <nav className="calm-step" aria-label="One thing at a time" data-no-gloss>
      <button type="button" disabled={i === 0} onClick={() => setAt(i - 1)}>Back</button>
      <span aria-live="polite">{i + 1} of {n}</span>
      <button type="button" disabled={i === n - 1} onClick={() => setAt(i + 1)}>Next</button>
    </nav>
  );
}

export default function Calm() {
  const [level, setLevel] = useState(() => (typeof window === "undefined" ? 0 : read("relish.calm") || (isStill() ? 1 : 0)));
  const [contrast, setContrast] = useState(() => (typeof window === "undefined" ? 0 : read("relish.contrast") || (window.matchMedia?.("(prefers-contrast: more)").matches ? 1 : 0)));
  const [open, setOpen] = useState(false);
  const btn = useRef(null), panel = useRef(null), wasOpen = useRef(false);
  useEffect(() => { document.documentElement.dataset.calm = String(level); }, [level]);
  useEffect(() => { document.documentElement.dataset.contrast = contrast ? "high" : ""; }, [contrast]);
  // keyboard: opening moves focus into the panel (the checked level); closing returns it to the button (WAI-ARIA dialog pattern)
  useEffect(() => {
    if (open) panel.current?.querySelector("input:checked, input")?.focus();
    else if (wasOpen.current) btn.current?.focus();
    wasOpen.current = open;
  }, [open]);
  // The panel is one history entry: Back closes it (it does not leave the page), and closing it steps back over that entry.
  const openPanel = () => { window.history.pushState({ ...window.history.state, rlCalm: 1 }, ""); setOpen(true); };
  const closePanel = () => { if (window.history.state?.rlCalm) window.history.back(); else setOpen(false); };
  useEffect(() => {
    const key = (ev) => { if (ev.key === "Escape") closePanel(); };
    const pop = () => { if (!window.history.state?.rlCalm) setOpen(false); };
    document.addEventListener("keydown", key); window.addEventListener("popstate", pop);
    return () => { document.removeEventListener("keydown", key); window.removeEventListener("popstate", pop); };
  }, []);
  const pick = (n) => { write("relish.calm", n); setLevel(n); if ((n > 0) !== isStill()) setStill(n > 0); };
  return (
    <div className="calm" data-no-gloss>
      {/* the button comes before the panel in the page order, so Tab from the button reaches the panel's controls */}
      <button ref={btn} type="button" className="calm-btn" aria-label={open ? undefined : "Calm: I’m overstimulated"} aria-expanded={open} aria-controls={open ? "calm-panel" : undefined} onClick={() => (open ? closePanel() : openPanel())}>{open ? "Close" : <><span className="calm-long">I’m overstimulated</span><span className="calm-short">Calm</span></>}</button>
      {level === 3 && <Focus />}
      {open && (
        <div id="calm-panel" ref={panel} className="calm-panel" role="dialog" aria-label="Make this page easier">
          <fieldset>
            <legend>How much should the page do?</legend>
            {LEVELS.map(([name, what], n) => (
              <label key={name}><input type="radio" name="calm" checked={level === n} onChange={() => pick(n)} /><span><b>{name}</b> {what}</span></label>
            ))}
          </fieldset>
          <label><input type="checkbox" checked={!!contrast} onChange={(e) => { const v = e.target.checked ? 1 : 0; write("relish.contrast", v); setContrast(v); }} /><span><b>High contrast</b> Black on white, underlined links.</span></label>
          <details>
            <summary>Why these choices</summary>
            <p>The web accessibility standard asks that moving content can be paused, and notes that people with attention deficit disorders can find blinking content distracting (<a href="https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html" target="_blank" rel="noopener noreferrer">W3C on 2.2.2</a>). Its guidance on cognitive accessibility asks sites to help people focus, cut distractions and offer a simpler version (<a href="https://www.w3.org/TR/coga-usable/" target="_blank" rel="noopener noreferrer">W3C, Making Content Usable</a>). The four steps themselves are our design; we have not tested them with readers.</p>
          </details>
        </div>
      )}
    </div>
  );
}
