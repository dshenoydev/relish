// The "save for later" reading list. This browser only (localStorage), never sent anywhere. Newest first: ["slug", …]
import { useEffect, useState } from "react";

const KEY = "relish.later.v1";
const EVENT = "relish-later";
function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter((s) => typeof s === "string") : []; } catch { return []; } }
function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private window */ } window.dispatchEvent(new Event(EVENT)); }

export const toggleLater = (slug) => { const list = load(); save(list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list]); };

export function useLater() {
  const [list, set] = useState(load);
  useEffect(() => {
    const sync = () => set(load());
    window.addEventListener(EVENT, sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);
  return list;
}
