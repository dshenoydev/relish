// "Add a recipe or dish" panel for /plate/build (docs/plate-builder.md "Recipes and dishes"). Paste or upload a recipe
// (.txt/.md, read in the browser), or name a dish: world foods first (USDA FNDDS, IFCT 2017), else "Estimate the recipe"
// (/api/dish suggests ingredients only). Every line shows the food it matched and its source; unmatched lines say so
// and count as nothing until fixed. "Put on plate" turns it into one dish food (dish.js) with per-serving numbers.
//   <RecipeImport onDish={(food, servings) => …} onFood={(food) => …} onClose={() => …} />
import { useEffect, useMemo, useRef, useState } from "react";
import { W } from "../../ui/world.jsx";
import { citeOf, unitsFor, totals, describe } from "./lib.js";
import { searchWorld } from "./world.js";
import { parseRecipe, readLine, withAmount, makeDish, estimateRecipe } from "./dish.js";
import "./recipe-import.css";

const MAX_FILE = 50 * 1024;
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d }) : "—");
const EXAMPLE = "Weeknight dal\nServes 4\n\nIngredients:\n- 1 cup red lentils\n- 2 tbsp ghee\n- 1 medium onion, chopped\n- 2 tomatoes\n- 1 tsp turmeric\n- salt to taste";

export default function RecipeImport({ onDish, onFood, onClose }) {
  const [tab, setTab] = useState("paste");
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [hits, setHits] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [servings, setServings] = useState(1);
  const dialog = useRef(null);

  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", esc);
    dialog.current?.querySelector("textarea, input")?.focus();
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  const read = async (src) => {
    setBusy(true); setMsg("");
    try { const p = await parseRecipe(src); setParsed({ ...p, estimated: false }); if (!p.lines.length) setMsg("I couldn't find any ingredient lines. Put one ingredient on each line."); }
    finally { setBusy(false); }
  };
  const onFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > MAX_FILE) { setMsg("That file is over 50 KB. Paste just the ingredients instead."); return; }
    if (!/\.(txt|md|markdown)$/i.test(f.name) && f.type && !/^text\//.test(f.type)) { setMsg("Plain text files only (.txt or .md)."); return; }
    const r = new FileReader();
    r.onload = () => { const s = String(r.result || ""); setText(s); read(s); };
    r.onerror = () => setMsg("Couldn't read that file.");
    r.readAsText(f);
  };
  const findDish = async () => {
    if (name.trim().length < 2) return;
    setBusy(true); setMsg(""); setParsed(null);
    try { setHits(await searchWorld(name, 6)); } finally { setBusy(false); }
  };
  const estimate = async () => {
    setBusy(true); setMsg("");
    try {
      const r = await estimateRecipe(name.trim());
      if (r.error) setMsg(r.error); else setParsed(r);
    } finally { setBusy(false); }
  };

  const setLine = (id, fn) => setParsed((p) => ({ ...p, lines: p.lines.map((l) => (l.id === id ? fn(l) : l)) }));
  const fixLine = async (id, raw) => { const l = await readLine(raw); setParsed((p) => ({ ...p, lines: p.lines.map((x) => (x.id === id ? { ...l, id } : x)) })); };

  const ready = parsed?.lines.filter((l) => !l.skip && l.match && l.grams > 0) || [];
  const preview = useMemo(() => {
    if (!parsed || !ready.length) return null;
    const t = totals(ready.map((l) => ({ k: l.match.k, q: l.q, unit: l.unit })));
    const s = parsed.serves || 1;
    return { energy: t.energy / s, protein: t.protein / s, fiber: t.fiber / s, grams: t.grams / s };
  }, [parsed, ready]);
  const put = () => {
    const dish = makeDish(parsed, { estimated: !!parsed.estimated });
    if (dish) onDish?.(dish, servings);
  };

  return (
    <div className="ri-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="ri" role="dialog" aria-modal="true" aria-labelledby="ri-title" ref={dialog}>
        <div className="ri-head">
          <h2 id="ri-title" className="ri-title"><W real="Add a recipe or dish" cozy="Add your recipe!" /></h2>
          <button type="button" className="ri-x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="ri-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "paste"} onClick={() => { setTab("paste"); setMsg(""); }}><W real="Paste a recipe" cozy="Paste a recipe" /></button>
          <button type="button" role="tab" aria-selected={tab === "name"} onClick={() => { setTab("name"); setMsg(""); }}><W real="Name a dish" cozy="Name a dish" /></button>
        </div>

        {!parsed && tab === "paste" && (
          <div className="ri-body">
            <label className="ri-label" htmlFor="ri-text"><W real="One ingredient per line. Add “Serves 4” if it makes more than one plate." cozy="One ingredient per line, and tell me how many it serves!" /></label>
            <textarea id="ri-text" className="ri-text" rows={9} value={text} maxLength={MAX_FILE} placeholder={EXAMPLE} onChange={(e) => setText(e.target.value)} />
            <div className="ri-row">
              <button type="button" className="rl-btn" disabled={busy || !text.trim()} onClick={() => read(text)}>{busy ? "Reading…" : <W real="Read it" cozy="Read it!" />}</button>
              <label className="rl-btn is-ghost ri-file">
                <input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" onChange={onFile} />
                <W real="Upload a .txt file" cozy="Upload a file" />
              </label>
            </div>
          </div>
        )}

        {!parsed && tab === "name" && (
          <div className="ri-body">
            <form className="ri-row" onSubmit={(e) => { e.preventDefault(); findDish(); }}>
              <label className="rl-sr" htmlFor="ri-name">Dish name</label>
              <input id="ri-name" className="ri-input" value={name} maxLength={80} placeholder="e.g. chicken biryani, pho, my mum's sambar" onChange={(e) => { setName(e.target.value); setHits(null); }} />
              <button type="submit" className="rl-btn" disabled={busy || name.trim().length < 2}>{busy && !hits ? "Looking…" : "Find"}</button>
            </form>
            {hits && (
              <>
                {hits.length > 0 ? (
                  <ul className="ri-hits">
                    {hits.map((f) => {
                      const c = citeOf(f);
                      return (
                        <li key={f.k}>
                          <button type="button" className="ri-hit" onClick={() => (onFood ? onFood(f) : onDish?.(f, 1))}>
                            <span className="ri-emoji" aria-hidden="true">{f.e}</span>
                            <span className="ri-hit-t">{f.name}<small>{c?.label}{f.ml || f.p.length ? "" : " · grams only"}</small></span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p className="ri-note">Not in the food tables under that name.</p>}
                <div className="ri-est">
                  <p className="ri-note"><W real="Not the one? I can suggest a typical home recipe. You check the ingredients; every number still comes from the food tables."
                    cozy="Not quite? I'll guess a usual recipe for it. You check it, and the numbers still come from real food tables." /></p>
                  <button type="button" className="rl-btn is-ghost" disabled={busy} onClick={estimate}>{busy ? "Thinking…" : <W real="Estimate the recipe" cozy="Guess the recipe" />}</button>
                </div>
              </>
            )}
          </div>
        )}

        {parsed && (
          <div className="ri-body">
            {parsed.estimated && <p className="ri-flag"><W real="Estimated recipe: ingredients suggested by AI. Check them; the numbers come from USDA and IFCT." cozy="This is my guess at the recipe! Check it. The numbers are from real food tables." /></p>}
            <div className="ri-row ri-meta">
              <label className="ri-mini">Name <input className="ri-input" value={parsed.name} maxLength={60} onChange={(e) => setParsed((p) => ({ ...p, name: e.target.value }))} /></label>
              <label className="ri-mini">Serves <input className="ri-num" type="number" min="1" max="24" value={parsed.serves} onChange={(e) => setParsed((p) => ({ ...p, serves: Math.min(24, Math.max(1, Number(e.target.value) || 1)) }))} /></label>
            </div>
            {parsed.servesNote && <p className="ri-note">{parsed.servesNote}</p>}
            <ol className="ri-lines">
              {parsed.lines.map((l) => <Line key={l.id} l={l} setLine={setLine} fixLine={fixLine} />)}
            </ol>
            {preview ? (
              <p className="ri-sum">
                <W real="Per serving:" cozy="Each serving:" /> {fmt(preview.grams)} g · {fmt(preview.energy)} kcal · {fmt(preview.protein)} g protein · {fmt(preview.fiber, 1)} g fibre
                {parsed.lines.some((l) => !l.skip && (!l.match || !l.grams)) && <span className="ri-warn"> · lines marked “not counted” are left out</span>}
              </p>
            ) : <p className="ri-note">Nothing counted yet: fix a line above.</p>}
            <div className="ri-row">
              <span className="ri-mini">On this plate
                <button type="button" className="ri-step" onClick={() => setServings((s) => Math.max(0.5, s - 0.5))} aria-label="Fewer servings">−</button>
                <b>{servings}</b>
                <button type="button" className="ri-step" onClick={() => setServings((s) => Math.min(12, s + 0.5))} aria-label="More servings">+</button>
                {servings === 1 ? "serving" : "servings"}
              </span>
              <button type="button" className="rl-btn" disabled={!preview} onClick={put}><W real="Put on plate" cozy="On the plate!" /></button>
              <button type="button" className="bp-link ri-link" onClick={() => setParsed(null)}>Back</button>
            </div>
          </div>
        )}
        {msg && <p className="ri-msg" role="status">{msg}</p>}
      </div>
    </div>
  );
}

function Line({ l, setLine, fixLine }) {
  const [edit, setEdit] = useState(false);
  const [raw, setRaw] = useState(l.raw);
  const c = l.match ? citeOf(l.match) : null;
  const counted = !l.skip && l.match && l.grams > 0;
  return (
    <li className={"ri-line" + (counted ? "" : " is-off")}>
      <span className="ri-raw">{l.raw}</span>
      {edit ? (
        <form className="ri-row" onSubmit={(e) => { e.preventDefault(); fixLine(l.id, raw); setEdit(false); }}>
          <input className="ri-input" value={raw} onChange={(e) => setRaw(e.target.value)} aria-label="Ingredient line" autoFocus />
          <button type="submit" className="rl-btn is-ghost ri-small">Re-read</button>
        </form>
      ) : (
        <span className="ri-match">
          {l.match ? (
            <>
              <span className="ri-emoji ri-emoji-s" aria-hidden="true">{l.match.e}</span> <b>{l.match.name}</b>
              {l.unit && (
                <span className="ri-amt">
                  <input className="ri-num" type="number" min="0" step="any" value={+(+l.q).toFixed(3)} aria-label="Amount"
                    onChange={(e) => setLine(l.id, (x) => withAmount(x, Math.max(0, Number(e.target.value) || 0), x.unit))} />
                  <select className="ri-unit" value={l.unit} aria-label="Unit" onChange={(e) => setLine(l.id, (x) => withAmount(x, x.q, e.target.value))}>
                    {unitsFor(l.match).map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
                  </select>
                  <small>{fmt(l.grams)} g</small>
                </span>
              )}
              {!l.unit && <span className="ri-amt"><input className="ri-num" type="number" min="0" placeholder="g" aria-label="Grams"
                onChange={(e) => setLine(l.id, (x) => withAmount(x, Math.max(0, Number(e.target.value) || 0), "g"))} /> g</span>}
              {c && (c.url ? <a className="ri-cite" href={c.url} target="_blank" rel="noreferrer">{c.label}</a> : <span className="ri-cite">{c.label}</span>)}
            </>
          ) : <span className="ri-warn">{l.skip ? "Not counted" : "Not found"}</span>}
          {l.note && <small className="ri-why">{l.note}</small>}
          <span className="ri-acts">
            <button type="button" className="bp-link" onClick={() => setEdit(true)}>Edit</button>
            {!l.skip && l.match && <button type="button" className="bp-link" onClick={() => setLine(l.id, (x) => ({ ...x, skip: true, note: "Left out by you." }))}>Leave out</button>}
            {l.skip && l.match && <button type="button" className="bp-link" onClick={() => setLine(l.id, (x) => ({ ...x, skip: false, note: "" }))}>Count it</button>}
          </span>
        </span>
      )}
      {counted && l.match && l.unit && <span className="rl-sr">{describe(l.match, { q: l.q, unit: l.unit })}</span>}
    </li>
  );
}
