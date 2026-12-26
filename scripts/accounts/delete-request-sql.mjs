#!/usr/bin/env node
// For an email deletion request (docs/accounts-delete-requests.md): prints the SQL that removes one person's active-mode
// data from the D1 database, the same effect as DELETE /api/active/me (functions/_lib/activeSrv.js deleteAll), plus a
// read-back query that must print all zeros.
//   node scripts/accounts/delete-request-sql.mjs <uid>            -> the two commands to run, with wrangler
//   node scripts/accounts/delete-request-sql.mjs <uid> --sql      -> just the delete SQL (tests use this)
// It never connects to anything itself. The uid is the "User UID" from Firebase > Authentication > Users.
const uid = process.argv[2] || "";
if (!/^[A-Za-z0-9]{1,128}$/.test(uid)) { console.error("usage: delete-request-sql.mjs <Firebase User UID (letters and digits only)>"); process.exit(2); }

export const deleteSql = (u) => [
  `DELETE FROM crew_members WHERE uid = '${u}';`,
  `DELETE FROM crew_counts WHERE uid = '${u}';`,
  // crews they owned: pass to the longest-standing remaining member, or remove the crew if nobody is left
  `UPDATE crews SET owner = (SELECT m.uid FROM crew_members m WHERE m.code = crews.code ORDER BY m.joined LIMIT 1) WHERE owner = '${u}' AND EXISTS (SELECT 1 FROM crew_members m WHERE m.code = crews.code);`,
  `DELETE FROM crew_counts WHERE code IN (SELECT code FROM crews WHERE owner = '${u}');`,
  `DELETE FROM crews WHERE owner = '${u}';`,
  `DELETE FROM tokens WHERE uid = '${u}';`,
  `DELETE FROM cal WHERE uid = '${u}';`,
  `DELETE FROM users WHERE uid = '${u}';`,
].join(" ");
export const checkSql = (u) => `SELECT (SELECT COUNT(*) FROM users WHERE uid = '${u}') AS users, (SELECT COUNT(*) FROM tokens WHERE uid = '${u}') AS tokens, (SELECT COUNT(*) FROM crew_members WHERE uid = '${u}') AS crew_members, (SELECT COUNT(*) FROM crew_counts WHERE uid = '${u}') AS crew_counts, (SELECT COUNT(*) FROM crews WHERE owner = '${u}') AS crews_owned, (SELECT COUNT(*) FROM cal WHERE uid = '${u}') AS cal;`;

if (process.argv.includes("--sql")) console.log(deleteSql(uid));
else {
  console.log("1. Delete (run from the repository folder):");
  console.log(`npx wrangler d1 execute relish-active --remote --command "${deleteSql(uid)}"`);
  console.log("\n2. Check: every number must be 0");
  console.log(`npx wrangler d1 execute relish-active --remote --command "${checkSql(uid)}"`);
}
