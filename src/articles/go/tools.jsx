// One small tool per kind of plan step. Each takes { step, text, a, slug, i, url } where `step` is the typed step from
// data/steps.json (t type, o options, i items, d dishes, q words, p phone, w when, m minutes, c conditional) and
// `text` is the article's own sentence. Tools never rewrite the sentence; they add something to do with it.
import { useMemo, useRef, useState } from "react";
import Icon from "../../ui/Icon.jsx";
import ShopExport from "../../shop/ShopExport.jsx";
import { copyText } from "../../lib/clip";
import Remind, { fromSaved } from "./Remind.jsx";
import RecipeMatch, { useGoData } from "./Recipe.jsx";
import Sketch from "./Sketch.jsx";
import StoreFinder from "./StoreFinder.jsx";
import { slotFoods, foodFor, storeOf, STORE_LABEL, dishIn } from "./match.js";
import { suggest, minutesFor, KIND } from "./when.js";
import { stepsOf } from "./steps.js";
import { useGo, save, setHave, addNote, dropNote, addLog, dropLog, stepKey, getGo } from "./store.js";

const TIMED = new Set(["shop", "stock", "prep", "cook", "move", "reach"]);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const LEAD = /^((right now|tonight|today|tomorrow|this week|this weekend|this (sun|mon|tues|wednes|thurs|fri|satur)day|on (sun|mon|tues|wednes|thurs|fri|satur)days?|(sun|mon|tues|wednes|thurs|fri|satur)day)( (night|morning|evening))?)\s*[,:]\s*/i;
export const bare = (text) => cap(text.replace(LEAD, "").replace(/[.]$/, ""));

/** The calendar blocks one step asks for (none for a conditional step: its day is not ours to guess). */
export function blocksFor({ step, text, slug, i, a, taken = [] }) {
  const go = getGo();
  const kind = step.t === "stock" ? "shop" : step.t;
  const repeat = step.w === "daily" || step.w === "weekdays" ? step.w : undefined;
  const mk = (id, k, title, when, minutes, note) => {
    const saved = go.planned[id] && fromSaved(go.planned[id]);
    const at = saved || suggest({ kind: k, when, minutes, afterWork: go.afterWork, taken });
    const b = { id, kind: k, title, note, minutes: saved?.minutes || minutes, day: at.day, start: at.start, repeat };
    taken.push(b);
    return b;
  };
  const out = [];
  const list = a?.takeaway?.shop || [];
  // a cook step in an article with a shopping list, and no stock step of its own, gets a shop block first
  if (step.t === "cook" && list.length && i === firstCook(slug, a) && !hasStock(slug)) {
    out.push(mk(`${slug}:shop`, "shop", "Shop for this week's plan", "week", list.length > 8 ? 45 : 30, list.join(", ")));
  }
  if (step.t === "stock") out.push(mk(`${slug}:${i}`, "shop", `Shop: ${(step.i || []).join(", ") || bare(text)}`, step.w || "week", 30, text));
  else out.push(mk(`${slug}:${i}`, kind, bare(text), step.w || "week", minutesFor(kind, text, step.m), text));
  return out;
}
const firstCook = (slug) => stepsOf(slug).findIndex((s) => s?.t === "cook");
const hasStock = (slug) => stepsOf(slug).some((s) => s?.t === "stock" || s?.t === "shop");

function Timed({ step, text, slug, i, a, url, open = true, place = "" }) {
  const [blocks, setBlocks] = useState(() => (step.c ? [] : blocksFor({ step, text, slug, i, a })));
  const go = useGo();
  const others = useMemo(() => Object.entries(go.planned).filter(([k]) => !blocks.some((b) => b.id === k)).map(([k, p]) => ({ id: k, ...fromSaved(p) })).filter((b) => b.day != null), [go.planned, blocks]);
  if (step.c && !blocks.length) return (
    <div className="go-cond">
      <p><b>This one waits for its moment.</b> It only applies when the occasion comes, so there's no day to put in a calendar.</p>
      <button type="button" className="go-mini" onClick={() => setBlocks(blocksFor({ step: { ...step, c: 0, w: "week" }, text, slug, i, a }))}><Icon name="calendar" size={14} /> I know when. Pick a time</button>
    </div>
  );
  const placed = place ? blocks.map((b) => (b.kind === "shop" ? { ...b, place } : b)) : blocks;
  const body = <Remind blocks={placed} onChange={setBlocks} url={url} slug={slug} others={others} />;
  return open ? body : <details className="go-fold"><summary><Icon name="calendar" size={15} /> Put it in my calendar</summary>{body}</details>;
}

// ---- choose ----
function Slot({ label, options, foods, value, onPick }) {
  const group = options.length === 1 ? slotFoods(options[0], foods) : null;
  const clean = (n) => n.replace(/, (cooked|raw|roasted|canned in water|canned|firm)$| \((dahi|dal|dry)\)$/g, "");
  const all = group ? group.foods.map((f) => ({ id: f.k, name: clean(f.name), e: f.e })) : options.map((o) => ({ id: o, name: cap(o), e: "" }));
  const cards = all.filter((c, n) => all.findIndex((x) => x.name === c.name) === n);
  const [own, setOwn] = useState("");
  return (
    <fieldset className="go-slot">
      <legend>{group ? group.title : label}{value ? <span className="go-picked"><Icon name="check" size={13} /> {value}</span> : null}</legend>
      <div className="go-flick" role="listbox" aria-label={`${group ? group.title : label}: flick through and tap one`} tabIndex={0}>
        {cards.map((c) => (
          <button key={c.id} type="button" role="option" aria-selected={value === c.name} className={`go-card${value === c.name ? " is-on" : ""}`} onClick={() => onPick(value === c.name ? "" : c.name)}>
            {c.e && <span className="go-card-e" aria-hidden="true">{c.e}</span>}<span>{c.name}</span>
          </button>
        ))}
      </div>
      <form className="go-own" onSubmit={(e) => { e.preventDefault(); if (own.trim()) { onPick(own.trim()); setOwn(""); } }}>
        <label><span className="go-vh">Or type your own {group ? group.title.toLowerCase() : "choice"}</span>
          <input type="text" value={own} onChange={(e) => setOwn(e.target.value)} placeholder="Or type your own" maxLength={60} enterKeyHint="done" /></label>
        <button type="submit" className="go-mini" disabled={!own.trim()}>Use it</button>
      </form>
    </fieldset>
  );
}
function Choose({ step, slug, i, url }) {
  const data = useGoData();
  const go = useGo();
  const key = stepKey(slug, i);
  // A choose step with no option list still gets one slot: the typed-entry box, so it is never an empty tool.
  const slots = step.o?.length ? step.o : [[]];
  const picks = go.picks[key] || [];
  const set = (n, v) => save((s) => { const p = [...(s.picks[key] || [])]; p[n] = v; return { picks: { ...s.picks, [key]: p } }; });
  const chosen = slots.map((_, n) => picks[n]).filter(Boolean);
  if (data?.failed) return <p className="go-fine" role="status">The food cards could not load. Check the connection and open the step again.</p>;
  if (!data) return <p className="go-fine">Loading the food cards…</p>;
  return (
    <div className="go-choose">
      {slots.map((opts, n) => <Slot key={n} label={slots.length > 1 ? `Pick ${n + 1}` : "Pick one"} options={opts} foods={data.foods} value={picks[n] || ""} onPick={(v) => set(n, v)} />)}
      {chosen.length > 0 && (
        <section className="go-plate" aria-live="polite">
          <p className="go-kicker">Your plate</p>
          <p className="go-plate-t">{chosen.join(" + ")}</p>
          {chosen.length < slots.length && <p className="go-fine">{slots.length - chosen.length} more to pick, or go with this.</p>}
          <RecipeMatch text={chosen.join(" ")} url={url} />
        </section>
      )}
    </div>
  );
}

// ---- card ----
function Card({ step, text, slug, i, url, a }) {
  const go = useGo();
  const key = stepKey(slug, i);
  const mine = go.notes.find((n) => n.key === key);
  const pad = useRef(null);
  const [line, setLine] = useState(mine?.text ?? step.q ?? "");
  const [asked, setAsked] = useState(mine ? dishIn(mine.text) : "");
  const [msg, setMsg] = useState("");
  const [inked, setInked] = useState(!!mine?.strokes?.length);
  const keep = () => {
    const ok = addNote({ key, slug, title: a.title, text: line.trim(), img: pad.current?.image() || "", strokes: pad.current?.strokes() || [] });
    setAsked(/\b(make|have|eat|cook)\b/i.test(line) || (step.d || []).length ? dishIn(line) : "");
    setMsg(ok ? "Saved on this device, drawing and words together." : "Your browser wouldn't store the drawing (storage is full or private). The words are still here: copy them.");
  };
  return (
    <div className="go-cardtool">
      <Sketch ref={pad} initial={mine?.strokes || []} onChange={(s) => setInked(s.length > 0)} />
      <label className="go-line"><span>Your card, typed <small>(this line is what Relish reads; a drawing is kept as a picture)</small></span>
        <textarea rows={2} value={line} onChange={(e) => setLine(e.target.value)} maxLength={240} placeholder={step.q || "Write it your way"} /></label>
      <div className="go-actions">
        <button type="button" className="rl-btn" onClick={keep} disabled={!line.trim() && !inked}><Icon name="check" size={16} /> Keep this card</button>
        <button type="button" className="go-mini" onClick={async () => setMsg((await copyText(line)) ? "Copied." : "Couldn't reach the clipboard.")}><Icon name="copy" size={14} /> Copy the words</button>
        {mine?.img && <a className="go-mini" href={mine.img} download={`relish-card-${slug}.png`}><Icon name="download" size={14} /> Save the picture</a>}
      </div>
      <p className="go-status" role="status" aria-live="polite">{msg}</p>
      {asked && <RecipeMatch text={asked} url={url} />}
      {go.notes.length > 0 && (
        <details className="go-fold"><summary>Your cards on this device ({go.notes.length})</summary>
          <ul className="go-notes">{go.notes.map((n) => (
            <li key={n.id}>{n.img && <img src={n.img} alt="Your drawing" width="128" height="72" />}<div><p>{n.text || "(drawing only)"}</p><small>{n.title}</small></div>
              <button type="button" className="go-mini" onClick={() => dropNote(n.id)} aria-label="Delete this card"><Icon name="close" size={14} /></button></li>
          ))}</ul>
          <p className="go-fine">Cards and drawings stay on this device. Nothing is uploaded. When sign-in opens, saving them to your account will be a separate choice you make.</p>
        </details>
      )}
    </div>
  );
}

// ---- stock ----
function Stock({ step, text, slug, i, url, a }) {
  const data = useGoData();
  const go = useGo();
  const [open, setOpen] = useState("");
  const [store, setStore] = useState(null);
  const items = step.i?.length ? step.i : a.takeaway?.shop || [];
  const need = items.filter((x) => !go.have[x.toLowerCase()]);
  const groups = ["any", "desi", "world"].map((s) => [s, need.filter((x) => storeOf(x) === s)]).filter(([, l]) => l.length);
  return (
    <div className="go-stock">
      <p className="go-sub">Tick what's already at home</p>
      <ul className="go-items">
        {items.map((x) => {
          const f = data && foodFor(x, data.foods), st = storeOf(x);
          return (
            <li key={x} className={go.have[x.toLowerCase()] ? "is-have" : ""}>
              <label><input type="checkbox" checked={!!go.have[x.toLowerCase()]} onChange={(e) => setHave(x, e.target.checked)} /><span className="go-vh">I have {x}</span></label>
              <button type="button" className="go-item" aria-expanded={open === x} onClick={() => setOpen(open === x ? "" : x)}>
                <span aria-hidden="true" className="go-item-e">{f?.e || "🛒"}</span><span>{cap(x)}</span>{st !== "any" && <span className={`go-tag is-${st}`}>{st === "desi" ? "Indian store" : "Specialist"}</span>}<Icon name="chevron" size={14} />
              </button>
              {open === x && (
                <div className="go-itemcard">
                  {f ? <p><b>{f.name}</b>{f.aka?.length ? <> · also called {f.aka.slice(0, 4).join(", ")}</> : null}</p> : <p><b>{cap(x)}</b></p>}
                  <p><Icon name="cart" size={14} /> <b>Where:</b> {STORE_LABEL[st]}.{st === "desi" ? " Bigger supermarkets often carry it in the world-foods aisle, usually in smaller packs." : ""}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {need.length ? (
        <section className="go-list">
          <p className="go-sub">Your list ({need.length}), split by store</p>
          {groups.map(([s, l]) => <p key={s} className={`go-group is-${s}`}><b>{STORE_LABEL[s]}</b> {l.map(cap).join(", ")}</p>)}
          <ShopExport items={need.map((x) => ({ name: cap(x), label: STORE_LABEL[storeOf(x)] }))} title={`Relish list: ${a.title}`} />
        </section>
      ) : <p className="go-allset"><Icon name="check" size={16} /> You have everything. Nothing to buy.</p>}
      {need.length > 0 && <>
        <details className="go-fold"><summary><Icon name="map" size={15} /> Find a store</summary><StoreFinder wantDesi={groups.some(([s]) => s === "desi")} onStore={setStore} store={store} /></details>
        <Timed step={step} text={text} slug={slug} i={i} a={a} url={url} open={false} place={store || ""} />
      </>}
    </div>
  );
}

// ---- say / reach ----
function Say({ step, text, slug, i, a, url }) {
  const [line, setLine] = useState(step.q || "");
  const [msg, setMsg] = useState("");
  const tel = step.p ? `tel:${step.p.replace(/[^\d+]/g, "")}` : "";
  return (
    <div className="go-say">
      {tel && <p className="go-phone"><a className="rl-btn" href={tel}><Icon name="chat" size={16} /> Call {step.p}</a><small>Opens your phone's dialler. Relish is not on the call and is told nothing.</small></p>}
      <label className="go-line"><span>{step.t === "reach" ? "What you'll say or ask" : "Your line"} <small>(yours to change; it stays on this page)</small></span>
        <textarea rows={3} value={line} onChange={(e) => setLine(e.target.value)} maxLength={400} placeholder={step.t === "reach" ? "Write the one thing you want to ask" : "Write it in your own words, then say it out loud once"} /></label>
      <div className="go-actions">
        <button type="button" className="go-mini" disabled={!line.trim()} onClick={async () => setMsg((await copyText(line)) ? "Copied. Paste it into a message, or keep it in your notes." : "Couldn't reach the clipboard.")}><Icon name="copy" size={14} /> Copy the words</button>
      </div>
      <p className="go-status" role="status" aria-live="polite">{msg}</p>
      {step.t === "reach" && <Timed step={step} text={text} slug={slug} i={i} a={a} url={url} open={!step.c && !tel} />}
    </div>
  );
}

// ---- notice ----
function Notice({ step, text, slug, i, a, url }) {
  const go = useGo();
  const key = stepKey(slug, i);
  const [val, setVal] = useState("");
  const rows = go.logs[key] || [];
  return (
    <div className="go-notice">
      <form className="go-own" onSubmit={(e) => { e.preventDefault(); if (val.trim()) { addLog(key, val.trim()); setVal(""); } }}>
        <label><span className="go-vh">What you noticed</span><input type="text" value={val} onChange={(e) => setVal(e.target.value)} placeholder="What did you notice?" maxLength={140} enterKeyHint="done" /></label>
        <button type="submit" className="go-mini" disabled={!val.trim()}>Add</button>
      </form>
      {rows.length > 0 ? (
        <ul className="go-log">{rows.map((r) => <li key={r.at}><time>{new Date(r.at).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}</time><span>{r.text}</span><button type="button" className="go-mini" onClick={() => dropLog(key, r.at)} aria-label="Delete this line"><Icon name="close" size={13} /></button></li>)}</ul>
      ) : <p className="go-fine">Each line gets the day and time. Nothing is scored or counted, and it stays on this device.</p>}
      <Timed step={{ ...step, t: "notice" }} text={text} slug={slug} i={i} a={a} url={url} open={false} />
    </div>
  );
}

// ---- eat ----
function Eat({ step, text, slug, i, a, url }) {
  const dish = (step.d || [])[0];
  return (
    <div className="go-eat">
      {step.o?.length ? <Choose step={step} slug={slug} i={i} url={url} /> : dish ? <RecipeMatch text={dish} url={url} /> : null}
      <Timed step={step} text={text} slug={slug} i={i} a={a} url={url} open={!step.o?.length && !dish} />
    </div>
  );
}
function Cook({ step, text, slug, i, a, url }) {
  const [dish, setDish] = useState((step.d || [])[0] || "");
  return (
    <div className="go-cook">
      {(step.d || []).length > 1 && <div className="go-dishes" role="group" aria-label="Which dish?">{step.d.map((d) => <button key={d} type="button" className={`go-mini${dish === d ? " is-on" : ""}`} aria-pressed={dish === d} onClick={() => setDish(d)}>{cap(d.replace(/^an? /, ""))}</button>)}</div>}
      {dish && <RecipeMatch text={dish} url={url} />}
      <Timed step={step} text={text} slug={slug} i={i} a={a} url={url} />
    </div>
  );
}
const Plain = ({ children }) => <div className="go-plain">{children}</div>;

export const TOOLS = {
  choose: { label: "Choose", icon: "list", C: Choose, hint: "Flick through, tap what you'd eat, or type your own." },
  card: { label: "Write a card", icon: "type", C: Card, hint: "Draw it, type it, or both. The card keeps them together." },
  stock: { label: "Stock up", icon: "cart", C: Stock, hint: "Tick what you have. The rest becomes your list." },
  shop: { label: "Shop", icon: "cart", C: (p) => <><details className="go-fold" open><summary><Icon name="map" size={15} /> Find a store</summary><StoreFinder wantDesi /></details><Timed {...p} /></>, hint: "Pick a store and a time." },
  cook: { label: "Cook", icon: "bowl", C: Cook, hint: "A recipe to follow and a time to cook." },
  prep: { label: "Prep", icon: "clock", C: Timed, hint: "A few minutes ahead of time. Pick when." },
  move: { label: "Move", icon: "run", C: Timed, hint: "Give it a slot, and it happens." },
  eat: { label: "At the meal", icon: "bowl", C: Eat, hint: "A nudge at the meal it belongs to." },
  reach: { label: "Call or book", icon: "chat", C: Say, hint: "The words ready, and a time to make the call." },
  say: { label: "Say it", icon: "chat", C: Say, hint: "Get the line ready before you need it." },
  notice: { label: "Notice", icon: "search", C: Notice, hint: "Jot what you see. Dated lines, nothing scored." },
  set: { label: "Do once", icon: "check", C: (p) => <Timed {...p} open={false} />, hint: "A one-off. Tick it when it's done." },
  safety: { label: "For the moment", icon: "info", C: ({ step }) => <Plain>{step.p && <p className="go-phone"><a className="rl-btn" href={`tel:${step.p.replace(/[^\d+]/g, "")}`}><Icon name="chat" size={16} /> Call {step.p}</a></p>}<p><b>Nothing to plan.</b> This step is for the moment it happens, so it gets no calendar slot and no game. Read it once now, so it's familiar then.</p></Plain>, hint: "No tool needed: this is for when it happens." },
  none: { label: "No task", icon: "heart", C: () => <Plain><p><b>Nothing to do here.</b> This line is permission, not a task.</p></Plain>, hint: "No tool needed." },
};
export { TIMED, KIND };
