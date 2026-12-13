import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const path=resolve('drag-lab/dist/pages/index.html');
const url='http://drag.test/';
const old=readFileSync('drag-lab/fixtures/006b.json','utf8');
const normal='kagehama:drag-lab:v3', demo='kagehama:drag-lab:demo:v3';
try{
for(const mobile of [false,true]){
 const width=mobile?360:1366;
 const p=await browser.newPage({viewport:{width,height:800},hasTouch:mobile,isMobile:mobile,
   storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:normal,value:old},{name:'kagehama:save',value:'protected'}]}]}});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({path}):r.abort());
 await p.clock.install({time:new Date('2026-01-03T01:00:00Z')});
 await p.clock.pauseAt(new Date('2026-01-03T01:00:02Z'));
 const click=sel=>mobile?p.locator(sel).first().tap():p.locator(sel).first().click();
 const press=()=>mobile?click('#action'):p.keyboard.press('Space');
 const raw=k=>p.evaluate(k=>localStorage.getItem(k),k);
 const data=async()=>JSON.parse(await raw(normal));
 const snap=async label=>{
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+label);
   if(process.env.SHOTS)await p.screenshot({path:resolve(process.env.SHOTS,label+'-'+width+'.jpg'),fullPage:true});
 };
 const shop=()=>click('[data-view=tuning]');
 const fit=async(slot,k)=>{await click('[data-slot='+slot+'][data-part="'+k+'"]');await click('#fit')};
 async function drive(edges,until){
   let now=0;
   async function to(t){while(now<t){const step=Math.min(t-now,500);await p.clock.fastForward(step);now+=step}}
   for(const t of edges){await to(t);await press()}
   await to(until);assert(await p.locator('#result').isVisible());
 }
 await p.goto(url);await p.waitForSelector('.workshop[src^="data:"]');
 await shop();await fit('ecu','ecu');assert.match(await p.innerText('#notice'),/Not enough/);
 assert.equal(await raw(normal),old);
 await click('[data-view=garage]');await click('#race');
 await drive([0,2600],47000);await click('#leave');
 assert.equal((await data()).cash,8000);
 await shop();await click('[data-part=ecu]');await snap('ECU');
 await click('.quote [data-view=garage]');assert.equal((await data()).cash,8000);
 await shop();await fit('ecu','ecu');await p.reload();
 assert.equal((await data()).cash,0);
 const car=async()=>(await data()).garage['rz-t'];
 assert.deepEqual((await car()).fitted,{tires:'street',ecu:'ecu'});
 assert.deepEqual((await car()).dress,JSON.parse(old).garage['rz-t'].dress);
 await shop();await fit('ecu','');await fit('ecu','ecu');await fit('tires','');await fit('ecu','');
 assert.deepEqual((await car()).fitted,{});assert.equal((await data()).cash,0);
 const safe=await raw(normal);
 console.log(width,'006B import, failed purchase, cancel, purchase, reload and free swaps OK');
 for(const [track,dist,expected] of [['foundry',201,[11055,11670]],['mill',402,[16820,16000]]]){
   await p.goto(url+'?demo=1&track='+track);
   await shop();
   for(const i of [0,1]){
     await fit('tires',i?'street':'wide');await fit('ratio',i?'long':'short');
     if(i||track==='mill')await fit('ecu',i?'ecu':'');
     const before=await raw(demo);
     await click('#test-fit');
     await drive(dist===201?[0,2600,5500,8000,11000]:[0,2600,5500,8000,11000,15000],dist===201?16500:21500);
     assert.equal(await p.textContent('#total'),(expected[i]/1000).toFixed(3));
     assert.equal(await p.textContent('#paid'),'Training · No rewards');
     if(!i){
       assert.equal(await p.textContent('#pin'),'Save reference');
       await click('#pin');assert.equal(await p.textContent('#pin'),'Saved ✓');
     }else{
       assert.equal(await p.textContent('th.nori'),'Reference');
       assert.match(await p.textContent('#ref-name'),/Wide Street/);
       const rows=await p.locator('#splits tr').evaluateAll(tr=>tr.map(r=>Array.from(r.cells,x=>x.textContent)));
       console.log(width,track,JSON.stringify(rows));
       assert.deepEqual(rows.slice(1).map(row=>row.slice(1)),dist===201?
         [['3.085 s','3.005 s'],['109 km/h','111 km/h'],['11.670 s','11.055 s']]:
         [['2.530 s','2.520 s'],['141 km/h','130 km/h'],['16.000 s','16.820 s']]);
       await snap(track);
     }
     await click('#leave');assert(await p.isVisible('#test-fit'));
     assert.equal(await raw(demo),before);
     if(!i){await p.reload();await shop()}
   }
 }
 assert.equal(await raw(normal),safe);assert.equal(await raw('kagehama:save'),'protected');
 assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}
