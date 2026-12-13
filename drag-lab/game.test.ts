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

import {applyPreset,inspectPreset,storePreset} from './presets';
import {compatible,demoStart,parts,slots,type Equipment,type Part} from './game';
import oldStreet from './fixtures/007a.json';
import oldStyle from './fixtures/006b.json';

describe('007B performance workshop',()=>{
  it.each(carIds)('%s keeps compatible parts exclusive and bills only new purchases',id=>{
    const base={...start(id),cash:200000};
    const sport={...base,nori:true};
    const pro={...sport,rin:true};
    const turbo=id==='rz-t';
    expect(slots(id).includes('boost')).toBe(turbo);
    expect(compatible(id,'boost')).toBe(turbo);
    expect(compatible(id,'big')).toBe(turbo);
    if(!turbo)expect(()=>fit(pro,'boost','big')).toThrow('Incompatible');
    expect(()=>fit(base,'box','cluster')).toThrow('Beat Nori');
    const close=fit(sport,'box','cluster');
    expect(close.cash).toBe(185500);
    expect(fit(fit(close,'box'),'box','cluster')).toEqual(close);
    const list:Part[]=['radial','drag','light'];
    if(turbo)list.push('big');
    for(const k of list){
      const part=parts[k];
      expect(()=>fit(sport,part.slot,k)).toThrow('Beat Rin');
      expect(()=>fit({...pro,cash:part.price-1},part.slot,k)).toThrow('Not enough');
      const mounted=fit(pro,part.slot,k);
      expect(mounted.cash).toBe(pro.cash-part.price);
      expect(fit(fit(mounted,part.slot),part.slot,k)).toEqual(mounted);
    }
    const a=storePreset(close,'a','Sport');
    const b=storePreset(fit({...a,rin:true},'box','drag'),'b','Pro');
    const swapped=applyPreset(b,'a');
    expect(swapped.garage[id]!.fitted).toEqual({box:'cluster'});
    expect(applyPreset(swapped,'b')).toEqual(b);
    expect(inspectPreset(b,'a').changes).toEqual(['box']);
  });
  it('replaces boost and never sums both turbos',()=>{
    const s=fit(fit(demoStart(),'boost','boost'),'boost','big');
    const car=s.garage['rz-t']!;
    expect(setup('rz-t',car.fitted).build).toMatchObject({weightKg:1195,powerPs:217});
    expect(setup('rz-t',fit(s,'boost').garage['rz-t']!.fitted).build.powerPs).toBe(155);
  });
  it('does not partially fit missing, mismatched, retired or incompatible parts',()=>{
    const s=storePreset(fit({...start('pico-rs'),cash:50000},'tires','street'),'a','Test');
    const car=s.garage['pico-rs']!;
    for(const [fitted,message] of [
      [{ratio:'short'},'Missing: Short final drive'],
      [{box:'street'},'Incompatible: Street Sport Tires'],
      [{boost:'big'},'Incompatible: Big-Frame Turbo'],
      [{tires:'retired'},'Unknown part: retired']
    ] as const){
      car.presets!.a!.fitted=fitted as Equipment;
      const before=JSON.stringify(s);
      expect(()=>applyPreset(s,'a')).toThrow(message);
      expect(JSON.stringify(s)).toEqual(before);
    }
  });
  it.each([oldStyle,oldStreet])('round trips a predecessor save with appearance and equipment',fixture=>{
    const raw=JSON.stringify(fixture);
    const s=read({getItem:()=>raw} as unknown as Storage)!;
    expect(s).toEqual(fixture);
    const a=storePreset(s,'a','Original');
    const stock=storePreset(fit(a,fixture===oldStyle?'tires':'ratio'),'b','Stock');
    const loaded=read({getItem:()=>JSON.stringify(stock)} as unknown as Storage)!;
    const final=applyPreset(loaded,'a');
    expect(final.garage['rz-t']!.dress).toEqual(fixture.garage['rz-t'].dress);
    expect(final.garage['rz-t']!.fitted).toEqual(fixture.garage['rz-t'].fitted);
    expect(final.garage['rz-t']!.owned).toEqual(fixture.garage['rz-t'].owned);
    expect(final.cash).toBe(s.cash);
  });
});
