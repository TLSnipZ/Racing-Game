// node drag-lab/capture.mjs ../DRAG-003/index.html /tmp/take003
// Repeat for drag-lab/dist/index.html. Empty, offline browser context per take.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const [, , source, out] = process.argv;
await mkdir(out, { recursive:true });
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  const page = await browser.newPage({viewport:{width:1280,height:768}});
  await page.route('**/*', route => route.request().resourceType() === 'document'
    ? route.fulfill({ path:resolve(source) }) : route.abort());
  await page.clock.install({time:new Date('2026-01-03T01:00:00Z')});
  await page.clock.pauseAt(new Date('2026-01-03T01:00:02Z'));
  await page.goto('http://drag-lab.test/?demo=1');
  const save = () => page.evaluate(() => JSON.parse(localStorage['kagehama:drag-lab:demo:v2']));
  assert.equal((await save()).active,'rz-t');
  assert.deepEqual((await save()).garage['rz-t'].fitted,{});
  await page.locator('#race').click();
  const press = () => page.keyboard.press('Space');
  let elapsed = 0;
  async function until(t) {
    while (elapsed < t) {
      const dt = Math.min(250,t - elapsed);
      await page.clock.fastForward(dt);
      elapsed += dt;
    }
  }
  await press();
  const inputsMs = [0,2600,6380,9085,12790];
  const edges = inputsMs.slice(1);
  for (let frame=0; frame<=180; frame++) {
    // Six seconds around the 13.900 s player crossing (including countdown).
    const t = 10400 + Math.round(frame * 1000/30);
    while (edges.length && edges[0] <= t) {
      await until(edges.shift());
      await press();
    }
    await until(t);
    await page.screenshot({path:out+'/'+String(frame).padStart(3,'0')+'.png'});
  }
  const pending = await save();
  assert.equal(pending.cash,0);
  assert.equal(pending.last.claimed,false);
  await writeFile(out+'/pending.json',JSON.stringify(pending)+'\n');
  await press();
  const {last,cash} = await save();
  const verdict = await page.locator('#verdict').textContent();
  const report = {car:last.car, against:last.against, distance:last.distance, inputsMs,
    verdict, total:last.total, rival:last.rival, claimed:last.claimed,cash};
  assert.deepEqual([verdict,last.against,last.total,last.rival,last.claimed,cash],
    ['You win','mei',11500,11980,true,15000]);
  console.log(report);
  await writeFile(out+'/result.json',JSON.stringify(report,null,2)+'\n');
} finally { await browser.close(); }
