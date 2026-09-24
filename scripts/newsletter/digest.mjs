// Builds the article-triggered digest: the article, two related items, one recipe, and the letter.
// Pure functions; no network. Used by send.mjs and by the dry-run preview.

export function pickDigest(index, articleSlug, { relatedSlugs, recipeSlug } = {}) {
  const items = index.items;
  const article = items.find((i) => i.slug === articleSlug);
  if (!article) throw new Error(`Unknown article slug: ${articleSlug}`);

  let related = [];
  if (relatedSlugs?.length) {
    related = relatedSlugs.map((s) => items.find((i) => i.slug === s)).filter(Boolean);
  } else {
    // Tag-overlap (Jaccard) ranking; ties broken by recency.
    const tags = new Set(article.tags || []);
    related = items
      .filter((i) => i.slug !== article.slug && i.type !== "recipe")
      .map((i) => {
        const t = new Set(i.tags || []);
        const inter = [...tags].filter((x) => t.has(x)).length;
        const union = new Set([...tags, ...t]).size || 1;
        return { i, score: inter / union };
      })
      .sort((a, b) => b.score - a.score || (b.i.publishedAt || "").localeCompare(a.i.publishedAt || ""))
      .slice(0, 2)
      .map((x) => x.i);
  }

  const recipe = recipeSlug
    ? items.find((i) => i.slug === recipeSlug)
    : items.filter((i) => i.type === "recipe").sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""))[0];

  return { article, related, recipe: recipe || null };
}

function esc(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function renderDigest({ site, article, related, recipe, letter, subject, unsubscribeUrl, postalAddress }) {
  const abs = (u) => (u.startsWith("http") ? u : `${site.replace(/\/$/, "")}${u}`);
  const item = (i, label) => `
    <tr><td style="padding:0 0 22px">
      <p style="margin:0 0 4px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#3a3a33">${esc(label)}</p>
      <a href="${abs(i.url)}" style="font-family:Georgia,serif;font-size:22px;line-height:1.2;color:#1a1a17;text-decoration:none">${esc(i.title)}</a>
      <p style="margin:6px 0 0;font-size:15px;line-height:1.5;color:#3a3a33">${esc(i.dek || "")}</p>
    </td></tr>`;

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#fbf7ee;color:#1a1a17">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
  <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#faf5e9;border:1px solid rgba(26,26,23,.12);border-radius:16px;padding:32px">
    <tr><td style="padding:0 0 18px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#3a3a33">Relish · a letter, then the reading</td></tr>
    <tr><td style="padding:0 0 26px;font-family:Georgia,serif;font-size:17px;line-height:1.6">${esc(letter).replace(/\n{2,}/g, "</p><p style=\"margin:0 0 14px;font-family:Georgia,serif;font-size:17px;line-height:1.6\">").replace(/\n/g, "<br/>")}<br/><span style="color:#3a3a33">— Diya</span></td></tr>
    <tr><td style="border-top:1px solid rgba(26,26,23,.12);padding:22px 0 0"></td></tr>
    ${item(article, "New this week")}
    ${related.map((r) => item(r, "Related")).join("")}
    ${recipe ? item(recipe, "A recipe to try") : ""}
    <tr><td style="border-top:1px solid rgba(26,26,23,.12);padding:18px 0 0;font-family:Arial,sans-serif;font-size:12px;line-height:1.5;color:#3a3a33">
      You're getting this because you signed up at Relish. <a href="${unsubscribeUrl}" style="color:#3a3a33">Unsubscribe in one click</a>.<br/>
      ${esc(postalAddress || "Relish Media, LLC")}
    </td></tr>
  </table></td></tr></table></body></html>`;

  const text = [
    letter,
    "— Diya",
    "",
    `NEW THIS WEEK: ${article.title}`,
    abs(article.url),
    "",
    ...related.flatMap((r) => [`RELATED: ${r.title}`, abs(r.url), ""]),
    ...(recipe ? [`A RECIPE TO TRY: ${recipe.title}`, abs(recipe.url), ""] : []),
    `Unsubscribe: ${unsubscribeUrl}`,
    postalAddress || "Relish Media, LLC",
  ].join("\n");

  return { subject, html, text };
}
