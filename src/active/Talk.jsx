// Active mode talk-through and "Here's what I heard" (docs/active-mode-plan.md). LLM proposes, code disposes: the
// server's POST /api/active/prefs (rule parser, maybe Groq, schema-validated) or, when it isn't there, the same rule
// parser right here. A safety phrase shows the help card and never starts anything. Nothing is saved until the person
// presses "Start active mode" on the heard screen.
import { useRef, useState } from "react";
import { W } from "../ui/world.jsx";
import Icon from "../ui/Icon.jsx";
import { Fold } from "../ui/Fold.jsx";
import HelpCard from "../articles/HelpCard.jsx";
import { canListen, useSpeech } from "../plate/build/hooks.js";
import { BANDS, KITCHENS, MINUTES, BUDGETS, MOVES, MOBILITY, FOCUS, EQUIPMENT, validatePrefs, defaultPrefs } from "./core/schema.js";
import { publicFetch } from "./store.js";
import { BAND_WORDS, KITCHEN_WORDS, MINUTE_WORDS, BUDGET_WORDS, MOVE_WORDS, MOBILITY_WORDS, FOCUS_WORDS, EQUIP_WORDS, SLOT_TITLE } from "./labels.js";

const QUICK = [
  ["band", BANDS, BAND_WORDS],
  ["kitchen", KITCHENS, KITCHEN_WORDS],
  ["minutes", MINUTES, MINUTE_WORDS],
  ["budget", BUDGETS, BUDGET_WORDS],
];

function Chips({ label, value, options, words, onPick, multi = false, note }) {
  const on = (o) => (multi ? (value || []).includes(o) : value === o);
  return (
    <fieldset className="am-field">
      <legend>{label}{note && <small className="am-heard"> {note}</small>}</legend>
      <div className="am-chips" role={multi ? "group" : "radiogroup"} aria-label={label}>
        {options.map((o) => (
          <button key={String(o)} type="button" className="am-chip" role={multi ? undefined : "radio"}
            aria-checked={multi ? undefined : on(o)} aria-pressed={multi ? on(o) : undefined}
            onClick={() => onPick(multi ? (on(o) ? value.filter((x) => x !== o) : [...(value || []), o]) : o)}>
            {words[o] || String(o)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

let safetyCheck = null;
async function parseLocally(text, base) {
  const [{ parsePrefs, safetyFromLexicon }, lex] = await Promise.all([import("./core/prefsParse.js"), import("../articles/lexicon.json")]);
  if (!safetyCheck) safetyCheck = safetyFromLexicon(lex.default || lex);
  return parsePrefs(text, base, { safety: safetyCheck });
}

/** The talk-through. onHeard(prefs, heard, picked) when parsed; never saves. */
export function TalkThrough({ start, onHeard, onCancel }) {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState(() => validatePrefs(start || defaultPrefs()));
  const [picked, setPicked] = useState(() => new Set());
  const [safety, setSafety] = useState(null);
  const [busy, setBusy] = useState(false);
  const before = useRef("");
  const speech = useSpeech((heard) => {
    const said = heard.replace(/ \| /g, ". ");
    setText((before.current ? before.current + " " : "") + said);
  });
  const listen = () => { before.current = text.trim(); speech.start(); };
  const pick = (slot, v) => { setDraft((d) => ({ ...d, [slot]: v })); setPicked((p) => new Set(p).add(slot)); };

  async function next() {
    if (speech.on) speech.stop();
    const said = text.trim();
    if (!said) { onHeard(draft, [], picked); return; }
    setBusy(true); setSafety(null);
    try {
      let r = null;
      const res = await publicFetch("/api/active/prefs", { method: "POST", body: { text: said, base: draft } });
      if (res.ok && res.data && (res.data.safety || res.data.slots)) {
        r = res.data.safety ? { safety: res.data.safety } : { prefs: res.data.slots, heard: res.data.heard || [] };
      } else {
        const loc = await parseLocally(said, draft);
        r = loc.safety ? { safety: loc.safety } : { prefs: loc.prefs, heard: loc.heard };
      }
      if (r.safety) { setSafety(r.safety); return; }
      let prefs;
      try { prefs = validatePrefs(r.prefs); } catch { prefs = draft; }
      // a chip the person picked beats a guess from the words
      for (const k of picked) prefs[k] = draft[k];
      onHeard(prefs, r.heard || [], picked);
    } catch {
      onHeard(draft, [], picked);
    } finally { setBusy(false); }
  }

  if (safety) {
    return (
      <section className="am-panel" aria-live="polite">
        <HelpCard kind={safety} />
        <p className="am-soft"><W real="Thank you for telling me. Nothing has been switched on." cozy="Thank you for telling me. Nothing's switched on." /></p>
        <div className="am-row">
          <button type="button" className="rl-btn" onClick={() => onHeard({ ...draft, edSafe: true, focus: ["kind", "sleep"] }, [{ slot: "edSafe", value: true, phrase: "kindness-only" }], new Set(["edSafe"]))}>
            Want kindness-only missions instead?
          </button>
          <button type="button" className="rl-btn is-ghost" onClick={() => setSafety(null)}>Back</button>
        </div>
      </section>
    );
  }

  return (
    <section className="am-panel" aria-labelledby="am-talk-h">
      <h2 id="am-talk-h" className="am-h2"><W real="Tell me about your days" cozy="Tell me about your days" /></h2>
      <p className="am-soft"><W real="Where you live, what your kitchen has, how much time you get, what moving you enjoy. Say it how you'd say it to me."
        cozy="Where you live, your kitchen, your time, the moving you actually like. Say it like you'd tell me." /></p>
      <div className="am-talk">
        <textarea className="am-text" value={text} onChange={(e) => setText(e.target.value)} rows={5} readOnly={speech.on}
          placeholder={speech.on ? "Listening…" : "I'm in a dorm with a microwave, I have about 15 minutes, I like dancing but hate running…"}
          aria-label="Tell me about your days" />
        {canListen && (
          <button type="button" className={"am-mic" + (speech.on ? " is-on" : "")} onClick={speech.on ? speech.stop : listen}
            aria-pressed={speech.on} aria-label={speech.on ? "Stop listening" : "Say it instead"}>
            <Icon name="mic" size={22} />
          </button>
        )}
      </div>
      {speech.on && <p className="am-soft" role="status">Listening. Say "that's all" or tap the mic to stop.</p>}
      {speech.error === "blocked" && <p className="am-soft" role="status">The microphone is blocked for this site; typing works just as well.</p>}
      <Fold icon="list" title="Or tap a few" preview="Life stage, kitchen, time, budget, moves you like.">
        {QUICK.map(([slot, opts, words]) => (
          <Chips key={slot} label={SLOT_TITLE[slot]} value={draft[slot]} options={opts} words={words} onPick={(v) => pick(slot, v)} />
        ))}
        <Chips label={SLOT_TITLE.likes} value={draft.likes} options={MOVES} words={MOVE_WORDS} multi onPick={(v) => pick("likes", v)} />
      </Fold>
      <div className="am-row">
        <button type="button" className="rl-btn" onClick={next} disabled={busy}>{busy ? "Listening back…" : "That's me"}</button>
        {onCancel && <button type="button" className="rl-btn is-ghost" onClick={onCancel}>Back</button>}
      </div>
    </section>
  );
}

const heardNote = (heard, picked, slot) => {
  if (picked?.has(slot)) return "(you picked)";
  const h = (heard || []).filter((x) => x && x.slot === slot);
  if (!h.length) return "";
  if (h.some((x) => x.by === "ai")) return "(my best guess)";
  const ph = h.map((x) => x.phrase).filter(Boolean).slice(0, 2);
  return ph.length ? `(you said "${ph.join('", "')}")` : "";
};

/** "Here's what I heard": every slot editable, then start. onStart(prefs, { until, perWeek }). */
export function Heard({ prefs: start, heard, picked, perWeek: goal0, onStart, onBack }) {
  const [p, setP] = useState(() => validatePrefs(start));
  const [until, setUntil] = useState("week");
  const [perWeek, setPerWeek] = useState(goal0 || 4);
  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const note = (k) => heardNote(heard, picked, k);
  return (
    <section className="am-panel" aria-labelledby="am-heard-h">
      <h2 id="am-heard-h" className="am-h2"><W real="Here's what I heard" cozy="Here's what I heard" /></h2>
      <p className="am-soft">Fix anything I got wrong. Nothing is saved until you start.</p>
      <Chips label={SLOT_TITLE.band} value={p.band} options={BANDS} words={BAND_WORDS} onPick={set("band")} note={note("band")} />
      <Chips label={SLOT_TITLE.kitchen} value={p.kitchen} options={KITCHENS} words={KITCHEN_WORDS} onPick={set("kitchen")} note={note("kitchen")} />
      <Chips label={SLOT_TITLE.minutes} value={p.minutes} options={MINUTES} words={MINUTE_WORDS} onPick={set("minutes")} note={note("minutes")} />
      <Chips label={SLOT_TITLE.budget} value={p.budget} options={BUDGETS} words={BUDGET_WORDS} onPick={set("budget")} note={note("budget")} />
      <Chips label={SLOT_TITLE.focus} value={p.focus} options={FOCUS} words={FOCUS_WORDS} multi onPick={(v) => v.length && set("focus")(v)} note={note("focus")} />
      <Chips label={SLOT_TITLE.likes} value={p.likes} options={MOVES} words={MOVE_WORDS} multi onPick={(v) => setP((x) => ({ ...x, likes: v, avoid: x.avoid.filter((m) => !v.includes(m)) }))} note={note("likes")} />
      <Chips label={SLOT_TITLE.avoid} value={p.avoid} options={MOVES} words={MOVE_WORDS} multi onPick={(v) => setP((x) => ({ ...x, avoid: v, likes: x.likes.filter((m) => !v.includes(m)) }))} note={note("avoid")} />
      <Chips label={SLOT_TITLE.mobility} value={p.mobility} options={MOBILITY} words={MOBILITY_WORDS} onPick={set("mobility")} note={note("mobility")} />
      <Fold icon="bowl" title={SLOT_TITLE.equipment} preview={p.equipment.length ? p.equipment.map((e) => EQUIP_WORDS[e] || e).join(", ") : "Anything beyond your kitchen: a mat, a bike, weights…"}>
        <Chips label={SLOT_TITLE.equipment} value={p.equipment} options={EQUIPMENT} words={EQUIP_WORDS} multi onPick={set("equipment")} note={note("equipment")} />
      </Fold>
      <label className="am-check">
        <input type="checkbox" checked={p.edSafe} onChange={(e) => set("edSafe")(e.target.checked)} />
        <span>No food or exercise goals. Kindness, rest and set-up missions only. {note("edSafe")}</span>
      </label>
      <fieldset className="am-field">
        <legend>Enough for one week</legend>
        <div className="am-stepper">
          <button type="button" className="am-chip" onClick={() => setPerWeek((n) => Math.max(2, n - 1))} aria-label="One fewer">−</button>
          <span aria-live="polite"><b>{perWeek}</b> missions</span>
          <button type="button" className="am-chip" onClick={() => setPerWeek((n) => Math.min(10, n + 1))} aria-label="One more">+</button>
        </div>
        <small className="am-soft">When you reach it, you're done for the week. It never asks for more.</small>
      </fieldset>
      <Chips label="Keep active mode on" value={until} options={["today", "week"]} words={{ today: "Just today", week: "This week" }} onPick={setUntil} />
      <div className="am-row">
        <button type="button" className="rl-btn" onClick={() => onStart(p, { until, perWeek })}>Start active mode</button>
        <button type="button" className="rl-btn is-ghost" onClick={onBack}>Back</button>
      </div>
    </section>
  );
}
