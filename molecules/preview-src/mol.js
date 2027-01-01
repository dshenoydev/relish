// relish-molecules preview viewer: a small canvas ball-and-stick renderer with no dependencies.
// Reads SDF (explicit bonds, bond orders drawn) and PDB cut-outs (bonds by distance; ligand = HETATM, not water).
// Relish itself has its own viewer (src/nutrients/deep/molecule.js) that reads the same two formats.
(function () {
  const COLOR = { H: "#f2f0ea", C: "#5d625c", N: "#3b5bdb", O: "#e03131", S: "#e0a800", P: "#e8590c", FE: "#c2571a", MG: "#2f9e44", ZN: "#7048e8", CA: "#37b24d", NA: "#7950f2", CL: "#2f9e44", CU: "#b8733a", K: "#8f5bd6" };
  const RAD = { H: 0.26, C: 0.4, N: 0.4, O: 0.4, S: 0.5, P: 0.5, FE: 0.62, MG: 0.62, ZN: 0.6, CU: 0.6, CA: 0.7 };
  const LIGC = "#c98a1e", PROTC = "#8a958c";

  function parseSdf(text) {
    const L = text.split(/\r?\n/), na = parseInt(L[3].slice(0, 3)), nb = parseInt(L[3].slice(3, 6));
    const atoms = [], bonds = [];
    for (let i = 0; i < na; i++) { const l = L[4 + i]; atoms.push({ x: +l.slice(0, 10), y: +l.slice(10, 20), z: +l.slice(20, 30), el: l.slice(31, 34).trim().toUpperCase(), lig: true }); }
    for (let i = 0; i < nb; i++) { const l = L[4 + na + i]; bonds.push([parseInt(l.slice(0, 3)) - 1, parseInt(l.slice(3, 6)) - 1, parseInt(l.slice(6, 9)) || 1]); }
    return { atoms, bonds };
  }
  function parsePdb(text) {
    const atoms = [];
    for (const l of text.split(/\r?\n/)) {
      if (l.startsWith("ENDMDL")) break;
      if (!l.startsWith("ATOM  ") && !l.startsWith("HETATM")) continue;
      const res = l.slice(17, 20).trim(); if (res === "HOH") continue;
      if (l[16] !== " " && l[16] !== "A") continue;
      let el = l.slice(76, 78).trim().toUpperCase(); if (!el) el = l.slice(12, 14).trim().replace(/[0-9]/g, "").toUpperCase();
      atoms.push({ x: +l.slice(30, 38), y: +l.slice(38, 46), z: +l.slice(46, 54), el, lig: l.startsWith("HETATM"), res, num: l.slice(22, 26).trim(), chain: l[21], name: l.slice(12, 16).trim() });
    }
    const bonds = [], n = atoms.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = atoms[i], b = atoms[j]; if (a.lig !== b.lig && !(a.el.length === 2 || b.el.length === 2)) { /* covalent links ligand-protein are rare; allow by distance below */ }
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), h = a.el === "H" || b.el === "H", metal = RAD[a.el] > 0.55 || RAD[b.el] > 0.55;
      if (d > 0.4 && d < (h ? 1.25 : metal ? 2.45 : 1.95) && (a.res + a.num + a.chain === b.res + b.num + b.chain || d < 1.7 || metal)) bonds.push([i, j, metal ? 0 : 1]);
    }
    return { atoms, bonds };
  }

  function view(canvas, mol, opt) {
    opt = opt || {};
    const ctx = canvas.getContext("2d"), A = mol.atoms;
    let cx = 0, cy = 0, cz = 0; A.forEach((a) => { cx += a.x; cy += a.y; cz += a.z; }); cx /= A.length; cy /= A.length; cz /= A.length;
    let R = 1; A.forEach((a) => { R = Math.max(R, Math.hypot(a.x - cx, a.y - cy, a.z - cz)); });
    let rx = opt.rx == null ? -0.5 : opt.rx, ry = opt.ry == null ? 0.6 : opt.ry, showH = opt.hideH ? false : true, spin = !opt.still, raf = 0, drag = null;
    const site = A.some((a) => a.res) && A.some((a) => !a.lig);
    const labels = [];
    if (site) { const seen = {}; A.forEach((a, i) => { if (!a.lig) { const k = a.res + a.num; (seen[k] = seen[k] || []).push(i); } }); for (const k in seen) labels.push({ text: k.replace(/^([A-Z]{3})/, (m) => m[0] + m.slice(1).toLowerCase() + " "), idx: seen[k] }); }
    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const s = Math.min(w, h) / (2.25 * R), cxr = Math.cos(rx), sxr = Math.sin(rx), cyr = Math.cos(ry), syr = Math.sin(ry);
      const P = A.map((a) => { let x = a.x - cx, y = a.y - cy, z = a.z - cz; const x1 = x * cyr + z * syr, z1 = -x * syr + z * cyr; const y1 = y * cxr - z1 * sxr, z2 = y * sxr + z1 * cxr; const p = 1 + z2 / (6 * R); return { x: w / 2 + x1 * s * p, y: h / 2 - y1 * s * p, z: z2, p }; });
      const items = [];
      A.forEach((a, i) => { if (a.el === "H" && (!showH || site)) return; items.push({ z: P[i].z, a: i }); });
      mol.bonds.forEach((b) => { const a = A[b[0]], c = A[b[1]]; if ((a.el === "H" || c.el === "H") && (!showH || site)) return; items.push({ z: (P[b[0]].z + P[b[1]].z) / 2 - 0.01, b }); });
      items.sort((u, v) => u.z - v.z);
      const col = (a) => a.el === "C" ? (site ? (a.lig ? LIGC : PROTC) : COLOR.C) : (COLOR[a.el] || "#b197fc");
      for (const it of items) {
        if (it.b) {
          const i = it.b[0], j = it.b[1], o = it.b[2], p = P[i], q = P[j], dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
          const lw = Math.max(1.5, s * 0.13 * (p.p + q.p) / 2) * (site && !A[i].lig ? 0.8 : 1), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
          const offs = o === 2 ? [-1, 1] : o === 3 ? [-1.6, 0, 1.6] : [0];
          ctx.lineCap = "round"; if (o === 0) ctx.setLineDash([3, 4]); else ctx.setLineDash([]);
          for (const f of offs) { const ox = nx * f * lw * 0.75, oy = ny * f * lw * 0.75;
            ctx.lineWidth = o > 1 ? lw * 0.62 : o === 0 ? lw * 0.5 : lw;
            ctx.strokeStyle = col(A[i]); ctx.beginPath(); ctx.moveTo(p.x + ox, p.y + oy); ctx.lineTo(mx + ox, my + oy); ctx.stroke();
            ctx.strokeStyle = col(A[j]); ctx.beginPath(); ctx.moveTo(mx + ox, my + oy); ctx.lineTo(q.x + ox, q.y + oy); ctx.stroke(); }
          ctx.setLineDash([]);
        } else {
          const a = A[it.a], p = P[it.a], r = Math.max(2, (RAD[a.el] || 0.45) * s * p.p * (site && !a.lig ? 0.6 : 0.85)), c = col(a);
          const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.1, p.x, p.y, r);
          g.addColorStop(0, "#ffffff"); g.addColorStop(0.25, c); g.addColorStop(1, shade(c, -0.45));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
          if (a.el === "H") { ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 0.6; ctx.stroke(); }
        }
      }
      if (site) { ctx.font = "600 11px system-ui, sans-serif"; ctx.textAlign = "center";
        for (const l of labels) { let x = 0, y = 0, z = 0; l.idx.forEach((i) => { x += P[i].x; y += P[i].y; z += P[i].z; }); x /= l.idx.length; y /= l.idx.length; z /= l.idx.length; if (z < -R * 0.25) continue;
          ctx.lineWidth = 3; ctx.strokeStyle = "rgba(251,247,238,.9)"; ctx.strokeText(l.text, x, y); ctx.fillStyle = "#1f3d2e"; ctx.fillText(l.text, x, y); } }
    }
    function shade(hex, f) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, k = (v) => Math.max(0, Math.min(255, Math.round(v + v * f))); return "rgb(" + k(r) + "," + k(g) + "," + k(b) + ")"; }
    function tick() { if (spin && !drag) { ry += 0.006; draw(); } raf = requestAnimationFrame(tick); }
    canvas.style.touchAction = "pan-y"; canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; spin = false; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => { if (!drag) return; ry += (e.clientX - drag.x) * 0.012; rx += (e.clientY - drag.y) * 0.012; drag = { x: e.clientX, y: e.clientY }; draw(); });
    canvas.addEventListener("pointerup", () => { drag = null; });
    canvas.addEventListener("pointercancel", () => { drag = null; });
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) spin = false;
    const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(tick); } else { cancelAnimationFrame(raf); raf = 0; } }); }) : null;
    if (io) io.observe(canvas); else raf = requestAnimationFrame(tick);
    draw(); window.addEventListener("resize", draw);
    return { draw, toggleH() { showH = !showH; draw(); return showH; }, toggleSpin() { spin = !spin; return spin; }, set(a, b) { rx = a; ry = b; draw(); } };
  }
  window.RelishMol = { parseSdf, parsePdb, view, load(canvas, text, kind, opt) { return view(canvas, kind === "pdb" ? parsePdb(text) : parseSdf(text), opt); } };
})();
