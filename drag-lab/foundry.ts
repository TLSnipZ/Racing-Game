import skyline from './art/skyline.webp';
import halls from './art/halls.webp';
import asphalt from './art/asphalt.webp';

type Pen = CanvasRenderingContext2D;
type Layer = { bitmap: HTMLCanvasElement, top: number, rate: number };

// Geometry is expressed in the scene's logical units. All textures are
// baked at canvas density once, never resized or filtered during a race.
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
  for (let x=10; x<width; x+=50) {
    c.fillStyle='#070a0dbb';
    c.fillRect(x,y,1,h);
    c.fillStyle='#a1a39f';
    c.fillRect(x+2,y+2,1,1);
    c.fillRect(x-3,y+2,1,1);
    c.fillStyle='#ffae4d';
    c.fillRect(x+4,y+.5,4,1.5);
  }
}

function fence(c: Pen) {
  c.fillStyle='#10161d52';
  c.fillRect(0,123,500,30);
  c.strokeStyle='#0107128a';
  c.lineWidth=.55;
  c.beginPath();
  for(let x=-25; x<525; x+=5) {
    c.moveTo(x,124); c.lineTo(x+20,149);
    c.moveTo(x,124); c.lineTo(x-20,149);
  }
  c.stroke();
  for (let x=0; x<500; x+=50) {
    c.fillStyle='#080d11';
    c.fillRect(x,121,2,30);
    c.fillStyle='#8495a3';
    c.fillRect(x,122,.5,28);
  }
  c.fillStyle='#131b26';
  c.fillRect(0,123,500,1.6);
  for (const x of [68,318]) {
    const light=c.createRadialGradient(x+17,80,0,x+17,80,46);
    light.addColorStop(0,'#fff9e4ed');
    light.addColorStop(.08,'#ffb35f8c');
    light.addColorStop(.3,'#ffb35f35');
    light.addColorStop(1,'#ffad4e00');
    c.fillStyle='#10141d';
    c.fillRect(x,77,2.5,73);
    c.fillStyle='#78808a';
    c.fillRect(x+2,77,.5,73);
    c.fillStyle='#10141d';
    c.fillRect(x,76,23,2);
    c.fillStyle='#fff5d2';
    c.fillRect(x+11,78,11,1.5);
    c.fillStyle=light;
    c.fillRect(x-30,34,94,92);
    const cone=c.createLinearGradient(0,80,0,151);
    cone.addColorStop(0,'#ffcc7b3b');
    cone.addColorStop(1,'#ffcc7b03');
    c.fillStyle=cone;
    c.beginPath();
    c.moveTo(x+11,80); c.lineTo(x+22,80);
    c.lineTo(x+68,151); c.lineTo(x-32,151);
    c.fill();
  }
  c.fillStyle='#111924';
  c.fillRect(0,147,500,13);
  steel(c,148,9,500);
}

function surface(c: Pen, road: HTMLImageElement) {
  // Reverse the other half so the two outside edges and the join match.
  c.drawImage(road,0,159,596,105);
  c.save();
  c.translate(1192,0);
  c.scale(-1,1);
  c.drawImage(road,0,159,596,105);
  c.restore();
  c.fillStyle='#19273738';
  c.fillRect(0,159,1192,105);
  for (const y of [177,193,226,245]) {
    c.fillStyle='#04080f44';
    c.fillRect(0,y,1192,2.5);
  }
  c.fillStyle='#c68237';
  c.fillRect(0,255,1192,1.5);
  c.fillRect(0,258,1192,1);
}
function rail(c: Pen) {
  c.fillStyle='#070c14';
  c.fillRect(0,262,300,8);
  steel(c,262,8,300);
  for(let x=22;x<300;x+=100) {
    c.fillStyle='#0c131d';
    c.fillRect(x,256,7,14);
    c.fillStyle='#596572';
    c.fillRect(x,256,7,1);
    c.fillStyle='#ff723c';
    c.fillRect(x+1,258,5,4);
    c.fillStyle='#ffd2a0';
    c.fillRect(x+1,258,5,1.5);
  }
}

let planes: Layer[] = [];
export const landscapeReady = Promise.all([skyline,halls,asphalt].map(async src=>{
  const img=new Image();
  img.src=src;
  await img.decode();
  return img;
})).then(([sky,works,road])=>{
  planes=[
    layer(1600,0,160,.018,c=>{
      c.drawImage(sky,0,-80,800,240);
      c.save();
      c.translate(1600,0);
      c.scale(-1,1);
      c.drawImage(sky,0,-80,800,240);
      c.restore();
      c.fillStyle='#0d20386b';
      c.fillRect(0,0,1600,160);
    }),
    layer(628,0,158,.28,c=>c.drawImage(works,29,-1,535,172)),
    layer(500,34,126,.64,fence),
    layer(1192,159,105,1,c=>surface(c,road)),
    layer(300,256,14,1.36,rail),
  ];
});

export function foundry(c: Pen,w: number,travel: number,reduced: boolean) {
  for (const plane of planes) repeat(c,w,reduced ? 0 : travel,plane);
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
