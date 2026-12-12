import { describe, expect, it } from 'vitest';
import { demoStart, makeRun, finish, collect } from './game';
import { project, closeRace, shot, wheelStep, COAST_MS } from './presentation';
import { profiles } from './cars';
import pendingDemo from './fixtures/drag003-pending-demo.json';

const foundry = () => makeRun(demoStart(),201,'mei');
const edges = [2600,6380,9085,12790];
function drive(delay: number, noShift = false) {
  const run = foundry();
  run.press(0);
  for (let t = 5; run.player.finishMs === null && t < 30000; t += 5) {
    run.advance(t);
    if ((noShift ? [2600] : edges).includes(t-delay)) run.press(t);
  }
  return run;
}

it('records the real 18.288 m step and reproduces the DRAG-003 Foundry receipt', () => {
  const run = drive(0);
  expect(run.player.sixtyMs! - run.player.reactionMs!).toBe(3250);
  const at = run.elapsed;
  const outro = closeRace(run,at)!;
  const result = finish(demoStart(),run,'mei',1);
  expect(result.last).toEqual(pendingDemo.last);
  const before = structuredClone(run);
  for (const ms of [0,5,275,475,480,620,1300,5000]) {
    const view = shot(run,outro,at+ms);
    expect(view.result).toBe(ms>=480);
    expect(view.rolling).toBe(ms<480+COAST_MS);
    for (const w of [184,338,658,1250]) {
      const { playerX, rivalX, beam } = project(view,w,201);
      if (!ms) expect(playerX).toBeCloseTo(beam);
      else expect(playerX).toBeGreaterThan(beam);
      if (ms<480) expect(rivalX).toBeLessThan(beam);
      else if (ms===480) expect(rivalX).toBeCloseTo(beam);
      else expect(rivalX).toBeGreaterThan(beam);
    }
  }
  const end = shot(run,outro,at+5000);
  outro.skipped = true;
  expect(shot(run,outro,at+15)).toEqual(end);
  expect(structuredClone(run)).toEqual(before);
  expect(collect(result,1).cash).toBe(15000);
});

describe.each([0,475,480,485,3000])('Foundry delay %i ms', delay => {
  it('keeps the official order including ties through rollout', () => {
    const run = drive(delay);
    const at = run.elapsed;
    const outro = closeRace(run,at)!;
    expect([run.player.finishMs,run.rival.finishMs]).toEqual([11500+delay,11980]);
    for (const t of [0,16,480,900,1750,2500]) {
      const { playerX, rivalX } = project(shot(run,outro,at+t),500,201);
      expect(Math.sign(playerX-rivalX)).toBe(Math.sign(480-delay));
    }
  });
});

it('preserves a very late player finish, but never invents a time on interruption', () => {
  const late = drive(3400,true);
  expect(late.player.finishMs! - late.rival.finishMs!).toBeGreaterThan(7000);
  const outro = closeRace(late,late.elapsed);
  const view = shot(late,outro,late.elapsed+COAST_MS);
  for (const w of [192,660]) {
    const frame = project(view,w,201);
    expect(frame.beam).toBeLessThan(frame.playerX);
    expect(frame.playerX).toBeLessThan(frame.rivalX);
    expect(frame.rivalX).toBeLessThan(w);
  }
  const run = foundry();
  run.press(0);
  for(let t=100; t<=15000; t+=100) {
    run.advance(t);
    if (t===2600) run.press(t);
  }
  run.interrupt();
  expect(closeRace(run,15000)).toBeUndefined();
  expect(run.player.finishMs).toBeNull();
  expect(run.rival.finishMs).toBe(11980);
  expect(() => finish(demoStart(),run,'mei',1)).toThrow();
});

it('displays forward wheel motion at every refresh rate without spoke aliasing', () => {
  for (const {radius,spokes} of Object.values(profiles)) {
    expect(wheelStep(0,radius,spokes)).toBe(0);
    for (const fps of [20,30,60,120,144]) {
      const angle = wheelStep(48/fps,radius,spokes);
      expect(angle).toBeGreaterThan(0);
      expect(angle).toBeLessThan(Math.PI/spokes);
    }
  }
});

it('anchors Foundry to the projected start and finish throughout the run and coast', () => {
  for (const w of [214,652]) {
    const run = foundry();
    const frame = (ms: number) => project(shot(run,undefined,ms),w,201);
    const grid = frame(0);
    expect(grid.camera).toBeCloseTo(0);
    run.press(0);
    let at = 0;
    let last = 0;
    while (run.player.finishMs===null && at<20000) {
      at+=5;
      run.advance(at);
      if (edges.includes(at)) run.press(at);
      const f=frame(at);
      expect(f.start+f.camera).toBeCloseTo(grid.start);
      expect(f.beam+f.camera).toBeCloseTo(grid.beam);
      expect(f.camera).toBeGreaterThanOrEqual(last-1e-8);
      if (at<=2600) expect(f.camera).toBeCloseTo(0);
      last=f.camera;
    }
    const outro=closeRace(run,at)!;
    const coast = (ms: number) => project(shot(run,outro,at+480+ms),w,201);
    expect(coast(0).camera).toBeGreaterThan(last);
    expect(coast(100).camera-coast(0).camera).toBeGreaterThan(coast(1300).camera-coast(1200).camera);
    expect(coast(COAST_MS).camera).toBe(coast(5000).camera);
    expect(coast(COAST_MS).beam+coast(COAST_MS).camera).toBeCloseTo(grid.beam);
  }
});
