// Robustness checks for the 3D guide in headless Chrome: rotation, hidden tab, navigation, screen reader and copy,
// focus and keyboard. One browser per run.
//   node scripts/guide/three/robust.mjs live|flat [base] [only]      only = part of a case name
// live = the model; flat = the drawn poses (WebGL refused). Screenshots: D:/scratch/relish-sprite/tmp/robust/
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const [, , mode = "live", base = "http://localhost:4731", only = ""] = process.argv;
const FLAT = mode === "flat", shots = "D:/scratch/relish-sprite/tmp/robust";
fs.mkdirSync(shots, { recursive: true });
const PAGE = "/articles/first-time-cook?guide=cardamom", OTHER = "/articles/after-the-diagnosis", AWAY = "/glossary";
let bad = 0;
const ok = (name, pass, extra = "") => { if (!pass) bad++; console.log(`${pass ? "ok  " : "FAIL"} [${mode}] ${name} ${extra}`); };

const c = await open({ w: 390, h: 780 });
await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `
  window.__gdAnyGL = true;
  if (sessionStorage.gdFlat) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; }
  // every time a live region starts saying something of the guide's
  window.__said = []; const heard = new WeakMap();
  new MutationObserver(() => { for (const el of document.querySelectorAll('[role=status],[aria-live]')) { const t = el.textContent.trim(); if (/your guide|good to see you/i.test(t) && heard.get(el) !== t) { window.__said.push(t); } heard.set(el, t); } })
    .observe(document, { subtree: true, childList: true, characterData: true });
` });
await c.go(base + AWAY, 800);

const until = async (expr, ms = 30000) => { for (let i = 0; i < ms / 50; i++) { if (await c.ev(expr)) return true; await sleep(50); } return false; };
const FLYING = FLAT ? "document.querySelector('.gd-greeter')?.style.position==='fixed'"
  : "(document.querySelector('.gd-greeter .gd-canvas')?.clientWidth||0) >= document.documentElement.clientWidth - 2";
async function fresh({ w = 390, h = 780, returning = false } = {}) {
  await c.size(w, h);
  await c.ev(`localStorage.clear(); localStorage.setItem('relish.first','done'); ${returning ? "localStorage.setItem('relish.guide.met','1');" : ""} ${FLAT ? "sessionStorage.gdFlat=1" : "sessionStorage.removeItem('gdFlat')"}`);
  c.errs.length = 0;
  await c.send("Page.navigate", { url: base + PAGE });
  await sleep(150);
}
const flying = async () => { const f = await until(FLYING, 30000); await sleep(350); return f; };
const landed = async () => { await fresh(); const r = await until("!!document.querySelector('.gd-hello')"); await sleep(1900); return r; };

// a real second tab hides this one; report which way it was done
let other = null, faked = false;
async function hide() {
  const t = await c.send("Target.createTarget", { url: "about:blank" });
  other = t.targetId; if (other) await c.send("Target.activateTarget", { targetId: other });
  await sleep(300);
  if ((await c.ev("document.visibilityState")) !== "hidden") {
    faked = true;
    await c.ev("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'))");
  }
}
async function show() {
  if (other) await c.send("Target.closeTarget", { targetId: other });
  other = null;
  await c.send("Page.bringToFront");
  if (faked) await c.ev("delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange'))");
  await sleep(300);
}
const spa = (path) => c.ev(`history.pushState({}, '', ${JSON.stringify(path)}); dispatchEvent(new PopStateEvent('popstate', { state: history.state }))`);
const key = async (k, code, vk) => { for (const type of ["rawKeyDown", "keyUp"]) await c.send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: vk }); };

/** where everything of the guide's is, against the window and the title */
const STATE = `(()=>{const q=(s)=>document.querySelector(s), R=(e)=>e&&e.getBoundingClientRect(), vw=document.documentElement.clientWidth;
  const h1=R(q('main h1')), g=q('.gd-greeter'), art=g&&(g.querySelector('canvas,.gd-sprite-art')), a=R(art), b=R(q('.gd-hello')), p=R(q('.gd-greeter-poke'));
  return { vw, sideways: document.documentElement.scrollWidth - vw, highlight: !!CSS.highlights?.has('gd-gone'), stage: !!q('.gd-stage'),
    hello: !!b, helloIn: !!b && b.left>=-1 && b.right<=vw+1, artIn: !!a && a.right>0 && a.left<vw,
    nearTitle: !!p && !!h1 && p.bottom > h1.top - 160 && p.top < h1.bottom + 60 && p.right <= vw + 2 && p.left >= 0,
    onTitle: !!b && !!h1 && b.top < h1.bottom - 2 && b.bottom > h1.top + 2 && b.left < h1.right && b.right > h1.left && getComputedStyle(q('.gd-hello')).opacity !== '0' }})()`;
const state = () => c.ev(STATE);
const stands = (s) => s.sideways <= 0 && s.hello && s.helloIn && s.artIn && s.nearTitle;
const show_ = (s) => JSON.stringify(s);
const LEFT = `(()=>({ nodes: [...document.querySelectorAll('.gd-greeter,.gd-greeter-poke,.gd-stage,.gd-canvas,.gd-hello,.gd-take,.gd-spark')].map(e=>e.className), highlight: !!CSS.highlights?.has('gd-gone') }))()`;
async function listeners() {
  const n = {};
  for (const target of ["window", "document"]) {
    const { result } = await c.send("Runtime.evaluate", { expression: target });
    const { listeners: all = [] } = await c.send("DOMDebugger.getEventListeners", { objectId: result.objectId });
    for (const l of all) n[`${target}:${l.type}`] = (n[`${target}:${l.type}`] || 0) + 1;
  }
  return n;
}
async function a11y() {
  const { nodes = [] } = await c.send("Accessibility.getFullAXTree");
  const by = new Map(nodes.map((n) => [n.nodeId, n]));
  const main = nodes.find((n) => n.role?.value === "main");
  const text = [], walk = (n) => { if (!n) return; if (!n.ignored && n.role?.value === "StaticText") text.push(n.name?.value); (n.childIds || []).forEach((i) => walk(by.get(i))); };
  walk(main);
  return { main: text.join("|"), canvases: nodes.filter((n) => !n.ignored && /canvas/i.test(n.role?.value || "")).length, count: text.length };
}
const copied = () => c.ev("(()=>{const s=getSelection();s.selectAllChildren(document.querySelector('main'));const t=s.toString();s.removeAllRanges();return t})()");
const errors = () => c.errs.filter((e) => !/same key|favicon/.test(e));

const cases = {
  async "rotate mid-flight"() {
    await fresh();
    ok("flight seen", await flying());
    await c.size(780, 390); await sleep(250);
    let s = await state();
    ok("rotate mid-flight: nothing overhangs", s.sideways <= 0, show_(s));
    await until("!!document.querySelector('.gd-hello')"); await sleep(1900);
    s = await state(); await c.shot(`${shots}/${mode}-rotated-flight.png`);
    ok("rotate mid-flight: stands by the title with the greeting (landscape)", stands(s), show_(s));
    await c.size(390, 780); await sleep(700);
    s = await state(); await c.shot(`${shots}/${mode}-rotated-back.png`);
    ok("rotate back: greeting still there, in place", stands(s), show_(s));
    await c.size(390, 700); await sleep(400);
    ok("toolbar resize (height only): greeting stays", (await state()).hello);
    ok("greeting announced once", (await c.ev("window.__said.length")) === 1, await c.ev("JSON.stringify(window.__said)"));
    ok("rotation: no errors", !errors().length, errors().slice(0, 3).join(" | "));
  },
  async "rotate during wave"() {
    await fresh({ returning: true });
    await until("!!document.querySelector('.gd-greeter canvas, .gd-greeter.gd-flat')"); await sleep(100);
    await c.size(780, 390);
    await until("!!document.querySelector('.gd-hello')"); await sleep(1900);
    const s = await state();
    ok("rotate before the greeting opens: opens in the right place", stands(s), show_(s));
  },
  async "hide mid-flight"() {
    await fresh();
    ok("flight seen", await flying());
    await hide();
    ok("hidden mid-flight: page reports hidden", (await c.ev("document.visibilityState")) === "hidden", faked ? "(faked)" : "(second tab)");
    await sleep(3500);
    await show();
    ok("hidden mid-flight: greeting arrives after return", await until("!!document.querySelector('.gd-hello')", 8000));
    await sleep(1900);
    const s = await state();
    ok("hidden mid-flight: stands properly, no highlight", stands(s) && !s.highlight && !s.stage, show_(s));
    ok("hidden mid-flight: no errors", !errors().length, errors().slice(0, 3).join(" | "));
  },
  async "keyboard and focus"() {
    await fresh();
    ok("flight seen", await flying());
    ok("flight: focus not taken", await c.ev("document.activeElement===document.body"));
    ok("flight: decorations hidden from screen readers", await c.ev("[...document.querySelectorAll('.gd-greeter,.gd-stage,.gd-canvas,.gd-spark')].every(e=>e.closest('[aria-hidden=true]'))"));
    await key("Escape", "Escape", 27);
    ok("keyboard: a key skips the entrance", await until(`!!document.querySelector('.gd-hello') && !(${FLYING})`, 900));
    ok("greeting: focus not taken", await c.ev("document.activeElement===document.body"));
    await sleep(1900);
    await c.ev("window.__f=document.querySelector('main a, a'); window.__f.focus({preventScroll:true})");
    await sleep(6000);
    ok("waiting: reader's focus stays put", await c.ev("document.activeElement===window.__f"));
    const names = await c.ev("[...document.querySelectorAll('.gd-hello button,.gd-greeter-poke')].map(b=>(b.getAttribute('aria-label')||b.textContent)+':'+b.tabIndex).join(', ')");
    ok("keyboard: greeting's buttons are reachable", /Walk me through:0/.test(names), names);
    ok("greeting announced once", (await c.ev("window.__said.length")) === 1, await c.ev("JSON.stringify(window.__said)"));
  },
  async "navigate mid-flight"() {
    await fresh();
    ok("flight seen", await flying());
    await spa(AWAY); await sleep(1800);
    const l = await c.ev(LEFT);
    ok("navigate mid-flight: nothing left", !l.nodes.length && !l.highlight, JSON.stringify(l));
    const a = await listeners();
    await spa(PAGE); await flying(); await spa(AWAY); await sleep(1800);
    const b = await listeners();
    const grew = Object.keys(b).filter((k) => b[k] > (a[k] || 0)).map((k) => `${k} ${a[k] || 0}->${b[k]}`);
    ok("navigate mid-flight: no listeners pile up", !grew.length, grew.join(", "));
    ok("navigate mid-flight: no errors", !errors().length, errors().slice(0, 3).join(" | "));
  },
};
if (!FLAT) Object.assign(cases, {
  async "trick: a11y and copy"() {
    ok("greeting", await landed());
    const a0 = await a11y(), t0 = await copied();
    await c.ev("window.__gdPlay('tug')");
    ok("trick: letter lifted", await until("CSS.highlights.has('gd-gone')", 8000));
    await sleep(900);
    const a1 = await a11y(), t1 = await copied();
    ok("trick: accessibility tree text unchanged", a0.main === a1.main && a0.count > 20, `(${a0.count} -> ${a1.count} text nodes)`);
    ok("trick: select-all copy unchanged", t0 === t1 && t0.length > 500, `(${t0.length} -> ${t1.length} chars)`);
    ok("trick: no canvas in the accessibility tree", !a1.canvases);
    ok("trick: decorations aria-hidden", await c.ev("[...document.querySelectorAll('.gd-stage,.gd-canvas,.gd-greeter,.gd-spark')].every(e=>e.closest('[aria-hidden=true]'))"));
    ok("trick: focus not taken", await c.ev("document.activeElement===document.body"));
    await key("Escape", "Escape", 27); await sleep(200);
    ok("trick: Escape puts the letter back", await c.ev("!CSS.highlights.has('gd-gone') && !document.querySelector('.gd-stage')"));
  },
  async "trick: rotate"() {
    for (const kind of ["tug", "balance", "give"]) {
      ok("greeting", await landed());
      await c.ev(`window.__gdPlay('${kind}')`);
      ok(`${kind}: letter lifted`, await until("CSS.highlights.has('gd-gone')", 8000));
      await sleep(kind === "give" ? 1600 : 300);
      await c.size(780, 390); await sleep(700);
      let s = await state();
      ok(`${kind}: rotate restores the letter, guide and greeting by the title`, !s.highlight && !s.stage && stands(s) && !(await c.ev("!!document.querySelector('.gd-take')")), show_(s));
      await c.size(390, 780); await sleep(700);
      s = await state();
      ok(`${kind}: rotate back`, stands(s), show_(s));
    }
    ok("trick rotate: no errors", !errors().length, errors().slice(0, 3).join(" | "));
  },
  async "trick: hide"() {
    for (const kind of ["balance", "give"]) {
      ok("greeting", await landed());
      await c.ev(`window.__gdPlay('${kind}')`);
      ok(`${kind}: letter lifted`, await until("CSS.highlights.has('gd-gone')", 8000));
      await sleep(kind === "give" ? 1600 : 500);
      await hide();
      let s = await state();
      ok(`${kind}: hiding restores the letter at once`, !s.highlight && !s.stage && !(await c.ev("!!document.querySelector('.gd-take')")), show_(s));
      await show(); await sleep(600);
      s = await state(); await c.shot(`${shots}/hide-${kind}.png`);
      ok(`${kind}: guide back beside the title`, stands(s), show_(s));
    }
    // asked for while hidden: nothing may be lifted
    await hide();
    await c.ev("window.__gdPlay('tug')"); await sleep(1200);
    let s = await state();
    ok("a trick asked for in a hidden tab does not start", !s.highlight && !s.stage, show_(s));
    await show();
    ok("trick hide: no errors", !errors().length, errors().slice(0, 3).join(" | "));
  },
  async "trick: navigate"() {
    ok("greeting", await landed());
    await c.ev("window.__gdPlay('give')"); await until("!!document.querySelector('.gd-take')", 10000);
    await spa(AWAY); await sleep(1500);
    let l = await c.ev(LEFT);
    ok("navigate mid-trick: nothing left", !l.nodes.length && !l.highlight, JSON.stringify(l));
    const a = await listeners();
    await spa(PAGE); await until("!!document.querySelector('.gd-hello')"); await sleep(1900);
    await c.ev("window.__gdPlay('tug')"); await until("CSS.highlights.has('gd-gone')", 8000);
    await spa(OTHER); await sleep(1500);
    l = await c.ev(LEFT);
    ok("navigate to another article mid-trick: nothing left", !l.stage && !l.highlight && !l.nodes.some((n) => /stage|take|greeter/.test(n)), JSON.stringify(l));
    await spa(AWAY); await sleep(800);
    const b = await listeners();
    const grew = Object.keys(b).filter((k) => b[k] > (a[k] || 0)).map((k) => `${k} ${a[k] || 0}->${b[k]}`);
    ok("navigate mid-trick: no listeners pile up", !grew.length, grew.join(", "));
    // poke, then leave before the poked trick has started
    await spa(PAGE); await until("!!document.querySelector('.gd-hello')"); await sleep(1900);
    await c.ev("document.querySelector('.gd-greeter-poke').click()"); await sleep(200);
    await spa(AWAY); await sleep(1500);
    l = await c.ev(LEFT);
    ok("leave just after a poke: no trick starts on the next page", !l.nodes.length && !l.highlight, JSON.stringify(l));
    ok("trick navigate: no errors", !errors().length, errors().slice(0, 3).join(" | "));
  },
});
cases.walk = async () => {
  ok("greeting", await landed());
  await c.ev("document.querySelector('.gd-hello .gd-next').click()");
  ok("walk opens", await until("!!document.querySelector('.gd-sprite')", 8000));
  await sleep(2000);
  for (const [w, h] of [[780, 390], [390, 780], [320, 700]]) {
    await c.size(w, h); await sleep(1200);
    const s = await state();
    ok(`walk at ${w}: nothing overhangs, no greeting left`, s.sideways <= 0 && !s.hello, `sideways ${s.sideways}`);
  }
  await c.size(390, 780); await sleep(500);
  await hide(); await sleep(11500);
  let s = await state();
  ok("walk: no letter play in a hidden tab", !s.highlight && !s.stage, show_(s));
  await show(); await sleep(500);
  s = await state();
  ok("walk: nothing stuck after return", !s.highlight && !s.stage, show_(s));
  // the walk's own letter game, then leave in the middle of it
  await c.ev("localStorage.removeItem('relish.guide.play')");
  await spa(OTHER); await sleep(500); await spa(PAGE);
  const game = !FLAT && await until("!!document.querySelector('.gd-stage')", 16000);
  if (game) await sleep(900);
  await spa(AWAY); await sleep(1500);
  const l = await c.ev(LEFT);
  ok(`leave the walk${game ? " mid letter game" : ""}: no highlight or stage`, !l.highlight && !l.nodes.some((n) => /stage|take|greeter|hello/.test(n)), JSON.stringify(l));
  ok("walk: no errors", !errors().length, errors().slice(0, 3).join(" | "));
};

try {
  for (const [name, run] of Object.entries(cases)) {
    if (only && !name.includes(only)) continue;
    console.log(`-- ${name}`);
    try { await run(); } catch (e) { ok(`${name}: test itself failed`, false, e.stack); }
    if (other) await show();
  }
} finally { await c.close(); }
console.log(bad ? `${bad} FAILED` : "all passed");
process.exit(bad ? 1 : 0);
