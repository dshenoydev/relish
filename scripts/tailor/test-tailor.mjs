// Node tests for the tailoring core: profile, picker, and the first-slice variant data.
// Run: node --test scripts/tailor/test-tailor.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SITUATIONS, SITUATION_IDS, Q1_ANSWERS, SURVEY_SETTING } from "../../src/tailor/situations.js";
import { pickVariant } from "../../src/tailor/pick.js";
import { readProfile, writeProfile, clearProfile, cleanProfile, PROFILE_KEY, COOK_IDS, EQUIPMENT_IDS } from "../../src/tailor/profile.js";

const memStore = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
};

test("profile: unknown or missing situation is 'not sure' (null)", () => {
  assert.deepEqual(cleanProfile(null), { situation: null, cooks: null, equipment: null });
  assert.deepEqual(cleanProfile({ situation: "ethnicity_x" }), { situation: null, cooks: null, equipment: null });
  assert.deepEqual(cleanProfile({ situation: "dining_hall" }), { situation: "dining_hall", cooks: null, equipment: null });
});

test("profile: round-trip on device store, and a corrupt value does not throw", () => {
  const s = memStore();
  assert.equal(readProfile(s).situation, null);
  assert.equal(writeProfile(s, { situation: "home_kitchen" }), true);
  assert.equal(readProfile(s).situation, "home_kitchen");
  s._m.set(PROFILE_KEY, "{not json");
  assert.equal(readProfile(s).situation, null);
  assert.equal(clearProfile(s), true);
  assert.equal(readProfile(s).situation, null);
});

test("profile: a store that throws (blocked storage) gives no profile, no crash", () => {
  const bad = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => { throw new Error("blocked"); } };
  assert.equal(readProfile(bad).situation, null);
  assert.equal(writeProfile(bad, { situation: "dining_hall" }), false);
  assert.equal(clearProfile(bad), false);
});

test("picker: no situation returns the default and no reason", () => {
  const block = { default: "D", variants: { dining_hall: "H" } };
  const r = pickVariant(block, null);
  assert.equal(r.text, "D");
  assert.equal(r.reason, null);
  assert.deepEqual(r.others, ["dining_hall"]);
});

test("picker: a situation with a variant returns it, with the 'because you said' reason", () => {
  const block = { default: "D", variants: { dining_hall: "H" } };
  const r = pickVariant(block, "dining_hall");
  assert.equal(r.text, "H");
  assert.equal(r.situation, "dining_hall");
  assert.equal(r.reason, `because you said ${SITUATIONS.dining_hall.label}`);
  assert.deepEqual(r.others, ["default"]);
});

test("picker: a situation with no variant falls back to default (no reason shown)", () => {
  const block = { default: "D", variants: { dining_hall: "H" } };
  const r = pickVariant(block, "own_kitchen");
  assert.equal(r.text, "D");
  assert.equal(r.reason, null);
});

test("picker: a bare string block is treated as the default", () => {
  assert.equal(pickVariant("plain", "dining_hall").text, "plain");
});

test("picker: a missing block does not crash and gives empty text", () => {
  assert.equal(pickVariant(null, "dining_hall").text, "");
  assert.equal(pickVariant(undefined, null).text, "");
});

test("picker: an empty-string variant falls back to the default", () => {
  const r = pickVariant({ default: "D", variants: { dining_hall: "   " } }, "dining_hall");
  assert.equal(r.text, "D");
  assert.equal(r.reason, null);
});

test("picker: an unknown situation id falls back to the default, with no raw id in the reason", () => {
  const r = pickVariant({ default: "D", variants: { xyz: "X" } }, "xyz");
  assert.equal(r.text, "D");
  assert.equal(r.reason, null);
});

test("profile: writing with no store returns false (nothing was saved)", () => {
  assert.equal(writeProfile(undefined, { situation: "dining_hall" }), false);
});

test("every Q1 answer that maps to a situation is a real situation", () => {
  for (const [, sid] of Object.entries(Q1_ANSWERS)) {
    if (sid !== null) assert.ok(SITUATION_IDS.includes(sid), `unknown situation ${sid}`);
  }
});

test("first slice data: every block's default equals the article's own text, and every variant passes the guards", () => {
  const tailorUrl = new URL("../../src/tailor/variants/vegetarian-muscle.json", import.meta.url);
  const articleUrl = new URL("../../src/articles/content/vegetarian-muscle.json", import.meta.url);
  const data = JSON.parse(readFileSync(tailorUrl, "utf8"));
  const article = JSON.parse(readFileSync(articleUrl, "utf8"));
  const meat = /\b(chicken|beef|mutton|lamb|pork|fish|prawn|deli|ham|turkey|bacon|meat)\b/i;
  const numericTarget = /\b\d+\s*(kcal|cal|calories|kj|kJ|grams?|g)\b/i;
  const shaming = /\b(lose|burn|cheat|guilt|clean eating|detox|bad food|sinful)\b/i;
  const pathValue = (p) => p.split(".").reduce((o, k) => (o == null ? undefined : o[k]), article);
  assert.ok(Object.keys(data.blocks).length >= 2, "the two plan lines");
  for (const [path, block] of Object.entries(data.blocks)) {
    // skim.0 is the article's own skim line; arc.plan.N is the article's own plan line.
    const own = path.startsWith("skim.") ? article.skim[Number(path.split(".")[1])] : pathValue(path);
    assert.equal(block.default, own, `default for ${path} must equal the article's text`);
    const ks = Object.keys(block.variants);
    assert.ok(ks.length >= 1, `${path}: at least one variant`);
    for (const k of ks) assert.ok(SURVEY_SETTING.includes(k), `${path}: variant ${k} is not a survey situation`);
    for (const [sid, text] of Object.entries(block.variants)) {
      assert.ok(SITUATION_IDS.includes(sid), `variant for unknown situation ${sid} at ${path}`);
      assert.ok(text.length > 20, `variant ${sid} at ${path} too short`);
      assert.ok(!meat.test(text), `meat word in vegetarian article variant ${sid} at ${path}`);
      assert.ok(!numericTarget.test(text), `numeric target in ${sid} at ${path}`);
      assert.ok(!shaming.test(text), `shaming or weight wording in ${sid} at ${path}`);
    }
  }
});


test("profile: cooking frequency accepts only known ids", () => {
  assert.equal(cleanProfile({ cooks: "rarely" }).cooks, "rarely");
  assert.equal(cleanProfile({ cooks: "always" }).cooks, null);
  assert.equal(cleanProfile({}).cooks, null);
  for (const id of COOK_IDS) assert.equal(cleanProfile({ cooks: id }).cooks, id);
});

test("profile: equipment keeps only known ids, de-duplicated; an empty list is not sure", () => {
  assert.deepEqual(cleanProfile({ equipment: ["stove", "stove", "bogus", "microwave"] }).equipment, ["stove", "microwave"]);
  assert.equal(cleanProfile({ equipment: ["bogus"] }).equipment, null);
  assert.equal(cleanProfile({ equipment: [] }).equipment, null);
  assert.equal(cleanProfile({ equipment: "stove" }).equipment, null);
  for (const id of EQUIPMENT_IDS) assert.deepEqual(cleanProfile({ equipment: [id] }).equipment, [id]);
});

test("profile: a stored profile with all three answers round-trips", () => {
  const s = memStore();
  writeProfile(s, { situation: "home_kitchen", cooks: "most_days", equipment: ["stove", "kettle_only"] });
  assert.deepEqual(readProfile(s), { situation: "home_kitchen", cooks: "most_days", equipment: ["stove", "kettle_only"] });
});

test("profile: 'none of these' stands alone even in hand-edited storage", () => {
  assert.deepEqual(cleanProfile({ equipment: ["none", "stove"] }).equipment, ["none"]);
  assert.deepEqual(cleanProfile({ equipment: ["stove", "none"] }).equipment, ["none"]);
});

test("profile: a non-string cooks value is not sure", () => {
  assert.equal(cleanProfile({ cooks: 3 }).cooks, null);
  assert.equal(cleanProfile({ cooks: ["rarely"] }).cooks, null);
});

test("every survey situation is a real situation and has a label", () => {
  for (const id of SURVEY_SETTING) {
    assert.ok(SITUATIONS[id], `survey offers unknown situation ${id}`);
    assert.ok(SITUATIONS[id].answer && SITUATIONS[id].answer.length > 3, `no answer text for ${id}`);
  }
});
