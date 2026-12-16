import {D08_HERO_ROWS,D08_ITEM_ROWS,D07_TOWER_ROWS,D07_TOWER_ENTRY} from './d08-content-data.js';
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
// Compatibility exports use the actual owner-approved flex policy.
export {D07_CYCLES,d07CycleQuote} from './d07-flex-runtime.js';
