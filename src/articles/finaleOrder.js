// Reorders the finale doors for the reader's situation. Pure (node tests import it).
// A read door moves toward the front only when its target article has a variant for that situation.
// Doors move one at a time, and a move is kept only if the kind rules of arrange() still hold:
// no repeat of the last first kind, and no two doors of one kind side by side. Nothing is hidden.

const adjacentClash = (r) => r.some((d, j) => j > 0 && d.kind === r[j - 1].kind);

export function favourSituation(doors, sid, situationsOf, last = "") {
  if (!sid || !Array.isArray(doors) || doors.length === 0) return doors;
  const matches = (d) => d.kind === "read" && Boolean(d.slug) && situationsOf(d.slug).has(sid);
  if (!doors.some(matches) || adjacentClash(doors)) return doors;
  let cur = doors;
  for (const m of doors.filter(matches)) {
    const idx = cur.indexOf(m);
    if (idx <= 0) continue;
    const cand = [m, ...cur.slice(0, idx), ...cur.slice(idx + 1)];
    if (cand[0].kind === last && cand[0].kind !== "words") continue;
    if (adjacentClash(cand)) continue;
    cur = cand;
  }
  return cur;
}
