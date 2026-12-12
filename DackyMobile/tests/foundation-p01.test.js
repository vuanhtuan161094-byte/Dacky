import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,doAction,migrateSave,quoteTrainingOrder,rareTrainingMaterialDemand,quoteCityTrade,cityEconomyForecast,foundationProgression} from '../src/engine.js';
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
