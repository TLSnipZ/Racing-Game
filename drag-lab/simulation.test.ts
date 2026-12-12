import { describe, expect, it } from 'vitest';
import { createPlayerVehicle } from '../src/domain/game';
import { getVehicleRaceBuild } from '../src/domain/racing';
import { findRaceEvent } from '../src/data/races';
import { DISTANCE, GREEN_MS, PLAYER, RIVAL, Run } from './simulation';

const clean = [2600, 5040, 7520, 11220, 17940];
const late = [2600, 5330, 8595, 13590];

// Deliver timestamped input edges independently of the rendering cadence.
function replay(frames: number[], inputs: number[], start = 0) {
  const run = new Run();
  run.press(start);
  let edge = 0;
  let frame = 0;
  for (let t = 0; t < 34000; t += frames[frame++ % frames.length]) {
    while (edge < inputs.length && inputs[edge] <= t) run.press(start + inputs[edge++]);
    run.advance(start + t);
  }
  return { phase: run.phase, player: run.player, rival: run.rival, elapsed: run.elapsed };
}

it('matches the stock starter and the fixed Dockyard rival without creating any save', () => {
  const starter = createPlayerVehicle(PLAYER.catalogId, 'test-only');
  expect(PLAYER.vehicleName).toBe(starter.name);
  expect(PLAYER.build).toEqual(getVehicleRaceBuild(starter));
  const nori = findRaceEvent('dockyard-402')!.rivals.find(r => r.catalogId === RIVAL.catalogId)!;
  expect(nori).toMatchObject({ build: RIVAL.build, vehicleName: RIVAL.vehicleName });
});

describe('402 m', () => {
  it.each([clean, late, [2600], [2600, 4095, 5755, 7910, 11140]].map(inputs => ({ inputs })))(
    'replays $inputs identically at different FPS, offsets and jitter', ({ inputs }) => {
      const expected = replay([5], inputs);
      expect(expected.phase).toBe('finished');
      expect(expected.player.distance).toBe(DISTANCE);
      expect(expected.rival.finishMs).toBe(16115);
      for (const frames of [[1000/30], [1000/60], [1000/120], [1000/144], [11, 55, 7, 240, 16]]) {
        expect(replay(frames, inputs, 1234.125)).toEqual(expected);
      }
    });

  it('rewards both reaction and shift timing, locks the gearbox during shifts', () => {
    const win = replay([16], clean);
    expect(win.player).toMatchObject({ reactionMs: 200, finishMs: 15865, gear: 5,
      shifts: ['Perfect', 'Perfect', 'Perfect', 'Perfect'] });
    expect(win.player.halfMs).toBeLessThan(win.player.finishMs!);
    expect(replay([16], [...clean, 18100, 18500])).toEqual(win);
    expect(replay([16], [2600, 5040, 5045, ...clean.slice(2)])).toEqual(win);
    expect(replay([16], late).player.finishMs).toBe(16155);
    expect(replay([16], clean.map(t => t + 500)).player.finishMs).toBe(16365);
    expect(replay([16], [2600]).player.finishMs).toBe(29380);
  });

  it('enforces green and timeout boundaries', () => {
    expect(replay([17], [GREEN_MS - 1]).phase).toBe('foul');
    expect(replay([17], [GREEN_MS]).player.reactionMs).toBe(0);
    expect(replay([17], [GREEN_MS + 4000]).phase).toBe('missed');
  });

  it.each([100, 3500])('aborts at %i ms, ignores further input and restarts cleanly', t => {
    const run = new Run();
    run.press(0);
    for (let i = 0; i <= t; i += 100) {
      run.advance(i);
      if (i === 2600) run.press(i);
    }
    run.interrupt();
    const snapshot = structuredClone(run);
    run.press(t + 20);
    run.advance(99999);
    expect(run.phase).toBe('interrupted');
    expect(run).toEqual(snapshot);
    expect(new Run()).toMatchObject({ phase: 'ready', elapsed: 0, player: { gear: 1, distance: 0, shifts: [] } });
  });

  it('rejects a suspended clock instead of simulating through the gap', () => {
    const run = new Run();
    run.press(0);
    run.press(30000);
    expect(run.phase).toBe('interrupted');
    expect(run.elapsed).toBe(0);
  });
});
