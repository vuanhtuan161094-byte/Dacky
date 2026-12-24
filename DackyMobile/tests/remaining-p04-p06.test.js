import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,doAction,migrateSave,quoteEarnedItem} from '../src/engine.js';
import {archivedProductItem,retiredProductEvent} from '../src/product-scope.js';
import {allianceReceiptView,endgameReceiptView,fieldChoiceView,towerGuidance} from '../src/remaining-p04-p06.js';
const now=1800000000000;
test('P04 actual gold and local deliveries distinct from service and historic combined ledger',()=>{
 const s=createNewGame('P04',now);s.gameplay.guildDonation=500;s.gameplay.r4.contribution=10;
 s.d08Runtime.events=[{event:'allianceContributionSettled',order:'gold1',volume:120},{event:'allianceContributionSettled',order:'gold1',volume:120},{event:'allianceContributionSettled',order:'invalid',volume:-5},{event:'convoyDelivered',order:'convoy1'},{event:'convoyDelivered',order:'convoy1'}];
 s.d08Runtime.convoyLog=[{id:'convoy2',status:'HELD',delivered:0},{id:'convoy1',status:'SETTLED',delivered:30,kind:'resource',resource:'food',from:'capital',to:'node-002'}];
 const before=JSON.stringify(s),m=allianceReceiptView(s);assert.equal(m.gold,120);assert.equal(m.paidOrders,1);assert.equal(m.servicePoints,10);assert.equal(m.legacyAggregate,500);assert.equal(m.deliveredOrders,1);assert.equal(m.recent[0].delivered,30);assert.equal(JSON.stringify(s),before);
});
test('P05 exact 25 Boss / 19 waves: preserve legacy clears, do not infer earned receipt or alias',()=>{
 const s=createNewGame('P05',now),m=endgameReceiptView(s,8);assert.equal(m.bosses.length,25);assert.equal(new Set(m.bosses.map(x=>x.id)).size,25);assert.equal(m.waveTotal,19);assert.equal(m.bossReceipts,0);assert.equal(m.recordedWaves,0);
 const b=m.bosses[0],f=m.doors[0];s.world.pveWins??={};s.world.pveWins[b.id]=true;s.d08Runtime.buzhouWaves={[f.id]:1};
 const id=Number(b.id.split(':')[1]);s.d08Runtime.events=[{event:'advancedBossWon',bossId:id},{event:'advancedBossWon',bossId:id},{event:'advancedBossWon',bossId:999999},{event:'buzhouFloorWon',floor:999}];
 const v=endgameReceiptView(s,8);assert.equal(v.bossReceipts,1);assert.equal(v.doorReceipts,0);assert.equal(v.recordedWaves,1);assert.equal(v.doors[0].receipt,false);
});
test('P05/P06 field and tower remain read-only canonical current conditions',()=>{
 const s=createNewGame('P06',now);s.world.storyStage=0;assert.equal(fieldChoiceView(s,now).ready,false);s.world.storyStage=3;s.resources.food=10000;
 const a=fieldChoiceView(s,now);assert.equal(a.ready,true);assert.equal(a.freeRemaining,1);
 s.levels.citadel=4;assert.equal(towerGuidance(s,now).focus,'citadel');s.levels.citadel=5;s.heroes.forEach(h=>{h.level=1;h.highestLevel=1;h.assigned=false;});assert.equal(towerGuidance(s,now).focus,'growth');
 s.heroes[0].highestLevel=20;assert.equal(towerGuidance(s,now).focus,'formation');
 s.heroes[0].assigned=true;s.heroes[0].combatVitality=100;assert.equal(towerGuidance(s,now).reason,'');
 s.d08Runtime.tower={day:Math.floor(now/86400000),used:10};assert.match(towerGuidance(s,now).reason,/Hết 10 lượt/);assert.equal(towerGuidance(s,now).remaining,0);
});

test('A scope retains promotion materials, blocks archived offers and sunsets accrued benefits once',()=>{
 let s=createNewGame('A-scope',now);
 for(const id of ['4915','4805','4806','4807','4406','6256','6625','95001']){assert.ok(archivedProductItem(id));assert.equal(quoteEarnedItem(s,id,now),null);}
 for(let id=95821;id<=95830;id++)assert.equal(archivedProductItem(id),false);
 assert.equal(retiredProductEvent('sale_11_11'),true);assert.equal(retiredProductEvent('first_topup'),false);
 assert.throws(()=>doAction(s,{type:'claimLiveEvent',eventId:'sale_11_11'},now));
 assert.throws(()=>doAction(s,{type:'claimVipGift'},now));
 delete s.gameplay.r4.retiredBenefits;s.gameplay.r4.onlineSeconds=300;s.gameplay.r4.vipClaim=-1;s.stats.upgrades=30;
 s=migrateSave(s,now);assert.deepEqual(s.gameplay.r4.retiredBenefits.minutes,[5]);assert.ok(s.gameplay.r4.retiredBenefits.vip>0);
 s=doAction(s,{type:'claimOnlineGift',minutes:5},now);s=doAction(s,{type:'claimVipGift'},now);
 assert.throws(()=>doAction(s,{type:'claimOnlineGift',minutes:5},now));assert.throws(()=>doAction(s,{type:'claimVipGift'},now));
});

import {ITEMS} from '../src/catalog.js';
import {earnedItemQuotes,quoteItemPurchase,quoteArtifactPurchase,quoteXuPurchase,xuShopQuotes} from '../src/engine.js';
import {d04XuSkus} from '../src/d04-runtime.js';
import {LIVE_EVENTS,eventQuote} from '../src/live-source-p1.js';
// Compare actual purchase/claim consumers, not old offer descriptions.
test('release E: retired store and event boundaries, no new currency or reactivation',()=>{
 const s=createNewGame('release legacy',now),held=['4915','4805','4806','4807','4406','6256','6625','95001'];
 s.resources.jade=100;s.resources.gold=10000;
 for(const id of held){
  assert.equal(quoteEarnedItem(s,id,now),null,id);
  for(const item of ITEMS.filter(i=>String(i.mobileSourceId)===id)){
   assert.equal(quoteItemPurchase(s,item.id,1),null,id);assert.equal(quoteArtifactPurchase(s,item.id),null,id);
  }
 }
 const allowedXu=new Set(['4712','4713','95601','95602','95603','8747']);
 for(const sku of d04XuSkus){
  if(!allowedXu.has(String(sku.definitionId)))assert.equal(quoteXuPurchase(s,sku.skuId,now)?.available,false,sku.skuId);
 }
 assert.ok(xuShopQuotes(s,now).every(q=>q&&allowedXu.has(String(q.sku.definitionId))));
 assert.ok(earnedItemQuotes(s,now).every(q=>!archivedProductItem(q.item.mobileSourceId)&&!archivedProductItem(q.rare?.target?.mobileSourceId)));
 assert.deepEqual(LIVE_EVENTS.filter(x=>retiredProductEvent(x.id)).map(x=>x.id).sort(),['black_friday','sale_11_11']);
 for(const e of LIVE_EVENTS.filter(x=>retiredProductEvent(x.id))){
  const before=JSON.stringify(s);assert.equal(eventQuote(s,e,now).available,false);assert.throws(()=>doAction(s,{type:'claimLiveEvent',eventId:e.id},now));assert.equal(JSON.stringify(s),before);
 }
});
