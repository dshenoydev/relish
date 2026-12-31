// /plate/scan — photograph a plate, name the foods, estimate the amounts, then carry them to Build your plate
// (docs/plate-scan.md). Rules: the photo stays on the device and is never stored; nothing is trusted until the reader
// says yes to it; every amount is a range; no targets, scores or day totals; numbers can be hidden.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopBar from "../../ui/TopBar.jsx";
import { PageHead } from "../../ui/Fold.jsx";
import SiteFooter from "../../ui/SiteFooter.jsx";
import safety from "../../content/safety.json";
import { food as foodOf, loadStore, saveStore, spotFor, uid } from "../build/lib.js";
import { searchWorld, ensureFoods } from "../build/world.js";
import { loadPrefs } from "../meals/store.js";
import { barred, unchecked } from "../meals/rules.js";
import { DISHES, byId } from "./dishes.js";
import { PLATES, MACROS, HAND_ERR, SPREAD_ERR, PIECE_ERR, estimate, spreadGrams, rangeOf, round5, macroRange, toAmount } from "./estimate.js";
import { loadRecogniser, guess, suggest, cropCanvas, MODEL_MB, REGIONS } from "./recognise.js";
import { SERVER_ON, SERVER_CONSENT, askServer } from "./server.js";
import "./scan.css";

const NUMBERS_KEY = "relish-scan-numbers";
const RUNTIME_MB = 15;   // the program that runs the model
const GROUPS = { grain: "Grains and starches", pulse: "Beans and lentils", protein: "Eggs, meat and fish", dairy: "Dairy", veg: "Vegetables", fruit: "Fruit", nut: "Nuts and seeds", fat: "Fats", extra: "Mixed dishes and extras" };
const MAX_SIDE = 1280;
// what a photo cannot see, one spoon at a time (spoon weights from the food table)
const HIDDEN = [["ghee", "1 tsp ghee"], ["olive-oil", "1 tsp oil"], ["sugar", "1 tsp sugar"]].map(([k, label]) => {
  const f = foodOf(k);
  return [k, label, Math.round((f?.ml || 0.9) * 4.93)];
});

async function toCanvas(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);   // redrawing also drops the file's location data
  bmp.close?.();
  return c;
}

// A food chosen by name that is not on the scanner's own list: count it by its table piece, else treat it as a spread.
function dishFor(f) {
  const known = DISHES.find((d) => d.k === f.k);
  if (known) return known;
  const piece = f.p.find(([l]) => /^(piece|medium|item|serving|slice)/.test(l));
  return { id: "k:" + f.k, name: f.name, k: f.k, ...(piece ? { piece: piece[1], max: 10 } : { depth: 2 }) };
}

export default function ScanPage() {
  const [method, setMethod] = useState("device");
  const [photo, setPhoto] = useState(null);           // { canvas, url, w, h }
  const [plateType, setPlateType] = useState("dinner");
  const [ring, setRing] = useState(null);             // the plate's outline { x, y, r } in photo pixels
  const [items, setItems] = useState([]);
  const [model, setModel] = useState({ state: "off", note: "" });
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [consent, setConsent] = useState(false);
  const [numbers, setNumbersState] = useState(() => { try { return localStorage.getItem(NUMBERS_KEY) !== "off"; } catch { return true; } });
  const setNumbers = (v) => { setNumbersState(v); try { localStorage.setItem(NUMBERS_KEY, v ? "on" : "off"); } catch { /* blocked */ } };
  const svg = useRef(null);
  const drag = useRef(null);
  const shot = useRef(0);            // which photo we are on: late answers about an earlier one are dropped
  const looking = useRef(-1);        // the photo a whole-plate guess is running on
  const added = useRef(0);
  const nav = useNavigate();
  const plateCm = PLATES.find((p) => p.id === plateType).cm;

  useEffect(() => () => { if (photo?.url) URL.revokeObjectURL(photo.url); }, [photo]);

  const ready = useCallback(async () => {
    setModel({ state: "loading", note: "Getting the picture model…" });
    try {
      const info = await loadRecogniser((pct) => setModel({ state: "loading", note: `Getting the picture model: ${pct}%` }));
      setModel({ state: "ready", note: info.device === "webgpu" ? "Running on this device's graphics chip." : "Running on this device." });
      return true;
    } catch (e) {
      console.warn("scan: model did not load", e);
      setModel({ state: "failed", note: "The picture model could not load here. Tap each food and pick its name yourself." });
      return false;
    }
  }, []);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMsg("");
    try {
      const canvas = await toCanvas(file);
      const url = canvas.toDataURL("image/jpeg", 0.85);
      setPhoto({ canvas, url, w: canvas.width, h: canvas.height });
      setRing({ x: canvas.width / 2, y: canvas.height / 2, r: Math.min(canvas.width, canvas.height) * 0.46 });
      setItems([]);
      shot.current += 1; added.current = 0; setBusy("");
      if (method === "device" && model.state === "off") ready();
    } catch { setMsg("That picture could not be opened. Try a JPEG or PNG photo."); }
  };

  const makeItem = (dish, at, guesses, by) => {
    const f = foodOf(dish.k);
    const est = estimate(dish, f, at.r, ring.r, plateCm);
    return { id: uid(), dish, k: dish.k, ...at, ...est, guesses, ok: false, hand: false, from: by };
  };

  // ask the model what one marked spot might be
  const lookAt = async (id, at) => {
    const mine = shot.current;
    if (looking.current !== mine) setBusy("Looking…");
    try {
      if (model.state !== "ready" && !(await ready())) return;
      const hits = await guess(cropCanvas(photo.canvas, at.x, at.y, at.r));
      await ensureFoods(hits.map((h) => byId.get(h.id)?.k).filter(Boolean));
      if (mine === shot.current) setItems((list) => list.map((it) => (it.id === id && !it.dish ? { ...it, guesses: hits } : it)));
    } catch (e) { console.warn("scan: guess failed", e); if (mine === shot.current) setMsg("The model could not look at that spot. Pick the name yourself."); }
    finally { if (mine === shot.current && looking.current !== mine) setBusy(""); }
  };

  // add a food at a point of the photo
  const addAt = (x, y) => {
    const at = { x, y, r: ring.r * 0.33 };
    const blank = { ...makeItem(byId.get("rice"), at, [], "tap"), dish: null, k: null };
    setItems((list) => [...list, blank]);
    if (method === "device" && model.state !== "failed") lookAt(blank.id, at);
  };
  // the button has no tap point, so each new food starts at a different place on the plate
  const addButton = () => {
    const [dx, dy] = REGIONS[added.current++ % REGIONS.length];
    addAt(ring.x + dx * ring.r, ring.y + dy * ring.r);
  };

  const addHidden = (k, label, grams) => setItems((list) => [...list, { id: uid(), dish: { id: "k:" + k, name: label.replace("1 tsp ", "") + " (added by you)", k, depth: 1 }, k, grams, count: null, err: HAND_ERR, ok: true, hand: true, guesses: [], unseen: true }]);

  const runSuggest = async () => {
    const mine = shot.current;
    looking.current = mine;
    setBusy("Looking over the plate…");
    setMsg("");
    try {
      if (model.state !== "ready" && !(await ready())) return;
      const found = await suggest(photo.canvas, ring, (done, of) => { if (mine === shot.current) setBusy(`Looking over the plate: ${done} of ${of}`); });
      await ensureFoods(found.flatMap((s) => s.guesses.map((h) => byId.get(h.id)?.k)).filter(Boolean));
      if (mine !== shot.current) return;
      setItems((list) => [...list, ...found.filter((s) => !list.some((it) => !it.unseen && Math.hypot(it.x - s.x, it.y - s.y) < it.r))
        .map((s) => ({ ...makeItem(byId.get("rice"), s, s.guesses, "suggest"), dish: null, k: null }))]);
      if (!found.length) setMsg("Nothing stood out. Tap each food on the photo instead.");
    } catch (e) { console.warn("scan: suggest failed", e); if (mine === shot.current) setMsg("The model could not look at the photo. Tap each food instead."); }
    finally { if (looking.current === mine) looking.current = -1; if (mine === shot.current) setBusy(""); }
  };

  const runServer = async () => {
    const mine = shot.current;
    setBusy("Asking the online model…");
    try {
      const found = await askServer(photo.canvas);
      await ensureFoods(found.map((s) => byId.get(s.id)?.k).filter(Boolean));
      if (mine !== shot.current) return;
      setItems(found.filter((s) => byId.get(s.id)).map((s) => makeItem(byId.get(s.id), { x: s.x * photo.w, y: s.y * photo.h, r: s.r * photo.w }, [], "server")));
    } catch { if (mine === shot.current) setMsg("The online model did not answer. Use the on-device way or type the foods."); }
    finally { if (mine === shot.current) setBusy(""); }
  };

  const patch = (id, fn) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...fn(it) } : it)));
  const choose = (id, dish) => patch(id, (it) => {
    const est = estimate(dish, foodOf(dish.k), it.r, ring.r, plateCm);
    return { dish, k: dish.k, ...est, ok: true, hand: false };
  });
  const resize = (id, r) => patch(id, (it) => (it.dish && !it.dish.piece && !it.hand ? { r, grams: round5(spreadGrams(it.dish, foodOf(it.k), r, ring.r, plateCm)) } : { r }));
  // a different plate size changes every amount that came from the photo
  useEffect(() => {
    if (!ring) return;
    setItems((list) => list.map((it) => (it.dish && !it.dish.piece && !it.hand ? { ...it, grams: round5(spreadGrams(it.dish, foodOf(it.k), it.r, ring.r, plateCm)) } : it)));
  }, [plateCm, ring?.r]);   // eslint-disable-line react-hooks/exhaustive-deps

  const bindSvg = useCallback((node) => {
    svg.current = node;
    node?.addEventListener("touchstart", (e) => { if (e.target.getAttribute("data-id")) e.preventDefault(); }, { passive: false });
  }, []);

  // keyboard: arrow keys move the focused ring
  const keys = (e) => {
    const id = e.target.getAttribute("data-id");
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!id || !step) return;
    e.preventDefault();
    const dx = (step[0] * photo.w) / 40, dy = (step[1] * photo.w) / 40;
    if (id === "plate") setRing((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));
    else patch(id, (it) => ({ x: it.x + dx, y: it.y + dy }));
  };

  const point = (e) => {
    const box = svg.current.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * photo.w, y: ((e.clientY - box.top) / box.height) * photo.h };
  };
  const down = (e) => {
    const id = e.target.getAttribute("data-id");
    const p = point(e);
    drag.current = { id, start: p, at: p, moved: false };
    if (id) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d?.id) return;
    const p = point(e), dx = p.x - d.at.x, dy = p.y - d.at.y;
    if (Math.hypot(p.x - d.start.x, p.y - d.start.y) > photo.w / 80) d.moved = true;
    d.at = p;
    if (d.id === "plate") setRing((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));
    else patch(d.id, (it) => ({ x: it.x + dx, y: it.y + dy }));
  };
  const up = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    const p = point(e);
    if (Math.hypot(p.x - d.start.x, p.y - d.start.y) > photo.w / 40) return;   // that was a scroll, not a tap
    if (d.id && d.id !== "plate") document.getElementById("sc-item-" + d.id)?.scrollIntoView({ block: "center" });
    else addAt(p.x, p.y);
  };

  const sure = items.filter((it) => it.ok && it.dish);
  const totals = useMemo(() => macroRange(sure), [sure]);
  const groups = [...new Set(sure.map((it) => GROUPS[foodOf(it.k)?.g]).filter(Boolean))];
  const prefs = loadPrefs().out;
  const leftOut = sure.filter((it) => barred({ ing: [[it.k, 1]] }, prefs)).map((it) => foodOf(it.k)?.name);
  const notChecked = prefs?.allergens?.length ? sure.filter((it) => unchecked(it.k)).map((it) => foodOf(it.k)?.name) : [];

  const fill = () => {
    const store = loadStore();
    const draft = store.draft || { id: uid(), name: "", serves: 1, items: [] };
    const list = [...draft.items];
    for (const it of sure) {
      const amount = toAmount(it.k, it);
      list.push({ id: uid(), ...amount, ...spotFor(list, foodOf(it.k)) });
    }
    saveStore({ ...store, draft: { ...draft, items: list } });
    try {
      localStorage.setItem("relish-plate-mode", "one");
      if (!numbers) localStorage.setItem("relish-plate-energy", "off");
    } catch { /* blocked */ }
    nav("/plate/build");
  };

  const eds = safety.ed;
  const already = photo ? loadStore().draft?.items?.length || 0 : 0;
  return (
    <div className="rl-page sc-page">
      <TopBar here="/plate" />
      <PageHead icon="bowl" kicker={{ real: "Plate", cozy: "Plate" }} title={{ real: "Scan your plate", cozy: "Snap your plate!" }}
        lede={{ real: "A photo, a few taps, and your foods are on the plate. You check every one.", cozy: "Take a picture, check my guesses, done." }} />
      <main className="rl-wrap sc-main">
        <p className="sc-care">If tracking food is hard for you, you can skip this page. <a href="#sc-help">Help is here</a>.</p>
        <fieldset className="sc-ways">
          <legend>How do you want to do it?</legend>
          <label className={method === "device" ? "is-on" : ""}><input type="radio" name="sc-way" checked={method === "device"} onChange={() => setMethod("device")} />
            <span><b>On this phone</b> Your photo never leaves it. About {MODEL_MB + RUNTIME_MB} MB to fetch the first time; the model comes from Hugging Face, a model library, which sees that your device asked for it.</span></label>
          <label className={method === "server" ? "is-on" : ""}><input type="radio" name="sc-way" checked={method === "server"} disabled={!SERVER_ON} onChange={() => setMethod("server")} />
            <span><b>Online model</b> {SERVER_ON ? "Sends your photo to a model company." : "Not switched on. It would send your photo to a model company."}</span></label>
          <label><input type="radio" name="sc-way" checked={false} onChange={() => nav("/plate/build")} />
            <span><b>No camera</b> Type, say or tap your foods.</span></label>
        </fieldset>

        {method === "server" && !consent && (
          <div className="sc-consent" role="group" aria-label="Before your photo is sent">
            {SERVER_CONSENT.map((line) => <p key={line}>{line}</p>)}
            <button type="button" className="rl-btn" onClick={() => setConsent(true)}>Yes, send my photo</button>{" "}
            <button type="button" className="rl-btn is-ghost" onClick={() => setMethod("device")}>No, stay on this phone</button>
          </div>
        )}

        {(method === "device" || consent) && (<>
          <div className="sc-pick">
            <label className="rl-btn">Take a photo<input type="file" accept="image/*" capture="environment" onChange={pick} /></label>
            <label className="rl-btn is-ghost">Choose a photo<input type="file" accept="image/*" onChange={pick} /></label>
          </div>
          <p className="sc-small">Your phone asks for the camera only when you tap "Take a photo", to take that one picture. Relish does not store it.
            Shoot from above, with the whole plate in view.</p>
        </>)}

        {msg && <p className="sc-msg" role="status">{msg}</p>}

        {photo && (<>
          <div className="sc-row">
            <label>Plate size <select value={plateType} onChange={(e) => setPlateType(e.target.value)}>
              {PLATES.map((p) => <option key={p.id} value={p.id}>{p.label}, about {p.cm} cm</option>)}</select></label>
            <label>Fit the dashed ring to your plate <input type="range" min={Math.round(photo.w * 0.1)} max={Math.round(Math.max(photo.w, photo.h) * 0.75)}
              value={Math.round(ring.r)} onChange={(e) => setRing((c) => ({ ...c, r: +e.target.value }))} /></label>
          </div>
          <svg ref={bindSvg} className="sc-photo" viewBox={`0 0 ${photo.w} ${photo.h}`} role="group" aria-label="Your plate photo with a ring round the plate and one round each food" onKeyDown={keys}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
            <image href={photo.url} width={photo.w} height={photo.h} />
            <circle className="sc-plate" cx={ring.x} cy={ring.y} r={ring.r} strokeWidth={photo.w / 150} />
            <circle className="sc-grab" data-id="plate" tabIndex={0} aria-label="Plate ring. Arrow keys move it." cx={ring.x} cy={ring.y} r={ring.r} strokeWidth={photo.w / 14} />
            {items.map((it, i) => !it.unseen && (
              <g key={it.id} className={it.ok ? "sc-spot is-ok" : "sc-spot"}>
                <circle data-id={it.id} tabIndex={0} aria-label={`Ring ${i + 1}. Arrow keys move it.`} cx={it.x} cy={it.y} r={it.r} strokeWidth={photo.w / 150} />
                <text data-id={it.id} x={it.x} y={it.y} fontSize={photo.w / 18}>{i + 1}</text>
              </g>
            ))}
          </svg>
          <p className="sc-small">Tap each food on the photo. Drag a ring to move it, or select it and use the arrow keys.</p>
          <div className="sc-btns">
            {method === "device"
              ? <button type="button" className="rl-btn" onClick={runSuggest} disabled={!!busy}>{model.state === "failed" ? "Try the guess again" : "Guess the foods for me"}</button>
              : <button type="button" className="rl-btn" onClick={runServer} disabled={!!busy}>Ask the online model</button>}
            <button type="button" className="rl-btn is-ghost" onClick={addButton}>Add a food</button>
          </div>
          <div className="sc-chips" role="group" aria-label="Add what the photo cannot see">
            <span className="sc-small">The photo cannot see cooking fat or sugar. Add what you know went in:</span>
            {HIDDEN.map(([k, label, grams]) => <button type="button" key={k} onClick={() => addHidden(k, label, grams)}>+ {label}</button>)}
          </div>
          {(busy || model.note) && <p className="sc-small" role="status" aria-live="polite">{busy || model.note}</p>}

          <ol className="sc-items">
            {items.map((it, i) => (
              <Item key={it.id} n={i + 1} it={it} ring={ring} numbers={numbers} choose={choose} patch={patch} resize={resize}
                again={method === "device" && !busy ? () => lookAt(it.id, it) : null}
                remove={() => setItems((list) => list.filter((x) => x.id !== it.id))} />
            ))}
          </ol>

          {items.length > 0 && (
            <section className="sc-sum" aria-label="What is on this plate">
              <h2>On this plate</h2>
              <label className="sc-hide"><input type="checkbox" checked={!numbers} onChange={(e) => setNumbers(!e.target.checked)} /> Hide numbers</label>
              {!sure.length ? <p>Say yes to a food above and it appears here.</p> : (<>
                <p><b>Food groups:</b> {groups.join(", ")}.</p>
                {numbers && (
                  <dl className="sc-macros">
                    {MACROS.map(([k, label]) => (
                      <div key={k}><dt>{label}</dt><dd>{Math.round(totals[k].low)}–{Math.round(totals[k].high)} g{totals[k].complete ? "" : " (some foods have no value)"}</dd></div>
                    ))}
                  </dl>
                )}
              </>)}
              {leftOut.length > 0 && <p className="sc-warn" role="alert">You said to leave out: {[...new Set(leftOut)].join(", ")}. It is on this photo.</p>}
              {notChecked.length > 0 && <p className="sc-warn">Not checked for allergens: {[...new Set(notChecked)].join(", ")}.</p>}
              {already > 0 && <p className="sc-small">Your plate already has {already} food{already === 1 ? "" : "s"}; these are added to {already === 1 ? "it" : "them"}.</p>}
              {!numbers && <p className="sc-small">Energy is also switched off on Build your plate. It still shows each food's weight.</p>}
              <button type="button" className="rl-btn" onClick={fill} disabled={!sure.length}>Put {sure.length || "these"} on my plate</button>
              {items.length > sure.length && <p className="sc-small">{items.length - sure.length} not confirmed yet, so not counted.</p>}
              <p className="sc-small">Build your plate then shows fibre, iron, calcium and the other nutrients, each with its source.</p>
            </section>
          )}
        </>)}

        <section className="sc-truth" aria-label="What a photo cannot see">
          <h2>What a photo cannot see</h2>
          <p>Oil, ghee, butter, sugar and salt cooked into food. Anything under the top layer. Allergens inside a dish. How deep a bowl is.</p>
          <p>So every amount here is a range: from {Math.round(SPREAD_ERR[0] * 100)}% less to {Math.round(SPREAD_ERR[1] * 100)}% more when judged from the photo,{" "}
            {Math.round(PIECE_ERR[0] * 100)}% less to {Math.round(PIECE_ERR[1] * 100)}% more for counted pieces, {Math.round(HAND_ERR[0] * 100)}% when you set it yourself.</p>
          <p>Naming is also a guess. In our test on 40 Indian meal photos, marked by an AI labeller rather than a person, the first guess was right about
            half the time over every food in the photos, and about 7 times in 10 for foods that are on our list and were easy to tell.</p>
          <p>The right name was among
            three about 2 times in 3, and 9 in 10 for those easier foods. Foods not on our list, including coconut and mint chutney, are always named wrong.</p>
          <p><Link to="/plate/build">Build your plate</Link> has the same foods without a camera.</p>
        </section>

        <section className="sc-help" id="sc-help">
          <h2>If numbers feel heavy</h2>
          <p>If counting food is starting to feel heavy, or takes up a lot of your thoughts, put the numbers down. Talking to a doctor or an eating-disorder helpline helps.</p>
          <ul>{eds.lines.map((l) => <li key={l.href}>{l.href.startsWith("/") ? <Link to={l.href}>{l.label}</Link> : <a href={l.href}>{l.label}</a>}</li>)}
            <li><a href="tel:14416">India: Tele-MANAS 14416</a></li></ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Item({ n, it, ring, numbers, choose, patch, resize, remove, again }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    if (q.trim().length < 2) { setHits([]); return undefined; }
    searchWorld(q, 6).then((list) => { if (live) setHits(list); }).catch(() => {});
    return () => { live = false; };
  }, [q]);
  const d = it.dish;
  const [lo, hi] = rangeOf(it.grams, it.err);
  const guesses = it.guesses.map((g) => byId.get(g.id)).filter(Boolean);
  const take = (dish) => { choose(it.id, dish); setOpen(false); setQ(""); };
  const byHand = (v) => patch(it.id, () => ({ grams: v, hand: true, err: HAND_ERR, ok: true }));
  return (
    <li id={"sc-item-" + it.id} className={it.ok ? "is-ok" : ""}>
      <div className="sc-head">
        <b>{n}. {d ? d.name : "What is this?"}</b>
        <button type="button" className="sc-x" onClick={remove} aria-label={`Remove ${d ? d.name : "food " + n}`}>Remove</button>
      </div>
      {d && !it.ok && <button type="button" className="rl-btn" onClick={() => patch(it.id, () => ({ ok: true }))}>Yes, that is it</button>}
      {(!d || open) && (<>
        {guesses.length > 0 && (
          <div className="sc-chips" role="group" aria-label={`Guesses for food ${n}`}>
            <span className="sc-small">My guesses, which may be wrong:</span>
            {guesses.map((g) => <button type="button" key={g.id} onClick={() => take(g)}>{g.name}</button>)}
          </div>
        )}
        {!d && again && <button type="button" className="sc-link" onClick={again}>Guess this spot again</button>}
        <label className="sc-find">Or find it by name <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="dal, roti, paneer…" /></label>
        {hits.length > 0 && <div className="sc-chips">{hits.map((f) => <button type="button" key={f.k} onClick={() => take(dishFor(f))}>{f.name}</button>)}</div>}
      </>)}
      {d && !open && !it.unseen && <button type="button" className="sc-link" onClick={() => setOpen(true)}>Tap to fix the name</button>}
      {d?.plain && <p className="sc-small">These numbers are for it plain. Add the oil or ghee it was cooked in.</p>}
      {d && (d.piece ? (
        <div className="sc-count" role="group" aria-label={`How many ${d.name}`}>
          <button type="button" onClick={() => patch(it.id, (x) => (x.count > 1 ? { count: x.count - 1, grams: d.piece * (x.count - 1), ok: true } : {}))} aria-label="One fewer">−</button>
          <span>{it.count} {it.count === 1 ? "piece" : "pieces"}</span>
          <button type="button" onClick={() => patch(it.id, (x) => (x.count < (d.max || 10) ? { count: x.count + 1, grams: d.piece * (x.count + 1), ok: true } : {}))} aria-label="One more">+</button>
          {numbers && <span className="sc-range">about {lo}–{hi} g</span>}
        </div>
      ) : (<>
        {!it.unseen && <label className="sc-find">Ring size <input type="range" min={Math.round(ring.r * 0.08)} max={Math.round(ring.r)} value={Math.round(it.r)} aria-valuetext={`Ring ${Math.round((100 * it.r) / ring.r)}% of the plate`} onChange={(e) => resize(it.id, +e.target.value)} disabled={it.hand} /></label>}
        <label className="sc-find">{numbers ? <>Amount: <span className="sc-range">about {lo}–{hi} g</span> (tap to fix)</> : "Amount (tap to fix)"}
          <input type="range" min={1} max={it.unseen ? 60 : 1500} step={1} value={it.grams} onChange={(e) => byHand(+e.target.value)} aria-label={`Amount of ${d.name}`} aria-valuetext={numbers ? `about ${lo} to ${hi} grams` : "amount hidden"} /></label>
      </>))}
    </li>
  );
}
