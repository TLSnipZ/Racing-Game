import { createScene } from './scene';
import { DISTANCE, GREEN_MS, PLAYER, RIVAL, Run, SHIFT_MAX, SHIFT_MIN, TOP_GEAR, rpm } from './simulation';

const el = (id: string) => document.getElementById(id)!;
function label(id: string, value: string) {
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
}

const draw = createScene(document.querySelector('canvas')!);
const seconds = (ms: number) => (ms / 1000).toFixed(3);
const kmh = (speed: number) => Math.round(speed * 3.6);
let run = new Run();
let frame = 0;
let engine: OscillatorNode | undefined;
let audio: AudioContext | undefined;
let gain: GainNode | undefined;

el('sound').onclick = () => {
  if (!audio) {
    audio = new AudioContext();
    engine = audio.createOscillator();
    gain = audio.createGain();
    gain.gain.value = 0;
    engine.type = 'triangle';
    engine.connect(gain).connect(audio.destination);
    engine.start();
  }
  const enabled = el('sound').getAttribute('aria-pressed') !== 'true';
  el('sound').setAttribute('aria-pressed', String(enabled));
  if (enabled) void audio.resume();
  else void audio.suspend();
  render();
};

function timeSlip() {
  const { player, rival } = run;
  const delta = player.finishMs! - rival.finishMs!;
  el('verdict').textContent = delta === 0 ? 'Dead heat' : delta < 0 ? 'You win' : 'Nori wins';
  el('margin').textContent = `Gap ${seconds(Math.abs(delta))} s · Total includes reaction`;
  const rows = [
    ['Reaction', player.reactionMs!, rival.reactionMs!],
    ['201 m', player.halfMs! - player.reactionMs!, rival.halfMs! - rival.reactionMs!],
    ['402 m ET', player.finishMs! - player.reactionMs!, rival.finishMs! - rival.reactionMs!],
    ['Trap speed', player.speed, rival.speed],
    ['Total', player.finishMs!, rival.finishMs!],
  ] as const;
  el('splits').innerHTML = rows.map(([label, a, b]) => {
    const format = (n: number) => label === 'Trap speed' ? kmh(n) + ' km/h' : seconds(n) + ' s';
    return `<tr><td>${label}</td><td>${format(a)}</td><td>${format(b)}</td></tr>`;
  }).join('');
  el('grades').textContent = 'Your shifts · ' + (player.shifts.join(' / ') || 'None');
}

label('starter', PLAYER.vehicleName);
label('opponent', RIVAL.vehicleName);
el('fill').parentElement!.style.setProperty('--low', SHIFT_MIN / 80 + '%');
el('fill').parentElement!.style.setProperty('--high', SHIFT_MAX / 80 + '%');

function render() {
  draw(run);
  const { phase, player, rival, sinceGreen } = run;
  const revs = rpm(player);
  const staged = phase === 'staged';
  const racing = phase === 'racing';
  const finished = phase === 'finished';
  const green = staged && sinceGreen >= 0;
  const shifting = sinceGreen < player.shiftUntil && racing;
  const canShift = racing && !shifting && player.gear < TOP_GEAR && player.finishMs === null;
  const perfect = canShift && revs >= SHIFT_MIN && revs <= SHIFT_MAX;
  const grade = player.shifts.at(-1);
  const feedback = racing && grade && sinceGreen < player.shiftUntil + 450 ? grade : '';
  const call = {
    ready: '', staged: green ? 'Launch!' : 'Get ready',
    racing: player.finishMs !== null ? 'Finish!' : perfect ? 'Shift!' : feedback,
    finished: '', foul: 'False start', missed: 'Missed start', interrupted: 'Run interrupted',
  }[phase];
  el('signal').hidden = !call;
  el('signal').classList.toggle('go', green || perfect || call === 'Perfect');
  el('lights').hidden = !staged;
  Array.from(el('lights').children).forEach((lamp, i) => lamp.classList.toggle('on', run.elapsed >= i * GREEN_MS / 3));
  label('call', call);
  if (finished && el('result').hidden) timeSlip();
  el('result').hidden = !finished;

  label('clock', seconds(player.finishMs ?? Math.max(0, sinceGreen)));
  label('distance', String(Math.floor(player.distance)));
  label('speed', String(kmh(player.speed)));
  label('gear', String(player.gear));
  label('rpm', String(revs));
  el('fill').style.setProperty('--empty', 100 - revs / 80 + '%');
  el('player').style.width = player.distance / DISTANCE * 100 + '%';
  el('rival').style.width = rival.distance / DISTANCE * 100 + '%';
  label('feedback', player.gear === TOP_GEAR ? 'Top gear' : perfect ? 'Shift now' :
    canShift && revs > SHIFT_MAX ? 'Late · Shift now' : feedback || 'Shift in green');
  el('action').classList.toggle('green', green || perfect);
  label('verb', phase === 'ready' ? 'Start run' : staged ? (green ? 'Launch' : 'Wait') :
    racing ? (player.finishMs !== null ? 'Finish' : shifting ? 'Shifting' : canShift ? 'Shift up' : 'Top gear') : 'Rematch');
  label('hint', {
    ready: 'Start the countdown, launch on green, then shift in the green zone.',
    staged: green ? 'Launch now!' : 'Wait for three green lights. An early launch ends the run.',
    racing: 'Full throttle is automatic. Shift up between 6,100 and 6,800 RPM.',
    finished: 'Rematch starts a fresh countdown against Nori.',
    interrupted: 'The run stopped while you were away. Rematch to try again.',
    foul: 'You launched too early. Wait for all three lights to turn green.',
    missed: 'Launch within four seconds of the green lights.',
  }[phase]);

  if (audio && engine && gain) {
    engine.frequency.setTargetAtTime(revs / 30, audio.currentTime, 0.04);
    gain.gain.setTargetAtTime(run.active ? 0.07 : 0, audio.currentTime, 0.02);
  }
  cancelAnimationFrame(frame);
  if (run.active) frame = requestAnimationFrame(() => {
    run.advance(performance.now());
    render();
  });
}

function reset() {
  run = new Run();
  render();
}
function action() {
  if (!run.active) run = new Run();
  run.press(performance.now());
  render();
}
function interrupt() {
  run.interrupt();
  render();
}

el('reset').onclick = reset;
el('action').onpointerdown = event => {
  if (event.isPrimary && event.button === 0) action();
};
// Keyboard activation via Enter and assistive technologies have no pointerdown.
el('action').onclick = event => { if (!event.detail) action(); };
window.addEventListener('keydown', event => {
  if (event.code === 'Enter' && event.repeat) event.preventDefault();
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Space' || event.code === 'KeyR') {
    event.preventDefault();
    if (!event.repeat) (event.code === 'Space' ? action : reset)();
  }
});
window.addEventListener('blur', interrupt);
window.addEventListener('pagehide', interrupt);
document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
new ResizeObserver(render).observe(document.querySelector('canvas')!);
render();
