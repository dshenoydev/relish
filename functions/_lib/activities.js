// Pure helpers for the Activity Finder (functions/api/activities.js, src/you/ActivityFinder.jsx,
// scripts/you/test-finder.mjs). No Workers or Node APIs in here, so the function, the browser bundle and the
// node test can all import it.
//
// TRUTH RULE: every venue, name, address, website and fee note comes from an OpenStreetMap element returned by
// Overpass. Nothing here invents a place. The only things we derive are (a) which interest a place matches,
// (b) distance/bearing (maths), and (c) costTier, which is an ESTIMATE FROM THE TYPE OF PLACE, never a price.
//
// TAGS. Each interest lists Overpass selectors and a predicate that mirrors them (the predicate assigns `kind`
// to whatever comes back). Usage counts checked on taginfo.openstreetmap.org (api/4/tag/stats) on 2026-10-28:
//   sport=climbing 89k (but ~65k of those are crags/routes: climbing=route_bottom|crag, natural=cliff, so we only
//     take it together with leisure=sports_centre|fitness_centre|sports_hall = climbing gyms)
//   sport=boxing 1.5k, martial_arts 1.3k, kickboxing 318, judo 688, karate 927, taekwondo 843; amenity=dojo 9.8k
//   leisure=dance 11.9k, amenity=dancing_school 4.4k, sport=dance 261
//   sport=yoga 7.7k, sport=pilates 1.8k
//   leisure=fitness_centre 110k, leisure=fitness_station 104k (outdoor gym kit, free)
//   leisure=swimming_pool 3.1M (mostly private back-garden pools, so only with access=yes|public or as part of a
//     sports centre), sport=swimming 110k
//   leisure=track 167k (filtered to sport running|athletics or no sport, so horse/motor tracks drop out),
//     sport=athletics 76k, sport=running 71k
//   leisure=pitch 2.9M with sport=soccer 663k, basketball 353k, tennis 603k, volleyball 36k, cricket 18k,
//     table_tennis 55k, badminton 11k
//   amenity=bicycle_rental 95k; leisure=park 1.3M; leisure=nature_reserve 151k; highway=trailhead 19k
//   amenity=cooking_school 148 (rare: most places will show none, and the meetup links carry that interest)

export const ATTRIBUTION = {
  text: "© OpenStreetMap contributors",
  license: "ODbL",
  url: "https://www.openstreetmap.org/copyright",
};

export const RADII = [2, 5, 10, 20];
export const MAX_INTERESTS = 6;
export const MAX_RADIUS_KM = 20;

const has = (v, words) => typeof v === "string" && v.split(";").some((x) => words.includes(x.trim()));
const re = (words) => `"(^|;)(${words.join("|")})(;|$)"`;

const COMBAT = ["boxing", "martial_arts", "kickboxing", "judo", "karate", "taekwondo", "muay_thai", "mma", "jiu-jitsu", "aikido", "wrestling"];
const TEAM = ["soccer", "basketball", "volleyball", "cricket", "tennis", "table_tennis", "badminton", "rugby_union", "american_football", "baseball", "softball", "netball", "field_hockey", "ultimate"];
const GYMISH = ["sports_centre", "fitness_centre", "sports_hall"];

// fee: the type of place usually charges (membership, class or entry fee). free: public space by tag.
export const INTERESTS = [
  {
    id: "climbing", label: "Climbing", icon: "🧗", words: ["climb", "boulder", "bouldering"],
    q: [`nw["leisure"~"^(${GYMISH.join("|")})$"]["sport"~${re(["climbing"])}]`],
    match: (t) => GYMISH.includes(t.leisure) && has(t.sport, ["climbing"]),
  },
  {
    id: "boxing", label: "Boxing & martial arts", icon: "🥊", words: ["box", "boxing", "martial", "kickbox", "judo", "karate", "taekwondo", "muay", "mma", "bjj", "jiu", "self-defence", "self-defense", "fight"],
    q: [`nw["sport"~${re(COMBAT)}]["name"]`, `nw["amenity"="dojo"]`],
    match: (t) => t.amenity === "dojo" || (has(t.sport, COMBAT) && !!t.name),
  },
  {
    id: "dance", label: "Dance", icon: "💃", words: ["dance", "dancing", "salsa", "bhangra", "bharatanatyam", "kathak", "ballet", "hip hop", "hip-hop", "zumba"],
    q: [`nw["leisure"="dance"]`, `nw["amenity"="dancing_school"]`, `nw["sport"~${re(["dance"])}]`],
    match: (t) => t.leisure === "dance" || t.amenity === "dancing_school" || has(t.sport, ["dance"]),
  },
  {
    id: "yoga", label: "Yoga & pilates", icon: "🧘", words: ["yoga", "pilates", "stretch", "mobility"],
    q: [`nw["sport"~${re(["yoga", "pilates"])}]`],
    match: (t) => has(t.sport, ["yoga", "pilates"]),
  },
  {
    id: "gym", label: "Gym & lifting", icon: "🏋️", words: ["gym", "lift", "lifting", "weights", "strength", "fitness", "crossfit", "workout", "calisthenics"],
    q: [`nw["leisure"="fitness_centre"]`, `nw["leisure"="fitness_station"]`],
    match: (t) => t.leisure === "fitness_centre" || t.leisure === "fitness_station",
  },
  {
    id: "swimming", label: "Swimming", icon: "🏊", words: ["swim", "swimming", "pool", "laps", "aqua"],
    q: [`nw["leisure"="swimming_pool"]["access"~"^(yes|public)$"]`, `nw["leisure"~"^(sports_centre|swimming_area)$"]["sport"~${re(["swimming"])}]`],
    match: (t) => (t.leisure === "swimming_pool" && /^(yes|public)$/.test(t.access || ""))
      || ((t.leisure === "sports_centre" || t.leisure === "swimming_area") && has(t.sport, ["swimming"])),
  },
  {
    id: "running", label: "Running", icon: "🏃", words: ["run", "running", "jog", "jogging", "track", "5k", "marathon", "athletics"],
    q: [`nw["leisure"="track"]["sport"~${re(["running", "athletics"])}]`, `nw["leisure"="track"][!"sport"]`],
    match: (t) => t.leisure === "track" && (!t.sport || has(t.sport, ["running", "athletics"])),
  },
  {
    id: "team", label: "Team sports & courts", icon: "⚽", words: ["team", "football", "soccer", "basketball", "volleyball", "cricket", "tennis", "badminton", "pickleball", "table tennis", "rugby", "hockey", "frisbee", "ultimate", "league", "court"],
    q: [`nw["leisure"="pitch"]["sport"~${re(TEAM)}]`],
    match: (t) => t.leisure === "pitch" && has(t.sport, TEAM),
  },
  {
    id: "cycling", label: "Cycling", icon: "🚲", words: ["cycle", "cycling", "bike", "biking", "bicycle"],
    q: [`nw["amenity"="bicycle_rental"]`],
    match: (t) => t.amenity === "bicycle_rental",
  },
  {
    id: "hiking", label: "Hiking & nature", icon: "🥾", words: ["hike", "hiking", "trail", "nature", "outdoors", "trek", "trekking", "forest"],
    q: [`nwr["leisure"="nature_reserve"]["name"]`, `nw["highway"="trailhead"]`],
    match: (t) => t.leisure === "nature_reserve" || t.highway === "trailhead",
  },
  {
    id: "walking", label: "Walking & parks", icon: "🌳", words: ["walk", "walking", "park", "parks", "stroll", "outside", "fresh air"],
    q: [`nwr["leisure"="park"]["name"]`],
    match: (t) => t.leisure === "park" && !!t.name,
  },
  {
    id: "cooking", label: "Cooking classes", icon: "🍳", words: ["cook", "cooking", "kitchen", "baking", "culinary"],
    q: [`nw["amenity"="cooking_school"]`],
    match: (t) => t.amenity === "cooking_school",
  },
];

export const INTEREST_BY_ID = Object.fromEntries(INTERESTS.map((i) => [i.id, i]));

// Free fallbacks queried alongside whatever the reader picked, so the empty state and Plan B always have a
// no-cost option if the map has one.
export const FREE_FALLBACK_IDS = ["walking", "running"];

/** Map a free-text interest ("Boxing", "rock climbing", "gym") to one of our ids, or null. */
export function resolveInterest(raw) {
  const s = String(raw ?? "").toLowerCase().trim();
  if (!s) return null;
  if (INTEREST_BY_ID[s]) return s;
  for (const i of INTERESTS) {
    if (i.label.toLowerCase() === s) return i.id;
    if (i.words.some((w) => (w.includes(" ") ? s.includes(w) : new RegExp(`\\b${w}`).test(s)))) return i.id;
  }
  return null;
}

/** Validate and normalise the request body. Returns { ok, error?, value? }. */
export function parseRequest(body) {
  if (!body || typeof body !== "object") return { ok: false, error: "Send interests and a place." };
  const rawInterests = Array.isArray(body.interests) ? body.interests.slice(0, 20) : [];
  const ids = [];
  for (const r of rawInterests) {
    const id = resolveInterest(typeof r === "string" ? r.slice(0, 60) : "");
    if (id && !ids.includes(id)) ids.push(id);
    if (ids.length >= MAX_INTERESTS) break;
  }
  if (!ids.length) return { ok: false, error: "Pick at least one activity we can look for." };
  let radiusKm = Number(body.radiusKm);
  if (!Number.isFinite(radiusKm)) radiusKm = 5;
  radiusKm = Math.min(MAX_RADIUS_KM, Math.max(1, radiusKm));
  const lat = Number(body.lat), lon = Number(body.lon);
  const hasCoords = body.lat != null && body.lon != null && Number.isFinite(lat) && Number.isFinite(lon)
    && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const place = typeof body.place === "string" ? body.place.replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, 120) : "";
  if (!hasCoords && place.length < 2) return { ok: false, error: "Share your location or type a town or neighbourhood." };
  return {
    ok: true,
    value: { interests: ids, radiusKm, lat: hasCoords ? round(lat, 3) : null, lon: hasCoords ? round(lon, 3) : null, place: hasCoords ? "" : place },
  };
}

export const round = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d;

/** Build one Overpass QL query. Each interest gets its own output statement with its own cap so a city full of
 *  basketball courts can't crowd out the one dance school. */
export function buildOverpassQuery({ lat, lon, radiusKm, interests }, { perSet = 120, timeout = 20 } = {}) {
  const r = Math.round(radiusKm * 1000);
  const around = `(around:${r},${lat},${lon})`;
  const ids = [...interests, ...FREE_FALLBACK_IDS.filter((f) => !interests.includes(f))];
  const parts = ids.map((id, n) => {
    const sels = INTEREST_BY_ID[id].q.map((s) => `${s}${around};`).join("");
    const cap = interests.includes(id) ? perSet : 40;
    return `(${sels})->.s${n};.s${n} out tags center ${cap};`;
  });
  return `[out:json][timeout:${timeout}];${parts.join("")}`;
}

const R_EARTH = 6371.0088;
const rad = (d) => (d * Math.PI) / 180;
export function haversineKm(lat1, lon1, lat2, lon2) {
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.min(1, Math.sqrt(a)));
}
/** Initial bearing from (lat1,lon1) to (lat2,lon2), degrees clockwise from north. */
export function bearingDeg(lat1, lon1, lat2, lon2) {
  const y = Math.sin(rad(lon2 - lon1)) * Math.cos(rad(lat2));
  const x = Math.cos(rad(lat1)) * Math.sin(rad(lat2)) - Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(rad(lon2 - lon1));
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

const PRIVATE = /^(private|no|permit|military|delivery)$/;

/** Cost tier. NOT a price: an estimate from the type of place.
 *   "free"       public space by tag (park, nature reserve, trailhead, outdoor fitness kit, public track, public
 *                pitch with access=yes|public), or the element itself says fee=no
 *   "fee-likely" gyms, studios, clubs, pools, dojos, bike rental: membership / class / entry fee likely
 *   "check"      anything else */
export function costTier(t) {
  if (t.fee === "no" && !t.charge) return "free";
  if (t.fee === "yes" || t.charge) return "fee-likely";
  const open = !PRIVATE.test(t.access || "") && t.access !== "customers" && t.access !== "members";
  if (t.leisure === "park" || t.leisure === "nature_reserve" || t.highway === "trailhead" || t.leisure === "fitness_station") return open ? "free" : "check";
  if (t.leisure === "pitch") return /^(yes|public)$/.test(t.access || "") ? "free" : "check";
  if (t.leisure === "track") return /^(yes|public)$/.test(t.access || "") || (!t.access && !t.operator) ? "free" : "check";
  if (["fitness_centre", "sports_centre", "sports_hall", "dance", "swimming_pool", "swimming_area"].includes(t.leisure)
    || ["dancing_school", "dojo", "cooking_school", "bicycle_rental"].includes(t.amenity)
    || (t.sport && t.name && !t.leisure)) return "fee-likely";
  return "check";
}

export const COST_LABEL = {
  free: "Free (public space)",
  "fee-likely": "Membership or class fee likely",
  check: "Check the price",
};

function cleanUrl(u) {
  if (typeof u !== "string") return null;
  let s = u.trim().split(/[;\s]/)[0];
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) {
    if (!/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(s)) return null;
    s = `https://${s}`;
  }
  try {
    const url = new URL(s);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href.slice(0, 300) : null;
  } catch { return null; }
}

function addressOf(t) {
  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  const parts = [street || t["addr:place"], t["addr:city"], t["addr:postcode"]].filter(Boolean);
  return parts.length ? parts.join(", ").slice(0, 160) : null;
}

/** A plain description from the tags, used only when OSM has no name (e.g. a public basketball court). */
function describe(t, kind) {
  if (t.leisure === "pitch" && t.sport) {
    const s = t.sport.split(";")[0].replace(/_/g, " ");
    const nice = s.charAt(0).toUpperCase() + s.slice(1);
    return `${nice} ${["tennis", "basketball", "volleyball", "badminton", "table tennis"].includes(s) ? "court" : "pitch"}`;
  }
  if (t.leisure === "track") return "Running track";
  if (t.leisure === "fitness_station") return "Outdoor fitness equipment";
  if (t.highway === "trailhead") return "Trailhead";
  if (t.amenity === "bicycle_rental") return "Bike rental / share dock";
  if (t.leisure === "swimming_pool") return "Public pool";
  return INTEREST_BY_ID[kind]?.label || "Place";
}

/** OSM element (from `out tags center`) -> our venue shape, or null if it doesn't match an interest or is private.
 *  `wanted` = the reader's interest ids in their order; the free fallbacks come after and set `extra: true`. */
export function normalise(el, origin, wanted) {
  if (!el || !el.tags) return null;
  const t = el.tags;
  const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (PRIVATE.test(t.access || "")) return null;
  const order = [...wanted, ...FREE_FALLBACK_IDS.filter((f) => !wanted.includes(f))];
  const kind = order.find((id) => INTEREST_BY_ID[id]?.match(t));
  if (!kind) return null;
  const name = typeof t.name === "string" && t.name.trim() ? t.name.trim().slice(0, 120) : null;
  const tier = costTier(t);
  // Unnamed paid places are not findable; drop them. Unnamed free spaces (a public court) are still useful.
  if (!name && tier !== "free") return null;
  const listed = [t.fee ? `fee=${t.fee}` : null, t.charge ? `charge=${t.charge}` : null].filter(Boolean).join("; ");
  const distanceKm = round(haversineKm(origin.lat, origin.lon, lat, lon), 2);
  return {
    id: `osm:${el.type}/${el.id}`,
    name: name || describe(t, kind),
    named: !!name,
    kind,
    extra: !wanted.includes(kind),
    address: addressOf(t),
    website: cleanUrl(t.website || t["contact:website"] || t.url),
    openingHours: typeof t.opening_hours === "string" ? t.opening_hours.slice(0, 160) : null,
    feeListed: listed ? listed.slice(0, 160) : null,
    lat: round(lat, 5),
    lon: round(lon, 5),
    distanceKm,
    bearing: Math.round(bearingDeg(origin.lat, origin.lon, lat, lon)),
    costTier: tier,
    osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
  };
}

/** RANKING (deterministic). Compare, in order:
 *   1. interest match: a place matching one of the reader's own interests beats a free fallback (park/track)
 *   2. distance, in 1 km bands (0-1 km, 1-2 km, ...), nearer first, so the next keys can break ties within a band
 *   3. information: has a website, then has opening_hours (each worth one point; more points first)
 *   4. named on OSM before unnamed
 *   5. exact distance, then id, so equal places always come out in the same order */
export function rankVenues(venues) {
  const info = (v) => (v.website ? 1 : 0) + (v.openingHours ? 1 : 0);
  return [...venues].sort((a, b) =>
    (a.extra - b.extra)
    || (Math.floor(a.distanceKm) - Math.floor(b.distanceKm))
    || (info(b) - info(a))
    || (b.named - a.named)
    || (a.distanceKm - b.distanceKm)
    || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Elements -> deduped, normalised, ranked venues (cap `limit`). */
export function processElements(elements, origin, wanted, limit = 80) {
  const seen = new Set();
  const out = [];
  for (const el of elements || []) {
    const v = normalise(el, origin, wanted);
    if (!v || seen.has(v.id)) continue;
    seen.add(v.id);
    out.push(v);
  }
  // Keep each kind represented before trimming: take the ranked list, but cap any one kind at 25.
  const ranked = rankVenues(out);
  const perKind = {};
  return ranked.filter((v) => (perKind[v.kind] = (perKind[v.kind] || 0) + 1) <= 25).slice(0, limit);
}

/** THE RECOMMENDATION. From the ranked list:
 *   picks: three named places matching the reader's interests, covering at least two kinds when the list allows
 *          (best overall; then the best of a different kind; then the next best not yet picked).
 *   planB: up to three more, kinds not in the picks first, then the rest by rank.
 *   free:  the best free option not already picked (a park, track, public court...), if any.
 *   Branches of one chain share a name, so a name is used once across picks + Plan B (the nearest, best-ranked
 *   branch). If the reader's interests give fewer than three, the picks are topped up with named free places. */
export function recommend(ranked) {
  const used = new Set();
  const key = (v) => v.name.toLowerCase();
  const fresh = (v) => !used.has(key(v));
  const take = (list, v) => { list.push(v); used.add(key(v)); };
  const pool = ranked.filter((v) => !v.extra && v.named);
  const picks = [];
  if (pool[0]) take(picks, pool[0]);
  const other = pool.find((v) => fresh(v) && !picks.some((p) => p.kind === v.kind));
  if (other) take(picks, other);
  for (const v of pool) { if (picks.length >= 3) break; if (fresh(v)) take(picks, v); }
  for (const v of ranked) { if (picks.length >= 3) break; if (v.extra && v.named && fresh(v)) take(picks, v); }
  const pickKinds = new Set(picks.map((p) => p.kind));
  const planB = [];
  for (const v of [...pool.filter((v) => !pickKinds.has(v.kind)), ...pool.filter((v) => pickKinds.has(v.kind))]) {
    if (planB.length >= 3) break;
    if (fresh(v)) take(planB, v);
  }
  const free = ranked.find((v) => v.costTier === "free" && !picks.includes(v) && !planB.includes(v) && fresh(v)) || null;
  return { picks: picks.map((v) => v.id), planB: planB.map((v) => v.id), free: free ? free.id : null };
}

const kindLabel = (k) => (INTEREST_BY_ID[k]?.label || "activity").toLowerCase();
const andList = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** Template explanation: built only from real names, used when Groq is off or its text fails the guard. */
export function templateExplanation(rec, byId) {
  const picks = rec.picks.map((id) => byId[id]).filter(Boolean);
  const planB = rec.planB.map((id) => byId[id]).filter(Boolean);
  const free = rec.free ? byId[rec.free] : null;
  if (!picks.length) {
    return free ? `We couldn't find a matching place on the map nearby, but ${free.name} is free and close. Try the group links below too.`
      : "We couldn't find a matching place on the map nearby. Try a bigger radius or the group links below.";
  }
  let s = `Try ${picks.length === 1 ? "this" : `these ${picks.length === 2 ? "two" : "three"}`} for the next 3 months: ${andList(picks.map((p) => p.name))}. Go once a week each, then keep whichever sticks.`;
  if (planB.length || free) {
    const b = planB.map((p) => p.name);
    s += ` If one falls through, Plan B is ${andList(b.length ? b : [free.name])}`;
    s += free && b.length ? `, and ${free.name} costs nothing to try.` : ".";
  }
  return s;
}

// ---- Guard for the AI-written explanation --------------------------------------------------------------------
const ALLOWED_CAPS = new Set(["I", "Plan", "B", "Relish", "OpenStreetMap", "OSM"]);
for (const i of INTERESTS) for (const w of i.label.split(/[\s&]+/)) if (w) ALLOWED_CAPS.add(w);
const BANNED = /(https?:|www\.|\.com\b|[$£€₹¥]|\b(price|prices|priced|cost[s]?\s+\$|cheap|cheapest|affordable|expensive|rated|rating|reviews?|stars?|award|best[- ]in|top[- ]rated|famous|popular|guaranteed|clean|cheat|detox|guilt[- ]free|monday|tuesday|wednesday|thursday|friday|saturday|sunday|o'clock|a\.m\.|p\.m\.|\d+\s?(am|pm))\b)/i;

/** Check AI text against the venue list. Returns the text if it passes, else null.
 *  1. Remove every real venue name (case-insensitive) from the text.
 *  2. What remains may not contain digits (no prices, times or counts; "3 months" is allowed), URLs, currency,
 *     quality/price claims, schedule words, or Relish's banned food words.
 *  3. Every capitalised word left that does not start a sentence must be on a short allowlist (interest labels,
 *     "Plan B", "Relish"...). A capitalised word we don't know mid-sentence = a possibly invented place: reject.
 *     So two unknown capitals in a row (a made-up "Harbor Boulders") always fail, even at a sentence start.
 *  Known gap: a made-up ONE-word name as the very first word of a sentence would pass; the prompt forbids it
 *  and the UI labels the text as AI-written from the list shown right above it. */
export function guardExplanation(text, venues) {
  if (typeof text !== "string") return null;
  let s = text.replace(/\s+/g, " ").trim();
  if (s.length < 40 || s.length > 700) return null;
  if (/[\[\]<>*#`_]/.test(s)) return null; // markdown / markup / link tokens
  const names = [...new Set(venues.map((v) => v.name).filter(Boolean))].sort((a, b) => b.length - a.length);
  let rest = s;
  for (const n of names) rest = rest.split(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")).join(" ~ ");
  rest = rest.replace(/\b(3|three)\s+months\b/gi, "the season");
  if (/\d/.test(rest) || BANNED.test(rest)) return null;
  let sentenceStart = true;
  for (const raw of rest.split(/\s+/)) {
    if (!raw) continue;
    if (raw === "~") { sentenceStart = false; continue; }
    const w = raw.replace(/^[("'“‘]+|[)"'”’.,!?;:—–-]+$/g, "");
    // An unknown capitalised word is only OK as the first word of a sentence ("Start with ..."). Because the
    // next word is no longer a sentence start, two unknown capitals in a row ("Harbor Boulders") always fail.
    if (/^[A-Z]/.test(w) && !ALLOWED_CAPS.has(w) && !sentenceStart) return null;
    sentenceStart = /[.!?:]["'”’)]?$/.test(raw);
  }
  return s;
}

/** Search pages the reader opens themselves. Keywords only: no location ever goes into these URLs. */
export function meetupLinks(interestIds) {
  const kw = interestIds.map((id) => INTEREST_BY_ID[id]?.label.split(" & ")[0].toLowerCase()).filter(Boolean);
  return [
    ...kw.map((k) => ({ site: "Meetup", label: `${k} groups on Meetup`, url: `https://www.meetup.com/find/?keywords=${encodeURIComponent(k)}` })),
    { site: "Eventbrite", label: "Events on Eventbrite", url: "https://www.eventbrite.com/" },
    { site: "ClassPass", label: "Classes on ClassPass", url: "https://classpass.com/" },
    { site: "Volo", label: "Social leagues on Volo", url: "https://www.volosports.com/" },
    { site: "ZogSports", label: "Social leagues on ZogSports", url: "https://www.zogsports.com/" },
  ];
}
