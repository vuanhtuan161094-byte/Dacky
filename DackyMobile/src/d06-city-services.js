import {g03Station} from './g03-ledger.js';
import {buildingPolicyCost,governanceEffect} from './d05-governance.js';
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
 return {level,cost,seconds:(row?.seconds||0)/(1+governanceEffect(s,'constructionSpeed',false)),available:gates&&Object.entries(cost).every(([k,v])=>(c.resources[k]||0)>=v)};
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
export function cityUpkeep(s,troops,id){
 const u=key=>(d08Troop(troops.find(t=>t.id===key)?.mobileSourceId)?.stats?.['Lương']||0)*.25/24;
 return [cityReserve(s,id)||{},...(s.heroes||[]).filter(h=>g03Station(s,h.id)===id).map(h=>h.sourceSquad||{})].flatMap(x=>Object.entries(x)).reduce((n,[k,v])=>n+u(k)*v,0)+(s.d08Runtime?.satelliteWounds?.[id]||[]).reduce((n,b)=>n+u(b.unitId)*b.count*.25,0);
}

export function revokeCity(s,id,at){
 const c=ownedCity(s,id);if(!c||c.isCapital)return false;
 const r=s.d08Runtime??={};r.namedCityHistory??={};r.namedCityHistory[id]??={firstAt:null};
 const v=localView(s,c,at);tickTreatment(v,TROOPS,at,{admit:false});
 for(const b of v.d08Runtime.treatment.batches.filter(b=>b.status==='ADMITTED'))cancelTreatment(v,b.id,at);
 persist(s,c,v);
 s.world.captures=s.world.captures.filter(x=>x!==id);c.lostAt=at;
 (r.cityLossLog??=[]).push({id,at,ownerVersion:s.world.territory?.[id]?.ownerVersion||0});
 // Existing resources, army, plots and wounds remain locked in this city record.
 return true;
}
