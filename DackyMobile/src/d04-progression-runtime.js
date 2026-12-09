// Owner C long-term progression: narrow local acquisition overlay; original D04/G01 data and odds unchanged.
export const RARE_SET_ROWS=Object.freeze([
 ...[['9005','9001'],['9006','9002'],['9007','9003'],['9008','9004'],['95448','95248'],['95548','95348']].map(([chest,target])=>Object.freeze({chest,target,set:'ba-vuong',label:'Bá Vương',need:2,event:'advancedBossWon'})),
 ...[['95811','95802'],['95812','95803'],['95813','95804'],['95814','95805'],['95815','95806'],['95816','95807']].map(([chest,target])=>Object.freeze({chest,target,set:'hoan-hi',label:'Hoan Hỉ',need:3,event:'mountainFloorWon'}))
]);
const DAY=86400000,week=at=>Math.floor((Math.floor(at/DAY)+3)/7);
export const rareSetRow=id=>RARE_SET_ROWS.find(r=>r.chest===String(id))||null;
export function rareSetQuote(s,rule,row,chest,target,now){
 if(!rule||!row?.offer||row.hold||!chest||!target||String(chest.mobileSourceId)!==rule.chest||String(target.mobileSourceId)!==rule.target||target.mobileQuality!=='Cam'||target.type==='vật phẩm')return null;
 const opening=chest.mobileOpening,link='vat-pham/'+rule.target;
 if(!opening||opening.requiredKey||opening.rewards?.length!==1||opening.rewards[0].link!==link||!['random','all'].includes(opening.mode)||row.offer.qty!==1)return null;
 const period=week(now),ledger=s.d08Runtime?.rareSetClaims||{},old=ledger[rule.chest];
 const weeklyUsed=RARE_SET_ROWS.some(r=>r.set===rule.set&&ledger[r.chest]?.week===period);
 const events=(s.d08Runtime?.events||[]).filter(e=>e.event===rule.event&&Number.isFinite(e.at)&&week(e.at)===period&&e.at<=now);
 const progress=new Set(events.map(e=>e.target).filter(Boolean)).size;
 const owned=(s.items||[]).includes(target.id)||(s.heroes||[]).some(h=>Object.values(h.equipment||{}).includes(target.id))||(s.d08Runtime?.itemEscrow||[]).includes(target.id);
 const reason=old?'Đã nhận món này':owned?'Đã sở hữu':weeklyUsed?'Đã nhận một món bộ này trong tuần':progress<rule.need?'Cần thêm '+(rule.need-progress)+' chiến thắng khác nhau':'';
 return {...rule,period,progress,weeklyUsed,owned,claimed:!!old,reason,ready:!reason,target};
}
export function camExchangePolicy(s,now,sourceId,gearFor){
 const day=Math.floor(now/DAY),shop=s.d08Runtime?.earnedShop,used=shop?.day===day?Object.keys(shop.items||{}).filter(id=>id!==String(sourceId)&&gearFor(id)?.sourceQuality==='Cam').length:0;
 const events=s.d08Runtime?.events||[],mountains=new Set(events.filter(e=>e.event==='mountainFloorWon'&&e.target).map(e=>e.target)).size,boss=events.some(e=>e.event==='advancedBossWon');
 return used>=1?'Đã đổi một trang bị Cam hôm nay':mountains<3&&!boss?'Cần thắng 3 tầng Tiên Sơn khác nhau hoặc 1 Boss':'';
}
// A high-level rare recruit must not skip its canonical level gate by entering through the rotating Hostel.
// Common direct recruit (including exact Lý Tịnh special offer) and starter tutorial exception are retained.
export function rareRecruitGate(s,profile,earned,quote){
 if(quote.owned||quote.grade<3||!earned?.offer||!profile||Number(profile.baseLevel||1)<=1)return 0;
 const high=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0)),need=Math.max(Number(profile.baseLevel)||1,earned.offer.minimumHighestOwnedHeroLevel||1);
 return high<need?need:0;
}
export function starterHeroGate(s,profile,earned){
 if(!profile||!earned?.offer)return {available:false,need:0};
 const high=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0)),need=Math.max(Number(profile.baseLevel)||1,earned.offer.minimumHighestOwnedHeroLevel||1);
 return {available:high>=need,need};
}
