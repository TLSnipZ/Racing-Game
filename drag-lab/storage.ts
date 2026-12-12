import { carIds } from './cars';
import { options, slots, type Save } from './game';
import { isEmpireTime } from '../src/domain/empireProduction';

export const KEY = 'kagehama:drag-lab:v1';
const invalid = 'Unrecognized lab save. Reset the test save to start over.';
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
function valid(s: Save) {
  if (!s || s.version !== 1 || !carIds.includes(s.active) || !s.garage?.[s.active] ||
      !natural(s.cash) || !isEmpireTime(s.seen) || typeof s.nori !== 'boolean' || typeof s.rin !== 'boolean' ||
      (s.rin && !s.nori) || (s.crewStart !== null && (!s.nori || !isEmpireTime(s.crewStart) || s.crewStart > s.seen))) return false;
  const slip = s.last;
  if (slip !== null && (!slip || !natural(slip.id) || !carIds.includes(slip.car) || !s.garage[slip.car] ||
      ![201,402].includes(slip.distance) || !['nori','rin'].includes(slip.against) ||
      !natural(slip.total) || !natural(slip.rival) || typeof slip.claimed !== 'boolean')) return false;
  return Object.keys(s.garage).every(key => {
    const id = carIds.find(id => id === key);
    if (!id) return false;
    const car = s.garage[id]!;
    return Array.isArray(car.owned) && car.owned.every(p => slots(id).some(slot => options(slot).includes(p))) &&
      Object.entries(car.fitted).every(([key, p]) => car.owned.includes(p) &&
        slots(id).some(slot => slot === key && options(slot).includes(p)));
  });
}

export function read(storage: Storage): Save | null {
  const raw = storage.getItem(KEY);
  if (raw === null) return null;
  try {
    const s = JSON.parse(raw);
    if (valid(s)) return s;
  } catch { /* Leave corrupt or newer data untouched. */ }
  throw new Error(invalid);
}

// Commit the wallet and its receipt/crew anchor in one storage write.
// A stale tab must reload before it can apply changes.
export function write(storage: Storage, previous: Save | null, next: Save, now: number): Save {
  if (storage.getItem(KEY) !== (previous && JSON.stringify(previous))) throw new Error('Lab save changed. Reload this tab.');
  const updated = { ...next, seen: isEmpireTime(now) ? Math.max(now, next.seen) : next.seen };
  if (!valid(updated)) throw new Error(invalid);
  storage.setItem(KEY, JSON.stringify(updated));
  return updated;
}
