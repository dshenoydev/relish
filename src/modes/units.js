// Cuts any page's <main> into "one thing at a time" units from its own structure (headings, cards, paragraphs, list items),
// so no page needs hand-editing. A unit is a list of elements that are shown together. See Modes.jsx.

const SKIP = "script,style,template,nav,[hidden],.rl-top,.rl-foot,.ar2-skip,.sr-only,.rl-sr";
// shown as one piece however tall they are
const WHOLE = "p,figure,table,svg,canvas,picture,video,iframe,form,fieldset,button,a,label,blockquote,pre,dl,details:not([open]),[role=dialog],[data-rm-whole]";
const HEAD = "h1,h2,h3,h4,summary,.ar2-kicker,.rl-head-row";
export const KEEP = ".help-card,.sf-card,[data-gd-safe]";   // helplines: on every screen

export const mainOf = () => document.querySelector("main") || document.querySelector("#root .rl-page");

function kidsOf(el) {
  const out = [];
  for (const k of el.children) {
    if (k.matches(SKIP)) continue;
    const s = getComputedStyle(k);
    if (s.display === "none" || s.position === "fixed" || s.visibility === "hidden") continue;
    if (s.display === "contents") out.push(...kidsOf(k)); else out.push(k);
  }
  return out;
}
const height = (el) => el.getBoundingClientRect().height;
const looseText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
const inline = (el) => getComputedStyle(el).display.startsWith("inline") && !el.matches("img,figure");

function walk(el, limit, out) {
  if (el.matches(WHOLE) || looseText(el)) { out.push(el); return; }
  const kids = kidsOf(el);
  if (!kids.length || kids.some((k) => inline(k) && !k.matches("a,button"))) { out.push(el); return; }
  const rich = kids.some((k) => k.matches("h2,h3,details,section,article"));
  if (height(el) <= limit && !rich) { out.push(el); return; }
  kids.forEach((k) => walk(k, limit, out));
}

/** [{ els, head, check }] in page order; check marks the first unit of a new part (a checkpoint). */
export function unitsOf(main) {
  if (!main) return [];
  const vh = window.innerHeight, flat = [];
  kidsOf(main).forEach((k) => walk(k, vh * 0.55, flat));
  const units = [];
  let cur = null, h = 0;
  for (const el of flat) {
    const isHead = el.matches(HEAD) || (el.children.length === 1 && el.firstElementChild.matches("h1,h2,h3,h4"));
    const eh = height(el);
    const starts = el.matches("h2,summary,section") || !!el.querySelector(":scope>h2,:scope>summary");
    // headings lead the next piece; scraps of a line or two ride together
    const join = cur && !starts && (cur.onlyHead || (h < 90 && eh < 90 && h + eh < vh * 0.4));
    if (join) { cur.els.push(el); h += eh; cur.onlyHead = cur.onlyHead && isHead; }
    else {
      cur = { els: [el], onlyHead: isHead, check: starts, head: "" }; h = eh; units.push(cur);
    }
    if (starts || el.matches("h1,h2,h3,summary")) {
      const t = el.matches("h1,h2,h3") ? el : el.querySelector("h1,h2,h3") || el;
      if (!cur.head) cur.head = (t.innerText || "").split("\n")[0].trim().slice(0, 48);
    }
  }
  return units;
}

export const unitHolding = (units, node) => units.findIndex((u) => u.els.some((e) => e === node || e.contains(node) || node.contains(e)));
