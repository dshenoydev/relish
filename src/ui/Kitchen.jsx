// Line tools: Salt, Season, Mix, Batch. Each does a real job on one line of an article (see kitchen/tools.js).
//   Wide screens: a slim strip beside the text (icon + word, collapses and remembers). With a mouse: pause on a line and
//   a small handle appears in the margin. Phone: press and hold selects as usual, then a small bar sits just BELOW the
//   selection (the phone's own copy menu stays untouched). Keyboard: Alt+K on the line you are in, or arm a tool and
//   press Enter on a line. One bar at a time; Esc, scrolling or a tap elsewhere closes it.
// Nothing here blocks normal selection, scrolling or tapping a term; nothing is sent anywhere. Pages marked quiet get
// only Batch, and no animation.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PixelIcon from "./PixelIcon.jsx";
import SourceButton from "../sources/SourceButton.jsx";
import { add as addInsight } from "../insights/store.js";
import { isStill } from "./still.js";
import { TOOLS, EXPLAIN, stepOf, saltOf, simplerOf, canSeason, hasSeasonFood, seasonOf, loadTaste, saveTaste, termsIn, mixOf, mixTerms, loadBatch, addBatch, dropBatch, clearBatch, batchId, doable, addWeek } from "./kitchen/tools.js";
import "./kitchen.css";

const LINE = ".ar2-secs .ar2-text > p[data-g]";
const SKIP = "a, button, summary, input, select, textarea, label, [data-no-gloss], .ks-note, .ks-bar";
const SEEN = "relish.kitchen.seen", SIDE = "relish.kitchen.side";
const calm = () => isStill() || (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
const fine = () => typeof matchMedia !== "undefined" && matchMedia("(hover: hover) and (pointer: fine)").matches;
const wide = () => typeof matchMedia !== "undefined" && matchMedia("(min-width: 1100px)").matches;
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

const dataCache = {};
const loadData = (k) => (dataCache[k] ||= (k === "mix" ? import("./kitchen/mix.json") : import("./kitchen/season.json")).then((m) => m.default).catch(() => null));
const easyFiles = import.meta.glob("../articles/voices/*.json");
const loadEasy = (slug) => { const f = easyFiles[`../articles/voices/${slug}.json`]; return f ? f().then((m) => (m.default || m).voices?.easy || null).catch(() => null) : Promise.resolve(null); };

const lineOf = (n) => { const el = n && (n.nodeType === 3 ? n.parentElement : n); return el?.closest ? el.closest(LINE) : null; };
const inSkip = (n) => { const el = n && (n.nodeType === 3 ? n.parentElement : n); return !!el?.closest?.(SKIP); };

/** The sentence of `text` that holds character offset `at`. */
function sentenceAt(text, at) {
  const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
  let pos = 0; for (const s of parts) { if (at < pos + s.length) return s.trim(); pos += s.length; }
  return text.trim();
}
function grains(kind, x, y, host) {
  if (calm() || !host) return;
  const C = kind === "salt" ? ["#ffffff", "#f1efe8", "#dcd8cc"] : ["#d9483b", "#f4c542", "#5fae4a", "#c45a14"];
  for (let i = 0; i < 14; i++) {
    const g = document.createElement("i"); g.className = "ks-grain";
    g.style.cssText = `left:${x + (Math.random() - .5) * 80}px;top:${y - 18 + Math.random() * 10}px;background:${C[i % C.length]};--dx:${(Math.random() - .5) * 26}px;--dy:${30 + Math.random() * 36}px;animation-delay:${i * 16}ms`;
    host.appendChild(g); setTimeout(() => g.remove(), 1000);
  }
}

/* ---- the little "i" card: one sentence, a two-second demo, and why it is named that ---- */
function Explain({ tool, onClose }) {
  const e = EXPLAIN[tool], t = TOOLS.find((x) => x.id === tool);
  return (
    <div className="ks-ex" role="group" aria-label={`What ${t.label} does`}>
      <p className="ks-ex-what"><b>{t.label}.</b> {e.what}</p>
      <p className="ks-ex-demo" aria-hidden="true">{e.sample[0]}<mark className="ks-ex-mark">{e.sample[1]}</mark>{e.sample[2]}</p>
      <p className="ks-ex-after">{e.after}</p>
      <p className="ks-ex-why"><i>Why the name?</i> {e.why}</p>
      {onClose && <button type="button" className="ks-ghost" onClick={onClose}>Got it</button>}
    </div>
  );
}
const InfoBtn = ({ tool, on, set }) => (
  <button type="button" className="ks-i" aria-expanded={on} aria-label={`What ${TOOLS.find((x) => x.id === tool).label} does`} onPointerDown={(e) => e.preventDefault()} onClick={(e) => { e.stopPropagation(); set(on ? null : tool); }}>i</button>
);

const Hi = ({ s, m }) => { const i = s.toLowerCase().indexOf(m.toLowerCase()); return i < 0 ? s : <>{s.slice(0, i)}<mark className="ks-ex-mark">{s.slice(i, i + m.length)}</mark>{s.slice(i + m.length)}</>; };
/* ---- the card that opens under a line ---- */
function Note({ n, a, quiet, close, taste, setTaste, S, M, easy, flash }) {
  const step = stepOf(a, n.g), text = n.el.innerText.trim();
  const [simple, setSimple] = useState(false);
  const [mixPick, setMixPick] = useState(null);
  const done = (msg) => <p className="ks-ok" role="status">{msg}</p>;
  let body = null;
  if (n.tool === "salt") {
    const s = saltOf(step), sim = simplerOf(easy, n.g, step?.text || text);
    body = (<>
      <p className="ks-lbl">Salt: the key point</p>
      <p className="ks-big">{simple && sim ? sim : <Hi s={s.point} m={s.mark} />}</p>
      <p className="ks-row2">
        {sim ? <button type="button" className="ks-ghost" onClick={() => setSimple(!simple)}>{simple ? "Back to the key point" : "Simpler"}</button> : <span className="ks-small">That is already as simple as we have it.</span>}
      </p>
      <p className="ks-small">Same facts, fewer words. Nothing is added or changed.</p>
    </>);
  } else if (n.tool === "season") {
    const r = S ? seasonOf(S, text, taste) : null;
    const ask = !taste.set;
    body = (<>
      <p className="ks-lbl">Season: in your kitchen</p>
      {ask && <Taste S={S} taste={taste} onDone={(t) => { saveTaste(t); setTaste({ ...t, set: true }); }} />}
      {!ask && r && r.dishes.length > 0 && (<ul className="ks-dishes">{r.dishes.map((d) => (
        <li key={d.id}><b>{d.name}</b><span className="ks-small"> · {d.minutes} min · uses {d.food}</span>{d.href && <> <a className="ks-link" href={d.href}>See the recipe</a></>}</li>))}</ul>)}
      {!ask && r && r.dishes.length === 0 && <p>We have no dish with {r.foods[0]} for the cuisines you picked yet.</p>}
      {!ask && <p className="ks-row2"><button type="button" className="ks-ghost" onClick={() => setTaste({ ...taste, set: false })}>Change my tastes</button></p>}
      <p className="ks-small">The advice stays the same; these are Relish's own recipes. Foods you leave out never appear.</p>
    </>);
  } else if (n.tool === "mix") {
    const other = n.other;
    const res = other ? mixOf(M, other.text, text) : (mixPick && M ? mixTerms(M, mixPick[0], mixPick[1]) : null);
    body = (<>
      <p className="ks-lbl">Mix{other ? " with the line you picked" : ""}</p>
      {other && <p className="ks-q">“{other.text.length > 120 ? other.text.slice(0, 118) + "…" : other.text}”</p>}
      {res?.link ? (<>
        <p className="ks-big"><b>{res.a.name}</b> + <b>{res.b.name}</b></p>
        <p className="ks-small">A sourced line on this site that names both:</p>
        <p>{res.link.text}</p>
        <p className="ks-row2"><SourceButton className="ks-src" src={res.link.src} rest={res.link.text}>Source: {res.link.src.title || "open"}</SourceButton> <a className="ks-link" href={`/articles/${res.link.slug}`}>From this article</a></p>
      </>) : <p className="ks-big">We don't have a sourced link between these.</p>}
      <p className="ks-small">Shown only when a sourced line on this site names both. We do not guess at links.</p>
    </>);
  } else if (n.tool === "batch") {
    const can = doable(text) && !quiet;
    body = (<>
      {done(n.again ? "Already in your batch." : "Kept. It opens back at this line.")}
      {can && <p className="ks-row2"><button type="button" className="ks-ghost" onClick={() => { addWeek({ id: batchId(a.slug, n.g), slug: a.slug, g: n.g, text: n.sentence || text, title: a.title }); flash("Added to your week."); }}>Add to my week</button></p>}
    </>);
  }
  return (
    <div className="ks-note" role="region" aria-label={`${TOOLS.find((x) => x.id === n.tool).label} result`} data-tool={n.tool}>
      {body}
      {n.explain && <Explain tool={n.tool} onClose={() => { n.explain = false; close(true); }} />}
      <button type="button" className="ks-x" onClick={() => close()}>Close</button>
    </div>
  );
}
function Taste({ S, taste, onDone }) {
  const [c, setC] = useState(taste.cuisines), [o, setO] = useState(taste.out);
  const tg = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const OUT = ["peanut", "tree nut", "dairy", "egg", "gluten", "soy", "fish", "shellfish", "sesame", "pork", "beef"];
  return (
    <div className="ks-taste">
      <p className="ks-small">Two quick taps, kept on this device only.</p>
      <p className="ks-lbl2">Cuisines you cook</p>
      <div className="ks-chips">{(S?.cuisines || []).map((x) => <button key={x.id} type="button" aria-pressed={c.includes(x.id)} onClick={() => tg(c, setC, x.id)}>{x.label}</button>)}</div>
      <p className="ks-lbl2">Foods to leave out</p>
      <div className="ks-chips">{OUT.map((x) => <button key={x} type="button" aria-pressed={o.includes(x)} onClick={() => tg(o, setO, x)}>{x}</button>)}</div>
      <button type="button" className="ks-go" onClick={() => onDone({ cuisines: c, out: o })}>Show me</button>
    </div>
  );
}

export default function KitchenTools({ a }) {
  const quiet = !!a?.sensitive || (a?.tags || []).some((t) => /eating-disorder|binge|arfid|crisis|grief|recovery|body-image/i.test(t));
  const [bar, setBar] = useState(null);          // { el, g, x, y, sentence, from }
  const [offer, setOffer] = useState([]);
  const [note, setNote] = useState(null);        // { el, g, tool, explain, other, sentence }
  const [armed, setArmed] = useState(null);
  const [mixA, setMixA] = useState(null);
  const [info, setInfo] = useState(null);
  const [handle, setHandle] = useState(null);    // { el, x, y }
  const [side, setSide] = useState(() => lsGet(SIDE, true));
  const [taste, setTaste] = useState(loadTaste);
  const [data, setData] = useState({ S: null, M: null, easy: null });
  const [batch, setBatch] = useState(loadBatch);
  const [msg, setMsg] = useState("");
  const [isWide, setIsWide] = useState(wide);
  const layer = useRef(null), host = useRef(null), hov = useRef({}), noteRef = useRef(note);
  noteRef.current = note;
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2600); };
  const tools = quiet ? TOOLS.filter((t) => t.id === "batch") : TOOLS;

  useEffect(() => { const q = matchMedia("(min-width: 1100px)"), f = () => setIsWide(q.matches); q.addEventListener("change", f); return () => q.removeEventListener("change", f); }, []);
  useEffect(() => { const s = () => setBatch(loadBatch()); window.addEventListener("relish-batch", s); return () => window.removeEventListener("relish-batch", s); }, []);
  useEffect(() => { if (a && !quiet) { loadData("mix").then((M) => setData((d) => ({ ...d, M }))); loadData("season").then((S) => setData((d) => ({ ...d, S }))); loadEasy(a?.slug).then((easy) => setData((d) => ({ ...d, easy }))); } }, [a?.slug, quiet]);

  /* the card under a line lives in a node placed right after it */
  useEffect(() => {
    if (!note) { host.current?.remove(); host.current = null; return undefined; }
    if (!note.el.isConnected) { setNote(null); return undefined; }
    host.current?.remove();
    const h = document.createElement("div"); h.className = "ks-host"; note.el.after(h); host.current = h;
    note.el.setAttribute("data-ks-on", note.tool);
    setNote((n) => (n ? { ...n, ready: true } : n));
    return () => { h.remove(); host.current = null; note.el.removeAttribute("data-ks-on"); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.el, note?.tool, note?.g]);
  useEffect(() => () => host.current?.remove(), []);

  const offered = useCallback((el, g) => {
    const text = el.innerText.trim(), step = stepOf(a, g), list = [];
    if (!quiet) {
      if (saltOf(step)) list.push("salt");
      if (canSeason(step, text) && hasSeasonFood(data.S, text)) list.push("season");
      if (termsIn(data.M, text).length || mixA) list.push("mix");
    }
    list.push("batch");
    return list;
  }, [a, quiet, data, mixA]);

  const openBar = useCallback((el, x, y, sentence, from) => {
    const g = el.getAttribute("data-g");
    setHandle(null); setNote(null);
    setOffer(offered(el, g)); setBar({ el, g, x, y, sentence, from }); setInfo(null);
  }, [offered]);
  const closeBar = useCallback(() => { setBar(null); setInfo(null); }, []);

  /* run a tool on a line */
  const run = useCallback((tool, el, g, sentence) => {
    const text = el.innerText.trim();
    const seen = lsGet(SEEN, []); const first = !seen.includes(tool);
    if (first) lsSet(SEEN, [...seen, tool]);
    const r = el.getBoundingClientRect();
    if (tool === "mix" && !mixA) { setMixA({ el, g, text: sentence || text }); closeBar(); setNote(first ? { el, g, tool: "mix", explain: true, pending: true } : null); return; }
    if (tool === "batch") {
      const id = batchId(a.slug, g, sentence);
      const fresh = addBatch({ id, slug: a.slug, g, text: sentence || text, title: a.title });
      if (fresh && !a.sensitive) addInsight({ id, kind: "line", ref: `${a.slug}#ln-${g}`, title: (sentence || text).slice(0, 90), text: sentence || text });
      closeBar(); setNote({ el, g, tool, explain: first, again: !fresh, sentence }); return;
    }
    if (!calm() && !quiet) {
      if (tool === "salt" || tool === "season") grains(tool, r.left + r.width / 2, r.top, layer.current);
      if (tool === "mix") { el.classList.remove("ks-stir"); void el.offsetWidth; el.classList.add("ks-stir"); setTimeout(() => el.classList.remove("ks-stir"), 700); }
    }
    const other = tool === "mix" && mixA ? mixA : null;
    if (other) setMixA(null);
    closeBar(); setNote({ el, g, tool, explain: first, other });
  }, [a, mixA, quiet, closeBar]);

  /* close on Esc, scroll and taps elsewhere */
  useEffect(() => {
    if (!bar && !handle) return undefined;
    let y0 = window.scrollY;
    const esc = (e) => { if (e.key === "Escape") { closeBar(); setHandle(null); } };
    const sc = () => { if (Math.abs(window.scrollY - y0) > 40) { closeBar(); setHandle(null); } };
    const dn = (e) => { if (!e.target.closest?.(".ks-bar, .ks-handle, .ks-note")) { if (bar?.from !== "select" || !lineOf(e.target)) closeBar(); } };
    document.addEventListener("keydown", esc); window.addEventListener("scroll", sc, { passive: true }); document.addEventListener("pointerdown", dn);
    return () => { document.removeEventListener("keydown", esc); window.removeEventListener("scroll", sc); document.removeEventListener("pointerdown", dn); };
  }, [bar, handle, closeBar]);
  useEffect(() => {
    if (!note) return undefined;
    const esc = (e) => { if (e.key === "Escape") setNote(null); };
    document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);
  }, [note]);

  /* mouse: pause on a line and a handle appears in the margin */
  useEffect(() => {
    if (!fine()) return undefined;
    const st = hov.current;
    const move = (e) => {
      const el = lineOf(e.target);
      if (e.target.closest?.(".ks-handle, .ks-bar")) { clearTimeout(st.hide); return; }
      if (el === st.el) { clearTimeout(st.hide); return; }
      clearTimeout(st.t); st.el = el;
      if (!el) { clearTimeout(st.hide); st.hide = setTimeout(() => setHandle(null), 450); return; }
      st.t = setTimeout(() => {
        if (document.body.hasAttribute("data-gd-on")) return;
        const r = el.getBoundingClientRect();
        if (r.left < 44) return;                                  // no margin: the strip or Alt+K does it
        setHandle({ el, x: r.left - 38, y: r.top + 2 });
      }, 380);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => { document.removeEventListener("pointermove", move); clearTimeout(st.t); clearTimeout(st.hide); };
  }, []);

  /* touch: press and hold selects as usual; our bar sits just below the selection */
  useEffect(() => {
    if (typeof matchMedia === "undefined" || fine()) return undefined;
    let t = 0;
    const onSel = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const s = getSelection();
        if (!s || s.isCollapsed || !s.rangeCount || !String(s).trim()) { setBar((b) => (b?.from === "select" ? null : b)); return; }
        const el = lineOf(s.anchorNode); if (!el || inSkip(s.anchorNode) || lineOf(s.focusNode) !== el) return;
        const rects = s.getRangeAt(0).getClientRects(); const last = rects[rects.length - 1]; if (!last) return;
        const sentence = sentenceAt(el.innerText, Math.max(0, el.innerText.indexOf(String(s).trim().slice(0, 20))));
        const vh = window.innerHeight, y = Math.min(last.bottom + 38, vh - 70);
        setHandle(null); setNote(null);
        setOffer(offered(el, el.getAttribute("data-g"))); setBar({ el, g: el.getAttribute("data-g"), x: Math.min(Math.max(last.right - 120, 8), window.innerWidth - 8), y, sentence, from: "select" });
      }, 320);
    };
    document.addEventListener("selectionchange", onSel);
    return () => { document.removeEventListener("selectionchange", onSel); clearTimeout(t); };
  }, [offered]);

  /* keyboard: Alt+K on the line you are in; an armed tool applies on Enter or a click */
  useEffect(() => {
    const key = (e) => {
      if (e.altKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        let el = lineOf(document.activeElement) || lineOf(getSelection()?.anchorNode);
        if (!el) { const mid = window.innerHeight * 0.45; el = [...document.querySelectorAll(LINE)].find((p) => { const r = p.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; }) || null; }
        if (!el) return;
        const r = el.getBoundingClientRect(); openBar(el, Math.max(8, r.left), Math.min(r.bottom + 6, window.innerHeight - 70), null, "key");
      }
    };
    document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key);
  }, [openBar]);
  useEffect(() => {
    if (!armed) return undefined;
    const lines = [...document.querySelectorAll(LINE)]; lines.forEach((p) => p.setAttribute("tabindex", "0"));
    document.documentElement.setAttribute("data-ks-armed", armed);
    const act = (e) => {
      if (e.type === "keydown" && e.key !== "Enter") return;
      const el = lineOf(e.target); if (!el || inSkip(e.target)) return;
      const g = el.getAttribute("data-g"); if (!offered(el, g).includes(armed)) { flash("This tool has nothing to do with that line."); return; }
      run(armed, el, g, null);
    };
    document.addEventListener("click", act); document.addEventListener("keydown", act);
    return () => { lines.forEach((p) => p.removeAttribute("tabindex")); document.documentElement.removeAttribute("data-ks-armed"); document.removeEventListener("click", act); document.removeEventListener("keydown", act); };
  }, [armed, run, offered]);
  useEffect(() => { const f = (e) => { const d = e.detail || {}; if (d.arm) setArmed(d.arm); if (d.info) setInfo(d.info); }; window.addEventListener("relish-kitchen", f); return () => window.removeEventListener("relish-kitchen", f); }, []);

  /* open back at a kept line */
  useEffect(() => {
    const m = /^#ln-(s\d+\.\d+)$/.exec(window.location.hash); if (!m) return undefined;
    let tries = 0;
    const t = setInterval(() => {
      const p = document.querySelector(`${LINE.replace(".ar2-secs ", ".ar2-secs ")}[data-g="${m[1]}"]`);
      if (p || ++tries > 20) {
        clearInterval(t); if (!p) return;
        let f = p.closest("details"); while (f) { f.open = true; f = f.parentElement?.closest("details"); }
        p.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
        p.setAttribute("data-ks-back", ""); setTimeout(() => p.removeAttribute("data-ks-back"), 2600);
      }
    }, 200);
    return () => clearInterval(t);
  }, [a?.slug]);

  const pos = useMemo(() => {
    if (!bar) return null;
    const w = Math.min(window.innerWidth - 16, 300);
    return { left: Math.max(8, Math.min(bar.x, window.innerWidth - w - 8)), top: bar.y, width: w };
  }, [bar]);

  const copy = async () => { try { await navigator.clipboard.writeText(batch.map((x) => "- " + x.text).join("\n")); flash("Copied your batch."); } catch { flash("Your browser would not let us copy."); } };

  return (
    <>
      <div ref={layer} className="ks-layer" aria-hidden="true" />
      {isWide && (
        <aside className={"ks-side" + (side ? "" : " is-shut")} aria-label="Line tools" data-no-gloss>
          <button type="button" className="ks-fold" aria-expanded={side} onClick={() => { setSide(!side); lsSet(SIDE, !side); }}>
            <PixelIcon name="tiffin" size={22} /><span>{side ? "Tools" : "Open tools"}</span>
          </button>
          {side && tools.map((x) => (
            <div key={x.id} className="ks-srow">
              <button type="button" className="ks-tool" aria-pressed={armed === x.id} onClick={() => setArmed(armed === x.id ? null : x.id)}><PixelIcon name={x.icon} size={26} /><span>{x.label}</span></button>
              <InfoBtn tool={x.id} on={info === x.id} set={setInfo} />
            </div>
          ))}
          {side && info && <Explain tool={info} onClose={() => setInfo(null)} />}
          {side && <p className="ks-hint" aria-live="polite">{armed ? `${TOOLS.find((x) => x.id === armed).label} is on: click a line. Click it again to put it down.` : "Pick a tool, then click a line. Or pause on a line."}</p>}
          {side && batch.length > 0 && <p className="ks-batch"><b>Batch: {batch.length}</b> <button type="button" onClick={copy}>Copy</button> <button type="button" onClick={() => { clearBatch(); }}>Empty</button></p>}
          {msg && <p className="ks-hint" role="status">{msg}</p>}
        </aside>
      )}
      {!isWide && msg && <p className="ks-toast" role="status">{msg}</p>}
      {mixA && <p className="ks-mixbar" role="status">Mix: now choose a second line. <button type="button" onClick={() => setMixA(null)}>Cancel</button></p>}
      {handle && handle.el.isConnected && !bar && (
        <button type="button" className="ks-handle" style={{ left: handle.x, top: handle.y }} aria-label="Line tools for this line" onPointerEnter={() => clearTimeout(hov.current.hide)}
          onClick={() => { const r = handle.el.getBoundingClientRect(); openBar(handle.el, Math.max(8, r.left - 4), r.top + 40 > window.innerHeight - 90 ? r.top - 56 : r.top + 36, null, "hover"); }}>
          <PixelIcon name="spoon" size={22} />
        </button>
      )}
      {bar && pos && (
        <div className="ks-bar" role="toolbar" aria-label="Line tools" style={pos} data-no-gloss onPointerDown={(e) => { if (!e.target.closest(".ks-ex")) e.preventDefault(); }}>
          {TOOLS.filter((t) => offer.includes(t.id)).map((t) => (
            <span key={t.id} className="ks-bit">
              <button type="button" className="ks-bt" onClick={() => run(t.id, bar.el, bar.g, bar.sentence)}><PixelIcon name={t.icon} size={22} /><span>{t.id === "mix" && mixA ? "Mix with this" : t.label}</span></button>
              {!quiet && <InfoBtn tool={t.id} on={info === t.id} set={setInfo} />}
            </span>
          ))}
          {info && <Explain tool={info} onClose={() => setInfo(null)} />}
        </div>
      )}
      {note && note.pending && host.current && createPortal(<div className="ks-note"><Explain tool="mix" onClose={() => setNote(null)} /><p className="ks-ok" role="status">Line kept for mixing. Choose a second line.</p></div>, host.current)}
      {note && !note.pending && host.current && createPortal(<Note n={note} a={a} quiet={quiet} close={(keep) => (keep ? setNote({ ...note, explain: false }) : setNote(null))} taste={taste} setTaste={setTaste} S={data.S} M={data.M} easy={data.easy} flash={flash} />, host.current)}
    </>
  );
}
