import { drawTrack } from './tracks';
import { drawCar } from './sprites';
import { profiles, type CarId } from './cars';
import { type Run, type Strip } from './simulation';

import { project, wheelStep, type Shot } from './presentation';

type Pen = CanvasRenderingContext2D;
const height = 270;

export function createScene(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!;
  let w = 0;
  let cached: Strip | undefined;
  let previous: Run | undefined;
  const axles = [{ meters:0, angle:0 }, { meters:0, angle:0 }];
  return (run: Run, playerId: CarId, rivalId: CarId, view: Shot, reduced: boolean) => {
    if (!canvas.clientHeight) return;
    const width = Math.round(height * canvas.clientWidth / canvas.clientHeight);
    if (width !== w || cached !== run.strip) {
      cached = run.strip;
      w = width;
      canvas.width = w * 2;
      canvas.height = height * 2;
      c.scale(2, 2);
      c.imageSmoothingEnabled = false;
    }
    const { scale, playerX, rivalX, beam, start, camera } = project(view, w, run.distance);
    drawTrack(c, run.strip, w, camera, scale, run.distance, beam, reduced);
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
      drawCar(c, id, axle.angle, index === 1 && playerId === rivalId, index === 0);
      c.restore();
    }
    vehicle(rivalId,1,rivalX,196,scale*.82,view.rival);
    vehicle(playerId,0,playerX,250,scale,view.player);
    previous = run;
  };
}
