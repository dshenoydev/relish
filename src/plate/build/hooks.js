// Small hooks for the plate builder: speech to text, a number that counts up, and reduced motion.
import { useEffect, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
export const canListen = !!SR;

// spoken answers to "Still there?", and ways to stop by voice
const YES = /^(yes|yeah|yep|yup|i'm here|im here|still here|here|keep going|go on|carry on|continue|sure|okay|ok)\.?$/i;
const NO = /^(no|nope|no thanks|no thank you|not now|stop|stop listening|i'm done|im done|done|bye|goodbye|that's all|thats all)\.?$/i;
const STOP_AT_END = /(?:^|[\s,.])(stop listening|stop recording|i'm done|im done|i am done|that's all|thats all|that's it for now|all done)[.!]?$/i;

/** Browser speech recognition (Chrome, Edge, Safari). The browser's own speech service turns sound into words;
 *  Relish only ever sees the words. onWords(text, final, ended) fires as the words arrive: final = a pause (the words
 *  so far are settled), ended = listening stopped.
 *  Listening goes on until the person stops it (the button, or saying "stop listening" / "that's all"): browsers end a
 *  recognition session on their own after a silence or a minute or so, so a new one starts at once and its words are
 *  appended to what was heard. After `idleMs` with no words it asks "Still there?" (`asking`); "yes" (or simply
 *  carrying on) keeps going, "no" stops, and no answer within `giveUpMs` stops too. Hiding the tab stops it. */
export function useSpeech(onWords, { idleMs = 45000, giveUpMs = 20000 } = {}) {
  const [on, setOn] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const s = useRef({ want: false, rec: null, prefix: "", text: "", ask: false, drop: false, idle: 0, giveUp: 0, fails: 0 });
  const cb = useRef(onWords);
  cb.current = onWords;
  const full = (t) => (s.current.prefix && t ? s.current.prefix + " | " + t : s.current.prefix || t).trim();

  const clearTimers = () => { clearTimeout(s.current.idle); clearTimeout(s.current.giveUp); };
  const finish = () => {
    const st = s.current;
    st.want = false; st.ask = false; setAsking(false); clearTimers();
    try { st.rec?.stop(); } catch { /* already stopped */ }
  };
  const idle = () => {
    const st = s.current;
    clearTimers();
    st.idle = setTimeout(() => {
      if (!st.want) return;
      st.ask = true; setAsking(true);
      st.giveUp = setTimeout(finish, giveUpMs);
      // the answer is heard in a fresh session, so "no" isn't read as part of the plate
      try { st.rec?.stop(); } catch { /* restarts in onend */ }
    }, idleMs);
  };
  const open = () => {
    const st = s.current;
    const r = new SR();
    r.lang = (typeof navigator !== "undefined" && navigator.language) || "en-GB";
    r.interimResults = true;
    r.continuous = true;          // keep listening across pauses, so a correction can follow ("…no, I meant dal")
    r.maxAlternatives = 1;
    st.text = ""; st.drop = false;
    r.onresult = (e) => {
      // this session's words. Some Android builds repeat earlier results inside later ones; when a result starts with
      // everything heard so far, it replaces it instead of being appended.
      // A pause between results is marked " | " so the parser can end a phrase there (and a phrase it couldn't place
      // doesn't swallow the next one).
      let text = "", prevFinal = false;
      for (let i = 0; i < e.results.length; i++) {
        const t = e.results[i][0].transcript.trim();
        if (!t) continue;
        const flat = text.replace(/ \| /g, " ").toLowerCase();
        text = text && t.toLowerCase().startsWith(flat) ? t : text ? text + (prevFinal ? " | " : " ") + t : t;
        prevFinal = e.results[i].isFinal;
      }
      const final = e.results[e.results.length - 1]?.isFinal || false;
      st.fails = 0;
      if (st.ask) {
        if (final && NO.test(text)) { st.drop = true; finish(); return; }
        if (final && YES.test(text)) { st.drop = true; st.ask = false; setAsking(false); clearTimers(); idle(); try { r.stop(); } catch { /* restarts */ } return; }
        if (NO.test(text) || YES.test(text) || !final && text.split(" ").length < 2) return;   // still answering
        st.ask = false; setAsking(false); clearTimers();                                     // they just carried on
      }
      idle();
      const m = final && STOP_AT_END.exec(text);
      if (m) {
        st.text = text.slice(0, m.index).trim();
        if (st.text || st.prefix) cb.current(full(st.text), true, false);
        finish();
        return;
      }
      st.text = text;
      // a pause gives a final result for the part said so far (its open phrase can commit); the utterance, and with
      // it the chance to correct earlier phrases, only ends when listening stops
      cb.current(full(text), final, false);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { setError("blocked"); st.want = false; }
      else if (e.error === "audio-capture") { setError("other"); st.want = false; }
      else if (e.error !== "no-speech" && e.error !== "aborted") st.fails++;
    };
    r.onend = () => {
      if (!st.drop && st.text) st.prefix = full(st.text);
      st.text = "";
      // a network hiccup can end sessions back to back: give up after a few in a row
      if (st.want && st.fails < 4) { setTimeout(() => { if (st.want) { try { open(); } catch { finish(); } } }, st.fails ? 600 : 120); return; }
      st.want = false; setOn(false); setAsking(false); clearTimers();
      const said = st.prefix;
      st.prefix = "";
      if (said) cb.current(said, true, true);
      else if (st.fails >= 4) setError("other");
    };
    st.rec = r;
    r.start();
  };
  const start = () => {
    const st = s.current;
    if (!SR || st.want) return;
    Object.assign(st, { want: true, prefix: "", text: "", ask: false, drop: false, fails: 0 });
    setError(""); setAsking(false);
    try { open(); setOn(true); idle(); } catch { st.want = false; setOn(false); }
  };
  // stop when the tab is hidden or the page goes away
  useEffect(() => {
    const vis = () => { if (document.hidden && s.current.want) finish(); };
    document.addEventListener("visibilitychange", vis);
    return () => { document.removeEventListener("visibilitychange", vis); s.current.want = false; clearTimers(); try { s.current.rec?.abort(); } catch { /* gone */ } };
  }, []);
  const keep = () => { const st = s.current; st.ask = false; setAsking(false); clearTimers(); if (st.want) idle(); };
  return { on, asking, error, start, stop: finish, keep };
}

export function useReducedMotion() {
  const [r, set] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => set(m.matches);
    m.addEventListener?.("change", f);
    return () => m.removeEventListener?.("change", f);
  }, []);
  return r;
}

/** Eases a displayed number toward `value` (easeOutCubic). */
export function useTween(value, ms = 650) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce) { setShown(value); from.current = value; return; }
    const a = from.current, t0 = performance.now();
    let raf;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      const v = a + (value - a) * e;
      setShown(v);
      from.current = v;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms, reduce]);
  return shown;
}
