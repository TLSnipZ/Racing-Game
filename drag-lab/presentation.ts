import { STEP_MS, type Run } from './simulation';

export const COAST_MS = 1450;

// Once the player crosses, there are no inputs left. Let the original Run
// finish the AI in its own fixed steps. Keep the samples for the camera so
// a reload at any point in the outro can already recover the real receipt.
export function closeRace(run: Run, now: number) {
  if (run.player.finishMs === null || (run.phase !== 'finished' && !run.active)) return;
  const from = run.sinceGreen;
  const trail = [run.rival.distance];
  while (run.active && trail.length * STEP_MS <= 40000) {
    run.advance(now + trail.length * STEP_MS);
    trail.push(run.rival.distance);
  }
  if (run.phase !== 'finished') {
    run.interrupt();
    return;
  }
  return { now, from, trail, skipped: false };
}
type Outro = ReturnType<typeof closeRace>;

// Distances past the beam belong only to the shot. Use a shared coast after
// the second crossing so even a 5 ms win never becomes a visual overtake.
export function shot(run: Run, outro: Outro, now: number) {
  const last = run.sinceGreen;
  const age = outro ? Math.max(0, now - outro.now) : 0;
  const time = outro ? outro.skipped ? last + COAST_MS : outro.from + age : last;
  const past = outro ? Math.max(0, time - last) : 0;
  const coast = 1 - (1 - Math.min(1, past / COAST_MS)) ** 3;
  function travel(finish: number | null, meters: number, speed: number) {
    if (finish === null || time < finish) return meters;
    const seconds = (Math.min(last, time) - finish) / 1000;
    return run.distance + speed * 1.65 * (1 - Math.exp(-seconds / 1.65)) + 11 * coast;
  }
  const rival = outro && time < last
    ? outro.trail[Math.floor(age / STEP_MS)] : run.rival.distance;
  return {
    player: travel(run.player.finishMs, run.player.distance, run.player.speed),
    rival: travel(run.rival.finishMs, rival, run.rival.speed),
    coast, rolling: !!outro && past < COAST_MS, result: !!outro && time >= last,
  };
}
export type Shot = ReturnType<typeof shot>;

// The two nose positions and timing beam use one continuous projection.
// Compress long gaps to keep both cars in shot. Between noses, interpolate
// the beam on that same interval, never clamp a car independently of it.
export function project(view: Shot, width: number, distance: number) {
  const scale = Math.min(1.09, width / 338);
  const px = 29 * scale;
  const gap = Math.abs(view.player - view.rival);
  const left = 134 * scale;
  const grid = Math.max(left + width * .074, width * .401);
  const center = grid + width * .245 * view.coast;
  const behind = center - left - width * .08 * view.coast;
  const aheadRoom = width * (.86 + .085 * view.coast) - center;
  const back = center - behind * Math.tanh(.39 * gap * px / behind);
  const front = center + aheadRoom * Math.tanh(.61 * gap * px / aheadRoom);
  const first = Math.max(view.player, view.rival);
  const last = Math.min(view.player, view.rival);
  const beam = first <= distance ? front + (distance - first) * px :
    last >= distance ? back + (width * .09 - back) * view.coast :
      back + (front - back) * (distance - last) / gap;
  const ahead = view.player >= view.rival;
  return {
    scale, playerX: ahead ? front : back, rivalX: ahead ? back : front,
    beam, start: beam - distance * px, camera: grid + distance * px - beam,
  };
}

// A spoke pattern repeats every 2π / spokes. Limit its *display* advance
// to below half a period per frame, even at a low refresh rate.
export function wheelStep(meters: number, radius: number, spokes: number) {
  const limit = 0.83 * Math.PI / spokes;
  return limit * Math.tanh(Math.max(0, meters) * 225 / radius / limit);
}
