import { bodySvg, carIds, ground, profiles, uri, wheelSvg, type CarId } from './cars';

function layer(svg: string) {
  const img = new Image();
  img.src = uri(svg);
  return img;
}
const layers = new Map(carIds.map(id => [id, { body: layer(bodySvg(id)), alternate: layer(bodySvg(id, true)), wheel: layer(wheelSvg(id)) }]));
export const ready = Promise.all([...layers.values()].flatMap(({body, alternate, wheel}) => [body.decode(), alternate.decode(), wheel.decode()]));

// Origin = nose at the shared road plane. Both axles roll with distance.
export function drawCar(c: CanvasRenderingContext2D, id: CarId, meters: number, mirrorMatch: boolean) {
  const { nose, rear, front, radius } = profiles[id];
  const { body, alternate, wheel } = layers.get(id)!;
  c.scale(0.128, 0.128);
  c.translate(-nose, -ground);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.fillStyle = '#080511ad';
  c.beginPath();
  c.ellipse(490, ground - 6, nose / 2, 20, 0, 0, 2 * Math.PI);
  c.fill();
  const beam = c.createLinearGradient(nose, 0, nose + 430, 0);
  beam.addColorStop(0, '#fff3bb7a');
  beam.addColorStop(1, '#fff3bb00');
  const lamp = id === 'tora-85' ? 174 : 208;
  c.fillStyle = beam;
  c.fill(new Path2D(`M${nose-14} ${lamp-10}l465 -36v168l-465 -109Z`));
  c.drawImage(mirrorMatch ? alternate : body, 0, 0, 1000, 360);
  for (const x of [rear, front]) {
    c.save();
    c.translate(x, ground - radius);
    c.rotate(meters * 225 / radius);
    c.drawImage(wheel, -radius, -radius, 2 * radius, 2 * radius);
    c.restore();
  }
}
