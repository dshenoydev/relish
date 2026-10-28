// The one site-wide top bar: a kraft-paper strip taped to the page, with the logo and chunky pixel keys (pixel icon +
// Pixelify label) in a single row that scrolls sideways inside itself on phones (never wraps). `here` is the current
// section's path; `extra` is a page-specific control (e.g. the article voice picker) at the right end;
// `tone="dark"` for dark pages (arcade).   <TopBar here="/articles" />    <TopBar here="/play" tone="dark" extra={…} />
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import PixelIcon from "./PixelIcon.jsx";
import { RelishLogo } from "../logo";
import "./ui.css";

export const SITE_LINKS = [
  ["/story", "sprout", "Start here"],
  ["/articles", "book", "Library"],
  ["/atlas", "map", "Atlas"],
  ["/for", "people", "Your corner"],
  ["/play", "joystick", "Arcade"],
  ["/you", "runner", "Future you"],
  ["/glossary", "bubble", "Words"],
];

export default function TopBar({ here, extra, tone = "light", links = SITE_LINKS, className = "" }) {
  const row = useRef(null);
  // keep the current section's key in view on narrow screens
  useEffect(() => {
    const el = row.current?.querySelector('[aria-current="page"]');
    if (el && row.current.scrollWidth > row.current.clientWidth) row.current.scrollLeft = el.offsetLeft - 56;
  }, [here]);
  return (
    <nav className={`rl-top rl-top-${tone} ${className}`} aria-label="Relish">
      <div className="rl-top-dock">
        <Link to="/" className="rl-top-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.5} /></Link>
        <div className="rl-top-row" ref={row}>
          {links.map(([to, icon, label]) => {
            const on = here === to || (here && here.startsWith(to + "/"));
            return (
              <Link key={to} to={to} className={"rl-key" + (on ? " is-here" : "")} aria-current={on ? "page" : undefined}>
                <PixelIcon name={icon} size={20} /><span>{label}</span>
              </Link>
            );
          })}
        </div>
        {extra && <div className="rl-top-extra">{extra}</div>}
      </div>
    </nav>
  );
}
