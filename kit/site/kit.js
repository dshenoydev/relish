// Shared behaviour: reveal-on-scroll, growing bars, and term pop-overs from one glossary (every term card opens
// on tap or hover; each definition names where to read more on the same site).
(function () {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
  document.querySelectorAll(".rv, .bar").forEach((el) => io.observe(el));

  const T = window.KIT_TERMS || {};
  let tip;
  const close = () => { tip?.remove(); tip = null; };
  const open = (el) => {
    close();
    const t = T[el.dataset.t]; if (!t) return;
    tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("role", "tooltip");
    tip.innerHTML = `<b>${t[0]}</b>${t[1]}`;
    document.body.appendChild(tip);
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = Math.min(Math.max(8, r.left), innerWidth - w - 8), y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    tip.style.left = x + "px"; tip.style.top = Math.max(8, y) + "px";
  };
  document.querySelectorAll(".term").forEach((el) => {
    el.tabIndex = 0;
    el.addEventListener("mouseenter", () => open(el));
    el.addEventListener("mouseleave", close);
    el.addEventListener("focus", () => open(el));
    el.addEventListener("blur", close);
    el.addEventListener("click", (e) => { e.stopPropagation(); tip ? close() : open(el); });
  });
  document.addEventListener("click", close);
  addEventListener("scroll", close, { passive: true });
})();
