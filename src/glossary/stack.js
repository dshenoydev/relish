// The open word cards of the page: one small store, so a button anywhere (a source button, a route change) can close
// them without loading the card code. Cards nest: a word inside card n opens card n+1 and card n stays.
let stack = []; // [{ uid, id, anchor, pinned }], oldest first; anchor = the opener element
const subs = new Set();
const set = (next) => { stack = next; subs.forEach((f) => f()); };
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const get = () => stack;
/** how many cards sit below a word: 0 on the page, n+1 inside card n */
export const depthOf = (el) => { const d = el?.closest?.(".gl-pop")?.dataset.depth; return d === undefined ? 0 : +d + 1; };

// Back (and a phone's back gesture) closes one card: each pinned level adds one history entry, marked with its depth.
const marked = () => (typeof window !== "undefined" && window.history.state?.rlWord) || 0;
export function openTerm(uid, id, anchor, depth, pinned = true) {
  set([...stack.slice(0, depth), { uid, id, anchor, pinned }]);
  if (pinned && marked() <= depth) window.history.pushState({ ...window.history.state, rlWord: depth + 1 }, "");
}
if (typeof window !== "undefined") window.addEventListener("popstate", () => { const want = marked(); if (stack.length > want && stack[want]?.pinned) set(stack.slice(0, want)); });
export function closeFrom(depth, refocus) {
  if (refocus) stack[depth]?.anchor.focus?.({ preventScroll: true });
  if (stack.length <= depth) return;
  set(stack.slice(0, depth));
  // closed by the reader: drop the entries it added. After the tick, so that a link which closed the card and moved to
  // another page has already pushed its own entry (then there is nothing to drop).
  setTimeout(() => { const extra = marked() - stack.length; if (extra > 0) window.history.go(-extra); }, 0);
}
export const closeAll = () => closeFrom(0);
