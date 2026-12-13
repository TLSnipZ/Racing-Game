import { describe, expect, it } from 'vitest';
import { createPlayerVehicle } from '../src/domain/game';
import { getVehicleRaceBuild } from '../src/domain/racing';
import { carIds } from './cars';
import { collect, crew, finish, fit, makePractice, makeRun, production, select, setup, start, type Save, type RivalId } from './game';
import { benchmark, GREEN_MS, rpm, type Distance } from './simulation';
import { KEY, read, write } from './storage';

function race(s: Save, distance: Distance, against: RivalId = 'nori', reaction = 200) {
  const run = makeRun(s, distance, against);
  run.press(0);
  for (let t = 5; run.active && t < 34000; t += 5) {
    run.advance(t);
    if (t === GREEN_MS + reaction || (rpm(run.player) >= 6500 && run.player.gear < 5)) run.press(t);
  }
  return run;
}

describe.each(carIds)('%s', id => {
  it('uses the game stock build and can beat Nori without another vehicle', () => {
    const s = start(id);
    expect(setup(id, {}).build).toEqual(getVehicleRaceBuild(createPlayerVehicle(id, 'lab-test')));
    for (const distance of [201,402] as const) {
      const result = finish(s, race(s, distance), 'nori', 1);
      expect(collect(result, 1).nori).toBe(true);
    }
    if (id !== 'rz-t') expect(() => fit({ ...s, cash: 50000 }, 'boost', 'boost')).toThrow('Incompatible');
  });
  it('benefits from short gears on 201 m and long on 402 m, with or without tires', () => {
    for (const tires of [undefined, 'street', 'slick'] as const) {
      const { build } = setup(id, { tires });
      expect(benchmark(build,'short',201)).toBeLessThan(benchmark(build,'long',201));
      expect(benchmark(build,'long',402)).toBeLessThan(benchmark(build,'short',402));
      expect(benchmark(build,'long',402)).toBeLessThan(benchmark(build,'stock',402));
    }
  });
  it('can beat the boss with earned upgrades', () => {
    const s = fit(fit({ ...start(id), cash: 28000, nori: true }, 'tires','slick'), 'ratio','long');
    expect(collect(finish(s, race(s,402,'rin',100),'rin',1),1).rin).toBe(true);
  });
});

it('keeps test yen and parts per car, charges once, allows stock and rejects failed purchases', () => {
  const s = start('rz-t');
  expect(() => fit(s,'tires','street')).toThrow('Not enough');
  expect(() => select(s,'pico-rs')).toThrow('Not enough');
  expect(() => crew(s,100)).toThrow('Beat Nori');
  expect(() => makeRun(s,402,'rin')).toThrow('Beat Nori');
  expect(s).toEqual(start('rz-t'));
  const boosted = fit({ ...s, cash: 55000 }, 'boost','boost');
  expect(setup('rz-t',boosted.garage['rz-t']!.fitted).build).toMatchObject({ powerPs:189, weightKg:1188 });
  const hatch = select(boosted,'pico-rs');
  expect(hatch.cash).toBe(0);
  expect(hatch.garage['pico-rs']!.fitted).toEqual({});
  const back = select(hatch,'rz-t');
  expect(fit(fit(back,'boost'),'boost','boost')).toEqual(back);
});

it('rejects premature and duplicate results, including after reload', () => {
  const s = start('rz-t');
  const run = race(s,402,'nori',950);
  expect(() => finish(s, makeRun(s,402,'nori'),'nori',1)).toThrow();
  const due = finish(s,run,'nori',1);
  expect(() => finish(due,run,'nori',1)).toThrow();
  const paid = collect(JSON.parse(JSON.stringify(due)),1);
  expect(paid).toMatchObject({ cash:7000, nori:false });
  expect(() => collect(JSON.parse(JSON.stringify(paid)),1)).toThrow();
  expect(() => finish(paid,run,'nori',1)).toThrow();
});

it('preserves partial orders, caps at eight hours, ignores rollback and never unlocks the boss by idling', () => {
  const s = crew({ ...start('pico-rs'), nori:true }, 50000);
  expect(() => crew(s,49999)).toThrow();
  expect(() => crew({ ...s, seen:120000 },110000)).toThrow();
  expect(production(s,79999).amountYen).toBe(0);
  const once = crew(s,95000);
  expect(once).toMatchObject({ cash:300, crewStart:80000 });
  expect(() => crew(once,95000)).toThrow();
  expect(production(once,110000).amountYen).toBe(300);
  const day = 86400000;
  const full = crew(once,day);
  expect(full).toMatchObject({ cash:288300, crewStart:day, rin:false });
  expect(() => crew(full,day)).toThrow();
  expect(production(full,day + 30000).amountYen).toBe(300);
  expect(race(full,201).phase).toBe('finished');
});

it('refuses stale writes, corrupt data and unsupported versions without overwriting', () => {
  const data = new Map<string,string>();
  const storage = {
    getItem: (key:string) => data.get(key) ?? null,
    setItem: (key:string, value:string) => data.set(key, value),
  } as unknown as Storage;
  const initial = write(storage,null,start('rz-t'),1000);
  expect(read(storage)).toEqual(initial);
  const due = write(storage,initial,finish(initial,race(initial,402),'nori',1),1050);
  const paid = write(storage,due,collect(due,1),1080);
  expect(() => write(storage,due,collect(due,1),1100)).toThrow('changed');
  expect(read(storage)).toEqual(paid);
  for (const raw of ['{', JSON.stringify({...paid,version:3}), JSON.stringify({...paid,cash:-5})]) {
    data.set(KEY,raw);
    expect(() => read(storage)).toThrow();
    expect(data.get(KEY)).toBe(raw);
  }
});

it('rejects training receipts even after the corresponding rival has been unlocked',()=>{
  for (const against of ['nori','mei','kai'] as const) {
    for(const rin of [false,true]) {
      const save = {...start('rz-t'),nori:rin,rin};
      const practice=makePractice(save,against==='mei'?201:402,against);
      practice.press(0);
      for(let t=5;practice.active && t<40000;t+=5) {
        practice.advance(t);
        if(t===2600 || rpm(practice.player)>=6500) practice.press(t);
      }
      expect(practice.phase).toBe('finished');
      expect(()=>finish(save,practice,against,1)).toThrow('Invalid run.');
    }
  }
});

import { install, mods, validDress } from './custom';
describe.each(carIds)('%s appearance',id=>{
  it('keeps stock saves readable and unlocks only for the winning car',()=>{
    const s=start(id);
    const raw=JSON.stringify(s);
    expect(read({getItem:()=>raw} as unknown as Storage)).toEqual(s);
    expect(()=>install(s,['signature'])).toThrow('Win');
    expect(()=>install(s,['paint'])).toThrow('Not enough');
    const due=finish(s,race(s,402),'nori',1);
    const other=carIds.find(key=>key!==id)!;
    const paid=collect({...due,active:other,garage:{...due.garage,...start(other).garage}},1);
    expect(paid.garage[id]?.dress?.owned).toEqual(['signature']);
    expect(paid.garage[other]?.dress).toBeUndefined();
    expect(JSON.stringify(s)).toEqual(raw);
    expect(()=>collect(paid,1)).toThrow();
  });
  it('charges once, preserves performance parts and gives identical slips',()=>{
    const starter=start(id);
    const s=collect(finish(starter,race(starter,402),'nori',1),1);
    const full=install(s,mods);
    expect(full.cash).toBe(0);
    expect(install(install(full,[]),mods)).toEqual(full);
    expect(fit(full,'tires').garage[id]?.dress).toEqual(full.garage[id]?.dress);
    expect(validDress({owned:[],fitted:['low']})).toBe(false);
    for(const distance of [201,402] as const){
      const drive=(save:Save)=>collect(finish(save,race(save,distance),'nori',2),2);
      const stock=drive(s),styled=drive(full);
      expect(stock.last).toEqual(styled.last);
      expect(stock.cash-s.cash).toEqual(styled.cash-full.cash);
    }
  });
});

describe.each(carIds)('%s · Street parts wallet', id=>{
  it('charges once per new part and restores the original build',()=>{
    let s={...start(id),cash:24500};
    for(const [slot,part] of [['tires','wide'],['ratio','close'],['ecu','ecu']] as const){
      expect(()=>fit({...s,cash:0},slot,part)).toThrow('Not enough');
      const purchased=fit(s,slot,part);
      expect(fit(fit(purchased,slot),slot,part)).toEqual(purchased);
      s=purchased;
    }
    expect(s.cash).toBe(0);
    for(const slot of ['tires','ratio','ecu'] as const)s=fit(s,slot);
    expect(s.garage[id]?.fitted).toEqual({});
    expect(s.garage[id]?.owned).toEqual(['wide','close','ecu']);
    expect(s.cash).toBe(0);
  });
});

// Captured from de9972a. Each row uses a 200 ms reaction and 6500 RPM shifts.
import stock006 from './fixtures/stock-006b.json';
it.each(stock006)('matches DRAG-006B stock $id $track $d m',row=>{
  const id=carIds.find(key=>key===row.id)!;
  const s={...start(id),nori:true,rin:true};
  const against=row.track as RivalId;
  const run=race(s,row.d as Distance,against);
  const result=collect(finish(s,run,against,1),1);
  expect(result.last).toMatchObject({total:row.ms,rival:row.rival});
  expect(result.cash).toBe(row.cash);
  expect(run.player.sixtyMs!-200).toBe(row.sixty);
  expect(run.player.speed*3.6).toBeCloseTo(row.speed,8);
  expect(run.player.shifts).toEqual(row.shifts);
});
