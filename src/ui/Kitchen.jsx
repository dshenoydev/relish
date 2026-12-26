// Cutesy mode only: four little kitchen tools, as you would use them for real. Pick one, then tap a line of text on the page.
//   Salt   a pinch of grains falls on it and it is "salted" (a pale shimmer)
//   Season a little shake of spice colours and a warm wash
//   Mix    the line is stirred (a wobble)
//   Batch  the line goes into your batch; "Copy my batch" copies the lines you batched
// Tapping a tool plays its own little animation straight away. Links, buttons and folds keep working as normal: only
// plain text answers to the tools. Nothing is sent anywhere. Reduced motion: no falling or wobbling; the mark stays.
import { useCallback, useEffect, useRef, useState } from "react";
import PixelIcon from "./PixelIcon.jsx";
import { useWorld } from "./world.jsx";
import { isStill } from "./still.js";
import "./kitchen.css";

const TOOLS = [
  { id: "salt", icon: "salt", label: "Salt", hint: "Tap a line to salt it." },
  { id: "season", icon: "chili", label: "Season", hint: "Tap a line to season it." },
  { id: "mix", icon: "spoon", label: "Mix", hint: "Tap a line to stir it." },
  { id: "batch", icon: "tiffin", label: "Batch", hint: "Tap the lines you want to keep." },
];
const TEXT = "p, li, h2, h3, blockquote, figcaption, dd";
const SKIP = "a, button, summary, input, select, textarea, label, .ks, nav, footer, [data-no-gloss]";
const COLORS = { salt: ["#ffffff", "#f1efe8", "#dcd8cc"], season: ["#d9483b", "#f4c542", "#5fae4a", "#c45a14"] };
const calm = () => isStill() || (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);

function grains(kind, x, y, host) {
  if (calm()) return;
  for (let i = 0; i < 16; i++) {
    const g = document.createElement("i"); g.className = "ks-grain";
    const c = COLORS[kind]; g.style.cssText = `left:${x + (Math.random() - .5) * 90}px;top:${y - 24 + Math.random() * 10}px;background:${c[i % c.length]};--dx:${(Math.random() - .5) * 28}px;--dy:${36 + Math.random() * 40}px;animation-delay:${i * 18}ms`;
    host.appendChild(g); setTimeout(() => g.remove(), 1100);
  }
}

export default function KitchenShelf({ className = "" }) {
  const [look] = useWorld();
  const [tool, setTool] = useState(null);
  const [batch, setBatch] = useState(0);
  const [play, setPlay] = useState(null);
  const [msg, setMsg] = useState("");
  const layer = useRef(null), kept = useRef(new Map());
  const cozy = look === "cozy";

  const pick = (id) => {
    setTool((t) => (t === id ? null : id)); setPlay(id); setTimeout(() => setPlay(null), 900);
    const r = document.querySelector(`.ks-tool[data-tool="${id}"]`)?.getBoundingClientRect();
    if (r && (id === "salt" || id === "season") && layer.current) grains(id, r.left + r.width / 2, r.bottom, layer.current);
  };

  const apply = useCallback((e) => {
    if (!tool) return;
    const t = e.target; if (!t.closest || t.closest(SKIP)) return;
    const el = t.closest(TEXT); if (!el || !el.closest("main")) return;
    const r = el.getBoundingClientRect();
    if (tool === "batch") {
      if (kept.current.has(el)) { kept.current.delete(el); el.removeAttribute("data-ks-batched"); }
      else { kept.current.set(el, el.innerText.trim()); el.setAttribute("data-ks-batched", ""); }
      setBatch(kept.current.size); return;
    }
    if (tool === "mix") { el.classList.remove("ks-stir"); void el.offsetWidth; el.classList.add("ks-stir"); setTimeout(() => el.classList.remove("ks-stir"), 700); return; }
    el.setAttribute(tool === "salt" ? "data-ks-salted" : "data-ks-seasoned", "");
    if (layer.current) grains(tool, e.clientX, e.clientY, layer.current);
    void r;
  }, [tool]);
  useEffect(() => { document.addEventListener("click", apply); return () => document.removeEventListener("click", apply); }, [apply]);
  useEffect(() => () => { for (const el of kept.current.keys()) el.removeAttribute("data-ks-batched"); }, []);
  useEffect(() => { document.documentElement.toggleAttribute("data-ks-on", !!tool && cozy); return () => document.documentElement.removeAttribute("data-ks-on"); }, [tool, cozy]);

  const copy = async () => { try { await navigator.clipboard.writeText([...kept.current.values()].map((t) => "- " + t).join("\n")); setMsg("Copied your batch."); } catch { setMsg("Your browser would not let us copy."); } setTimeout(() => setMsg(""), 2500); };
  const clear = () => { for (const el of kept.current.keys()) el.removeAttribute("data-ks-batched"); kept.current.clear(); setBatch(0); };

  if (!cozy) return null;
  const cur = TOOLS.find((x) => x.id === tool);
  return (
    <section className={"ks " + className} aria-label="Your kitchen tools" data-no-gloss>
      <div className="ks-row">
        <span className="ks-title">Your kitchen</span>
        {TOOLS.map((x) => (
          <button key={x.id} type="button" className={"ks-tool" + (play === x.id ? " is-play" : "")} data-tool={x.id} aria-pressed={tool === x.id} onClick={() => pick(x.id)}>
            <PixelIcon name={x.icon} size={30} /><span>{x.label}</span>
          </button>
        ))}
      </div>
      <p className="ks-hint" aria-live="polite">{cur ? cur.hint + " Tap the tool again to put it down." : "Pick a tool, then tap a line of text, just like in a real kitchen."}{msg ? ` ${msg}` : ""}</p>
      {batch > 0 && <p className="ks-batch"><b>Batched: {batch}</b> <button type="button" onClick={copy}>Copy my batch</button> <button type="button" onClick={clear}>Empty it</button></p>}
      <div ref={layer} className="ks-layer" aria-hidden="true" />
    </section>
  );
}
