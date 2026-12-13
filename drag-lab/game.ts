import { unlock, type Dress } from './custom';
import { STARTER_CARS } from '../src/data/starters';
import { findPart } from '../src/data/parts';
import { BUSINESS_STORAGE_MS, findBusiness } from '../src/data/businesses';
import { isEmpireTime } from '../src/domain/empireProduction';
import { carIds, type CarId } from './cars';
import { PLAYER, RIVAL, Run, type DriveBuild, type Distance, type Ratio, type Strip } from './simulation';

export const models = Object.fromEntries(carIds.map(id => [id, STARTER_CARS.find(car => car.id === id)!])) as
  Record<CarId, typeof STARTER_CARS[number]>;
export const rivals = {
  nori: { ...RIVAL, catalogId: 'tora-85' as const },
  rin: { name: 'Rin', catalogId: 'rz-t' as const, vehicleName: PLAYER.vehicleName,
    build: { ...PLAYER.build, powerPs: 165, grip: 56 } },
  mei: { name: 'Mei', catalogId: 'pico-rs' as const, vehicleName: models['pico-rs'].name,
    build: { powerPs: 105, weightKg: 890, grip: 48, handling: 62, braking: 45,
      reliability: 88, engineCondition: 88, transmissionCondition: 83 } },
  kai: { name: 'Kai', catalogId: 'tora-85' as const, vehicleName: models['tora-85'].name,
    build: { ...RIVAL.build, powerPs: 122 } },
};
export type RivalId = keyof typeof rivals;
export const courses = {
  dockyard: { name: 'Dockyard', note: 'Standard asphalt' },
  foundry: { name: 'Foundry', note: 'Loose surface · Low grip' },
  mill: { name: 'Mill straight', note: 'Dry asphalt · Top-end pull' },
};
export const stripFor = (id: RivalId): Strip => id === 'mei' ? 'foundry' : id === 'kai' ? 'mill' : 'dockyard';
export const industrialRival = (distance: Distance) => distance === 201 ? 'mei' : 'kai';
const priorJobs = {
  detail: findBusiness('ward-detail')!,
  freight: { name: 'Mill freight', cycleMs: 120000, payoutYen: 1800 },
};
export const jobs = {
  detail: {name:'Sprint dispatch',cycleMs:30000},
  freight: {name:'City courier',cycleMs:1200000},
};
export type Job = keyof typeof jobs;
const tires = findPart('aoba-street-tires')!;
const slicks = findPart('senka-semi-slicks')!;
const ecu = findPart('aoba-balanced-ecu')!;
const turbo = findPart('kurogane-response-turbo')!;
const big = findPart('kurogane-big-turbo')!;
const light = findPart('senka-lightweight-kit')!;
export const parts = {
  street: { slot: 'tires', name: tires.name, price: tires.priceYen, detail: '+8 grip · Faster launches until power limits pull. No extra PS.' },
  wide: { slot: 'tires', name: 'Wide Street', price: 10500, detail: '+12 grip · Stronger launch on loose asphalt. Wider wheels add 16 kg and slow the top end.' },
  slick: { slot: 'tires', name: slicks.name, price: slicks.priceYen, detail: '+17 grip · Quick launch. No extra pull once power limits acceleration.' },
  radial: {slot:'tires',name:'Drag slicks',price:32000,detail:'+24 grip · Maximum bite off the line. Reinforced set adds 12 kg.'},
  cluster: {slot:'box',name:'Close five',price:14500,detail:'Closer steps keep RPM up. Earlier upper shifts and less speed in fifth.'},
  drag: {slot:'box',name:'Drag five',price:29000,detail:'Tall first three gears reduce shifts at speed. Larger RPM drops require strong pull.'},
  light: {slot:'weight',name:light.name,price:light.priceYen,detail:'Remove 65 kg of interior trim. Less mass to accelerate, no added tire grip.'},
  big: {slot:'boost',name:big.name,price:big.priceYen,detail:'+40% peak power · +15 kg. Slower spool, wheelspin under heavy boost. Replaces Response boost.'},
  close: { slot: 'ratio', name: 'Street 0.94', price: 6000, detail: '6% less speed per gear. More low-speed pull, less above 100 km/h. Shift sooner.' },
  short: { slot: 'ratio', name: 'Short final drive', price: 6000, detail: '13% less speed per gear. Strong pull down low, weaker at speed. May need a fifth gear shift.' },
  long: { slot: 'ratio', name: 'Long final drive', price: 6000, detail: '15% more speed per gear. Pulls harder at speed but softer at launch.' },
  ecu: { slot: 'ecu', name: ecu.name, price: ecu.priceYen, detail: '+6% of stock power · No added grip. Earlier shifts may be needed. No launch gain at the traction limit.' },
  boost: { slot: 'boost', name: 'Response boost', price: turbo.priceYen, detail: '+22% of stock power · +8 kg. Turbo only. No added grip.' },
} as const;
export type Part = keyof typeof parts;
export type Slot = typeof parts[Part]['slot'];
export type Equipment = Partial<Record<Slot,Part>>;
export type Bank = 'a'|'b';
export type Preset = {name:string; fitted:Equipment};
export type GarageCar = { dress?: Dress; owned: Part[]; fitted: Equipment; presets?:Partial<Record<Bank,Preset>> };
const catalog:Partial<Record<Part,typeof turbo>>={street:tires,slick:slicks,ecu,boost:turbo,big,light};
export function compatible(id:CarId,k:Part){
  const item=catalog[k];
  return Object.hasOwn(parts,k) && (!item || item.compatibleCatalogIds.some(v=>v===id)) &&
    (parts[k].slot!=='boost'||models[id].engine.includes('Turbo'));
}
export function tier(k:Part){
  if(['cluster','slick','boost'].includes(k))return 'Sport';
  return ['big','drag','light','radial'].includes(k)?'Pro':'Street';
}
// Preserve access to every 007A part. Only new purchases have gates.
export function gate(s:Save,k:Part){
  if(s.garage[s.active]!.owned.includes(k))return '';
  if(k==='cluster'&&!s.nori)return 'Beat Nori';
  if(tier(k)==='Pro'&&!s.rin)return 'Beat Rin';
  return '';
}
export const slots = (id: CarId): Slot[] => compatible(id,'boost') ? ['tires','ratio','ecu','boost','box','weight'] : ['tires','ratio','ecu','box','weight'];
export const options = (slot: Slot) => (Object.keys(parts) as Part[]).filter(key => parts[key].slot === slot);

export type Slip = {
  id: number; car: CarId; distance: Distance; against: RivalId;
  total: number; rival: number; claimed: boolean;
};
export type Save = {
  version: 2; job: Job; mei: boolean; kai: boolean; active: CarId; garage: Partial<Record<CarId, GarageCar>>;
  cash: number; nori: boolean; rin: boolean; last: Slip | null;
  crewStart: number | null; seen: number;
  assignment?: {car:CarId; score:number; legacyCycles:number};
};

export function start(id: CarId): Save {
  return { version: 2, job: 'detail', mei: false, kai: false, active: id, garage: { [id]: { owned: [], fitted: {} } },
    cash: 0, nori: false, rin: false, last: null, crewStart: null, seen: 0 };
}
// This profile is always built from constants, never from the normal wallet.
export function demoStart(): Save {
  const s = start('rz-t');
  for (const id of carIds) s.garage[id] = { owned: slots(id).flatMap(options).filter(k=>compatible(id,k)), fitted: {} };
  return { ...s, nori: true, rin: true };
}

export function select(s: Save, id: CarId): Save {
  const price = s.garage[id] ? 0 : models[id].priceYen;
  if (s.cash < price) throw new Error('Not enough test yen. The strip is free.');
  return { ...s, active: id, cash: s.cash - price,
    garage: { ...s.garage, [id]: s.garage[id] ?? { owned: [], fitted: {} } } };
}

export function fit(s: Save, slot: Slot, part?: Part): Save {
  const car = s.garage[s.active]!;
  if (!slots(s.active).includes(slot) || (part && (!compatible(s.active,part)||parts[part].slot !== slot))) throw new Error('Incompatible part.');
  if(part && gate(s,part))throw Error(gate(s,part)+' to unlock '+parts[part].name+'.');
  const purchase = part && !car.owned.includes(part) ? part : undefined;
  const price = purchase ? parts[purchase].price : 0;
  if (s.cash < price) throw new Error('Not enough test yen. The strip is free.');
  const fitted = { ...car.fitted };
  if (part) fitted[slot] = part;
  else delete fitted[slot];
  const next = { ...car, fitted, owned: purchase ? [...car.owned, purchase] : car.owned };
  return { ...s, cash: s.cash - price, garage: { ...s.garage, [s.active]: next } };
}

// The fixed stock ratings are checked against getVehicleRaceBuild in vitest.
// Only catalog data and pure production math are imported by the browser.
const ratings = {
  'pico-rs': { grip: 48, handling: 62, braking: 45, reliability: 88 },
  'tora-85': { grip: 50, handling: 66, braking: 47, reliability: 78 },
  'rz-t': { grip: 51, handling: 52, braking: 49, reliability: 68 },
};
export function setup(id: CarId, fitted: GarageCar['fitted']) {
  const car = models[id];
  const rubber = fitted.tires === 'street' ? tires : fitted.tires === 'slick' ? slicks : null;
  const large = fitted.boost==='big' && compatible(id,'big');
  const boost = large ? big.modifiers : fitted.boost==='boost' && compatible(id,'boost') ? turbo.modifiers : {};
  const calibration = fitted.ecu === 'ecu' ? ecu.modifiers.powerBps! : 0;
  const wide = fitted.tires === 'wide';
  const radial = fitted.tires==='radial';
  const build: DriveBuild = {
    ...(large ? {large:true} : {}),
    ...(fitted.box==='cluster'||fitted.box==='drag' ? {box:fitted.box} : {}),
    ...ratings[id], grip: ratings[id].grip + (radial ? 24 : wide ? 12 : rubber?.modifiers.grip ?? 0),
    powerPs: Math.round(car.hp * (10000 + calibration + (boost.powerBps ?? 0)) / 10000),
    weightKg: car.weightKg + (radial ? 12 : wide ? 16 : 0) + (boost.weightKg ?? 0) + (fitted.weight==="light"?light.modifiers.weightKg!:0),
    engineCondition: car.engineCondition, transmissionCondition: car.transmissionCondition,
  };
  const ratio: Ratio = fitted.ratio === 'close' || fitted.ratio === 'short' || fitted.ratio === 'long' ? fitted.ratio : 'stock';
  return { build, ratio };
}

export function eligible(s: Save, distance: Distance, against: RivalId) {
  if (against === 'nori') return true;
  if (against === 'rin') return s.nori;
  return s.rin && against === industrialRival(distance);
}

// Training has the same car, course and opponent but no settlement path.
const training = new WeakSet<Run>();
export function makePractice(s: Save, distance: Distance, against: RivalId) {
  const { build, ratio } = setup(s.active, s.garage[s.active]!.fitted);
  const run = new Run(distance, build, ratio, rivals[against].build, stripFor(against));
  training.add(run);
  return run;
}

export function makeRun(s: Save, distance: Distance, against: RivalId) {
  if (!eligible(s, distance, against)) throw new Error(against === 'rin' ? 'Beat Nori first.' : 'Beat Rin and select the correct strip.');
  const { build, ratio } = setup(s.active, s.garage[s.active]!.fitted);
  return new Run(distance, build, ratio, rivals[against].build, stripFor(against));
}

export const pending = (s: Save) => s.last && !s.last.claimed ? s.last : null;
export const prize = (slip: Slip) => slip.total >= slip.rival ? 7000 : slip.against === 'nori' ? 10000 : 15000;
export function finish(s: Save, run: Run, against: RivalId, id: number): Save {
  if (training.has(run) || run.phase !== 'finished' || pending(s) || id !== (s.last?.id ?? 0) + 1 ||
      !eligible(s, run.distance, against) || run.strip !== stripFor(against)) throw new Error('Invalid run.');
  return { ...s, last: { id, car: s.active, distance: run.distance, against,
    total: run.player.finishMs!, rival: run.rival.finishMs!, claimed: false } };
}
export function collect(s: Save, id: number): Save {
  const slip = pending(s);
  if (!slip || slip.id !== id) throw new Error('Result already collected.');
  const next = { ...s, cash: s.cash + prize(slip), last: { ...slip, claimed: true } };
  if (slip.total < slip.rival) { next[slip.against] = true; unlock(next,slip.car); }
  return next;
}

// Prices are quoted from the installed build and frozen for the dispatch.
// Neither changing the driver nor editing parts reprices past orders.
export function offer(s:Save,job:Job,id:CarId){
  const car=s.garage[id];
  if(!car)throw Error('Choose a car you own.');
  const {build}=setup(id,car.fitted);
  const score=job==='detail'?Math.round(1000*build.powerPs/build.weightKg):build.reliability;
  return {car:id,score,legacyCycles:0};
}
export function net(job:Job,score:number){
  return job==='detail'?Math.max(10,Math.min(16,10+Math.floor((score-110)/6))):160+5*score;
}

// Older builds have no crew car. Keep their earned cycles and the in-flight
// order at the quoted rate. Subsequent orders use the new contract.
export function inherited(s:Save){
  const cycle=priorJobs[s.job].cycleMs;
  const elapsed=Math.min(BUSINESS_STORAGE_MS,s.seen-s.crewStart!);
  return {...offer(s,s.job,s.active),legacyCycles:Math.min(BUSINESS_STORAGE_MS/cycle,1+Math.floor(elapsed/cycle))};
}

export function production(s: Save, now: number) {
  const running=s.crewStart!==null;
  const clockError=!isEmpireTime(now)||now<s.seen||(running&&now<s.crewStart!);
  const elapsed=clockError||!running?0:Math.min(BUSINESS_STORAGE_MS,now-s.crewStart!);
  const full=elapsed===BUSINESS_STORAGE_MS;
  const contract=s.assignment??(running?inherited(s):offer(s,s.job,s.active));
  const old=priorJobs[s.job];
  const carried=Math.min(contract.legacyCycles,Math.floor(elapsed/old.cycleMs));
  const prior=carried<contract.legacyCycles;
  const cycleMs=prior?old.cycleMs:jobs[s.job].cycleMs;
  const rest=elapsed-carried*old.cycleMs;
  const count=Math.floor(rest/cycleMs);
  const partial=rest%cycleMs;
  const amountYen=carried*old.payoutYen+count*net(s.job,contract.score);
  return {running,clockError,full,amountYen,orders:carried+count,elapsed,carried,contract,
    percent:full?100:100*partial/cycleMs,remainingMs:full?0:cycleMs-partial,
    nextAnchorMs:full?now:now-partial};
}

export function crew(s:Save,now:number,requested:Job=s.job,id:CarId=s.assignment?.car??s.active):Save{
  if(!s.nori)throw Error('Beat Nori on the strip to unlock this job.');
  if(requested==='freight'&&!s.rin)throw Error('Beat Rin first.');
  const row=production(s,now);
  if(row.clockError)throw Error('Check device time.');
  const restart=!row.running||requested!==s.job||row.contract.car!==id;
  if(!restart&&!row.amountYen)throw Error('No completed orders.');
  const assignment=restart?offer(s,requested,id):{...row.contract,legacyCycles:0};
  return {...s,job:requested,assignment,crewStart:restart?now:row.nextAnchorMs,
    cash:s.cash+row.amountYen,seen:now};
}
