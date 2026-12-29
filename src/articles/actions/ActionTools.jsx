// What a reader can do with one action without leaving it: copy it to their notes, or share it from a phone.
import { useState } from "react";
import Icon from "../../ui/Icon.jsx";
import { copyText } from "../../lib/clip";
import { actionText, subSteps } from "./text.js";
import { articleUrl } from "../articleExports.js";
import "./actions.css";

const HAVE = "relish.pics.have";
const haveFor = (id) => { try { return JSON.parse(localStorage.getItem(HAVE))?.[id]; } catch { return undefined; } };

export default function ActionTools({ a, text, strip }) {
  const [note, setNote] = useState("");
  const build = () => actionText({ text, subs: subSteps(strip, text, strip?.choice && haveFor(strip.choice.id)), title: a.title, url: articleUrl(a) });
  const canShare = typeof navigator !== "undefined" && !!navigator.share && matchMedia("(pointer: coarse)").matches;
  const copy = async () => setNote((await copyText(build())) ? "Copied. Paste it into your notes." : "Could not copy. Select the text and copy it.");
  const share = () => navigator.share({ title: a.title, text: build() }).catch(() => {});
  return (
    <div className="act-bar">
      <button type="button" className="act-btn" onClick={copy}><Icon name="copy" size={15} /> Copy to notes</button>
      {canShare && <button type="button" className="act-btn" onClick={share}><Icon name="share" size={15} /> Share</button>}
      <span className="act-note" role="status" aria-live="polite">{note}</span>
    </div>
  );
}
