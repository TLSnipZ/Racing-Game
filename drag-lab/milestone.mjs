import {chromium} from 'playwright';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const [release,path,output]=process.argv.slice(2);
const url='https://tlsnipz.github.io/Racing-Game/'+(release==='live'?'':'builds/'+release+'/');
const prefix=release==='live'?'':'preview:'+release+':';
const legacy='kagehama:drag-lab:v2';
const normal=prefix+(release==='drag-007b'?legacy:'kagehama:drag-lab:v3');
const demo=normal.replace('lab:','lab:demo:');
const old=readFileSync('drag-lab/fixtures/006b.json','utf8');
const build=readFileSync(path);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const mobile=process.argv.includes('--touch');
 const p=await browser.newPage({viewport:{width:mobile?360:1366,height:800},hasTouch:mobile,isMobile:mobile,
 storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:legacy,value:old},{name:'kagehama:save',value:'protected'}]}]}});
 p.setDefaultNavigationTimeout(90000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 if(!process.argv.includes('--public'))await p.route('**/*',r=>r.fulfill({body:build,contentType:'text/html; charset=utf-8'}));
 await p.clock.install({time:new Date('2026-03-01T10:00:00Z')});
 await p.clock.pauseAt(new Date('2026-03-01T10:00:02Z'));
 const click=s=>mobile?p.locator(s).first().tap():p.locator(s).first().click();
 const read=k=>p.evaluate(k=>localStorage.getItem(k),k);
 const open=async target=>{
   const res=await p.goto(target);
   assert.equal(res.status(),200);assert((await res.body()).equals(build),'unexpected build at '+target);
 };
 const snap=async label=>{mkdirSync(output,{recursive:true});await p.screenshot({path:resolve(output,release+'-'+label+(mobile?'-touch':'')+'.jpg'),fullPage:true})};
 await open(url);
 if(prefix)await click('#choose-pico-rs');
 else await p.waitForSelector('.workshop[data-model="rz-t"]');
 const before=await read(normal);
 await open(url+'?demo=1');
 await click('[data-view=tuning]');
 await click('[data-store=a]');await click('[data-part=cluster]');await click('#fit');
 await click('[data-store=b]');await click('[data-review=a]');await snap('setup');await click('#use-bank');
 const state=JSON.parse(await read(demo));
 assert.deepEqual(state.garage['rz-t'].fitted,{});assert.equal(state.garage['rz-t'].presets.b.fitted.box,'cluster');
 await click('#test-fit');
 let now=0;
 const advance=async t=>{while(now<t){const dt=Math.min(500,t-now);await p.clock.fastForward(dt);now+=dt}};
 for(const t of [0,2600,6380,9085,12790]){await advance(t);if(mobile)await click('#action');else await p.keyboard.press('Space')}
 await advance(16500);assert(await p.isVisible('#result'));assert.equal(await p.textContent('#total'),'11.500');
 assert.equal(await p.textContent('#paid'),'Training · No rewards');await snap('finish');
 await click('#leave');
 console.log(url,'setup switch, Foundry 11.500 OK');
 // CREW
 assert.equal(await read(normal),before);
 assert.equal(await read(legacy),old);assert.equal(await read('kagehama:save'),'protected');
 assert.deepEqual(errors,[]);console.log('PASS',release,mobile?'touch':'keyboard');
}finally{await browser.close()}
