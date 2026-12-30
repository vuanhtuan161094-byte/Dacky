import {D08_HERO_ROWS} from './d08-content-data.js';
// Shared hero identity and earned quote; one implementation, no circular flex dependency.
export function exactHero(profile){
 if(!profile)return null;
 const rows=D08_HERO_ROWS.filter(r=>r.name===profile.name&&r.sourceOccupation===profile.occupation&&r.sourceLevel===profile.baseLevel&&Object.entries(r.sourceBase).every(([k,v])=>Number(profile[k])===v));
 return rows.length===1?rows[0]:null;
}
// Owner 2026-12-30: first acquisition of strong heroes needs real military merit.
export function heroRecruitmentPolicy(row){
 if(!row)return null;
 const grade=Number(row.sourceGrade)||1,base=Number(row.sourceLevel)||1,root=Number(row.sourceBase?.root)||0;
 const tier=grade>=4||base>=80||root>=50?3:base>=40?2:grade>=3||root>=45?1:0;
 const level=Math.max(base,row.recruitment?.earned?.minimumHighestOwnedHeroLevel||1);
 return {tier,level,challengeNeed:[0,3,5,8][tier],landLevel:[0,3,5,7][tier]};
}
export function earnedHeroQuote(state,profile,now){
 const row=exactHero(profile),policy=heroRecruitmentPolicy(row),sourceOffer=row?.recruitment?.earned;
 const offer=sourceOffer?{...sourceOffer,minimumHighestOwnedHeroLevel:policy.level}:undefined,day=Math.floor(now/86400000);
 const shop=state.d08Runtime?.earnedShop,used=shop?.day===day?shop.used:0;
 const heroUsed=shop?.day===day&&shop.heroUsed;
 const high=Math.max(0,...state.heroes.map(h=>h.highestLevel||h.level||0));
 return {offer,policy,day,used,available:!!offer&&!heroUsed&&used<10&&high>=offer.minimumHighestOwnedHeroLevel&&(state.levels.market||0)>=offer.marketLevel&&(state.levels.altar||0)>=offer.altarLevel&&(state.levels.manor||0)>=offer.manorLevel&&(state.gameplay.questVouchers||0)>=offer.costVouchers};
}
