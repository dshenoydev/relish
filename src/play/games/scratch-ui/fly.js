// A token that flies from one place to another, so a spoken or typed command looks like a drag (and a harvest or a
// take-off visibly lands in the inventory). Web Animations on transform/opacity only; nothing under reduced motion.
const rectOf = (x) => (!x ? null : x.getBoundingClientRect ? x.getBoundingClientRect() : x);
const visible = (r) => r && r.width > 0 && r.bottom > 0 && r.top < innerHeight;

/** fly(from: Element|DOMRect, to: Element|DOMRect, glyph, { world, reduced, ms }) -> Promise */
export function fly(from, to, glyph, { world = "real", reduced = false, ms = 520 } = {}) {
  const a = rectOf(from), b = rectOf(to);
  if (reduced || !visible(a) || !visible(b) || typeof document === "undefined") return Promise.resolve();
  const el = document.createElement("div");
  el.className = "fs-fly";
  el.dataset.world = world;
  el.setAttribute("aria-hidden", "true");
  el.textContent = glyph;
  document.body.appendChild(el);
  const ax = a.left + a.width / 2 - 26, ay = a.top + a.height / 2 - 26;
  const bx = b.left + b.width / 2 - 26, by = b.top + b.height / 2 - 26;
  const lift = Math.min(140, Math.abs(bx - ax) * 0.25 + 50);
  const anim = el.animate([
    { transform: `translate(${ax}px, ${ay}px) scale(.8)`, opacity: 0.2 },
    { transform: `translate(${(ax + bx) / 2}px, ${Math.min(ay, by) - lift}px) scale(1.15) rotate(-8deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${bx}px, ${by}px) scale(.7)`, opacity: 0.9 },
  ], { duration: ms, easing: "cubic-bezier(.3,.7,.4,1)" });
  return new Promise((res) => { anim.onfinish = anim.oncancel = () => { el.remove(); res(); }; });
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
