import {cityStock,ownedCity} from './d06-city-services.js';
import {satelliteCapacity} from './d05-runtime.js';
// R7: retain the original march lock until the surviving force physically returns.
const entries=x=>Object.entries(x||{});
const positive=n=>Number.isSafeInteger(n)&&n>=0;
export function stageMarchReturn(s,q,battle,loot,now){
 const settlement=battle.settlement[0],remaining={},wounded={},cargo={};
 for(const [id,n] of entries(q.troops)){
  const left=settlement.remaining[id]||0,w=settlement.wounded[id]||0,d=settlement.dead[id]||0;
  if(![n,left,w,d].every(positive)||left+w+d!==n||(s.army[id]||0)<left||(s.wounded[id]||0)<w)throw Error('RETURN_CASUALTY_MISMATCH');
  if(left){remaining[id]=left;s.army[id]-=left;}
  if(w){wounded[id]=w;s.wounded[id]-=w;}
 }
 // Only territory raid stock is carried cargo; other reward entitlements are
 // left on their existing settlement path. Never award the raid twice.
 if(q.territoryOrder==='raid')for(const [key,n] of entries(loot)){
  if(!Number.isFinite(n)||n<0||(s.resources[key]||0)+1e-7<n)throw Error('RETURN_CARGO_MISMATCH');
  if(n){cargo[key]=n;s.resources[key]-=n;}
 }
 const duration=Math.max(1000,q.outboundDuration??(q.finishAt-q.startAt));
 const squads=(battle.sides?.[0]?.squads||[]).map(x=>({id:x.id,instanceId:x.instanceId,squadId:x.squadId,stacks:(x.stacks||[]).map(t=>({id:t.id,count:t.count}))}));
 s.queues.march={...q,phase:'RETURNING',combatMode:'auto',arrivedAt:null,battleCommands:[],startAt:now,finishAt:now+duration,returnPayload:{remaining,wounded,cargo,squads}};
 delete s.queues.march.battleInput;delete s.queues.march.autoBattle;delete s.queues.march.outboundDuration;
 const report=s.reports?.find(x=>x.combatBattleId===q.battleId);
 if(report){report.returnAt=now+duration;report.returnStatus='RETURNING';if(entries(cargo).length)report.lootDelivery='IN_TRANSIT';}
}
export function settleMarchReturn(s,now,capacity,reassign){
 const q=s.queues?.march;
 if(q?.phase!=='RETURNING'||now<q.finishAt)return false;
 const p=q.returnPayload;
 if(!p||!p.remaining||!p.wounded||!p.cargo||!Array.isArray(p.squads))throw Error('INVALID_RETURN_PAYLOAD');
 for(const [id,n] of entries(p.remaining)){if(!positive(n))throw Error('INVALID_RETURN_TROOPS');s.army[id]=(s.army[id]||0)+n;}
 for(const [id,n] of entries(p.wounded)){if(!positive(n))throw Error('INVALID_RETURN_WOUNDED');s.wounded[id]=(s.wounded[id]||0)+n;}
 reassign(s,q,{sides:[{squads:p.squads}]});
 const r=s.d08Runtime??={};r.returnCargo??={};
 if(entries(p.cargo).length)r.returnCargo[q.battleId]={cityId:q.returnCityId||'capital',cargo:{...p.cargo}};
 s.queues.march=null;
 const report=s.reports?.find(x=>x.combatBattleId===q.battleId);
 if(report){report.returnStatus='ARRIVED';report.returnReceiptAt=q.finishAt;}
 if(!s._g03City)settleReturnCargo(s,capacity);
 return true;
}
export function settleReturnCargo(s,capacity){
 const all=s.d08Runtime?.returnCargo||{};
 for(const [id,p] of entries(all)){
  const city=p.cityId||'capital',stock=cityStock(s,city);if(!stock)continue;
  for(const [key,n] of entries(p.cargo)){
   if(!Number.isFinite(n)||n<0)throw Error('INVALID_RETURN_CARGO');
   const cap=city==='capital'?capacity(s,key):satelliteCapacity(ownedCity(s,city),key,s),delivered=Math.min(n,Math.max(0,cap-(stock[key]||0)));
   if(delivered){stock[key]=(stock[key]||0)+delivered;p.cargo[key]-=delivered;}
   if(p.cargo[key]<=0)delete p.cargo[key];
  }
  const report=s.reports?.find(x=>x.combatBattleId===id);
  if(!entries(p.cargo).length){delete all[id];if(report)report.lootDelivery='DELIVERED';}
  else if(report)report.lootDelivery='HELD_AT_HOME';
 }
}
