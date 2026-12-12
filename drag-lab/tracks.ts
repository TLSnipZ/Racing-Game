import sky from './art/sky.webp';
import cargo from './art/dock.webp';
import furnaces from './art/steel.webp';
import grain from './art/mill.webp';
import asphalt from './art/asphalt.webp';
import { courses } from './game';
import type { Strip, Distance } from './simulation';

type Pen = CanvasRenderingContext2D;
type Crop = [left:number, top:number, width:number, height:number];
type Landmark = [fraction:number, sprite:number, width:number, height:number, base?:number];
type Route = {
  horizon: number;
  atlas: string;
  cuts: Crop[];
  lights: string;
  tint: string;
  stripe: string;
  rate: number;
  route: Landmark[];
  extension?: Landmark[];
};

// Positions are fractions of the timed course, including approach and runout.
// Individual landmarks (unlike the road surface) never wrap across the viewport.
const routes: Record<Strip, Route> = {
  dockyard: {
    horizon: 3, atlas: cargo, lights:'#ffd598', tint:'#091d4666', stripe:'#63d0db', rate:.18,
    cuts: [[6,11,518,483],[509,176,509,318],[1078,0,446,494],
      [10,558,478,416],[500,616,547,350],[1028,534,498,441]],
    // Quay crane, open bay, pilot house, container ship and twin cranes.
    route: [[-.13,1,132,67],[-.045,0,158,135],[.055,3,95,71],
      [.24,4,162,63,135],[.41,1,124,62],[.5,2,85,101],[.575,3,92,64],
      [.76,0,118,99],[.94,1,105,49],[1.04,5,159,129],[1.18,3,106,82]],
    extension: [[.125,1,106,49],[.325,5,103,84],[.65,4,187,68,135],[.85,3,92,62]],
  },
  foundry: {
    horizon: 345, atlas:furnaces, lights:'#ffb360', tint:'#411d0e35', stripe:'#ffab42', rate:.23,
    cuts: [[4,208,517,275],[541,12,466,471],[1034,60,499,424],
      [4,604,512,380],[524,711,509,274],[1045,504,490,480]],
    // Rolling sheds → heat exchanger → molten pour → forge → blast furnace.
    route: [[-.2,4,200,78],[-.086,1,113,113],[.025,0,232,111],[.162,4,172,78],
      [.263,1,122,126],[.382,3,174,108],[.51,2,174,137],[.65,4,230,96],
      [.783,0,182,85],[.88,1,93,94],[1.007,5,163,145],[1.15,3,201,117]],
  },
  mill: {
    horizon:686, atlas:grain, lights:'#c1efff', tint:'#06233569', stripe:'#b1e6ff', rate:.172,
    cuts: [[6,51,481,393],[510,8,465,436],[1002,214,532,230],
      [7,638,499,354],[518,496,497,496],[1041,470,484,524]],
    // Concrete battery, elevated belts, open valley, checker-capped twins.
    route: [[-.14,2,181,64],[-.024,0,172,123],[.063,1,139,112],[.19,2,219,72],
      [.31,4,107,101],[.405,3,245,88],[.50,1,163,132],[.64,2,189,63],
      [.748,0,119,89],[.82,3,202,79],[.958,4,96,92],[1.034,5,141,136],[1.16,2,224,70]],
  }
};

type Layer = { bitmap: HTMLCanvasElement, top: number, rate: number };

// Geometry is expressed in the scene's logical units. All textures are
// baked at canvas density once. Adapt their display scale on narrow screens.
function layer(width: number, top: number, height: number, rate: number, paint: (c: Pen)=>void): Layer {
  const bitmap = document.createElement('canvas');
  bitmap.width=width*2;
  bitmap.height=height*2;
  const c=bitmap.getContext('2d')!;
  c.scale(2,2);
  c.translate(0,-top);
  c.imageSmoothingQuality='high';
  paint(c);
  return {bitmap,top,rate};
}

function repeat(c: Pen, w: number, travel: number, {bitmap,top,rate}: Layer) {
  // Snap only the common texture origin to a physical pixel. This avoids
  // gaps between copies without quantizing the timing plane or vehicles.
  const shift = Math.round(travel*rate*2);
  const period = bitmap.width;
  for (let x=-((shift%period+period)%period); x<w*2; x+=period) {
    c.drawImage(bitmap,x/2,top,period/2,bitmap.height/2);
  }
}

function steel(c: Pen, y: number, h: number, width: number) {
  const g=c.createLinearGradient(0,y,0,y+h);
  for (const [t,color] of [[0,'#a7b6c0'],[.12,'#515964'],[.34,'#17202b'],
    [.57,'#586474'],[.7,'#293443'],[.96,'#10151b']] as const) g.addColorStop(t,color);
  c.fillStyle=g;
  c.fillRect(0,y,width,h);
  for (let x=10; x<width; x+=width===720 ? 48 : 50) {
    c.fillStyle='#070a0dbb';
    c.fillRect(x,y,1,h);
    c.fillStyle='#a1a39f';
    c.fillRect(x+2,y+2,1,1);
    c.fillRect(x-3,y+2,1,1);
    c.fillStyle='#ffae4d';
    c.fillRect(x+4,y+.5,4,1.5);
  }
}

function verge(c:Pen, id:Strip) {
  const {lights, stripe} = routes[id];
  const cold = id === 'mill';
  const w = 720;
  if (id === 'foundry') {
    c.strokeStyle='#00060b77';
    c.lineWidth=.55;
    c.beginPath();
    for(let x=-25; x<w+25; x+=6) {
      c.moveTo(x,127); c.lineTo(x+20,150);
      c.moveTo(x,127); c.lineTo(x-20,150);
    }
    c.stroke();
    c.fillStyle='#19212a';
    c.fillRect(0,127,w,1.3);
    for(let x=0;x<w;x+=60) c.fillRect(x,125,1.8,24);
  }
  for(const x of [49, 369, 576]) {
    const y = cold ? 66 : id==='foundry' ? 87 : 78;
    const n = cold ? 4 : 2;
    const lamp = c.createRadialGradient(x,y,0,x,y,44);
    lamp.addColorStop(0,'#fffff8ec');
    lamp.addColorStop(.095,lights+'94');
    lamp.addColorStop(.38,lights+'2b');
    lamp.addColorStop(1,lights+'00');
    c.fillStyle='#080e15';
    c.fillRect(x-1.5,y,3,151-y);
    c.fillRect(x-5*n,y-2,10*n,3);
    c.fillStyle='#a5afbd';
    c.fillRect(x+.5,y, .5,151-y);
    for(let i=0;i<n;i++) {
      const px=x-5*n+10*i;
      c.fillStyle='#1c2531';
      c.fillRect(px,y-3,9,5);
      c.fillStyle='#fffef4';
      c.fillRect(px+1,y,7,2);
    }
    c.fillStyle=lamp;
    c.fillRect(x-44,y-44,88,88);
    const pool=c.createLinearGradient(0,y,0,150);
    pool.addColorStop(0,lights+'45');
    pool.addColorStop(1,lights+'00');
    c.fillStyle=pool;
    c.beginPath();
    c.moveTo(x-5*n,y+2); c.lineTo(x+5*n,y+2);
    c.lineTo(x+60,150); c.lineTo(x-60,150);
    c.fill();
  }
  c.fillStyle='#111823';
  c.fillRect(0,145,w,15);
  steel(c,146,9,w);
  c.fillStyle=stripe;
  c.fillRect(0,157,w,1);
  for (let x=10; x<w; x+=90) {
    c.fillStyle='#000913';
    c.fillRect(x,142,4,15);
    c.fillStyle=lights;
    c.fillRect(x,144,3,3);
  }
}

function surface(c: Pen, road: HTMLImageElement, route: Route) {
  // Reverse the other half so the two outside edges and the join match.
  c.drawImage(road,0,159,596,105);
  c.save();
  c.translate(1192,0);
  c.scale(-1,1);
  c.drawImage(road,0,159,596,105);
  c.restore();
  c.fillStyle=route.tint;
  c.fillRect(0,159,1192,105);
  for (const y of [177,193,226,245]) {
    c.fillStyle='#04080f44';
    c.fillRect(0,y,1192,2.5);
  }
  c.fillStyle=route.stripe;
  c.fillRect(0,255,1192,1.5);
  c.fillRect(0,258,1192,1);
}
function rail(c: Pen, stripe: string) {
  c.fillStyle='#070c14';
  c.fillRect(0,262,300,8);
  steel(c,262,8,300);
  for(let x=22;x<300;x+=100) {
    c.fillStyle='#0c131d';
    c.fillRect(x,256,7,14);
    c.fillStyle='#596572';
    c.fillRect(x,256,7,1);
    c.fillStyle=stripe;
    c.fillRect(x+1,258,5,4);
    c.fillStyle='#ffd2a0';
    c.fillRect(x+1,258,5,1.5);
  }
}

type View = {sky: Layer, objects: (Layer & {fraction:number})[], verge:Layer, surface:Layer, rail:Layer};
const scenes = new Map<Strip,View>();

async function load(src: string) {
  const image = new Image();
  image.src=src;
  await image.decode();
  return image;
}

export const landscapeReady = Promise.all([load(sky),load(asphalt)]).then(async ([panorama, road])=>{
  await Promise.all((Object.keys(routes) as Strip[]).map(async id=>{
    const route = routes[id];
    const atlas = await load(route.atlas);
    const objects = [...route.route,...route.extension ?? []].map(([fraction,i,w,h,base=149])=>{
      const sprite = layer(w,base-h,h,route.rate,c=>{
        // Interlocking silhouettes on the quay atlas need nonrectangular cuts.
        if (id==='dockyard') {
          c.beginPath();
          c.rect(0,base-h,w,h);
          if (i===0) c.rect(.94*w,base-.5*h,.06*w,.5*h);
          if (i===1) c.rect(0,base-h,.055*w,.3*h);
          if (i===5) c.rect(0,base-.45*h,.07*w,.45*h);
          c.clip('evenodd');
        }
        c.drawImage(atlas,...route.cuts[i],0,base-h,w,h);
      });
      return {...sprite, fraction};
    });
    scenes.set(id,{
      sky:layer(1080,0,150,.021,c=>{
        c.drawImage(panorama,0,route.horizon,1536,334,0,0,1080,150);
      }),
      objects,
      verge:layer(720,18,142,.61,c=>verge(c,id)),
      surface:layer(1192,159,105,1,c=>surface(c,road,route)),
      rail:layer(300,256,14,1.36,c=>rail(c,route.stripe)),
    });
  }));
});

// A track plate on the far safety wall stays readable even when the small
// layout hides the footer. Keep it clear of the projected finish post.
function plate(c:Pen, id:Strip, beam:number) {
  if (beam <= 138) return;
  c.save();
  c.globalAlpha=Math.min(1,(beam-138)/50);
  const x=7;
  c.fillStyle='#070e17';
  c.fillRect(x,131,100,16);
  c.fillStyle=routes[id].stripe;
  c.fillRect(x,131,3,16);
  c.fillStyle='#f7faff';
  c.font='bold 10px Arial';
  c.textAlign='left';
  c.fillText(courses[id].name.toUpperCase(),x+8,142.5,88);
  c.restore();
}

export function drawTrack(c:Pen,id:Strip,w:number,travel:number,scale:number,distance:Distance,beam:number,reduced:boolean) {
  const scene=scenes.get(id);
  if (!scene) return;
  const drift = reduced ? 0 : travel;
  // A single, nonrepeating panorama spans even the longest run. Reserve
  // enough overscan for the last metres of the coast at ultra-wide ratios.
  const span = Math.max(1080,w*1.03+300);
  const offset = Math.max(0, (span-w-300)*.55);
  const x = Math.round((offset+drift*scene.sky.rate)*2)/2;
  c.imageSmoothingEnabled=true;
  c.drawImage(scene.sky.bitmap,-x,0,span,150);
  const zoom = Math.min(1,scale);
  for(const [i,obj] of scene.objects.entries()) {
    if(distance===201 && i>=routes[id].route.length) break;
    const width = obj.bitmap.width/2*zoom;
    const h = obj.bitmap.height/2;
    const left = Math.round((w*.45+(obj.fraction*distance*29*scale-drift)*obj.rate-width/2)*2)/2;
    if (left>w || left+width<0) continue;
    const height = Math.round(h*(.5+.5*zoom));
    c.drawImage(obj.bitmap,left,obj.top+h-height,width,height);
  }
  c.imageSmoothingEnabled=false;
  repeat(c,w,drift,scene.verge);
  repeat(c,w,travel,scene.surface);
  if(reduced) {
    c.fillStyle='#0a1620ac';
    c.fillRect(0,159,w,96);
  }
  repeat(c,w,drift,scene.rail);
  plate(c,id,beam);
  // Lane paint shares the same world coordinates as both timing lines,
  // including when cosmetic movement is disabled.
  for (let x=-(travel%152)-152; x<w; x+=152) {
    c.fillStyle='#dadcd1c2';
    c.fillRect(x,203,78,1.8);
    c.fillStyle='#ffda91';
    c.fillRect(x+88,203,4,2);
    if (!reduced) {
      c.fillStyle='#03071370';
      c.fillRect(x+48,160,.7,95);
      c.fillStyle='#c2d7ea35';
      c.fillRect(x+49,160,.5,95);
    }
  }
}
