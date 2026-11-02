// Shared Wikimedia Commons helpers for the image scripts (fetch-licences.mjs, fetch-article-photos.mjs).
// Licence data comes from the Commons API (prop=imageinfo, iiprop=extmetadata): LicenseShortName, Artist, LicenseUrl.

export const UA = "RelishImageCredits/1.0 (https://github.com/dshenoydev/relish; licence check)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** File title ("File:Foo.jpg") and wiki host ("commons" | "en") from an upload/thumb URL, or null. */
export function fileFromUrl(url) {
  if (typeof url !== "string") return null;
  const m = url.match(/^https?:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/(commons|en)\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/i);
  if (!m) {
    const p = url.match(/^https?:\/\/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/i);
    return p ? { wiki: "commons", title: decodeURIComponent(p[1]).replace(/_/g, " ") } : null;
  }
  return { wiki: m[1].toLowerCase(), title: "File:" + decodeURIComponent(m[2]).replace(/_/g, " ") };
}

const strip = (html) => String(html || "")
  .replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

/** Shorten an author string for a credit line ("Photo: <author>, <licence>"). */
export function shortAuthor(a) {
  let s = strip(a)
    .replace(/No machine-readable author provided\.\s*(\S+) assumed.*/i, "$1")
    .replace(/^(the )?original uploader was\s+/i, "")
    .replace(/\s*\d{1,2}:\d{2},? \d{1,2} \w+ \d{4} \(UTC\)/g, "")
    .replace(/^\(?\s*(this\s+)?(i?mage|photo(graph)?|picture)\s+(was\s+)?((taken|made)\s+)?(by|courtesy of)\s+/i, "")
    .replace(/^(photo(graph)?|image|picture)\s*:\s*/i, "")
    .replace(/^(it was )?made by\s+/i, "")
    .replace(/^[^:]{1,60}\.(jpe?g|png|svg|tiff?)\s*:\s*/i, "")
    .replace(/\s\S+\.(jpe?g|png|svg|tiff?)\s*:.*$/i, "")
    .replace(/https?:\/\/(www\.)?([^/\s…]+)\S*/g, "$2")
    .replace(/\s+\.\s.*$/, "")
    .replace(/\s+(This W3C|When using|Feel free|Author info|I am willing|Reusing|Obtained from).*$/i, "")
    .replace(/,\s*who\b.*$/i, "")
    .replace(/\s*\([^)]{15,}\)?/g, "")
    .replace(/\bUser:/g, "")
    .replace(/\s*\(talk\)\s*$/i, "")
    .replace(/[\s.]+$/, "")
    .trim();
  if (/^(myself|self|own work)$/i.test(s)) s = "Wikimedia Commons contributor";
  if (!s || /^(unknown|transferred from)/i.test(s) || /_/.test(s)) return "Unknown author";
  if (s.length > 60) s = s.slice(0, 57).replace(/[\s,;.]+\S*$/, "") + "…";
  return s;
}

/** Free = CC0, CC BY, CC BY-SA (any version) or public domain. Everything else (GFDL-only, fair use, NC, ND) is dropped. */
export function isFree(short) {
  const s = String(short || "").trim();
  if (/\b(NC|ND)\b|non-?commercial|no ?deriv|fair use|non-free/i.test(s)) return false;
  return /^(CC0|CC[- ]?Zero|CC BY(-SA)?( [\d.]+)?|CC-BY(-SA)?(-[\d.]+)?|Attribution( ShareAlike)?|Public domain|PD\b|PD-)/i.test(s);
}

/** Query imageinfo/extmetadata for many file titles (batched, 50 per call). Returns Map(title → info|null). */
export async function licencesFor(files) {
  const out = new Map();
  const byWiki = { commons: [], en: [] };
  for (const f of files) if (!out.has(f.wiki + "|" + f.title)) { out.set(f.wiki + "|" + f.title, null); byWiki[f.wiki].push(f.title); }
  for (const [wiki, titles] of Object.entries(byWiki)) {
    const host = wiki === "commons" ? "commons.wikimedia.org" : "en.wikipedia.org";
    for (let i = 0; i < titles.length; i += 50) {
      const batch = titles.slice(i, i + 50);
      const u = `https://${host}/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=extmetadata|url|size&titles=${encodeURIComponent(batch.join("|"))}`;
      let j = null;
      for (let t = 0; t < 4 && !j; t++) {
        try { const r = await fetch(u, { headers: { "user-agent": UA } }); if (r.ok) j = await r.json(); else await sleep(2000 * (t + 1)); }
        catch { await sleep(2000 * (t + 1)); }
      }
      if (!j) continue;
      const norm = new Map((j.query?.normalized || []).map((n) => [n.to, n.from]));
      for (const p of j.query?.pages || []) {
        const ii = p.imageinfo?.[0];
        const key = wiki + "|" + (batch.includes(p.title) ? p.title : norm.get(p.title) || p.title);
        if (!ii) { out.set(key, { missing: true }); continue; }
        const m = ii.extmetadata || {};
        const licence = strip(m.LicenseShortName?.value) || strip(m.License?.value) || "";
        out.set(key, {
          licence,
          author: shortAuthor(m.Artist?.value || m.Credit?.value),
          licenceUrl: strip(m.LicenseUrl?.value) || "",
          sourcePage: ii.descriptionurl || `https://${host}/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
          free: wiki === "commons" && isFree(licence),
          width: ii.width, height: ii.height, url: ii.url,
        });
      }
      await sleep(300);
    }
  }
  return out;
}

export const creditLine = (x) => `Photo: ${x.author}, ${x.licence}`;

/** The runtime slice of art-real.json the site bundles (src/articles/art-real-lite.json): slug -> {w, h, alt, credit, page}. */
export const liteOf = (data) => Object.fromEntries(Object.entries(data).filter(([, v]) => v && v.src)
  .map(([k, v]) => [k, { w: v.w, h: v.h, alt: v.alt.replace(/^Photo:\s*/, ""), credit: v.credit, page: v.sourcePage }]));
