// Picture strips per article: src/articles/pics/data/<slug>.json, loaded only for an article that has one.
//   { slug, strips: { "<key>": strip } }   key: "plan.<i>" (a "Your plan this week" step) or "s<section>.<step>"
//   strip: { title, badge?: "tested" | "tradition", choice?: { id, ask, options: [{ id, label }] }, frames }
//          frames: [frame...] or, with a choice, { "<option id>": [frame...] }
//          or { same: "<key>", only?: "<option id>", title? } to reuse another strip (one of its choices).
// Frame kinds and their fields: frames.jsx; objects: objects.jsx; check: scripts/articles/check-pics.mjs.
import { useEffect, useState } from "react";

const DATA = import.meta.glob("./data/*.json", { import: "default" });
export const hasPics = (slug) => !!DATA[`./data/${slug}.json`];

export function resolveStrips(raw) {
  const out = {};
  for (const [k, s] of Object.entries(raw?.strips || {})) {
    if (!s.same) { out[k] = s; continue; }
    const base = raw.strips[s.same];
    if (!base) continue;
    out[k] = s.only ? { ...base, choice: undefined, frames: base.frames[s.only], title: s.title || base.title } : { ...base, title: s.title || base.title };
  }
  return out;
}

/** { "<key>": strip } for an article, or null while loading or when it has none. */
export function usePics(slug, off = false) {
  const [state, setState] = useState({ slug, strips: null });
  useEffect(() => {
    const load = !off && DATA[`./data/${slug}.json`];
    if (!load) { setState({ slug, strips: null }); return undefined; }
    let live = true;
    load().then((raw) => { if (live) setState({ slug, strips: resolveStrips(raw) }); }).catch(() => {});
    return () => { live = false; };
  }, [slug, off]);
  return state.slug === slug ? state.strips : null;
}
