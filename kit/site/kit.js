// Shared behaviour for the dashboard, /deck, /present and /pitch:
// - reveal-on-scroll and growing bars;
// - in-place pop-overs for every term (.term[data-t], glossary in terms.js) and every number (.stat[data-n], generated
//   numbers.js): plain definition, how it was measured, provenance in the repo, and literature links;
// - a hidden "likely questions" drawer per slide (questions.js), opened by a small ? button in the slide's corner.
(function () {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
  document.querySelectorAll(".rv, .bar").forEach((el) => io.observe(el));

  const T = window.KIT_TERMS || {}, N = window.KIT_NUMS || {}, Q = window.KIT_QUESTIONS || {};
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const srcList = (src) => src && src.length ? `<p class="prov"><span>From</span>${src.map((s) => `<code>${esc(s)}</code>`).join(" ")}</p>` : "";
  const litList = (lit) => lit && lit.length ? `<p class="prov"><span>Read</span>${lit.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join("<br>")}</p>` : "";

  // fill numbers from the generated file
  document.querySelectorAll(".stat[data-n]").forEach((el) => {
    const n = N[el.dataset.n];
    el.textContent = n && n[0] != null ? Number(n[0]).toLocaleString("en-GB") : "?";
    if (!n) el.title = "Not counted: missing from numbers.js";
  });

  const body = (el) => {
    if (el.dataset.t && T[el.dataset.t]) {
      const [title, def, x = {}] = T[el.dataset.t];
      return `<b>${esc(title)}</b>${esc(def)}${x.how ? `<p class="how">${esc(x.how)}</p>` : ""}${srcList(x.src)}${litList(x.lit)}`;
    }
    if (el.dataset.n && N[el.dataset.n]) {
      const [v, what, how, src] = N[el.dataset.n];
      return `<b>${esc(Number(v).toLocaleString("en-GB"))} · ${esc(what)}</b><p class="how">${esc(how)}</p>${srcList(src)}<p class="prov"><span>Read</span>None: a count of our own files, not a finding from the literature.</p>`;
    }
    return "";
  };

  let tip, owner;
  const close = () => { tip?.remove(); tip = null; owner = null; };
  const open = (el) => {
    close();
    const html = body(el); if (!html) return;
    tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("role", "dialog");
    tip.innerHTML = html; owner = el;
    tip.addEventListener("click", (e) => e.stopPropagation());
    document.body.appendChild(tip);
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    const x = Math.min(Math.max(8, r.left), innerWidth - w - 8);
    let y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    tip.style.left = x + "px"; tip.style.top = Math.max(8, y) + "px";
  };
  document.querySelectorAll(".term, .stat[data-n]").forEach((el) => {
    el.tabIndex = 0; el.setAttribute("role", "button");
    el.addEventListener("click", (e) => { e.stopPropagation(); owner === el ? close() : open(el); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); owner === el ? close() : open(el); } if (e.key === "Escape") close(); });
  });
  document.addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  addEventListener("scroll", () => { if (tip && owner) { const r = owner.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) close(); } }, { passive: true });

  // likely-questions drawers
  const page = document.body.dataset.page;
  if (page) document.querySelectorAll("section[id]").forEach((s) => {
    const qs = Q[page + ":" + s.id]; if (!qs) return;
    const d = document.createElement("details"); d.className = "lq";
    d.innerHTML = `<summary aria-label="Likely questions about this slide">?</summary><div><b>Likely questions</b>${qs.map(([q, a]) => `<p><i>${esc(q)}</i>${esc(a)}</p>`).join("")}</div>`;
    d.addEventListener("click", (e) => e.stopPropagation());
    s.appendChild(d);
  });
})();
