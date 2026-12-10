// Tiny D1 helpers for the active-mode functions (schema: db/active.sql). Kept thin so the node:sqlite shim in
// scripts/active/test-api.mjs only has to mimic prepare().bind().first()/all()/run() and batch().

export const first = (db, sql, ...args) => db.prepare(sql).bind(...args).first();
export const all = async (db, sql, ...args) => (await db.prepare(sql).bind(...args).all()).results || [];
export const run = (db, sql, ...args) => db.prepare(sql).bind(...args).run();
export const changes = (res) => Number(res?.meta?.changes || 0);

const B32 = "abcdefghijklmnopqrstuvwxyz234567";
/** n random characters from `alphabet` (default lowercase base32), from crypto.getRandomValues. */
export function randomId(n = 32, alphabet = B32) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  let s = "";
  for (const b of bytes) s += alphabet[b % alphabet.length]; // 256 % 32 === 0, so base32 is unbiased
  return s;
}

export const utcDay = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
