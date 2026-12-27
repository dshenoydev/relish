// A word that opens its card, written by a component that already knows the card's id (the insight basket, a chip).
// Every other word on every page is found and marked by engine.js; both kinds are opened by the one click handler there
// and drawn by TermHost.jsx, so this file stays tiny and the card code loads only when it is needed.
export { openTerm, closeFrom, closeAll, depthOf } from "./stack.js";

export default function Term({ id, children, chip }) {
  return <gl-t class={chip ? "gl-term gl-chiplink" : "gl-term"} data-term={id} role="button" tabIndex={0} aria-haspopup="dialog">{children}</gl-t>;
}
