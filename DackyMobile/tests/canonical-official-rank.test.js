import test from 'node:test';import assert from 'node:assert/strict';
import {OFFICIAL_RANKS,OFFICIAL_ALTERNATIVES,officialPromotionQuote,settleOfficialPromotion,normalizeOfficialRank} from '../src/official-rank.js';
import {D08_ACTIVE_ITEM_ROWS,d08Item} from '../src/d08-content-runtime.js';
import {ITEMS} from '../src/catalog.js';
import {createNewGame,doAction,migrateSave,quoteEarnedItem,storageCapacity} from '../src/engine.js';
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