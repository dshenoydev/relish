// Four small drawings that act out their verb when pressed (verbs.css plays them on .is-doing). Professional look: the
// same four tools with plain icons and plain names.
import Icon from "../ui/Icon.jsx";
const S = { fill: "none", stroke: "#3b2a24", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
const ART = {
  salt: <><g className="vb-tip"><path d="M15 10h14l4 24H11z" fill="#fffdf8" /><path d="M14 10c0-7 16-7 16 0z" fill="#b9c4c9" /><path d="M19 6.5h.1M22 5.4h.1M25 6.5h.1" /><path d="M17 19c3 2 7 2 10 0" /></g><g className="vb-grains" fill="#3b2a24" stroke="none"><rect x="33" y="14" width="3" height="3" /><rect x="38" y="20" width="3" height="3" /><rect x="35" y="27" width="3" height="3" /><rect x="40" y="32" width="3" height="3" /></g></>,
  season: <><path d="M6 24h32c0 10-7 14-16 14S6 34 6 24z" fill="#e3a01c" /><g className="vb-hop"><path d="M15 23c0-6 5-9 8-9s7 4 7 9z" fill="#d2553a" /><path d="M23 14c-1-5 3-8 7-8 0 5-3 8-7 8z" fill="#5fae4a" /></g><g className="vb-grains" fill="#d2553a" stroke="none"><circle cx="12" cy="12" r="1.8" /><circle cx="18" cy="7" r="1.8" /><circle cx="34" cy="14" r="1.8" /></g></>,
  mix: <><path d="M5 22h34c0 11-7 16-17 16S5 33 5 22z" fill="#8cc6d8" /><g className="vb-stir"><path d="M25 25 35 5" strokeWidth="4" /><ellipse cx="23.5" cy="27" rx="4.5" ry="3" fill="#c58b55" /></g><path d="M12 28c5 4 15 4 20 0" /></>,
  batch: <><g className="vb-stack"><rect x="8" y="27" width="28" height="11" rx="3" fill="#b9c4c9" /><rect x="8" y="16" width="28" height="11" rx="3" fill="#d8e0e3" /><rect x="8" y="5" width="28" height="11" rx="3" fill="#fffdf8" /></g><path d="M18 10.500h8M18 21.500h8M18 32.500h8" /></>,
};
const PLAIN = { salt: "spark", season: "text", mix: "copy", batch: "list" };
export const VerbArt = ({ id, size = 34 }) => <svg className="vb-art" width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" {...S}>{ART[id]}</svg>;
export const VerbPlain = ({ id }) => <Icon name={PLAIN[id]} size={18} />;
