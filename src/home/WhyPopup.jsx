// "Why are you coming to the website?" (Diya, 2026-12-03: "I want the popup back… based on what you choose, it'll
// take you to the appropriate page"). Her original QuizBanner opened when the myths section scrolled into view and
// its choices did nothing; here each choice goes somewhere. Shown once per device (relish.why), after the reader
// scrolls past the hero or after 8 seconds, never over the page head; Escape or ✕ closes it.
// Plans go to their pages; open-ended answers go to the finder, whose safety phrases raise the help cards
// (src/content/safety.json) before any article, e.g. for "normal around food again".
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const KEY = "relish.why";
const CHOICES = [
  ["I want to lean out and feel lighter", { to: "/articles/lose-fat-keep-your-mind" }],
  ["I want to get stronger", { to: "/strength" }],
  ["I want to eat for the long game", { to: "/longevity" }],
  ["I want to understand nutrients", { to: "/nutrients" }],
  ["I want to build a better plate", { to: "/plate/build" }],
  ["I need to fix my gut, honestly", { ask: "I need to fix my gut" }],
  ["I just want to be normal around food again", { ask: "I want to be normal around food again" }],
];

export default function WhyPopup({ onAsk }) {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const first = useRef(null);
  useEffect(() => {
    try { if (localStorage.getItem(KEY) || /[?&]why=0\b/.test(location.search)) return; } catch { return; }
    let done = false;
    let later;
    // Never on top of the first-visit intro (IntroWorld): wait until it has closed.
    const show = () => {
      if (done) return;
      if (document.documentElement.classList.contains("rl-intro-open")) { clearTimeout(later); later = setTimeout(show, 4000); return; }
      done = true; setOpen(true);
    };
    const onScroll = () => { if (window.scrollY > window.innerHeight * 0.8) show(); };
    const t = setTimeout(show, 8000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(t); clearTimeout(later); window.removeEventListener("scroll", onScroll); };
  }, []);
  useEffect(() => {
    if (!open) return;
    first.current?.focus({ preventScroll: true });
    const esc = (e) => { if (e.key === "Escape") close("closed"); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  const close = (why) => { try { localStorage.setItem(KEY, why); } catch {} setOpen(false); };
  if (!open) return null;
  const choose = (label, go) => {
    close(label);
    if (go.to) nav(go.to);
    else onAsk?.(go.ask);
  };
  return (
    <div className="ogc-why" role="dialog" aria-modal="false" aria-labelledby="ogc-why-q">
      <button type="button" className="ogc-why-x" onClick={() => close("closed")} aria-label="Close">✕</button>
      <p className="ogc-kicker">Help us help you</p>
      <h2 id="ogc-why-q" className="ogc-why-q">Why are you coming to Relish today?</h2>
      <div className="ogc-why-opts">
        {CHOICES.map(([label, go], i) => (
          <button key={label} ref={i === 0 ? first : undefined} type="button" className="ogc-why-opt" onClick={() => choose(label, go)}>{label}</button>
        ))}
        <button type="button" className="ogc-why-opt is-quiet" onClick={() => close("browsing")}>Just looking around</button>
      </div>
    </div>
  );
}
