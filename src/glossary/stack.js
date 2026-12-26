// The open word cards of the page: one small store, so a button anywhere (a source button, a route change) can close
// them without loading the card code. Cards nest: a word inside card n opens card n+1 and card n stays.
let stack = []; // [{ uid, id, anchor, pinned }], oldest first; anchor = the opener element
const subs = new Set();
const set = (next) => { stack = next; subs.forEach((f) => f()); };
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const get = () => stack;
/** how many cards sit below a word: 0 on the page, n+1 inside card n */
export const depthOf = (el) => { const d = el?.closest?.(".gl-pop")?.dataset.depth; return d === undefined ? 0 : +d + 1; };
export function openTerm(uid, id, anchor, depth, pinned = true) {
  set([...stack.slice(0, depth), { uid, id, anchor, pinned }]);
}
export function closeFrom(depth, refocus) {
  if (refocus) stack[depth]?.anchor.focus?.({ preventScroll: true });
  if (stack.length > depth) set(stack.slice(0, depth));
}
export const closeAll = () => closeFrom(0);
