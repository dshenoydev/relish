// The one site-wide top bar (v2, docs/v2-plan.md): logo, the four core sections and a "More" menu on wide screens;
// logo + "Menu" on phones. The whole bar is one entity for the 6-entity rule (data-group). `here` is the current
// section's path; `extra` is a page-specific control (e.g. the article voice picker) at the right end;
// `tone="dark"` for dark pages (arcade).   <TopBar here="/articles" />    <TopBar here="/play" tone="dark" extra={…} />
import { isStill, setStill } from "./still.js";
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import Icon from "./Icon.jsx";
import { WorldIcon, WorldToggle } from "./world.jsx";
import { LensButton } from "./Lens.jsx";
import MusicSwitch from "./MusicSwitch.jsx";
import ActiveSwitch from "./ActiveSwitch.jsx";
import { RouteIntro } from "../alive/TabIntro.jsx";
import { RelishLogo } from "../logo";
import Basket from "../insights/Basket.jsx";
import SiteSearch, { SearchButton, openSearch } from "../search/SiteSearch.jsx";
import "./ui.css";
import "../looks/apply.js";   // sets html[data-heads] before the first page paints (src/looks)
import LooksPicker from "../looks/LooksPicker.jsx";

// [path, icon, label] — the promoted core path
export const SITE_LINKS = [
  ["/articles", "book", "Read"],
  ["/nutrients", "leaf", "Nutrients"],
  ["/plate", "bowl", "Plate"],
  ["/certified", "list", "Get certified"],
  ["/diya", "user", "Work with Diya"],
];
// kept, not promoted
export const MORE_LINKS = [
  ["/plate/build", "bowl", "Build your plate"],
  ["/foods", "leaf", "Food anatomy"],
  ["/digestion", "bowl", "Digestion"],
  ["/atlas", "map", "Full atlas (original)"],
  ["/mysteries", "spark", "Nobody knows yet"],
  ["/fields", "map", "Field atlas"],
  ["/glossary", "info", "Glossary"],
  ["/how-we-grade", "info", "How we grade evidence"],
  ["/for", "people", "Pages by audience"],
  ["/play", "play", "Arcade"],
  ["/festivities", "spark", "Festivities"],
  ["/active", "spark", "Active mode"],
  ["/account", "user", "Account"],
];

const isHere = (here, to) => here === to || (here && here.startsWith(to + "/"));

function Menu({ label, icon, links, here, sections, search = false }) {
  const ref = useRef(null);
  const { pathname } = useLocation();
  // close on navigation and on outside click / Escape
  useEffect(() => { if (ref.current) ref.current.open = false; }, [pathname]);
  useEffect(() => {
    const off = (e) => { if (ref.current?.open && !ref.current.contains(e.target)) ref.current.open = false; };
    const esc = (e) => { if (e.key === "Escape" && ref.current?.open) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); } };
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <details className="rl-menu" ref={ref}>
      <summary className="rl-key"><Icon name={icon} size={18} /><span>{label}</span></summary>
      <div className="rl-menu-pop">
        {search && <button type="button" className="rl-menu-search" onClick={() => { ref.current.open = false; openSearch(); }}><Icon name="search" size={18} />Search the site</button>}
        <button type="button" className="rl-menu-still" aria-pressed={isStill()} onClick={() => setStill(!isStill())}>{isStill() ? "Motion is off: turn it on" : "Keep things still"}</button>
        {sections.map(([title, list], i) => (
          <div key={title || i}>
            {i > 0 && <div className="rl-menu-sep" />}
            {title && <div className="rl-menu-label">{title}</div>}
            {list.map(([to, ic, l]) => (
              <Link key={to} to={to} aria-current={isHere(here, to) ? "page" : undefined}><WorldIcon name={ic} size={18} />{l}</Link>
            ))}
          </div>
        ))}
        <div className="rl-menu-sep" />
        {/* src/tabintro: shown only on pages that have an intro (html[data-intro]) */}
        <button type="button" className="rl-menu-still rl-menu-intro" onClick={() => { ref.current.open = false; window.dispatchEvent(new Event("relish:tabintro-replay")); }}>Replay this page’s intro</button>
        <button type="button" className="rl-menu-still rl-menu-intro" onClick={() => { ref.current.open = false; try { const k = "relish.tour.v1", v = JSON.parse(localStorage.getItem(k) || "{}"); delete v.off; localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } window.dispatchEvent(new Event("relish:tour-replay")); }}>Show the tour again</button>
        <ActiveSwitch />
        <MusicSwitch variant="menu" />
        <div className="rl-menu-sep" />
        <LooksPicker />
      </div>
    </details>
  );
}

export default function TopBar({ here, extra, tone = "light", links = SITE_LINKS, className = "" }) {
  return (
    <>
    <nav className={`rl-top rl-top-${tone}${extra ? " has-extra" : ""} ${className}`} aria-label="Relish" data-group="nav">
      <div className="rl-top-dock">
        <Link to="/" className="rl-top-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.5} color="var(--rl-accent)" /></Link>
        <div className="rl-top-row">
          {links.map(([to, icon, label]) => {
            const on = isHere(here, to);
            return (
              <Link key={to} to={to} className={"rl-key" + (on ? " is-here" : "")} aria-current={on ? "page" : undefined}>
                <span>{label}</span>
              </Link>
            );
          })}
          <Menu label="More" icon="menu" here={here} sections={[["", MORE_LINKS]]} />
          <SearchButton />
        </div>
        <Basket />
        {extra && <div className="rl-top-extra">{extra}</div>}
        <WorldToggle />
        <LensButton />
        <div className="rl-top-phone">
          <Menu search label="Menu" icon="menu" here={here} sections={[["", links], ["More", MORE_LINKS]]} />
        </div>
      </div>
    </nav>
    <RouteIntro />
    <SiteSearch />
    </>
  );
}
