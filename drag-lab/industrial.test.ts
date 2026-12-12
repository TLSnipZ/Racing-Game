import { describe, expect, it } from 'vitest';
import { carIds, type CarId } from './cars';
import { collect, crew, demoStart, finish, industrialRival, makeRun, production, setup, start, type GarageCar } from './game';
import { benchmark, GREEN_MS, rpm, type Distance } from './simulation';
import { clearProfile, DEMO, KEY, LEGACY, read, write } from './storage';
import before from './fixtures/drag002-before-rin.json';
import pending from './fixtures/drag002-pending-rin.json';
import champion from './fixtures/drag002-champion.json';

const hour = 3600000;
function reference(id: CarId, distance: Distance, fitted: GarageCar['fitted'] = {}, reaction = 200) {
  const s = demoStart();
  s.active = id;
  s.garage[id]!.fitted = fitted;
  const against = industrialRival(distance);
  const run = makeRun(s, distance, against);
  run.press(0);
  for (let t = 5; run.active && t < 34000; t += 5) {
    run.advance(t);
    if (t === GREEN_MS + reaction || (rpm(run.player) >= 6500 && run.player.gear < 5)) run.press(t);
  }
  const done = collect(finish(s,run,against,1),1);
  const { build, ratio } = setup(id, fitted);
  expect(done.last!.total).toBe(benchmark(build,ratio,distance,run.strip) + reaction - 200);
  expect(done.last!.rival).toBe(distance === 201 ? 11980 : 16050);
  return done.last!.total;
}

describe.each(carIds)('%s · Ironworks', id => {
  it('wins both events on stock hardware and gains more from grip on loose ground', () => {
    const short = reference(id,201);
    const long = reference(id,402);
    expect(short).toBeLessThan(11980);
    expect(long).toBeLessThan(16050);
    expect(short - reference(id,201,{tires:'slick'})).toBeGreaterThan(long - reference(id,402,{tires:'slick'}));
    expect(reference(id,402,{ratio:'long'})).toBeLessThan(reference(id,402,{ratio:'short'}));
    expect(reference(id,201,{},750)).toBeGreaterThan(11980);
  });
});

it('reproduces the setup comparisons and a fixed opponent across runs', () => {
  expect([reference('rz-t',201), reference('rz-t',201,{tires:'slick'})]).toEqual([11500,10800]);
  expect([reference('rz-t',402,{ratio:'short'}), reference('rz-t',402,{ratio:'long'})]).toEqual([16000,15810]);
  expect(reference('rz-t',402,{ratio:'long',boost:'boost'})).toBeLessThan(15810);
});

it('requires a collected Rin victory and enforces the event distance', () => {
  const s = { ...start('rz-t'), cash: 999999, nori:true };
  const rich = crew(crew(s,0),24*hour);
  expect(() => crew(rich,25*hour,'freight')).toThrow('Rin');
  expect(() => makeRun(rich,201,'mei')).toThrow('Rin');
  expect(() => makeRun(rich,402,'kai')).toThrow('Rin');
  expect(() => makeRun(demoStart(),201,'kai')).toThrow();
  expect(() => makeRun(demoStart(),402,'mei')).toThrow();
  expect(makeRun(start('pico-rs'),201,'nori').phase).toBe('ready');
});

it('pays complete orders at the old rate on a switch and resets only the partial order', () => {
  const short = crew(demoStart(),0);
  const long = crew(demoStart(),0,'freight');
  expect(production(short,90000).amountYen).toBe(900);
  expect(production(long,90000).amountYen).toBe(0);
  expect(production(short,hour).amountYen).toBe(36000);
  expect(production(long,hour).amountYen).toBe(54000);
  const switched = crew(short,105000,'freight');
  expect(switched).toMatchObject({ cash:900, crewStart:105000, job:'freight' });
  expect(() => crew(switched,104999,'detail')).toThrow('time');
  expect(() => crew(switched,224999)).toThrow('No completed');
  const paid = crew(switched,225001);
  expect(paid.cash).toBe(2700);
  expect(() => crew(paid,225001)).toThrow();
  const back = crew(paid,225010,'detail');
  expect(back.cash).toBe(2700);
  expect(production(back,255010).amountYen).toBe(300);
  expect(crew(long,24*hour)).toMatchObject({ cash:432000, crewStart:24*hour, mei:false, kai:false });
});

function storageFor(old: unknown) {
  const data = new Map([[LEGACY as string,JSON.stringify(old)]]);
  const storage = {
    getItem: (key:string) => data.get(key) ?? null,
    setItem: (key:string, value:string) => data.set(key, value),
    removeItem: (key:string) => data.delete(key),
  } as unknown as Storage;
  return { data, storage };
}

it.each([before,pending,champion])('imports the original DRAG-002 snapshot once', fixture => {
  const { storage,data } = storageFor(fixture);
  const original = JSON.stringify(fixture);
  const s = read(storage)!;
  expect(s).toEqual({ ...fixture, version:2, job:'detail', mei:false, kai:false });
  expect(production(s,fixture.crewStart+30000).amountYen).toBe(300);
  if (!s.rin) expect(() => makeRun(s,402,'kai')).toThrow('Rin');
  if (!s.last!.claimed) {
    const paid = write(storage,s,collect(s,s.last!.id),s.seen);
    expect(paid.cash).toBe(fixture.cash+15000);
    expect(paid.rin).toBe(true);
    expect(() => collect(read(storage)!,s.last!.id)).toThrow();
  }
  clearProfile(storage,KEY);
  expect(read(storage)).toBeNull();
  expect(data.get(LEGACY)).toBe(original);
});

it('does not import the normal wallet in demo mode or restore a reset demo from another profile', () => {
  const {storage,data} = storageFor(champion);
  expect(read(storage,DEMO)).toBeNull();
  expect(data.has(KEY)).toBe(false);
  const normal = read(storage)!;
  const demo = write(storage,null,demoStart(),0,DEMO);
  expect(demo.cash).toBe(0);
  clearProfile(storage,DEMO);
  expect(read(storage,DEMO)).toBeNull();
  expect(read(storage)).toEqual(normal);
});
