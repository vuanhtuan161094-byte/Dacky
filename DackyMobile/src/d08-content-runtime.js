import {D08_HERO_ROWS,D08_ITEM_ROWS,D07_TOWER_ROWS,D07_TOWER_ENTRY} from './d08-content-data.js';
import {effectiveRankItem} from './official-rank.js';
import {exactHero,earnedHeroQuote} from './d08-hero-runtime.js';
import {D07_CYCLES,d07CycleQuote} from './d07-flex-runtime.js';
// Deterministic offline alternative to the existing random rank-source chest.
// Reuse its exact unit price, gate, and shared daily quota; raw source rows stay unchanged.
const rankSourceOffer=D08_ITEM_ROWS.find(r=>r.id==='9014')?.offer;
export const D08_ACTIVE_ITEM_ROWS=Object.freeze(D08_ITEM_ROWS.map(row=>row.id==='8906'?{...row,hold:null,localEffect:'Giảm 25% sát thương quân và công thành của địch trong phần còn lại của hiệp; 250 pháp lực',localEvidence:'OFFLINE_BALANCE_V1'}:effectiveRankItem(row,rankSourceOffer)));
const heroes=new Map(D08_HERO_ROWS.map(r=>[r.id,r])),items=new Map(D08_ACTIVE_ITEM_ROWS.map(r=>[r.id,r]));
export const d08Hero=id=>heroes.get(id)||null;
export const d08Item=id=>items.get(String(id))||null;
export function towerRow(floor){const r=D07_TOWER_ROWS[floor-1];return r?.[0]===floor?r:null;}
export function towerEntry(s,now){
 const d=Math.floor(now/86400000),used=s.d08Runtime?.tower?.day===d?s.d08Runtime.tower.used:0;
 return {day:d,used,remaining:Math.max(0,D07_TOWER_ENTRY.attempts-used),unlocked:(s.levels.citadel||0)>=D07_TOWER_ENTRY.citadel&&Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0))>=D07_TOWER_ENTRY.highestHeroLevel};
}
// Compatibility exports use the actual owner-approved flex policy.
export {exactHero,earnedHeroQuote,D07_CYCLES,d07CycleQuote};
