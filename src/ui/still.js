// "Keep things still" (research/23-design/raw/n3-systems.md): a switch readers can see, for people who do not know that
// their phone has a reduced-motion setting. It makes the site behave as if that setting were on: index.html answers the
// reduced-motion question with "yes" before anything loads, so every component's existing still version is used, and
// one CSS rule ends CSS animation. Changing it reloads the page, so nothing is left half moving. This device only.
const KEY = "relish.still";
export const isStill = () => typeof document !== "undefined" && document.documentElement.dataset.still === "1";
export function setStill(on) { try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { /* private mode */ } window.location.reload(); }
