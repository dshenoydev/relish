// Shopping-list links and text, pure (no imports, no DOM except the optional navigator read in region()).
// Rules: research/14-active/affiliate.md "Rules for Relish"; summary in docs/active-mode-plan.md.
//
// A link is TAGGED only when all of these hold:
//   1. the retailer has a verified parameter-style affiliate tag (retailer.affiliate),
//   2. the env var it names holds a well-formed tag (set in Cloudflare Pages, read by Vite at build time),
//   3. the context is "page" (a Relish web page that shows the disclosure next to the links), and
//   4. the reader is not a minor (active-mode high-school band, or a known age under 18).
// Text, CSV, print, share text, calendar, email and agent output never carry tags (Amazon bars offline/printed use and
// requires links "accessed directly from your Site"; Walmart needs written permission for email; agent output UNRESOLVED).

export const REGIONS = [
  { id: "US", label: "United States" },
  { id: "UK", label: "United Kingdom" },
  { id: "IN", label: "India" },
];

/** Contexts where a tagged link may appear. Everything else is plain. */
const TAG_CONTEXTS = new Set(["page"]);
const TAG_OK = /^[A-Za-z0-9._-]{1,64}$/;
const UK_PREFIX = "Ad: ";

/** True when the reader should be treated as under 18 (no tags, no 18+ stores). */
export function isMinor({ band, age } = {}) {
  if (band === "hs") return true;
  const n = Number(age);
  return Number.isFinite(n) && n > 0 && n < 18;
}

/** The store list for a region: verified stores with a search URL, minus stores the reader is too young for. */
export function retailersFor({ region = "US", age, band, list = [] } = {}) {
  const minor = isMinor({ band, age });
  return list.filter((r) =>
    r && r.status === "verified" && typeof r.searchUrl === "string" && r.searchUrl.includes("{q}") &&
    Array.isArray(r.regions) && r.regions.includes(region) &&
    !(minor && Number(r.minAge) >= 18));
}

/** The tag value for a retailer from env, or "" (missing or malformed tags are ignored, never half-applied). */
export function tagFor(retailer, env = {}) {
  const a = retailer?.affiliate;
  if (!a || !a.param || !a.env) return "";
  const v = String(env?.[a.env] ?? "").trim();
  return TAG_OK.test(v) ? v : "";
}

const cleanQuery = (q) => String(q ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);

/** The words to search a store for: the item's own query, else its name without "(dry)" / "(raw)" style notes. */
export function searchTerm(it) {
  if (it?.query) return cleanQuery(it.query);
  return cleanQuery(String(it?.name ?? "").replace(/\s*\((dry|raw|uncooked|cooked|tinned|canned|frozen)\)\s*/gi, " "));
}

/**
 * A store search link for one food.
 * opts.context: "page" (default) | "txt" | "csv" | "print" | "share" | "calendar" | "email" | "agent"
 * opts.minor:   true for under-18 readers
 * Returns { href, tagged, rel }.
 */
export function searchLink(retailer, query, env = {}, opts = {}) {
  const { context = "page", minor = false } = opts;
  const q = encodeURIComponent(cleanQuery(query));
  let href = String(retailer?.searchUrl || "").replace("{q}", q);
  const tag = !minor && TAG_CONTEXTS.has(context) ? tagFor(retailer, env) : "";
  const tagged = !!(tag && href);
  if (tagged) href += `${href.includes("?") ? "&" : "?"}${encodeURIComponent(retailer.affiliate.param)}=${encodeURIComponent(tag)}`;
  return { href, tagged, rel: tagged ? (retailer.rel && retailer.rel.includes("sponsored") ? retailer.rel : "sponsored noopener") : "noopener noreferrer" };
}

/** The disclosure line for a tagged retailer ("" when nothing tagged). UK readers get "Ad: " first (ASA guidance). */
export function disclosureFor(retailer, { tagged, region } = {}) {
  if (!tagged || !retailer?.disclosure) return "";
  return region === "UK" ? UK_PREFIX + retailer.disclosure : retailer.disclosure;
}

/** Whether the Instacart list button may show, and whether its link is tracked (needs a disclosure). */
export function instacartState(retailer, env = {}, { minor = false } = {}) {
  if (!retailer?.listApi || minor) return { show: false, tagged: false };
  const flag = String(env?.[retailer.listApi.affiliateFlag] ?? "").trim() === "1";
  return { show: true, tagged: flag };
}

// ------------------------------------------------------------------ plain-text exports (never tagged, never linked)

const fmtNum = (n) => {
  const x = Number(n);
  if (!Number.isFinite(x)) return "";
  return String(Math.round(x * 10) / 10);
};

/** "250 g" from { qty, unit }, or the item's own label when it has one. */
export function amountOf(it) {
  if (it?.label) return String(it.label);
  const q = fmtNum(it?.qty);
  if (!q) return "";
  return it?.unit ? `${q} ${it.unit}` : q;
}

/** Plain text, one item per line: "Red lentils (dry): 250 g". Optional title on the first line. */
export function listText(items = [], title = "") {
  const named = items.filter((it) => it && cleanQuery(it.name));
  const line = (it) => {
    const a = amountOf(it);
    return a ? `${cleanQuery(it.name)}: ${a}` : cleanQuery(it.name);
  };
  // items may carry a `stop` (which shop to go to): each stop then gets its own heading
  const stops = [...new Set(named.map((it) => it.stop || ""))];
  const lines = stops.length > 1
    ? stops.flatMap((s, i) => [...(i ? [""] : []), s || "Other", ...named.filter((it) => (it.stop || "") === s).map(line)])
    : named.map(line);
  return (title ? [cleanQuery(title), "", ...lines] : lines).join("\n");
}

/** One CSV field, RFC 4180: quote when it holds a comma, quote, CR or LF; double inner quotes. Spreadsheet-formula guard. */
export function csvField(v) {
  let s = String(v ?? "");
  if (/^[=+@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV with a header row and CRLF line ends (RFC 4180). Columns: item, amount, unit. */
export function listCsv(items = []) {
  const rows = [["item", "amount", "unit"]];
  for (const it of items) {
    if (!it || !cleanQuery(it.name)) continue;
    rows.push(it.label && !Number.isFinite(Number(it.qty)) ? [cleanQuery(it.name), it.label, ""] : [cleanQuery(it.name), fmtNum(it.qty), it.unit || ""]);
  }
  return rows.map((r) => r.map(csvField).join(",")).join("\r\n") + "\r\n";
}

/** Items for POST /api/instacart: { name, display, grams } (only food names and amounts are sent). */
export function instacartItems(items = []) {
  return items.filter((it) => it && cleanQuery(it.name)).slice(0, 80).map((it) => {
    const q = Number(it.qty);
    const grams = it.unit === "g" ? q : it.unit === "kg" ? q * 1000 : NaN;
    const out = { name: cleanQuery(it.name), display: [cleanQuery(it.name), amountOf(it)].filter(Boolean).join(", ") };
    if (Number.isFinite(grams) && grams > 0) out.grams = Math.round(grams);
    return out;
  });
}

// ------------------------------------------------------------------ region

/** Best guess from a language tag: en-GB -> UK, en-IN / hi -> IN, everything else US. The picker can override it. */
export function region(lang) {
  let l = lang;
  if (l == null) { try { l = typeof navigator !== "undefined" ? navigator.language : ""; } catch { l = ""; } }
  l = String(l || "").toLowerCase();
  if (/^en-gb\b/.test(l)) return "UK";
  if (/^(en-in|hi)\b/.test(l)) return "IN";
  return "US";
}
