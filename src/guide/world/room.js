// Is there blank paper here? An act that wants to linger asks first: over words it must be brief (at most about 1 s on
// any one word) or not happen at all. Not a behaviour: no default export.

/** No sprite smaller than this (height, px; about 31 wide): below it the face is noise. */
export const MIN_BODY = 40;

/** True if no words (page lines, or the guide's own bubble) lie in the document-px rectangle. */
export function free(map, r) {
  const hit = (q, trim) => q.right > r.left + 2 && q.left < r.right - 2 && q.bottom - trim > r.top && q.top + trim < r.bottom;
  if (map.lines.some((q) => hit(q, (q.bottom - q.top) * 0.18))) return false;
  // words on controls are not in the map (nothing plays among them), but they must not be covered either
  for (const e of document.querySelectorAll("main :is(button, summary, label, input, select, textarea, [class$='-face'], [class*='avatar'])")) {
    const q = e.getBoundingClientRect();
    if (q.width && hit({ left: q.left + scrollX, right: q.right + scrollX, top: q.top + scrollY, bottom: q.bottom + scrollY }, 0)) return false;
  }
  const b = document.querySelector(".gd-bubble:not(.is-tucked)")?.getBoundingClientRect();
  return !b || !b.width || !hit({ left: b.left + scrollX, right: b.right + scrollX, top: b.top + scrollY, bottom: b.bottom + scrollY }, 0);
}
