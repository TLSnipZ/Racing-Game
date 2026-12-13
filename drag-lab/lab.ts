import {applyPreset,inspectPreset,storePreset} from './presets';
import {gate,tier,compatible,type Bank} from './game';
import {clearReferences} from './reference';
import { empty, install, mods, prices, cost, type Mod } from './custom';
import { designs } from './finishers';
import { drawTrack, landscapeReady } from './tracks';
import { garagePhoto, parked, ready, setDress } from './sprites';
import { carIds, profiles, type CarId } from './cars';
import { collect, crew, finish, fit, net, offer, jobs, models, options, parts, pending, prize, production, rivals,
  courses, eligible, demoStart, industrialRival, select, setup, slots, start, stripFor, type Job, type Part, type RivalId, type Save, type Slot } from './game';
import { benchmark, type Distance, type Run, type Strip } from './simulation';
import { clearProfile, DEMO, KEY, read, write } from './storage';

export const el = (id: string) => document.getElementById(id)!;
export const yen = (n: number) => '¥' + n.toLocaleString('en-US');
export const seconds = (ms: number) => (ms / 1000).toFixed(3);
const home = el('home');
let draft: Mod[]=[];
type View = 'style' | 'tracks' | 'garage' | 'tuning' | 'crew';
let view: View = 'garage';
let save: Save | null = null;
let distance: Distance = 402;
let against: RivalId = 'nori';
let preview: {slot: Slot; part?: Part} | null = null;
let failed = false;
const demo = new URLSearchParams(location.search).get('demo') === '1';
const profile = demo ? DEMO : KEY;
let selectedJob: Job = 'detail';
const industrial = () => stripFor(against) !== 'dockyard';
function enterDistrict(ironworks: boolean) {
  distance = ironworks ? 201 : 402;
  against = ironworks ? 'mei' : 'nori';
}

function report(message = '') {
  el('notice').textContent = message;
  el('notice').hidden = !message;
}
function attempt(fn: () => void) {
  try {
    report();
    fn();
    return true;
  } catch (e) {
    report(e instanceof Error ? e.message : 'Unable to update the test save.');
    return false;
  }
}
function commit(next: Save) {
  save = write(localStorage, save, next, Date.now(), profile);
}
export function record(run: Run, id: number) {
  return attempt(() => commit(finish(save!, run, against, id)));
}
export function claim(id: number) {
  return attempt(() => commit(collect(save!, id)));
}
export function current() { return save!; }

const trim = { 'pico-rs': 'Sport hatch', 'tora-85': 'Sport coupe', 'rz-t': 'Turbo GT' };
const partName = (part?: Part) => part ? parts[part].name : 'Stock';
const slotName = { tires: 'Tires', ratio: 'Final drive', ecu: 'ECU', boost: 'Boost', box:'Gearbox', weight:'Weight' };
const active = (yes: boolean) => yes ? 'aria-pressed="true"' : '';
const nextGoal = (s: Save) => !s.nori ? 'Beat Nori to unlock the crew and boss run.' :
  !s.rin ? 'Crew unlocked. Beat Rin to take the dockyard title.' : 'Dockyard champion · Ironworks ' + (Number(s.mei) + Number(s.kai)) + '/2 wins';
function showroom() {
  return `<div class="intro"><small>Dockyard &nbsp; / &nbsp; First drive</small><h2>Choose your starter</h2>
    <p>Pick one for free. Earn test yen on the strip to add the other two.</p></div>
    <div class="lineup">${carIds.map((id,i) => {
      const m = models[id];
      return `<button id="choose-${id}" data-car="${id}" style="--paint:${profiles[id].color}">
        <span class="studio"><em>0${i+1}</em>${parked(id)}</span>
        <span class="caption"><small>${m.year} &nbsp; / &nbsp; ${trim[id]}</small><b>${m.name}</b>
        <span class="spec">${m.drive} &nbsp; · &nbsp; ${m.hp} PS &nbsp; · &nbsp; ${m.weightKg} kg</span>
        <span class="take">Choose car <i>››</i></span></span></button>`;
    }).join('')}</div>`;
}

// Take menu photographs with the same renderer, before cars and overlays.
const names:Strip[] = ['dockyard','foundry','mill'];
const previews = new Map<string,string>();
function loadPreviews() {
  landscapeReady.then(()=>{
    for(const node of home.querySelectorAll<HTMLImageElement>('[data-scene]')) {
      const strip = node.dataset.scene as Strip;
      if (!previews.has(strip)) {
        const canvas = document.createElement('canvas');
        canvas.width=1320; canvas.height=250;
        const pen=canvas.getContext('2d')!;
        pen.scale(2,2);
        pen.translate(0,-6);
        drawTrack(pen,strip,660,strip==='foundry'?3250:0,1.09,strip==='foundry'?201:402,5000,false);
        previews.set(strip,canvas.toDataURL('image/webp',.94));
      }
      node.src=previews.get(strip)!;
    }
  });
}

function raceMenu(s:Save, expanded=false) {
  const key = stripFor(against);
  const rival = rivals[against];
  const course = courses[key];
  const unlocked = eligible(s,distance,against);
  const disabled = pending(s) ? 'disabled' : '';
  return `<article class="setup panel ${expanded?'routes':''}">
    <div class="route-photo">
      <img data-scene="${key}" alt="">
      <small><i class="flag"></i> ${industrial()?'Ironworks':'Waterfront'} &nbsp; / &nbsp; 0${names.indexOf(key)+1}</small>
      <h2>${course.name}</h2><p>${distance} m &nbsp; / &nbsp; ${course.note}</p>
    </div>
    <div class="route-list" aria-label="Select track">${names.map((name,i)=>{
      const district=!s.rin?'':i===0?'data-district="dockyard"':i===1?'data-district="ironworks"':'';
      const link=industrial() && i>0?'data-length="'+(i===1?201:402)+'"':'';
      return `<button data-track="${name}" ${district} ${link} ${active(key===name)}>
        <img data-scene="${name}" alt=""><span><b>${courses[name].name}</b>
        <small>${['201 / 402 m','201 m','402 m'][i]} · ${['Std','Low','Dry'][i]}</small></span></button>`;
    }).join('')}</div>
    <div class="entries">
      ${industrial() ? '' : `<div class="dock-options">
        <div class="pair">${([201,402] as const).map(d=>`<button data-length="${d}" ${active(distance===d)}>${d} m</button>`).join('')}</div>
        ${s.nori?`<div class="pair"><button data-rival="nori" ${active(against==='nori')}>Nori</button><button data-rival="rin" ${active(against==='rin')}>Rin</button></div>`:''}</div>`}
      <div class="opponent">${parked(rival.catalogId,rival.catalogId===s.active)}
        <div><small>${against==='rin'?'Boss':'Rival'} · ${rival.name} / ${rival.build.powerPs} PS</small><b>${rival.vehicleName}</b></div>
        ${s[against]?'<strong>✓ WON</strong>':''}</div>
      ${unlocked?`<div class="purse"><span>Finish <b>${yen(7000)}</b></span><span>Win <b>${yen(against==='nori'?10000:15000)}</b></span></div>
      <button class="primary" id="race" ${disabled}>Race ${rival.name} &nbsp; ››</button>`:
      '<p class="locked">Rival event locked · Beat Rin at Dockyard</p>'}
      <button class="${unlocked?'':'primary'}" id="practice" ${disabled}>Free training <span>NO REWARDS</span></button>
    </div>
  </article>`;
}

function garage(s: Save) {
  const id = s.active;
  const m = models[id];
  const fitted = s.garage[id]!.fitted;
  const { build } = setup(id, fitted);

  return `<div class="split">
    <article class="bay panel">
      <div class="studio">
        ${garagePhoto(id)}
        <div class="title"><small>${m.year} &nbsp; / &nbsp; ${trim[id]} &nbsp; / &nbsp; ${m.drive}</small><h2>${m.name}</h2></div>
        <div class="readout"><b>${build.powerPs} <small>PS</small></b><b>${build.weightKg} <small>kg</small></b><b>${build.grip} <small>grip</small></b></div>
      </div>
      <div class="installed"><div class="setup-heading"><small>Current setup</small><button data-view="tuning">Edit setup &nbsp; ›</button></div>
        <div class="parts">${slots(id).filter(slot=>!(['box','weight'].includes(slot))||fitted[slot]).map(slot=>`<div><small>${slotName[slot]}</small><b>${partName(fitted[slot])}</b></div>`).join('')}</div>
      </div>
    </article>
    ${raceMenu(s)}</div>
    <div class="goal"><b>${s.rin ? '03' : s.nori ? '02' : '01'}</b> ${nextGoal(s)}
    ${s.last ? `<span>Last · ${s.last.distance} m &nbsp; ${seconds(s.last.total)} s</span>` : ''}</div>
    <div class="fleet">${carIds.map(key => `<button data-car="${key}" ${active(id === key)}>
      ${parked(key,false,true)}<span>${models[key].name}<small>${key === id ? 'Active' : s.garage[key] ? 'Drive' : 'Buy · '+yen(models[key].priceYen)}</small></span></button>`).join('')}</div>`;
}

let reviewing:Bank|null=null;
const escapeName=(value:string)=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function banks(s:Save){
  const car=s.garage[s.active]!;
  return `<section class="banks"><h3>Performance setups</h3>
    <small>Save mounted parts only · Style stays on the car</small>
    ${(['a','b'] as const).map((key,i)=>{
      const preset=car.presets?.[key];
      const name=preset?.name??(i?'402 m Top End':'201 m Grip');
      return `<div><label for="name-${key}">${key.toUpperCase()}</label>
        <input id="name-${key}" aria-label="Setup ${key.toUpperCase()} name" maxlength="28" value="${escapeName(name)}">
        <button data-store="${key}">${preset?'Overwrite':'Save'}</button>
        <button data-review="${key}" ${preset?'':'disabled'}>Compare</button></div>`;
    }).join('')}</section>`;
}
function tuning(s: Save) {
  const car = s.garage[s.active]!;
  const cost = preview?.part && !car.owned.includes(preview.part) ? parts[preview.part].price : 0;
  const current = setup(s.active, car.fitted);
  const plan=reviewing?inspectPreset(s,reviewing):null;
  const lock=preview?.part?gate(s,preview.part):'';
  const next = plan?setup(s.active,plan.fitted):preview ? setup(s.active, { ...car.fitted, [preview.slot]: preview.part }) : current;
  const changed = preview && car.fitted[preview.slot] !== preview.part ? preview : null;
  const from = preview && partName(car.fitted[preview.slot]);
  const to = preview && partName(preview.part);
  return `<div class="split tuning"><article class="panel shop"><small>${models[s.active].name} &nbsp; / &nbsp; ${models[s.active].engine}</small>
    <h2>Workshop</h2><small>Close five · ${s.nori?'Unlocked':'Beat Nori'} &nbsp; / &nbsp; Pro · ${s.rin?'Unlocked':'Beat Rin'}</small>${slots(s.active).map(slot => `<h3>${slotName[slot]}</h3>
      <div class="choices">${[undefined, ...options(slot).filter(k=>compatible(s.active,k))].map(part => {
        const fitted = part === car.fitted[slot];
        const price = !part || car.owned.includes(part) ? 'Owned' : yen(parts[part].price);
        return `<button data-slot="${slot}" data-part="${part ?? ''}" class="${fitted ? 'fitted' : ''}" ${active(preview?.slot === slot && preview.part === part)}>
          ${part?'<small>'+tier(part)+'</small>':''}${partName(part)}<small>${fitted ? '✓ Fitted' : preview?.slot === slot && preview.part === part ? 'Preview · '+price : price}${part && gate(s,part)?' · '+gate(s,part):''}</small></button>`;
      }).join('')}</div>`).join('')}
    </article><article class="panel quote" aria-live="polite"><small>${industrial() ? 'Ironworks' : 'Dockyard'} · Setup preview</small>${parked(s.active,false,true)}
      <div class="compare">${plan?`<b>${escapeName(plan.name)}</b>`:preview ? `<div><small>Current</small><b>${from}</b></div><i>→</i><div><small>Preview</small><b>${to}</b></div>` : '<b>Select a part to compare</b>'}</div>
      ${plan?`<div class="changes">${plan.changes.map(k=>`<p><small>${slotName[k]}</small>${partName(car.fitted[k])} → <strong>${partName(plan.fitted[k])}</strong></p>`).join('')||'Already fitted'}</div>`:''}
      ${preview?.part?`<small>Fits ${models[s.active].name} · ${models[s.active].engine} · ${car.owned.includes(preview.part)?'Owned':yen(cost)}</small>`:''}
      ${changed ? `<p class="change">${changed.part ? parts[changed.part].detail : 'Restore stock '+slotName[changed.slot]}</p>` : ''}
      <div class="build-stats">${(['powerPs','grip','weightKg'] as const).map((field,i)=>`<div><small>${['PS','Grip','kg'][i]}</small>${current.build[field]}${next.build[field]===current.build[field]?'':` → <strong>${next.build[field]}</strong>`}</div>`).join('')}</div>
      <table><thead><tr><th>Strip</th><th>Current</th><th>Preview</th></tr></thead><tbody>
      ${([201,402] as const).map(d => {
        const strip = industrial() ? stripFor(industrialRival(d)) : 'dockyard';
        const a = benchmark(current.build, current.ratio, d, strip);
        const b = benchmark(next.build, next.ratio, d, strip);
        return `<tr><td>${d} m</td><td>${seconds(a)} s</td><td data-delta="${a===b ? '' : (b<a ? '−' : '+')+seconds(Math.abs(a-b))+' s'}" class="${a > b ? 'better' : a < b ? 'worse' : ''}">${seconds(b)} s</td></tr>`;
      }).join('')}</tbody></table>
      <p>${industrial()?'Foundry / Mill':'Dockyard'} estimate · 0.200 s reaction, shifts at 6,500 RPM. Your timing can change the result.</p>
      ${plan?`<button class="primary" id="use-bank" ${plan.changes.length?'':'disabled'}>Apply free · ${reviewing!.toUpperCase()}</button><button id="cancel-bank">Cancel</button>`:`<button class="primary" id="fit" ${changed && !lock ? '' : 'disabled'}>${lock||(!changed ? 'Current setup' : cost ? 'Buy & fit · '+yen(cost) : 'Fit free')}</button>`}
      <button id="test-fit" ${pending(s)?'disabled':''}>Train fitted setup · ${courses[stripFor(against)].name} ${distance} m</button>
      <button data-view="garage">Back to garage</button>${banks(s)}</article></div>`;
}
let selectedCar:CarId='rz-t';
let receipt='';
let busy=false;
let observed=0;
function crewTime(){
  const now=Date.now();
  if(now<observed)return -1;
  observed=now;
  return now;
}
function clock(ms:number){
  const sec=Math.ceil(ms/1000);
  return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
}
function crewPanel(s:Save){
  const current=s.assignment;
  const switching=!!current&&(selectedJob!==s.job||selectedCar!==current.car);
  const quote=current&&!switching?current:offer(s,selectedJob,selectedCar);
  const sprint=selectedJob==='detail';
  const locked=!s.rin&&!sprint;
  const amount=net(selectedJob,quote.score);
  return `<article class="panel contract dispatch">
    <div class="depot"><img data-scene="${sprint?'dockyard':'mill'}" alt=""></div>
    <small>Crew / 01 &nbsp; · &nbsp; 1 slot &nbsp; · &nbsp; 8 h cap</small>
    <h2>Night dispatch</h2>
    <div class="pair job-list">${(['detail','freight'] as const).map(id=>`<button data-job="${id}" ${active(id===selectedJob)}>${jobs[id].name}<small>${id==='detail'?'30 sec':s.rin?'20 min':'20 min · Beat Rin'}</small></button>`).join('')}</div>
    <div class="dispatch-cars">${carIds.filter(id=>s.garage[id]).map(id=>{
      const c=current?.car===id&&s.job===selectedJob?current:offer(s,selectedJob,id);
      return `<button data-dispatch="${id}" ${active(id===selectedCar)}>${parked(id,false,true)}<strong>${models[id].name}</strong><small>${yen(net(selectedJob,c.score))} / order</small></button>`;
    }).join('')}</div>
    <div class="manifest"><div class="rate">${yen(amount)}<small> net / ${sprint?'30 sec':'20 min'}</small></div>
    <p>${sprint?`<strong>${quote.score} PS/t</strong> · More power per tonne helps short sprints. Bonus caps at ¥16.`:`<strong>${quote.score}/100 reliability</strong> · Dependable cars earn more on long deliveries.`}</p></div>
    <p>Repeats automatically. Rate fixed at dispatch. You can still race and train.</p>
    <div class="crew-slip"><small>${current?'Return / '+models[current.car].name:'Dispatch desk'}</small>
    <p id="return" aria-live="polite"></p><progress max="100" id="progress"></progress>
    <strong id="crew-receipt" role="status">${receipt}</strong></div>
    ${switching?'<p class="track-tip">Switching collects finished orders and drops the unfinished one.</p>':''}
    <button class="primary" id="crew-action" ${locked?'disabled':''}></button><button data-view="garage">Back to garage</button>
    </article>`;
}
function updateCrew(){
  if(!save?.nori||home.hidden)return;
  const p=production(save,crewTime());
  const summary=p.clockError?'Clock moved back. Restore device time to collect.':
    `${jobs[save.job].name} · ${p.orders} orders · ${yen(p.amountYen)} ready${p.full?' · 8 h cap reached':''}`;
  if(el('bank'))el('bank').textContent=summary;
  const button=el('crew-action') as HTMLButtonElement|null;
  if(!button)return;
  const switching=p.running&&(selectedJob!==save.job||selectedCar!==p.contract.car);
  const locked=selectedJob==='freight'&&!save.rin;
  const bar=el('progress') as HTMLProgressElement;
  bar.hidden=!p.running;
  bar.value=p.percent;
  el('return').textContent=!p.running&&!p.clockError?'Slot available':summary+
    (p.full||p.clockError?'':' · Next in '+clock(p.remainingMs))+
    (p.running&&!p.clockError?' · '+clock(p.elapsed)+' accrued':'')+
    (p.contract.legacyCycles?' · Previous rate for carried orders':'');
  button.textContent=locked?'Beat Rin to unlock':!p.running?'Confirm dispatch':switching?'Confirm switch · Collect '+yen(p.amountYen):'Collect · '+yen(p.amountYen);
  button.disabled=busy||locked||p.clockError||(p.running&&!switching&&!p.amountYen);
}

// Serialize competing claims across tabs. write() compares the complete saved
// snapshot inside the lock. A stale page cannot replay a successful collection.
async function dispatch(){
  if(busy||!save)return;
  if(!navigator.locks)return report('Crew requires Web Locks. Open this page over HTTPS or localhost.');
  busy=true;
  const prior=save, job=selectedJob, car=selectedCar;
  receipt='';
  updateCrew();
  try{
    await navigator.locks.request(profile,()=>{
      if(save!==prior)throw Error('Garage changed. Review the order again.');
      const now=crewTime();
      const next=crew(prior,now,job,car);
      const paid=next.cash-prior.cash;
      commit(next);
      receipt=paid?'Paid '+yen(paid)+' · Balance '+yen(next.cash):'Dispatched · '+models[car].name;
    });
  }catch(e){report(e instanceof Error?e.message:'Could not save dispatch.')}
  finally{busy=false;paint()}
}

function stylePanel(s:Save){
  const id=s.active,d=s.garage[id]!.dress??empty;
  const price=cost(d,draft);
  const locked=draft.includes('signature')&&!d.owned.includes('signature');
  const same=mods.every(k=>draft.includes(k)===d.fitted.includes(k));
  return `<div class="atelier"><section class="bay panel">
    <div class="studio">${garagePhoto(id)}</div>
    <div class="side-look"><small>${models[id].name} · Preview</small>${parked(id,false,true)}</div></section>
    <section class="parts-look"><h2>Street works</h2>
    ${mods.map((k,i)=>`<button data-mod="${k}" aria-pressed="${draft.includes(k)}">
    <span><small>${['Street / Paint','Street / Wheels','Street / Stance','Sport / Sills','Signature'][i]}</small>${designs[id].labels[i]}</span>
    <span>${draft.includes(k)?'✓ ':''}${d.fitted.includes(k)?'Fitted':d.owned.includes(k)?'Owned':k==='signature'?'Win a rival race':yen(prices[k])}</span></button>`).join('')}
    <small aria-live="polite">${locked?'Win a ranked race in this car to unlock Signature.':price>s.cash?'Not enough test yen. Preview only.':'Visual only · Stock performance retained'}</small>
    <div><button id="stock">Stock</button><button data-view="garage" id="cancel">Cancel</button>
    <button class="primary" id="apply" ${locked||same||price>s.cash?'disabled':''}>${price?'Buy '+yen(price):'Apply'}</button></div></section></div>`;
}
ready.then(()=>{if(view==='style'||carIds.some(id=>save?.garage[id]?.dress?.fitted.length))paint()});
function paint(fittedSlot?: Slot) {
  const s = save;
  for(const id of carIds)setDress(id,s?.active===id&&view==='style'?draft:s?.garage[id]?.dress?.fitted??[]);
  const slip = s && pending(s);
  const focus = document.activeElement;
  const key = focus instanceof HTMLButtonElement && home.contains(focus) ?
    focus.id ? '#' + focus.id : Array.from(focus.attributes).filter(a => a.name.startsWith('data-'))
      .map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : '';
  el('balance').textContent = s ? yen(s.cash) : 'Test garage';
  home.classList.toggle('has-save', !!s && !failed);
  home.innerHTML = `<div class="profiles"><span>${demo ? 'Demo · Separate save' : 'Normal · Test save'}</span>
    <a id="profile-link" href="${demo ? '?' : '?demo=1'}">${demo ? 'Back to normal' : 'Open demo'} ››</a></div>` + (failed ? '' : !s ? showroom() : `
    <nav><button data-view="garage" ${active(view === 'garage')}>Garage</button>
    <button data-view="tracks" ${active(view === 'tracks')}>Race</button>
    <button data-view="tuning" ${active(view === 'tuning')}>Tuning</button>
    <button data-view="style" ${active(view==='style')}>Style</button>
    ${s.nori ? `<button data-view="crew" ${active(view === 'crew')}>Crew</button>` : ''}</nav>
    ${slip ? `<div class="due">Run #${slip.id} · ${slip.distance} m · ${seconds(slip.total)} s vs. ${rivals[slip.against].name} ${seconds(slip.rival)} s
      <button data-claim="${slip.id}" class="primary">Collect ${yen(prize(slip))}</button></div>` : ''}
    ${s.crewStart !== null && view !== 'crew' ? '<button data-view="crew" id="bank"></button>' : ''}
    ${view === 'garage' ? garage(s) : view === 'tracks' ? raceMenu(s,true) : view === 'tuning' ? tuning(s) : view==='style'?stylePanel(s):crewPanel(s)}`) +
    `<div class="footnote"><small>Drag Lab &nbsp; / &nbsp; ${s ? 'Test save · Local only' : 'Isolated test build'}</small>
    ${s || failed ? `<button id="erase">${demo ? 'Restart demo' : 'Reset test save'}</button>` : ''}</div>`;
  updateCrew();
  loadPreviews();
  if (key) {
    const target = home.querySelector<HTMLButtonElement>(key);
    const fallback = fittedSlot ? `[data-slot="${fittedSlot}"].fitted` : '#race, [data-car], [data-view]';
    const next = target && !target.disabled ? target : home.querySelector<HTMLButtonElement>(fallback);
    next?.focus({preventScroll:true});
    if (next?.matches(':focus-visible')) next.scrollIntoView({block:'nearest'});
  }
}

export function showGarage() {
  if (view !== 'tracks' && view !== 'tuning') view = 'garage';
  home.hidden = false;
  el('strip').hidden = true;
  el('balance').hidden = false;
  document.querySelector<HTMLElement>('.tools')!.hidden = true;
  paint();
  (el('test-fit') ?? el('race') ?? el('practice'))?.focus({preventScroll:true});
  window.scrollTo(0,0);
}

export function init(openStrip: (distance: Distance, against: RivalId, free: boolean) => void) {
  failed = !attempt(() => {
    save = read(localStorage, profile);
    if (demo && !save) commit(demoStart());
    if (save?.rin && save.last && stripFor(save.last.against) !== 'dockyard') {
      distance = save.last.distance;
      against = save.last.against;
    } else if (demo) enterDistrict(true);
    // Demo links only select an existing event. Never change the garage or the save.
    if (demo && save?.rin) {
      const track = new URLSearchParams(location.search).get('track');
      if (track === 'dockyard' || track === 'foundry') enterDistrict(track === 'foundry');
      if (track === 'mill') {
        distance = 402;
        against = industrialRival(distance);
      }
    }
    if (save && save.crewStart !== null && Date.now() > save.seen) commit(save);
  });
  paint();
  const dialog = el('wipe') as HTMLDialogElement;
  if (demo) {
    document.body.classList.add('demo');
    dialog.querySelector('[value=erase]')!.textContent = 'Restart demo';
    document.title = 'DEMO · KAGEHAMA Drag Lab';
    document.querySelector('h1 span')!.textContent = 'Demo';
    document.querySelector('.mode')!.textContent = 'Demo only';
    dialog.querySelector('h2')!.textContent = 'Restart demo?';
    dialog.querySelector('p')!.textContent = 'Restore the demo cars and clear demo earnings. Normal progress stays untouched.';
  }
  dialog.onclose = () => {
    if (dialog.returnValue === 'erase') attempt(() => {
      clearProfile(localStorage, profile);
      clearReferences();
      observed=0;receipt="";
      save = null;
      failed = false;
      if (demo) commit(demoStart());
      view = 'garage';
      enterDistrict(demo);
      preview = null;
      showGarage();
    });
    dialog.returnValue = '';
  };
  home.onclick = event => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    const d = button.dataset;
    attempt(() => {
      if (button.id === 'erase') return dialog.showModal();
      if (d.car) {
        const id = d.car as CarId;
        commit(save ? select(save, id) : start(id));
        window.scrollTo(0,0);
      }
      if (!save) return;
      if (d.view) {
        reviewing=null;
        view = d.view as View;
        draft=[...(save.garage[save.active]!.dress?.fitted??[])];
        if (view === 'crew') {selectedJob=save.job;selectedCar=save.assignment?.car??save.active;receipt='';}
        preview = null;
        window.scrollTo(0,0);
      }
      if(d.mod){
        const k=d.mod as Mod;
        draft=draft.includes(k)?draft.filter(x=>x!==k):[...draft,k];
      }
      if(button.id==='stock')draft=[];
      if(button.id==='apply'){commit(install(save,draft));view='garage';window.scrollTo(0,0)}
      if (d.track) {
        if (d.track === 'dockyard') enterDistrict(false);
        else {
          distance = d.track === 'mill' ? 402 : 201;
          against = industrialRival(distance);
        }
      }
      if (d.length) {
        distance = Number(d.length) as Distance;
        if (industrial()) against = industrialRival(distance);
      }
      if (d.rival) against = d.rival as RivalId;
      if (d.claim) commit(collect(save, Number(d.claim)));
      if(d.store){
        const bank=d.store as Bank;
        commit(storePreset(save,bank,(el('name-'+bank) as HTMLInputElement).value));
        reviewing=null;
        preview=null;
        report('Setup '+bank.toUpperCase()+' saved.');
      }
      if(d.review){
        inspectPreset(save,d.review as Bank);
        reviewing=d.review as Bank;
        preview=null;
      }
      if(button.id==='use-bank'&&reviewing){
        commit(applyPreset(save,reviewing));
        reviewing=null;
      }
      if(button.id==='cancel-bank'||d.slot)reviewing=null;
      if (d.slot) preview = { slot: d.slot as Slot, part: (d.part || undefined) as Part | undefined };
      const fittedSlot = button.id === 'fit' ? preview?.slot : undefined;
      if (button.id === 'fit' && preview) {
        commit(fit(save, preview.slot, preview.part));
        preview = null;
      }
      if (d.job) selectedJob = d.job as Job;
      if(d.dispatch)selectedCar=d.dispatch as CarId;
      if(d.job||d.dispatch)receipt='';
      if(button.id==='crew-action')return void dispatch();
      const fromShop = button.id === 'test-fit';
      const free = button.id === 'practice' || fromShop;
      if ((free || button.id === 'race' && eligible(save,distance,against)) && !pending(save)) {
        if(fromShop){preview=null;reviewing=null;}
        home.hidden = true;
        el('balance').hidden = true;
        el('strip').hidden = false;
        document.querySelector<HTMLElement>('.tools')!.hidden = false;
        window.scrollTo(0,0);
        el("back-label").textContent=fromShop ? "Tuning" : view === "tracks" ? "Tracks" : "Garage";
        return openStrip(distance, against, free);
      }
      paint(fittedSlot);
      if(d.review)home.querySelector<HTMLElement>('.compare')?.scrollIntoView({block:'center'});
    });
  };
  setInterval(updateCrew, 500);
  window.addEventListener('pagehide', () => {
    if (!busy && save && save.crewStart !== null && Date.now()>save.seen)attempt(()=>commit(save!));
  });
}
