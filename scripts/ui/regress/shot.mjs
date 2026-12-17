// one screenshot of any page, scrolled to a selector:  node shot.mjs URL WIDTH OUT [SELECTOR]
import { open, sleep } from "./cdp.mjs";
const [, , url, W, out, sel] = process.argv; const c = await open({ w: +W, h: 1100 });
await c.go(url, 2500); if (sel) await c.ev(`document.querySelector(${JSON.stringify(sel)})?.scrollIntoView({block:"center"})`); await sleep(2500); await c.shot(out);
console.log(await c.ev("document.documentElement.scrollWidth-innerWidth"), c.errs.slice(0, 2)); await c.close();
