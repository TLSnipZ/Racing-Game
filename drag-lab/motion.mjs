// Capture canvas frames from both offline builds at the same timestamps.
// The separate real-time benchmark in review.mjs never records frames.
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const [out,oldFile,newFile]=process.argv.slice(2);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const fps=30;
await mkdir(out,{recursive:true});
try {
  for(const [index,source] of [oldFile,newFile].entries()) {
    const page=await browser.newPage({viewport:{width:1366,height:800},reducedMotion:'no-preference'});
    await page.route('**/*',r=>r.request().resourceType()==='document' ?
      r.fulfill({path:resolve(source)}) : r.abort());
    await page.goto('http://drag-lab.test/?demo=1');
    await page.locator('#race').click();
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(500);
    await page.evaluate(index=>{
      const source=document.querySelector('canvas');
      const capture=document.createElement('canvas');
      capture.width=source.width;
      capture.height=source.height;
      const pen=capture.getContext('2d',{alpha:false});
      const inputs=[0,2600,6380,9085,12790];
      // Only drive the browser's clock, frame queue and keyboard. No game
      // state is injected. Process every input at its exact reference time.
      let now=0,id=0;
      const callbacks=new Map();
      performance.now=()=>now;
      window.requestAnimationFrame=cb=>{ callbacks.set(++id,cb);return id; };
      window.cancelAnimationFrame=key=>callbacks.delete(key);
      window.sample=ms=>{
        while(inputs.length && inputs[0]<=ms) {
          now=inputs.shift();
          window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
        }
        now=ms;
        const batch=Array.from(callbacks.values());
        callbacks.clear();
        batch.forEach(fn=>fn(ms));
        if(ms<2300) return '';
        pen.drawImage(source,0,0);
        pen.fillStyle='#0a111d';
        pen.fillRect(0,0,capture.width,56);
        pen.fillStyle=index?'#ffb45c':'#b0c1d5';
        pen.font='bold 24px Arial';
        pen.fillText(index?'B    /    DRAG-005B':'A    /    DRAG-005',26,37);
        pen.fillStyle='#f5f6fb';
        pen.fillText('FOUNDRY     201 M      /      AKARI RZ-T     ×     MEI',320,37);
        pen.font='bold 24px monospace';
        pen.fillText(document.querySelector('#speed').textContent.padStart(3)+' KM/H',950,37);
        pen.fillText(document.querySelector('#clock').textContent.padStart(6)+' S',1135,37);
        return capture.toDataURL('image/jpeg',.95).split(',')[1];
      };
    },index);
    for(let i=0;i<fps*16.4;i++) {
      const encoded=await page.evaluate(ms=>window.sample(ms),Math.round(i*1000/fps));
      if(encoded) await writeFile(out+'/'+index+'-'+(i-69)+'.jpg',Buffer.from(encoded,'base64'));
    }
    const last=await page.evaluate(()=>JSON.parse(localStorage['kagehama:drag-lab:demo:v2']).last);
    assert.deepEqual([last.car,last.total,last.rival,last.claimed],['rz-t',11500,11980,false]);
    await page.close();
  }
} finally { await browser.close(); }
execFileSync('ffmpeg',['-loglevel','error','-y',...[0,1].flatMap(i=>['-framerate',String(fps),'-i',out+'/'+i+'-%d.jpg']),
  '-filter_complex','[0:v][1:v]vstack=inputs=2,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','17',
  '-movflags','+faststart',out+'/Foundry-AB.mp4']);
