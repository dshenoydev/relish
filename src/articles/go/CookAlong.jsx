// "Cook with me" (Amit, 2026-12-22, C155): a button on a recipe card that opens a cook-along, one screen at a time.
// First "Get these out" (ingredients as the JSON has them, and the allergen line), then one step per screen in large
// type, then the recipe's storage line word for word. A step whose own words name a time offers an optional timer
// (cookalong.js finds the time; no time named, no timer). The screen stays awake only if the browser has the Screen
// Wake Lock API and the reader turns the switch on; the lock is released on close. Native <dialog> (showModal): focus
// stays inside, Escape closes, focus returns to the button. Rendered in place so the nearest data-world still applies.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { W } from "../../ui/world.jsx";
import { sfx } from "../../play/kit/sfx.js";
import { cookScreens, timerLabel, clock } from "./cookalong.js";
import "./cookalong.css";

const canWake = () => typeof navigator !== "undefined" && "wakeLock" in navigator;

/** One countdown at a time, kept across screens so moving on does not lose it. */
function useTimer() {
  const [t, setT] = useState(null); // { step, total, left, endAt|null, done }
  useEffect(() => {
    if (!t?.endAt) return undefined;
    const tick = () => {
      const left = (t.endAt - Date.now()) / 1000;
      if (left <= 0) { setT((x) => x && { ...x, left: 0, endAt: null, done: true }); sfx.ding(); }
      else setT((x) => x && { ...x, left });
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [t?.endAt]);
  return {
    t,
    start: (step, minutes) => setT({ step, total: minutes * 60, left: minutes * 60, endAt: Date.now() + minutes * 60000, done: false }),
    pause: () => setT((x) => x && { ...x, endAt: null }),
    resume: () => setT((x) => x && { ...x, endAt: Date.now() + x.left * 1000 }),
    reset: () => setT((x) => x && { ...x, left: x.total, endAt: null, done: false }),
    clear: () => setT(null),
  };
}

/** Keep the screen on while `on`; released when turned off, when the view closes, or by the browser when hidden. */
function useWakeLock(on) {
  useEffect(() => {
    if (!on || !canWake()) return undefined;
    let lock = null, live = true;
    const get = () => navigator.wakeLock.request("screen").then((l) => { if (live) lock = l; else l.release(); }).catch(() => {});
    const back = () => { if (document.visibilityState === "visible" && (!lock || lock.released)) get(); };
    get();
    document.addEventListener("visibilitychange", back);
    return () => { live = false; document.removeEventListener("visibilitychange", back); lock?.release().catch(() => {}); };
  }, [on]);
}

function TimerPanel({ timer, here }) {
  const { t } = timer;
  if (!t) return null;
  return (
    <div className={`ca-timer${t.done ? " is-done" : ""}`}>
      <p className="ca-timer-head">
        {here ? <W real="Timer" cozy="Your timer" /> : <><W real="Timer for step" cozy="Timer from step" /> {t.step}</>}
      </p>
      <p className="ca-clock" role="timer" aria-live="off">{clock(t.left)}</p>
      {t.done && <p className="ca-up" role="alert"><W real="Time's up." cozy="Time's up. Have a look." /></p>}
      <div className="ca-row">
        {!t.done && (t.endAt
          ? <button type="button" className="ca-btn" onClick={timer.pause}><W real="Pause" cozy="Pause" /></button>
          : <button type="button" className="ca-btn" onClick={timer.resume}><W real="Resume" cozy="Keep going" /></button>)}
        <button type="button" className="ca-btn" onClick={timer.reset}><W real="Reset" cozy="Start over" /></button>
        <button type="button" className="ca-btn" onClick={timer.clear}><W real="Clear timer" cozy="Put it away" /></button>
      </div>
    </div>
  );
}

function Screen({ s, timer }) {
  if (s.kind === "ready") return (
    <>
      <h3 className="ca-h"><W real="Get these out" cozy="Get these out first" /></h3>
      <ul className="ca-ing">
        {s.ing.map((x, k) => <li key={k}>{x.amount ? <span className="ca-amt">{x.amount}</span> : null} {x.name}</li>)}
      </ul>
      {s.contains && (
        <p className="ca-allergy" role="note">
          <b><W real="Contains:" cozy="Heads-up, it has:" /></b>{" "}
          {s.contains.length ? s.contains.join(", ") : <W real="none of the allergens we list" cozy="none of our listed allergens" />}.
          {s.check.length > 0 && <> <b><W real="Check the label:" cozy="Check the packet:" /></b> {s.check.join("; ")}.</>}
        </p>
      )}
    </>
  );
  if (s.kind === "keep") return (
    <>
      <h3 className="ca-h"><W real="Storing it" cozy="Keeping it" /></h3>
      <p className="ca-text">{s.text}</p>
    </>
  );
  const mine = timer.t && timer.t.step === s.n;
  return (
    <>
      <p className="ca-count"><W real={`Step ${s.n} of ${s.of}`} cozy={`Step ${s.n} of ${s.of}`} /></p>
      <p className="ca-text">{s.text}</p>
      {s.minutes && !mine && (
        <button type="button" className="ca-btn ca-start" onClick={() => timer.start(s.n, s.minutes)}>
          <W real={`Start a ${timerLabel(s.minutes)} timer`} cozy={`Set a ${timerLabel(s.minutes)} timer`} />
        </button>
      )}
    </>
  );
}

/** props: recipe (a recipes.json entry). Renders nothing for a recipe without steps. */
export default function CookAlong({ recipe }) {
  const screens = useMemo(() => cookScreens(recipe), [recipe]);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [awake, setAwake] = useState(false);
  const btn = useRef(null);
  const dlg = useRef(null);
  const head = useRef(null);
  const titleId = useId();
  const timer = useTimer();
  useWakeLock(open && awake);

  useEffect(() => {
    const d = dlg.current;
    if (open && d && !d.open) { d.showModal?.(); head.current?.focus({ preventScroll: true }); }
  }, [open]);
  const close = () => {
    dlg.current?.close?.();
    setOpen(false);
    setAwake(false);
    timer.clear();
    requestAnimationFrame(() => btn.current?.focus());
  };

  if (!screens.length) return null;
  const s = screens[Math.min(at, screens.length - 1)];
  const last = at >= screens.length - 1;

  return (
    <div className="ca">
      <button type="button" ref={btn} className="ca-btn ca-open" aria-haspopup="dialog" onClick={() => { setAt(0); setOpen(true); }}>
        <W real="Cook with me" cozy="Cook along with me" />
      </button>
      {open && (
        <dialog
          ref={dlg}
          className="ca-dlg"
          aria-labelledby={titleId}
          onCancel={(e) => { e.preventDefault(); close(); }}
          // Escape: handled here and marked, so a window underneath (ui/Windows.jsx) does not also go back
          onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } }}
        >
          <div className="ca-top">
            <h2 id={titleId} className="ca-title" tabIndex={-1} ref={head}>{recipe.name}</h2>
            <button type="button" className="ca-btn ca-close" onClick={close}><W real="Close" cozy="Stop cooking" /></button>
          </div>
          {canWake() && (
            <label className="ca-wake">
              <input type="checkbox" role="switch" checked={awake} onChange={(e) => setAwake(e.target.checked)} />
              <span><W real="Keep the screen on while cooking" cozy="Keep my screen awake while I cook" /></span>
            </label>
          )}
          <div className="ca-body">
            <div aria-live="polite"><Screen s={s} timer={timer} /></div>
            <TimerPanel timer={timer} here={s.kind === "step" && timer.t?.step === s.n} />
          </div>
          <div className="ca-nav">
            <button type="button" className="ca-btn" aria-disabled={at === 0} onClick={() => setAt((n) => Math.max(0, n - 1))}><W real="Back" cozy="Back" /></button>
            {last
              ? <button type="button" className="ca-btn ca-next" onClick={close}><W real="Done" cozy="All done" /></button>
              : <button type="button" className="ca-btn ca-next" onClick={() => setAt((n) => n + 1)}><W real="Next" cozy="Next step" /></button>}
          </div>
        </dialog>
      )}
    </div>
  );
}
