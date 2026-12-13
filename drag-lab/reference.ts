import {prefix} from './scope';
import { parts, slots, type Save } from './game';
import type { Run } from './simulation';

// One manually pinned split per vehicle, strip and distance in this tab.
// These are telemetry only. Never share a key with a wallet or a race receipt.
const key = prefix+'kagehama:drag-lab:reference:v1:' +
  (new URLSearchParams(location.search).get('demo') === '1' ? 'demo' : 'normal');
type Split = {reaction:number; sixty:number; total:number; speed:number; name:string};
function context(s:Save,run:Run) {
  return [s.active,run.strip,run.distance].join('/');
}
function load():Record<string,Split> {
  try {
    const data=JSON.parse(sessionStorage.getItem(key) || '{}');
    if(data && typeof data==='object' && !Array.isArray(data))return data;
  } catch { /* Optional storage may be unavailable. */ }
  return {};
}
export function clearReferences(){
  try {sessionStorage.removeItem(key)} catch { /* No accessible reference. */ }
}
export function reference(s:Save,run:Run){
  const v=load()[context(s,run)];
  if(v && typeof v.name==='string' && [v.reaction,v.sixty,v.total,v.speed].every(n=>Number.isFinite(n)&&n>=0))return v;
}
export function pin(s:Save,run:Run){
  const p=run.player;
  if(run.phase!=='finished'||p.reactionMs===null||p.sixtyMs===null||p.finishMs===null)return false;
  const fitted=s.garage[s.active]!.fitted;
  const name=slots(s.active).flatMap(slot=>{
    const part=fitted[slot];
    return part?[parts[part].name]:[];
  }).join(' / ') || 'Stock';
  const value:Split={reaction:p.reactionMs,sixty:p.sixtyMs-p.reactionMs,total:p.finishMs,speed:p.speed,name};
  try {
    sessionStorage.setItem(key,JSON.stringify({...load(),[context(s,run)]:value}));
    return true;
  } catch {return false}
}
