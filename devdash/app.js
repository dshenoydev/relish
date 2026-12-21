// Relish dev dashboard client. Routes: #/ (landing), #/s/<section>, #/s/<section>/<card> (opens that card).
(() => {
  const D = DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const app = $("#app");
  const SEC = Object.fromEntries(D.sections.map((s) => [s.id, s]));
  const fmt = (n) => Number(n).toLocaleString("en");
  const PILL = { ok: "Ready", warn: "Needs work", bad: "Blocker", info: "FYI" };

  // theme
  const root = document.documentElement;
  const saved = new URLSearchParams(location.search).get("theme") || localStorage.getItem("devdash-theme");
  if (saved) root.dataset.theme = saved; else if (matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
  $("#theme").onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("devdash-theme", root.dataset.theme); };

  // ---------- landing
  function landing() {
    const f = D.funnel; const ok = f.filter((x) => x.s === "ok").length; const bad = f.filter((x) => x.s === "bad");
    const firstBad = f.findIndex((x) => x.s !== "ok");
    const done = f.length > 1 ? Math.max(0, (firstBad < 0 ? f.length - 1 : firstBad - 0.5)) / (f.length - 1) * 100 : 0;
    const head = bad.length === 1 ? `One missing step stands between Relish and its first booking.`
      : bad.length ? `${bad.length} missing steps stand between Relish and its first booking.` : `Every step to a first booking is in place.`;
    const byWho = {};
    for (const w of D.waiting) (byWho[w.who] ||= []).push(w);
    const latest = D.news[0];
    app.innerHTML = `
      <section class="hero"><h1>${esc(head)}</h1>
        <p class="sub">${esc(SEC.ready.glance)}</p></section>
      <section class="road" aria-labelledby="road-h"><h2 id="road-h">The road to the first client</h2>
        <ol class="stops" style="--n:${f.length};--done:${done}%">
          ${f.map((x, i) => `<li class="stop ${x.s}" data-i="${i}"><button aria-expanded="false" aria-controls="road-d"><span class="dot">${x.s === "ok" ? "✓" : x.s === "bad" ? "!" : i + 1}</span><span class="nm">${esc(x.step)}</span><span class="st">${x.s === "ok" ? "Built" : x.s === "bad" ? "Missing" : "Partly there"}</span></button></li>`).join("")}
        </ol>
        <div class="detail" id="road-d" aria-live="polite"></div>
      </section>
      ${D.waiting.length ? `<h2 class="band">Waiting on <small>who can unblock what</small></h2>
      <div class="waiting">${Object.entries(byWho).map(([who, items]) => `<div class="who"><h3><span class="av">${esc(who[0])}</span>${esc(who)}</h3><ul>${items.map((w) => `<li><a href="#/s/${esc(w.section)}">${esc(w.what)}</a><span class="un">Unlocks: ${esc(w.unlocks)}</span></li>`).join("")}</ul></div>`).join("")}</div>` : ""}
      <div class="nums">
        <button class="num" data-go="ready/library"><strong>${fmt(D.stats.articles)}</strong><span>articles, all sourced</span></button>
        <button class="num" data-go="ready/library"><strong>${fmt(D.stats.sources)}</strong><span>distinct sources cited</span></button>
        <button class="num ${D.stats.checksPass === D.stats.checksAll ? "good" : "warn"}" data-go="ready/checks"><strong>${D.stats.checksPass}/${D.stats.checksAll}</strong><span>automated checks pass</span></button>
        <button class="num ${D.stats.policy ? "warn" : "good"}" data-go="ready/checks"><strong>${D.stats.policy}</strong><span>policy hits outside articles</span></button>
      </div>
      ${D.news.length ? `<h2 class="band">What changed <small>newest first</small></h2><ul class="news">${D.news.map((n) => { const m = n.title.match(/^(\d{4}-\d{2}-\d{2})(?:\s*\(([^)]*)\))?:?\s*(.*)$/); return `<li><a href="#/s/changelog/${esc(n.card)}"><span class="d">${esc(m ? m[1].slice(5) + (m[2] ? " " + m[2] : "") : "")}</span><span>${esc(m ? m[3] : n.title)}</span></a></li>`; }).join("")}</ul>` : ""}
      ${Object.entries(D.bands).map(([b, label]) => { const ss = D.sections.filter((s) => s.band === b); return `<h2 class="band">${esc(label)}</h2><div class="tiles">${ss.map((s, i) => tile(s, b === "now" && i === 0)).join("")}</div>`; }).join("")}`;
    const det = $("#road-d"); const stops = [...app.querySelectorAll(".stop")];
    const show = (i) => { const x = f[i]; stops.forEach((s, k) => { s.setAttribute("aria-current", k === i); s.querySelector("button").setAttribute("aria-expanded", k === i); }); det.innerHTML = `<b>${i + 1}. ${esc(x.step)}</b>${esc(x.where.charAt(0).toUpperCase() + x.where.slice(1))}. <i>${esc(x.state)}</i> <a href="#/s/signups">Open sign-ups</a>`; };
    stops.forEach((s, i) => s.querySelector("button").onclick = () => show(i));
    show(Math.max(0, f.findIndex((x) => x.s === "bad")));
    app.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { location.hash = "#/s/" + b.dataset.go; });
    document.title = "Relish dev dashboard";
  }
  const tile = (s, lead) => `<a class="tile${lead ? " lead" : ""}" href="#/s/${s.id}">${s.img ? `<span class="shot" style="background-image:url('img/${esc(s.img)}')" role="img" aria-label="Screenshot of the ${esc(s.title)} page"></span>` : ""}<span class="tx"><h3>${esc(s.title)}</h3><p>${esc(s.glance)}</p><span class="ct">${s.cards.length} card${s.cards.length === 1 ? "" : "s"}</span></span></a>`;

  // ---------- section page
  function section(id, cardId) {
    const s = SEC[id]; if (!s) return landing();
    const i = D.sections.indexOf(s); const prev = D.sections[i - 1]; const next = D.sections[i + 1];
    app.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">All sections</a><span aria-hidden="true">/</span><span>${esc(D.bands[s.band])}</span></nav>
      <header class="shead"><div><h1>${esc(s.title)}</h1><p class="gl">${esc(s.glance)}</p></div>${s.img ? `<img src="img/${esc(s.img)}" alt="Screenshot of the ${esc(s.title)} page">` : ""}</header>
      ${s.intro ? `<div class="intro">${s.intro}</div>` : ""}
      <div class="tools"><span>${s.cards.length} card${s.cards.length === 1 ? "" : "s"}; tap one to open it</span>${s.cards.length > 1 ? `<button id="all">Open all</button>` : ""}</div>
      <div class="cards">${s.cards.map((c) => `<details class="card" id="c-${esc(c.id)}"${s.cards.length === 1 ? " open" : ""}><summary><b>${esc(c.title)}${c.status ? `<span class="pill ${c.status}">${PILL[c.status] || c.status}</span>` : ""}</b><span class="gl">${esc(c.glance)}</span></summary><div class="body">${c.html}<a class="link" href="#/s/${s.id}/${esc(c.id)}">Link to this card</a></div></details>`).join("")}</div>
      <nav class="pager" aria-label="Sections">${prev ? `<a href="#/s/${prev.id}"><small>Previous</small>${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a class="nx" href="#/s/${next.id}"><small>Next</small>${esc(next.title)}</a>` : ""}</nav>`;
    const all = $("#all");
    if (all) all.onclick = () => { const cs = [...app.querySelectorAll(".card")]; const open = cs.some((c) => !c.open); cs.forEach((c) => (c.open = open)); all.textContent = open ? "Close all" : "Open all"; };
    app.querySelectorAll(".card").forEach((d) => d.addEventListener("toggle", () => { if (d.open) charts(d); }));
    document.title = `${s.title}: Relish dev dashboard`;
    if (cardId) { const d = $(`#c-${CSS.escape(cardId)}`); if (d) { d.open = true; charts(d); requestAnimationFrame(() => d.scrollIntoView({ block: "start" })); return; } }
    scrollTo(0, 0);
  }

  // ---------- charts (drawn when their card opens)
  function charts(scope) {
    scope.querySelectorAll("[data-chart]:not([data-done])").forEach((el) => {
      el.dataset.done = 1;
      const k = el.dataset.chart;
      if (k === "kinds") {
        const rows = Object.entries(D.kinds).sort((a, b) => b[1] - a[1]); const max = rows[0][1];
        el.innerHTML = `<div class="chart"><h4>Articles by kind</h4><div class="bars">${rows.map(([n, v]) => `<button class="bar" data-n="${esc(n)}" data-v="${v}"><span>${esc(n)}</span><span class="tr"><span class="fl" style="width:${(v / max) * 100}%"></span></span><span class="v">${v}</span></button>`).join("")}</div><p class="say">Tap a bar.</p></div>`;
        const say = el.querySelector(".say");
        el.querySelectorAll(".bar").forEach((b) => b.onclick = () => { el.querySelectorAll(".bar").forEach((x) => x.classList.toggle("sel", x === b)); say.textContent = `${b.dataset.v} of ${D.stats.articles} articles (${Math.round(b.dataset.v / D.stats.articles * 100)}%) are "${b.dataset.n}" articles.`; });
      }
      if (k === "checks") {
        el.innerHTML = `<div class="chart"><h4>Automated checks: tap one for its note</h4><div class="sq">${D.checks.map((c, i) => `<button class="${c.pass ? "" : "fail"}" data-i="${i}">${c.pass ? "✓" : "✗"} ${esc(c.name)}</button>`).join("")}</div><p class="say"></p></div>`;
        const say = el.querySelector(".say");
        el.querySelectorAll(".sq button").forEach((b) => b.onclick = () => { const c = D.checks[b.dataset.i]; say.textContent = `${c.name}: ${c.pass ? "passes" : "fails"}${c.note ? ". " + c.note : "."}`; });
      }
      if (k === "policy") {
        const max = Math.max(1, ...D.policy.map((p) => p.n));
        el.innerHTML = `<div class="chart"><h4>Policy scans outside the articles</h4><div class="bars">${D.policy.map((p, i) => `<button class="bar" data-i="${i}"><span>${esc(p.what)}</span><span class="tr"><span class="fl" style="width:${(p.n / max) * 100}%"></span></span><span class="v">${p.n}</span></button>`).join("")}</div><p class="say">Tap a scan to see where its hits are.</p></div>`;
        const say = el.querySelector(".say");
        el.querySelectorAll(".bar").forEach((b) => b.onclick = () => { const p = D.policy[b.dataset.i]; el.querySelectorAll(".bar").forEach((x) => x.classList.toggle("sel", x === b)); say.innerHTML = p.n ? `${esc(p.what)}: ${p.where.map((w) => `<code>${esc(w)}</code>`).join(" ")}${p.n > p.where.length ? " and more" : ""}` : `${esc(p.what)}: nothing found.`; });
        el.querySelectorAll(".bar .tr").forEach((t) => (t.parentElement.style.gridTemplateColumns = "minmax(8rem,14rem) 1fr 2.6rem"));
      }
    });
  }

  // ---------- search
  const idx = D.sections.flatMap((s) => s.cards.map((c) => ({ s, c, hay: (c.title + " " + c.text).toLowerCase() })));
  const q = $("#q"); const res = $("#results");
  const close = () => { res.hidden = true; };
  q.addEventListener("input", () => {
    const t = q.value.trim().toLowerCase();
    if (t.length < 2) return close();
    const words = t.split(/\s+/);
    const hits = idx.filter((x) => words.every((w) => x.hay.includes(w))).sort((a, b) => (b.c.title.toLowerCase().includes(t)) - (a.c.title.toLowerCase().includes(t))).slice(0, 25);
    const mark = (str) => { let h = esc(str); for (const w of words) h = h.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"), "<mark>$1</mark>"); return h; };
    const snip = (x) => { const p = x.c.text.toLowerCase().indexOf(words[0]); const a = Math.max(0, p - 50); return (a ? "…" : "") + x.c.text.slice(a, a + 140) + "…"; };
    res.innerHTML = hits.length ? hits.map((x) => `<a href="#/s/${x.s.id}/${esc(x.c.id)}"><span class="where">${esc(x.s.title)}</span><b>${mark(x.c.title)}</b><span class="snip">${mark(snip(x))}</span></a>`).join("") : `<p class="none">Nothing matches "${esc(q.value)}". Try one word, such as booking, rice or Access.</p>`;
    res.hidden = false;
  });
  q.addEventListener("keydown", (e) => { if (e.key === "Escape") { q.value = ""; close(); } if (e.key === "Enter") { const a = res.querySelector("a"); if (a) a.click(); } });
  res.addEventListener("click", (e) => { if (e.target.closest("a")) { close(); q.blur(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
  document.addEventListener("click", (e) => { if (!e.target.closest("#results,.search")) close(); });

  // ---------- "Give me a tour": walks the real landing page, one component per step
  const TOUR = [
    { sel: null, title: "How to think about this dashboard", what: "It answers one question: what stands between Relish and its first client, and is the work behind each step sound?", how: "Read top to bottom: verdict, then the road, then the numbers and changes, then the sections with the detail." },
    { sel: ".hero", title: "The verdict", what: "One sentence saying how many steps are still missing from the road to a first booking.", why: "You learn in ten seconds whether anything is blocking.", how: "If it says every step is in place, the road is clear. If it names missing steps, those are next." },
    { sel: ".road", title: "The road to the first client", what: "Each stop is one step a visitor must complete, from landing to booking.", why: "It is the shortest path to the goal, so the first red stop is the most useful thing to fix.", how: "Press a stop to read what it needs. A tick means done, a ! means blocked, a number means not yet reached." },
    { sel: ".waiting", title: "Waiting on", what: "Items that need a named person to act, grouped by who can unblock them.", why: "Work blocked on a person needs a different push than work blocked on code.", how: "Each line links to the section where the item lives." },
    { sel: ".nums", title: "The four numbers", what: "Articles, distinct sources cited, automated checks passing, and policy hits outside articles.", why: "They are the quickest signs of scale and of whether the quality checks are green.", how: "Green is healthy, amber needs work. Press a number to see the list behind it." },
    { sel: ".news", title: "What changed", what: "The newest changes, dated, newest first.", why: "It shows what moved since your last visit, so you do not re-check finished work.", how: "Read the top few. Open a change for its detail." },
    { sel: ".tiles", title: "Sections", what: "Each tile is one area of the project, with its status and an optional screenshot.", why: "Sections hold the detail: cards, checks and evidence, one level down.", how: "Open a section for its cards. Terms in the cards are clickable, so you can keep going without leaving the site." },
    { sel: ".search", title: "Search and theme", what: "Search finds any card by its words. The button beside it switches light and dark.", why: "Search is the fastest way to a term or a card you half remember.", how: "Press / anywhere to jump to search. Escape closes this tour at any step." }
  ];
  const tourPanel = document.createElement("div");
  tourPanel.id = "tour-panel"; tourPanel.hidden = true;
  tourPanel.setAttribute("role", "dialog"); tourPanel.setAttribute("aria-modal", "false"); tourPanel.setAttribute("aria-label", "Dashboard tour");
  document.body.appendChild(tourPanel);
  let tourAt = -1;
  const tourSteps = () => TOUR.filter((s) => !s.sel || document.querySelector(s.sel));
  function tourClear() { document.querySelectorAll(".tour-hl").forEach((n) => n.classList.remove("tour-hl")); }
  function tourEnd() { tourClear(); tourPanel.hidden = true; tourAt = -1; $("#tour").focus(); }
  function tourShow(i) {
    const steps = tourSteps();
    if (i < 0 || i >= steps.length) return tourEnd();
    tourAt = i; tourClear();
    const s = steps[i];
    if (s.sel) {
      const el = document.querySelector(s.sel); el.classList.add("tour-hl");
      el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    tourPanel.hidden = false;
    tourPanel.innerHTML = `<div class="tour-card"><p class="tour-n">Step ${i + 1} of ${steps.length}</p><h2>${esc(s.title)}</h2>
      <p><b>What it is.</b> ${esc(s.what)}</p>${s.why ? `<p><b>Why it is here.</b> ${esc(s.why)}</p>` : ""}
      <p><b>How to read it.</b> ${esc(s.how)}</p>
      <div class="tour-btns"><button id="tour-back" class="ghost"${i === 0 ? " disabled" : ""}>Back</button><button id="tour-skip" class="ghost">Close</button><button id="tour-next">${i === steps.length - 1 ? "Done" : "Next"}</button></div></div>`;
    $("#tour-back").onclick = () => tourShow(i - 1);
    $("#tour-skip").onclick = tourEnd;
    $("#tour-next").onclick = () => (i === steps.length - 1 ? tourEnd() : tourShow(i + 1));
    $("#tour-next").focus();
  }
  function tourStart() { location.hash = "#/"; route(); tourShow(0); }
  $("#tour").onclick = tourStart;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && tourAt >= 0) tourEnd(); });

  // ---------- router
  function route() {
    const m = location.hash.match(/^#\/s\/([^/]+)(?:\/(.+))?$/);
    if (m) section(m[1], m[2] && decodeURIComponent(m[2])); else { landing(); scrollTo(0, 0); }
    if (tourAt >= 0) tourShow(Math.min(tourAt, tourSteps().length - 1));
  }
  addEventListener("hashchange", route);
  route();
})();
