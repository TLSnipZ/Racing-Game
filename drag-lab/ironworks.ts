// Fixed skyline at the same native resolution as the dockyard. The moving
// barrier and surface are drawn separately, relative to the player's distance.
export function ironworks(w: number, foundry: boolean) {
  const sky = document.createElement('canvas');
  sky.width = w;
  sky.height = 151;
  const c = sky.getContext('2d')!;
  const rect = (fill: string, x: number, y: number, width: number, height: number) => {
    c.fillStyle = fill;
    c.fillRect(Math.round(x), Math.round(y), width, height);
  };
  function line(color: string, x: number, y: number, x2: number, y2: number, width = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function glow(x: number, y: number, radius: number, color: string) {
    const light = c.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0,7) + '00');
    c.fillStyle = light;
    c.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  const gradient = c.createLinearGradient(0, 0, 0, 135);
  gradient.addColorStop(0, '#081426');
  gradient.addColorStop(.42, foundry ? '#285563' : '#204673');
  gradient.addColorStop(.76, foundry ? '#b97958' : '#57949e');
  gradient.addColorStop(1, foundry ? '#ffb343' : '#ef9454');
  c.fillStyle = gradient;
  c.fillRect(0,0,w,151);
  let seed = 443;
  const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i=0; i<w/2; i++) rect('#c2efff75', w*noise(), noise()*74, 1, 1);

  const moon = Math.round(w * .69);
  glow(moon, 63, 52, '#aaffff55');
  for (let y=-14; y<=14; y++) {
    const dx = Math.round(Math.sqrt(196-y*y));
    rect('#bce8e7',moon-dx,63+y,2*dx,1);
  }
  for (let i=0; i<32; i++) rect('#193e5050', w*noise(), 46+noise()*50, Math.ceil(noise()*80), i%3+1);
  for (let x=0; x<w; x+=9) {
    const y = 93 + noise()*25;
    rect('#233e49bb', x,y,14,48);
    rect('#233e49aa', x,y-8,3,8);
  }

  // Banded stacks, drifting smoke and hot steel behind the gantries.
  const steel = '#101e2b';
  for (const [frac, y] of [[.14,64],[.205,47],[.266,73],[.84,55],[.88,72]]) {
    const x = Math.round(frac*w);
    for (let j=0; j<14; j++) {
      c.beginPath();
      c.ellipse(x+3+j*5,y-7-j*2+Math.floor(noise()*6),6+j,5+j*.75,0,0,Math.PI*2);
      c.fillStyle = '#7da1a629';
      c.fill();
    }
    rect(steel,x-2,y+26,13,70);
    rect('#203341',x,y,9,65);
    rect('#976552',x+6,y,3,65);
    for (let k=0;k<4;k++) {
      rect('#994839',x,y+k*12,9,6);
      rect('#ed8f64',x+6,y+k*12,3,6);
      rect(steel,x-2,y+k*12,13,1);
    }
    glow(x+4,y-2,7,'#ff45377a');
    rect('#ff6552',x+3,y-3,3,2);
  }
  for (let x=0; x<w; x+=32) {
    const y = 99+Math.floor(noise()*18);
    rect('#10212e',x,y,32,55);
    for (let i=0; i<6; i++) {
      line('#152735',x+i*5,y-1,x+31,y-13,3);
      rect('#142532',x+21,y-7,11,8);
      rect(i%3 ? '#ffb450' : '#da602e',x+2+i*5,y+4,4,7);
    }
    glow(x+16,y+9,26,'#ff5a163f');
  }
  function truss(x: number, y: number, count: number) {
    const end = x+count*12;
    rect(steel,x,y,end-x,2);
    rect(steel,x,y+8,end-x,3);
    for (let i=x;i<end;i+=12) {
      line(steel,i,y,i+6,y+9,1.5);
      line(steel,i+6,y+9,i+12,y,1.5);
    }
  }
  const crane = Math.round(w * .48);
  for (const dx of [-1,1]) {
    line(steel,crane+5*dx,63,crane+16*dx,136,5);
    line(steel,crane,44,crane+dx*46,68);
    line(steel,crane,44,crane+dx*28,68);
  }
  rect(steel,crane-2,45,4,33);
  rect('#fe4726',crane-1,43,3,2);
  truss(crane-52,67,10);
  rect(steel,crane-50,77,16,10);
  rect(steel,crane+9,76,15,12);
  rect('#ffb75a',crane+17,78,6,6);
  rect(steel,crane+49,76,1,21);
  rect(steel,crane+53,76,1,21);
  rect(steel,crane+48,96,7,5);
  truss(0,116,Math.ceil(w/12));

  for (let x=4; x<w; x+=115) {
    rect(steel,x,89,6,48);
    rect('#496270',x,92,1,40);
    rect(steel,x-5,92,16,2);
    rect('#76faff',x+1,88,4,2);
    glow(x+3,89,10,'#44ffff61');
    c.beginPath();
    c.moveTo(x+2,93);
    c.quadraticCurveTo(x+59,114,x+118,93);
    c.strokeStyle = steel;
    c.lineWidth = 1;
    c.stroke();
    rect('#122535',x+33,108,38,33);
    rect('#314859',x+33,110,38,3);
    rect('#162737',x+30,106,44,3);
    for (let i=0; i<8; i++) rect('#b6e4e6',x+37+i*4,116,2,2);
  }
  rect('#101b27',0,130,w,22);
  for (let x=0; x<w; x+=47) {
    rect('#324555',x,132,44,3);
    rect('#ff821e',x+2,137,21,3);
    rect('#ffe592',x+3,137,17,1);
    glow(x+10,138,20,'#ff8b3344');
  }
  return sky;
}

export function barrier(c: CanvasRenderingContext2D, w: number, road: number, loose: boolean) {
  c.fillStyle = '#172734';
  c.fillRect(0,145,w,15);
  for (let x=-(road*.76%80); x<w; x+=80) {
    c.fillStyle = '#43515a';
    c.fillRect(x,146,78,2);
    c.fillStyle = '#f6b149';
    for (let i=0;i<4;i++) {
      const px = x+i*12;
      c.beginPath();
      c.moveTo(px,149);
      c.lineTo(px+6,149);
      c.lineTo(px+1,157);
      c.lineTo(px-5,157);
      c.fill();
    }
    c.fillStyle = '#c9ecf9';
    c.fillRect(x+65,151,7,2);
  }
  if (loose) {
    for (let i=0; i<w*.55; i++) {
      const x = ((i*113-road)%w+w)%w;
      c.fillStyle = i%2 ? '#f6c68b44' : '#0a12195c';
      c.fillRect(x,163+(i*43)%89,1+i%3,.8);
    }
  }
}
