import test from 'node:test';import assert from 'node:assert/strict';
import {OFFICIAL_RANKS,OFFICIAL_ALTERNATIVES,officialPromotionQuote,settleOfficialPromotion,normalizeOfficialRank,OFFICIAL_RANK_SOURCE_CHEST,isOfficialRankSourceMaterial} from '../src/official-rank.js';
import {D08_ACTIVE_ITEM_ROWS,d08Item} from '../src/d08-content-runtime.js';
import {ITEMS} from '../src/catalog.js';
import {createNewGame,doAction,migrateSave,quoteEarnedItem,storageCapacity,quoteItemPurchase} from '../src/engine.js';
const now=1810000000000;
const item=id=>ITEMS.find(i=>String(i.mobileSourceId)===String(id)&&i.type==='vật phẩm');
test('18 named ranks and all ten alternate inputs have exact catalog IDs, live consumers and offers',()=>{
 assert.equal(OFFICIAL_RANKS.length,18);assert.equal(Object.keys(OFFICIAL_ALTERNATIVES).length,10);
 for(const [id,alt] of Object.entries(OFFICIAL_ALTERNATIVES)){assert.ok(item(id),id);assert.ok(item(alt),alt);assert.equal(d08Item(alt).rankAlternativeFor,id);assert.equal(d08Item(alt).hold,null);assert.ok(d08Item(alt).offer);assert.ok(D08_ACTIVE_ITEM_ROWS.includes(d08Item(alt)));}
 for(const row of OFFICIAL_RANKS){const s={levels:{citadel:row.citadel},fame:row.fame,resources:{gold:row.consumeGold},gameplay:{official:row.requiresRank,questVouchers:0},d08Runtime:{},items:row.materials.flatMap(m=>Array(m.count).fill(item(m.alternative||m.id).id))};
 const q=officialPromotionQuote(s,ITEMS);assert.equal(q.available,true,row.name);const fail={...s,resources:{gold:row.consumeGold-1}};assert.equal(officialPromotionQuote(fail,ITEMS).available,false);
 assert.equal(officialPromotionQuote(s,ITEMS,{minimumRank:row.rank+1,maximumRank:row.rank+2}).available,false);
 settleOfficialPromotion(s,ITEMS,now);assert.equal(s.gameplay.official,row.rank);assert.equal(s.gameplay.questVouchers,row.reward.questVouchers);assert.equal(s.resources.gold,0);assert.equal(s.items.length,0);assert.equal(s.d08Runtime.officialPromotionReceipts[row.id].rank,row.rank);
 }
});
test('real action uses one quote, alternate plus original, atomic debit and one reward; old rank 19 survives',()=>{
 let s=createNewGame('Quan chức',now);s.levels.citadel=8;s.levels.storehouse=8;s.gameplay.official=3;s.fame=10000;s.resources.gold=8000;s.items.push(item(4701).id,item(95823).id,item(95824).id);
 const before=s.gameplay.questVouchers;const fail=structuredClone(s);fail.items=fail.items.filter(i=>i!==item(95824).id);
 assert.throws(()=>doAction(fail,{type:'officialPromote'},now),/thăng quan/);assert.equal(fail.resources.gold,8000);
 s=doAction(s,{type:'officialPromote',commandId:'rank4-test'},now);assert.equal(s.gameplay.official,4);assert.equal(s.gameplay.questVouchers,before+50);assert.equal(s.resources.gold,0);assert.ok(!s.items.includes(item(95823).id));
 const repeated=doAction(s,{type:'officialPromote',commandId:'rank4-test'},now);assert.equal(repeated.gameplay.questVouchers,s.gameplay.questVouchers);assert.equal(repeated.gameplay.official,4);
 s.gameplay.official=19;s=migrateSave(s,now);assert.equal(s.gameplay.official,19);assert.equal(normalizeOfficialRank(19),19);assert.equal(officialPromotionQuote(s,ITEMS).maxed,true);
});
test('D08 earned alternatives use existing prices and gates; no source realm activation',()=>{
 let s=createNewGame('Đổi vật liệu',now);s.levels.market=1;s.heroes[0].highestLevel=65;s.gameplay.questVouchers=1000;
 const q=quoteEarnedItem(s,'95821',now);assert.ok(q);assert.equal(q.row.offer.vouchers,22);assert.equal(q.row.consumer,'official.rank.material');
 const caps=createNewGame('Kho',now);caps.levels.citadel=30;caps.levels.storehouse=30;assert.ok(storageCapacity(caps,'gold')>=300000);
});

test('rank 17–18 source chest 9014 uses the existing earned offer and exact opening rewards',()=>{
 const box=item('9014'),opening=box.mobileOpening;
 assert.equal(box.useEffect.kind,'mobileChest');assert.equal(opening.mode,'random');assert.equal(opening.rewards.length,24);
 for(const id of ['8941','8942','8943'])assert.ok(opening.rewards.some(r=>r.link==='vat-pham/'+id));
 for(const r of opening.rewards){const [,category,id]=r.link.match(/^(vat-pham|phap-bao)\/(.+)$/)||[];assert.ok(ITEMS.some(i=>String(i.mobileSourceId)===id&&i.fieldProvenance?.mobileSourceId?.sourceTable===category),r.link);assert.ok(!d08Item(id)?.hold,r.link);}
 let s=createNewGame('Nguồn thăng quan',now);s.levels.market=1;s.heroes[0].highestLevel=65;s.gameplay.questVouchers=1000;
 const q=quoteEarnedItem(s,'9014',now);assert.ok(q?.available,q?.reason);assert.equal(q.row.offer.vouchers,104);assert.equal(q.row.offer.qty,1);
 const before=s.items.filter(id=>id===box.id).length,vouchers=s.gameplay.questVouchers;
 s=doAction(s,{type:'buyEarnedItem',sourceId:'9014',commandId:'rank-source-9014-buy'},now);assert.equal(s.gameplay.questVouchers,vouchers-104);assert.equal(s.items.filter(id=>id===box.id).length,before+1);assert.equal(quoteEarnedItem(s,'9014',now).available,false);
 const beforeOpen=s.items.slice(),counts=id=>beforeOpen.filter(i=>i===id).length;
 s=doAction(s,{type:'useItem',itemId:box.id,commandId:'rank-source-9014-open'},now+1);assert.equal(s.items.filter(id=>id===box.id).length,before);
 assert.ok(opening.rewards.some(r=>{const [,category,sourceId]=r.link.match(/^(vat-pham|phap-bao)\/(.+)$/)||[];const target=ITEMS.find(i=>String(i.mobileSourceId)===sourceId&&i.fieldProvenance?.mobileSourceId?.sourceTable===category);return target&&s.items.filter(id=>id===target.id).length>counts(target.id);}), 'one existing source reward must reach inventory');
});


test('final rank material rows declare the actual promotion sink, not a reserved event exchange',()=>{
 for(const id of ['8941','8942','8943']){assert.ok(isOfficialRankSourceMaterial(id));const r=d08Item(id);assert.equal(r.consumer,'official.rank.material');assert.equal(r.sink,'atomic_promotion');assert.equal(r.rankSourceChest,OFFICIAL_RANK_SOURCE_CHEST);assert.equal(r.sourceConsumer,'quest.event.exchange');assert.equal(r.sourceOffer,null);assert.equal(r.offer.vouchers,d08Item('9014').offer.vouchers);assert.equal(r.offer.qty,1);assert.equal(r.route,'LOCAL_EARNED_OFFER');}
 assert.equal(isOfficialRankSourceMaterial('4701'),false);
});
test('eight archived IDs remain in the catalog and are not newly sold by earned or NPC offers',()=>{
 const s=createNewGame('Bảo lưu vật phẩm',now);s.levels.market=1;s.heroes[0].highestLevel=65;s.gameplay.questVouchers=1000;
 for(const id of ['4915','4805','4806','4807','4406','6256','6625','95001']){const r=item(id);assert.ok(r,id);assert.equal(quoteEarnedItem(s,id,now),null,id);assert.equal(quoteItemPurchase(s,r.id),null,id);}
});

test('deterministic final rank material offers share the existing earned shop quota and preserve receipts',()=>{
 let s=createNewGame('Nguồn trực tiếp',now);s.levels.market=1;s.heroes[0].highestLevel=65;s.gameplay.official=16;s.gameplay.questVouchers=1000;
 for(const id of ['8941','8942','8943']){const q=quoteEarnedItem(s,id,now);assert.ok(q?.available,q?.reason);assert.equal(q.row.offer.vouchers,104);const before=s.gameplay.questVouchers,n=s.items.filter(i=>i===item(id).id).length;
 s=doAction(s,{type:'buyEarnedItem',sourceId:id,commandId:'rank-direct-'+id},now);assert.equal(s.gameplay.questVouchers,before-104);assert.equal(s.items.filter(i=>i===item(id).id).length,n+1);assert.equal(quoteEarnedItem(s,id,now).available,false);
 const repeat=doAction(s,{type:'buyEarnedItem',sourceId:id,commandId:'rank-direct-'+id},now);assert.equal(repeat.gameplay.questVouchers,s.gameplay.questVouchers);
 }
 assert.equal(s.d08Runtime.earnedShop.used,3);assert.equal(quoteEarnedItem(s,'8941',now+86400000).available,true);
 const limit=structuredClone(s);limit.d08Runtime.earnedShop.used=10;assert.equal(quoteEarnedItem(limit,'9014',now).available,false);
 const maxed=structuredClone(s);maxed.gameplay.official=18;assert.equal(quoteEarnedItem(maxed,'8941',now+86400000).available,false);
 const poor=structuredClone(s);poor.gameplay.questVouchers=103;assert.equal(quoteEarnedItem(poor,'8941',now+86400000).available,false);
});
