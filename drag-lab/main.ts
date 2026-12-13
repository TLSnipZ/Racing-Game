import {pin, reference} from './reference';
import { landscapeReady } from './tracks';
import { createScene } from './scene';
import { createAudio } from './audio';
import { closeRace, shot } from './presentation';
import { GREEN_MS, Run, SHIFT_MAX, SHIFT_MIN, TOP_GEAR, rpm, type Distance } from './simulation';
import { ready } from './sprites';
import { courses, stripFor, makeRun, makePractice, models, pending, prize, rivals, type RivalId } from './game';
import { claim, current, el, init, record, seconds, showGarage, yen } from './lab';

let length: Distance = 402;
let against: RivalId = 'nori';
let runId = 0;
let saved = false;
let practice = false;
const onStrip = () => !el('strip').hidden;
function label(id: string, value: string) {
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
}

const draw = createScene(document.querySelector('canvas')!);
const sound = createAudio(el('sound'));
const kmh = (speed: number) => Math.round(speed * 3.6);
let run = new Run();
let frame = 0;
let outro: ReturnType<typeof closeRace>;
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = preference.matches;
function motion(value:boolean) {
  reduced = value;
  el('motion').setAttribute('aria-pressed',String(value));
  el('motion').title = value ? 'Reduced motion · enable full motion' : 'Reduce motion';
  el('strip').classList.toggle('reduced', value);
  render();
}
el('motion').onclick = () => motion(!reduced);
preference.onchange = event => motion(event.matches);
motion(reduced);

function timeSlip() {
  const { player, rival } = run;
  const delta = player.finishMs! - rival.finishMs!;
  el('result').dataset.outcome = delta === 0 ? 'tie' : delta < 0 ? 'win' : 'loss';
  label('verdict', delta === 0 ? 'Dead heat' : delta < 0 ? 'You win' : rivals[against].name + ' wins');
  label('total',seconds(player.finishMs!));
  label('margin-label',delta === 0 ? 'Gap' : delta < 0 ? 'Ahead by' : 'Behind by');
  label('margin',seconds(Math.abs(delta)));
  if(practice) label('margin-label',(delta<0?'Ahead of ':delta>0?'Behind ':'Tied · ')+rivals[against].name);
  const ref = practice ? reference(current(),run) : undefined;
  el('baseline').hidden = !practice;
  label('ref-name',ref ? 'Ref · '+ref.name : 'Compare on this strip · This tab');
  label('pin',ref?'Replace reference':'Save reference');
  (el('pin') as HTMLButtonElement).disabled=false;
  document.querySelector('th.nori')!.textContent=ref?'Reference':rivals[against].name;
  const rows = [
    ['Reaction', player.reactionMs!, ref?.reaction ?? rival.reactionMs!],
    ['60 ft', player.sixtyMs! - player.reactionMs!, ref?.sixty ?? rival.sixtyMs! - rival.reactionMs!],
    ['Trap speed', player.speed, ref?.speed ?? rival.speed],
    ['Total', player.finishMs!, ref?.total ?? rival.finishMs!],
  ] as const;
  el('splits').innerHTML = rows.map(([label, a, b]) => {
    const format = (n: number) => label === 'Trap speed' ? kmh(n) + ' km/h' : seconds(n) + ' s';
    return `<tr><td>${label}</td><td>${format(a)}</td><td>${format(b)}</td></tr>`;
  }).join('');
  const lost = player.reactionMs! - rival.reactionMs!;
  label('hint', delta > 0 && lost > delta ? 'Lost at the start · your run was quicker after launch.' :
    'Total includes reaction · 60 ft measured from launch.');
}

// Only the input / simulation loop may close a run. Repainting, skipping,
// resizing and losing focus never write a result or claim it.
function tick(now: number, press = false) {
  if (press) run.press(now);
  else run.advance(now);
  if (run.player.finishMs !== null && !outro) {
    outro = closeRace(run,now);
    if (outro) {
      saved = !practice && record(run, runId);
      timeSlip();
    }
  }
  render();
}

el('fill').parentElement!.parentElement!.style.setProperty('--low', SHIFT_MIN / 80 + '%');
el('fill').parentElement!.parentElement!.style.setProperty('--high', SHIFT_MAX / 80 + '%');

function render() {
  if (!onStrip()) return;
  const view = shot(run,outro,performance.now());
  draw(run, current().active, rivals[against].catalogId, view, reduced);
  const { phase, player, sinceGreen } = run;
  const revs = rpm(player);
  const gap = view.player - view.rival;
  label('lead', Math.abs(gap)<.05 ? 'EVEN' : (gap>0 ? '+' : '−')+Math.abs(gap).toFixed(1)+' m');
  const staged = phase === 'staged';
  const racing = phase === 'racing';
  const green = staged && sinceGreen >= 0;
  const shifting = sinceGreen < player.shiftUntil && racing;
  const canShift = racing && !shifting && player.gear < TOP_GEAR && player.finishMs === null;
  const perfect = canShift && revs >= SHIFT_MIN && revs <= SHIFT_MAX;
  const grade = player.shifts.at(-1);
  const feedback = racing && grade && sinceGreen < player.shiftUntil + 450 ? grade : '';
  const call = {
    ready: '', staged: green ? 'Launch!' : 'Get ready',
    racing: perfect ? 'Shift!' : feedback,
    finished: '', foul: 'False start', missed: 'Missed start', interrupted: 'Run interrupted',
  }[phase];
  el('signal').hidden = !call;
  if (el('signal').dataset.cue !== call) el('signal').dataset.cue = call;
  el('signal').classList.toggle('go', green || perfect || call === 'Perfect');
  el('lights').hidden = !staged;
  Array.from(el('lights').children).forEach((lamp, i) => lamp.classList.toggle('on', run.elapsed >= i * GREEN_MS / 3));
  label('call', call);
  const due = pending(current());
  const showResult = view.result && el('result').hidden;
  el('result').hidden = !view.result;
  el('strip').classList.toggle('finished',view.result);
  el('skip').hidden = !view.rolling;
  el('reset').hidden = !!outro;
  const container = view.result ? '.dash' : '.tools';
  if (!el('leave').parentElement!.matches(container)) {
    document.querySelector(container)!.prepend(el('leave'));
  }
  el('rematch').hidden = !due;
  if (showResult && due) el('rematch').focus({preventScroll:true});
  el('paid').hidden = !view.result || !!due || (!saved && !practice);
  if (practice) label('paid','Training · No rewards');
  if (view.result && saved) label('paid','Paid  ' + yen(prize(current().last!)));
  label('clock', seconds(player.finishMs ?? Math.max(0, sinceGreen)));
  label('distance', String(Math.floor(player.distance)));
  label('speed', String(kmh(player.speed)));
  label('gear', String(player.gear));
  label('rpm', String(revs));
  el('fill').style.setProperty('--empty', 100 - revs / 80 + '%');
  el('player').style.width = player.distance / length * 100 + '%';
  el('rival').style.width = Math.min(1,view.rival / length) * 100 + '%';
  if (el('feedback').dataset.grade !== feedback) el('feedback').dataset.grade = feedback;
  if (el('strip').dataset.ready !== String(perfect)) el('strip').dataset.ready = String(perfect);
  label('feedback', outro ? 'Finished' : player.gear === TOP_GEAR ? 'Top gear' : perfect ? '↑ Shift now' :
    canShift && revs > SHIFT_MAX ? 'Late · Shift now' : feedback || 'Shift 6,100–6,800');
  el('action').classList.toggle('green', green || perfect);
  el('action').classList.toggle('claim',view.result && !!due);
  label('verb', outro && !view.result ? 'Result' : due ? 'Collect ' + yen(prize(due)) :
    phase === 'ready' ? 'Start run' : staged ? (green ? 'Launch' : 'Wait') :
    racing ? (shifting ? 'Shifting' : canShift ? 'Shift up' : 'Top gear') : 'Rematch');
  if (!outro) label('hint', {
    ready: 'Start the countdown, launch on green, then shift when the arrow appears.',
    staged: green ? 'Launch now!' : 'Wait for three green lights. An early launch ends the run.',
    racing: 'Full throttle is automatic. Shift up between 6,100 and 6,800 RPM.',
    finished: '',
    interrupted: 'The run stopped while you were away. Rematch to try again.',
    foul: 'You launched too early. Wait for all three lights to turn green.',
    missed: 'Launch within four seconds of the green lights.',
  }[phase]);
  sound(run,view.coast);
  cancelAnimationFrame(frame);
  if (run.active) frame = requestAnimationFrame(() => tick(performance.now()));
  else if (view.rolling) frame = requestAnimationFrame(render);
}

function newRun() {
  const s = current();
  runId = (s.last?.id ?? 0) + 1;
  saved = false;
  outro = undefined;
  run = (practice ? makePractice : makeRun)(s, length, against);
}
function reset() {
  if (pending(current())) return;
  newRun();
  render();
}
function skip() {
  if (outro) {
    outro.skipped = true;
    render();
  }
}
function settle() {
  const due = pending(current());
  return !due || claim(due.id);
}
function rematch() {
  if (!settle()) return;
  newRun();
  tick(performance.now(),true);
  el('action').focus({preventScroll:true});
}
function action() {
  if (outro && el('result').hidden) return skip();
  if (pending(current())) {
    if (settle()) {
      render();
      el('action').focus({preventScroll:true});
    }
    return;
  }
  if (!run.active) return rematch();
  tick(performance.now(),true);
}
function interrupt() {
  if (!onStrip()) return;
  run.interrupt();
  if (outro) skip();
  else render();
}
function leave() {
  if (!settle()) return;
  interrupt();
  showGarage();
}

el('reset').onclick = reset;
el('skip').onclick = skip;
el('rematch').onclick = rematch;

el('action').onpointerdown = event => {
  if (event.isPrimary && event.button === 0) action();
};
el('action').onclick = event => { if (!event.detail) action(); };
window.addEventListener('keydown', event => {
  if (!onStrip() || event.target===el('pin')) return;
  if (event.code === 'Enter' && event.repeat) event.preventDefault();
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const handler = event.code === 'Escape' ? skip : event.code === 'Space' ? action :
    event.code === 'KeyR' ? (outro ? rematch : reset) : event.code === 'KeyG' && outro ? leave : null;
  if (handler) {
    event.preventDefault();
    if (!event.repeat) handler();
  }
});
window.addEventListener('blur', interrupt);
window.addEventListener('pagehide', interrupt);
document.addEventListener('freeze', interrupt);
document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
el('leave').onclick = leave;
el('pin').onclick = () => {
  if(!practice || !outro || !onStrip())return;
  if(!pin(current(),run))return label('ref-name','Unable to store this reference.');
  timeSlip();
  label('pin','Saved ✓');
  (el('pin') as HTMLButtonElement).disabled=true;
  el('action').focus({preventScroll:true});
};
new ResizeObserver(render).observe(document.querySelector('canvas')!);
Promise.all([ready,landscapeReady]).then(render);
init((distance, rival, free) => {
  practice = free;
  label('session',free ? 'Training' : 'Rival run');
  document.querySelector('.official')!.textContent=free ? '/ Training' : '/ Official result';
  length = distance;
  against = rival;
  const course = courses[stripFor(rival)];
  document.querySelectorAll('.course').forEach(node => node.textContent = course.name);
  document.querySelector('canvas')!.ariaLabel = course.name + ' · ' + distance + ' m · ' + course.note;
  document.querySelectorAll('.length').forEach(node => node.textContent = String(distance));
  label('starter', models[current().active].name);
  label('opponent', rivals[rival].vehicleName);
  label('driver', rivals[rival].name);
  document.querySelector('th.nori')!.textContent = rivals[rival].name;
  reset();
  el('action').focus({preventScroll:true});
});
