import { finishImage } from './finishers';
import type { Mod } from './custom';
import { carIds, profiles, type CarId } from './cars';
import pico from './art/pico-rs.webp';
import tora from './art/tora-85.webp';
import akari from './art/rz-t.png';
import picoBay from './art/pico-rs-bay.webp';
import toraBay from './art/tora-85-bay.webp';
import akariBay from './art/rz-t-bay.png';

// Keep megabytes of inline image data out of the frequently rebuilt menu markup.
function link(src: string) {
  if (!src.startsWith('data:')) return src;
  const bytes = atob(src.slice(src.indexOf(',')+1));
  const buffer = new Uint8Array(bytes.length);
  for (let i=0; i<bytes.length; i++) buffer[i] = bytes.charCodeAt(i);
  return URL.createObjectURL(new Blob([buffer], {type:src.slice(5,src.indexOf(';'))}));
}
const photos = {
  'pico-rs': [link(pico),link(picoBay)],
  'tora-85': [link(tora),link(toraBay)],
  'rz-t': [link(akari),link(akariBay)],
};
export function garagePhoto(id: CarId) {
  return `<img class="workshop" alt="" data-model="${id}" src="${styles.get(id)?.bay??photos[id][1]}">`;
}
export function parked(id: CarId, alternate = false, personal = false) {
  return `<span class="profile${alternate ? ' alternate' : ''}"><img alt="" src="${personal&&styles.get(id)?.side||photos[id][0]}"></span>`;
}

function surface(w: number, h: number) {
  const tile = document.createElement('canvas');
  tile.width = w;
  tile.height = h;
  return tile.getContext('2d')!;
}

// Split the alloy faces from the photograph once. The tire, arch and a
// stationary rotor with its coloured brake caliper stay on the body.
function split(image: HTMLImageElement|HTMLCanvasElement, id: CarId, alternate: boolean, alloy=false) {
  const {rear, front, hub, rim} = profiles[id];
  const body = surface(724,241);
  body.imageSmoothingQuality = 'high';
  if (alternate) body.filter = 'grayscale(1) brightness(1.23)';
  body.drawImage(image,0,0,724,241);
  body.filter = 'none';
  const wheels = [rear,front].map(x => {
    const wheel = surface(2*rim,2*rim);
    wheel.beginPath();
    wheel.arc(rim,rim,rim,0,2*Math.PI);
    wheel.clip();
    wheel.drawImage(image,rim-x,rim-hub);
    const pixels = wheel.getImageData(0,0,2*rim,2*rim);
    const data = pixels.data;
    const cx=x/3, cy=hub/3, r=rim/3;
    body.fillStyle='#24242a';
    body.beginPath();
    body.arc(cx,cy,r*.92,0,2*Math.PI);
    body.fill();
    body.fillStyle=id==='rz-t' ? '#d89018' : '#c31e18';
    body.fillRect(cx+.44*r,cy-.29*r,.23*r,.58*r);
    // Open only the spoke gaps. Preserve the hub, outer lip and tire.
    for (let i=0; i<data.length; i+=4) {
      const px=i/4, d=Math.hypot(px%(2*rim)-rim, Math.floor(px/(2*rim))-rim)/rim;
      if (d>.28 && d<.78) {
        const [red,green,blue] = [data[i],data[i+1],data[i+2]];
        data[i+3] = red > green*1.5 ? 0 : (Math.min(green,blue)-63)*9;
      }
    }
    if(!alloy)wheel.putImageData(pixels,0,0);
    const face = surface(96,96);
    face.imageSmoothingQuality='high';
    face.drawImage(wheel.canvas,0,0,96,96);
    return {x,face:face.canvas};
  });
  return {body:body.canvas,wheels};
}
const layers = new Map<CarId, ReturnType<typeof split>[]>();
const bases=new Map<CarId,HTMLImageElement[]>();
const styles=new Map<CarId,{key:string,bay:string,side:string,layer:ReturnType<typeof split>}>();
export function setDress(id:CarId,list:Mod[]){
  if(!list.length){styles.delete(id);return}
  const key=list.join(',');
  const base=bases.get(id);
  if(!base||styles.get(id)?.key===key)return;
  const side=finishImage(base[0],id,list,false);
  const bay=finishImage(base[1],id,list,true);
  styles.set(id,{key,bay:bay.toDataURL('image/webp',.94),side:side.toDataURL(),layer:split(side,id,false,list.includes('rims'))});
}
export const ready = Promise.all(carIds.map(async id => {
  const img = new Image();
  img.src=photos[id][0];
  const bay=new Image();
  bay.src=photos[id][1];
  await Promise.all([img.decode(),bay.decode()]);
  bases.set(id,[img,bay]);
  layers.set(id,[split(img,id,false),split(img,id,true)]);
}));

// (0,0) is always the nose projected onto the tire contact plane.
export function drawCar(c: CanvasRenderingContext2D, id: CarId, angle: number, mirrorMatch: boolean, player=false) {
  const layer = player&&styles.get(id)?.layer || layers.get(id)?.[Number(mirrorMatch)];
  if (!layer) return;
  const { nose, tail, ground, hub, rim, lamp, length } = profiles[id];
  const scale = .128*length/(nose-tail);
  c.scale(scale,scale);
  c.translate(-nose,-ground);
  c.imageSmoothingEnabled=true;
  const shade=c.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#00020aff');
  shade.addColorStop(.79,'#00020abd');
  shade.addColorStop(1,'#00020a00');
  c.save();
  c.translate((nose+tail)/2,ground-13);
  c.scale((nose-tail)*.55,55);
  c.fillStyle=shade;
  c.fillRect(-1,-1,2,2);
  c.restore();
  const light=c.createLinearGradient(nose,0,nose+620,0);
  light.addColorStop(0,'#fff5cd70');
  light.addColorStop(1,'#fff5cd00');
  c.fillStyle=light;
  c.beginPath();
  c.moveTo(nose-200,lamp-23);
  c.lineTo(nose+620,lamp-64);
  c.lineTo(nose+620,ground);
  c.lineTo(nose-200,lamp+20);
  c.fill();
  c.drawImage(layer.body,0,0,2172,724);
  for (const {x,face} of layer.wheels) {
    c.save();
    c.translate(x,hub);
    c.rotate(angle);
    c.drawImage(face,-rim,-rim,2*rim,2*rim);
    c.restore();
  }
}
