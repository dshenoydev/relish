// The per-field decision when this device meets the account's copy of one state document. Pure (no browser, no
// Firebase), so scripts/accounts/test-merge.mjs runs it with simulated devices. sync.js calls it inside a Firestore
// transaction and acts on the result only after the transaction commits.
//
//   specs     the SPECS rows for this document (specs.js)
//   cloud     the document's data map as read: { <field>: { s, t } }
//   getRaw    key -> this device's localStorage string or null
//   meta      { <key>: ms of this device's last change }
//   base      { <key>: the account's copy of that collection when this device last synced it } (three-way merges)
//   now, max  the clock, and the largest entry the rules accept
// Returns { next: the new data map to write, or null for no write; pulls: [[spec, { s, t }, merged]] to apply locally;
//           touches: [[key, t]] change times to record without changing the value; bases: [[key, s]] to remember }.
export function planDoc(specs, cloud, getRaw, meta, now, max, base = {}) {
  const next = { ...cloud };
  const pulls = [], touches = [], bases = [];
  let changed = false;
  const clamp = (t) => Math.min(Math.max(0, Math.round(t || 0)), now); // never a time from the future (rules allow +1 day)
  for (const spec of specs) {
    const raw = getRaw(spec.key);
    const lt = clamp(meta[spec.key]);
    const c = cloud[spec.field];

    // collections: three-way merge against the copy both sides last agreed on (merge.js)
    if (spec.three) {
      const cs = c ? c.s ?? null : null;
      if (raw == null && cs == null) continue;
      const r = spec.three(cs, raw, base[spec.key] ?? null);
      if (!r) continue;                                   // unreadable on this device: upload nothing, change nothing
      const t = Math.max(lt, clamp(c?.t), 1);
      let agreed = cs;
      if (r.up !== cs && r.up.length <= max) { next[spec.field] = { s: r.up, t }; changed = true; agreed = r.up; }
      if (r.local !== raw) pulls.push([spec, { s: r.local, t }, true]);
      if (agreed != null) bases.push([spec.key, agreed]);
      continue;
    }

    // settings: the newest change wins
    const s = raw == null ? null : (spec.out ? spec.out(raw) : raw);
    if (s === undefined) continue;                       // the privacy filter could not read it: fail closed
    if (!c) {
      if (s == null || s.length > max) continue;
      next[spec.field] = { s, t: lt || now };
      changed = true;
    } else if (lt > (c.t || 0)) {
      if (s != null && s.length > max) continue;
      if (c.s !== s) { next[spec.field] = { s, t: lt }; changed = true; }
    } else if ((c.t || 0) > lt) {
      if (c.s !== s) pulls.push([spec, c, false]); else touches.push([spec.key, c.t]);
    }
  }
  return { next: changed ? next : null, pulls, touches, bases };
}
