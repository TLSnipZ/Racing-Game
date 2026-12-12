// node drag-lab/fleet.mjs <output>  — exercise the shipped file and capture
// the actual garage and grid. The display board uses unscaled grid crops.
import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const ids=['rz-t','pico-rs','tora-85'];
const names=['Akari RZ-T','Hoshino Pico RS','Hoshino Tora 85'];
const results=[];
try {
  for (const mobile of [false,true]) {
    const page=await browser.newPage({viewport:{width:mobile?360:1366,height:800},hasTouch:mobile,isMobile:mobile});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>r.request().resourceType()==='document' ?
      r.fulfill({path:resolve('drag-lab/dist/index.html')}) : r.abort());
    await page.clock.install({time:new Date('2026-01-03T01:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-03T01:00:02Z'));
    await page.goto('http://drag-lab.test/?demo=1');
    const click=selector=>mobile?page.locator(selector).tap():page.locator(selector).click();
    const action=()=>mobile?click('#action'):page.keyboard.press('Space');
    const wallet=()=>page.evaluate(()=>JSON.parse(localStorage['kagehama:drag-lab:demo:v2']));
    await page.evaluate(()=>document.fonts.ready);
    for(const id of ids) {
      const prefix=out+'/'+id+(mobile?'-360':'');
      const capture=async name=>{
        await page.mouse.move(1,1);
        await page.screenshot({path:prefix+'-'+name+'.png',fullPage:true});
      };
      if (id!=='rz-t') await click('[data-car='+id+']');
      const photo=page.locator('.bay .workshop');
      await photo.evaluate(i=>i.decode());
      assert.equal(await photo.getAttribute('data-model'),id);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await capture('Garage');
      await click('#race');
      assert.match(await page.locator('canvas').getAttribute('aria-label'),/Foundry/);
      const canvas=page.locator('canvas');
      const stamp=()=>canvas.evaluate(c=>c.toDataURL());
      const grid=await stamp();
      await capture('Grid');
      let now=0;
      async function until(t) {
        while(now<t) {
          const dt=Math.min(300,t-now);
          await page.clock.fastForward(dt);
          now+=dt;
        }
      }
      const balance=(await wallet()).cash;
      await action();
      await until(1850);
      assert.equal(grid===await stamp(),true,'world moved during countdown');
      for(const edge of [2600,6380,9085,12790]){
        await until(edge);
        if(edge===6380) assert.notEqual(grid===await stamp(),true,'stationary during race');
        await action();
      }
      await until(19000);
      assert(await page.locator('#result').isVisible());
      await capture('Finish');
      const {last}=await wallet();
      assert.equal(last.car,id);
      assert.equal(last.against,'mei');
      assert.equal(last.claimed,false);
      await click('#rematch');
      assert.equal(grid===await stamp(),true,'grid did not reset exactly');
      await click('#leave');
      const s=await wallet();
      assert.equal(s.last.claimed,true);
      assert.equal(s.last.id,last.id);
      assert.equal(s.cash-balance,last.total<last.rival?15000:7000);
      assert.deepEqual(errors,[]);
      const row={mobile,id,total:last.total,rival:last.rival,paid:s.cash-balance};
      results.push(row);
      console.log(row);
    }
    await page.close();
  }
  await writeFile(out+'/fleet.json',JSON.stringify(results,null,2));
  const board=await browser.newPage({viewport:{width:1640,height:1000}});
  const uri=async file=>'data:image/png;base64,'+(await readFile(file)).toString('base64');
  const sections=[];
  for(const [i,id] of ids.entries()) sections.push(`
    <section><h2>${names[i]}</h2><span>FOUNDRY　 /　 201 M　 ·　 1:1</span></section>
    <div><article class="garage"><img src="${await uri(out+'/'+id+'-Garage.png')}"></article>
    <article class="race"><img src="${await uri(out+'/'+id+'-Grid.png')}"></article></div>`);
  await board.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Kage;src:url(data:font/woff;base64,${(await readFile('drag-lab/fonts/display.woff')).toString('base64')})}
    body{margin:0;padding:0 24px 24px;background:#0b1119;color:#fbfbfa;font:16px Arial}
    header,section,div{display:flex;align-items:center;justify-content:space-between}
    header{height:92px;border-bottom:1px solid #495369}
    span,b{font:bold 15px Arial;letter-spacing:1.75px;color:#ffb45c}
    h1,h2{font:48px Kage;margin:0;text-transform:uppercase}h2{font-size:28px}
    section{height:55px}article{position:relative;overflow:hidden;height:406px;width:786px}
    img{position:absolute;width:1366px;left:-94px;top:-130px}
    .race img{top:-163px;left:-112px}
    </style><header><h1>Kagehama　 /　 DRAG-005B</h1><b>GARAGE　 +　 STARTAUFSTELLUNG　 /　 1366 × 800</b></header>
    ${sections.join('')}`);
  await board.evaluate(()=>document.fonts.ready);
  await board.screenshot({path:out+'/Fuhrpark.png',fullPage:true});
} finally { await browser.close(); }
