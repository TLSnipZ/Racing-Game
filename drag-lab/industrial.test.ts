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
  expect(production(short,90000).amountYen).toBe(39);
  expect(production(long,90000).amountYen).toBe(0);
  expect(production(short,hour).amountYen).toBe(1560);
  expect(production(long,hour).amountYen).toBe(1500);
  const switched = crew(short,105000,'freight');
  expect(switched).toMatchObject({ cash:39, crewStart:105000, job:'freight' });
  expect(() => crew(switched,104999,'detail')).toThrow('time');
  expect(() => crew(switched,1304999)).toThrow('No completed');
  const paid = crew(switched,1305001);
  expect(paid.cash).toBe(539);
  expect(() => crew(paid,1305001)).toThrow();
  const back = crew(paid,1305010,'detail');
  expect(back.cash).toBe(539);
  expect(production(back,1335010).amountYen).toBe(13);
  expect(crew(long,24*hour)).toMatchObject({ cash:12000, crewStart:24*hour, mei:false, kai:false });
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
  expect(s).toMatchObject({ ...fixture, version:2, job:'detail', mei:false, kai:false });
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

describe('DRAG-007A street tuning',()=>{
  const launch = {tires:'wide',ratio:'short'} as const;
  const pull = {tires:'street',ratio:'long',ecu:'ecu'} as const;
  function drive(d:Distance,fitted:GarageCar['fitted'],edges?:number[]){
    const s=demoStart();
    s.garage['rz-t']!.fitted=fitted;
    const run=makeRun(s,d,industrialRival(d));
    run.press(0);
    for(let t=5;run.active&&t<30000;t+=5){
      run.advance(t);
      const shift=edges ? edges.includes(t) : rpm(run.player)>=6500&&run.player.gear<5;
      if(t===2600||shift)run.press(t);
    }
    const p=run.player;
    return [p.sixtyMs!-p.reactionMs!,p.finishMs,Math.round(p.speed*3.6),p.shifts.length];
  }
  it('switches winners with identical button edges, without changing either course',()=>{
    const edges=[5500,8000,11000,15000];
    expect(drive(201,launch,edges)).toEqual([3005,11055,111,3]);
    expect(drive(201,pull,edges)).toEqual([3085,11670,109,3]);
    expect(drive(402,launch,edges)).toEqual([2520,16820,130,4]);
    expect(drive(402,pull,edges)).toEqual([2530,16000,141,4]);
  });
  it('retains the crossover at 6500 RPM and exposes the extra shift',()=>{
    expect(drive(201,launch)).toEqual([3010,10925,113,3]);
    expect(drive(201,pull)).toEqual([3080,11040,118,2]);
    expect(drive(402,launch)).toEqual([2520,15875,133,4]);
    expect(drive(402,pull)).toEqual([2530,15455,149,3]);
    expect(drive(201,{...launch,ratio:'close'})[1]).toBe(10940);
    expect(drive(402,{...launch,ratio:'close'})[1]).toBe(15765);
  });
  it('does not convert extra power into grip or guarantee a faster finish',()=>{
    const edges=[6380,9385,12790];
    expect(drive(201,{},edges).slice(0,2)).toEqual([3250,11495]);
    expect(drive(201,{ecu:'ecu'},edges).slice(0,2)).toEqual([3250,11525]);
    expect(setup('rz-t',{boost:'boost',ecu:'ecu'}).build.powerPs).toBe(198);
  });
  it.each(carIds)('%s uses actual model power and applies the wide wheel mass and grip',id=>{
    const base=setup(id,{}).build;
    const tuned=setup(id,{tires:'wide',ecu:'ecu'}).build;
    expect(tuned).toEqual({...base,powerPs:Math.round(base.powerPs*1.06),weightKg:base.weightKg+16,grip:base.grip+12});
  });
});

it('007B: cross-over with fixed edges and independently timed shifts',()=>{
  const launch={tires:'radial',box:'cluster',boost:'boost',weight:'light'} as const;
  const speed={tires:'slick',box:'drag',boost:'big',ratio:'long',weight:'light'} as const;
  function simulate(fitted:GarageCar['fitted'],distance:Distance,automatic:boolean,target=6500){
    const s=demoStart();
    s.garage['rz-t']!.fitted=fitted;
    const r=makeRun(s,distance,industrialRival(distance));
    const edges=distance===201?[5500,8000,11000]:[5500,8000,11000,15000];
    r.press(0);
    for(let t=5;r.active&&t<30000;t+=5){
      r.advance(t);
      if(t===2600||(automatic?rpm(r.player)>=target&&r.player.gear<5:edges.includes(t)))r.press(t);
    }
    const result=[r.player.sixtyMs!-200,r.player.finishMs!,Number((r.player.speed*3.6).toFixed(2)),r.player.shifts.length];
    if(automatic && r.player.shifts.some(grade=>grade!=='Perfect'))return [];
    return result;
  }
  function best(fitted:GarageCar['fitted'],distance:Distance){
    const results:number[][]=[];
    for(let threshold=6100;threshold<=6800;threshold+=50){
      const run=simulate(fitted,distance,true,threshold);
      if(run.length)results.push([threshold,...run]);
    }
    return results.sort((a,b)=>a[2]-b[2])[0];
  }
  expect(best(launch,201)).toEqual([6750,2805,10245,123.6,4]);
  expect(best(speed,201)).toEqual([6750,2920,10490,127.99,2]);
  expect(best(launch,402)).toEqual([6700,2395,14650,154.58,4]);
  expect(best(speed,402)).toEqual([6750,2455,14305,165.08,2]);
  expect(simulate(launch,201,false)).toEqual([2805,10660,115.42,3]);
  expect(simulate(speed,201,false)).toEqual([2920,12415,90.96,3]);
  expect(simulate(launch,402,false)).toEqual([2385,15970,146.67,4]);
  expect(simulate(speed,402,false)).toEqual([2455,15640,135.81,4]);
  expect(simulate(launch,201,true)).toEqual([2805,10260,123.75,4]);
  expect(simulate(speed,201,true)).toEqual([2920,10535,127.04,2]);
  expect(simulate(launch,402,true)).toEqual([2400,14660,154.62,4]);
  expect(simulate(speed,402,true)).toEqual([2455,14395,164.5,2]);
  expect(simulate({boost:'big'},201,true)[0]).toBeGreaterThan(simulate({boost:'boost'},201,true)[0]!);
});

describe('008A dispatch',()=>{
  it.each([
    ['pico-rs',11,600],['tora-85',12,550],['rz-t',13,500]
  ] as const)('quotes %s and caps 7 days at the 8 h return', (id,sprint,courier)=>{
    for(const job of ['detail','freight'] as const){
      const s=crew(demoStart(),0,job,id);
      const twenty=job==='detail'?40*sprint:courier;
      expect(production(s,hour/3).amountYen).toBe(twenty);
      for(const gap of [8*hour,7*24*hour]){
        const returned=crew(s,gap);
        expect(returned).toMatchObject({cash:24*twenty,active:'rz-t',crewStart:gap,mei:false,kai:false});
        expect(()=>crew(returned,gap)).toThrow('No completed orders');
      }
    }
  });
  it('keeps the original quote through garage edits, and preserves completed orders on reassignment',()=>{
    const s=crew(demoStart(),0,'detail','rz-t');
    s.garage['rz-t']!.fitted.boost='big';
    s.active='tora-85';
    expect(production(s,61000).amountYen).toBe(26);
    const switched=crew(s,61000,'freight','pico-rs');
    expect(switched.cash).toBe(26);
    expect(switched.crewStart).toBe(61000);
    expect(switched.active).toBe('tora-85');
    expect(switched.assignment?.car).toBe('pico-rs');
    expect(()=>crew({...start('rz-t'),nori:true},0,'detail','pico-rs')).toThrow('own');
  });
  it('carries old freight cycles exactly once through the v2 import and does not restore after reset',()=>{
    const {storage,data}=storageFor(before);
    const source=KEY.replace(':v3',':v2');
    const old=JSON.stringify({...demoStart(),crewStart:0,job:'freight',seen:240001});
    data.set(source,old);
    const loaded=read(storage)!;
    expect(production(loaded,360000).amountYen).toBe(5400);
    const paid=write(storage,loaded,crew(loaded,360000),360000);
    expect(paid.cash).toBe(5400);
    expect(production(read(storage)!,360000).amountYen).toBe(0);
    expect(data.get(source)).toBe(old);
    clearProfile(storage,KEY);
    expect(read(storage)).toBeNull();
    expect(data.get(source)).toBe(old);
  });
});
