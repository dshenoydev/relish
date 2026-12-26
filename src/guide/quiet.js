// Pages that get the quiet guide: no celebration, no jokes, no points (eating disorders, crisis help, grief, recovery).
// Shared by the path builder (scripts/guide/build-paths.mjs) and the article page (points).
export const QUIET_TAGS = /eating-disorder|binge|arfid|crisis|grief|recovery|body-image/i;
export const isQuiet = (a) => !!a?.sensitive || (a?.tags || []).some((t) => QUIET_TAGS.test(t));
