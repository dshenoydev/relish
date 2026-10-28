// Reading voices: the same article, facts and sources, told for a different reader (docs/articles-reading.md,
// research/15-attention-and-voice/d-voices). The default lives in src/articles/content/<slug>.json; the others are
// overlays in src/articles/voices/<slug>.json ({ voices: { <id>: { dek, sections: [{ title, steps: [{ text, beats, mark }] }] } } })
// that replace only the words. Facts, cues, sources, the checkpoint and the take-away card never change.
import { useEffect, useState } from "react";

export const DEFAULT_VOICE = "sister";
export const VOICES = [
  { id: "sister", name: "Didi", blurb: "Warm, practical, a little funny. The default." },
  { id: "quick", name: "Quick", blurb: "Short and direct: the move, the reason, done." },
  { id: "easy", name: "Easy read", blurb: "Plain words, short sentences, the main point said twice." },
  { id: "playful", name: "Playful", blurb: "Lighter and funnier. Never about bodies." },
  { id: "deep", name: "Deep dive", blurb: "How the studies were done and how sure we can be." },
];
/** Voices allowed on `sensitive` articles (eating disorders, binge eating, new parents): no jokes, no bluntness. */
export const SENSITIVE_VOICES = new Set(["sister", "easy"]);
/** Topics where jokes would trivialise (food money): Playful is switched off. */
export const NO_PLAYFUL_TAGS = new Set(["food-insecurity", "budget", "snap", "payday", "money"]);
export const voiceOk = (id, sensitive, tags = []) =>
  VOICES.some((v) => v.id === id) && (!sensitive || SENSITIVE_VOICES.has(id)) && !(id === "playful" && tags.some((t) => NO_PLAYFUL_TAGS.has(t)));

const KEY = "relish-voice";
const ASKED = "relish-voice-asked";
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

/** The reader's chosen voice (?voice= in the URL wins, then localStorage), plus whether we've asked them yet. */
export function useVoice() {
  const [voice, setVoiceState] = useState(() => {
    let v = null;
    try { v = new URLSearchParams(window.location.search).get("voice"); } catch { /* no window */ }
    v = v || read(KEY) || DEFAULT_VOICE;
    return VOICES.some((x) => x.id === v) ? v : DEFAULT_VOICE;
  });
  const [asked, setAsked] = useState(() => read(ASKED) === "1" || !!read(KEY));
  useEffect(() => {
    const on = (e) => { if (e.key === KEY && e.newValue) setVoiceState(e.newValue); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);
  const setVoice = (v) => { setVoiceState(v); write(KEY, v); write(ASKED, "1"); setAsked(true); };
  const dismiss = () => { write(ASKED, "1"); setAsked(true); };
  return { voice, setVoice, asked, dismiss };
}

/** Swap in a voice's words, step by step; anything the overlay leaves out stays in the default voice. */
export function applyVoice(a, ov) {
  if (!a || !ov) return a;
  return {
    ...a,
    dek: ov.dek || a.dek,
    sections: (a.sections || []).map((s, i) => {
      const os = ov.sections?.[i] || {};
      return {
        ...s,
        title: os.title || s.title,
        steps: (s.steps || []).map((st, j) => {
          const o = os.steps?.[j];
          return o?.text ? { ...st, text: o.text, beats: o.beats, mark: o.mark } : st;
        }),
      };
    }),
  };
}
