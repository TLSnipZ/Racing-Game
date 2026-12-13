const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const host='https://tlsnipz.github.io/Racing-Game/';
const dir=process.argv[2]+'/'; fs.mkdirSync(dir,{recursive:true}); const touch=process.argv.includes('--touch');
const file=fs.readFileSync('drag-lab/dist/pages/index.html');
const remote=process.argv.includes('--public');
const fixture=fs.readFileSync('tests/fixtures/save-v10.json','utf8');
const source='kagehama:save',normal='kagehama:drag-lab:v3',demo='kagehama:drag-lab:demo:v3';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const context=await b.newContext({serviceWorkers:'block',viewport:{width:touch?360:1366,height:800},hasTouch:touch,isMobile:touch,
   storageState:{cookies:[],origins:[{origin:new URL(host).origin,localStorage:[{name:source,value:fixture}]}]}});
 const page=await context.newPage(),errors=[];
 page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(90000);
 page.on('pageerror',err=>errors.push(err.message));
 page.on('requestfailed',r=>errors.push(r.url()));
 page.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(host)) errors.push(r.url())});
 if(!remote)await page.route('**/*',r=>r.request().url().startsWith(host)&&r.request().resourceType()==='document'?r.fulfill({contentType:'text/html; charset=utf-8',body:file}):r.abort());
 await page.exposeFunction('badStorage',access=>errors.push(access));
 await page.addInitScript(({normal,demo})=>{
   const active=new URLSearchParams(location.search).get('demo')==='1'?demo:normal;
   const check=(method,k)=>{
     if(k===active||method==='getItem'&&k===active.replace(':v3',':v2')||active===normal&&method==='getItem'&&k==='kagehama:drag-lab:v1')return;
     window.badStorage([method,String(k)]);throw Error('Forbidden storage access');
   }
   const storage=localStorage;
   Object.defineProperty(window,'localStorage',{value:new Proxy(storage,{
     get(t,k){
       if(['getItem','setItem','removeItem','clear','key'].includes(k))return (...args)=>{check(k,args[0]);return t[k](...args)};
       check('direct',k);return t[k];
     },set(t,k,v){check('assign',k);t[k]=v;return true},deleteProperty(t,k){check('delete',k);return delete t[k]},
     ownKeys(){check('enumerate');return []}
   })});
 },{normal,demo});
 async function snapshot(){
  const state=await context.storageState();
  const values=Object.fromEntries(state.origins.find(o=>o.origin===new URL(host).origin).localStorage.map(v=>[v.name,v.value]));
  assert(values[source]===fixture,'Legacy save differs');
  assert.deepEqual(errors,[]);
  return values;
 }
 await page.clock.install({time:new Date('2026-01-03T01:00:00Z')});
 await page.clock.pauseAt(new Date('2026-01-03T01:00:02Z'));
 async function verifyPage(response){
   const url=response.url();
   assert.equal(response.status(),200);
   assert((await response.body()).equals(file),'Different response body');
   const count=await page.evaluate(async()=>{
    const urls=document.body.querySelector('script').textContent.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g);
    await Promise.all(urls.map(async src=>{const img=new Image();img.src=src;await img.decode()}));
    await Promise.all([...document.images].map(img=>img.decode()));
    await document.fonts.ready;return urls.length
   });
   assert.equal(count,11);console.log(remote?'Public':'Intercepted preflight',url,200,count,'images OK');
 }
 const click=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
 const press=()=>touch?click('#action'):page.keyboard.press('Space');
 const snap=async label=>page.screenshot({path:dir+label+(touch?'-360':'')+'.png'});
 await verifyPage(await page.goto(host));
 await click('#choose-pico-rs');
 const saved=(await snapshot())[normal];
 assert.equal(JSON.parse(saved).active,'pico-rs');
 let money=0;
 for(const [track,rival,total,ai,cash] of [['foundry','mei',11500,11980,15000],['dockyard','nori',15865,16115,10000],['mill','kai',15865,16050,15000]]) {
   const url=host+'?demo=1&track='+track;
   await verifyPage(await page.goto(url));
   assert.equal(await page.locator('.workshop').getAttribute('data-model'),'rz-t');
   await click('#race');
   await page.waitForTimeout(500);
   assert.equal(await page.locator('#driver').textContent(),rival[0].toUpperCase()+rival.slice(1));
   assert((await page.locator('canvas').getAttribute('aria-label')).toLowerCase().startsWith(track));
   const layout=await page.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect();
     return document.documentElement.scrollWidth<=innerWidth&&box('#action').bottom<=innerHeight&&box('#action').height>=44&&box('#action').top>=box('canvas').bottom;
   });
   assert(layout);
   const still=()=>page.evaluate(()=>document.querySelector('canvas').toDataURL());
   // Observe actual draws, leaving the renderer and simulation untouched.
   await page.evaluate(()=>{
     const c=document.querySelector('canvas').getContext('2d');
     const draw=c.drawImage.bind(c);
     c.drawImage=(img,...args)=>{
       if(img.width===2160 && img.height===300) window.layers={};
       if(args.length===4 && img instanceof HTMLCanvasElement) {
         const key=img.width+'x'+img.height;
         if(window.layers[key]===undefined) window.layers[key]=args[0];
       }
       draw(img,...args);
     };
   });
   const grid=await still();
   await snap(track+'-grid');
   await click('#motion');
   const reduced=await still();
   assert(reduced!==grid);
   await click('#motion');
   assert(await still()===grid);
   let t=0;
   async function until(n){while(t<n){let dt=Math.min(300,n-t);await page.clock.fastForward(dt);t+=dt}}
   await press();
   await until(1850);
   assert(await still()===grid,'camera moved in staging');
   const baseline=await page.evaluate(()=>window.layers);
   await until(2600);await press();
   await until(4000);
   const moving=await page.evaluate(()=>window.layers);
   const shift=key=>baseline[key]-moving[key];
   const road=shift('2384x210');
   assert(road>20 && road<220);
   for(const [key,factor] of [['2160x300',.021],['1440x284',.61],['600x28',1.36]]){
     assert(Math.abs(shift(key)-road*factor)<1,key+' wrong travel');
   }
   const rate={dockyard:.18,foundry:.23,mill:.172}[track];
   assert(Object.keys(moving).some(key=>Math.abs(shift(key)-road*rate)<1),'missing moving landmarks');
   console.log(track, 'camera offsets', road, shift('2160x300'), shift('1440x284'), shift('600x28'));
   for(const t of track==='foundry'?[6380,9085,12790]:[5040,7520,11220,17940]){
     await until(t);
     assert.equal(await page.locator('#call').textContent(),'Shift!');
     await press();
   }
   await until(2400+total-100); await snap(track+'-beam');
   await until(2400+total+5);
   assert(await page.locator('#skip').isVisible());
   await until(2400+ai+50);
   assert(await page.locator('#result').isVisible());
   const crossing=await still();
   await until(2400+ai+1650);
   assert(crossing!==await still());
   assert(await page.locator('#skip').isHidden());
   await snap(track+'-finish');
   const previous=JSON.parse((await snapshot())[demo]);
   assert.equal(previous.last.claimed,false);
   assert.equal(previous.cash,money);
   assert.equal(previous.last.total,total);
   assert.equal(previous.last.rival,ai);
   await click('#rematch');money+=cash;
   assert(await still()===grid,'rematch did not reset to identical grid');
   await click('#reset');
   const values=await snapshot();
   assert.equal(values[normal],saved);
   const demoSave=JSON.parse(values[demo]);
   assert.equal(demoSave.cash,money);
   assert.equal(demoSave.last.claimed,true);
   console.log(track,touch?'touch':'keyboard',demoSave.last,'delta',cash);
 }
 await click('#leave');
 const reset=async()=>{await click('#erase');await click('#wipe [value=erase]');await page.clock.runFor(100)};
 await reset();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('kagehama:drag-lab:demo:v3')).cash===0,null,{polling:100});await page.reload();
 const done=await snapshot();
 assert.equal(JSON.parse(done[demo]).cash,0);assert.equal(done[normal],saved);
 await click('#profile-link'); await page.waitForURL(u=>!u.search);
 assert.equal(await page.locator('.workshop').getAttribute('data-model'),'pico-rs');
 await reset();
 await page.locator('#choose-pico-rs').waitFor();
 const final=await snapshot();
 assert(!final[normal]||final[normal]==='null');assert.equal(final[demo],done[demo]);
 console.log('PASS: grids, launches, coasts, rematches, isolated resets & reload, legacy v10 protected');
 }finally{await b.close()}
})()
