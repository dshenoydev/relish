// What a reader can do with one action without leaving it: copy it to their notes, or share it from a phone.
import { lazy, Suspense, useEffect, useState } from "react";
import Icon from "../../ui/Icon.jsx";
import { copyText } from "../../lib/clip";
import { actionText, subSteps } from "./text.js";
import { articleUrl } from "../articleExports.js";
import { actionFor } from "./forSituation.js";
import { getVariantBlock } from "../../tailor/variants/index.js";
import "./actions.css";

const ShopPanel = lazy(() => import("./ShopPanel.jsx"));
const CookPanel = lazy(() => import("./CookPanel.jsx"));
let ACTIONS = null;
function useAction(slug, i) {
  const [all, setAll] = useState(ACTIONS);
  useEffect(() => {
    if (ACTIONS) { setAll(ACTIONS); return undefined; }
    let live = true;
    import("./data/actions.json").then((m) => { ACTIONS = m.default; if (live) setAll(ACTIONS); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return all?.[slug]?.[i] || null;
}

const HAVE = "relish.pics.have";
const haveFor = (id) => { try { return JSON.parse(localStorage.getItem(HAVE))?.[id]; } catch { return undefined; } };

export default function ActionTools({ a, i, text, strip, situation }) {
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(null); // "shop" | "cook"
  const { act, own } = actionFor(useAction(a.slug, i), getVariantBlock(a.slug, `arc.plan.${i}`), situation);
  // A panel built for another line closes. Reset during render, not in an effect: an effect runs too late, after the
  // open panel has already rendered with the new action (which may have no items or recipe).
  const [shownFor, setShownFor] = useState(situation);
  if (shownFor !== situation) { setShownFor(situation); setOpen(null); setNote(""); }
  const panel = (open === "shop" && act?.items?.length) || (open === "cook" && act?.recipe) ? open : null;
  const toggle = (k) => setOpen((o) => (o === k ? null : k));
  const extra = [act?.items?.length ? `Buy: ${act.items.join(", ")}` : "", act?.avoid ? `Skip: ${act.avoid}` : ""].filter(Boolean);
  const build = () => actionText({ text, subs: own ? subSteps(strip, text, strip?.choice && haveFor(strip.choice.id)) : [], extra, title: a.title, url: articleUrl(a) });
  const canShare = typeof navigator !== "undefined" && !!navigator.share && matchMedia("(pointer: coarse)").matches;
  const copy = async () => setNote((await copyText(build())) ? "Copied. Paste it into your notes." : "Could not copy. Select the text and copy it.");
  const share = () => navigator.share({ title: a.title, text: build() }).catch(() => {});
  return (
    <>
    <div className="act-bar">
      {act?.items?.length > 0 && <button type="button" className="act-btn is-main" aria-expanded={open === "shop"} onClick={() => toggle("shop")}><Icon name="cart" size={15} /> Shop for it</button>}
      {act?.recipe && <button type="button" className="act-btn is-main" aria-expanded={open === "cook"} onClick={() => toggle("cook")}><Icon name="bowl" size={15} /> Recipe and list</button>}
      <button type="button" className="act-btn" onClick={copy}><Icon name="copy" size={15} /> Copy to notes</button>
      {canShare && <button type="button" className="act-btn" onClick={share}><Icon name="share" size={15} /> Share</button>}
      <span className="act-note" role="status" aria-live="polite">{note}</span>
    </div>
    {panel && (
      <Suspense fallback={<p className="act-panel act-note">Opening…</p>}>
        {panel === "shop" ? <ShopPanel slug={a.slug} i={i} act={act} note={build()} /> : <CookPanel id={act.recipe} url={articleUrl(a)} />}
      </Suspense>
    )}
    </>
  );
}
