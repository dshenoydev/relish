#!/usr/bin/env node
// One command for the accounts feature: node scripts/accounts/check-accounts.mjs [--rules]
//   1. src/account/sensitive.json is fresh
//   2. the rules' field lists (firebase/firestore.rules, fields()) match SPECS (src/account/specs.js) exactly,
//      and firebase.js STATE_KEYS match the rules' document names
//   3. the merge and sync simulation (test-merge.mjs) passes
//   4. with --rules: the Firestore emulator tests (test-rules.mjs, needs Java)
//   5. with --launch: /privacy has no [BLANK] left and no DRAFT banner (run before production goes on)
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const fails = [];
const run = (args) => { try { execFileSync(process.execPath, args, { cwd: ROOT, stdio: "inherit" }); } catch { fails.push(args.join(" ")); } };

run(["scripts/accounts/build-sensitive.mjs", "--check"]);

registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".json"))
      return { format: "module", source: `export default ${readFileSync(fileURLToPath(url), "utf8")};`, shortCircuit: true };
    if (url.startsWith("file:") && url.includes("/src/account/") && url.endsWith(".js"))
      return { format: "module", source: readFileSync(fileURLToPath(url), "utf8").replaceAll("import.meta.env", "({})"), shortCircuit: true };
    return nextLoad(url, context);
  },
});
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { SPECS } = await import(pathToFileURL(join(ROOT, "src/account/specs.js")).href);

const rules = readFileSync(join(ROOT, "firebase/firestore.rules"), "utf8");
const block = /function fields\(key\)\s*\{\s*return\s*\{([\s\S]*?)\}\.get\(key/.exec(rules)?.[1] || "";
const ruleFields = {};
for (const m of block.matchAll(/'(\w+)':\s*\[([^\]]*)\]/g)) ruleFields[m[1]] = [...m[2].matchAll(/'(\w+)'/g)].map((x) => x[1]).sort();
const specFields = {};
for (const s of SPECS) (specFields[s.doc] ||= []).push(s.field);
for (const k of Object.keys(specFields)) specFields[k].sort();
const same = JSON.stringify(Object.keys(ruleFields).sort().map((k) => [k, ruleFields[k]])) === JSON.stringify(Object.keys(specFields).sort().map((k) => [k, specFields[k]]));
if (!same) { console.error("rules fields() and SPECS differ:\n rules:", JSON.stringify(ruleFields), "\n SPECS:", JSON.stringify(specFields)); fails.push("rules/SPECS parity"); }
else console.log(`rules and SPECS agree: ${Object.keys(ruleFields).length} documents, ${SPECS.length} fields`);
const tooMany = Object.entries(specFields).filter(([, f]) => f.length > 12);
if (tooMany.length) { console.error("more than 12 fields in a document (the rules check at most 12):", tooMany.map((x) => x[0])); fails.push("12-field cap"); }
const dup = SPECS.map((s) => s.key).filter((k, i, a) => a.indexOf(k) !== i);
if (dup.length) { console.error("a key is saved twice:", dup); fails.push("duplicate keys"); }

const fbSrc = readFileSync(join(ROOT, "src/account/firebase.js"), "utf8");
const stateKeys = JSON.parse((/STATE_KEYS = (\[[^\]]*\])/.exec(fbSrc)?.[1] || "[]").replace(/'/g, '"')).sort();
if (JSON.stringify(stateKeys) !== JSON.stringify(Object.keys(ruleFields).sort())) { console.error("firebase.js STATE_KEYS differ from the rules:", stateKeys); fails.push("STATE_KEYS parity"); }

run(["scripts/accounts/test-merge.mjs"]);
if (process.argv.includes("--rules")) run(["scripts/accounts/test-rules.mjs"]);

if (process.argv.includes("--launch")) {
  const page = readFileSync(join(ROOT, "src/account/PrivacyPage.jsx"), "utf8");
  const blanks = [...page.matchAll(/<Blank>([^<]*)<\/Blank>/g)].map((m) => m[1]);
  if (blanks.length) { console.error("/privacy still has blanks:\n  - " + blanks.join("\n  - ")); fails.push("privacy blanks"); }
  if (/className="ac-draft"/.test(page)) { console.error("/privacy still shows the DRAFT banner"); fails.push("privacy draft"); }
}

if (fails.length) { console.error(`check-accounts FAILED: ${fails.join("; ")}`); process.exit(1); }
console.log("check-accounts ok");
