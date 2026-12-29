// What the guide remembers, on this device only, and only what helps: whether it played with a letter by itself on the
// last page (it never does that two pages running unless the reader has tapped it since).
const KEY = "relish.guide.play";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } };

export function mayPlayAlone(path = location.pathname) {
  const m = read();
  if (!m.alone || m.tapped) return true;
  if (m.alone !== path) write({ ...m, alone: null });   // this page sits it out; the next may play
  return false;
}
export const played = (path = location.pathname) => write({ alone: path, tapped: false });
export const tapped = () => write({ ...read(), tapped: true });
