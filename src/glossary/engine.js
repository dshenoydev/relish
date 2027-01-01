// Makes every known word on every page open its card, without per-page code. A MutationObserver watches <body> and
// marks words in text nodes, HTML and SVG alike.
//
// React safety: React keeps a reference to each text node it wrote, so that node is never removed or replaced. It is
// emptied, and a <gl-w> (or SVG <tspan class="gl-w">) holding the same words plus the openers is put right after it.
// If React rewrites the node, the wrapper is dropped and the new text is marked; if React moves or removes the node,
// the wrapper follows. Inserting before the node, or before whatever follows it, keeps the right order.
//
// Words inside a button or link: in a long one (a card, a row; 60+ characters) the word itself opens the card and the
// rest of the control still works. In a short one (a tab, a chip, a menu item) the word stays part of the button and a
// small "?" after it opens the card.
const SVG_NS = "http://www.w3.org/2000/svg";
const SKIP = "nav:not(.gl-trail),script,style,noscript,template,textarea,input,select,option,title,desc,pre:not(.ar2-prompt),code,gl-t,gl-w,.gl-w,.gl-chip,.gl-pop-term,.gl-vh,.rl-sr,.rl-lens,[inert],[contenteditable=true],[data-no-gloss]";
const CONTROL = "a[href],button,summary,label,[role=button],[role=tab],[role=option],[role=menuitem],[role=link],[role=switch],[role=radio],[role=checkbox]";
const LONG = 60;
// what counts as "near" for a word with a limited sense: its paragraph, list item, heading, cell or small box
const BLOCK = "p,li,h1,h2,h3,h4,h5,h6,dd,dt,td,th,figcaption,blockquote,summary,label,text,div";

export function startEngine(find, onOpen, { zoom = false } = {}) {
  const marked = new WeakMap(); // the emptied text node -> its wrapper
  const first = new Map(); // term id -> its first opener on screen (solid underline; repeats are faint)
  const queue = new Set();
  let scheduled = 0, stopped = false;

  const controlOf = (el) => {
    const c = el.closest(CONTROL);
    if (c) return c;
    if (getComputedStyle(el).cursor !== "pointer") return null; // a row or SVG shape with onClick
    let top = el;
    while (top.parentElement && top.parentElement !== document.body && getComputedStyle(top.parentElement).cursor === "pointer") top = top.parentElement;
    return top;
  };

  const opener = (svg, id, label) => {
    const o = svg ? document.createElementNS(SVG_NS, "tspan") : document.createElement("gl-t");
    let cls = "gl-term";
    if (label === null) cls += " gl-dot";
    const prev = first.get(id);
    if (prev?.isConnected) cls += " gl-repeat"; else first.set(id, o);
    o.setAttribute("class", cls);
    o.setAttribute("data-term", id);
    o.setAttribute("role", "button");
    o.setAttribute("tabindex", "0");
    o.setAttribute("aria-haspopup", "dialog");
    if (label === null) {
      o.setAttribute("aria-label", "What does this word mean?");
      if (svg) o.textContent = "\u24d8"; // HTML draws its "?" in CSS, so the button's own text stays unchanged
    } else o.textContent = label;
    return o;
  };

  function mark(node) {
    const el = node.parentElement;
    if (!node.isConnected || !el || node.length < 2 || !/[\p{L}\p{N}]{2}|\p{Lu}/u.test(node.data) || el.closest(SKIP)) return;
    const svg = el.namespaceURI === SVG_NS;
    if (svg && !/^(text|tspan|textPath|a)$/.test(el.localName)) return;
    const self = el.closest(".gl-pop")?.dataset.self;
    const off = el.closest("[data-skip-cards]")?.dataset.skipCards.split(" ");
    const text = node.data;
    const block = el.closest(BLOCK);
    const hits = find(text, block ? block.textContent : text).filter((h) => h.id !== self && !off?.includes(h.id));
    if (!hits.length) return;
    const control = controlOf(el);
    const dot = !!control && control.textContent.trim().length < LONG;
    const w = svg ? document.createElementNS(SVG_NS, "tspan") : document.createElement("gl-w");
    if (svg) w.setAttribute("class", "gl-w");
    let last = 0;
    for (const h of hits) {
      if (dot) {
        w.append(text.slice(last, h.end), opener(svg, h.id, null));
      } else {
        w.append(text.slice(last, h.start), opener(svg, h.id, text.slice(h.start, h.end)));
      }
      last = h.end;
    }
    w.append(text.slice(last));
    marked.set(node, w);
    node.after(w);
    node.data = "";
  }

  function collect(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      if (marked.has(root)) reseat(root); else if (root.length > 1) queue.add(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.localName === "gl-w" || root.localName === "gl-t") return;
    if (zoom) zoomable(root);
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (marked.has(n)) reseat(n); else if (n.length > 1) queue.add(n);
    }
  }

  // pictures with a description (or in a figure) can be tapped to enlarge (TermHost does the rest)
  function zoomable(root) {
    const imgs = root.localName === "img" ? [root] : root.querySelectorAll("img");
    for (const img of imgs) {
      // same rule as words: inside a long link or button (a card) the picture enlarges, a short one keeps its tap
      const control = img.closest(CONTROL);
      if ((!img.getAttribute("alt") && !img.closest("figure")) || img.closest(".rl-lens,[inert],.gl-zoomed,[aria-hidden=true],[data-no-zoom]") || (control && control.textContent.trim().length < LONG)) continue;
      img.setAttribute("data-zoom", "");
      img.setAttribute("tabindex", "0");
    }
    // drawn pictures (svg, canvas) with role="img" and a description, same rule; not inside an <Enlarge> (it has its
    // own bigger view), not a game, not a small icon, and not a drawing with its own taps (a map with marks, a body with spots)
    const PIC = 'svg[role="img"][aria-label]:not(.rl-icon,.rl-px), canvas[role="img"][aria-label]';
    const pics = root.matches?.(PIC) ? [root] : root.querySelectorAll(PIC);
    for (const el of pics) {
      if (el.hasAttribute("data-zoom") || parseFloat(el.getAttribute("width")) < 56) continue;
      const control = el.closest(CONTROL);
      if (el.closest(".rl-lens,[inert],.gl-zoomed,[aria-hidden=true],[data-no-zoom],.enl,.pk-game") || el.querySelector("a[href],button,[tabindex],[role=button]")
        || (control && control.textContent.trim().length < LONG)) continue;
      el.setAttribute("data-zoom", "");
      el.setAttribute("tabindex", "0");
    }
  }

  function reseat(node) {
    const w = marked.get(node);
    if (!node.isConnected) w.remove();
    else if (node.data !== "") { w.remove(); marked.delete(node); queue.add(node); }
    else if (node.nextSibling !== w) node.after(w);
  }

  function take(records) {
    for (const r of records) {
      if (r.type === "characterData") {
        const n = r.target;
        if (marked.has(n)) { marked.get(n).remove(); marked.delete(n); }
        if (n.length > 1 && n.parentElement && !n.parentElement.closest("gl-w,.gl-w")) queue.add(n);
      } else if (r.type === "childList") {
        for (const n of r.removedNodes) if (marked.has(n)) reseat(n);
        for (const n of r.addedNodes) if (n.isConnected) collect(n);
      } else if (r.type === "attributes" && r.target.isConnected && (r.target.hasAttribute("open") || r.target.getAttribute("aria-expanded") === "true" || !r.target.hidden)) {
        reveal(r.target);
      }
    }
    if (queue.size) later();
  }

  const observer = new MutationObserver((records) => take(records));
  const watch = () => observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["open", "hidden", "aria-expanded"] });

  // A fold, tab or disclosure that opens shows text that may still be waiting at the back of the queue (a long page is
  // marked a few hundred nodes per frame). Mark the newly shown part now, at most REVEAL nodes per change, so the
  // reader sees its words open at once and the rest of the page keeps its pace.
  const REVEAL = 400;
  function reveal(root) {
    if (!root || root.nodeType !== Node.ELEMENT_NODE) return;
    let done = 0;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n && done < REVEAL; n = walk.nextNode()) {
      if (queue.has(n)) { queue.delete(n); mark(n); done++; }
    }
  }
  const later = () => { if (!scheduled && !stopped) scheduled = setTimeout(flush, 30); };

  function flush() {
    scheduled = 0;
    take(observer.takeRecords()); // the page's own changes first...
    const t0 = performance.now();
    // on screen first: with a long backlog, the text a reader can see now goes ahead of the rest of the queue
    // (the scan is capped: it reads layout, so a long backlog is not walked in full on every frame)
    if (queue.size > 200) {
      const H = window.innerHeight;
      let scanned = 0, picked = 0;
      for (const n of queue) {
        if (++scanned > 400 || picked >= 200) break;
        const r = n.parentElement?.getBoundingClientRect();
        if (r && r.bottom > -200 && r.top < H + 200 && r.width > 0) {
          picked++;
          queue.delete(n); mark(n); // on screen now
          if (performance.now() - t0 > 14) break;
        }
      }
    }
    for (const node of queue) {
      queue.delete(node);
      mark(node);
      if (performance.now() - t0 > 14) break; // give the page a frame on long pages
    }
    observer.takeRecords(); // ...then forget ours
    if (queue.size) later();
    else document.documentElement.dataset.glReady = "1"; // for the crawler
  }

  const hit = (ev) => ev.target?.closest?.(".gl-term[data-term]");
  const click = (ev) => {
    const o = hit(ev);
    if (!o) return;
    ev.preventDefault(); ev.stopPropagation(); // the word wins over the control around it
    onOpen(o.getAttribute("data-term"), o);
  };
  const key = (ev) => { if ((ev.key === "Enter" || ev.key === " ") && hit(ev)) click(ev); };
  window.addEventListener("click", click, true);
  window.addEventListener("keydown", key, true);
  watch();
  collect(document.body);
  later();

  return () => {
    stopped = true;
    clearTimeout(scheduled);
    observer.disconnect();
    window.removeEventListener("click", click, true);
    window.removeEventListener("keydown", key, true);
  };
}
