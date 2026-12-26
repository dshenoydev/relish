// The guide's read-aloud voice: ranks the voices the browser offers, remembers the reader's choice on the device.
// A website cannot reach the phone's assistant voice (Gemini, Siri, Google Assistant): the Web Speech API only lists
// the system's text-to-speech voices (MDN: SpeechSynthesis.getVoices). So we pick the best of those and let the reader choose.
// Storage keys: relish.guide.voiceName (voiceURI), relish.guide.voiceRate ("0.8".."1.3").

const NAME = "relish.guide.voiceName", RATE = "relish.guide.voiceRate";
export const RATES = [0.85, 1, 1.15, 1.3];

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private mode */ } };

export const savedName = () => get(NAME);
export const saveName = (uri) => set(NAME, uri || null);
export const savedRate = () => { const r = Number(get(RATE)); return RATES.includes(r) ? r : 1; };
export const saveRate = (r) => set(RATE, r === 1 ? null : String(r));

export const supported = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

// the page's language, e.g. "en", "hi"; falls back to the browser's
export const pageLang = () => {
  const l = (typeof document !== "undefined" && document.documentElement.lang) || (typeof navigator !== "undefined" && navigator.language) || "en";
  return l.toLowerCase();
};

// Higher = better. Names are the markers the big platforms use for their neural / enhanced voices.
export function score(v, lang = pageLang()) {
  const vl = (v.lang || "").toLowerCase().replace("_", "-"), base = lang.split("-")[0];
  const n = `${v.name} ${v.voiceURI}`.toLowerCase();
  let s = 0;
  if (vl === lang) s += 40; else if (vl.split("-")[0] === base) s += 25; else return -1;
  // a reader in India, or whose page asks for en-IN, hears Indian English first
  const inIndia = /-in$/.test(lang) || /-in$/.test((navigator.language || "").toLowerCase()) || (Intl.DateTimeFormat().resolvedOptions().timeZone || "") === "Asia/Kolkata";
  if (base === "en" && inIndia && vl === "en-in") s += 12;
  if (/natural|neural|online/.test(n)) s += 30;           // Edge/Windows "Natural", "Online (Natural)"
  if (/premium|enhanced|siri|studio|wavenet|journey|chirp/.test(n)) s += 26;
  if (/google/.test(n) && !/compact/.test(n)) s += 14;    // Chrome's Google network voices
  if (!v.localService) s += 6;                            // network voices are usually the better ones
  if (/compact|espeak|festival/.test(n)) s -= 25;         // the old robotic ones
  return s;
}

export const rank = (voices, lang = pageLang()) =>
  voices.map((v) => [v, score(v, lang)]).filter(([, s]) => s >= 0).sort((a, b) => b[1] - a[1]).map(([v]) => v);

// The list of voices comes late on many phones: it is empty on the first call and "voiceschanged" fires later.
// Some browsers never fire it, so poll a few times too. Calls back every time the list changes; returns a stopper.
export function watchVoices(cb) {
  if (!supported()) return () => {};
  const ss = window.speechSynthesis;
  let last = -1, stopped = false, tries = 0, t = 0;
  const read = () => { const l = ss.getVoices(); if (l.length !== last) { last = l.length; if (!stopped) cb(l); } };
  read();
  ss.addEventListener?.("voiceschanged", read);
  const poll = () => { if (stopped || ++tries > 12) return; read(); t = setTimeout(poll, 500); };
  t = setTimeout(poll, 500);
  return () => { stopped = true; clearTimeout(t); ss.removeEventListener?.("voiceschanged", read); };
}

// the voice to use now: the reader's pick if it is still installed, else the best for the page's language
export function chosen(voices, lang = pageLang()) {
  const uri = savedName();
  return (uri && voices.find((v) => v.voiceURI === uri)) || rank(voices, lang)[0] || null;
}

// speak(text, hooks): returns a stopper. calm = steadier pace for the sensitive pages.
export function speak(text, { voices = [], onstart, onend, onword, calm = false } = {}) {
  if (!supported()) return () => {};
  const ss = window.speechSynthesis;
  ss.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = chosen(voices.length ? voices : ss.getVoices());
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = pageLang();
  u.rate = savedRate() * (calm ? 0.92 : 1);
  u.onstart = () => onstart?.();
  u.onboundary = (e) => { if (e.name === "word" || e.name === undefined) onword?.(e.charIndex, e.charLength || (text.slice(e.charIndex).match(/^\S+/) || [""])[0].length); };
  u.onend = u.onerror = () => onend?.();
  ss.speak(u);
  return () => { ss.cancel(); onend?.(); };
}

export const label = (v) => `${v.name.replace(/^(Microsoft|Google)\s+/i, "")} · ${v.lang}${/natural|neural|online|premium|enhanced/i.test(v.name) ? " · high quality" : ""}`;

// A Range over the word at [start, start+len) of the text a Range covers (null if the page text and the spoken text differ).
export function subRange(range, start, len) {
  if (!range) return null;
  const root = range.commonAncestorContainer, w = document.createTreeWalker(root.nodeType === 3 ? root.parentNode : root, NodeFilter.SHOW_TEXT);
  let pos = 0, out = null; const r = document.createRange();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (!range.intersectsNode(n)) continue;
    const s = n === range.startContainer ? range.startOffset : 0, e = n === range.endContainer ? range.endOffset : n.length, l = e - s;
    if (!out && start < pos + l) { r.setStart(n, s + start - pos); out = true; }
    if (out && start + len <= pos + l) { r.setEnd(n, s + start + len - pos); return r; }
    pos += l;
  }
  return null;
}
