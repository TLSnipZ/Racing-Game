import {profiles,type CarId} from './cars';
import type {Mod} from './custom';
type Wheel=[number,number,number,number];
type Design={bay:Wheel[],paint:number[],labels:string[],spokes:number};
export const designs:Record<CarId,Design>={
 'pico-rs':{bay:[[125,311,31,47],[469,334,44,55]],paint:[.35,1,.08],spokes:6,labels:['Acid lime','Bronze six','Street drop','Club skirt','Chicane']},
 'tora-85':{bay:[[135,300,35,49],[480,317,44,55]],paint:[.82,.15,1],spokes:8,labels:['Iris pearl','Bronze eight','Street drop','Aero fin','Slipstream']},
 'rz-t':{bay:[[125,296,30,51],[438,316,43,59]],paint:[1,.045,.112],spokes:10,labels:['Candy crimson','Bronze ten','Street drop','GT blade','Apex']},
};
export function alloy(c:CanvasRenderingContext2D,id:CarId,[x,y,w,h]:Wheel){
  c.save();c.translate(x,y);c.scale(w/100,h/100);
  const disc=(r:number,color:string|CanvasGradient)=>{
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  };
  const metal=c.createLinearGradient(0,-100,0,100);
  ['#602f16','#ffca74','#a25d26','#4a2815','#ce873e','#ffda94','#81411d'].forEach((col,i)=>metal.addColorStop(i/6,col));
  disc(100,'#19130e');disc(97,metal);disc(90,'#3b2518');disc(86,'#090b0f');disc(71,'#515151');disc(69,'#29292d');
  for(let i=0;i<36;i++){c.rotate(Math.PI/18);c.fillStyle='#101014';c.fillRect(0,60,3,3)}
  c.fillStyle='#e44722';c.fillRect(50,-28,20,56);
  const n=designs[id]!.spokes;
  for(let i=0;i<n;i++){
    c.rotate(2*Math.PI/n);
    const g=c.createLinearGradient(-10,0,10,0);
    ['#4e2814','#da9953','#ffd68a','#ad652d','#683411'].forEach((col,j)=>g.addColorStop(j/4,col));
    c.fillStyle=g;c.strokeStyle='#321e15';c.lineWidth=2;
    const spoke=new Path2D('M-13 12 L-5 75 L-10 93 L10 93 L6 73 L13 12 Z');
    c.stroke(spoke);c.fill(spoke);
  }
  disc(26,metal);disc(12,'#201915');disc(7,metal);
  for(let i=0;i<5;i++){c.rotate(2*Math.PI/5);discBolt()}
  function discBolt(){c.save();c.translate(19,0);disc(4,'#140f0b');disc(2,'#aea8a0');c.restore()}
  c.restore();
}
export function finishImage(img:HTMLImageElement,id:CarId,list:Mod[],bay:boolean){
  const spec=designs[id]!;
  const p=profiles[id];
  const canvas=document.createElement('canvas');
  const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
  const c=canvas.getContext('2d')!;
  c.drawImage(img,0,0);
  const wheels:Wheel[]=bay?spec.bay:[p.front,p.rear].map(x=>[x/2,p.hub/2,p.rim/2,p.rim/2]);
  const pixels=c.getImageData(0,0,w,h),a=pixels.data;
  const low=list.includes('low'),paint=list.includes('paint'),signature=list.includes('signature');
  // Work bottom up to tuck the body over fixed wheel centres. Keep the
  // floor, tires and glazing separate from the model's chroma key.
  for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){
    const i=4*(y*w+x),X=x/2,Y=y/2;
    if(bay&&(Y<82||Y>395||X<30||X>810))continue;
    const wheel=wheels[X<(bay?270:535)?(bay?0:1):(bay?1:0)];
    const dx=(X-wheel[0])/wheel[2],dy=(Y-wheel[1])/wheel[3];
    if(Math.abs(dx)<1.32 && dx*dx+dy*dy<1.46)continue;
    if(low && y>12 && (!bay||Y<385)){
      const j=i-w*4*(bay?9:12);
      a[i]=a[j];a[i+1]=a[j+1];a[i+2]=a[j+2];a[i+3]=a[j+3];
    }
    if(!a[i+3]||!paint&&!signature)continue;
    const r=a[i],g=a[i+1],b=a[i+2];
    const key=id==='pico-rs'?Math.min(r,g*1.35)-b:id==='tora-85'?Math.min(g,b)-r:b-Math.max(r,g);
    if(id==="pico-rs" && (key<18||g<.58*r || (bay && (Y<98||X<61||X>780||Y>350+X*.05||
      (X>530&&X<577&&Y>253&&Y<294)))||(!bay&&X>880&&X<931&&Y>186&&Y<231)))continue;
    if(id==='tora-85'&&bay&&Y>345+X*.04)continue;
    if(key<5)continue;
    const alpha=Math.min(1,(key-5)/18);
    const base=Math.min(r,g,b),shine=Math.max(r,g,b)-base;
    if(paint)for(let k=0;k<3;k++)a[i+k]+=alpha*(base+shine*spec.paint[k]-a[i+k]);
    if(signature){
      // Project each graphic into the door area of both photographs.
      const u=bay?(X-wheels[0][0])/(wheels[1][0]-wheels[0][0]):(X-p.rear/2)/((p.front-p.rear)/2);
      const v=bay?(Y-195-u*19)/130:(Y-p.hub/2+109)/145;
      const t=id==='rz-t'?u+.31*v:id==='pico-rs'?u-.25*v:v-.32*u;
      const bands=id==='rz-t'?[.38,.57,.60,.65]:id==='pico-rs'?[.14,.24,.28,.38]:[.30,.46,.49,.53];
      if(v>-.12&&v<1.09&&u>-.15&&u<.91&&t>bands[0]&&t<bands[3]){
        const reflect=(base+shine*.62);
        const ink=t<bands[1]?102+reflect*.86:t<bands[2]?reflect*.14:0;
        for(let k=0;k<3;k++)a[i+k]+=alpha*((ink||[1,.68,.18][k]*(120+reflect))-a[i+k]);
      }
    }
  }
  c.putImageData(pixels,0,0);
  c.scale(2,2);
  if(list.includes('rims'))for(const wheel of wheels)alloy(c,id,wheel);
  if(list.includes('kit')){
    const skirts={
      'pico-rs':['M175 344 L412 364 L418 340 L419 378 L170 356Z','M293 318 L686 317 L715 291 L717 334 L293 333Z'],
      'rz-t':['M171 298 L202 329 L386 344 L386 358 L170 341Z','M335 265 L382 308 L755 308 L755 327 L334 327Z'],
      'tora-85':['M190 332 Q325 349 397 338 L422 317 L420 366 L187 347Z','M331 300 Q590 312 680 283 L732 246 L729 327 L330 324Z']
    };
    c.save();if(low)c.translate(0,bay?4.5:6);
    const path=new Path2D(skirts[id][bay?0:1]);
    const g=c.createLinearGradient(0,bay?330:302,0,bay?355:332);
    g.addColorStop(0,'#1b2028');g.addColorStop(.46,'#555967');g.addColorStop(1,'#07080e');
    c.fillStyle=g;c.fill(path);c.strokeStyle='#c9a771';c.lineWidth=bay?2:3;c.stroke(path);c.restore();
  }
  return canvas;
}
