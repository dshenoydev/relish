// The article's one reading control ("Aa"), in the top bar: which words (match the look, or a voice the reader
// picks) and how long (short, or the full version in every section). One entity for the 6-entity rule; a native
// <details> so it opens without JavaScript.
import { useEffect, useRef } from "react";
import { VOICES, AUTO, voiceOk } from "./voices";
import Icon from "../ui/Icon.jsx";
import { W } from "../ui/world.jsx";
import { TOOLS, EXPLAIN } from "../ui/kitchen/tools.js";

export default function ReaderMenu({ explicit, setVoice, sensitive, tags, has, full, setFull }) {
  const ref = useRef(null);
  useEffect(() => {
    const off = (e) => { if (ref.current?.open && !ref.current.contains(e.target)) ref.current.open = false; };
    const esc = (e) => { if (e.key === "Escape" && ref.current?.open) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); } };
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, []);
  const pick = (v) => { setVoice(v); if (ref.current) ref.current.open = false; };
  const opts = [{ id: AUTO, name: "Match the look", blurb: { real: "Grounded: plain and short. Approachable: Didi's warmer words.", cozy: "Approachable: Didi's warmer words. Grounded: plain and short." } },
    ...VOICES.filter((v) => v.id === "sister" || has(v.id))];
  return (
    <details className="rl-menu ar2-aa" ref={ref}>
      <summary className="rl-key" aria-label="Reading options: words and length"><b className="ar2-aa-g" aria-hidden="true">Aa</b><span>Reading</span></summary>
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
          {[[false, "Short", "The trimmed text; each section has a Full version button."], [true, "Full", "The original, complete text in every section."]].map(([v, name, blurb]) => (
            <button key={name} type="button" role="radio" aria-checked={full === v} className="ar2-aa-opt" onClick={() => { setFull(v); if (ref.current) ref.current.open = false; }}>
              <span className="ar2-aa-dot" aria-hidden="true">{full === v ? <Icon name="check" size={15} /> : null}</span>
              <span><b>{name}</b><small>{blurb}</small></span>
            </button>
          ))}
        </div>
        <div className="rl-menu-sep" />
        <div className="rl-menu-label">Line tools</div>
        <p className="ar2-aa-tools">{sensitive ? "Press and hold a line to select it; Batch keeps it." : "Press and hold a line to select it. A small bar of tools appears just under it."}</p>
        {(sensitive ? TOOLS.filter((t) => t.id === "batch") : TOOLS).map((t) => (
          <details key={t.id} className="ar2-aa-tool"><summary>{t.label}: {t.short}</summary><p>{EXPLAIN[t.id].what}</p><p><i>Why the name?</i> {EXPLAIN[t.id].why}</p></details>
        ))}
      </div>
    </details>
  );
}
