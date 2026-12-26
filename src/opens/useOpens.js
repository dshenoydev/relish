// Loads the shared kit "opens" engine (public/opens/) and lets every term, phrase and number on the page open a card.
import { useEffect } from "react";

function load(src, tag, attrs) {
  return new Promise((ok, no) => {
    if (document.querySelector(`[data-opens="${src}"]`)) return ok();
    const el = document.createElement(tag);
    el.setAttribute("data-opens", src);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    el.onload = ok; el.onerror = no;
    document.head.appendChild(el);
  });
}

export default function useOpens(root = "main") {
  useEffect(() => {
    let inst = null, dead = false;
    (async () => {
      try {
        await load("/opens/opens.css", "link", { rel: "stylesheet", href: "/opens/opens.css" });
        await load("/opens/opens.js", "script", { src: "/opens/opens.js" });
        if (dead || !window.DashOpens) return;
        inst = window.DashOpens.init({ data: "/opens-data.json", root });
      } catch (e) { /* page works without it */ }
    })();
    return () => { dead = true; try { inst && inst.destroy && inst.destroy(); } catch (e) {} };
  }, [root]);
}
