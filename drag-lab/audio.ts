import { rpm, type Run } from './simulation';

// Synthesized locally. No samples, downloads or clock feedback to the race.
function synth(ctx: AudioContext) {
  function voice(type: OscillatorType) {
    const tone = ctx.createOscillator();
    const level = ctx.createGain();
    level.gain.value = 0;
    tone.type = type;
    tone.connect(level).connect(ctx.destination);
    tone.start();
    return { tone, level };
  }
  const crank = voice('triangle');
  const exhaust = voice('sawtooth');
  const hiss = ctx.createBufferSource();
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i=0; i<channel.length; i++) channel[i] = Math.random()*2-1;
  hiss.buffer = buffer;
  hiss.loop = true;
  const filter = ctx.createBiquadFilter();
  const road = ctx.createGain();
  road.gain.value = 0;
  filter.type = 'bandpass';
  hiss.connect(filter).connect(road).connect(ctx.destination);
  hiss.start();
  let gear = 1;
  return (run: Run, coast: number) => {
    const car = run.player;
    const t = ctx.currentTime;
    const moving = run.phase === 'racing' || run.phase === 'finished';
    const load = moving && car.finishMs === null && run.sinceGreen >= car.shiftUntil;
    const fade = run.active ? 1 : run.phase === 'finished' ? 1 - coast : 0;
    const speed = moving ? car.speed / 50 * fade : 0;
    const hz = Math.max(34, rpm(car) / 30 * fade);
    crank.tone.frequency.setTargetAtTime(hz, t, .025);
    exhaust.tone.frequency.setTargetAtTime(hz*2.013, t, .035);
    crank.level.gain.setTargetAtTime((load ? .092 : .039)*fade, t, .018);
    exhaust.level.gain.setTargetAtTime((load ? .027 : .006)*fade, t, .022);
    filter.frequency.setTargetAtTime(360 + speed*1450,t,.045);
    road.gain.setTargetAtTime(.083*speed,t,.045);
    if (moving && car.gear > gear) {
      const hit = ctx.createOscillator();
      const gain = ctx.createGain();
      hit.frequency.setValueAtTime(260,t);
      hit.frequency.exponentialRampToValueAtTime(58,t+.095);
      gain.gain.setValueAtTime(.16,t);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
      hit.connect(gain).connect(ctx.destination);
      hit.start();
      hit.stop(t+.15);
    }
    gear = car.gear;
  };
}

export function createAudio(button: HTMLElement) {
  let context: AudioContext | undefined;
  let mix: ReturnType<typeof synth> | undefined;
  function mute() {
    button.setAttribute('aria-pressed','false');
    void context?.close();
    context = undefined;
    mix = undefined;
  }
  button.onclick = () => {
    if (context) return mute();
    try {
      const active = context = new AudioContext();
      mix = synth(active);
      button.setAttribute('aria-pressed','true');
      active.resume().catch(() => { if (context === active) mute(); });
    } catch {
      mute();
      button.title = 'Audio unavailable';
    }
  };
  return (run: Run, coast: number) => mix?.(run,coast);
}
