// Effective D08 local offline contract, approved by owner 2026-12-16.
// Raw D08_RANKS and legacy quest tuples are historical source evidence, not the live ladder.
export const OFFICIAL_MAX_NEW_RANK=18;
export const OFFICIAL_SAVE_MAX_RANK=19;
export const OFFICIAL_ALTERNATIVES=Object.freeze({'4701':'95821','4702':'95823','4703':'95824','4704':'95825','4705':'95826','4706':'95827','4707':'95829','4708':'95830','4709':'95828','4726':'95822'});
const originals=new Map(Object.entries(OFFICIAL_ALTERNATIVES).map(([a,b])=>[b,a]));
export const rankMaterialOriginal=id=>originals.get(String(id))||null;
const rows=[
[1,'Toại Sư',10010,2,1000,1000,[],20],
[2,'Toại Đại Phu',10011,4,3000,2500,[],30],
[3,'Hạ Đại Phu',10012,6,5000,5000,[],40],
[4,'Trung Đại Phu',10013,8,10000,8000,[[4701,1],[4702,1],[4703,1]],50],
[5,'Thượng Đại Phu',10014,10,20000,12000,[[4702,2],[4703,2],[4704,1]],60],
[6,'Tư Khấu',10015,12,35000,18000,[[4704,2],[4705,2],[4706,1]],70],
[7,'Tư Sĩ',10016,12,50000,25000,[[4705,2],[4706,2],[4707,1]],80],
[8,'Tư Không',10017,14,75000,35000,[[4707,2],[4708,2]],90],
[9,'Tư Mã',10018,16,100000,50000,[[4708,2],[4709,2]],100],
[10,'Tư Đồ',10024,18,150000,65000,[[4708,3],[4709,3]],110],
[11,'Thái Bốc',10025,20,200000,80000,[[4708,4],[4709,4]],120],
[12,'Thái Sĩ',10026,22,300000,100000,[[4708,5],[4709,5]],130],
[13,'Thái Chúc',10027,24,450000,125000,[[4708,6],[4709,6]],140],
[14,'Thái Sử',10028,26,600000,150000,[[4709,6],[4726,2]],150],
[15,'Thái Tông',10029,28,800000,180000,[[4726,4]],160],
[16,'Thái Tể',10030,30,1000000,220000,[[4726,6]],180],
[17,'Thái Bảo',10031,30,1500000,260000,[[4708,5],[4709,5],[4726,5],[8941,10],[8942,10],[8943,3]],200],
[18,'Thái Phó',10032,30,2000000,300000,[[4708,6],[4709,6],[4726,6],[8941,15],[8942,15],[8943,5]],220]
];
export const OFFICIAL_RANKS=Object.freeze(rows.map(([rank,name,legacyQuestId,citadel,fame,consumeGold,materials,vouchers])=>Object.freeze({id:'official-rank-'+rank,rank,name,requiresRank:rank-1,legacyQuestId,citadel,fame,consumeGold,materials:Object.freeze(materials.map(([id,count])=>Object.freeze({id:String(id),count,alternative:OFFICIAL_ALTERNATIVES[String(id)]||null}))),reward:Object.freeze({officialRank:rank,questVouchers:vouchers}),cycle:'ONCE',provenance:'OWNER_APPROVED_OFFLINE_20261216'})));
export const officialRank=rank=>OFFICIAL_RANKS[rank-1]?.rank===rank?OFFICIAL_RANKS[rank-1]:null;
export const normalizeOfficialRank=value=>Math.max(0,Math.min(OFFICIAL_SAVE_MAX_RANK,Math.floor(Number(value)||0)));
export const officialRankName=value=>{const n=normalizeOfficialRank(value);return n===0?'Toại Nhân':n===19?'Bậc 19 (bảo toàn Save cũ)':officialRank(n)?.name||'Không xác định';};
export const isHistoricalRankQuest=id=>OFFICIAL_RANKS.some(r=>'legacy-quest-'+r.legacyQuestId===id);
export function officialPromotionQuote(s,items,seal=null){
 const current=normalizeOfficialRank(s.gameplay?.official),row=officialRank(current+1),maxed=!row;
 const count=new Map();for(const id of s.items||[])count.set(id,(count.get(id)||0)+1);
 const bySource=new Map(items.filter(i=>i.mobileSourceId!=null&&i.type==='vật phẩm').map(i=>[String(i.mobileSourceId),i]));
 const materials=(row?.materials||[]).map(m=>{
  const original=bySource.get(m.id),alternative=bySource.get(m.alternative),owned=count.get(original?.id)||0,alternateOwned=count.get(alternative?.id)||0;
  const take=Math.min(m.count,owned),alternateTake=Math.min(m.count-take,alternateOwned);
  return {...m,original,alternateItem:alternative,owned,alternateOwned,take,alternateTake,missing:m.count-take-alternateTake};
 });
 const eligibleSeal=!seal||(!maxed&&row.rank>=seal.minimumRank&&row.rank<=seal.maximumRank);
 const receipt=row&&s.d08Runtime?.officialPromotionReceipts?.[row.id];
 const unmet=[];if(maxed)unmet.push('Đã đạt quan chức tối đa');else{
  if(!eligibleSeal)unmet.push('Quan Ấn không đúng bậc');
  if((s.levels?.citadel||0)<row.citadel)unmet.push('Tử Vi Thành cấp '+row.citadel);
  if((s.fame||0)<row.fame)unmet.push('Danh vọng '+row.fame);
  if((s.resources?.gold||0)<row.consumeGold)unmet.push('Vàng '+row.consumeGold);
  for(const m of materials)if(m.missing)unmet.push((m.original?.name||m.id)+' thiếu '+m.missing);
  if(receipt)unmet.push('Bậc này đã có biên nhận');
 }
 return {current,rank:row?.rank??current,row,maxed,eligibleSeal,materials,unmet,fame:row?.fame??0,gold:row?.consumeGold??0,available:unmet.length===0};
}
export function settleOfficialPromotion(s,items,now,seal=null,sealItemId=null){
 const q=officialPromotionQuote(s,items,seal);
 if(!q.available)throw Error('Chưa đủ điều kiện thăng quan: '+q.unmet.join(' · '));
 if(seal&&(!sealItemId||!s.items.includes(sealItemId)))throw Error('Không có Quan Ấn');
 const used=[];for(const m of q.materials){for(let n=0;n<m.take;n++)used.push(m.original.id);for(let n=0;n<m.alternateTake;n++)used.push(m.alternateItem.id);}
 if(seal)used.push(sealItemId);
 const next=s.items.slice();for(const id of used){const i=next.indexOf(id);if(i<0)throw Error('Thiếu nguyên liệu; chưa tiêu hao');next.splice(i,1);}
 s.items=next;s.resources.gold-=q.gold;s.gameplay.official=q.rank;s.gameplay.questVouchers=(Number(s.gameplay.questVouchers)||0)+q.row.reward.questVouchers;
 const receipts=(s.d08Runtime??={}).officialPromotionReceipts??={};
 receipts[q.row.id]={at:now,rank:q.rank,gold:q.gold,items:used,vouchers:q.row.reward.questVouchers};
 return q;
}
// The three final-rank source materials are already required by the approved ladder.
// Their existing source chest is not a new price, source table or reward policy.
export const OFFICIAL_RANK_SOURCE_CHEST='9014';
const rankSourceMaterials=new Set(OFFICIAL_RANKS.flatMap(r=>r.materials.filter(m=>!m.alternative).map(m=>m.id)));
export const isOfficialRankSourceMaterial=id=>rankSourceMaterials.has(String(id));
// Effective consumer overlays the ten alternatives and three exact final-rank materials. Source rows stay immutable.
export function effectiveRankItem(row,sourceOffer=null){
 const original=rankMaterialOriginal(row?.id);
 return original?Object.freeze({...row,sourceConsumer:row.consumer,sourceHold:row.hold,consumer:'official.rank.material',sink:'atomic_promotion',hold:null,rankAlternativeFor:original,activation:'OWNER_APPROVED_OFFLINE_20261216'}):isOfficialRankSourceMaterial(row?.id)?Object.freeze({...row,sourceConsumer:row.consumer,sourceHold:row.hold,consumer:'official.rank.material',sink:'atomic_promotion',rankSourceChest:OFFICIAL_RANK_SOURCE_CHEST,sourceOffer:row.offer,route:sourceOffer?'LOCAL_EARNED_OFFER':row.route,offer:sourceOffer?Object.freeze({...sourceOffer,id:'d04-earned-'+row.id}):row.offer,activation:'OWNER_APPROVED_OFFLINE_20261216'}):row;
}
