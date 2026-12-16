import { D08_LEVELS, D08_TROOPS, D08_RANKS } from './d08-runtime-data.js';
const levels=new Map(D08_LEVELS.map(r=>[r.key,r]));
const troops=new Map(D08_TROOPS.map(r=>[r.id,r]));
export const d08Level=(kind,id,level)=>levels.get(kind+':'+id+':'+level)||null;
export const d08Troop=id=>troops.get(String(id))||null;
export const d08Rank=rank=>D08_RANKS.find(r=>r.rank===rank)||null;
export const D08_MAX_OFFICIAL_RANK=Math.max(0,...D08_RANKS.map(r=>r.rank));
export function normalizeOfficialRank(value){
 return Math.max(0,Math.min(D08_MAX_OFFICIAL_RANK,Math.floor(Number(value)||0)));
}
// Single quote used by the city panel, inventory, and every paid promotion action.
export function officialPromotionQuote(s,seal=null){
 const current=normalizeOfficialRank(s.gameplay?.official),row=d08Rank(current+1);
 const maxed=!row,rank=row?.rank??current;
 const eligibleSeal=!seal||(!maxed&&rank>=seal.minimumRank&&rank<=seal.maximumRank);
 return {current,rank,row,maxed,eligibleSeal,fame:row?.fame??0,gold:row?.consumeGold??0,
  available:!!row&&row.requiresRank===current&&eligibleSeal&&Number(s.fame)>=row.fame&&Number(s.resources?.gold)>=row.consumeGold};
}
// Legacy quest rank awards retain their historical monotonic semantics. No new
// promotion charge is imposed on an already earned quest reward or Save v4.
export function applyOfficialReward(s,rank){
 s.gameplay.official=Math.max(normalizeOfficialRank(s.gameplay.official),normalizeOfficialRank(rank));
 return s.gameplay.official;
}
export function d08Effect(state,id,key){
 const rows=[state.levels?.[id]||0,...Object.values(state.cityPlots||{}).filter(p=>p.buildingId===id).map(p=>p.level)];
 return rows.reduce((n,lv)=>n+(Number(d08Level('building',id,lv)?.effects?.[key])||0),0);
}
export function d08Requirements(state,row,current,items){
 const unmet=[], requiredItems=[];
 const highest=id=>Math.max(state.levels?.[id]||0,...Object.values(state.cityPlots||{}).filter(p=>p.buildingId===id).map(p=>p.level));
 for(const dep of row.dependencies){
  const [kind,id,needText]=dep.split(':'),need=Number(needText);
  const actual=kind===row.kind&&id===row.id?current:kind==='building'?highest(id):kind==='technology'?state.technologies?.[id]||0:0;
  if(actual<need)unmet.push(id+' cấp '+need);
 }
 for(const x of row.external){
  if(x.kind==='item'){
   const item=items.find(i=>String(i.mobileSourceId)===x.id);
   const n=item?state.items.filter(id=>id===item.id).length:0;
   if(n<x.need)unmet.push('Vật phẩm '+x.id+' × '+x.need);
   requiredItems.push({id:item?.id,sourceId:x.id,count:x.need});
  }else if(x.kind==='official'){if((state.gameplay?.official||0)<x.need)unmet.push('Quan chức cấp '+x.need);}
  else if(x.kind==='population'){if(state.population<x.need)unmet.push('Dân số '+x.need);}
  else if(x.kind==='totalBuildingLevels'){const n=Object.values(state.levels||{}).reduce((a,b)=>a+b,0)+Object.values(state.cityPlots||{}).reduce((a,b)=>a+b.level,0);if(n<x.need)unmet.push('Tổng cấp công trình '+x.need);}
  else unmet.push('Điều kiện chưa hỗ trợ: '+x.kind);
 }
 return {unmet,requiredItems,status:unmet.length?'LOCKED':'SATISFIED'};
}
export function normalizeD08State(s){
 const x=s.d08Runtime&&typeof s.d08Runtime==='object'?s.d08Runtime:{};
 x.receipts=x.receipts&&typeof x.receipts==='object'&&!Array.isArray(x.receipts)?x.receipts:{};
 x.salaryArrears=Math.max(0,Number.isFinite(x.salaryArrears)?x.salaryArrears:0);
 const cleanTrade=v=>({day:Number.isSafeInteger(v?.day)?v.day:-1,used:Number.isSafeInteger(v?.used)&&v.used>=0?v.used:0,extended:v?.extended===true});
 x.trade=cleanTrade(x.trade);x.cityTrade=Object.fromEntries(Object.entries(x.cityTrade||{}).filter(([id])=>s.cities?.some(c=>!c.isCapital&&c.id===id)).map(([id,v])=>[id,cleanTrade(v)]));
 const craft=x.blueprintCraft;
 if(craft&&typeof craft==='object'){
  const job=craft.job;
  craft.day=Number.isSafeInteger(craft.day)?craft.day:-1;
  craft.used=Math.max(0,Math.min(3,Math.floor(Number(craft.used)||0)));
  if(job&&(!Number.isSafeInteger(job.count)||job.count<1||job.count>3||typeof job.itemId!=='string'||!Number.isFinite(job.startAt)||!Number.isFinite(job.finishAt)||job.finishAt<job.startAt))delete craft.job;
 }else delete x.blueprintCraft;
 const local={};for(const [id,v] of Object.entries(x.cityBlueprintCraft||{})){if(!s.cities?.some(c=>c.id===id&&!c.isCapital)||!v||typeof v!=='object')continue;const row={day:Number.isSafeInteger(v.day)?v.day:-1,used:Math.max(0,Math.min(3,Math.floor(Number(v.used)||0)))};const j=v.job;if(j&&typeof j.itemId==='string'&&Number.isSafeInteger(j.count)&&j.count>=1&&j.count<=3&&Number.isFinite(j.startAt)&&Number.isFinite(j.finishAt)&&j.finishAt>=j.startAt)row.job=j;local[id]=row;}x.cityBlueprintCraft=local;
 x.settledAt=Math.max(Number(x.settledAt)||0,Number(s.lastTickAt)||0);
 s.lastTickAt=x.settledAt;s.d08Runtime=x;return s;
}
export function d08CommandId(action){
 return typeof action.commandId==='string'&&/^[a-zA-Z0-9_-]{1,96}$/.test(action.commandId)?action.commandId:null;
}
