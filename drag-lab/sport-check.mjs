import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const path=resolve('drag-lab/dist/pages/index.html');
const url='http://drag.test/';
const old=readFileSync('drag-lab/fixtures/007a.json','utf8');
const normal='kagehama:drag-lab:v2', demo='kagehama:drag-lab:demo:v2';
try{
for(const mobile of [false,true]){
 const width=mobile?360:1366;
 const timed=process.argv.includes('--timed');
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
   if(process.env.SHOTS)await p.screenshot({path:resolve(process.env.SHOTS,label+(timed?'-timed':'')+'-'+width+'.jpg'),fullPage:true});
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
 await shop();
 await click('[data-part=big]');assert.equal(await p.textContent('#fit'),'Beat Rin');
 assert(await p.isDisabled('#fit'));await snap('locked');
 await fit('box','cluster');assert.match(await p.innerText('#notice'),/Not enough/);
 assert.equal(await raw(normal),old);
 await click('.quote [data-view=garage]');
 assert.deepEqual((await data()).garage['rz-t'],JSON.parse(old).garage['rz-t']);
 const store=async(k,name)=>{await p.fill('#name-'+k,name);await click('[data-store='+k+']')};
 const apply=async k=>{await click('[data-review='+k+']');await click('#use-bank')};
 await shop();await store('a','Street <1> & "test"');await fit('ratio','');await store('b','Stock');
 await p.reload();await shop();await apply('a');
 assert.deepEqual((await data()).garage['rz-t'].fitted,{ratio:'close'});
 assert.deepEqual((await data()).garage['rz-t'].dress,JSON.parse(old).garage['rz-t'].dress);
 assert.equal(await p.inputValue('#name-a'),'Street <1> & "test"');
 // A synthetic, funded copy for normal-mode purchases, after checking the original.
 const funded={...await data(),cash:60000,rin:true};
 await p.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[normal,funded]);
 await p.reload();await shop();await click('[data-part=big]');await click('.quote [data-view=garage]');
 assert.deepEqual(await data(),funded);
 await shop();await fit('boost','big');await fit('box','cluster');await p.reload();
 assert.equal((await data()).cash,3500);
 await shop();await fit('boost','');await fit('boost','big');await fit('box','');
 assert.equal((await data()).cash,3500);
 assert.deepEqual((await data()).garage['rz-t'].fitted,{ratio:'close',boost:'big'});
 const safe=await raw(normal);
 console.log(width,'007A, lock, low funds, stock, escaped name, ownership, style OK');
 await p.goto(url+'?demo=1&track=foundry');
 for(const id of ['pico-rs','tora-85','rz-t']){
   await click('[data-car='+id+']');await shop();
   assert.equal(await p.locator('[data-part=big]').count(),Number(id==='rz-t'));
   assert.equal(await p.locator('[data-part=boost]').count(),Number(id==='rz-t'));
   if(id!=='rz-t'){
     await fit('box','cluster');await store('a',id);await click('.quote [data-view=garage]');
   }
 }
 for(const [slot,k] of [['tires','radial'],['box','cluster'],['boost','boost'],['weight','light']])await fit(slot,k);
 await store('a','201 m Grip');
 for(const [slot,k] of [['tires','slick'],['box','drag'],['boost','big'],['ratio','long']])await fit(slot,k);
 await store('b','402 m Top End');
 await p.reload();await shop();await click('[data-review=a]');
 assert.match(await p.textContent('.changes'),/Big-Frame Turbo/);
 await snap('compare');const prior=await raw(demo);await click('#cancel-bank');assert.equal(await raw(demo),prior);
 for(const [track,edges,totals] of [['foundry',[0,2600,5500,8000,11000],[10660,12415]],['mill',[0,2600,5500,8000,11000,15000],[15970,15640]]]){
   if(track==='mill'){await p.goto(url+'?demo=1&track=mill');await shop()}
   for(const [i,key] of ['a','b'].entries()){
     await apply(key);
     const before=await raw(demo);
     assert.equal(JSON.parse(before).cash,0);
     const foundry=track==='foundry';
     const shifts=foundry?[[5525,7100,9045,12260],[7080,11450]]:[[4690,6115,8030,11190],[5675,10045]];
     if(timed)totals[i]=(foundry?[10245,10490]:[14650,14305])[i];
     await click('#test-fit');await drive(timed?[0,2600,...shifts[i]]:edges,foundry?17000:21500);
     assert.equal(await p.textContent('#total'),(totals[i]/1000).toFixed(3));
     assert.equal(await p.textContent('#paid'),'Training · No rewards');
     if(!i){await click('#pin')}else{
       assert.equal(await p.textContent('th.nori'),'Reference');
       const rows=await p.locator('#splits tr').evaluateAll(tr=>tr.map(r=>Array.from(r.cells,x=>x.textContent)));
       console.log(width,track,JSON.stringify(rows));await snap(track);
       assert.deepEqual(rows.slice(1).map(row=>row.slice(1)),timed?(foundry?
         [['2.920 s','2.805 s'],['128 km/h','124 km/h'],['10.490 s','10.245 s']]:
         [['2.455 s','2.395 s'],['165 km/h','155 km/h'],['14.305 s','14.650 s']]):track==='foundry'?
         [['2.920 s','2.805 s'],['91 km/h','115 km/h'],['12.415 s','10.660 s']]:
         [['2.455 s','2.385 s'],['136 km/h','147 km/h'],['15.640 s','15.970 s']]);
     }
     await click('#leave');assert.equal(await raw(demo),before);
   }
 }
 assert.equal(await raw(normal),safe);
 const state=JSON.parse(await raw(demo));
 assert.equal(state.garage['pico-rs'].presets.a.name,'pico-rs');
 assert.equal(state.garage['tora-85'].presets.a.name,'tora-85');
 state.garage['rz-t'].presets.a.fitted.box='slick';
 await p.evaluate(([k,s])=>localStorage.setItem(k,s),[demo,JSON.stringify(state)]);
 await p.reload();await shop();await click('[data-review=a]');
 assert.match(await p.textContent('#notice'),/Incompatible: Track Semi-Slicks/);
 assert.equal(await raw(demo),JSON.stringify(state));
 assert.equal(await raw('kagehama:save'),'protected');
 assert.deepEqual(errors,[]);await p.close();
 console.log(width,'PASS');
}
}finally{await browser.close()}
