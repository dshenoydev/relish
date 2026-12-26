import { useEffect, useState } from "react";
import { RATES, rank, watchVoices, chosen, savedName, saveName, savedRate, saveRate, label, pageLang } from "./voice.js";

// Small panel under the read-aloud button: pick a voice, hear it, set the speed. Choices stay on this device.
export default function VoiceChooser({ voices, onVoices, onHear, onClose }) {
  const [rate, setRate] = useState(savedRate);
  const [pick, setPick] = useState(() => savedName() || "");
  useEffect(() => watchVoices(onVoices), []);  // eslint-disable-line react-hooks/exhaustive-deps
  const lang = pageLang();
  const list = rank(voices, lang);
  const now = chosen(voices, lang);
  const change = (uri) => { setPick(uri); saveName(uri || null); };
  const speed = (r) => { setRate(r); saveRate(r); };
  return (
    <div className="gd-vc" role="group" aria-label="Choose the reading voice">
      <p className="gd-vc-note">Voices come from your device. This is an AI voice, not a person.</p>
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
      <div className="gd-vc-row" role="radiogroup" aria-label="Speed">
        <span>Speed</span>
        {RATES.map((r) => <button key={r} type="button" role="radio" aria-checked={rate === r} onClick={() => speed(r)}>{r === 1 ? "Normal" : r < 1 ? "Slower" : r > 1.2 ? "Fastest" : "Faster"}</button>)}
      </div>
      <div className="gd-vc-row">
        <button type="button" className="gd-vc-hear" onClick={onHear}>Hear it</button>
        <button type="button" onClick={onClose}>Done</button>
      </div>
    </div>
  );
}
