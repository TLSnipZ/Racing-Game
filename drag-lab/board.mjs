import { writeFile, readFile } from 'node:fs/promises';
import { profiles } from './cars.ts';

const dir = 'drag-lab/dist';
const cards = [];
for (const [id, name] of [['pico-rs','Hoshino Pico RS'],['tora-85','Hoshino Tora 85'],['rz-t','Akari RZ-T']]) {
  const ext = id==='rz-t'?'png':'webp';
  const src = async suffix => 'data:image/'+ext+';base64,'+
    (await readFile('drag-lab/art/'+id+suffix+'.'+ext)).toString('base64');
  const {length,nose,tail} = profiles[id];
  const size = length*.128*1.09*1178/652;
  cards.push(`<article><img width="720" src="${await src('-bay')}">
    <section><h2>${name}</h2><img width="670" src="${await src('')}"></section>
    <section><p>Foundry · ${Math.round(size)} px</p>
    <img style="width:${size*2172/(nose-tail)}px" src="${await src('')}"></section></article>`);
}
await writeFile(dir+'/compare.html',`<!doctype html><meta charset="utf-8"><title>KAGEHAMA · Studio</title>
<style>body{width:1760px;margin:32px auto;background:#0b1119;color:white;font:16px Arial}
article{display:flex;align-items:center;justify-content:space-between;margin:16px 0;background:#1a2531}
section{text-align:center;width:680px}section:last-child{width:345px}
h1,h2{text-transform:uppercase}p,b{color:#ffb35f}</style>
<h1><b>///</b> Kagehama　 /　 DRAG-005B　 /　 1366 × 800</h1>${cards.join('')}`);
