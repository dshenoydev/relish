// The per-field decision when this device meets the account's copy of one state document. Pure (no browser, no
// Firebase), so scripts/accounts/test-merge.mjs runs it with simulated devices. sync.js calls it inside a Firestore
// transaction and acts on the result only after the transaction commits.
//
//   specs     the SPECS rows for this document (specs.js)
//   cloud     the document's data map as read: { <field>: { s, t } }
//   getRaw    key -> this device's localStorage string or null
//   meta      { <key>: ms of this device's last change }
//   now, max  the clock, and the largest entry the rules accept
// Returns { next: the new data map to write, or null for no write; pulls: [[spec, { s, t }, merged]] to apply locally;
//           touches: [[key, t]] change times to record without changing the value }.
export function planDoc(specs, cloud, getRaw, meta, now, max) {
  const next = { ...cloud };
  const pulls = [], touches = [];
  let changed = false;
  for (const spec of specs) {
    const raw = getRaw(spec.key);
    const s = raw == null ? null : (spec.out ? spec.out(raw) : raw);
    const lt = meta[spec.key] || 0;
    const c = cloud[spec.field];
    // collections: keep the union of both copies, both ways, whatever the times say
    if (spec.merge && c && c.s != null && raw != null && c.s !== s) {
      const local = spec.merge(c.s, raw);               // this device's full copy, private parts included
      const up = spec.out ? spec.out(local) : local;     // the account's copy
      const t = Math.max(lt, c.t || 0, 1);
      if (up !== c.s && up.length <= max) { next[spec.field] = { s: up, t }; changed = true; }
      if (local !== raw) pulls.push([spec, { s: local, t }, true]);
      continue;
    }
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
  return { next: changed ? next : null, pulls, touches };
}
