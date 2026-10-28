// "Ask Relish": a floating helper that answers questions about the reader's own plan, streamed from
// /api/chat (functions/api/chat.js). Answers point back into the atlas with link tokens; nothing the model
// writes is rendered as HTML. Exports are built from plan data and the visible conversation only.
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./chat.css";
import { usePlanState, usePlanModel } from "../planner/planStore";
import { LINK_RE, PLATE_IDS, NUTRIENT_IDS } from "./sections";
import {
  chatContext, coverageRows, lowestRows, batchTitle, shoppingText, instacartItems, recipesJsonLd, recipesText,
  conversationMarkdown, assistantPrompt, copyText, download,
} from "./exports";

const STORE = "relish-chat-v1";
const loadMsgs = () => {
  try { const v = JSON.parse(sessionStorage.getItem(STORE) || "[]"); return Array.isArray(v) ? v.filter((m) => m && typeof m.content === "string").slice(-40) : []; } catch { return []; }
};
const saveMsgs = (m) => { try { sessionStorage.setItem(STORE, JSON.stringify(m.slice(-40))); } catch { /* private mode */ } };
const narrow = () => typeof window !== "undefined" && window.matchMedia?.("(max-width: 720px)").matches;

// ---------- safe rendering of model text ----------
function Inline({ text, onOpenNutrient, onJump }) {
  const out = [];
  let last = 0, k = 0;
  const pushBold = (s) => {
    s.split(/(\*\*[^*\n]+\*\*)/g).forEach((part) => {
      if (!part) return;
      if (/^\*\*[^*\n]+\*\*$/.test(part)) out.push(<b key={k++}>{part.slice(2, -2)}</b>);
      else out.push(<Fragment key={k++}>{part.replace(/\*\*/g, "")}</Fragment>);
    });
  };
  for (const m of text.matchAll(LINK_RE)) {
    pushBold(text.slice(last, m.index));
    const [, kind, id, lab] = m;
    const ok = kind === "plate" ? PLATE_IDS.has(id) : NUTRIENT_IDS.has(id);
    const shown = lab || id.replace(/-/g, " ");
    if (ok) {
      out.push(
        <button key={k++} type="button" className={`ar-link ar-link-${kind}`} onClick={() => (kind === "plate" ? onJump?.(id) : onOpenNutrient?.(id))}>
          {shown}
        </button>,
      );
    } else out.push(<Fragment key={k++}>{shown}</Fragment>);
    last = m.index + m[0].length;
  }
  pushBold(text.slice(last));
  return out;
}

function Rich({ text, ...links }) {
  // hide a link token that is still streaming in ("[[nutrient:ir") until it is complete
  const blocks = String(text || "").replace(/\r/g, "").replace(/\[\[[^\]\n]*\]?$/, "").split(/\n{2,}/);
  return blocks.map((block, bi) => {
    const lines = block.split("\n").filter((l) => l.trim());
    if (!lines.length) return null;
    const bullet = /^\s*(?:[-*•]|\d+[.)])\s+/;
    if (lines.every((l) => bullet.test(l))) {
      const Tag = /^\s*\d/.test(lines[0]) ? "ol" : "ul";
      return <Tag key={bi}>{lines.map((l, i) => <li key={i}><Inline text={l.replace(bullet, "")} {...links} /></li>)}</Tag>;
    }
    // a lead-in line followed by bullets
    const first = lines.findIndex((l) => bullet.test(l));
    if (first > 0 && lines.slice(first).every((l) => bullet.test(l))) {
      return (
        <Fragment key={bi}>
          <p><Inline text={lines.slice(0, first).join(" ")} {...links} /></p>
          <ul>{lines.slice(first).map((l, i) => <li key={i}><Inline text={l.replace(bullet, "")} {...links} /></li>)}</ul>
        </Fragment>
      );
    }
    return <p key={bi}><Inline text={lines.join(" ").replace(/^#+\s*/, "")} {...links} /></p>;
  });
}

function Sprout({ className = "" }) {
  return (
    <svg className={`ar-sprout ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21v-8" />
      <path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z" />
      <path d="M12 15c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z" />
    </svg>
  );
}

// ---------- suggestions ----------
function starters(low, pattern) {
  const veg = ["vegetarian", "vegan", "eggetarian"].includes(pattern);
  const as = veg ? ` as a ${pattern}` : "";
  const by = {
    iron: `How do I get more iron${as}?`,
    calcium: pattern === "vegan" ? "Where do I get calcium without dairy?" : "How do I get more calcium if I don't drink much milk?",
    vitaminB12: veg ? `Where does a ${pattern} get vitamin B12 from food?` : "Which everyday foods carry vitamin B12?",
    vitaminD: "My plan is low on vitamin D. What can food actually do?",
    protein: "How do I add protein to a dal-chawal day?",
    fiber: "Easy ways to add fibre to this week's dishes?",
    folate: "Which Indian vegetables and dals are richest in folate?",
    zinc: `How do I get more zinc${as}?`,
    omega3: veg ? "How do I get omega-3 without fish?" : "How do I get more omega-3 in an Indian kitchen?",
    vitaminA: "Which everyday foods give me more vitamin A?",
    vitaminC: "How do I keep vitamin C in food when I cook ahead?",
    magnesium: "Where's the magnesium in an Indian kitchen?",
    potassium: "Which foods would add potassium this week?",
  };
  const out = low.map((r) => by[r.key]).filter(Boolean).slice(0, 2);
  out.push("What should I cook first from this batch?");
  if (out.length < 4) out.push("Make this week work with 30-minute evenings.");
  return out.slice(0, 4);
}

// ---------- SSE reader ----------
async function readStream(res, onText) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "", done = false, error = null;
  for (;;) {
    const { value, done: end } = await reader.read();
    if (end) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const ev = buf.slice(0, i);
      buf = buf.slice(i + 2);
      for (const line of ev.split("\n")) {
        if (!line.startsWith("data:")) continue;
        let d;
        try { d = JSON.parse(line.slice(5).trim()); } catch { continue; }
        if (d.t) onText(d.t);
        if (d.error) error = d.error;
        if (d.done) done = true;
      }
    }
  }
  if (error) throw Object.assign(new Error(error), { kind: "cut" });
  if (!done) throw Object.assign(new Error("The answer was cut off. Try again."), { kind: "cut" });
}

// ---------- export menu ----------
function ExportMenu({ s, model, messages, onClose }) {
  const batches = model.plan?.batches || [];
  const [bi, setBi] = useState(0);
  const [includeBody, setIncludeBody] = useState(true);
  const [note, setNote] = useState("");
  const b = batches[bi];
  const say = (t) => { setNote(t); };
  const slug = b ? `week${b.week}-${b.cookDay.toLowerCase()}` : "plan";

  const toAssistant = async (url, name) => {
    const ok = await copyText(assistantPrompt(s, model, messages, { includeBody, batchIdx: bi }));
    const w = window.open(url, "_blank", "noopener,noreferrer");
    say(ok ? `Copied. Paste it into ${name}${w ? "" : " (your browser blocked the new tab; open it yourself)"} and add your question at the end.` : "Couldn't reach the clipboard. Try again, or use the conversation download.");
  };
  const shopCopy = async () => say((await copyText(shoppingText(b))) ? "Shopping list copied." : "Couldn't reach the clipboard.");
  const shopShare = async () => {
    try { await navigator.share({ title: `Relish shopping list: ${batchTitle(b)}`, text: shoppingText(b) }); say("Shared."); } catch (e) { if (e?.name !== "AbortError") say("Sharing didn't work here; copy it instead."); }
  };
  const instacart = async () => {
    // Open the tab inside the click so pop-up blockers allow it, then point it at the list once it exists.
    const w = window.open("about:blank", "_blank");
    try {
      const res = await fetch("/api/instacart", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: `Relish: ${batchTitle(b)}`, items: instacartItems(b) }) });
      const d = res.ok ? await res.json() : null;
      if (d?.url && /^https:\/\//.test(d.url)) {
        if (w) { w.opener = null; w.location.href = d.url; } else window.open(d.url, "_blank", "noopener,noreferrer");
        say("Your list is open on Instacart. Pick a store and check the matches.");
        return;
      }
    } catch { /* fall back */ }
    const ok = await copyText(shoppingText(b));
    if (w) { w.opener = null; w.location.href = "https://www.instacart.com/"; } else window.open("https://www.instacart.com/", "_blank", "noopener,noreferrer");
    say(ok ? "List copied. Instacart is open; search or paste items from the list." : "Instacart is open. Copy the list first if you want it handy.");
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div className="ar-export" role="region" aria-label="Export">
      <div className="ar-ex-head">
        <b>Take it with you</b>
        <button type="button" className="ar-x" onClick={onClose} aria-label="Close export">×</button>
      </div>
      {batches.length > 1 && (
        <label className="ar-ex-batch">
          <span>Batch</span>
          <select value={bi} onChange={(e) => setBi(Number(e.target.value))}>
            {batches.map((x, i) => <option key={i} value={i}>{batchTitle(x)}</option>)}
          </select>
        </label>
      )}

      <section>
        <h4>To your own assistant</h4>
        <p className="ar-ex-note">Copies your plan, its gaps, this batch and this conversation as one prompt, then opens the assistant. Nothing goes in the link.</p>
        <label className="ar-check"><input type="checkbox" checked={includeBody} onChange={(e) => setIncludeBody(e.target.checked)} /> Include my age, weight and height</label>
        <div className="ar-ex-row">
          <button type="button" onClick={() => toAssistant("https://chatgpt.com/", "ChatGPT")}>ChatGPT</button>
          <button type="button" onClick={() => toAssistant("https://claude.ai/new", "Claude")}>Claude</button>
          <button type="button" onClick={() => toAssistant("https://gemini.google.com/app", "Gemini")}>Gemini</button>
        </div>
      </section>

      {b && (
        <section>
          <h4>Shopping list <span>· {b.shop.length} items</span></h4>
          <div className="ar-ex-row">
            <button type="button" onClick={shopCopy}>Copy</button>
            <button type="button" onClick={() => download(`relish-shopping-${slug}.txt`, shoppingText(b))}>Download .txt</button>
            {canShare && <button type="button" onClick={shopShare}>Share…</button>}
            <button type="button" onClick={instacart}>Open Instacart</button>
          </div>
        </section>
      )}

      {b && (
        <section>
          <h4>Recipes <span>· {b.dishes.length + b.addons.length} dishes</span></h4>
          <p className="ar-ex-note">Plain text pastes into Paprika, AnyList, Mela or Apple Notes. The .json is schema.org Recipe data.</p>
          <div className="ar-ex-row">
            <button type="button" onClick={async () => say((await copyText(recipesText(b))) ? "Recipes copied. In Paprika or AnyList, paste into a new recipe; in Mela, use Import from text." : "Couldn't reach the clipboard.")}>Copy as text</button>
            <button type="button" onClick={() => download(`relish-recipes-${slug}.txt`, recipesText(b))}>Download .txt</button>
            <button type="button" onClick={() => download(`relish-recipes-${slug}.json`, recipesJsonLd(b), "application/ld+json")}>Download .json</button>
          </div>
        </section>
      )}

      <section>
        <h4>This conversation</h4>
        <div className="ar-ex-row">
          <button type="button" disabled={!messages.length} onClick={async () => say((await copyText(conversationMarkdown(messages))) ? "Conversation copied as Markdown." : "Couldn't reach the clipboard.")}>Copy</button>
          <button type="button" disabled={!messages.length} onClick={() => download(`ask-relish-${new Date().toISOString().slice(0, 10)}.md`, conversationMarkdown(messages), "text/markdown")}>Download .md</button>
        </div>
      </section>
      <p className="ar-ex-status" role="status" aria-live="polite">{note}</p>
    </div>
  );
}

// ---------- the panel ----------
export default function AskRelish({ onOpenNutrient, onJump }) {
  const [s] = usePlanState();
  const model = usePlanModel(s);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(loadMsgs);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // { kind: "off"|"offline"|"cut"|"http", message }
  const [showExport, setShowExport] = useState(false);
  const abort = useRef(null);
  const launcher = useRef(null);
  const field = useRef(null);
  const scroller = useRef(null);
  const panel = useRef(null);

  // on phones the launcher waits until the reader is past the page head, so it never sits over the first screen
  const [away, setAway] = useState(true);
  useEffect(() => {
    const on = () => setAway(window.scrollY < 480);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => saveMsgs(messages), [messages]);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => { if (open) setTimeout(() => field.current?.focus(), 30); }, [open]);
  useEffect(() => { const el = scroller.current; if (el) el.scrollTop = el.scrollHeight; }, [messages, busy, error]);

  const close = useCallback(() => { setOpen(false); setShowExport(false); setTimeout(() => launcher.current?.focus(), 0); }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (showExport) setShowExport(false); else close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, showExport, close]);

  const low = useMemo(() => lowestRows(coverageRows(model.t, model.monthAvg)), [model.t, model.monthAvg]);
  const chips = useMemo(() => starters(low, s.pattern), [low, s.pattern]);

  const ask = useCallback(async (history) => {
    setError(null);
    setBusy(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    setMessages([...history, { role: "assistant", content: "" }]);
    let text = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12).map(({ role, content }) => ({ role, content: content.slice(0, 2000) })), context: model.ready ? chatContext(s, model) : null }),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        const kind = res.status === 503 ? "off" : res.status === 404 ? "off" : "http";
        throw Object.assign(new Error(d.error || (kind === "off" ? "The chat isn't switched on yet." : "Something went wrong. Try again.")), { kind });
      }
      await readStream(res, (t) => {
        text += t;
        setMessages((m) => { const c = m.slice(); c[c.length - 1] = { role: "assistant", content: text }; return c; });
      });
    } catch (e) {
      if (e.name === "AbortError") {
        // stopped by the reader: keep what arrived
        setMessages((m) => (text ? m : m.slice(0, -1)));
      } else {
        const offline = typeof navigator !== "undefined" && navigator.onLine === false;
        setError({ kind: offline ? "offline" : e.kind || "offline", message: offline ? "You're offline. Reconnect and try again." : e.kind ? e.message : "I couldn't reach the kitchen just now. Try again in a moment." });
        setMessages((m) => (text ? m : m.slice(0, -1)));
      }
    } finally {
      abort.current = null;
      setBusy(false);
    }
  }, [s, model]);

  const send = (q) => {
    const text = String(q ?? input).trim().slice(0, 2000);
    if (!text || busy) return;
    setInput("");
    ask([...messages.filter((m) => m.content), { role: "user", content: text }]);
  };
  const retry = () => {
    const h = messages.filter((m) => m.content);
    // drop a partial answer after the last question, then ask again
    while (h.length && h[h.length - 1].role !== "user") h.pop();
    if (h.length) ask(h);
  };
  const clear = () => { abort.current?.abort(); setMessages([]); setError(null); };

  const links = {
    onOpenNutrient: (id) => { if (narrow()) close(); onOpenNutrient?.(id); },
    onJump: (id) => { if (narrow()) close(); onJump?.(id); },
  };

  return (
    <>
      {!open && (
        <button ref={launcher} type="button" className={`ar-launch${away ? " is-away" : ""}`} onClick={() => setOpen(true)} aria-haspopup="dialog">
          <Sprout /> <span>Ask Relish</span>
        </button>
      )}
      {open && (
        <div ref={panel} className="ar-panel" role="dialog" aria-modal="false" aria-labelledby="ar-title">
          <header className="ar-head">
            <Sprout className="ar-head-sprout" />
            <div className="ar-head-t">
              <h2 id="ar-title">Ask Relish</h2>
              <span>about your plan, your kitchen, your gaps</span>
            </div>
            <button type="button" className={`ar-tool${showExport ? " is-on" : ""}`} onClick={() => setShowExport((v) => !v)} aria-expanded={showExport}>Export</button>
            {messages.length > 0 && <button type="button" className="ar-tool" onClick={clear} disabled={busy}>Clear</button>}
            <button type="button" className="ar-x" onClick={close} aria-label="Close Ask Relish">×</button>
          </header>

          {showExport && <ExportMenu s={s} model={model} messages={messages.filter((m) => m.content)} onClose={() => setShowExport(false)} />}

          <div className="ar-body" ref={scroller} aria-live="polite" aria-busy={busy}>
            {messages.length === 0 && (
              <div className="ar-hello">
                <p>Hi. I can see the plan you built above{low.length ? `, and that it runs lowest on ${low.slice(0, 2).map((r) => r.label.replace(/^(?!Vitamin|Omega)\w/, (c) => c.toLowerCase())).join(" and ")}` : ""}. Ask me what to cook, swap or add. I stick to whole foods, and I'll point you to the part of the atlas that has the sources.</p>
                <div className="ar-chips">
                  {chips.map((c) => <button key={c} type="button" onClick={() => send(c)}>{c}</button>)}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`ar-msg ar-${m.role}`}>
                {m.role === "user" ? <p>{m.content}</p> : m.content ? <Rich text={m.content} {...links} /> : <p className="ar-typing" aria-label="Writing"><span /><span /><span /></p>}
              </div>
            ))}
            {error && (
              <div className={`ar-error ar-error-${error.kind}`} role="alert">
                <p>{error.message}</p>
                {error.kind !== "off" && <button type="button" onClick={retry}>Try again</button>}
                {error.kind === "off" && <p className="ar-ex-note">Meanwhile, the <button type="button" className="ar-link" onClick={() => links.onJump("questions")}>questions people actually ask</button> are answered in Plate III, and Export still works.</p>}
              </div>
            )}
          </div>

          <form className="ar-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <label htmlFor="ar-input" className="sr-only">Your question</label>
            <textarea
              id="ar-input" ref={field} rows={2} maxLength={2000} value={input} placeholder="Ask about your plan…"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
            />
            {busy
              ? <button type="button" className="ar-send ar-stop" onClick={() => abort.current?.abort()}>Stop</button>
              : <button type="submit" className="ar-send" disabled={!input.trim()}>Ask</button>}
          </form>
          <p className="ar-foot">
            An AI helper (an open model hosted by Groq). It can be wrong and isn't medical advice; pregnant, on medication or managing a condition? Check with your doctor.
            Your plan summary and messages are sent to Groq to write the answer; Relish keeps no copy.
          </p>
        </div>
      )}
    </>
  );
}
