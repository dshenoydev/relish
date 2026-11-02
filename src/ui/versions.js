// Site versions for the on-site switcher (docs/v2-plan.md "Versions"). Each version is a git branch/tag deployed to
// its own Cloudflare Pages branch alias. The switcher also fetches LATEST_LIST so older deploys learn about newer
// versions without being redeployed. Add a row here (and to public/versions.json) when you cut a version.
export const VERSIONS = [
  { id: "v1", label: "v1 · Scrapbook", note: "Oct 28: scroll story, full atlas, pixel look", url: "https://v1.relish-nutrient-atlas.pages.dev" },
  { id: "v2", label: "v2 · Clean", note: "Nov 2: bite-sized, six things per screen", url: "https://v2.relish-nutrient-atlas.pages.dev" },
];
export const LATEST_LIST = "https://v2.relish-nutrient-atlas.pages.dev/versions.json";
export const CURRENT = import.meta.env.VITE_SITE_VERSION || "v2";
export const SWITCH_ON = import.meta.env.VITE_VERSION_SWITCH === "1";
