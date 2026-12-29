#!/usr/bin/env node
// Allergies stay on the device: the account upload never carries them, and a pull never applies a cloud copy's.
// Bundle and run (the spec imports JSON, so Node needs esbuild first):
//   npx esbuild scripts/atlas/test-allergy-sync.mjs --bundle --platform=node --format=esm --outfile=$D/tas.mjs --log-level=error && node $D/tas.mjs
globalThis.localStorage = {
  _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; },
};
const { SPECS } = await import("../../src/account/specs.js");
const sp = SPECS.find((s) => s.key === "relish-plan-v2");
let fail = 0, pass = 0;
const ok = (name, cond, extra = "") => { if (cond) pass++; else { fail++; console.log(`FAIL: ${name} ${extra}`); } };
const parse = (s) => JSON.parse(s);

const full = { pattern: "vegan", allergies: ["milk"], weightKg: 60, heightCm: 160, goal: "lean", excludes: [] };
const up1 = parse(sp.out(JSON.stringify(full)));
ok("upload drops allergies", !("allergies" in up1), JSON.stringify(up1));
ok("upload keeps pattern", up1.pattern === "vegan");
ok("upload drops body numbers without consent", !("weightKg" in up1) && !("heightCm" in up1));

localStorage.setItem("relish-account-body", "1");
const up2 = parse(sp.out(JSON.stringify(full)));
ok("upload with body consent still drops allergies", !("allergies" in up2));
ok("upload with body consent keeps body numbers", up2.weightKg === 60);

// pull: a legacy cloud copy with allergies must not replace this device's answer
const cloud = JSON.stringify({ pattern: "vegan", allergies: ["milk"] });
const local1 = JSON.stringify({ pattern: "vegan", allergies: ["egg"] });
ok("pull keeps this device's allergies over a cloud copy", parse(sp.in(cloud, local1)).allergies.join() === "egg");
const pulled2 = parse(sp.in(cloud, JSON.stringify({ pattern: "vegan" })));
ok("pull with no local allergies applies none from the cloud", !("allergies" in pulled2), JSON.stringify(pulled2));
ok("pull keeps the cloud's pattern", parse(sp.in(cloud, local1)).pattern === "vegan");

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
