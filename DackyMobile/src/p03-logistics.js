// FTD P03: derived quotes, exact D08 rates, and a discriminator for NEW allocated march orders.
import {d08Troop,d08Level} from './d08-runtime.js';
import {playerMarchDuration} from './production-policy.js';
import {specialtyMultiplier} from './combat/specialty-d02.js';
export const P03_ROUTE_POLICY='allocated-leg-v1';
export const INDUSTRIES=[['farm','foodPerHour','food'],['grove','timberPerHour','timber'],['lumber','timberPerHour','timber'],['mine','stonePerHour','stone'],['quarry','stonePerHour','stone'],['foundryfield','ironPerHour','iron'],['foundry','ironPerHour','iron'],['market','goldPerHour','gold']];
const positive=o=>Object.entries(o||{}).filter(([,n])=>Number(n)>0);
const lexical=(a,b)=>a<b?-1:a>b?1:0;
export function troopDailyFood(troop,legacyDaily=2){
 const rate=d08Troop(troop?.mobileSourceId)?.stats?.['Lương'];
 if(Number.isFinite(rate)&&rate>=0)return {daily:rate*.25,exact:true};
 const old=Number(troop?.mobileUpkeep);
 return {daily:Number.isFinite(old)&&old>0?old*.25:legacyDaily,exact:false};
}
export const woundWaitingEligible=(b,at)=>b.status!=='ADMITTED'&&(b.arrivedAt??at)<=at&&(b.availableAt??b.arrivedAt??at)<=at&&(b.deadline==null||b.deadline>at);
export function routedLegDuration(edges,speed,factor){
 if(!Number.isFinite(edges)||edges<0||!Number.isFinite(speed)||speed<=0||!Number.isFinite(factor))return null;
 return playerMarchDuration(Math.max(1,Math.ceil(edges*60*100/speed/Math.max(.1,factor)))*1000);
}
// Actual surviving source-owned allocation only. No destination city effect at a field return.
// Missing or ambiguous legacy allocation returns null, preserving the old leg path.
export function allocatedReturnQuote(s,q,route,troops,commanderFor,mountFor){
 if(q.routePolicy!==P03_ROUTE_POLICY||!q.sourceOwned||!route)return null;
 const living=q.returnPayload?.remaining||q.troops,groups=q.returnPayload?.squads||q.commanderIds?.map((id,i)=>({id,stacks:q.squadAllocation?.[i]||[]}));
 if(!groups?.length||!q.commanderIds?.length)return null;
 const expected=new Map(positive(living)),sums=new Map(),seen=new Set(),speeds=[],profession=[];
 for(const g of groups){
  const id=g.instanceId||g.id,stacks=(g.stacks||[]).filter(t=>t.count>0);
  if(!q.commanderIds.includes(id)||seen.has(id))return null;seen.add(id);
  if(!stacks.length)continue;
  const h=s.heroes.find(h=>h.id===id);if(!h)return null;
  const c=commanderFor(h),eligible=c?.vitality>0,mount=eligible?mountFor(h):0;profession.push(eligible?(c.profession?.marchSpeed||0):0);
  for(const t of stacks){
   const u=troops.find(x=>x.id===t.id),speed=d08Troop(u?.mobileSourceId)?.stats?.['Tốc'];
   if(!Number.isSafeInteger(t.count)||!Number.isFinite(speed)||speed<=0||!expected.has(t.id))return null;
   sums.set(t.id,(sums.get(t.id)||0)+t.count);speeds.push(speed*specialtyMultiplier(c,u)*(1+mount));
  }
 }
 if(!speeds.length||sums.size!==expected.size||[...expected].some(([id,n])=>sums.get(id)!==n))return null;
 const tech=(d08Level('technology','tech-16',s.technologies?.['tech-16']||0)?.effects?.effectPct||0)/100;
 const speed=Math.min(...speeds),factor=Math.max(.1,1+Math.min(...profession)+tech),duration=routedLegDuration(route.weightedEdges,speed,factor);
 return {speed,factor,duration,cityBonus:0};
}
export function laborAllocation(available,demand,mode='AUTO',choices={}){
 if(!['AUTO','MANUAL','PRIORITY'].includes(mode))throw Error('Chế độ lao động không hợp lệ');
 const A=Math.max(0,Math.floor(Number(available)||0)),ids=Object.keys(demand),D=Object.fromEntries(ids.map(id=>[id,Math.max(0,Number(demand[id])||0)])),total=Object.values(D).reduce((n,v)=>n+v,0),ratio=total?Math.min(1,A/total):1;
 const cap=Object.fromEntries(ids.map(id=>[id,Math.floor(D[id])])),allocated={};
 if(mode==='AUTO'){for(const id of ids)allocated[id]=D[id]*ratio;}
 else if(mode==='MANUAL'){
  const p=ids.map(id=>Number(choices[id]??0));if(p.some(v=>!Number.isInteger(v)||v<0||v>100)||p.reduce((n,v)=>n+v,0)>100)throw Error('Phân bổ phải là số nguyên, tổng không quá 100%');
  ids.forEach((id,i)=>allocated[id]=Math.min(cap[id],Math.floor(A*p[i]/100)));
 }else{
  const weights={high:2,normal:1,low:.5},w={};for(const id of ids){const k=choices[id]??'normal';if(!Object.hasOwn(weights,k))throw Error('Mức ưu tiên không hợp lệ');w[id]=weights[k]*D[id];allocated[id]=0;}
  let left=Math.min(A,Object.values(cap).reduce((n,v)=>n+v,0)),open=ids.filter(id=>cap[id]>0);
  while(left>1e-8&&open.length){
   const totalWeight=open.reduce((n,id)=>n+w[id],0);if(!totalWeight)break;
   const capped=open.filter(id=>left*w[id]/totalWeight>=cap[id]-allocated[id]);
   if(!capped.length){for(const id of open)allocated[id]+=left*w[id]/totalWeight;left=0;break;}
   for(const id of capped){left-=cap[id]-allocated[id];allocated[id]=cap[id];}open=open.filter(id=>!capped.includes(id));
  }
  const target=Math.min(A,Object.values(cap).reduce((n,v)=>n+v,0)),fractions=ids.map(id=>({id,rem:allocated[id]-Math.floor(allocated[id])})).sort((a,b)=>b.rem-a.rem||lexical(a.id,b.id));
  for(const id of ids)allocated[id]=Math.floor(allocated[id]);
  let leftInt=target-Object.values(allocated).reduce((n,v)=>n+v,0);
  for(const x of fractions)if(leftInt>0&&allocated[x.id]<cap[x.id]){allocated[x.id]++;leftInt--;}
 }
 const free=Math.max(0,A-Object.values(allocated).reduce((n,v)=>n+v,0));
 return {mode,available:A,total,free,rows:ids.map(id=>({id,demand:D[id],allocated:allocated[id],factor:D[id]?(mode==='AUTO'?.25+.75*ratio:.25+.75*Math.min(1,allocated[id]/D[id])):1}))};
}
export function convoyPlanAmount(sourceFree,destStock,destTarget,incoming,destCapacity,escortCapacity,rations=0){
 return Math.max(0,Math.floor(Math.min(sourceFree-rations,destTarget-destStock-incoming,destCapacity-destStock-incoming,escortCapacity)));
}
