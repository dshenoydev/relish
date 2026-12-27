// A small "i": words that explain something stay out of the way until asked for (Amit, 26 Dec 2026).
// Use it for how-to and why. Never for a warning, an allergen, a price, a source, an error or a consent line: those stay
// in plain sight. The text opens on its own line under the row it sits in, so nothing on the page is covered.
import { useId, useState } from "react";
import Icon from "./Icon.jsx";
import { useWorld } from "./world.jsx";
import "./info.css";

/** The button and its text apart, for a layout where they sit in different places: const [button, text] = useInfo(title, words) */
export function useInfo(about, children, className = "") {
  const [open, setOpen] = useState(false), id = useId(), [look] = useWorld();
  const name = about?.real ? about[look === "cozy" ? "cozy" : "real"] : about;
  return [
      <button key="b" type="button" className={"rl-i " + className} aria-expanded={open} aria-controls={id} aria-label={typeof name === "string" ? `About ${name}` : "About this page"} onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}><Icon name="info" size={20} /></button>,
      <span key="t" id={id} role="note" className="rl-i-text" hidden={!open}>{children}</span>,
  ];
}

export default function Info({ about, children, className }) { return <>{useInfo(about, children, className)}</>; }
