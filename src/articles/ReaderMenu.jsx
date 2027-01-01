// The article's one reading control ("Aa"), in the top bar: which words (match the look, or a voice the reader
// picks) and how long (short, or the full version in every section). One entity for the 6-entity rule; a native
// <details> so it opens without JavaScript.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { VOICES, AUTO, voiceOk } from "./voices";
import Icon from "../ui/Icon.jsx";
import { W } from "../ui/world.jsx";
import { TOOLS, EXPLAIN } from "../ui/kitchen/tools.js";
import "./reading-styles.css";

// --- page-style store (scripts/articles/check-page-style.mjs evaluates this block as plain JavaScript) ---
// "Page style": Relish (today) or Newspaper. Saved on this device only; ArticlePage puts it on the article root as
// data-page-style, and reading-styles.css does the rest. Any unknown saved value reads as "relish".
export const PAGE_STYLE_KEY = "relish.pageStyle";
export const PAGE_STYLES = [["relish", "Relish (today)"], ["newspaper", "Newspaper"]];
export function readPageStyle() {
  try { return localStorage.getItem(PAGE_STYLE_KEY) === "newspaper" ? "newspaper" : "relish"; } catch { return "relish"; }
}
export function savePageStyle(v) {
  const val = v === "newspaper" ? "newspaper" : "relish";
  try { if (val === "relish") localStorage.removeItem(PAGE_STYLE_KEY); else localStorage.setItem(PAGE_STYLE_KEY, val); } catch { /* private mode */ }
  try { window.dispatchEvent(new Event("rl-page-style")); } catch { /* no window (tests) */ }
  return val;
}
// The pull quote: copied word for word from the article's own first 10-second point (a.skim[0]); never written
// here. None on quiet pages (eating disorders, crisis), where no single line should be set large.
export function pullQuote(a, quiet) {
  if (!a || quiet) return undefined;
  const s = Array.isArray(a.skim) ? a.skim[0] : undefined;
  return typeof s === "string" && s.trim() && s.split(/\s+/).length <= 30 ? s : undefined;
}
// --- end page-style store ---

const subscribe = (fn) => { window.addEventListener("rl-page-style", fn); window.addEventListener("storage", fn); return () => { window.removeEventListener("rl-page-style", fn); window.removeEventListener("storage", fn); }; };
export const usePageStyle = () => useSyncExternalStore(subscribe, readPageStyle, () => "relish");

export default function ReaderMenu({ explicit, setVoice, sensitive, tags, has, full, setFull }) {
  const ref = useRef(null);
  useEffect(() => {
    const off = (e) => { if (ref.current?.open && !ref.current.contains(e.target)) ref.current.open = false; };
    const esc = (e) => { if (e.key === "Escape" && ref.current?.open) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); } };
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, []);
  const pageStyle = usePageStyle();
  const pick = (v) => { setVoice(v); if (ref.current) ref.current.open = false; };
  const opts = [{ id: AUTO, name: "Match the look", blurb: { real: "Grounded: plain and short. Approachable: Didi's warmer words.", cozy: "Approachable: Didi's warmer words. Grounded: plain and short." } },
    ...VOICES.filter((v) => v.id === "sister" || has(v.id))];
  return (
    <details className="rl-menu ar2-aa" ref={ref}>
      <summary className="rl-key" aria-label="Reading options: words, length and page style"><b className="ar2-aa-g" aria-hidden="true">Aa</b><span>Reading</span></summary>
      <div className="rl-menu-pop ar2-aa-pop">
        <div className="rl-menu-label">Words</div>
        <div role="radiogroup" aria-label="Words">
          {opts.map((v) => {
            const ok = v.id === AUTO || voiceOk(v.id, sensitive, tags);
            const on = (explicit || AUTO) === v.id;
            return (
              <button key={v.id} type="button" role="radio" aria-checked={on} disabled={!ok} className="ar2-aa-opt" onClick={() => pick(v.id)}>
                <span className="ar2-aa-dot" aria-hidden="true">{on ? <Icon name="check" size={15} /> : null}</span>
                <span><b>{v.name}</b><small>{ok ? (typeof v.blurb === "string" ? v.blurb : <W {...v.blurb} />) : "Not offered on this topic: it deserves a careful tone."}</small></span>
              </button>
            );
          })}
        </div>
        <div className="rl-menu-sep" />
        <div className="rl-menu-label">Length</div>
        <div role="radiogroup" aria-label="Length">
          {[[false, "Short"], [true, "Full"]].map(([v, name]) => (
            <button key={name} type="button" role="radio" aria-checked={full === v} className="ar2-aa-opt" onClick={() => { setFull(v); if (ref.current) ref.current.open = false; }}>
              <span className="ar2-aa-dot" aria-hidden="true">{full === v ? <Icon name="check" size={15} /> : null}</span>
              <span><b>{name}</b></span>
            </button>
          ))}
        </div>
        <div className="rl-menu-sep" />
        <div className="rl-menu-label">Page style</div>
        <div role="radiogroup" aria-label="Page style">
          {PAGE_STYLES.map(([v, name]) => (
            <button key={v} type="button" role="radio" aria-checked={pageStyle === v} className="ar2-aa-opt" onClick={() => { savePageStyle(v); if (ref.current) ref.current.open = false; }}>
              <span className="ar2-aa-dot" aria-hidden="true">{pageStyle === v ? <Icon name="check" size={15} /> : null}</span>
              <span><b>{name}</b></span>
            </button>
          ))}
        </div>
        <div className="rl-menu-sep" />
        <div className="rl-menu-label">Line tools</div>
        <p className="ar2-aa-tools">{sensitive ? "Press and hold a line to select it; Batch keeps it." : "Press and hold a line to select it."}</p>
        {(sensitive ? TOOLS.filter((t) => t.id === "batch") : TOOLS).map((t) => (
          <details key={t.id} className="ar2-aa-tool"><summary>{t.label}: {t.short}</summary><p>{EXPLAIN[t.id].what}</p></details>
        ))}
      </div>
    </details>
  );
}
