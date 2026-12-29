// A whole track as plain text on the clipboard, so it can live in the reader's notes app.
import { useState } from "react";
import Icon from "../ui/Icon.jsx";
import { copyText } from "../lib/clip";

export default function CopyPlan({ t }) {
  const [note, setNote] = useState("");
  const copy = async () => {
    const lines = [t.name, ...t.steps.map((s) => `☐ ${s.do}: ${window.location.origin}/articles/${s.slug}`), ...(t.care ? ["", t.care] : [])];
    setNote((await copyText(lines.join("\n"))) ? "Copied. Paste it into your notes." : "Could not copy. Select the text and copy it.");
  };
  return (
    <p className="act-bar track-copy">
      <button type="button" className="act-btn" onClick={copy}><Icon name="copy" size={15} /> Copy to notes</button>
      <span className="act-note" role="status" aria-live="polite">{note}</span>
    </p>
  );
}
