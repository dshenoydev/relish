// Standing drift: how far the guide's feet slide while it stands still.
//   node scripts/guide/three/drift-check.mjs [base=http://localhost:4790] [widths=390,1280] [body=cardamom] [seconds=10] [clipDir=D:/scratch/relish-sprite-world/judge/drift]
// Opens the article with ?drift=1 (stage.js then exposes window.__gdStage), waits until the guide is at rest, and samples
// every animation frame for <seconds>. Two measures per frame, both in CSS px on the page:
//   footDrift   each foot's page x minus its page x at the first sample (what the eye sees against the words)
//   spriteDrift the drawn sprite element's page x minus its first value (the spring / anchor that carries the whole guide)
// "feet against the anchor" = footDrift - spriteDrift: the slide inside the sprite, with the sprite's own movement taken out.
// Reports the max |value| over the run for each, plus the median frame interval (frame time). One line of JSON per width.
// Also saves a short clip (PNG frames of the guide, ~5 fps for 4 s) under clipDir/<width>/.
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const [, , base = "http://localhost:4790", widths = "390,1280", body = "cardamom", secs = "10", clipDir = "D:/scratch/relish-sprite-world/judge/drift"] = process.argv;

for (const w of widths.split(",").map(Number)) {
  const c = await open({ w, h: 844, dpr: 1 });
  // a headless tab counts as hidden unless told otherwise: hidden pages throttle timers and the guide pauses its drawing
  await c.send("Emulation.setFocusEmulationEnabled", { enabled: true }); await c.send("Page.bringToFront");
  const until = async (e, ms = 60000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await c.ev(e)) return true; await sleep(100); } return false; };
  try {
    console.error("open", w);
    await c.go(`${base}/articles/first-time-cook?guide=${body}&wear=none&ask=0&drift=1`, 4000);
    const ready = await until("!!window.__gdStage?.character && !!document.querySelector('.gd-canvas') && window.__gdStage.anim.busy.length === 0 && !document.querySelector('.gd-sprite')?.dataset.move");
    console.error("ready", ready);
    if (!ready) { console.log(JSON.stringify({ width: w, error: "guide did not reach rest", errs: c.errs.slice(0, 3) })); continue; }
    // the greeting leaves on its own after a few seconds, so for a 10 s stand the walk is started ("Walk me through"):
    // the guide then stands on a step until Next is pressed, which this script never does
    const clicked = await c.ev("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Walk me through/.test(x.textContent));if(!b)return false;b.click();return true;})()");
    if (clicked) await sleep(1500);
    // settle: the guide may still be flying in, so wait until its page position has not moved for 1.5 s (up to 40 s)
    const POS0 = `(()=>{const s=window.__gdStage, sp=s.canvas.closest('.gd-sprite')||s.canvas.parentElement; const r=sp.getBoundingClientRect(); const cv=s.canvas.getBoundingClientRect(); const busy=sp.getAnimations().filter(a=>a.playState==='running').length + s.anim.busy.length; return [r.left, r.top, cv.left, cv.top, busy].join(',');})()`;
    let prev = null, since = Date.now(), settled = false;
    for (const t0 = Date.now(); Date.now() - t0 < 40000; ) {
      const now = (await c.ev(POS0)).split(',').map(Number);
      if (now[4] > 0) { prev = null; await sleep(250); continue; }   // an animation is still running: not at rest
      if (!prev || Math.max(...now.slice(0, 4).map((v, i) => Math.abs(v - prev[i]))) > 0.5) { prev = now; since = Date.now(); } else if (Date.now() - since > 1500) { settled = true; break; }
      await sleep(250);
    }
    if (!settled) { console.log(JSON.stringify({ width: w, error: "guide kept moving; not at rest" })); continue; }
    // sampled from here (Node) at ~10 Hz: the page's own timers and frames run slowly under software WebGL, so the page
    // cannot be trusted to sample itself. Each sample reads the feet's page x and the sprite element's page x.
    const POS = `(()=>{const s=window.__gdStage, sp=s.canvas.closest('.gd-sprite')||s.canvas.parentElement; const cv=s.canvas.getBoundingClientRect(), k=cv.width/s.rect.w||1;
      const fl=s.boneAt('foot_L'), fr=s.boneAt('foot_R'); return {fl:cv.left+fl.x*k, fr:cv.left+fr.x*k, sp:sp.getBoundingClientRect().left};})()`;
    const rows = [], end = Date.now() + Number(secs) * 1000;
    while (Date.now() < end) {
      const p = await c.ev(POS);
      if (!rows.length && !(p && typeof p === 'object')) console.error('first sample raw:', JSON.stringify(p));
      if (p && typeof p === "object") rows.push([Date.now(), p]);
      await sleep(100);
    }
    if (rows.length < 5) { console.log(JSON.stringify({ width: w, error: "too few samples", n: rows.length, errs: c.errs.slice(0, 3) })); continue; }
    const base0 = rows[0][1];
    const spriteMoved = Math.max(...rows.map(([, p]) => Math.abs(p.sp - base0.sp)));
    if (process.env.DRIFT_DEBUG) console.error(JSON.stringify(rows.map(([t, p]) => [t % 100000, +p.fl.toFixed(1), +p.sp.toFixed(1)])));
    let maxFoot = 0, maxSprite = 0, maxFootL = 0, maxFootR = 0, maxAgainst = 0;
    for (const [, p] of rows) {
      const dl = p.fl - base0.fl, dr = p.fr - base0.fr, ds = p.sp - base0.sp;
      maxFootL = Math.max(maxFootL, Math.abs(dl)); maxFootR = Math.max(maxFootR, Math.abs(dr));
      maxFoot = Math.max(maxFoot, Math.abs(dl), Math.abs(dr));
      maxSprite = Math.max(maxSprite, Math.abs(ds));
      maxAgainst = Math.max(maxAgainst, Math.abs(dl - ds), Math.abs(dr - ds));
    }
    const dts = rows.slice(1).map((r, i) => r[0] - rows[i][0]).sort((a, b) => a - b);
    const sampleGapMedianMs = +(dts[Math.floor(dts.length / 2)] || 0).toFixed(0);
    // the clip: the guide's own box, ~5 fps for 4 s
    const shots = `${clipDir}/${w}`;
    fs.mkdirSync(shots, { recursive: true });
    const box0 = await c.ev(`(()=>{const r=(document.querySelector('.gd-sprite')||document.querySelector('.gd-canvas')).getBoundingClientRect();return {x:Math.max(0,r.left-40),y:Math.max(0,r.top-40),w:r.width+80,h:r.height+80}})()`);
    const box = { x: box0.x, y: box0.y, width: box0.w, height: box0.h };
    let clipError = null;
    for (let i = 0; i < 20; i++) {
      const sh = await c.send("Page.captureScreenshot", { format: "png", clip: { ...box, scale: 1 } });
      if (!sh.data) { clipError = JSON.stringify(sh.error || sh).slice(0, 300); break; }
      fs.writeFileSync(`${shots}/f${String(i).padStart(2, "0")}.png`, Buffer.from(sh.data, "base64"));
      await sleep(200);
    }
    console.log(JSON.stringify({
      width: w, seconds: +secs, samples: rows.length, 
      footDriftMaxPx: +maxFoot.toFixed(2), footL_MaxPx: +maxFootL.toFixed(2), footR_MaxPx: +maxFootR.toFixed(2),
      spriteDriftMaxPx: +maxSprite.toFixed(2), feetAgainstAnchorMaxPx: +maxAgainst.toFixed(2),
      walkStarted: !!clicked, spriteMovedDuringSample: +spriteMoved.toFixed(2), clip: shots, clipError, errs: c.errs.slice(0, 3),
    }));
  } catch (e) {
    console.log(JSON.stringify({ width: w, error: String(e.message || e) }));
  } finally {
    await c.close();
  }
}
