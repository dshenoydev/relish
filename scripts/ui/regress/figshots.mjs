// Screenshot one carousel slide per figure: node figshots.mjs BASE OUTDIR id:figureCaptionStart ...
import { open, sleep } from "./cdp.mjs";
const [, , B, out, ...jobs] = process.argv;
const c = await open({ w: 390, h: 844 });
await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
for (const j of jobs) {
  const [id, key] = j.split(":");
  await c.go(`${B}/deep/${id}?tour=0&intros=0&boot=0&preview=1&intro=0`, 4000);
  await c.ev("document.querySelectorAll('[class*=welcome] button, .wa-skip, .intro-skip').forEach(b=>{if(/skip|no thanks|close/i.test(b.textContent))b.click()})");
  const n = await c.ev("document.querySelectorAll('.rcp-card .rc-dots button').length");
  let found = false;
  for (let i = 0; i < n && !found; i++) {
    await c.ev(`document.querySelectorAll('.rcp-card .rc-dots button')[${i}].click()`); await sleep(400);
    found = await c.ev(`!!([...document.querySelectorAll('.rcp-card figcaption')].find(f=>f.textContent.includes(${JSON.stringify(key)})))`);
  }
  await c.ev("document.querySelector('.rc-car').scrollIntoView({block:'center'})"); await sleep(300);
  await c.shot(`${out}/fig-${id}.png`);
  console.log(id, found ? "found" : "NOT FOUND");
}
await c.close(); process.exit(0);
