#!/usr/bin/env node
// Tests src/shop/links.js and src/content/retailers.json against the affiliate rules
// (research/14-active/affiliate.md "Rules for Relish").
//   node scripts/shop/test-shop.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const L = await import(pathToFileURL(path.join(ROOT, "src/shop/links.js")).href);
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/retailers.json"), "utf8"));
const LIST = DATA.retailers;

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.log("FAIL", msg); } };
const byId = (id) => LIST.find((r) => r.id === id);
const AMAZON = byId("amazon-us");
const ENV_TAG = { VITE_AMAZON_TAG: "relish-20" };
const AMAZON_SENTENCE = "As an Amazon Associate I earn from qualifying purchases.";

// --- retailers.json shape and verification
ok(Array.isArray(LIST) && LIST.length >= 5, "retailers list present");
ok(typeof DATA._readme !== "undefined" && JSON.stringify(DATA._readme).includes("VITE_AMAZON_TAG"), "_readme explains the env tag");
for (const r of LIST) {
  for (const k of ["id", "name", "regions", "searchUrl", "affiliate", "disclosure", "rel", "minAge", "status"]) ok(k in r, `${r.id}: has field ${k}`);
  ok(r.status === "verified", `${r.id}: status is verified (unverified stores must not be listed)`);
  ok(typeof r.searchUrl === "string" && r.searchUrl.startsWith("https://") && r.searchUrl.includes("{q}"), `${r.id}: https search URL with {q}`);
  if (r.affiliate) {
    ok(/^VITE_[A-Z0-9_]+$/.test(r.affiliate.env) && r.affiliate.param, `${r.id}: affiliate env + param`);
    ok(r.disclosure.length > 10, `${r.id}: tagged-capable store has a disclosure`);
    ok(r.rel.includes("sponsored") && r.rel.includes("noopener"), `${r.id}: tagged rel is sponsored noopener`);
  }
  ok(!/\butm_/i.test(r.searchUrl), `${r.id}: no hand-added utm_ parameters`);
}
ok(LIST.filter((r) => r.affiliate).map((r) => r.id).join() === "amazon-us", "only Amazon US has a verified parameter tag");
ok(AMAZON.disclosure === AMAZON_SENTENCE, "Amazon disclosure is the exact required sentence");
ok(byId("instacart").minAge === 18, "Instacart minAge 18");
for (const id of ["amazon-fresh", "amazon-uk", "amazon-in", "bigbasket"]) ok(!byId(id), `${id} (UNRESOLVED) is excluded`);

// UI filter drops anything not verified, even if someone adds it later
const withBad = [...LIST, { id: "x", name: "X", regions: ["US"], searchUrl: "https://x.test/?q={q}", status: "UNRESOLVED", minAge: 0 },
  { id: "y", name: "Y", regions: ["US"], searchUrl: null, status: "verified", minAge: 0 }];
const us = L.retailersFor({ region: "US", list: withBad });
ok(!us.some((r) => r.id === "x" || r.id === "y"), "retailersFor excludes unverified / URL-less stores");
ok(us.every((r) => r.status === "verified"), "every UI store is verified");

// --- query encoding
const dal = L.searchLink(AMAZON, "dal (toor)", {});
ok(dal.href === "https://www.amazon.com/s?k=dal%20(toor)", `"dal (toor)" encoded: ${dal.href}`);
const jal = L.searchLink(byId("walmart"), "jalapeño", {});
ok(jal.href === "https://www.walmart.com/search?q=jalape%C3%B1o", `"jalapeño" encoded: ${jal.href}`);
const amp = L.searchLink(byId("kroger"), "salt & pepper #1", {});
ok(amp.href.endsWith("query=salt%20%26%20pepper%20%231"), "& and # encoded");
const ctrl = L.searchLink(AMAZON, "  red\nlentils\t ", {});
ok(ctrl.href.endsWith("k=red%20lentils"), "control chars and spaces collapsed");
const ish = L.searchLink(byId("ishopindian"), "toor dal", {});
ok(ish.href === "https://www.ishopindian.com/?target=search&mode=search&substring=toor%20dal", "query placed mid-template");
ok(L.searchTerm({ name: "White rice (dry)" }) === "White rice", "searchTerm drops (dry)");
ok(L.searchTerm({ name: "dal (toor)" }) === "dal (toor)", "searchTerm keeps other brackets");
ok(L.searchTerm({ name: "x", query: "red lentils" }) === "red lentils", "searchTerm prefers query");

// --- tag only when env set
const plain = L.searchLink(AMAZON, "red lentils", {});
ok(!plain.tagged && !plain.href.includes("tag="), "no env tag -> plain link");
ok(!plain.rel.includes("sponsored"), "plain link not marked sponsored");
const tagged = L.searchLink(AMAZON, "red lentils", ENV_TAG);
ok(tagged.tagged && tagged.href === "https://www.amazon.com/s?k=red%20lentils&tag=relish-20", `env tag -> tagged: ${tagged.href}`);
ok(tagged.rel === "sponsored noopener", "tagged rel sponsored noopener");
ok(!L.searchLink(AMAZON, "x", { VITE_AMAZON_TAG: "" }).tagged, "empty tag ignored");
ok(!L.searchLink(AMAZON, "x", { VITE_AMAZON_TAG: "bad tag&x=1" }).tagged, "malformed tag ignored");
ok(!L.searchLink(byId("walmart"), "x", ENV_TAG).tagged, "store without affiliate never tagged");

// --- contexts that must never carry tags
for (const context of ["txt", "csv", "print", "share", "calendar", "email", "agent"]) {
  ok(!L.searchLink(AMAZON, "red lentils", ENV_TAG, { context }).tagged, `no tag in ${context} context`);
}

// --- disclosure required when tagged, absent when not
ok(L.disclosureFor(AMAZON, { tagged: true, region: "US" }) === AMAZON_SENTENCE, "tagged Amazon -> exact disclosure");
ok(L.disclosureFor(AMAZON, { tagged: false, region: "US" }) === "", "untagged -> no disclosure");
ok(L.disclosureFor(AMAZON, { tagged: true, region: "UK" }).endsWith(AMAZON_SENTENCE) && L.disclosureFor(AMAZON, { tagged: true, region: "UK" }).startsWith("Ad"), "UK disclosure starts with Ad and keeps the sentence");
for (const r of LIST) {
  const l = L.searchLink(r, "rice", ENV_TAG);
  if (l.tagged) ok(L.disclosureFor(r, { tagged: true }).length > 0, `${r.id}: every tagged link has a disclosure`);
}

// --- high-school band: no tags, no Instacart
ok(L.isMinor({ band: "hs" }) && !L.isMinor({ band: "college" }) && L.isMinor({ age: 16 }) && !L.isMinor({ age: 30 }) && !L.isMinor({}), "isMinor");
const hsStores = L.retailersFor({ region: "US", band: "hs", list: LIST });
ok(!hsStores.some((r) => r.id === "instacart"), "hs band: no Instacart store");
ok(hsStores.every((r) => !L.searchLink(r, "rice", ENV_TAG, { minor: true }).tagged), "hs band: no tagged links");
ok(L.retailersFor({ region: "US", band: "adult", list: LIST }).some((r) => r.id === "instacart"), "adults see Instacart");
ok(!L.instacartState(byId("instacart"), { VITE_INSTACART_AFFILIATE: "1" }, { minor: true }).show, "hs band: Instacart button hidden");
const ic = L.instacartState(byId("instacart"), { VITE_INSTACART_AFFILIATE: "1" });
ok(ic.show && ic.tagged, "Instacart affiliate flag -> disclosure needed");
ok(!L.instacartState(byId("instacart"), {}).tagged, "no Instacart flag -> no disclosure");

// --- regions
ok(L.region("en-GB") === "UK" && L.region("en-gb") === "UK", "en-GB -> UK");
ok(L.region("en-IN") === "IN" && L.region("hi") === "IN" && L.region("hi-IN") === "IN", "en-IN / hi -> IN");
ok(L.region("en-US") === "US" && L.region("fr-FR") === "US" && L.region("") === "US", "else US");
ok(L.retailersFor({ region: "UK", list: LIST }).map((r) => r.id).join() === "ocado,tesco,sainsburys", "UK stores");
ok(L.retailersFor({ region: "IN", list: LIST }).length === 0, "IN: no verified stores yet");

// --- text and CSV
const items = [{ name: "Red lentils (dry)", qty: 250, unit: "g" }, { name: "Onion, red", qty: 2, unit: "" }, { name: 'Say "cheese"', qty: 1.25, unit: "kg" }, { name: "Line\nbreak", qty: 3, unit: "g" }, { name: "=SUM(A1)", qty: 1, unit: "g" }];
const txt = L.listText(items, "My list");
ok(txt.split("\n")[0] === "My list" && txt.includes("Red lentils (dry): 250 g") && txt.includes("Onion, red: 2") && txt.includes('Say "cheese": 1.3 kg'), "listText lines");
ok(!/https?:|tag=/.test(txt), "listText has no links or tags");
ok(L.listText([{ name: "Rice", qty: 100, unit: "g", label: "about 100 g" }]) === "Rice: about 100 g", "listText uses label");
const csv = L.listCsv(items);
const rows = csv.split("\r\n");
ok(rows[0] === "item,amount,unit", "csv header");
ok(rows[1] === "Red lentils (dry),250,g", "csv plain row");
ok(rows[2] === '"Onion, red",2,', "csv quotes commas");
ok(rows[3] === '"Say ""cheese""",1.3,kg', "csv doubles quotes");
ok(rows[4] === "Line break,3,g", "csv control chars removed from names");
ok(rows[5] === "'=SUM(A1),1,g", "csv formula guard");
ok(csv.endsWith("\r\n") && !/https?:|tag=/.test(csv), "csv CRLF end, no links");
ok(L.csvField("a\nb") === '"a\nb"' && L.csvField("a\rb") === '"a\rb"', "csvField quotes CR/LF");

// --- Instacart payload: names and grams only
const ip = L.instacartItems(items);
ok(ip[0].name === "Red lentils (dry)" && ip[0].grams === 250 && ip[2].grams === 1250 && !("grams" in ip[1]), "instacartItems grams");
ok(ip.every((x) => Object.keys(x).every((k) => ["name", "display", "grams"].includes(k))), "instacartItems sends only name/display/grams");

if (fail) { console.log(`test-shop FAILED: ${fail} of ${n}`); process.exit(1); }
console.log(`test-shop ok: ${n} tests`);
