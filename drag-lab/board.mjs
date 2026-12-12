import { mkdir, writeFile } from 'node:fs/promises';
import { bodySvg, carIds, parked, wheelSvg, profiles, ground } from './cars.ts';

const dir = 'drag-lab/dist';
await mkdir(dir + '/art', { recursive: true });
const cards = [];
for (const id of carIds) {
  const {rear, front, radius, nose} = profiles[id];
  const [name, type] = {
    'pico-rs': ['Hoshino Pico RS', 'Sport hatch · FWD'],
    'tora-85': ['Hoshino Tora 85', 'Sport coupe · RWD'],
    'rz-t': ['Akari RZ-T', 'Turbo GT · RWD'],
  }[id];
  await writeFile(dir + '/art/' + id + '-body.svg', bodySvg(id));
  await writeFile(dir + '/art/' + id + '-wheel.svg', wheelSvg(id));
  cards.push(`<article>
    <div><h2>${name}</h2><p>${type}</p>
    <div class="game">${parked(id)}</div>
    <small>Strip &nbsp; / &nbsp; 259 px</small></div>
    <div class="big">${parked(id)}</div>
    <footer>${id} &nbsp; / &nbsp; R ${radius} &nbsp; · &nbsp; Axles (${rear}, ${ground-radius}) &amp; (${front}, ${ground-radius}) &nbsp; · &nbsp; Nose ${nose}</footer>
  </article>`);
}
await writeFile(dir + '/compare.html', `<!doctype html><meta charset="utf-8"><title>KAGEHAMA · Studio</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;width:1420px;background:#0e1019;color:white;font:16px Arial; padding:32px}
header,article{display:flex;align-items:center;justify-content:space-between}
header{margin-bottom:20px}h1,h2{font-style:italic;letter-spacing:-.04em;margin:0;font-weight:1000;text-transform:uppercase}
h1{font-size:38px}h1 b{color:#ff603d}h2{font-size:30px}
article{position:relative;background:radial-gradient(ellipse at 68% 63%,#45435a,#202334 61%,#171a25);border:1px solid #44445a;padding:15px 26px 52px;margin-top:12px;border-radius:10px}
article:before{content:'';position:absolute;inset:auto 0 52px;height:1px;background:#777995}
p,small,footer,header span{font:bold 14px monospace;letter-spacing:.1em;color:#acb5ca;text-transform:uppercase}
p{color:#ff855e;margin:8px 0 54px}.profile{position:relative;filter:drop-shadow(0 10px 6px #0008)}
.profile img{display:block;width:100%}.profile img+img{position:absolute}.game{width:259px;margin-bottom:16px}.big{width:980px}
footer{position:absolute;bottom:16px;right:32px}
</style><header><h1><b>///</b> Kagehama &nbsp; <b>Drag Lab</b></h1><span>02 &nbsp; / &nbsp; Vehicle study &nbsp; · &nbsp; 1000 × 360 &nbsp; · &nbsp; Ground Y 354</span></header>${cards.join('')}`);
