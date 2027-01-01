// Source links written as plain <a href> on any page (about 40 pages do this) open the on-site source card first.
// Installed once by <SourceHost/> (SourceButton.jsx), so no page has to change. The external link is never removed:
//   - the card carries "Open at the publisher" with the same address;
//   - Ctrl, Cmd, Shift, Alt or middle click still go straight to the publisher;
//   - a link inside the source card itself, or inside anything marked data-src-direct, is never caught.
// Only links to papers and paper catalogues are caught (doi.org, PubMed, PubMed Central, Europe PMC and journal sites).
// Shops, videos and data pages stay ordinary links.
import { openSource } from "./store.js";

const PAPER_HOSTS = [
  "doi.org", "dx.doi.org", "pubmed.ncbi.nlm.nih.gov", "pmc.ncbi.nlm.nih.gov", "europepmc.org",
  "academic.oup.com", "sciencedirect.com", "link.springer.com", "nature.com", "thelancet.com", "jamanetwork.com",
  "nejm.org", "bmj.com", "onlinelibrary.wiley.com", "mdpi.com", "frontiersin.org", "journals.plos.org",
  "cochranelibrary.com", "tandfonline.com", "ahajournals.org", "cell.com", "science.org", "pnas.org",
  "biorxiv.org", "medrxiv.org", "acpjournals.org", "karger.com", "journals.sagepub.com", "bmcpublichealth.biomedcentral.com",
  "biomedcentral.com", "cambridge.org", "ajcn.nutrition.org", "jn.nutrition.org", "nutrition.org", "annualreviews.org",
  "diabetesjournals.org", "physiology.org", "elifesciences.org", "jci.org", "embopress.org", "aacrjournals.org",
];

/** The host of a link, if it points at a paper or a paper catalogue; "" otherwise. */
export function paperHost(href) {
  let u;
  try { u = new URL(href); } catch { return ""; }
  if (!/^https?:$/.test(u.protocol)) return "";
  const h = u.hostname.toLowerCase().replace(/^www\./, "");
  if (h === "ncbi.nlm.nih.gov" && /^\/pmc\//i.test(u.pathname)) return h;
  return PAPER_HOSTS.some((p) => h === p || h.endsWith("." + p)) ? h : "";
}

/**
 * What the card can know from the link alone: { url, title, read? } or null when the link is not a paper.
 * `text` is the words of the link, `hint` its title attribute. Pages often write the read method in the hint as
 * "(read: FULL)"; a bare "[3]" or "Source" is not a title, so the hint is used then.
 */
export function cardFromLink(href, text = "", hint = "") {
  if (!paperHost(href)) return null;
  const clean = (s) => String(s || "").replace(/\s+/g, " ").replace(/\s*↗\s*$/, "").trim();
  const readM = /\(?\s*read:\s*([A-Z][A-Z ]*[A-Z])\s*(?:\(|\)|$)/.exec(hint) || /\bread:\s*([A-Z][A-Z ]*[A-Z])\b/.exec(text);
  const t = clean(text), h = clean(String(hint).replace(/\s*\(read:[^)]*\)\s*/g, " "));
  const weak = !t || /^\[?\d+\]?$/.test(t) || /^(source|link|here|paper|study|pdf|open|read more)$/i.test(t) || t.length < 6;
  const title = weak ? (h || t || "") : t.replace(/\s*read:\s*[A-Z ]+$/, "").trim();
  const out = { url: href, title: title || "" };
  if (readM) out.read = readM[1].trim();
  return out;
}

let installed = false;
/** Catch plain clicks on paper links anywhere in the document. Returns a function that removes the catcher. */
export function installIntercept(doc = document) {
  if (installed) return () => {};
  installed = true;
  const onClick = (ev) => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const a = ev.target?.closest?.("a[href]");
    if (!a || a.closest(".src-panel, [data-src-direct]") || a.hasAttribute("download")) return;
    const src = cardFromLink(a.href, a.textContent, a.getAttribute("title") || "");
    if (!src) return;
    ev.preventDefault();
    const rest = a.dataset.rest ? [a.dataset.rest] : [];
    if (a.closest(".gl-pop")) import("../glossary/stack.js").then((m) => m.closeAll?.()).catch(() => {});
    openSource(src, rest, a);
  };
  doc.addEventListener("click", onClick);
  return () => { doc.removeEventListener("click", onClick); installed = false; };
}
