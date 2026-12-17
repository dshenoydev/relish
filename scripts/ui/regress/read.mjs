// Read marks: nothing at first, a ring while partly read, a tick after the manual button, the tick shows on the
// index and counts, unticking and clearing remove it, and time at the end marks it by itself.
// node scripts/ui/regress/read.mjs BASE WIDTH OUTPREFIX
import { open, sleep } from "./cdp.mjs";
const [, , B, W, out] = process.argv; const c = await open({ w: +W, h: 844 }); let bad = 0;
const check = (name, ok, got) => { if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", name, JSON.stringify(got)); };
const q = "?preview=1&tour=0&intros=0&boot=0";
await c.go(`${B}/articles${q}`, 4000);
await c.ev("localStorage.removeItem('relish.read.v1')");
const slug = await c.ev("document.querySelector('a.ar-card').getAttribute('href').split('/')[2]");
check("no marks at first", (await c.ev("document.querySelectorAll('a[data-read]').length")) === 0, slug);
await c.go(`${B}/articles/${slug}${q}`, 4000);
await c.ev("window.scrollTo(0,document.body.scrollHeight)"); await sleep(5000);
let r = await c.ev(`JSON.parse(localStorage.getItem('relish.read.v1'))?.['${slug}']`);
check("partial before the minimum time", r && !r.done && r.p > 0 && r.p < 1, r);
await c.go(`${B}/articles${q}`, 4000);
r = await c.ev(`document.querySelector('a.ar-card[href="/articles/${slug}"]')?.dataset.read`);
check("ring on the index", r === "part", r); await c.shot(out + "-ring.png");
await c.go(`${B}/articles/${slug}${q}`, 4000);
await c.ev("document.querySelector('.rd button').click()"); await sleep(400);
r = await c.ev("document.querySelector('.rd button').getAttribute('aria-pressed')");
check("manual tick", r === "true", r);
await c.ev("document.querySelector('.rd').scrollIntoView({block:'center'})"); await sleep(400); await c.shot(out + "-button.png");
await c.go(`${B}/articles${q}`, 4000);
r = await c.ev(`({mark:document.querySelector('a.ar-card[href="/articles/${slug}"]')?.dataset.read,count:document.querySelector('.rd-count')?.textContent})`);
check("tick and count on the index", r.mark === "done" && /^1 of \d+/.test(r.count || ""), r); await c.shot(out + "-tick.png");
await c.go(`${B}/articles/${slug}${q}`, 4000);
await c.ev("document.querySelector('.rd button').click()"); await sleep(300);
r = await c.ev(`JSON.parse(localStorage.getItem('relish.read.v1'))['${slug}']`);
check("untick stays off", !r.done && r.off, r);
await c.ev("document.querySelector('.rd-clear').click()"); await sleep(300);
check("clear", (await c.ev("localStorage.getItem('relish.read.v1')")) === null, null);
await c.ev(`localStorage.setItem('relish.read.v1',JSON.stringify({'${slug}':{t:300,p:.6,done:false}}))`);
await c.go(`${B}/articles/${slug}${q}`, 4000);
await c.ev("window.scrollTo(0,document.body.scrollHeight)"); await sleep(4500);
r = await c.ev(`JSON.parse(localStorage.getItem('relish.read.v1'))['${slug}']`);
check("marks itself after end plus time", r.done === true, r);
check("no page errors", c.errs.length === 0, String(c.errs[0] || "").slice(0, 200));
console.log(`read ${W}: ${bad} failed`); await c.close(); process.exit(bad ? 1 : 0);
