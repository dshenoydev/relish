// "Cook with me" (Amit, 2026-12-22, C155): a button on a recipe card that opens a cook-along, one screen at a time.
// First "Get these out" (ingredients as the JSON has them, then the recipe card's own allergen block and checked-card
// note from Recipe.jsx, word for word), then one step per screen in large type, then the recipe's storage line word for
// word. A step offers one optional timer per time its own words name (cookalong.js finds the times; no time named, no
// timer). Closing, or starting another timer, while one is counting asks first, inside the dialog. The screen stays awake only if the browser has the Screen
// Wake Lock API and the reader turns the switch on; the lock is released on close. Native <dialog> (showModal): focus
// stays inside, Escape closes, focus returns to the button. Rendered in place so the nearest data-world still applies.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { W } from "../../ui/world.jsx";
import { sfx } from "../../play/kit/sfx.js";
import { cookScreens, timerLabel, clock } from "./cookalong.js";
import { Allergens, CardNote } from "./Recipe.jsx";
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
    start: (step, minutes) => setT({ step, minutes, total: minutes * 60, left: minutes * 60, endAt: Date.now() + minutes * 60000, done: false }),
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

function Screen({ s, timer, recipe, onStart }) {
  if (s.kind === "ready") return (
    <>
      <h3 className="ca-h"><W real="Get these out" cozy="Get these out first" /></h3>
      <ul className="ca-ing">
        {s.ing.map((x, k) => <li key={k}>{x.amount ? <span className="ca-amt">{x.amount}</span> : null} <span data-no-gloss>{x.name}</span></li>)}
      </ul>
      {/* the recipe card's own blocks (Recipe.jsx), so the words match the card exactly */}
      {s.contains && <div className="ca-allergy"><Allergens r={recipe} /></div>}
      <div className="ca-cardnote"><CardNote r={recipe} /></div>
    </>
  );
  if (s.kind === "keep") return (
    <>
      <h3 className="ca-h"><W real="Storing it" cozy="Keeping it" /></h3>
      <p className="ca-text">{s.text}</p>
    </>
  );
  // one button per time the step names; the one already counting is hidden
  const timers = (s.timers || []).filter((m) => !(timer.t && timer.t.step === s.n && timer.t.minutes === m));
  return (
    <>
      <p className="ca-count"><W real={`Step ${s.n} of ${s.of}`} cozy={`Step ${s.n} of ${s.of}`} /></p>
      <p className="ca-text">{s.text}</p>
      {timers.length > 0 && (
        <div className="ca-row ca-starts">
          {timers.map((m) => (
            <button key={m} type="button" className="ca-btn ca-start" onClick={() => onStart(s.n, m)}>
              <W real={`Start a ${timerLabel(m)} timer`} cozy={`Set a ${timerLabel(m)} timer`} />
            </button>
          ))}
        </div>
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
  const [ask, setAsk] = useState(null); // null | "close" | { step, minutes }: an in-dialog "are you sure" while a timer counts
  const keepBtn = useRef(null);
  useWakeLock(open && awake);
  useEffect(() => { if (ask) keepBtn.current?.focus({ preventScroll: true }); }, [ask]);

  useEffect(() => {
    const d = dlg.current;
    if (open && d && !d.open) { d.showModal?.(); head.current?.focus({ preventScroll: true }); }
  }, [open]);
  const running = !!timer.t?.endAt;
  // close: ask first while a timer is counting (a 6-hour dahi should not vanish on a stray Escape)
  const close = () => { if (running) setAsk("close"); else reallyClose(); };
  const startTimer = (step, minutes) => { if (running) setAsk({ step, minutes }); else timer.start(step, minutes); };
  const yes = () => { const a = ask; setAsk(null); if (a === "close") reallyClose(); else if (a) timer.start(a.step, a.minutes); };
  const no = () => setAsk(null);
  const reallyClose = () => {
    setAsk(null);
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
          onCancel={(e) => { e.preventDefault(); if (ask) no(); else close(); }}
          // Escape: handled here and marked, so a window underneath (ui/Windows.jsx) does not also go back.
          // While the "timer is running" question shows, Escape answers "Keep cooking".
          onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (ask) no(); else close(); } }}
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
          {ask && (
            <div className="ca-ask" role="alertdialog" aria-labelledby={`${titleId}-ask`}>
              <p id={`${titleId}-ask`} className="ca-ask-q">
                {ask === "close"
                  ? <W real="A timer is running. Close anyway?" cozy="A timer is running. Close anyway?" />
                  : <W real="A timer is running. Replace it?" cozy="A timer is running. Swap it for this one?" />}
              </p>
              <div className="ca-row">
                <button type="button" ref={keepBtn} className="ca-btn ca-next" onClick={no}>
                  {ask === "close" ? <W real="Keep cooking" cozy="Keep cooking" /> : <W real="Keep it" cozy="Keep it" />}
                </button>
                <button type="button" className="ca-btn" onClick={yes}>
                  {ask === "close" ? <W real="Close" cozy="Close" /> : <W real="Replace" cozy="Swap" />}
                </button>
              </div>
            </div>
          )}
          <div className="ca-body">
            <div aria-live="polite"><Screen s={s} timer={timer} recipe={recipe} onStart={startTimer} /></div>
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
