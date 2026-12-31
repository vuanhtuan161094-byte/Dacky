import {g03Station} from './g03-ledger.js';
import {troopDailyFood} from './p03-logistics.js';
import {buildingPolicyCost,governanceEffect,governorQueueFactor} from './d05-governance.js';
import {d08Level,d08Troop} from './d08-runtime.js';
import {tickTreatment,cancelTreatment} from './d06-treatment.js';
import {TROOPS} from './catalog.js';
export const ownedCity=(s,id)=>(s.cities||[]).find(c=>c.id===id&&(c.isCapital||s.world.captures.includes(c.nodeId)));
export const cityReserve=(s,id)=>id==='capital'?s.army:ownedCity(s,id)?.army;
export const cityStock=(s,id)=>id==='capital'?s.resources:ownedCity(s,id)?.resources;
export function localClinicQuote(s,id){
 const c=ownedCity(s,id);if(!c||c.isCapital)return null;
 const level=(c.clinicLevel||0)+1,row=d08Level('building','clinic',level);
 const gates=!!row&&row.dependencies.every(k=>{const [kind,b,lv]=k.split(':');return kind==='building'&&(b==='citadel'?c.level:b==='clinic'?c.clinicLevel||0:0)>=Number(lv);})&&!row.external?.length;
 const cost=buildingPolicyCost(s,row?.cost||{},false);
 return {level,cost,seconds:(row?.seconds||0)/((1+governanceEffect(s,'constructionSpeed',false))*governorQueueFactor(s,id,'construction')),available:gates&&Object.entries(cost).every(([k,v])=>(c.resources[k]||0)>=v)};
}
function localView(s,c,now){
 const r=s.d08Runtime??={};r.satelliteWounds??={};r.satelliteTreatment??={};
 const bs=r.satelliteWounds[c.id]??=[],meta=r.satelliteTreatment[c.id]??={serial:0,dead:0,recovered:0};const wounded={};
 for(const b of bs){b.id??='wound:'+ (++meta.serial);b.status??='WAITING';b.deadline??=null;b.arrivedAt??=now;wounded[b.unitId]=(wounded[b.unitId]||0)+b.count;}
 c.army??={};return {levels:{clinic:c.clinicLevel||0},resources:c.resources,army:c.army,wounded,d08Runtime:{treatment:{...meta,batches:bs}}};
}
function persist(s,c,v){const {batches,...meta}=v.d08Runtime.treatment;s.d08Runtime.satelliteWounds[c.id]=batches;s.d08Runtime.satelliteTreatment[c.id]=meta;}
export function tickCityTreatment(s,troops,now){
 for(const c of s.cities||[])if(!c.isCapital&&ownedCity(s,c.id)){const v=localView(s,c,now);tickTreatment(v,troops,now);persist(s,c,v);}
}
export function cancelCityTreatment(s,id,batchId,now){const c=ownedCity(s,id);if(!c||c.isCapital)throw Error('Thành không hợp lệ');const v=localView(s,c,now);cancelTreatment(v,batchId,now);persist(s,c,v);}
// Local resident ledger. Source-owned dispatch empties sourceSquad into the order;
 // ordinary busy heroes may still have a physically resident squad, so do not drop it by busy status.
 // R4 city garrisons were debited from the reserve at assignment; D06 field garrisons and prepaid convoys are separate.
export function residentSupplyQuote(s,troops,id){
 if(id!=='capital'&&!ownedCity(s,id))return null;
 const ready={},wounds={},unresolved=new Set(),add=(out,k,n)=>{if(n>0)out[k]=(out[k]||0)+n;};
 for(const rows of [cityReserve(s,id)||{},...(s.heroes||[]).filter(h=>g03Station(s,h.id)===id).map(h=>h.sourceSquad||{}),s.gameplay?.r4?.garrisons?.[id]||{}])for(const [k,n] of Object.entries(rows))add(ready,k,n);
 const at=s.lastTickAt??0;
 if(id==='capital'){
  for(const [k,n] of Object.entries(s.wounded||{}))add(wounds,k,n);
  for(const b of s.d08Runtime?.treatment?.batches||[])if(b.status==='WAITING'&&b.deadline!=null&&b.deadline<=at)wounds[b.unitId]=Math.max(0,(wounds[b.unitId]||0)-b.count);
 }else for(const b of s.d08Runtime?.satelliteWounds?.[id]||[])if(b.status==='ADMITTED'||b.deadline==null||b.deadline>at)add(wounds,b.unitId,b.count);
 const sum=(o,f)=>Object.entries(o).reduce((n,[key,count])=>{if(!count)return n;const q=troopDailyFood(troops.find(t=>t.id===key),id==='capital'?2:0);if(!q.exact)unresolved.add(key);return n+count*q.daily*f/24;},0);
 const readyFood=sum(ready,1),woundedFood=sum(wounds,.25);
 return {id,ready,wounds,readyFood,woundedFood,total:readyFood+woundedFood,unresolved:[...unresolved]};
}
export function cityUpkeep(s,troops,id){return residentSupplyQuote(s,troops,id)?.total||0;}

export function revokeCity(s,id,at){
 const c=ownedCity(s,id);if(!c||c.isCapital)return false;
 const r=s.d08Runtime??={};r.namedCityHistory??={};r.namedCityHistory[id]??={firstAt:null};
 const v=localView(s,c,at);tickTreatment(v,TROOPS,at,{admit:false});
 for(const b of v.d08Runtime.treatment.batches.filter(b=>b.status==='ADMITTED'))cancelTreatment(v,b.id,at);
 persist(s,c,v);
 s.world.captures=s.world.captures.filter(x=>x!==id);c.lostAt=at;
 if(r.governors)delete r.governors[id];if(r.governorModes)delete r.governorModes[id];if(r.governorDefense)delete r.governorDefense[id];
 (r.cityLossLog??=[]).push({id,at,ownerVersion:s.world.territory?.[id]?.ownerVersion||0});
 // Existing resources, army, plots and wounds remain locked in this city record.
 return true;
}
