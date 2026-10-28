// node scripts/you/test-finder.mjs          pure-helper tests on fake OSM elements (fixtures are test data)
// node scripts/you/test-finder.mjs --live   also runs ONE real Overpass query (Boston, 42.34,-71.09, 3 km, climbing)
//
// Tests functions/_lib/activities.js: interest resolution, request validation, costTier, normalise, ranking,
// the recommendation, the AI-text guard and the meetup links.

import assert from "node:assert/strict";
import {
  resolveInterest, parseRequest, costTier, normalise, rankVenues, processElements, recommend, guardExplanation,
  templateExplanation, meetupLinks, buildOverpassQuery, haversineKm,
} from "../../functions/_lib/activities.js";

let passed = 0;
const test = (name, fn) => {
  try { fn(); passed++; } catch (e) { console.error(`FAIL ${name}\n  ${e.message}`); process.exitCode = 1; }
};

const origin = { lat: 42.34, lon: -71.09 };
// ~0.009 deg latitude = ~1 km
const at = (dKm, east = 0) => ({ lat: origin.lat + dKm * 0.009, lon: origin.lon + east });
const el = (id, tags, dKm, type = "node") => (type === "node" ? { type, id, ...at(dKm), tags } : { type, id, center: at(dKm), tags });

const FIX = [
  el(1, { leisure: "sports_centre", sport: "climbing", name: "Fixture Climb Gym", website: "fixture-climb.example.org", opening_hours: "Mo-Su 10:00-22:00" }, 1.4),
  el(2, { leisure: "sports_centre", sport: "climbing", name: "Fixture Boulders" }, 1.2),
  el(3, { sport: "climbing", climbing: "route_bottom", name: "Some crag route" }, 0.5), // crag: not a gym
  el(4, { amenity: "dojo", name: "Fixture Dojo", fee: "yes" }, 2.3, "way"),
  el(5, { sport: "boxing", name: "Fixture Boxing Club", website: "https://boxing.example.org" }, 2.1),
  el(6, { leisure: "pitch", sport: "basketball", access: "yes" }, 0.3), // unnamed public court: kept, free
  el(7, { leisure: "pitch", sport: "basketball" }, 0.4), // unnamed, no access tag: tier check, unnamed -> dropped
  el(8, { leisure: "park", name: "Fixture Common" }, 0.8, "way"),
  el(9, { leisure: "swimming_pool", access: "private", name: "Back garden pool" }, 0.2),
  el(10, { leisure: "fitness_centre", name: "Fixture Fitness", fee: "no" }, 3.0),
  el(11, { leisure: "track", sport: "horse_racing", name: "Fixture Downs" }, 1.0),
  el(12, { leisure: "track", name: "Fixture Track" }, 2.6, "way"),
  el(1, { leisure: "sports_centre", sport: "climbing", name: "Fixture Climb Gym" }, 1.4), // duplicate id
];

test("resolveInterest maps free text", () => {
  assert.equal(resolveInterest("Rock climbing"), "climbing");
  assert.equal(resolveInterest("boxing"), "boxing");
  assert.equal(resolveInterest("Salsa"), "dance");
  assert.equal(resolveInterest("the gym"), "gym");
  assert.equal(resolveInterest("pickleball"), "team");
  assert.equal(resolveInterest("knitting"), null);
});

test("parseRequest validates and caps", () => {
  assert.equal(parseRequest({ interests: ["knitting"], lat: 1, lon: 1 }).ok, false);
  assert.equal(parseRequest({ interests: ["yoga"] }).ok, false);
  const r = parseRequest({ interests: ["yoga", "gym", "dance", "boxing", "climbing", "swimming", "running", "hiking"], lat: 42.123456, lon: -71.987654, radiusKm: 99 });
  assert.equal(r.ok, true);
  assert.equal(r.value.interests.length, 6);
  assert.equal(r.value.radiusKm, 20);
  assert.equal(r.value.lat, 42.123);
  assert.equal(r.value.lon, -71.988);
  assert.equal(parseRequest({ interests: ["yoga"], place: "Jamaica Plain" }).value.place, "Jamaica Plain");
});

test("costTier is by type, never a price", () => {
  assert.equal(costTier({ leisure: "park" }), "free");
  assert.equal(costTier({ leisure: "park", access: "private" }), "check");
  assert.equal(costTier({ leisure: "pitch", sport: "soccer", access: "yes" }), "free");
  assert.equal(costTier({ leisure: "pitch", sport: "soccer" }), "check");
  assert.equal(costTier({ leisure: "fitness_centre" }), "fee-likely");
  assert.equal(costTier({ leisure: "fitness_centre", fee: "no" }), "free");
  assert.equal(costTier({ leisure: "park", fee: "yes" }), "fee-likely");
  assert.equal(costTier({ amenity: "dancing_school" }), "fee-likely");
  assert.equal(costTier({ highway: "trailhead" }), "free");
  assert.equal(costTier({ shop: "something" }), "check");
});

test("normalise shapes a venue and drops non-matches", () => {
  const v = normalise(FIX[0], origin, ["climbing"]);
  assert.equal(v.id, "osm:node/1");
  assert.equal(v.kind, "climbing");
  assert.equal(v.website, "https://fixture-climb.example.org/");
  assert.equal(v.costTier, "fee-likely");
  assert.ok(Math.abs(v.distanceKm - 1.4) < 0.05, `distance ${v.distanceKm}`);
  assert.equal(v.bearing, 0);
  assert.equal(normalise(FIX[2], origin, ["climbing"]), null, "crag is not a gym");
  assert.equal(normalise(FIX[8], origin, ["swimming"]), null, "private pool dropped");
  assert.equal(normalise(FIX[10], origin, ["running"]), null, "horse track dropped");
  const court = normalise(FIX[5], origin, ["team"]);
  assert.equal(court.name, "Basketball court");
  assert.equal(court.named, false);
  assert.equal(court.costTier, "free");
  assert.equal(normalise(FIX[6], origin, ["team"]), null, "unnamed, not free -> dropped");
  assert.equal(normalise(FIX[3], origin, ["boxing"]).feeListed, "fee=yes");
  const park = normalise(FIX[7], origin, ["climbing"]);
  assert.equal(park.kind, "walking");
  assert.equal(park.extra, true, "park is a free fallback when not asked for");
  assert.equal(normalise({ type: "node", id: 99, lat: 1, lon: 1, tags: { leisure: "fitness_centre", name: "X", website: "javascript:alert(1)" } }, origin, ["gym"]).website, null);
});

test("rankVenues: interest > distance band > info > named", () => {
  const vs = FIX.map((e) => normalise(e, origin, ["climbing", "boxing"])).filter(Boolean);
  const ids = [...new Set(rankVenues(vs).map((v) => v.id))];
  // both climbing gyms are in the 1-2 km band; the one with website + hours wins despite being farther
  assert.ok(ids.indexOf("osm:node/1") < ids.indexOf("osm:node/2"), "info breaks the tie within a band");
  // boxing at 2.1 km (band 2) comes after both climbing gyms (band 1)
  assert.ok(ids.indexOf("osm:node/2") < ids.indexOf("osm:node/5"));
  // dojo (2.3 km, no website) after boxing club (2.1 km, website) in the same band
  assert.ok(ids.indexOf("osm:node/5") < ids.indexOf("osm:way/4"));
  // fallbacks (park, track) after every interest match even though closer
  assert.ok(ids.indexOf("osm:way/4") < ids.indexOf("osm:way/8"));
});

test("processElements dedupes and recommend spans kinds", () => {
  const ranked = processElements(FIX, origin, ["climbing", "boxing"]);
  assert.equal(ranked.filter((v) => v.id === "osm:node/1").length, 1);
  const rec = recommend(ranked);
  assert.equal(rec.picks.length, 3);
  const byId = Object.fromEntries(ranked.map((v) => [v.id, v]));
  const kinds = new Set(rec.picks.map((id) => byId[id].kind));
  assert.ok(kinds.size >= 2, "picks cover two interests");
  assert.deepEqual(rec.picks, ["osm:node/1", "osm:node/5", "osm:node/2"]);
  assert.deepEqual(rec.planB, ["osm:way/4"]);
  assert.equal(byId[rec.free].costTier, "free");
  // two branches of one chain: only one is recommended; a short list is topped up with a named free place
  const chain = processElements([
    el(21, { leisure: "sports_centre", sport: "climbing", name: "Chain Climb" }, 1.0),
    el(22, { leisure: "sports_centre", sport: "climbing", name: "Chain Climb" }, 2.5),
    el(23, { leisure: "sports_centre", sport: "climbing", name: "Other Climb" }, 3.5),
    el(24, { leisure: "park", name: "Fixture Common" }, 0.5),
  ], origin, ["climbing"]);
  assert.deepEqual(recommend(chain).picks, ["osm:node/21", "osm:node/23", "osm:node/24"]);
  const t = templateExplanation(rec, byId);
  assert.match(t, /Fixture Climb Gym, Fixture Boxing Club and Fixture Boulders/);
  assert.match(t, /Plan B is Fixture Dojo/);
});

test("guardExplanation keeps honest text, drops invented names / prices / times", () => {
  const vs = processElements(FIX, origin, ["climbing", "boxing"]);
  const ok = "Start with Fixture Climb Gym and Fixture Boxing Club, then add Fixture Boulders: one a week each for the next 3 months, and keep whichever sticks. If one falls through, Plan B is Fixture Dojo, and Fixture Common is a free public space.";
  assert.equal(guardExplanation(ok, vs), ok);
  assert.equal(guardExplanation(ok.replace("Fixture Dojo", "Harbor Boulders"), vs), null, "invented name");
  assert.equal(guardExplanation(ok + " Fixture Climb Gym costs $20 a visit.", vs), null, "price");
  assert.equal(guardExplanation(ok + " Classes run on Tuesday evenings.", vs), null, "schedule");
  assert.equal(guardExplanation(ok + " It is the best rated gym in town.", vs), null, "quality claim");
  assert.equal(guardExplanation(ok + " See www.example.org for more.", vs), null, "url");
  assert.equal(guardExplanation("Try **Fixture Dojo** now, it really is a lovely way to spend an evening.", vs), null, "markdown");
  assert.equal(guardExplanation("short", vs), null);
});

test("meetup links carry keywords only", () => {
  const links = meetupLinks(["climbing", "boxing"]);
  assert.equal(links[0].url, "https://www.meetup.com/find/?keywords=climbing");
  assert.equal(links[1].url, "https://www.meetup.com/find/?keywords=boxing");
  for (const l of links) assert.ok(!/lat|lon|location|near/i.test(l.url));
});

test("overpass query shape", () => {
  const q = buildOverpassQuery({ lat: 42.34, lon: -71.09, radiusKm: 3, interests: ["climbing"] });
  assert.match(q, /^\[out:json\]\[timeout:20\];/);
  assert.match(q, /\(around:3000,42\.34,-71\.09\)/);
  assert.match(q, /out tags center 120;/);
  assert.ok(Math.abs(haversineKm(42.34, -71.09, 42.349, -71.09) - 1.0) < 0.01);
});

console.log(`${passed} test groups passed${process.exitCode ? " (with failures above)" : ""}`);

if (process.argv.includes("--live")) {
  const q = buildOverpassQuery({ lat: 42.34, lon: -71.09, radiusKm: 3, interests: ["climbing"] });
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "Relish/1.0 (activity finder dev test)", accept: "application/json" },
    body: `data=${encodeURIComponent(q)}`,
  });
  console.log("overpass status", res.status);
  const data = await res.json();
  const venues = processElements(data.elements, origin, ["climbing"]);
  console.log(`raw elements: ${data.elements.length}; venues after normalise: ${venues.length}`);
  for (const v of venues.slice(0, 12)) console.log(`  ${v.kind.padEnd(9)} ${String(v.distanceKm).padStart(5)} km  ${v.costTier.padEnd(10)} ${v.name}${v.website ? "  (web)" : ""}`);
  const rec = recommend(venues);
  const byId = Object.fromEntries(venues.map((v) => [v.id, v]));
  console.log("template:", templateExplanation(rec, byId));
}
