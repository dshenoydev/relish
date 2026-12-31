// Letter clones: the page's words are never changed. A trick borrows a letter by laying an exact copy (an aria-hidden
// span in the same computed font, colour and place) over it, and hiding the printed one with a CSS custom highlight
// (paint only: layout, copy and paste, search and screen readers all still see the real text). Every move is a
// transform on the copy. restore() deletes the highlight and the copies, so the page is exactly as it was.
// Not a behaviour.

const NAME = "gd-trick";
let styled = false;
function style() {
  if (styled) return;
  styled = true;
  const s = document.createElement("style");
  s.dataset.gdTricks = "";
  // transparent ink and no decoration for the borrowed letters only; the copy is what the eye sees meanwhile
  s.textContent = `::highlight(${NAME}){color:transparent;text-decoration-color:transparent;text-shadow:none}`
    + ".gd-tricks{position:absolute;left:0;top:0;overflow:hidden;overflow:clip;pointer-events:none;z-index:1391;contain:layout style;margin:0;padding:0}"
    + ".gd-tricks>span{position:absolute;left:0;top:0;white-space:pre;transform-origin:50% 50%;will-change:transform;user-select:none}"
    + "@media print{.gd-tricks{display:none!important}}";
  document.head.appendChild(s);
}

export const canClone = () => typeof window !== "undefined" && !!(window.CSS?.highlights && window.Highlight);

/** One layer per act. */
export function cloneLayer() {
  style();
  const host = document.createElement("div");
  host.className = "gd-tricks";
  host.setAttribute("aria-hidden", "true");
  // as big as the page and clipped to it: a letter flying past the edge must never widen the page (a phone would
  // then let the reader scroll sideways or zoom out)
  const root = document.documentElement;
  host.style.width = `${root.clientWidth}px`;
  // (measured against the body's own offset, so the layer ends exactly where the page ends and never grows it)
  const bodyTop = document.body.getBoundingClientRect().top + scrollY;
  host.style.height = `${Math.max(0, root.scrollHeight - Math.max(0, bodyTop))}px`;
  document.body.appendChild(host);
  const hidden = [];       // ranges whose printed letter is hidden now
  const all = [];

  const refresh = () => {
    if (hidden.length) CSS.highlights.set(NAME, new window.Highlight(...hidden));
    else CSS.highlights.delete(NAME);
  };

  /**
   * A copy of the character at map entry c ({ node, i, el, ch }). It starts exactly over the printed letter and
   * invisible; show() makes it the one the eye sees. Returns a letter: { home, w, h, x, y, rot, sx, sy, o, ch, ... }.
   */
  function clone(c, { from = null } = {}) {
    const range = document.createRange();
    range.setStart(c.node, c.i); range.setEnd(c.node, c.i + 1);
    const r = range.getBoundingClientRect();
    const cs = getComputedStyle(c.el);
    const span = document.createElement("span");
    span.textContent = c.node.nodeValue[c.i];
    // the content box of a one-letter range is the font's content area: with line-height equal to it there is no
    // half-leading, so the glyph sits where the printed one does
    // longhands, not cs.font: that shorthand is empty in some browsers
    span.style.cssText = `font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};font-style:${cs.fontStyle};`
      + `font-stretch:${cs.fontStretch};font-variant:${cs.fontVariant};font-optical-sizing:${cs.fontOpticalSizing};font-variation-settings:${cs.fontVariationSettings};font-feature-settings:${cs.fontFeatureSettings};`
      + `font-kerning:none;letter-spacing:0;color:${cs.color};line-height:${r.height}px;height:${r.height}px;width:${r.width}px;opacity:0`;
    host.appendChild(span);
    const L = {
      span, range, ch: span.textContent, node: c.node, i: c.i, el: c.el,
      home: { x: r.left + scrollX, y: r.top + scrollY }, w: r.width, h: r.height,
      x: 0, y: 0, rot: 0, sx: 1, sy: 1, o: 0, z: 0, ghost: !!from,
      /** centre, document px */
      get cx() { return this.home.x + this.w / 2 + this.x; },
      get cy() { return this.home.y + this.h / 2 + this.y; },
      /** put the centre at (x, y) document px */
      at(x, y) { this.x = x - this.home.x - this.w / 2; this.y = y - this.home.y - this.h / 2; return this; },
      apply() {
        span.style.transform = `translate(${this.home.x + this.x}px,${this.home.y + this.y}px) rotate(${this.rot}rad) scale(${this.sx},${this.sy})`;
        span.style.opacity = this.o;
        if (this.z !== this._z) { span.style.zIndex = this.z; this._z = this.z; }
      },
      /** the printed letter hides and the copy takes its place (one paint: no flash) */
      lift() { this.o = 1; this.apply(); if (!this.ghost && !hidden.includes(range)) { hidden.push(range); refresh(); } },
      /** the printed letter shows again and the copy goes; call only when the copy is back home */
      drop() {
        const k = hidden.indexOf(range);
        if (k >= 0) { hidden.splice(k, 1); refresh(); }
        this.o = 0; this.x = this.y = this.rot = 0; this.sx = this.sy = 1; this.apply();
      },
      /** the text under it moved (a fold, a font): stop */
      moved() { if (!c.node.isConnected) return true; const q = range.getBoundingClientRect(); return Math.abs(q.left + scrollX - L.home.x) > 1 || Math.abs(q.top + scrollY - L.home.y) > 1; },
    };
    if (from) { L.home = { ...from.home }; L.w = from.w; L.h = from.h; }
    L.apply();
    all.push(L);
    return L;
  }

  /** A second copy of a borrowed letter (a rope of many l's, a ladder of H's): never hides anything on its own. */
  const twin = (L) => clone({ node: L.node, i: L.i, el: L.el }, { from: L });

  return {
    clone, twin, letters: all, host,
    applyAll() { for (const L of all) L.apply(); },
    moved() { return all.some((L) => !L.ghost && L.moved()); },
    /** everything back: printed letters shown, copies gone. Safe to call twice. */
    restore() { hidden.length = 0; CSS.highlights.delete(NAME); host.remove(); all.length = 0; },
  };
}
