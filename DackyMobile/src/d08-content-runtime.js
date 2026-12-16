import {D08_HERO_ROWS,D08_ITEM_ROWS,D07_TOWER_ROWS,D07_TOWER_ENTRY,D07_DAILY,D07_WEEKLY,D07_ACHIEVEMENTS} from './d08-content-data.js';
import {effectiveRankItem} from './official-rank.js';
// Deterministic offline alternative to the existing random rank-source chest.
// Reuse its exact unit price, gate, and shared daily quota; raw source rows stay unchanged.
const rankSourceOffer=D08_ITEM_ROWS.find(r=>r.id==='9014')?.offer;
export const D08_ACTIVE_ITEM_ROWS=Object.freeze(D08_ITEM_ROWS.map(row=>effectiveRankItem(row,rankSourceOffer)));
const heroes=new Map(D08_HERO_ROWS.map(r=>[r.id,r])),items=new Map(D08_ACTIVE_ITEM_ROWS.map(r=>[r.id,r]));
export const d08Hero=id=>heroes.get(id)||null;
export const d08Item=id=>items.get(String(id))||null;
export function exactHero(profile){
 if(!profile)return null;
 const rows=D08_HERO_ROWS.filter(r=>r.name===profile.name&&r.sourceOccupation===profile.occupation&&r.sourceLevel===profile.baseLevel&&Object.entries(r.sourceBase).every(([k,v])=>Number(profile[k])===v));
 return rows.length===1?rows[0]:null;
}
export function earnedHeroQuote(state,profile,now){
 const row=exactHero(profile),offer=row?.recruitment?.earned,day=Math.floor(now/86400000);
 const shop=state.d08Runtime?.earnedShop,used=shop?.day===day?shop.used:0;
 const heroUsed=shop?.day===day&&shop.heroUsed;
 const high=Math.max(0,...state.heroes.map(h=>h.highestLevel||h.level||0));
 return {offer,day,used,available:!!offer&&!heroUsed&&used<10&&high>=offer.minimumHighestOwnedHeroLevel&&(state.levels.market||0)>=offer.marketLevel&&(state.levels.altar||0)>=offer.altarLevel&&(state.levels.manor||0)>=offer.manorLevel&&(state.gameplay.questVouchers||0)>=offer.costVouchers};
}
export function towerRow(floor){const r=D07_TOWER_ROWS[floor-1];return r?.[0]===floor?r:null;}
export function towerEntry(s,now){
 const d=Math.floor(now/86400000),used=s.d08Runtime?.tower?.day===d?s.d08Runtime.tower.used:0;
 return {day:d,used,remaining:Math.max(0,D07_TOWER_ENTRY.attempts-used),unlocked:(s.levels.citadel||0)>=D07_TOWER_ENTRY.citadel&&Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0))>=D07_TOWER_ENTRY.highestHeroLevel};
}
export const D07_CYCLES=[...D07_DAILY.map(r=>({...r,title:r.objective.title,cycle:'UTC_DAY',reward:{questVouchers:r.rewardVouchers}})),...D07_WEEKLY,...D07_ACHIEVEMENTS];
const week=t=>Math.floor((Math.floor(t/86400000)+3)/7);
export function d07CycleQuote(s,row,now){
 const day=Math.floor(now/86400000),cycle=row.cycle==='UTC_DAY'?'d'+day:row.cycle==='UTC_ISO_WEEK'?'w'+week(now):'once',key=row.id+':'+cycle,o=row.objective;
 let ev=(s.d08Runtime?.events||[]).filter(x=>x.event===o.event&&(!o.minTargetLevel||x.level>=o.minTargetLevel)&&(!o.unitId||x.unitId===o.unitId)&&(row.cycle==='UTC_DAY'?Math.floor((x.at??-1)/86400000)===day:row.cycle==='UTC_ISO_WEEK'?x.at!=null&&week(x.at)===week(now):true));
 let count=ev.reduce((n,x)=>n+(x.count||1),0);
 if(o.distinctTargets||o.distinctFloors)count=new Set(ev.map(x=>o.distinctFloors?x.level:x.target).filter(x=>x!=null)).size;
 if(o.distinctOrders)count=new Set(ev.map(x=>x.order).filter(Boolean)).size;
 if(o.kind==='milestone'){
  const all=s.d08Runtime?.events||[],unique=(event,key)=>new Set(all.filter(x=>x.event===event).map(x=>x[key]).filter(x=>x!=null)).size;
  switch(o.metric){
   case 'building':count=s.levels[o.id]||0;break;
   case 'highestOwnedHeroLevel':count=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0));break;
   case 'towerFloorWon':count=s.world.towerFloor||0;break;
   case 'ownedTerritoryCount':count=Object.values(s.world.territory||{}).filter(r=>r.owned).length;break;
   case 'distinctMountainFloorsWon':count=unique('mountainFloorWon','target');break;
   case 'distinctNamedCitiesCaptured':count=unique('namedCitySiegeWon','target');break;
   case 'buzhouFloorWon':count=Math.max(0,...all.filter(x=>x.event==='buzhouFloorWon').map(x=>x.floor||0));break;
   case 'distinctAdvancedBossWins':count=unique('advancedBossWon','bossId');break;
   default:count=0;
  }
 }
 const need=o.need??o.count,legacyClaim=row.cycle==='UTC_DAY'&&s.gameplay?.questClaimDays?.[row.id]===day;
 return {key,count,need,claimed:!!s.d08Runtime?.cycleClaims?.[key]||legacyClaim,ready:count>=need&&(s.gameplay?.official||0)>=(row.rank||0)};
}
