// One small place for "who is talking right now", shared by the narrator (src/guide/voice.js, read-aloud) and the sprite's own
// non-word sounds (relish-guide / relish-sprite-world). Rule: the NARRATOR is the only thing that reads words, and only when the
// reader switched read-aloud on. The sprite's cues call isNarrating() and wait (or play much quieter) while it is true.
// Volume and the sound toggle stay where they live now (music.js / the effects toggle); this file only carries the narrating flag.
let narrating = false;
const subs = new Set();
export const isNarrating = () => narrating;
export function setNarrating(v) { v = !!v; if (v === narrating) return; narrating = v; subs.forEach((f) => f(v)); }
export const onNarrating = (f) => { subs.add(f); return () => subs.delete(f); };
