// Shared "preview first, expand if curious" building blocks (see docs/ui-mobile.md).
//   <PageHead icon="book" kicker="Library" title="The Relish year" lede="One line on what this page is." />
//   <Fold icon="clock" title="The next ten minutes" preview="Eat the next decent meal." defaultOpen={false}>…</Fold>
// Fold is a native <details>, so it works before JavaScript, with the keyboard, and in pre-rendered HTML.
// `icon` is an Icon name, or any node (e.g. a plate numeral) to put in the icon badge.
// Colours come from --rl-* custom properties so each page's palette can restyle it (defaults suit the cream pages).
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import PixelIcon, { PIXEL_NAMES } from "./PixelIcon.jsx";
import { WorldIcon, w } from "./world.jsx";
import "./ui.css";

// The page head: small kicker, serif title, one-line lede. `kicker`, `title` and `lede` may be { real, cozy } pairs
// (src/ui/world.jsx); the icon swaps between a line icon (Grounded) and a pixel sprite (Approachable).
// `stickers` is accepted for v1 call sites and ignored.
export function PageHead({ icon, kicker, title, lede, children, className = "" }) {
  const k = w(kicker), ti = w(title), l = w(lede);
  return (
    <header className={"rl-head " + className}>
      {k && (
        <div className="rl-head-row">
          <p className="rl-head-kicker">
            {icon && <span className="rl-head-badge" aria-hidden="true">{typeof icon === "string" ? <WorldIcon name={icon} size={16} /> : icon}</span>}
            <span>{k}</span>
          </p>
        </div>
      )}
      <h1 className="rl-head-title">{ti}</h1>
      {l && <p className="rl-head-lede">{l}</p>}
      {children}
    </header>
  );
}

export function Fold({ id, icon, title, preview, meta, defaultOpen = false, children, className = "", level = 2, onToggle }) {
  const ref = useRef(null);
  // open when the URL hash points at this fold (deep links from search, chat and other pages)
  useEffect(() => {
    if (id && typeof location !== "undefined" && location.hash === "#" + id && ref.current) ref.current.open = true;
  }, [id]);
  const H = `h${Math.min(6, Math.max(2, level))}`;
  title = w(title); preview = w(preview);
  return (
    <details ref={ref} id={id} className={"rl-fold " + className} open={defaultOpen || undefined}
      onToggle={onToggle ? (e) => onToggle(e.currentTarget.open) : undefined}>
      <summary className="rl-fold-sum">
        {icon && <span className="rl-fold-icon" aria-hidden="true">{typeof icon === "string" ? <WorldIcon name={icon} size={20} /> : icon}</span>}
        <span className="rl-fold-text">
          <H className="rl-fold-title">{title}</H>
          {preview && <span className="rl-fold-preview">{preview}</span>}
        </span>
        {meta && <span className="rl-fold-meta">{meta}</span>}
        <span className="rl-fold-chev"><Icon name="chevron" size={18} /></span>
      </summary>
      <div className="rl-fold-body">{children}</div>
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
