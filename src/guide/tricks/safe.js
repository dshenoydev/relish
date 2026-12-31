// Which letters a trick may borrow, and which parts of the page no trick may cover. Only reads the page.
// The rules started as the lists in three/play.js (the 3D greeter's letter play); price, consent, source and caveat
// were added here. Not a behaviour.

// never borrow from these: controls, code, numbers in tables, the guide's own parts, safety cards, the sentence being read
export const OFF = "a,button,input,select,textarea,label,summary,code,pre,kbd,sup,sub,table,nav,footer,header,form,cite,figcaption,"
  + "gl-t,.gl-term,[class*=-src],[class*=source],[data-gd-safe],[data-gd-safe-on],.ar2-care,.sf-card,.help-card,[data-gd-key],[data-no-gloss],"
  + "[aria-hidden=true],[contenteditable],[role=alert],[role=status],.gd-layer,.gd-bar,.gd-bubble,.gd-hello";
// words that carry meaning a reader must not lose for a second (amounts, times, warnings)
export const NEVER = new Set(("mg mcg gram grams kilo kilos litre litres liter liters cup cups spoon spoons teaspoon tablespoon unit units dose doses dosage percent half quarter "
  + "one two three four five six seven eight nine ten dozen twice once daily weekly monthly hour hours minute minutes day days week weeks month months year years "
  + "not never stop avoid warning danger allergy allergic emergency urgent doctor call help risk harm toxic poison raw weight calorie calories fat diet lose "
  + "price cost free paid pay buy consent agree source sources study caution").split(" "));
// a block that mentions any of these is left alone, all of it, and nothing may be drawn over it
// (sources are kept out as their own boxes: links, citations, superscripts; a paragraph that cites a study is
// fine to play near, as long as nothing covers the citation itself)
export const CARE = /\b(allerg|anaphyla|emergency|helpline|overdose|poison|suicid|choking|warning|caution|caveat|do not|don't|never\b|call 9|call 1|consent|agree to|terms of|privacy|doctor|clinician|pregnan|medicat|medicine|interact|toxin|bacteri|contaminat|unsafe|danger|food poisoning|throw it away)/i;
export const PRICE = /([$₹€£¥]\s?\d|\d\s?(rs|inr|usd|dollars?|rupees?)\b|\bprice|\bcost)/i;

const BLOCK = "p,li,h1,h2,h3,h4,dd,dt,blockquote,figcaption,div";
const blockOf = (el) => el.closest(BLOCK) || el;
const careCache = new WeakMap();
/** Is this block about safety, money, consent or a source? (cached per element for one page) */
export function careful(el) {
  const b = blockOf(el);
  let v = careCache.get(b);
  if (v === undefined) {
    const t = (b.textContent || "").slice(0, 800);
    v = CARE.test(t) || PRICE.test(t) || !!b.closest(OFF);
    careCache.set(b, v);
  }
  return v;
}

const docRect = (r, pad = 0) => ({ left: r.left + scrollX - pad, right: r.right + scrollX + pad, top: r.top + scrollY - pad, bottom: r.bottom + scrollY + pad });
export const meets = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** Rectangles (document px) near the screen that nothing may cover: warnings, allergens, caveats, sources, prices,
 *  consent text, controls and the guide's own bubble. pad: px of space kept round each. */
export function keepOut(pad = 8) {
  const out = [];
  const vh = innerHeight;
  const root = document.querySelector("main") || document.body;
  const seen = new Set();
  const add = (el) => {
    if (seen.has(el)) return;
    seen.add(el);
    const r = el.getBoundingClientRect();
    // a screen-wide wrapper (a live region's box, an overlay layer) is not text to protect; its own words are asked
    // for separately. An empty live region has nothing to cover.
    if (r.width * r.height > innerWidth * innerHeight * 0.6 && !el.matches("[aria-modal='true'], dialog[open]")) return;
    if (el.matches("[role=status],[role=alert]") && !el.textContent.trim()) return;
    if (r.width && r.height && r.bottom > -vh * 0.5 && r.top < vh * 1.5) out.push(docRect(r, pad));
  };
  // (controls are not here: the overlay never takes a tap, and a stage already keeps off them, room.js free)
  for (const el of root.querySelectorAll("[role=alert],[role=status],.ar2-care,.sf-card,.help-card,[data-gd-safe],[data-gd-safe-on],cite,figcaption,sup,form,[class*='source'],[class*='-src'],[class*='price'],[class*='consent'],[class*='warn'],[class*='caution'],[class*='allerg']")) add(el);
  for (const el of root.querySelectorAll(BLOCK)) {
    if (el.firstElementChild && el.matches("div") && el.children.length > 3) continue;   // a wrapper: its own blocks are asked
    const r = el.getBoundingClientRect();
    if (!r.width || r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
    if (careful(el)) add(el);
  }
  for (const el of document.querySelectorAll(".gd-bubble:not(.is-tucked), .gd-hello, .rl-top, .gd-tricks-lab, [aria-modal='true'], dialog[open]")) add(el);
  return out;
}

/** True when the rectangle (document px) is clear of everything in keepOut(). */
export function clearOf(rect, outs = keepOut()) { return !outs.some((q) => meets(rect, q)); }

const wordOk = (text, start, end) => {
  let a = start, b = end;
  while (a > 0 && /\S/.test(text[a - 1])) a--;
  while (b < text.length && /\S/.test(text[b])) b++;
  const raw = text.slice(a, b), bare = raw.replace(/^[("'‘“]+|[.,;:!?)"'’”]+$/g, "");
  if (!/^[a-z]{3,}$/.test(bare) || NEVER.has(bare)) return null;
  const around = text.slice(Math.max(0, a - 12), a) + text.slice(b, b + 12);
  if (/\d/.test(around)) return null;          // never next to a number, a unit or a dose
  return bare;
};

/**
 * Letters that may be borrowed, from a list of map characters ({ ch, node, i, el, rect }, map.chars()).
 * Only in plain lowercase words of 3+ letters (so never a name or an acronym), never in a careful block, never
 * in a control, at least 14 px type, not transformed. Returns the same objects plus { word, size }.
 */
export function fair(chars, { minSize = 14 } = {}) {
  const out = [], styles = new WeakMap();
  for (const c of chars) {
    const el = c.el;
    if (!el || el.closest(OFF) || careful(el)) continue;
    let cs = styles.get(el);
    if (!cs) { cs = getComputedStyle(el); styles.set(el, cs); }
    const size = parseFloat(cs.fontSize);
    if (size < minSize || cs.textTransform !== "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
    const word = wordOk(c.node.nodeValue, c.i, c.i + 1);
    if (!word) continue;
    out.push({ ...c, word, size });
  }
  return out;
}
