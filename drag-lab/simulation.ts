import type { RaceBuild, Rival } from '../src/domain/racingTypes';

// Stock snapshots checked against the game by the contract test. No runtime game imports.
export const PLAYER: Rival = {
  name: 'You', vehicleName: 'Akari RZ-T', catalogId: 'rz-t',
  build: { powerPs: 155, weightKg: 1180, grip: 51, handling: 52, braking: 49,
    reliability: 68, engineCondition: 57, transmissionCondition: 56 },
};
export const RIVAL: Rival = {
  name: 'Nori', vehicleName: 'Hoshino Tora 85', catalogId: 'tora-85',
  build: { powerPs: 120, weightKg: 980, grip: 50, handling: 64, braking: 48,
    reliability: 76, engineCondition: 80, transmissionCondition: 80 },
};

export const DISTANCE = 402;
export const GREEN_MS = 2400;
export const SHIFT_MIN = 6100;
export const SHIFT_MAX = 6800;
const LIMIT = 7200;
export const STEP_MS = 5;
const GEAR_LIMITS = [52, 86, 119, 157, 202]; // km/h at the limiter
export const TOP_GEAR = GEAR_LIMITS.length;
type Phase = 'ready' | 'staged' | 'racing' | 'finished' | 'foul' | 'missed' | 'interrupted';

export type Ratio = 'stock' | 'close' | 'short' | 'long';
export type Distance = 201 | 402;
export type Strip = 'dockyard' | 'foundry' | 'mill';

// Loose surface at the foundry. Identical limit for both lanes. The mill
// straight and the original dockyard use DRAG-002's normal asphalt.
function tractionLimit(grip: number, strip: Strip) {
  const dry = 3.2 + grip * 0.045;
  return strip === 'foundry' ? dry * 0.65 + (grip - 50) * 0.02 : dry;
}

const gearsets={cluster:[52,77,101,130,165],drag:[61,108,159,201,246]};
export type DriveBuild = RaceBuild & {box?:keyof typeof gearsets;large?:boolean};
function lane(ratio: Ratio = 'stock',box?:DriveBuild['box']) {
  return {
    ratio, box, distance: 0, speed: 0, gear: 1, shiftUntil: 0,
    shifts: [] as ('Early' | 'Perfect' | 'Late')[],
    reactionMs: null as number | null, sixtyMs: null as number | null, halfMs: null as number | null, finishMs: null as number | null,
  };
}
export type Lane = ReturnType<typeof lane>;

function gearLimit(car: Lane) {
  const scale = car.ratio === 'close' ? .94 : car.ratio === 'short' ? 0.87 : car.ratio === 'long' ? 1.15 : 1;
  return (car.box?gearsets[car.box]:GEAR_LIMITS)[car.gear - 1] * scale;
}

export function rpm(car: Lane) {
  return Math.max(1000, Math.round(car.speed * 3.6 / gearLimit(car) * LIMIT));
}

function shift(car: Lane, ms: number) {
  if (car.gear === TOP_GEAR || ms < car.shiftUntil || car.finishMs !== null) return;
  const revs = rpm(car);
  const grade = revs < SHIFT_MIN ? 'Early' : revs > SHIFT_MAX ? 'Late' : 'Perfect';
  car.shifts.push(grade);
  car.gear++;
  car.shiftUntil = ms + (grade === 'Perfect' ? 120 : 380);
}

// Arcade model. Each step covers [ms, ms + STEP_MS) relative to green.
// Limit wheel force by traction, available power, then the current gear's redline.
function drive(car: Lane, build: DriveBuild, ms: number, distance: Distance, strip: Strip) {
  if (car.reactionMs === null || car.finishMs !== null) return;
  const dt = STEP_MS / 1000;
  const traction = tractionLimit(build.grip, strip);
  const watts = 735.5 * build.powerPs * 0.85 * (0.8 + build.engineCondition * 0.002)
    * (0.8 + build.transmissionCondition * 0.002);
  const band = Math.min(1, Math.max(car.gear === 1 ? 0.8 : 0.35, rpm(car) / 4800));
  // Prototype final drives. Short trades top-end pull for wheel torque.
  const high = Math.max(0, Math.min(1, (car.speed - 24) / 8));
  const gearing = car.ratio === 'close' ? 1.06 - .18 * high : car.ratio === 'short' ? 1.13 - 0.42 * high : car.ratio === 'long' ? 0.97 + 0.12 * high : 1;
  // The larger turbine reaches full boost at 5200 RPM. At the launch,
  // excess wheel force beyond tire capacity can push the tire past peak grip.
  const spool = build.large ? Math.max(0,Math.min(1,(rpm(car)-2800)/2400)) : 1;
  const power = build.large ? watts*(.61+.39*spool) : watts;
  const demand = power * band * gearing / (build.weightKg * Math.max(1, car.speed));
  const spin = build.large && car.gear===1 ? spool*Math.max(0,demand/traction-1) : 0;
  const pull = ms < car.shiftUntil ? 0 : Math.min(traction*(1-Math.min(.22,.24*spin)), demand);
  const drag = 0.12 + 0.38 * car.speed ** 2 / build.weightKg;
  const top = gearLimit(car) / 3.6;
  car.speed = Math.max(0, Math.min(top, car.speed + (pull - drag) * dt));
  car.distance = Math.min(distance, car.distance + car.speed * dt);
  // Telemetry only. Like the half split, timestamp the first completed step.
  if (car.sixtyMs === null && car.distance >= 18.288) car.sixtyMs = ms + STEP_MS;
  if (car.halfMs === null && car.distance >= distance / 2) car.halfMs = ms + STEP_MS;
  if (car.distance === distance) car.finishMs = ms + STEP_MS;
}

export class Run {
  phase: Phase = 'ready';
  player: Lane;
  readonly distance: Distance;
  readonly strip: Strip;
  private readonly build: DriveBuild;
  private readonly opponent: RaceBuild;

  constructor(distance: Distance = DISTANCE, build: DriveBuild = PLAYER.build, ratio: Ratio = 'stock', opponent = RIVAL.build, strip: Strip = 'dockyard') {
    this.strip = strip;
    this.distance = distance;
    this.build = { ...build };
    this.opponent = { ...opponent };
    this.player = lane(ratio,build.box);
  }

  rival = lane();
  elapsed = 0;
  private start = 0;
  private last = 0;

  get active() { return this.phase === 'staged' || this.phase === 'racing'; }
  get sinceGreen() { return this.elapsed - GREEN_MS; }

  interrupt() {
    if (this.active) this.phase = 'interrupted';
  }

  // Frames and input edges share one monotonic clock. Never discard fractional
  // frame time or fast-forward a suspended tab through the finish.
  advance(now: number) {
    if (!this.active || now < this.last) return;
    if (now - this.last > 1000) return this.interrupt();
    this.last = now;
    const target = now - this.start;
    while (this.active && this.elapsed + STEP_MS <= target) {
      const ms = this.sinceGreen;
      if (ms >= 0) {
        if (ms === 480) this.rival.reactionMs = ms;
        if (rpm(this.rival) >= 6500) shift(this.rival, ms);
        drive(this.rival, this.opponent, ms, this.distance, this.strip);
        drive(this.player, this.build, ms, this.distance, this.strip);
      }
      this.elapsed += STEP_MS;
      if (this.sinceGreen >= 4000 && this.phase === 'staged') this.phase = 'missed';
      if (this.player.finishMs !== null && this.rival.finishMs !== null) this.phase = 'finished';
    }
  }

  press(now: number) {
    if (this.phase === 'ready') {
      this.phase = 'staged';
      this.start = this.last = now;
      return;
    }
    this.advance(now);
    if (this.phase === 'staged') {
      if (this.sinceGreen < 0) {
        this.phase = 'foul';
        return;
      }
      this.phase = 'racing';
      this.player.reactionMs = this.sinceGreen;
    } else if (this.phase === 'racing') {
      shift(this.player, this.sinceGreen);
    }
  }
}

// Same simulation as the strip. A consistent benchmark, never a playable result.
export function benchmark(build: DriveBuild, ratio: Ratio, distance: Distance, strip: Strip = 'dockyard') {
  const run = new Run(distance, build, ratio, RIVAL.build, strip);
  run.press(0);
  for (let t = STEP_MS; t <= 40000; t += STEP_MS) {
    run.advance(t);
    if (t === GREEN_MS + 200 || (run.phase === 'racing' && rpm(run.player) >= 6500 && run.player.gear < TOP_GEAR)) run.press(t);
    if (run.player.finishMs !== null) return run.player.finishMs;
  }
  throw new Error('Unreachable strip finish');
}
