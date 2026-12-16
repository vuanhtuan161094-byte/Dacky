import {D08_HERO_ROWS} from './d08-content-data.js';
// Shared hero identity and earned quote; one implementation, no circular flex dependency.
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
