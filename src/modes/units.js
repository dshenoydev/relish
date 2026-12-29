// Cuts any page's <main> into "one thing at a time" units from its own structure (headings, cards, paragraphs, list items),
// so no page needs hand-editing. A unit is a list of elements that are shown together. See Modes.jsx.

const SKIP = "script,style,template,[hidden],.rl-top,.rl-foot,.ar2-skip,.sr-only,.rl-sr,.rl-fold-end";
// shown as one piece however tall they are
const WHOLE = "nav,.arc-plan li,.ar2-step,p,figure,tr,thead,svg,canvas,picture,video,iframe,form,fieldset,button,a,label,blockquote,pre,details:not([open]),[role=dialog],.ar2-game,[data-rm-whole]";
const HEAD = "h1,h2,h3,h4,summary,dt,.ar2-kicker,.rl-head-row";
export const KEEP = ".rl-help,.go-talk-care,.help-card,.sf-card,[data-gd-safe]";   // helplines: on every screen
export const CARE = ".ar2-care,.my-care";   // "when to see someone": never faded or held back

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
// a row that scrolls sideways is one screen: its cards cannot be stepped through by scrolling the page
const row = (el) => el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX);
const inline = (el) => getComputedStyle(el).display.startsWith("inline") && !el.matches("img,figure");

// something to see: an empty line or a 1 px marker is not a screen of its own
const seen = (el) => height(el) >= 4 && (!!el.textContent.trim() || el.matches("img,svg,canvas,video,iframe,input,select,hr") || !!el.querySelector("img,svg,canvas,video,iframe,input,select"));

// outside articles the piece is the card or the section: taken whole when it fits on a screen
const CARD = "section,article,li,aside,[class*=card]";

function walk(el, limit, out, card = 0) {
  if (card && el.matches(CARD) && height(el) <= card) { if (seen(el)) out.push(el); return; }
  if (el.matches(WHOLE) || looseText(el) || (row(el) && !(height(el) > limit && (el.matches("table") || el.querySelector("table"))))) { if (seen(el)) out.push(el); return; }
  const kids = kidsOf(el);
  if (!kids.length || kids.some((k) => inline(k) && !k.matches("a,button"))) { if (seen(el)) out.push(el); return; }
  // a list of cards is taken card by card, however short it is
  const rich = el.matches(".rl-more") || kids.some((k) => k.matches("h2,h3,details,section,article"));
  if (height(el) <= limit && !rich) { if (seen(el)) out.push(el); return; }
  kids.forEach((k) => walk(k, limit, out, card));
}

/** [{ els, head, check }] in page order; check marks the first unit of a new part (a checkpoint). */
export function unitsOf(main) {
  if (!main) return [];
  const vh = window.innerHeight, flat = [];
  const article = main.classList.contains("ar2-main");
  kidsOf(main).forEach((k) => walk(k, vh * 0.55, flat, article ? 0 : vh * 0.7));
  const units = [];
  let cur = null, h = 0;
  for (const el of flat) {
    const isHead = el.matches(HEAD) || (el.children.length === 1 && el.firstElementChild.matches("h1,h2,h3,h4"));
    const eh = height(el);
    const starts = el.matches("h2,summary,section") || !!el.querySelector(":scope>h2,:scope>summary");
    // headings lead the next piece; scraps of a line or two ride together
    // two short paragraphs from the same block are one screen, not two
    const prose = cur && el.matches("p") && cur.els.every((e) => e.matches("p") && e.parentElement === el.parentElement);
    const join = cur && !starts && (cur.onlyHead || (h < 90 && eh < 90 && h + eh < vh * 0.4) || (prose && h + eh < vh * 0.34));
    if (join) { cur.els.push(el); h += eh; cur.onlyHead = cur.onlyHead && isHead; }
    else {
      cur = { els: [el], onlyHead: isHead, check: starts, head: "" }; h = eh; units.push(cur);
    }
    if (starts || el.matches("h1,h2,h3,summary")) {
      const t = el.matches("h1,h2,h3") ? el : el.querySelector("h1,h2,h3") || el;
      if (!cur.head) cur.head = (t.innerText || "").split("\n")[0].trim().slice(0, 48);
    }
  }
  // articles keep one idea a screen; on the long reference pages short neighbours of one part share a screen
  const whole = tidy(units);
  return article ? whole : gather(whole, vh);
}

// a lone button, avatar or pair of arrows is not a screen: it rides with what it follows
const scrap = (u) => u.els.reduce((s, e) => s + height(e), 0) < 100 && u.els.map((e) => e.textContent.trim()).join("").length < 40
  && !u.els.some((e) => !e.matches("nav") && (e.matches(HEAD) || e.querySelector("h1,h2,h3,summary")));
function tidy(units) {
  const out = [];
  for (const u of units) {
    const last = out[out.length - 1];
    if (last && scrap(u)) last.els.push(...u.els); else out.push(u);
  }
  return out;
}

function gather(units, vh) {
  const out = [];
  let h = 0;
  for (const u of units) {
    const uh = u.els.reduce((s, e) => s + height(e), 0), last = out[out.length - 1];
    if (last && !u.check && h + uh < vh * 0.6) { last.els.push(...u.els); h += uh; last.check ||= u.check; last.head ||= u.head; }
    else { out.push({ ...u, els: [...u.els] }); h = uh; }
  }
  return out;
}

export const unitHolding = (units, node) => units.findIndex((u) => u.els.some((e) => e === node || e.contains(node) || node.contains(e)));
