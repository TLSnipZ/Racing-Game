import {prefix} from './scope';
import {validPresets} from './presets';
import {validDress} from './custom';
import { carIds } from './cars';
import { eligible, inherited, compatible, options, slots, type Save } from './game';
import { isEmpireTime } from '../src/domain/empireProduction';

export const LEGACY = prefix+'kagehama:drag-lab:v1';
export const KEY = prefix+'kagehama:drag-lab:v3';
export const DEMO = prefix+'kagehama:drag-lab:demo:v3';
type Profile = typeof KEY | typeof DEMO;
const invalid = 'Unrecognized lab save. Reset this profile to start over.';
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
function valid(s: Save) {
  if (!s || s.version !== 2 || !carIds.includes(s.active) || !s.garage?.[s.active] ||
      !natural(s.cash) || !isEmpireTime(s.seen) || typeof s.nori !== 'boolean' || typeof s.rin !== 'boolean' ||
      typeof s.mei !== 'boolean' || typeof s.kai !== 'boolean' || ((s.mei || s.kai) && !s.rin) ||
      !['detail','freight'].includes(s.job) || (s.job === 'freight' && !s.rin) || (s.rin && !s.nori) ||
      (s.crewStart !== null && (!s.nori || !isEmpireTime(s.crewStart) || s.crewStart > s.seen))) return false;
  const a=s.assignment;
  if(a!==undefined && (!a || s.crewStart===null || !carIds.includes(a.car)||!s.garage[a.car]||
    !natural(a.score)||a.score>500||!natural(a.legacyCycles)||a.legacyCycles>(s.job==='detail'?960:240)))return false;
  const slip = s.last;
  if (slip !== null && (!slip || !natural(slip.id) || !carIds.includes(slip.car) || !s.garage[slip.car] ||
      ![201,402].includes(slip.distance) || !eligible(s, slip.distance, slip.against) ||
      !natural(slip.total) || !natural(slip.rival) || typeof slip.claimed !== 'boolean')) return false;
  return Object.keys(s.garage).every(key => {
    const id = carIds.find(id => id === key);
    if (!id) return false;
    const car = s.garage[id]!;
    return validPresets(car.presets) && (car.dress===undefined||validDress(car.dress)) && Array.isArray(car.owned) && car.owned.every(p => compatible(id,p) && slots(id).some(slot => options(slot).includes(p))) &&
      Object.entries(car.fitted).every(([key, p]) => car.owned.includes(p) &&
        slots(id).some(slot => slot === key && options(slot).includes(p)));
  });
}

function parse(raw: string, legacy: boolean): Save {
  try {
    let s = JSON.parse(raw);
    if (legacy) {
      if (s.version !== 1 || (s.last && !['nori','rin'].includes(s.last.against))) throw new Error(invalid);
      s = { ...s, version: 2, job: 'detail', mei: false, kai: false };
    }
    if (valid(s)) return s;
  } catch { /* Leave corrupt or newer data untouched. */ }
  throw new Error(invalid);
}

// New storage generation, backward-compatible payload. Copy only the matching
// profile. Rollback continues on its untouched pre-upgrade key.
const previousKey=(key:Profile)=>key.replace(/:v3$/,':v2');
export function read(storage:Storage,key:Profile=KEY):Save|null {
  const raw=storage.getItem(key);
  if(raw==='null')return null;
  if(raw!==null)return parse(raw,false);
  const v2=storage.getItem(previousKey(key));
  const old=v2??(key===KEY?storage.getItem(LEGACY):null);
  if(old===null||old==='null')return null;
  const migrated=parse(old,v2===null);
  if(migrated.crewStart!==null&&!migrated.assignment)migrated.assignment=inherited(migrated);
  storage.setItem(key,JSON.stringify(migrated));
  return migrated;
}
export function clearProfile(storage:Storage,key:Profile){
  if(storage.getItem(previousKey(key))!==null||(key===KEY&&storage.getItem(LEGACY)!==null))storage.setItem(key,'null');
  else storage.removeItem(key);
}

// Commit wallet and receipt/crew anchor together. Refuse stale tabs.
export function write(storage: Storage, previous: Save | null, next: Save, now: number, key: Profile = KEY): Save {
  const raw = storage.getItem(key);
  if ((raw === 'null' ? null : raw) !== (previous && JSON.stringify(previous))) throw new Error('Lab save changed. Reload this tab.');
  const updated = { ...next, seen: isEmpireTime(now) ? Math.max(now, next.seen) : next.seen };
  if (!valid(updated)) throw new Error(invalid);
  storage.setItem(key, JSON.stringify(updated));
  return updated;
}
