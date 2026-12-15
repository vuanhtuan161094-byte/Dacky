// MIL-R7: local progression policy; HP/MP and combat formulas stay frozen.
import {g03Busy,g03Station} from './g03-ledger.js';
import {heroCultivating} from './hero-progression-r2.js';
import {deploymentCapacity} from './hero-rules-d01.js';
import {territorySite} from './territory-r5.js';
import {towerEntry as sourceTowerEntry,towerRow} from './d08-content-runtime.js';
export const MIL_R7=Object.freeze({max:240,intervalMs:60000,raid:4,capture:6,city:8,towerResourceRate:.5,autoIntervalMs:3000,autoRestHpRatio:.5});
export const militaryEnergy=h=>Number.isSafeInteger(h?.militaryEnergy)?Math.max(0,Math.min(MIL_R7.max,h.militaryEnergy)):MIL_R7.max;
export function normalizeMilitaryEnergy(s){
 const at=Number(s.lastTickAt)||0;
 for(const h of s.heroes||[]){
  h.militaryEnergy=militaryEnergy(h);
  h.militaryEnergyAt=Number.isFinite(h.militaryEnergyAt)?Math.max(0,Math.min(at,h.militaryEnergyAt)):at;
 }
 return s;
}
const ownedStation=(s,h)=>s.cities.some(c=>c.id===g03Station(s,h.id)&&(c.isCapital||s.world.captures.includes(c.nodeId)));
export function tickMilitaryEnergy(s,now){
 normalizeMilitaryEnergy(s);
 for(const h of s.heroes){
  const at=h.militaryEnergyAt;
  if(now<at)continue;
  if(g03Busy(s,h.id)||!ownedStation(s,h)||h.militaryEnergy>=MIL_R7.max){h.militaryEnergyAt=now;continue;}
  const ticks=Math.min(480,Math.floor((now-at)/MIL_R7.intervalMs));
  h.militaryEnergy=Math.min(MIL_R7.max,h.militaryEnergy+ticks);
  h.militaryEnergyAt=h.militaryEnergy===MIL_R7.max?now:at+ticks*MIL_R7.intervalMs;
 }
 return s;
}
export function marchEnergyCost(s,a){
 if(a.sourceEvent)return 0;
 if(a.territoryOrder==='raid')return MIL_R7.raid;
 const node=territorySite(a.nodeId,s);
 if(node?.kind==='Danh thành')return MIL_R7.city;
 if(a.territoryOrder==='capture')return MIL_R7.capture;
 return 0;
}
export function assertMilitaryEnergy(s,ids,cost){
 for(const id of ids){
  const h=s.heroes.find(x=>x.id===id);
  if(!h||militaryEnergy(h)<cost)throw Error('Thần tiên không đủ Hành lực: cần '+cost+' HL mỗi người.');
 }
}
export function payMilitaryEnergy(s,ids,cost,now){
 assertMilitaryEnergy(s,ids,cost);
 for(const id of ids){const h=s.heroes.find(x=>x.id===id);h.militaryEnergy=militaryEnergy(h)-cost;h.militaryEnergyAt=now;}
 return s;
}
export function freeTowerEntry(s,now=s.lastTickAt){
 const q=sourceTowerEntry(s,now);
 return {...q,remaining:Infinity,unlimited:true};
}
export function towerHeroReady(s,h){
 return !!h&&h.combatVitality!==0&&!g03Busy(s,h.id)&&!heroCultivating(s,h.id)&&ownedStation(s,h)&&!Object.values(s.d08Runtime?.governors||{}).includes(h.id);
}
export function towerReadyHeroes(s){return s.heroes.filter(h=>towerHeroReady(s,h));}
export function towerDefaultParty(s){return towerReadyHeroes(s).filter(h=>h.assigned).slice(0,deploymentCapacity(s));}
export function towerParty(s,ids){
 const heroes=ids===undefined?towerDefaultParty(s):Array.isArray(ids)?ids.map(id=>s.heroes.find(h=>h.id===id)):[];
 if(!heroes.length||heroes.length>deploymentCapacity(s)||new Set(heroes.map(h=>h?.id)).size!==heroes.length||heroes.some(h=>!towerHeroReady(s,h)))throw Error('Chọn thần tiên rảnh, còn HP và đang ở thành thuộc quyền sở hữu.');
 return heroes;
}
export function towerTarget(s,floor){
 const highest=Math.max(0,Number(s.world.towerFloor)||0),n=floor===undefined?highest+1:Number(floor);
 if(!Number.isSafeInteger(n)||n<1||n>highest+1||!towerRow(n))throw Error('Chỉ được đánh tầng đã vượt hoặc tầng kế tiếp.');
 return {floor:n,highest,replay:n<=highest,row:towerRow(n)};
}
