// The plain text of one action, short enough to paste into a notes app. Pure (node tests import it).
const plain = (s) => String(s || "").replace(/\*\*/g, "").trim();
const bare = (s) => plain(s).replace(/[.]$/, "").toLowerCase();

/** The picture strip's captions, as lettered sub-steps. A caption that only repeats the sentence is left out. */
export function subSteps(strip, sentence, have) {
  if (!strip?.frames) return [];
  const f = Array.isArray(strip.frames) ? strip.frames : strip.frames[have] || strip.frames[strip.choice?.options?.[0]?.id] || [];
  const out = f.map((x) => plain(x.cap)).filter((c) => c && bare(c) !== bare(sentence));
  return out;
}

export function actionText({ text, subs = [], extra = [], title, url }) {
  const lines = [`☐ ${plain(text)}`];
  subs.forEach((s, i) => lines.push(`   ${subs.length > 1 ? `${String.fromCharCode(97 + i)}) ` : ""}${s}`));
  for (const e of extra) lines.push(`   ${e}`);
  lines.push("", `From Relish: ${title}${url ? ` ${url}` : ""}`);
  return lines.join("\n");
}
