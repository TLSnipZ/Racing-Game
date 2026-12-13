import { compatible, parts, slots, type Bank, type Equipment, type Save } from './game';

// Keep structurally sound snapshots readable even if a part has gone out of
// the catalogue. Compatibility and ownership are checked again on every use.
export function validPresets(value:unknown){
  if(value===undefined)return true;
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  return Object.entries(value).every(([key,v])=>
    (key==='a'||key==='b') && v && typeof v.name==='string' && v.name.trim() && v.name.length<=28 &&
    v.fitted && typeof v.fitted==='object' && !Array.isArray(v.fitted) &&
    Object.values(v.fitted).every(k=>typeof k==='string'));
}

export function storePreset(s:Save,bank:Bank,label:string):Save{
  const car=s.garage[s.active]!;
  const name=label.trim();
  if(!name||name.length>28)throw Error('Enter a setup name (1–28 characters).');
  const presets={...car.presets,[bank]:{name,fitted:{...car.fitted}}};
  if(!validPresets(presets))throw Error('Invalid setup slot.');
  return {...s,garage:{...s.garage,[s.active]:{...car,presets}}};
}

export function inspectPreset(s:Save,bank:Bank){
  const car=s.garage[s.active]!;
  const preset=car.presets?.[bank];
  if(!preset)throw Error('Empty setup slot.');
  const fitted:Equipment={};
  const problems:string[]=[];
  for(const [slot,k] of Object.entries(preset.fitted)){
    if(!Object.hasOwn(parts,k)){problems.push('Unknown part: '+k);continue}
    const part=parts[k];
    if(part.slot!==slot||!slots(s.active).includes(part.slot)||!compatible(s.active,k)){
      problems.push('Incompatible: '+part.name+' / '+slot);
    }else if(!car.owned.includes(k)){
      problems.push('Missing: '+part.name);
    }else fitted[part.slot]=k;
  }
  if(problems.length)throw Error(problems.join(' · '));
  const changes=slots(s.active).filter(slot=>car.fitted[slot]!==fitted[slot]);
  return {name:preset.name,fitted,changes};
}

export function applyPreset(s:Save,bank:Bank):Save{
  const {fitted}=inspectPreset(s,bank);
  return {...s,garage:{...s.garage,[s.active]:{...s.garage[s.active]!,fitted}}};
}
