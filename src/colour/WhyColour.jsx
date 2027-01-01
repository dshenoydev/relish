// The "why this colour" line shown first inside a food drop-down, when the site has content for it.
// Renders nothing for a food with no entry in colourLines.js.
import { COLOUR_LINES } from "./colourLines.js";
import "./colour.css";

export default function WhyColour({ id }) {
  const entry = COLOUR_LINES[id];
  if (!entry) return null;
  return <p className="rl-why-colour">{entry.line}</p>;
}
