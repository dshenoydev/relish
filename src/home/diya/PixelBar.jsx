// The feature-branch home's top bar, exactly as designed there (kraft strip, pixel keys, same seven places).
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import PixelIcon from "../../ui/PixelIcon.jsx";
import { RelishLogo } from "../../logo";
import "./pixelbar.css";

export const SITE_LINKS = [
  ["/home-diya", "sprout", "Start here"],
  ["/articles", "book", "Library"],
  ["/atlas", "map", "Atlas"],
  ["/for", "people", "Your corner"],
  ["/play", "joystick", "Arcade"],
  ["/you", "runner", "Future you"],
  ["/glossary", "bubble", "Words"],
];

export default function PixelBar({ here, extra, tone = "light", links = SITE_LINKS, className = "" }) {
  const row = useRef(null);
  // keep the current section's key in view on narrow screens
  useEffect(() => {
    const el = row.current?.querySelector('[aria-current="page"]');
    if (el && row.current.scrollWidth > row.current.clientWidth) row.current.scrollLeft = el.offsetLeft - 56;
  }, [here]);
  return (
    <nav className={`dy-top dy-top-${tone} ${className}`} aria-label="Relish">
      <div className="dy-top-dock">
        <Link to="/" className="dy-top-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.5} /></Link>
        <div className="dy-top-row" ref={row}>
          {links.map(([to, icon, label]) => {
            const on = here === to || (here && here.startsWith(to + "/"));
            return (
              <Link key={to} to={to} className={"dy-key" + (on ? " is-here" : "")} aria-current={on ? "page" : undefined}>
                <PixelIcon name={icon} size={20} /><span>{label}</span>
              </Link>
            );
          })}
        </div>
        {extra && <div className="dy-top-extra">{extra}</div>}
      </div>
    </nav>
  );
}
