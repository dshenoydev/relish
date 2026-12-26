// "Make it yours": a small editor that opens in place (from tapping the sprite, or the offer card). Live preview,
// body and costume choices, Surprise me. A non-modal dialog: Escape or Done closes it and focus returns to the opener.
import { useEffect, useRef, useState } from "react";
import Sprite, { BODIES, COSTUMES } from "./Sprite.jsx";
import { getLook, setLook, surprise, NAMES, FAMILY } from "./look.js";

export default function Look({ onClose }) {
  const [look, setL] = useState(getLook);
  const [pose, setPose] = useState("cheer");
  const box = useRef(null);
  const pick = (l) => { setL(l); setLook(l); setPose("cheer"); };
  useEffect(() => { const t = setTimeout(() => setPose("idle"), 700); return () => clearTimeout(t); }, [look]);
  useEffect(() => {
    box.current?.querySelector("button[aria-pressed='true']")?.focus();
    const key = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key);
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section ref={box} className="gd-look" role="dialog" aria-label="Make your guide yours" data-no-gloss>
      <div className="gd-look-preview"><Sprite body={look.body} costume={look.costume} pose={pose} size={132} /></div>
      <div className="gd-look-pick">
        <p className="gd-look-h">Who</p>
        <div className="gd-look-row" role="group" aria-label="Who">
          {BODIES.map((b) => (
            <button key={b} type="button" aria-pressed={look.body === b} onClick={() => pick({ ...look, body: b })} title={`${NAMES[b]} (${FAMILY[b] || ""})`}>
              <Sprite body={b} costume="none" size={48} /><span>{NAMES[b] || b}</span>
            </button>
          ))}
        </div>
        <p className="gd-look-h">Wearing</p>
        <div className="gd-look-row" role="group" aria-label="Wearing">
          {COSTUMES.map((c) => (
            <button key={c} type="button" aria-pressed={look.costume === c} onClick={() => pick({ ...look, costume: c })}>
              <Sprite body={look.body} costume={c} size={48} /><span>{NAMES[c] || c}</span>
            </button>
          ))}
        </div>
        <div className="gd-look-actions">
          <button type="button" className="gd-plain" onClick={() => pick(surprise(look))}>Surprise me</button>
          <button type="button" className="gd-next" onClick={onClose}>Done</button>
        </div>
        <p className="gd-look-note">Kept on this device only.</p>
      </div>
    </section>
  );
}
