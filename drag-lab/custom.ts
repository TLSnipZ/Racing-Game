import type { CarId } from './cars';
import type { Save } from './game';
export const prices={paint:2500,rims:3500,low:1000,kit:3000,signature:0};
export type Mod=keyof typeof prices;
export type Dress={owned:Mod[], fitted:Mod[]};
export const mods=Object.keys(prices) as Mod[];
export const empty:Dress={owned:[],fitted:[]};
export function validDress(d:Dress){
  const valid=(a:Mod[])=>Array.isArray(a)&&a.every(x=>mods.includes(x))&&new Set(a).size===a.length;
  return !!d&&valid(d.owned)&&valid(d.fitted)&&d.fitted.every(x=>d.owned.includes(x));
}
export function cost(d:Dress,list:Mod[]){
  return list.reduce((sum,k)=>sum+(d.owned.includes(k)?0:prices[k]),0);
}
export function install(s:Save,list:Mod[]):Save{
  const car=s.garage[s.active]!;
  const d=car.dress??empty;
  const price=cost(d,list);
  const dress={owned:[...new Set([...d.owned,...list])],fitted:[...list]};
  if(!validDress(dress)||list.includes('signature')&&!d.owned.includes('signature')) throw Error('Win a rival race with this car first.');
  if(price>s.cash)throw Error('Not enough test yen. Preview only.');
  return {...s,cash:s.cash-price,garage:{...s.garage,[s.active]:{...car,dress}}};
}
export function unlock(s:Save,id:CarId){
  const car=s.garage[id]!;
  const d=car.dress??empty;
  if(!d.owned.includes('signature'))s.garage={...s.garage,[id]:{...car,dress:{...d,owned:[...d.owned,'signature']}}};
}
