// Card text with its section's words tappable: the meaning opens in a small bubble at the word.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLife } from "./data.js";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function Rich({ text }) {
  const { terms } = useLife();
  const re = useMemo(() => {
    const keys = Object.keys(terms).sort((a, b) => b.length - a.length);
    return keys.length ? new RegExp(`(?<![\\p{L}\\p{N}])(${keys.map(esc).join("|")})(?![\\p{L}\\p{N}])`, "giu") : null;
  }, [terms]);
  const lower = useMemo(() => Object.fromEntries(Object.entries(terms).map(([k, v]) => [k.toLowerCase(), v])), [terms]);
  if (!text) return null;
  if (!re) return String(text);
  const seen = new Set();
  return String(text).split(re).map((part, i) => {
    const key = part.toLowerCase();
    if (i % 2 === 0 || seen.has(key) || !lower[key]) return part;
    // an all-capitals short form (PART, FULL, TOTAL) opens only where it is written in capitals, not inside ordinary words
    const orig = Object.keys(terms).find((k) => k.toLowerCase() === key);
    if (orig === orig.toUpperCase() && part !== orig) return part;
    seen.add(key);
    return <Word key={i} word={part} meaning={lower[key]} />;
  });
}

export function Word({ word, meaning, className = "lf-term", children }) {
  const [at, setAt] = useState(null);
  const btn = useRef(null), box = useRef(null);
  useLayoutEffect(() => {
    if (!at || !box.current || !btn.current) return;
    const a = btn.current.getBoundingClientRect(), b = box.current, vw = document.documentElement.clientWidth;
    const below = a.bottom + b.offsetHeight + 12 < window.innerHeight;
    b.style.left = `${Math.max(8, Math.min(a.left + a.width / 2 - b.offsetWidth / 2, vw - b.offsetWidth - 8))}px`;
    b.style.top = `${below ? a.bottom + 8 : Math.max(8, a.top - b.offsetHeight - 8)}px`;
    b.style.visibility = "visible";
  }, [at]);
  useEffect(() => {
    if (!at) return undefined;
    const off = () => setAt(null);
    const down = (e) => { if (!box.current?.contains(e.target) && !btn.current?.contains(e.target)) off(); };
    // capture on window runs before the card's own Escape, so the bubble closes first
    const key = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); off(); btn.current?.focus(); } };
    document.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key, true);
    window.addEventListener("scroll", off, { capture: true, passive: true });
    window.addEventListener("popstate", off);
    return () => { document.removeEventListener("pointerdown", down, true); window.removeEventListener("keydown", key, true); window.removeEventListener("scroll", off, { capture: true }); window.removeEventListener("popstate", off); };
  }, [at]);
  return (
    <>
      <button ref={btn} type="button" className={className} aria-expanded={!!at} data-no-gloss onClick={() => setAt((v) => !v)}>{children || word}</button>
      {at && createPortal(<span ref={box} role="note" className="lf-bubble" data-no-gloss><b>{word}</b>{meaning}</span>, document.body)}
    </>
  );
}
