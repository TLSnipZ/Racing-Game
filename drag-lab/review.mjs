// Local, isolated comparison of the two shipping HTML files.
// node drag-lab/review.mjs <output> <old.html> [new.html] [--perf]
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const [out,...args] = process.argv.slice(2);
const perf = args.includes('--perf');
const files = args.filter(x=>x!=='--perf');
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const edges = [0,2600,6380,9085,12790];
const results = [];
await mkdir(out,{recursive:true});
async function compare(source, mobile, iteration) {
  const name = source.includes('DRAG-005/') ? '005' : '005B';
  const page = await browser.newPage({viewport:mobile ? {width:360,height:800} : {width:1366,height:800},
    hasTouch:mobile, isMobile:mobile, reducedMotion:'no-preference'});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.route('**/*', route => route.request().resourceType()==='document' ?
    route.fulfill({path:resolve(source)}) : route.abort());
  if (!perf) {
    await page.clock.install({time:new Date('2026-01-03T01:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-03T01:00:02Z'));
  }
  await page.goto('http://drag-lab.test/?demo=1');
  const press = () => mobile ? page.locator('#action').tap() : page.keyboard.press('Space');
  const capture = async view => {
    await page.evaluate(()=>document.fonts.ready);
    await page.mouse.move(1,1);
    await page.waitForTimeout(330);
    await page.screenshot({path:out+'/'+name+'-'+view+(mobile?'-360':'')+'.png',fullPage:true});
  };
  if (!perf) await capture('Garage');
  await page.locator('#race').click();
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(200);
  let stats;
  if (perf) {
    // Real frame scheduler and presentation. Pin only the input timestamps
    // seen by the lab to the same millisecond, independently of frame jitter.
    stats = await page.evaluate(edges => new Promise(resolve => {
      const wall = performance.now.bind(performance);
      const intervals = [];
      let start, previous, edge, frameTime;
      performance.now = () => edge ?? frameTime;
      function frame(stamp) {
        if (start===undefined) start=wall();
        if (previous!==undefined) intervals.push(stamp-previous);
        previous=stamp;
        frameTime=wall()-start;
        if (frameTime >= 16400) {
          delete performance.now;
          const ms = intervals.reduce((a,b)=>a+b,0);
          intervals.sort((a,b)=>a-b);
          resolve({frames:intervals.length, ms:Math.round(ms),
            fps:+(intervals.length*1000/ms).toFixed(2),
            p95ms:+intervals[Math.floor(intervals.length*.95)].toFixed(2),
            over25ms:intervals.filter(t=>t>25).length});
          return;
        }
        requestAnimationFrame(frame);
        while(edges.length && frameTime >= edges[0]) {
          edge=edges.shift();
          window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
          edge=undefined;
        }
      }
      requestAnimationFrame(frame);
    }),edges);
  } else {
    let now=0;
    async function until(t) {
      while(now<t) {
        const dt=Math.min(250,t-now);
        await page.clock.fastForward(dt);
        now+=dt;
      }
    }
    await capture('Grid');
    await press();
    await until(1850);
    await capture('Lights');
    await until(edges[1]);
    await press();
    await until(edges[2]);
    await capture('HUD');
    await press();
    await until(6590);
    await capture('Shift');
    for (const t of edges.slice(3)) { await until(t); await press(); }
    await until(13900);
    await capture('Line');
    await until(16400);
    await capture('Finish');
  }
  await press();
  const result = await page.evaluate(()=>{
    const {cash,last} = JSON.parse(localStorage['kagehama:drag-lab:demo:v2']);
    return {cash, ...last};
  });
  assert.deepEqual(errors,[]);
  assert.deepEqual(result,{cash:15000,id:1,car:'rz-t',against:'mei',distance:201,total:11500,rival:11980,claimed:true});
  const row = {name,mobile,iteration,...stats,...result};
  console.log(JSON.stringify(row));
  results.push(row);
  if (!perf) {
    await page.locator('#leave').click();
    await page.locator('[data-view=tuning]').first().click();
    await page.locator('[data-part=slick]').click();
    await capture('Preview');
  }
  await page.close();
}
try {
  for (let i=1;i<=(perf?3:1);i++) {
    for (const file of i%2 ? files : [...files].reverse()) {
      await compare(file,false,i);
      if (!perf) await compare(file,true,i);
    }
  }
  await writeFile(out+'/'+(perf?'performance':'results')+'.json',JSON.stringify({browser:browser.version(),edges,results},null,2)+'\n');
} finally { await browser.close(); }
