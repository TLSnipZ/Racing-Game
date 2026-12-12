import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const path=resolve(process.argv[2]||'drag-lab/dist/pages/index.html');
const url='https://tlsnipz.github.io/Racing-Game/';
try {
  for(const mobile of [false,true]){
    const p=await browser.newPage({viewport:{width:mobile?360:1366,height:800},hasTouch:mobile,isMobile:mobile});
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    if(!process.argv.includes('--public'))await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({path}):r.abort());
    await p.clock.install({time:new Date('2026-01-03T01:00:00Z')});
    await p.clock.pauseAt(new Date('2026-01-03T01:00:02Z'));
    const click=sel=>mobile?p.locator(sel).first().tap():p.locator(sel).first().click();
    const press=()=>mobile?click('#action'):p.keyboard.press('Space');
    const storage=()=>p.evaluate(()=>JSON.stringify(localStorage));
    for(const demo of [false,true]){
      await p.goto(url+(demo?'?demo=1':''));
      if(!demo)await click('#choose-rz-t');
      const original=await storage();
      await click('[data-view=tracks]');
      for(const [name,ai,ms] of [['foundry','Mei',11500],['mill','Kai',15865],['dockyard','Nori',15865]]){
        await click('[data-track='+name+']');
        assert.equal(await p.locator('#race').count(),Number(demo||name==='dockyard'));
        assert.equal(await p.locator('.route-list img').count(),3);
        await click('#practice');
        assert.equal(await p.locator('#driver').textContent(),ai);
        assert.equal(await p.locator('#session').textContent(),'Training');
        let now=0;
        const to=async t=>{while(now<t){const step=Math.min(t-now,500);await p.clock.fastForward(step);now+=step}};
        for(const t of name==='foundry'?[0,2600,6380,9085,12790]:[0,2600,5040,7520,11220,17940]){
          await to(t);await press();
        }
        await to(ms+4200);
        assert.equal(await p.locator('#total').textContent(),(ms/1000).toFixed(3));
        assert.equal(await p.locator('#verdict').textContent(),'You win');
        assert.equal(await p.locator('#paid').textContent(),'Training · No rewards');
        assert.equal(await storage(),original);
        await click('#action');
        assert.equal(await p.locator('#call').textContent(),'Get ready');
        await click('#leave');
        assert.equal(await p.locator('[data-track][aria-pressed=true]').getAttribute('data-track'),name);
        assert.equal(await storage(),original);
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        console.log(mobile?'touch':'keyboard',demo?'demo':'fresh',name,ms,'no writes, rematch and return OK');
      }
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
}finally{await browser.close()}
