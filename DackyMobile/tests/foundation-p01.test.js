import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,doAction,migrateSave,quoteTrainingOrder,rareTrainingMaterialDemand,quoteCityTrade,cityEconomyForecast,foundationProgression,quoteGemImpact,combatSkillImpact,foundationQuestPlan,quoteXuPurchase,heroCombatDetails} from '../src/engine.js';
import {worldOffer} from '../src/simulated-world.js';
import {TROOPS,ITEMS} from '../src/catalog.js';
import {getEndgameBattles} from '../src/pve-campaign.js';
const now=1800000000000;
test('P01 existing field credits allow free plus two extra visits, exactly once and across reload',()=>{
 let s=createNewGame('P01-field',now);s.world.storyStage=3;s.resources.food=10000;s.gameplay.fieldTripBonus=2;
 assert.equal(worldOffer(s,now,'field').remaining,3);
 for(let i=0;i<3;i++){const a={type:'fieldEvent',commandId:'p01-field-'+i};s=doAction(s,a,now);const before=JSON.stringify(s.gameplay.fieldTrips);s=doAction(s,a,now);assert.equal(JSON.stringify(s.gameplay.fieldTrips),before);assert.equal(s.gameplay.fieldTripBonus,Math.max(0,2-i));assert.equal(worldOffer(s,now,'field').remaining,2-i);s=migrateSave(s,now);}
 assert.throws(()=>doAction(s,{type:'fieldEvent',commandId:'p01-field-extra'},now));
 assert.equal(worldOffer(s,now+86400000,'field').remaining,1);
});
test('P01 4404 failed action leaves existing credit and legacy counter intact',()=>{
 const s=createNewGame('P01-failure',now);s.world.storyStage=3;s.gameplay.fieldTripBonus=2;s.resources.food=0;
 const day=Math.floor(now/86400000);(s.gameplay.worldDays??={}).field=day;s.gameplay.fieldTrips=null;
 assert.equal(worldOffer(s,now,'field').remaining,2);
 assert.throws(()=>doAction(s,{type:'fieldEvent',commandId:'p01-field-failure'},now));
 assert.equal(s.gameplay.fieldTripBonus,2);
 s.gameplay.fieldTrips={day,used:100};assert.equal(worldOffer(s,now,'field').remaining,0);
});
test('P01 rare material demand is typed and requires actual other training gates',()=>{
 const s=createNewGame('P01-rare',now),t=TROOPS.find(x=>String(x.mobileSourceId)==='1040'),stone=ITEMS.find(x=>String(x.mobileSourceId)==='4713');
 assert.ok(t&&stone);s.levels.citadel=22;s.levels.barracks=22;s.population=1000;
 for(const k of Object.keys(s.resources))s.resources[k]=10000;
 s.items=s.items.filter(x=>x!==stone.id);
 assert.equal(rareTrainingMaterialDemand(s,now),false);
 s.d08Runtime.events=[{id:1,event:'advancedBossWon',bossId:1,target:'advanced:1',at:now,count:1}];
 const q=quoteTrainingOrder(s,t.id,20,null,now);assert.equal(q.only4713Missing,true);assert.equal(q.only4713Demand,true);assert.equal(q.ready,false);assert.equal(rareTrainingMaterialDemand(s,now),true);
 s.resources.food=0;assert.equal(rareTrainingMaterialDemand(s,now),false);s.resources.food=10000;
 s.items.push(stone.id,stone.id);assert.equal(rareTrainingMaterialDemand(s,now),false);assert.equal(quoteTrainingOrder(s,t.id,20,null,now).ready,true);
});
test('P01 market quote is pure and commit uses exact same rounded credit and quota',()=>{
 let s=createNewGame('P01-trade',now);s.levels.market=1;s.resources.food=1000;s.resources.gold=0;
 const before=JSON.stringify(s),q=quoteCityTrade(s,'capital','food','gold',100,now,true);
 assert.equal(JSON.stringify(s),before);assert.ok(q.ready,q.reason);assert.ok(q.max>=100);
 const out=doAction(s,{type:'trade',cityId:'capital',from:'food',to:'gold',amount:100,commandId:'p01-trade'},now);
 assert.equal(out.resources.food,s.resources.food-100);assert.equal(out.resources.gold,s.resources.gold+q.received);assert.equal(out.d08Runtime.trade.used,q.used+100);
 const repeat=doAction(out,{type:'trade',cityId:'capital',from:'food',to:'gold',amount:100,commandId:'p01-trade'},now);assert.equal(repeat.d08Runtime.trade.used,out.d08Runtime.trade.used);
});
test('P01 forecast and three-track evidence are derived without changing Save',()=>{
 const s=createNewGame('P01-derived',now),before=JSON.stringify(s),q=cityEconomyForecast(s,'capital',{food:20},now),p=foundationProgression(s,getEndgameBattles());
 assert.equal(JSON.stringify(s),before);assert.equal(q.rows.length,6);assert.equal(q.rows.find(x=>x.resource==='food').pct,20);assert.equal(cityEconomyForecast(s,'not-owned'),null);
 assert.equal(p.required.total,33);assert.equal(p.optional.total,15);assert.equal(p.bosses,0);assert.equal(p.buzhou,0);
});

// P01 final delta only: read-only previews, exact selected goal, integer trade and shared Xu consumer.
test('P01 marginal socket preview uses actual equipped gear without mutation',()=>{
 let s=createNewGame('P01-gem',now),h=s.heroes[0],item=id=>ITEMS.find(x=>String(x.mobileSourceId)===id),gear=item('7232'),yellow=item('7650'),red=item('7671'),other=item('7672');
 h.level=150;h.equipment.helmet=gear.id;h.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[yellow.id,red.id]}};s.levels.foundry=1;s.resources.gold=100000;s.items.push(other.id);
 const before=JSON.stringify(s),q=quoteGemImpact(s,h.id,gear.id,other.id);
 assert.equal(JSON.stringify(s),before);assert.ok(q.available);assert.equal(q.oldGem,red.id);assert.equal(q.active,true);
 const a=heroCombatDetails(h,s).stats;const after=doAction(s,{type:'socketGearGem',heroId:h.id,itemId:gear.id,gemId:other.id,replace:true,commandId:'p01-gem'},now),b=heroCombatDetails(after.heroes[0],after).stats;
 for(const v of q.values.filter(v=>Object.hasOwn(a,v.key))){assert.ok(Math.abs(v.from-a[v.key])<1e-8);assert.ok(Math.abs(v.to-b[v.key])<1e-8);}
 h.combatDurability={...h.combatDurability,[gear.id]:0};const broken=quoteGemImpact(s,h.id,gear.id,other.id);assert.equal(broken.active,false);assert.equal(broken.values.length,0);
});
test('P01 skill marginal individual caps and advanced threshold match frozen army formulas',()=>{
 const q=(name,level,advanced=false)=>combatSkillImpact({combatSkills:{[name]:{level,advanced}}},name);
 assert.equal(q('Truy kích',44).values[0].next,40);assert.ok(q('Truy kích',45).saturated);
 assert.equal(q('Truy kích',16,true).values[1].next,30);
 assert.equal(q('Tử chiến',37).saturated,true);assert.equal(q('Né chiêu',44).saturated,true);
 assert.equal(q('Trùng sinh',47).saturated,true);assert.equal(q('Ban phúc',49).next,50);
 assert.equal(q('Mưu lược',50).next,50);assert.equal(q('Mưu lược',50).advanceKnown,false);
});
test('P01 selected trade goal is the exact legal quote and fractional commit is rejected',()=>{
 const s=createNewGame('P01-goal',now);s.levels.market=1;s.resources.food=1000;s.resources.gold=0;
 const before=JSON.stringify(s),q={ready:false,claimed:false,need:100,count:0,objective:{kind:'event',event:'marketTradeSettled',need:100,countField:'volume'}},p=foundationQuestPlan(s,q,'UTC_DAY',now);
 assert.ok(p);assert.ok(quoteCityTrade(s,p.objective.cityId,p.objective.from,p.objective.to,p.objective.amount,now).ready);assert.equal(JSON.stringify(s),before);
 assert.throws(()=>doAction(s,{type:'trade',from:'food',to:'gold',amount:100.5},now));
 assert.equal(foundationQuestPlan(s,{...q,objective:{kind:'event',event:'cultivationCompleted',distinctDays:true},need:3},'UTC_ISO_WEEK',now),null);
});
test('P01 rare demand uses the real shared Xu shop and train debit, without free stones',()=>{
 let s=createNewGame('P01-xu',now),t=TROOPS.find(x=>String(x.mobileSourceId)==='1040'),stone=ITEMS.find(x=>String(x.mobileSourceId)==='4713');
 s.heroes[0].level=22;s.heroes[0].highestLevel=22;s.levels.citadel=22;s.levels.barracks=22;s.population=1000;s.d08Runtime.xu=100;
 for(const k of Object.keys(s.resources))s.resources[k]=10000;
 s.items=s.items.filter(x=>x!==stone.id);s.d08Runtime.events=[{id:1,event:'advancedBossWon',bossId:1,target:'advanced:1',at:now,count:1}];
 const q=quoteXuPurchase(s,'xu-4713',now);assert.ok(q.available);const a={type:'buyXu',skuId:'xu-4713',commandId:'p01-xu-buy'};
 s=doAction(s,a,now);assert.equal(s.d08Runtime.xu,76);assert.equal(s.items.filter(x=>x===stone.id).length,20);
 s=doAction(s,a,now);assert.equal(s.d08Runtime.xu,76);assert.equal(s.items.filter(x=>x===stone.id).length,20);
 assert.equal(s.d08Runtime.xuShop.used,1);
 s=doAction(s,{type:'train',troopId:t.id,count:20,commandId:'p01-xu-train'},now);
 assert.equal(s.items.filter(x=>x===stone.id).length,18);assert.equal(s.queues.training.count,20);
});
