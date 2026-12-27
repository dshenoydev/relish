// Shared "preview first, expand if curious" building blocks (see docs/ui-mobile.md).
//   <PageHead icon="book" kicker="Library" title="The Relish year" lede="One line on what this page is." />
//   <Fold icon="clock" title="The next ten minutes" preview="Eat the next decent meal." defaultOpen={false}>…</Fold>
// Fold is a native <details>, so it works before JavaScript, with the keyboard, and in pre-rendered HTML.
// `icon` is an Icon name, or any node (e.g. a plate numeral) to put in the icon badge.
// Colours come from --rl-* custom properties so each page's palette can restyle it (defaults suit the cream pages).
// `readKey` (optional) turns on "read" tracking: a fold counts as read only when it is open AND its end has been on
// screen for a dwell that scales with its length (opening alone does not count). Read folds turn green and show a
// tick with the word "Read" (colour is never the only sign). The read list lives on the device (localStorage) and
// can be cleared per fold with "Mark unread". Nothing is scored, counted or announced.
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import PixelIcon, { PIXEL_NAMES } from "./PixelIcon.jsx";
import { WorldIcon, w } from "./world.jsx";
import { useInfo } from "./Info.jsx";
import "./ui.css";

// The page head: small kicker, serif title, one-line lede. `kicker`, `title` and `lede` may be { real, cozy } pairs
// (src/ui/world.jsx); the icon swaps between a line icon (Grounded) and a pixel sprite (Approachable).
// `stickers` is accepted for v1 call sites and ignored.
export function PageHead({ icon, kicker, title, lede, keepLede = false, children, className = "" }) {
  const k = w(kicker), ti = w(title), l = w(lede), tuck = !!l && !keepLede;
  const [infoButton, infoText] = useInfo(title, l);
  return (
    <header className={"rl-head " + className}>
      {k && (
        <div className="rl-head-row">
          <p className="rl-head-kicker">
            {icon && <span className="rl-head-badge" aria-hidden="true">{typeof icon === "string" ? <WorldIcon name={icon} size={16} /> : icon}</span>}
            <span>{k}</span>
          </p>
          {tuck && infoButton}
        </div>
      )}
      {tuck && !k ? <div className="rl-head-titlerow"><h1 className="rl-head-title">{ti}</h1>{infoButton}</div> : <h1 className="rl-head-title">{ti}</h1>}
      {tuck && infoText}
      {l && keepLede && <p className="rl-head-lede">{l}</p>}
      {children}
    </header>
  );
}

// ---- read tracking (device only) -------------------------------------------------------------
const STORE = "rl-read-folds";
function readAll() {
  try { return new Set(JSON.parse(localStorage.getItem(STORE) || "[]")); } catch { return new Set(); }
}
function writeAll(set) {
  try { localStorage.setItem(STORE, JSON.stringify([...set])); } catch { /* private mode: the mark just won't stick */ }
}
export function isFoldRead(key) { return typeof window !== "undefined" && readAll().has(key); }
export function markFoldRead(key, on) {
  const s = readAll();
  if (on) s.add(key); else s.delete(key);
  writeAll(s);
}
// Dwell: about four words a second of the fold's own text, at least 4 s and at most 20 s.
export function dwellMs(text) {
  const words = (String(text || "").match(/\S+/g) || []).length;
  return Math.min(20000, Math.max(4000, words * 250));
}

export function Fold({ id, icon, title, preview, meta, defaultOpen = false, children, className = "", level = 2, onToggle, readKey }) {
  const ref = useRef(null);
  const body = useRef(null);
  const end = useRef(null);
  const [open, setOpen] = useState(!!defaultOpen);
  const [read, setRead] = useState(false);
  // open when the URL hash points at this fold (deep links from search, chat and other pages)
  useEffect(() => {
    if (id && typeof location !== "undefined" && location.hash === "#" + id && ref.current) { ref.current.open = true; setOpen(true); }
  }, [id]);
  useEffect(() => { if (readKey) setRead(isFoldRead(readKey)); }, [readKey]);
  // the reading guide (src/guide) finishes a part by walking through it: it marks the fold read and says so here
  useEffect(() => {
    if (!readKey) return undefined;
    const on = (e) => { if (e.detail === readKey) setRead(true); };
    window.addEventListener("rl-fold-read", on);
    return () => window.removeEventListener("rl-fold-read", on);
  }, [readKey]);

  // Read = open, and the end of the body on screen, for the dwell time. Any break restarts the clock.
  useEffect(() => {
    if (!readKey || !open || read || !end.current || typeof IntersectionObserver === "undefined") return undefined;
    let timer = 0;
    const need = dwellMs(body.current?.textContent);
    const io = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) {
        timer = setTimeout(() => { markFoldRead(readKey, true); setRead(true); io.disconnect(); }, need);
      }
    }, { threshold: 0.9 });
    io.observe(end.current);
    return () => { clearTimeout(timer); io.disconnect(); };
  }, [readKey, open, read]);

  const H = `h${Math.min(6, Math.max(2, level))}`;
  title = w(title); preview = w(preview);
  const cls = "rl-fold " + (read ? "is-read " : "") + className;
  return (
    <details ref={ref} id={id} className={cls} open={defaultOpen || undefined}
      onToggle={(e) => { setOpen(e.currentTarget.open); if (onToggle) onToggle(e.currentTarget.open); }}>
      <summary className="rl-fold-sum">
        {icon && <span className="rl-fold-icon" aria-hidden="true">{typeof icon === "string" ? <WorldIcon name={icon} size={20} /> : icon}</span>}
        <span className="rl-fold-text">
          <H className="rl-fold-title">{title}</H>
          {preview && <span className="rl-fold-preview">{preview}</span>}
        </span>
        {read && <span className="rl-fold-read"><span aria-hidden="true">✓</span> Read</span>}
        {meta && <span className="rl-fold-meta">{meta}</span>}
        <span className="rl-fold-chev"><Icon name="chevron" size={18} /></span>
      </summary>
      <div className="rl-fold-body" ref={body}>
        {children}
        {readKey && <span ref={end} className="rl-fold-end" aria-hidden="true" />}
        {readKey && read && (
          <p className="rl-fold-unread"><button type="button" className="rl-fold-unread-btn"
            onClick={() => { markFoldRead(readKey, false); setRead(false); }}>Mark as unread</button></p>
        )}
      </div>
    </details>
  );
}

// "Show more" for a long list: renders the first `initial` children, then a button.
export function MoreList({ items, initial = 6, render, label = "Show all", className = "" }) {
  // A button, not <details>: browsers wrap a details' contents in one box, so in a card grid every extra card
  // stretched to the height of all of them (found 2026-12-16; cards were up to 34,000 px tall).
  const [open, setOpen] = useState(false);
  return (
    <div className={"rl-more " + className}>
      {items.slice(0, initial).map(render)}
      {items.length > initial && (
        open ? items.slice(initial).map(render) : (
          <button type="button" className="rl-more-btn" aria-expanded="false" onClick={() => setOpen(true)}>{label} ({items.length - initial} more) <Icon name="chevron" size={16} /></button>
        )
      )}
    </div>
  );
}
