// Zooming windows, shared: tap a thing and it opens in place, in view, while what you were on shrinks to a strip at the
// top. Tap the strip, press Escape or use the browser's Back to return to exactly where you were. Usage: docs/windows.md.
// The page underneath is never unmounted or scrolled, so its place, filters and half-typed text survive. The open windows
// live in the address (?open=first~second), so a window can be linked to and Back closes it.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./windows.css";

const MS = 230, EASE = "cubic-bezier(.2,.8,.2,1)", SEP = "~";
export const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || Number(document.documentElement.dataset.calm || 0) >= 1;

// The stack of open windows, kept in the address. `valid(id, i, ids)` drops ids the page does not know.
export function useWindows({ param = "open", valid = () => true } = {}) {
  const loc = useLocation(), nav = useNavigate();
  const raw = new URLSearchParams(loc.search).get(param) || "";
  const ids = [];
  for (const id of raw.split(SEP)) { if (!id || !valid(id, ids.length, ids)) break; ids.push(id); }
  const stack = useMemo(() => ids, [ids.join(SEP)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const pushed = loc.state?.rlWin || 0;                // how many of these windows this visit opened (Back can undo those)
  const opener = useRef([]);                           // what was tapped, per level: focus and the shrink go back there

  const to = (list) => {
    const q = new URLSearchParams(loc.search);
    if (list.length) q.set(param, list.join(SEP)); else q.delete(param);
    const s = q.toString();
    return { pathname: loc.pathname, search: s ? "?" + s : "", hash: "" };
  };
  const open = useCallback((id, el) => {
    opener.current[stack.length] = el || document.activeElement;
    nav(to([...stack, id]), { state: { ...loc.state, rlWin: pushed + 1 } });
  }, [stack, loc, nav]);                               // eslint-disable-line react-hooks/exhaustive-deps
  // keep the first `n` windows open; 0 = back to the page
  const closeTo = useCallback((n) => {
    const d = stack.length - n; if (d <= 0) return;
    if (pushed >= d) nav(-d); else nav(to(stack.slice(0, n)), { replace: true, state: { ...loc.state, rlWin: 0 } });
  }, [stack, loc, nav]);                               // eslint-disable-line react-hooks/exhaustive-deps
  return { stack, open, closeTo, opener };
}

const originOf = (el, r) => {
  const t = el?.isConnected ? el.getBoundingClientRect() : null;
  return t && t.width ? `${t.left + t.width / 2 - r.left}px ${t.top + t.height / 2 - r.top}px` : "50% 0";
};

// layers[0] is the page itself: { strip }. Every later layer is a window: { id, label, strip, body }.
// `strip` is what stays visible when that layer is minimised; it sits inside a button, so no links or buttons in it.
// Mark the page's own content with data-win-home; it is hidden, not removed, while a window is open.
export default function Windows({ win, layers }) {
  const { stack, closeTo, opener } = win;
  const n = stack.length, top = layers[n], shell = useRef(null), body = useRef(null), was = useRef({ n: 0, scroll: [] });
  const shown = n > 0 && !!top;

  // the page stays put behind the window; the window starts under the top bar
  useLayoutEffect(() => {
    if (!shown) return undefined;
    const html = document.documentElement; html.classList.add("rl-win-on");
    const bar = document.querySelector(".rl-top");
    const fit = () => shell.current?.style.setProperty("--win-top", Math.max(0, Math.round(bar?.getBoundingClientRect().bottom || 0)) + "px");
    fit(); window.addEventListener("resize", fit);
    const ro = bar && new ResizeObserver(fit); if (bar) ro.observe(bar);
    return () => { html.classList.remove("rl-win-on"); window.removeEventListener("resize", fit); ro?.disconnect(); };
  }, [shown]);

  // grow out of what was tapped; on the way back, land where the reader was
  useLayoutEffect(() => {
    const p = was.current, el = body.current, up = n > p.n;
    if (shown && el) {
      el.scrollTop = up ? 0 : p.scroll[n] || 0;
      const r = el.getBoundingClientRect(), o = up ? originOf(opener.current[n - 1], r) : "50% 0";
      el.animate(isStill() || !up ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transformOrigin: o, transform: "scale(.12)", opacity: 0 }, { transformOrigin: o, transform: "scale(1)", opacity: 1 }], { duration: MS, easing: EASE });
    }
    if (up) el?.querySelector("[data-win-title]")?.focus({ preventScroll: true });
    else if (n < p.n) { const b = opener.current[n]; if (b?.isConnected) b.focus({ preventScroll: true }); else el?.querySelector("[data-win-title]")?.focus({ preventScroll: true }); }
    p.n = n;
  }, [n, stack[n - 1]]);                               // eslint-disable-line react-hooks/exhaustive-deps

  // Escape = back. A word card or menu open on top answers first (it marks the key as handled).
  useEffect(() => {
    if (!shown) return undefined;
    const key = (e) => {
      if (e.key !== "Escape" || e.defaultPrevented || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
      if ([...document.querySelectorAll('[aria-modal="true"], .opn-layer .opn')].some((x) => x.getClientRects().length)) return;
      closeTo(n - 1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [shown, n, closeTo]);

  if (!shown) return null;
  return (
    <section ref={shell} className="rl-win" aria-label={top.label}>
      <nav className="rl-win-strips" aria-label="Go back">
        {layers.slice(0, n).map((l, i) => (
          <button key={i} type="button" className="rl-win-strip" onClick={() => closeTo(i)}>
            <span className="rl-win-back" aria-hidden="true">‹</span><span className="rl-sr">Back to </span>{l.strip}
          </button>
        ))}
      </nav>
      {/* windows underneath stay mounted, so what was unfolded or typed there is still so on the way back */}
      {layers.slice(1, n + 1).map((l, i) => (
        <div key={i + l.id} ref={i + 1 === n ? body : undefined} hidden={i + 1 !== n} className="rl-win-body"
          onScroll={i + 1 === n ? (e) => { was.current.scroll[n] = e.currentTarget.scrollTop; } : undefined}>
          <div className="rl-win-col">{l.body}</div>
        </div>
      ))}
    </section>
  );
}
