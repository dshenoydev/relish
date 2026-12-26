import { useEffect, useRef, useState } from "react";
import { RATES, rank, watchVoices, chosen, savedName, saveName, savedRate, saveRate, label, pageLang } from "./voice.js";

// A panel above the guide bar (it has room there; the speech bubble does not): pick a voice, hear it, set the speed. Choices stay on this device.
export default function VoiceChooser({ voices, onVoices, onHear, onClose }) {
  const [rate, setRate] = useState(savedRate);
  const [pick, setPick] = useState(() => savedName() || "");
  useEffect(() => watchVoices(onVoices), []);  // eslint-disable-line react-hooks/exhaustive-deps
  const box = useRef(null);
  useEffect(() => {
    box.current?.focus();
    const key = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key);
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps
  const lang = pageLang();
  const list = rank(voices, lang);
  const now = chosen(voices, lang);
  const change = (uri) => { setPick(uri); saveName(uri || null); };
  const speed = (r) => { setRate(r); saveRate(r); };
  return (
    <section ref={box} tabIndex={-1} className="gd-vc" role="dialog" aria-label="Reading voice" data-no-gloss>
      <p className="gd-vc-h">Reading voice</p>
      {voices.length === 0
        ? <p className="gd-vc-note">Looking for voices on your device…</p>
        : list.length === 0
          ? <p className="gd-vc-note">Your device has no voice for this page's language.</p>
          : (
            <label className="gd-vc-row">
              <span>Voice</span>
              <select value={pick && list.some((v) => v.voiceURI === pick) ? pick : ""} onChange={(e) => change(e.target.value)}>
                <option value="">Best for this page{now ? ` (${label(now)})` : ""}</option>
                {list.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{label(v)}</option>)}
              </select>
            </label>
          )}
      <div className="gd-vc-row">
        <span>Speed</span>
        <div className="gd-vc-seg" role="radiogroup" aria-label="Speed">
        {RATES.map((r) => <button key={r} type="button" role="radio" aria-checked={rate === r} onClick={() => speed(r)}>{r === 1 ? "Normal" : r < 1 ? "Slower" : r > 1.2 ? "Fastest" : "Faster"}</button>)}
        </div>
      </div>
      <div className="gd-vc-end">
        <p className="gd-vc-note">An AI voice from your device, not a person.</p>
        <button type="button" className="gd-vc-hear" onClick={onHear}>Hear it</button>
        <button type="button" onClick={onClose}>Done</button>
      </div>
    </section>
  );
}
