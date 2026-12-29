// "Make it yours": a small editor that opens in place (from tapping the sprite, or the offer card). Live preview,
// body and costume choices, Surprise me, and how you read (one row; the reading choice lives here, not in the bubble).
// It always closes: Done (pinned in its own footer, always in view), a tap outside, Back (the browser's), Escape.
// A second tap on the option already chosen scrolls the sheet down to Done.
import { useEffect, useRef, useState } from "react";
import Sprite, { BODIES, COSTUMES } from "./Sprite.jsx";
import { getLook, setLook, surprise, NAMES, FAMILY, REGIONS, REGION_NAMES, getRegionChoice, setRegionChoice, detectRegion } from "./look.js";
import BODY_LINES from "./body-lines.json";
import { MODELS, CLASSIC, isClassic } from "./three/support.js";
import SHEET from "./sprites.json";   // the drawn (block) sheets cover fewer costumes than the models

export default function Look({ onClose, readMode, readModes = [], onReadMode }) {
  const [look, setL] = useState(getLook);
  const [region, setRegion] = useState(getRegionChoice);
  // the sprite's acts among the words (world/index.js reads this key)
  const [tricks, setTricks] = useState(() => { try { return localStorage.getItem("relish.guide.tricks") !== "off"; } catch { return true; } });
  const chooseTricks = (on) => { setTricks(on); try { if (on) localStorage.removeItem("relish.guide.tricks"); else localStorage.setItem("relish.guide.tricks", "off"); } catch { /* private mode */ } };
  const [pose, setPose] = useState("cheer");
  const box = useRef(null);
  const foot = useRef(null);
  const closing = useRef(false);
  const close = () => { if (closing.current) return; closing.current = true; onClose(); };
  const chooseRegion = (id) => { setRegionChoice(id); setRegion(id); setL(getLook()); setPose("cheer"); };
  const pick = (l) => { setL(l); setLook(l); setPose("cheer"); };
  // a second tap on the option already chosen scrolls the sheet to Done; a first tap picks it
  const tap = (chosen, fn) => () => { if (chosen) foot.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); else fn(); };
  useEffect(() => { const t = setTimeout(() => setPose("idle"), 700); return () => clearTimeout(t); }, [look]);
  useEffect(() => {
    box.current?.querySelector("button[aria-pressed='true']")?.focus();
    const key = (e) => { if (e.key === "Escape") close(); };
    // a tap outside the sheet closes it; the sprite's own tap (.gd-poke) toggles it, so it is not counted as outside
    const outside = (e) => { if (box.current && !box.current.contains(e.target) && !e.target.closest?.(".gd-poke")) close(); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside, true);
    // Back: the sheet pushes one history entry; Back pops it and closes the sheet; closing another way pops it too
    const had = history.state?.gdLook;
    if (!had) history.pushState({ ...(history.state || {}), gdLook: 1 }, "");
    const back = () => close();
    window.addEventListener("popstate", back);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("popstate", back);
      if (!had && history.state?.gdLook) history.back();
    };
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section ref={box} className="gd-look" role="dialog" aria-label="Make your guide yours" data-no-gloss>
      <div className="gd-look-preview"><Sprite body={look.body} costume={look.costume} pose={pose} size={132} /></div>
      <div className="gd-look-pick">
        <div className="gd-look-body">
          <p className="gd-look-h">From your kitchen</p>
          <p className="gd-look-note">Sets where your guide starts. A body you pick always wins.</p>
          <div className="gd-look-row" role="group" aria-label="From your kitchen">
            {REGIONS.map((r) => (
              <button key={r.id} type="button" aria-pressed={region === r.id} onClick={tap(region === r.id, () => chooseRegion(r.id))}>
                <span>{r.id === "auto" ? `My time zone (${REGION_NAMES[detectRegion()]})` : r.label}</span>
              </button>
            ))}
          </div>
          <p className="gd-look-h">Who</p>
          <div className="gd-look-row" role="group" aria-label="Who">
            {BODIES.map((b) => (
              <button key={b} type="button" aria-pressed={look.body === b} onClick={tap(look.body === b, () => pick({ ...look, body: b, picked: true }))} title={`${NAMES[b]} (${FAMILY[b] || ""})`}>
                <Sprite body={b} costume="none" size={48} /><span>{NAMES[b] || b}</span>
              </button>
            ))}
          </div>
          {BODY_LINES[look.body]?.en && <p className="gd-look-note gd-look-about">{BODY_LINES[look.body].en}</p>}
          {MODELS.includes(look.body) && (
            <>
              <p className="gd-look-h">Drawn as</p>
              <div className="gd-look-row" role="group" aria-label="Drawn as">
                {[[false, "Soft 3D"], [true, "Classic blocks"]].map(([old, name]) => (
                  <button key={name} type="button" aria-pressed={isClassic() === old}
                    onClick={tap(isClassic() === old, () => { try { if (old) localStorage.setItem(CLASSIC, "1"); else localStorage.removeItem(CLASSIC); } catch { /* private mode */ } pick({ ...look }); })}>
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="gd-look-h">Wearing</p>
          <div className="gd-look-row" role="group" aria-label="Wearing">
            {COSTUMES.filter((c) => (MODELS.includes(look.body) && !isClassic()) || SHEET.costumes.includes(c)).map((c) => (
              <button key={c} type="button" aria-pressed={look.costume === c} onClick={tap(look.costume === c, () => pick({ ...look, costume: c }))}>
                <Sprite body={look.body} costume={c} size={48} /><span>{NAMES[c] || c}</span>
              </button>
            ))}
          </div>
          {readModes.length > 0 && onReadMode && (
            <>
              <p className="gd-look-h">How you read</p>
              <div className="gd-look-row" role="group" aria-label="How you read">
                {readModes.map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={readMode === id} onClick={tap(readMode === id, () => onReadMode(id))}><span>{label}</span></button>
                ))}
              </div>
            </>
          )}
          <p className="gd-look-h">Tricks on the page</p>
          <div className="gd-look-row" role="group" aria-label="Tricks on the page">
            {[[true, "On"], [false, "Off"]].map(([on, name]) => (
              <button key={name} type="button" aria-pressed={tricks === on} onClick={tap(tricks === on, () => chooseTricks(on))}><span>{name}</span></button>
            ))}
          </div>
          <p className="gd-look-note">Kept on this device only.</p>
        </div>
        <div className="gd-look-foot" ref={foot}>
          <button type="button" className="gd-plain" onClick={() => pick(surprise(look))}>Surprise me</button>
          <button type="button" className="gd-next" onClick={close}>Done</button>
        </div>
      </div>
    </section>
  );
}
