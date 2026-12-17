// the instructive top of an article, full length:  node arc.mjs BASE WIDTH WORLD OUT slug
import { open, sleep } from "./cdp.mjs";
const [, , B, W, world, out, slug] = process.argv; const c = await open({ w: +W, h: +W < 600 ? 2300 : 1500 }); const q = "?tour=0&intros=0&boot=0";
await c.go(B + "/glossary" + q, 1500); await c.ev(`localStorage.setItem('relish.world','${world}')`); await c.go(`${B}/articles/${slug}${q}`, 4000); await sleep(800); await c.shot(out);
console.log(await c.ev("JSON.stringify({arc:!!document.querySelector('.arc'),terms:document.querySelectorAll('.arc [class*=term]').length,overflow:document.documentElement.scrollWidth-innerWidth,women:document.querySelector('.arc-women')?.innerText.slice(0,60)})"), "errors", c.errs.slice(0, 2)); await c.close();
