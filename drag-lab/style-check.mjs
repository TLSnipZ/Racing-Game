import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const path=resolve('drag-lab/dist/pages/index.html');
const url='https://tlsnipz.github.io/Racing-Game/';
try{
for(const mobile of [false,true]){
 const width=mobile?360:1366;
 const p=await browser.newPage({viewport:{width,height:800},hasTouch:mobile,isMobile:mobile});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 if(!process.argv.includes('--public'))await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({path}):r.abort());
 await p.clock.install({time:new Date('2026-01-03T01:00:00Z')});
 await p.clock.pauseAt(new Date('2026-01-03T01:00:02Z'));
 const click=sel=>mobile?p.locator(sel).first().tap():p.locator(sel).first().click();
 const press=()=>mobile?click('#action'):p.keyboard.press('Space');
 const save=()=>p.evaluate(()=>JSON.parse(localStorage['kagehama:drag-lab:demo:v3']));
 await p.goto(url+'?demo=1&track=foundry');
 for(const id of ['rz-t','pico-rs','tora-85']){
   const snap=async label=>{
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     if(process.env.SHOTS)await p.screenshot({path:resolve(process.env.SHOTS,id+'-'+width+'-'+label+'.jpg'),fullPage:true});
   };
   await click('[data-car='+id+']');
   const original=await save();
   await click('[data-view=style]');await click('[data-mod=signature]');
   assert(await p.locator('#apply').isDisabled());
   await click('#cancel');assert.deepEqual(await save(),original);
   async function run(label){
     const cash=(await save()).cash;
     await p.locator('.workshop').evaluate(img=>img.decode());
     await snap('garage-'+label);
     await click('#race');
     let now=0;
     const to=async t=>{while(now<t){const step=Math.min(t-now,500);await p.clock.fastForward(step);now+=step}};
     for(const t of [0,2600,6380,9085,12790]){
       await to(t);if(t===9085)await snap('race-'+label);await press();
     }
     await to(16500);await click('#leave');
     const s=await save(),{total,rival,claimed,against,car}=s.last;
     console.log(width,id,label,total,rival,s.cash-cash);
     assert.equal(car,id);assert.equal(against,'mei');assert(claimed);assert(total<rival);assert.equal(s.cash-cash,15000);
     return [total,rival,s.cash-cash];
   }
   const before=await run('stock');
   async function preview(){
     await click('[data-view=style]');
     for(const k of ['paint','rims','low','kit','signature'])await click('[data-mod='+k+']');
     await p.locator('.workshop').evaluate(img=>img.decode());
     await snap('preview');
     await click('#apply');
   }
   await preview();await p.reload();
   assert.equal((await save()).cash,original.cash+5000);
   await p.waitForSelector('.workshop[src^="data:"]');
   assert.deepEqual(await run('custom'),before);
   const wallet=(await save()).cash;
   await click('[data-view=style]');await click('#stock');await click('#apply');
   assert.deepEqual((await save()).garage[id].dress.fitted,[]);
   await preview();assert.equal((await save()).cash,wallet);
 }
 assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}
