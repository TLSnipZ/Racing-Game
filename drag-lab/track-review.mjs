// CHROMIUM_PATH=/usr/bin/chromium node drag-lab/track-review.mjs out previous.html current.html [perf]
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const [out,before,after,mode]=process.argv.slice(2);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const fps=30, results=[];
const dry=[0,2600,5040,7520,11220,17940];
const tracks=[
  ['Foundry','mei',201,[0,2600,6380,9085,12790],16400],
  ['Dockyard','nori',402,dry,20500],
  ['Mill Straight','kai',402,dry,20500],
];
await mkdir(out,{recursive:true});
try {
  for(const [track,against,distance,edges,end] of tracks) {
    const name=track.split(' ')[0];
    const traces=[];
    const laps=[];
    for(const [index,source] of [before,after].entries()) {
      const page=await browser.newPage({viewport:{width:1366,height:800},reducedMotion:'no-preference'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/*',r=>r.request().resourceType()==='document' ?
        r.fulfill({path:resolve(source)}) : r.abort());
      await page.goto('http://drag-lab.test/Racing-Game/?demo=1');
      if(against==='nori') await page.locator('[data-district=dockyard]').click();
      if(against==='kai') await page.locator('[data-length="402"]').click();
      await page.locator('#race').click();
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(600);
      const stats=await page.evaluate(({index,edges,track,distance,against,end,mode})=>{
        const press=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
        if(mode==='perf') return new Promise(resolve=>{
          // Measure the real RAF schedule. Queue the input edge before the
          // lab steps the same frame so both builds see exact input times.
          const wall=performance.now.bind(performance);
          const intervals=[];
          let start, previous, edge, frameTime;
          performance.now=()=>edge ?? frameTime;
          function frame(stamp) {
            if(start===undefined) start=wall();
            if(previous!==undefined) intervals.push(stamp-previous);
            previous=stamp;
            frameTime=wall()-start;
            if(frameTime>=end) {
              delete performance.now;
              const ms=intervals.reduce((a,b)=>a+b,0);
              intervals.sort((a,b)=>a-b);
              resolve({frames:intervals.length,ms:Math.round(ms),fps:+(intervals.length*1000/ms).toFixed(2),
                p95ms:+intervals[Math.floor(intervals.length*.95)].toFixed(2),over25ms:intervals.filter(t=>t>25).length});
              return;
            }
            requestAnimationFrame(frame);
            while(edges.length && frameTime>=edges[0]) {
              edge=edges.shift();
              press();
              edge=undefined;
            }
          }
          requestAnimationFrame(frame);
        });
        const source=document.querySelector('canvas');
        const capture=document.createElement('canvas');
        capture.width=source.width;capture.height=source.height;
        const pen=capture.getContext('2d',{alpha:false});
        const ctx=source.getContext('2d');
        const translate=ctx.translate.bind(ctx),rect=ctx.fillRect.bind(ctx);
        let rival,player,beam;
        ctx.translate=(x,y)=>{
          if(y===196) rival=x;
          if(y===250) player=x;
          translate(x,y);
        };
        ctx.fillRect=(x,y,w,h)=>{
          if(y===160 && h===95 && w===1 && ctx.fillStyle==='#fff8ee') beam=x+.5;
          rect(x,y,w,h);
        };
        let now=0,id=0;
        const callbacks=new Map();
        performance.now=()=>now;
        window.requestAnimationFrame=cb=>{callbacks.set(++id,cb);return id};
        window.cancelAnimationFrame=key=>callbacks.delete(key);
        window.sample=ms=>{
          while(edges.length && edges[0]<=ms){now=edges.shift();press()}
          now=ms;
          const batch=Array.from(callbacks.values());
          callbacks.clear();
          batch.forEach(fn=>fn(ms));
          if(ms<2300) return null;
          pen.drawImage(source,0,0);
          const speed=document.querySelector('#speed').textContent;
          const time=document.querySelector('#clock').textContent;
          pen.fillStyle='#0a111d';pen.fillRect(0,0,capture.width,56);
          pen.fillStyle=index?'#ffb45c':'#b0c1d5';
          pen.font='bold 23px Arial';
          pen.fillText(index?'B   /   DRAG-005E':'A   /   DRAG-005B',26,37);
          pen.fillStyle='#f5f6fb';
          pen.fillText(track.toUpperCase()+'     '+distance+' M     /     AKARI RZ-T   ×   '+against.toUpperCase(),310,37);
          pen.font='bold 24px monospace';
          pen.fillText(speed.padStart(3)+' KM/H',950,37);
          pen.fillText(time.padStart(6)+' S',1135,37);
          return [capture.toDataURL('image/jpeg',.94).split(',')[1],[player,rival,beam,speed,time]];
        };
      },{index,edges,track,distance,against,end,mode});
      if(mode!=='perf') {
        const trace=[];
        for(let i=0;i<end*fps/1000;i++){
          const frame=await page.evaluate(ms=>window.sample(ms),Math.round(i*1000/fps));
          if(!frame) continue;
          trace.push(frame[1]);
          await writeFile(out+'/'+name+index+'-'+(trace.length-1)+'.jpg',Buffer.from(frame[0],'base64'));
        }
        traces.push(trace);
        const crossings=trace.filter(([, ,beam])=>beam!=null);
        for (const car of [0,1]) {
          assert(crossings.some(row=>row[car]<row[2]));
          assert(crossings.at(-1)[car]>crossings.at(-1)[2]);
          assert(crossings.at(-1)[car]>crossings.at(-35)[car]);
        }
        assert.deepEqual(crossings.at(-1),crossings.at(-4));
      }
      assert(await page.locator('#result').isVisible());
      await page.keyboard.press('Space');
      const receipt=await page.evaluate(()=>{
        const {last,cash}=JSON.parse(localStorage['kagehama:drag-lab:demo:v2']);
        return {cash,...last};
      });
      assert.deepEqual(errors,[]);
      assert.equal(receipt.against,against);
      assert.equal(receipt.claimed,true);
      assert.equal(receipt.car,'rz-t');
      laps.push(receipt);
      const result={track,index,edges,...receipt,...stats};
      console.log(JSON.stringify(result));
      results.push(result);
      await page.close();
    }
    assert.deepEqual(laps[0],laps[1]);
    if(mode!=='perf'){
      assert.deepEqual(traces[0],traces[1]);
      console.log(name,traces[0].length,'matching frames');
      execFileSync('ffmpeg',['-loglevel','error','-y',...[0,1].flatMap(i=>['-framerate',String(fps),'-i',out+'/'+name+i+'-%d.jpg']),
        '-filter_complex','[0:v][1:v]vstack=inputs=2,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','17',
        '-movflags','+faststart',out+'/'+name+'-AB.mp4']);
    }
  }
  await writeFile(out+'/'+(mode==='perf'?'fps':'comparison')+'.json',JSON.stringify({browser:browser.version(),results},null,2));
}finally{await browser.close()}
