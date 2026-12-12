import { drawCar } from './sprites';
import type { CarId } from './cars';
import { barrier, ironworks } from './ironworks';
import { type Run, type Strip } from './simulation';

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
  return (run: Run, playerId: CarId, rivalId: CarId) => {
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
      sky = industrial ? ironworks(w, loose) : dockyard(w);
    }
    const { player, rival } = run;
    const scale = Math.min(1.12, w / 300);
    const anchor = Math.max(136 * scale, w * 0.43);
    const road = player.distance * 25 * scale;
    c.drawImage(sky, 0, 0);
    c.fillStyle = industrial ? gradient(c,150,height,loose ? '#675345' : '#41606c','#303840','#192635','#101b29') :
      gradient(c, 150, height, '#292343', '#483450', '#231d34', '#141326');
    c.fillRect(0, 150, w, 120);
    const stripe = (color: string, y: number, h: number) => {
      c.fillStyle = color;
      c.fillRect(0, y, w, h);
    };
    stripe('#080e22', 148, 12);
    stripe('#67577b', 149, 2);
    stripe('#f78e8b', 157, 1);
    for (let x = -(road * 0.65 % 36); x < w; x += 36) {
      c.fillStyle = '#191330';
      c.fillRect(x, 138, 2, 12);
      c.fillStyle = '#ff967a';
      c.fillRect(x, 152, 5, 2);
    }
    stripe('#1b1431', 140, 1.5);
    stripe('#17162b', 145, 1);
    for (let x = 25 - (road * 0.55 % 244); x < w; x += 244) {
      c.fillStyle = '#16142c';
      c.fillRect(x, 88, 2, 61);
      c.fillRect(x, 88, 17, 2);
      c.shadowBlur = 14;
      c.shadowColor = '#ffad6e';
      c.fillStyle = '#ffdfac';
      c.fillRect(x + 8, 90, 9, 1.5);
      c.shadowBlur = 0;
    }
    if (industrial) barrier(c,w,road,loose);
    for (let x = -(road % 94); x < w; x += 94) {
      c.fillStyle = '#e5aec79c';
      c.fillRect(x, 204, 54, 2);
      c.fillStyle = '#ef628914';
      c.fillRect(x + 21, 174, 76, 1);
      c.fillRect(x - 33, 217, 51, 1);
    }
    stripe(industrial ? '#efaf48' : '#c27b85', 255, 2);
    stripe(industrial ? '#efaf48' : '#a76a84', 259, 1);
    for (const line of [0, run.distance]) {
      const x = anchor + line * 25 * scale - road;
      if (x < -15 || x > w) continue;
      for (let i = 0; i < 24; i++) {
        c.fillStyle = '#fff3db9c';
        c.fillRect(x + 4 * (i % 2), 160 + i * 4, 4, 4);
      }
    }
    const gap = (rival.distance - player.distance) * 25 * scale;
    const rivalX = Math.max(111 * scale, Math.min(w - 12, anchor + gap));
    for (const [car, x, y, size] of [[rival, rivalX, 196, scale * 0.82], [player, anchor, 250, scale]] as const) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      drawCar(c, car === player ? playerId : rivalId, car.distance, car === rival && playerId === rivalId);
      c.restore();
    }
  };
}
