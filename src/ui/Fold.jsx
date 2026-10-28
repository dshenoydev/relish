// Shared "preview first, expand if curious" building blocks (see docs/ui-mobile.md).
//   <PageHead icon="book" kicker="Library" title="The Relish year" lede="One line on what this page is." />
//   <Fold icon="clock" title="The next ten minutes" preview="Eat the next decent meal." defaultOpen={false}>…</Fold>
// Fold is a native <details>, so it works before JavaScript, with the keyboard, and in pre-rendered HTML.
// `icon` is an Icon name, or any node (e.g. a plate numeral) to put in the icon badge.
// Colours come from --rl-* custom properties so each page's palette can restyle it (defaults suit the cream pages).
import { useEffect, useRef } from "react";
import Icon from "./Icon.jsx";
import PixelIcon, { PIXEL_NAMES } from "./PixelIcon.jsx";
import "./ui.css";

// The page head is a small 3D scrapbook stage: a washi-taped kicker, pixel stickers (food, movement, sleep by default)
// that tumble in like food dropped on a plate, and a pixel-extruded title that tilts a few degrees toward the pointer
// (fine pointers only; never with reduced motion). `stickers={[]}` hides the stickers; pass PixelIcon names to swap.
export function PageHead({ icon, kicker, title, lede, children, className = "", stickers = ["carrot", "dumbbell", "moon"] }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof matchMedia === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { el.style.setProperty("--rl-rx", (-y * 6).toFixed(2) + "deg"); el.style.setProperty("--rl-ry", (x * 8).toFixed(2) + "deg"); });
    };
    const leave = () => { el.style.setProperty("--rl-rx", "0deg"); el.style.setProperty("--rl-ry", "0deg"); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <header ref={ref} className={"rl-head " + className}>
      <div className="rl-head-stage">
        {(kicker || stickers.length > 0) && (
          <div className="rl-head-row">
            {kicker ? (
              <p className="rl-head-kicker rl-tape">
                {icon && <span className="rl-head-badge" aria-hidden="true">{PIXEL_NAMES.includes(icon) ? <PixelIcon name={icon} size={18} /> : <Icon name={icon} size={16} />}</span>}
                <span>{kicker}</span>
              </p>
            ) : <span />}
            {stickers.length > 0 && (
              <span className="rl-head-stickers" aria-hidden="true">
                {stickers.map((s) => <PixelIcon key={s} name={s} size={30} sticker />)}
              </span>
            )}
          </div>
        )}
        <h1 className="rl-head-title" data-text={typeof title === "string" ? title : undefined}>{title}</h1>
      </div>
      {lede && <p className="rl-head-lede">{lede}</p>}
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
  return (
    <details ref={ref} id={id} className={"rl-fold " + className} open={defaultOpen || undefined}
      onToggle={onToggle ? (e) => onToggle(e.currentTarget.open) : undefined}>
      <summary className="rl-fold-sum">
        {icon && <span className="rl-fold-icon" aria-hidden="true">{typeof icon === "string" ? (PIXEL_NAMES.includes(icon) ? <PixelIcon name={icon} size={24} /> : <Icon name={icon} size={20} />) : icon}</span>}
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
  return (
    <div className={"rl-more " + className}>
      {items.slice(0, initial).map(render)}
      {items.length > initial && (
        <details className="rl-more-rest">
          <summary className="rl-more-btn">{label} ({items.length - initial} more) <Icon name="chevron" size={16} /></summary>
          {items.slice(initial).map(render)}
        </details>
      )}
    </div>
  );
}
