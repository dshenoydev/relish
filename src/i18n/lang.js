// Language support (draft, 22 Dec 2026). Hindi lives under /hi/... ; English keeps its plain addresses.
// Interface text goes in per-screen string files (for example src/survey/strings.js) with { en, hi } objects.
// Hindi-only assets load on demand: the Devanagari font is imported only when a Hindi page opens.
import { useEffect } from "react";

export const SITE = "https://v2.relish-nutrient-atlas.pages.dev";

export function langOf(pathname) {
  return pathname === "/hi" || pathname.startsWith("/hi/") ? "hi" : "en";
}

// the same page in the other language, as a path
export function otherLangPath(pathname) {
  if (langOf(pathname) === "hi") return pathname.replace(/^\/hi/, "") || "/";
  return "/hi" + (pathname === "/" ? "" : pathname);
}

// picks the string for the current language, falling back to English only where no Hindi exists yet
export function pick(strings, lang) {
  return strings[lang] ?? strings.en;
}

// sets <html lang>, the alternate links (hreflang) and loads the Hindi font only for Hindi pages
export function useLangHead(lang, pathname) {
  useEffect(() => {
    document.documentElement.lang = lang;
    const base = pathname.replace(/^\/hi/, "") || "/";
    const made = [];
    for (const [hl, href] of [["en", base], ["hi", "/hi" + (base === "/" ? "" : base)], ["x-default", base]]) {
      const l = document.createElement("link");
      l.rel = "alternate"; l.hreflang = hl; l.href = SITE + href;
      document.head.appendChild(l); made.push(l);
    }
    if (lang === "hi") import("@fontsource/noto-sans-devanagari/400.css");
    if (lang === "hi") import("@fontsource/noto-sans-devanagari/700.css");
    return () => { made.forEach((l) => l.remove()); document.documentElement.lang = "en"; };
  }, [lang, pathname]);
}
