import {chromium} from 'playwright';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const [old6,old7,live,preview]=process.argv.slice(2).map(resolvePath);
function resolvePath(p){return resolve(p)}
const base='https://tlsnipz.github.io/Racing-Game/';
const previous='kagehama:drag-lab:v2', key='kagehama:drag-lab:v3',demo='kagehama:drag-lab:demo:v3';
const real='kagehama:save';
const origin=new URL(base).origin;
const fixture=readFileSync('tests/fixtures/save-v10.json','utf8');
const read=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
const state=async p=>JSON.parse(await read(p,key));
const click=(p,s)=>p.locator(s).first().click();
const paid=p=>p.waitForFunction(()=>document.querySelector('#crew-receipt')?.textContent.includes('Paid'));
const start=new Date('2026-04-04T00:00:00Z').valueOf();
const errors=[];
async function tab(ctx,ms){
 const p=await ctx.newPage();
 p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date(start)});
 await p.clock.pauseAt(new Date(ms));
 return p;
}
try{
for(const prior of [old6,old7]){
 const ctx=await browser.newContext({storageState:{cookies:[],origins:[{origin,localStorage:[{name:real,value:fixture}]}]}});
 let file=prior;
 await ctx.route('**/*',r=>r.fulfill({path:file}));
 const p=await tab(ctx,start+2000);
 await p.goto(base+'?demo=1');
 const go=s=>click(p,s);
 await go('[data-view=tuning]');await go('[data-part=street]');await go('#fit');
 if(prior===old7){
   await go('[data-store=a]');await go('[data-part=cluster]');await go('#fit');await go('[data-store=b]');
 }
 await go('[data-view=crew]');await go('#crew-action');
 await p.clock.fastForward(31000);await go('#crew-action');
 await go('[data-view=garage]');await go('#race');
 let t=0;
 for(const n of [0,2600,5990,8540,12245,18000]){
   while(t<n){const dt=Math.min(500,n-t);await p.clock.fastForward(dt);t+=dt}
   if(n!==18000)await p.keyboard.press('Space');
 }
 await go('#leave');await go('[data-view=style]');await go('[data-mod=paint]');await go('#apply');
 await p.clock.fastForward(35000);
 const legacyDemo='kagehama:drag-lab:demo:v2';
 // Generate test states from the original games. Reuse the valid payload in
 // both profile namespaces without ever contacting a public server.
 await p.reload();
 const raw=await read(p,legacyDemo),old=JSON.parse(raw);
 assert(old.garage['rz-t'].dress.fitted.includes('paint')&&old.crewStart);
 await p.evaluate(([k,v])=>localStorage.setItem(k,v),[previous,raw]);
 file=live;
 await p.goto(base);
 const s=await state(p);
 for(const k of ['active','garage','cash','nori','rin','mei','kai','job','last','crewStart'])assert.deepEqual(s[k],old[k]);
 assert.equal(await read(p,previous),raw);assert.equal(await read(p,demo),null);
 await go('[data-view=crew]');await go('#crew-action');await paid(p);
 const updated=await read(p,key);assert((await state(p)).cash>old.cash);
 await p.goto(base+'?demo=1');
 assert.equal(await read(p,key),updated);assert.equal(await read(p,legacyDemo),raw);
 // Restore the exact previous root. Its wallet remains valid and separate.
 file=prior;await p.goto(base);await p.waitForSelector('.workshop');
 assert.equal(await read(p,key),updated);assert.deepEqual(JSON.parse(await read(p,previous)).garage,old.garage);
 file=live;await p.goto(base);assert.equal(await read(p,key),updated);
 assert.equal(await read(p,real),fixture);
 console.log('Import + rollback OK',prior===old6?'006B':'007B');
 await ctx.close();
}
const ctx=await browser.newContext();
await ctx.route('**/*',r=>r.fulfill({path:r.request().url().includes('builds/')?preview:live}));
const p=await tab(ctx,start+2000);
const go=s=>click(p,s);
await p.goto(base);await go('#choose-rz-t');await go('#race');
let elapsed=0;
for(const t of [0,2600,5040,7520,11220,17940,21000]){
 while(elapsed<t){const d=Math.min(500,t-elapsed);await p.clock.fastForward(d);elapsed+=d}
 if(t<21000)await p.keyboard.press('Space');
}
await go('#leave');assert((await state(p)).nori);
await go('[data-view=crew]');await go('#crew-action');await p.waitForFunction(()=>document.querySelector('#crew-receipt')?.textContent.includes('Dispatched'));
const dispatched=await state(p);
assert.equal(Object.keys(dispatched.garage).length,1);
for(const selector of ['#practice','#race']){
 elapsed=0;
 await go('[data-view=garage]');await go(selector);
 for(const t of [0,2600,5040,7520,11220,17940,21000]){
   while(elapsed<t){const d=Math.min(500,t-elapsed);await p.clock.fastForward(d);elapsed+=d}
   if(t!==21000)await p.keyboard.press('Space');
   elapsed=t;
 }
 assert.equal(await p.textContent('#total'),'15.865');await go('#leave');
 assert.equal((await state(p)).crewStart,dispatched.crewStart);
}
const cash=(await state(p)).cash;assert.equal(cash,dispatched.cash+10000);
const when=dispatched.crewStart+1200000;
await p.clock.setFixedTime(new Date(when));await p.reload();
await go('#bank');assert.match(await p.textContent('#return'),/¥520 ready/);
const before=await read(p,key);
await p.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw Error('Disk full')};window.restore=()=>Storage.prototype.setItem=original});
await go('#crew-action');await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Disk full'));
assert.equal(await read(p,key),before);assert.equal(await p.textContent('#crew-receipt'),'');
await p.evaluate(()=>window.restore());
const q=await tab(ctx,when);await q.goto(base);await click(q,'#bank');
await Promise.all([p,q].map(page=>page.evaluate(()=>{const b=document.querySelector('#crew-action');b.click();b.click()})));
await Promise.all([p,q].map(page=>page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('changed')||document.querySelector('#crew-receipt').textContent.includes('Paid'))));
assert.equal((await state(p)).cash,cash+520);
await p.reload();assert.equal((await state(p)).cash,cash+520);
await p.clock.setFixedTime(new Date(when-1000));await p.reload();await go('#bank');assert(await p.isDisabled('#crew-action'));
for(const gap of [8*3600000,7*86400000]){
 const s=await state(p);
 await p.clock.setFixedTime(new Date(s.crewStart+gap));await p.reload();await go('#bank');
 assert.match(await p.textContent('#return'),/¥12,480 ready/);await go('#crew-action');await paid(p);
 await p.reload();assert.equal((await state(p)).cash,s.cash+12480);assert(!(await state(p)).rin);
}
const final=await read(p,key);
await p.goto(base+'builds/drag-008a/');await go('#choose-pico-rs');await p.goto(base+'builds/drag-008a/?demo=1');
assert.equal(await read(p,key),final);assert.equal(await read(p,demo),null);
assert.deepEqual(errors,[]);console.log('PASS solo races, failed save, 2 tabs, repeated clicks, 20 min, 8 h, 7 d, rollback clock and preview isolation');
}finally{await browser.close()}
