import { carIds, parked, profiles, type CarId } from './cars';
import { collect, crew, finish, fit, jobs, models, options, parts, pending, prize, production, rivals,
  courses, demoStart, industrialRival, select, setup, slots, start, stripFor, type Job, type Part, type RivalId, type Save, type Slot } from './game';
import { benchmark, type Distance, type Run } from './simulation';
import { clearProfile, DEMO, KEY, read, write } from './storage';

export const el = (id: string) => document.getElementById(id)!;
export const yen = (n: number) => '¥' + n.toLocaleString('en-US');
export const seconds = (ms: number) => (ms / 1000).toFixed(3);
const home = el('home');
type View = 'garage' | 'tuning' | 'crew';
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
const slotName = { tires: 'Tires', ratio: 'Final drive', boost: 'Boost' };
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

function garage(s: Save) {
  const id = s.active;
  const m = models[id];
  const fitted = s.garage[id]!.fitted;
  const { build } = setup(id, fitted);
  const rival = rivals[against];
  const course = courses[stripFor(against)];
  const tips = distance === 201 ? 'Time the green light and try grippier tires.' : 'Compare short and long final drives in Tuning.';
  return `<div class="split">
    <article class="bay panel" style="--paint:${profiles[id].color}">
      <div class="studio"><div class="title"><small>${m.year} &nbsp; / &nbsp; ${trim[id]}</small><h2>${m.name}</h2></div>
        ${parked(id)}</div>
      <div class="readout"><b>${m.drive}</b><b>${build.powerPs} PS</b><b>${build.weightKg} kg</b><b>${build.grip} grip</b><button data-view="tuning">Tune ››</button></div>
    </article>
    <article class="panel setup">
      ${s.rin ? `<div class="pair districts">
        <button data-district="dockyard" ${active(!industrial())}>Dockyard</button>
        <button data-district="ironworks" ${active(industrial())}>Ironworks</button></div>` : ''}
      <small>Free entry &nbsp; / &nbsp; ${industrial() ? course.note : 'Dockyard'}</small>
      <h2>${industrial() ? course.name : 'Test strip'}</h2>
      <div class="pair">${([201,402] as const).map(d => `<button data-length="${d}" ${active(d === distance)}>${d} m${industrial() && s[industrialRival(d)] ? ' · Won' : ''}</button>`).join('')}</div>
      ${industrial() ? `<p class="track-tip">${tips}</p>` : `<div class="pair"><button data-rival="nori" ${active(against === 'nori')}>Nori</button>
        ${s.nori ? `<button data-rival="rin" ${active(against === 'rin')}>Rin · Boss</button>` : ''}</div>`}
      <p>${industrial() ? rival.name+' · ' : 'vs. '}${rival.vehicleName} · ${rival.build.powerPs} PS</p>
      <p>Finish ${yen(7000)} &nbsp; / &nbsp; Win ${yen(against === 'nori' ? 10000 : 15000)}</p>
      <button class="primary" id="race" ${pending(s) ? 'disabled' : ''}>Enter strip &nbsp; ››</button>
    </article></div>
    <div class="goal"><b>${s.rin ? '03' : s.nori ? '02' : '01'}</b> ${nextGoal(s)}
    ${s.last ? `<span>Last · ${s.last.distance} m &nbsp; ${seconds(s.last.total)} s</span>` : ''}</div>
    <div class="fleet">${carIds.map(key => `<button data-car="${key}" ${active(id === key)}>
      ${parked(key)}<span>${models[key].name}<small>${key === id ? 'Active' : s.garage[key] ? 'Drive' : 'Buy · '+yen(models[key].priceYen)}</small></span></button>`).join('')}</div>`;
}

function tuning(s: Save) {
  const car = s.garage[s.active]!;
  const cost = preview?.part && !car.owned.includes(preview.part) ? parts[preview.part].price : 0;
  const current = setup(s.active, car.fitted);
  const next = preview ? setup(s.active, { ...car.fitted, [preview.slot]: preview.part }) : current;
  return `<div class="split"><article class="panel shop"><small>${models[s.active].name} &nbsp; / &nbsp; Workshop</small>
    <h2>Tuning</h2>${slots(s.active).map(slot => `<h3>${slotName[slot]}</h3>
      <div class="choices">${[undefined, ...options(slot)].map(part => {
        const fitted = part === car.fitted[slot];
        const price = !part || car.owned.includes(part) ? 'Owned' : yen(parts[part].price);
        return `<button data-slot="${slot}" data-part="${part ?? ''}" ${active(preview?.slot === slot ? preview.part === part : fitted)}>
          ${part ? parts[part].name : 'Stock'}<small>${fitted ? 'Fitted' : price}</small></button>`;
      }).join('')}</div>`).join('')}
    </article><article class="panel quote"><small>${industrial() ? 'Ironworks' : 'Dockyard'} · Setup preview</small>${parked(s.active)}
      <h3>${preview ? preview.part ? parts[preview.part].detail : 'Restore stock '+slotName[preview.slot] : 'Select a part to compare'}</h3>
      <table><thead><tr><th>Strip</th><th>Current</th><th>Preview</th></tr></thead><tbody>
      ${([201,402] as const).map(d => {
        const strip = industrial() ? stripFor(industrialRival(d)) : 'dockyard';
        const a = benchmark(current.build, current.ratio, d, strip);
        const b = benchmark(next.build, next.ratio, d, strip);
        return `<tr><td>${d} m</td><td>${seconds(a)} s</td><td class="${a > b ? 'better' : a < b ? 'worse' : ''}">${seconds(b)} s</td></tr>`;
      }).join('')}</tbody></table>
      <p>Reference run · 0.200 s reaction, shifts at 6,500 RPM.</p>
      <button class="primary" id="fit" ${!preview || car.fitted[preview.slot] === preview.part ? 'disabled' : ''}>${cost ? 'Buy & fit · '+yen(cost) : 'Fit free'}</button>
      <button data-view="garage">Back to garage</button></article></div>`;
}
function crewPanel(s: Save) {
  const job = jobs[selectedJob];
  const switching = s.crewStart !== null && selectedJob !== s.job;
  return `<article class="panel contract"><small>Crew &nbsp; / &nbsp; 1 slot · 8 h cap</small>
    ${s.rin ? `<div class="pair job-list">${(['detail','freight'] as const).map(id => {
      const offer = jobs[id];
      return `<button data-job="${id}" ${active(selectedJob === id)}>
        ${offer.name}<small>${yen(offer.payoutYen)} net / ${offer.cycleMs / 1000} s</small></button>`;
    }).join('')}</div>` : ''}
    <h2>${job.name}</h2>
    <p>${selectedJob === 'detail' ? 'Quick turnaround. Collect after a short race break.' :
      'Longer hauls. Earn 50% more per hour away.'} Orders repeat offline.</p>
    <div class="rate">${yen(job.payoutYen)} <small>net per ${job.cycleMs/1000} s</small></div>
    ${switching ? '<p class="track-tip">Switching pays completed orders. The unfinished order loses its progress.</p>' : ''}
    <progress max="100" id="progress"></progress><p id="return"></p>
    <button class="primary" id="crew-action"></button><button data-view="garage">Back to garage</button>
    </article>`;
}
function updateCrew() {
  if (!save || !save.nori || home.hidden) return;
  const p = production(save, Date.now());
  const job = jobs[save.job];
  const switching = p.running && selectedJob !== save.job;
  const summary = p.clockError ? 'Clock moved back. Restore device time to collect.' :
    `${job.name} · ${p.amountYen / job.payoutYen} orders · ${yen(p.amountYen)} ready${p.full ? ' · 8 h cap reached' : ''}`;
  if (el('bank')) el('bank').textContent = summary;
  if (!el('crew-action')) return;
  (el('progress') as HTMLProgressElement).value = p.percent;
  el('return').textContent = !p.running && !p.clockError ? 'Slot available' : summary +
    (p.full || p.clockError ? '' : ' · Next in '+Math.ceil(p.remainingMs/1000)+' s');
  el('crew-action').textContent = !p.running ? 'Start job' :
    switching ? 'Switch · Collect '+yen(p.amountYen) : 'Collect · '+yen(p.amountYen);
  (el('crew-action') as HTMLButtonElement).disabled = p.clockError || (p.running && !switching && !p.amountYen);
}

function paint() {
  const s = save;
  const slip = s && pending(s);
  el('balance').textContent = s ? yen(s.cash) : 'Test garage';
  home.classList.toggle('industrial', industrial());
  home.innerHTML = `<div class="profiles"><span>${demo ? 'Demo · Separate save' : 'Normal · Test save'}</span>
    <a id="profile-link" href="${demo ? '?' : '?demo=1'}">${demo ? 'Back to normal' : 'Try Ironworks demo'} ››</a></div>` + (failed ? '' : !s ? showroom() : `
    <nav><button data-view="garage" ${active(view === 'garage')}>Garage</button>
    <button data-view="tuning" ${active(view === 'tuning')}>Tuning</button>
    ${s.nori ? `<button data-view="crew" ${active(view === 'crew')}>Crew</button>` : ''}</nav>
    ${slip ? `<div class="due">Run #${slip.id} · ${slip.distance} m · ${seconds(slip.total)} s vs. ${rivals[slip.against].name} ${seconds(slip.rival)} s
      <button data-claim="${slip.id}" class="primary">Collect ${yen(prize(slip))}</button></div>` : ''}
    ${s.crewStart !== null && view !== 'crew' ? '<button data-view="crew" id="bank"></button>' : ''}
    ${view === 'garage' ? garage(s) : view === 'tuning' ? tuning(s) : crewPanel(s)}`) +
    `<div class="footnote"><small>Drag Lab &nbsp; / &nbsp; ${s ? 'Test save · Local only' : 'Isolated test build'}</small>
    ${s || failed ? `<button id="erase">${demo ? 'Restart demo' : 'Reset test save'}</button>` : ''}</div>`;
  updateCrew();
}

export function showGarage() {
  view = 'garage';
  home.hidden = false;
  el('strip').hidden = true;
  el('balance').hidden = false;
  document.querySelector<HTMLElement>('.tools')!.hidden = true;
  paint();
  window.scrollTo(0,0);
}

export function init(openStrip: (distance: Distance, against: RivalId) => void) {
  failed = !attempt(() => {
    save = read(localStorage, profile);
    if (demo && !save) commit(demoStart());
    if (save?.rin && save.last && stripFor(save.last.against) !== 'dockyard') {
      distance = save.last.distance;
      against = save.last.against;
    } else if (demo) enterDistrict(true);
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
      save = null;
      failed = false;
      if (demo) commit(demoStart());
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
        view = d.view as View;
        if (view === 'crew') selectedJob = save.job;
        preview = null;
        window.scrollTo(0,0);
      }
      if (d.district && save.rin) enterDistrict(d.district === 'ironworks');
      if (d.length) {
        distance = Number(d.length) as Distance;
        if (industrial()) against = industrialRival(distance);
      }
      if (d.rival) against = d.rival as RivalId;
      if (d.claim) commit(collect(save, Number(d.claim)));
      if (d.slot) preview = { slot: d.slot as Slot, part: (d.part || undefined) as Part | undefined };
      if (button.id === 'fit' && preview) {
        commit(fit(save, preview.slot, preview.part));
        preview = null;
      }
      if (d.job) selectedJob = d.job as Job;
      if (button.id === 'crew-action') commit(crew(save, Date.now(), selectedJob));
      if (button.id === 'race' && !pending(save)) {
        home.hidden = true;
        el('balance').hidden = true;
        el('strip').hidden = false;
        document.querySelector<HTMLElement>('.tools')!.hidden = false;
        window.scrollTo(0,0);
        return openStrip(distance, against);
      }
      paint();
    });
  };
  setInterval(updateCrew, 500);
  window.addEventListener('pagehide', () => {
    if (save && save.crewStart !== null) attempt(() => commit(save!));
  });
}
