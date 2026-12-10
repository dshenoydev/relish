// Prints the wrangler command that applies db/active.sql to the relish-active D1 database. It never runs it:
// local runs are harmless, but --remote touches the live database, so a person types that one.
//   node scripts/active/migrate.mjs            -> the --local command
//   node scripts/active/migrate.mjs --remote   -> the --remote command (copy, read, then run it yourself)
const where = process.argv.includes("--remote") ? "--remote" : "--local";
console.log(`npx wrangler d1 execute relish-active --file db/active.sql ${where}`);
if (where === "--remote") console.log("(The live database. The schema is idempotent, CREATE ... IF NOT EXISTS, but check before you run it.)");
