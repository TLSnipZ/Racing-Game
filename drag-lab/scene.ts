import { foundry } from './foundry';
import { drawCar } from './sprites';
import { profiles, type CarId } from './cars';
import { barrier, ironworks } from './ironworks';
import { type Run, type Strip } from './simulation';

import { project, wheelStep, type Shot } from './presentation';

type Pen = CanvasRenderingContext2D;
const height = 270;

function gradient(c: Pen, y: number, end: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, end);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

// Cache the skyline, windows and bridge at native pixel-art resolution.
function dockyard(w: number) {
  const sky = document.createElement('canvas');
  sky.width = w;
  sky.height = 151;
  const c = sky.getContext('2d')!;
  let seed = 402;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  c.fillStyle = gradient(c, 0, 136, '#0b0c23', '#282050', '#773477', '#ed5464', '#ff995d');
  c.fillRect(0, 0, w, 140);
  for (let i = 0; i < w; i++) {
    c.fillStyle = i % 4 ? '#ffdae04d' : '#fff3de90';
    c.fillRect(Math.floor(random() * w), Math.floor(random() * 86), 1, 1);
  }
  const sunX = Math.floor(w * 0.72);
  const glow = c.createRadialGradient(sunX, 85, 25, sunX, 85, 97);
  glow.addColorStop(0, '#ff814ba1');
  glow.addColorStop(1, '#ff442000');
  c.fillStyle = glow;
  c.fillRect(0, 0, w, 136);
  c.fillStyle = gradient(c, 53, 117, '#fff5a2', '#ffb452', '#ff4660');
  for (let y = -32; y < 32; y++) {
    if (y > -5 && y % 5 === 0 || y > 10 && y % 5 === 1) continue;
    const dx = Math.round(Math.sqrt(32 ** 2 - y ** 2));
    c.fillRect(sunX - dx, 85 + y, dx * 2, 1);
  }
  for (let i = 0; i < 46; i++) {
    c.fillStyle = i % 2 ? '#ff8b901c' : '#501f5c2e';
    c.fillRect(Math.floor(random() * w), Math.floor(52 + random() * 61), 8 + random() * 72, 1 + i % 2);
  }

  for (let layer = 0; layer < 3; layer++) {
    for (let x = -2; x < w; ) {
      const narrow = Math.abs(x - sunX) < 48;
      const width = 6 + Math.floor(random() * (9 + layer * 8));
      const y = Math.floor(113 - random() * (narrow ? 8 : 26 + layer * 15) + layer * 6);
      c.fillStyle = ['#903968', '#50265c', '#241c47'][layer];
      c.fillRect(x, y, width, 134 - y);
      c.fillRect(x + 2, y - 3, width / 2, 3);
      if (random() < 0.35) {
        c.fillRect(x + 3, y - 10, 1, 10);
        c.fillStyle = '#ff7480';
        c.fillRect(x + 3, y - 11, 1, 1);
      }
      c.fillStyle = '#100f284a';
      c.fillRect(x, y, width / 3, 134 - y);
      const light = ['#ff9b72', '#ff5f86', '#65d5fc', '#b880fa'][Math.floor(random() * 4)];
      for (let row = y + 3; row < 133; row += 4) {
        for (let col = x + 2; col < x + width - 2; col += 4) {
          c.fillStyle = random() < 0.31 ? light : '#140e343b';
          c.fillRect(col, row, 2, 1);
        }
      }
      x += width + Math.floor(random() * 4);
    }
  }

  // Red lattice tower and suspension bridge over the water.
  const tower = Math.round(w * 0.22);
  c.save();
  c.translate(tower, 44);
  c.fillStyle = '#ff574b';
  c.fillRect(0, 0, 1, 29);
  for (let y = 16; y < 79; y++) {
    const radius = Math.floor(1 + ((y - 16) / 17) ** 2);
    c.fillStyle = y % 16 < 5 ? '#ffd4a2' : '#fa5156';
    c.fillRect(-radius, y, 2, 1);
    c.fillRect(radius - 1, y, 2, 1);
    if (y % 5 === 0) c.fillRect(-radius, y, radius * 2, 1);
  }
  for (const [y, half] of [[27, 4], [46, 7]]) {
    c.fillStyle = '#351436';
    c.fillRect(-half, y, half * 2, 5);
    c.fillStyle = '#ff9879';
    c.fillRect(-half, y + 1, half * 2, 2);
  }
  c.restore();
  const span = Math.floor(w * 0.32);
  for (const x of [sunX - span / 2, sunX + span / 2]) {
    c.fillStyle = '#241936';
    c.fillRect(x - 3, 81, 6, 53);
    c.fillStyle = '#ff6071';
    c.fillRect(x - 2, 80, 4, 2);
    for (let dx = -span / 2; dx <= span / 2; dx++) {
      const y = Math.floor(85 + 30 * (1 - (1 - 2 * Math.abs(dx) / span) ** 2));
      c.fillStyle = '#281c3e';
      c.fillRect(x + dx, y, 1, 2);
      if (dx % 9 === 0) {
        c.fillRect(x + dx, y, 1, 121 - y);
        c.fillStyle = '#ffd8a1';
        c.fillRect(x + dx, y, 1, 1);
      }
    }
  }
  c.fillStyle = '#171533';
  c.fillRect(0, 120, w, 5);
  for (let i = 0; i < w; i += 9) {
    c.fillStyle = '#ffb279';
    c.fillRect(i, 120, 2, 1);
  }
  c.fillStyle = gradient(c, 133, 150, '#6d3461', '#322550', '#17152e');
  c.fillRect(0, 133, w, 18);
  for (let i = 0; i < w; i++) {
    c.fillStyle = i % 3 ? '#ff8e8355' : '#51ccea66';
    c.fillRect(random() * w, 133 + random() * 15, 2 + i % 7, 1);
  }
  return sky;
}

export function createScene(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!;
  let w = 0;
  let sky: HTMLCanvasElement;
  let cached: Strip | undefined;
  // A tile of aggregate and rubber streaks travels with the road.
  const tile = document.createElement('canvas');
  tile.width = 512;
  tile.height = 96;
  const asphalt = tile.getContext('2d')!;
  let seed = 127;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 1400; i++) {
    asphalt.fillStyle = i % 3 ? '#080d1a42' : '#f6f1db26';
    asphalt.fillRect(random()*512, random()*96, i % 11 ? 1 + random()*3 : random()*36, .8);
  }
  let previous: Run | undefined;
  const axles = [{ meters:0, angle:0 }, { meters:0, angle:0 }];
  return (run: Run, playerId: CarId, rivalId: CarId, view: Shot, reduced: boolean) => {
    if (!canvas.clientHeight) return;
    const width = Math.round(height * canvas.clientWidth / canvas.clientHeight);
    const industrial = run.strip !== 'dockyard';
    const loose = run.strip === 'foundry';
    if (width !== w || cached !== run.strip) {
      cached = run.strip;
      w = width;
      canvas.width = w * 2;
      canvas.height = height * 2;
      c.scale(2, 2);
      c.imageSmoothingEnabled = false;
      if (!loose) sky = industrial ? ironworks(w + 96, false) : dockyard(w + 96);
    }
    const { scale, playerX, rivalX, beam, start, camera } = project(view, w, run.distance);
    if (loose) {
      foundry(c,w,camera,reduced);
    } else {
      const road = view.player * 29 * scale;
      const scroll = reduced ? 0 : road;
      c.drawImage(sky, -Math.round(scroll * .006), 0);
      c.fillStyle = industrial ? gradient(c,150,height,'#41606c','#303840','#192635','#101b29') :
        gradient(c, 150, height, '#292343', '#483450', '#231d34', '#141326');
      c.fillRect(0, 150, w, 120);
      const stripe = (color: string, y: number, h: number) => {
        c.fillStyle = color;
        c.fillRect(0, y, w, h);
      };
      stripe('#080e22', 148, 12);
      stripe('#67577b', 149, 2);
      stripe('#f78e8b', 157, 1);
      for (let x = -(scroll * 0.64 % 36); x < w; x += 36) {
        c.fillStyle = '#191330';
        c.fillRect(x, 138, 2, 12);
        c.fillStyle = '#ff967a';
        c.fillRect(x, 152, 5, 2);
      }
      stripe('#1b1431', 140, 1.5);
      stripe('#17162b', 145, 1);
      for (let x = 25 - (scroll * 0.32 % 244); x < w; x += 244) {
        c.fillStyle = '#16142c';
        c.fillRect(x, 88, 2, 61);
        c.fillRect(x, 88, 17, 2);
        c.shadowBlur = 14;
        c.shadowColor = '#ffad6e';
        c.fillStyle = '#ffdfac';
        c.fillRect(x + 8, 90, 9, 1.5);
        c.shadowBlur = 0;
      }
      if (industrial) barrier(c,w,scroll,false);
      for (let x = -(scroll % 512); x < w; x += 512) c.drawImage(tile, x, 160);
      for (const y of [177,193,226,245]) stripe('#07102129',y,3);
      stripe('#b8c2ce44',203,1);
      for (let x = -(scroll % 152); x < w; x += 152) {
        c.fillStyle = '#ece6d8d0';
        c.fillRect(x, 203, 78, 2);
        c.fillStyle = '#14131c70';
        c.fillRect(x+10,205,68,1);
        c.fillRect(x+48,160,1,95);
        c.fillStyle = '#f9d595';
        c.fillRect(x+88,203,4,2);
        c.fillStyle = '#eeeeff30';
        c.fillRect(x+49,160,1,95);
        c.fillRect(x+88,166,43,1);
        c.fillRect(x-19,240,74,1);
      }
      stripe(industrial ? '#efaf48' : '#c27b85', 255, 2);
      stripe(industrial ? '#efaf48' : '#a76a84', 259, 1);
      stripe('#080e19',262,8);
      // Close rail, reflectors and joints pass faster than the lamp posts.
      for (let x = -(scroll * 1.36 % 211); x < w; x += 211) {
        c.fillStyle = '#364353';
        c.fillRect(x,262,205,2);
        c.fillStyle = '#e8effb';
        c.fillRect(x+8,262,36,2);
        c.fillStyle = '#ff7142';
        c.fillRect(x+36,265,14,2);
        c.fillRect(x+54,265,5,2);
      }
    }
    if (start >= 0) {
      c.fillStyle = '#eff5fbbb';
      c.fillRect(start,160,2,95);
    }
    if (beam > -38 && beam < w + 38) {
      // The centre seam is the timing plane, in both lanes.
      c.fillStyle = '#101925';
      c.fillRect(beam-6,160,12,95);
      c.fillStyle = '#fff8ee';
      for (let i=0; i<19; i++) c.fillRect(beam-5 + (i%2)*5,160+i*5,5,5);
      c.fillRect(beam-.5,160,1,95);
      c.fillRect(beam-1,132,2,28);
      c.fillStyle = '#0c141e';
      c.fillRect(beam-28,118,56,17);
      c.fillStyle = '#ffd381';
      c.fillRect(beam-28,118,56,1.5);
      c.font = 'italic 900 10px Arial';
      c.textAlign = 'center';
      c.fillText('FINISH',beam,130);
    }
    function vehicle(id: CarId, index: number, x: number, y: number, size: number, meters: number) {
      const axle = axles[index];
      const { radius, spokes } = profiles[id];
      if (previous !== run) axle.angle = 0;
      else axle.angle += wheelStep(meters - axle.meters, radius, spokes);
      axle.meters = meters;
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      drawCar(c, id, axle.angle, index === 1 && playerId === rivalId);
      c.restore();
    }
    vehicle(rivalId,1,rivalX,196,scale*.82,view.rival);
    vehicle(playerId,0,playerX,250,scale,view.player);
    previous = run;
  };
}
