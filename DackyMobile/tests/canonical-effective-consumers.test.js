import test from 'node:test';import assert from 'node:assert/strict';
import {createNewGame} from '../src/engine.js';
import {convoyBuildingEffects,d05TradeQuote} from '../src/d05-runtime.js';
import {D07_CYCLES as oldRows,d07CycleQuote as oldQuote} from '../src/d08-content-runtime.js';
import {D07_CYCLES,d07CycleQuote} from '../src/d07-flex-runtime.js';
const now=1800000000000;
test('D05 source building bonuses are local, exact, and not global',()=>{
 const s=createNewGame('D05 canonical',now);s.levels.caravan=10;s.levels.stable=5;
 s.cities.push({id:'c',nodeId:'c',level:1,buildings:{caravan:3,stable:2},plots:{}});s.world.captures.push('c');
 assert.deepEqual(convoyBuildingEffects(s),{speedPct:10,capacityPct:5});
 assert.deepEqual(convoyBuildingEffects(s,'c'),{speedPct:3,capacityPct:2});
 assert.deepEqual(convoyBuildingEffects(s,'unknown'),{speedPct:0,capacityPct:0});
 s.levels.embassy=0;s.world.guildLevel=0;
 assert.ok(Math.abs(d05TradeQuote(s,'food','gold',100,now).fee-.18)<1e-9);
});
test('D07 compatibility uses one actual flex policy and rejects future receipts',()=>{
 assert.equal(oldRows,D07_CYCLES);assert.equal(oldQuote,d07CycleQuote);
 const s=createNewGame('D07 canonical',now),row=D07_CYCLES.find(x=>x.id==='d07-flex-day-develop');
 s.d08Runtime.events=[{event:'developmentCompleted',at:now+1,count:1}];
 assert.equal(d07CycleQuote(s,row,now).ready,false);
 s.d08Runtime.events[0].at=now;assert.equal(d07CycleQuote(s,row,now).ready,true);
});

import {D06_CITIES} from '../src/d06-world-data.js';
import {getMountainBattles,getEndgameBattles} from '../src/pve-campaign.js';
import {namedCityCap} from '../src/d06-geography.js';
import {SET_MILESTONES,sourceSetEffects} from '../src/e02-equipment-plan.js';
import {MOBILE_SOURCE_DATABASE,ITEMS} from '../src/catalog.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {artifactManaCost} from '../src/combat/army-artifacts.js';
import {PRODUCT_POLICY} from '../src/combat/product-v13.js';
import {d08Item} from '../src/d08-content-runtime.js';
test('D07 achievements validate actual IDs, deduplicate receipts and preserve P05 legacy hold',()=>{
 const s=createNewGame('D07 exact',now),city=D06_CITIES[0].id,boss=getEndgameBattles().find(n=>n.kind==='Boss'),mountain=getMountainBattles(4)[0];
 assert.ok(boss&&mountain);
 s.world.pveWins??={};s.world.pveWins[boss.id]=true;
 const q=id=>d07CycleQuote(s,D07_CYCLES.find(r=>r.id===id),now);
 assert.equal(q('d07-ach-boss-1').count,0);
 s.d08Runtime.events=[{event:'advancedBossWon',bossId:999999},{event:'advancedBossWon',bossId:Number(boss.id.split(':')[1])},{event:'advancedBossWon',bossId:Number(boss.id.split(':')[1])},{event:'buzhouFloorWon',floor:999},{event:'buzhouFloorWon',floor:1},{event:'mountainFloorWon',target:mountain.id},{event:'mountainFloorWon',target:'elfland:999999:1'},{event:'namedCitySiegeWon',target:city},{event:'namedCitySiegeWon',target:Number(city)},{event:'namedCitySiegeWon',target:'fake'}];
 for(const id of ['d07-ach-boss-1','d07-ach-buzhou-1','d07-ach-mountain-1','d07-ach-namedcity-1'])assert.equal(q(id).count,1,id);
});
test('D05 effective city cap retains existing runtime override',()=>{
 assert.deepEqual([1,8,16,24,30].map(citadel=>namedCityCap({levels:{citadel}})),[1,2,3,4,4]);
});
test('D04 151 source artifact IDs resolve with explicit MP policy and offline set milestones are all active',()=>{
 const index=buildSourceIndex(MOBILE_SOURCE_DATABASE),rows=Object.values(index.artifacts);
 assert.equal(rows.length,151);
 const unknown=rows.filter(a=>a.manaCost===null).map(a=>a.id).sort();assert.deepEqual(unknown,['8825','8827','8838']);
 for(const a of rows){assert.equal(a.status,'MAPPED',a.id);assert.ok(a.ops.length,a.id);assert.ok(Number.isSafeInteger(a.requiredLevel)&&a.occupation,a.id);assert.ok(Number.isSafeInteger(artifactManaCost(a,PRODUCT_POLICY)),a.id);}
 assert.equal(d08Item('8906').hold,null);assert.equal(artifactManaCost(index.artifacts['8906'],PRODUCT_POLICY),250);assert.equal(SET_MILESTONES.length,43);
 const held=SET_MILESTONES.flatMap(s=>s.milestones.filter(m=>m.status==='HOLD'));
 assert.equal(held.length,0);assert.equal(SET_MILESTONES.flatMap(s=>s.milestones).filter(m=>m.evidence==='OFFLINE_BALANCE_V1').length,18);
});

import {resolveArmyBattle} from '../src/combat/army-battle.js';
import {D08_TROOPS} from '../src/d08-runtime-data.js';
import {quoteBattleArtifacts} from '../src/battle-command-ui.js';
import {ARTIFACT_SLOTS} from '../src/source-v4.js';
const combatIndex=buildSourceIndex(MOBILE_SOURCE_DATABASE);
const combatHeroes=Object.keys(combatIndex.heroes);
const combatTroops=Object.fromEntries(D08_TROOPS.map(t=>[t.id,{id:t.id,mobileSourceId:t.id,attack:t.stats['Công'],defense:t.stats['Thủ'],life:t.stats['Máu'],speed:t.stats['Tốc'],role:'infantry',lane:'front'}]));
const combatSide=(i,id,gear={},arts=[],mp=3000)=>({heroId:combatHeroes[i],instanceId:'balance-'+i,level:150,vitality:100000,maxVitality:100000,mana:mp,maxMana:mp,equippedArtifactIds:arts,ownedArtifactIds:arts,roundCommands:{1:{artifactId:arts[0]??null,artifactId2:null},2:{artifactId:null,artifactId2:null}},stacks:[{id,count:5000}],stance:'balanced',morale:80,equipmentSet:gear});
const battle=(a,b,seed=17,siege=null,policy={})=>resolveArmyBattle({index:combatIndex,troops:combatTroops,sides:[a,b],seed,siege,policy:{...PRODUCT_POLICY,maxRounds:2,...policy}});
const event=(r,type,side,round)=>r.events.find(e=>e.type===type&&e.side===side&&e.round===round);
test('offline balance: all 18 exact source milestones alter actual native HP combat, not only labels',()=>{
 let count=0;
 for(const s of SET_MILESTONES)for(const m of s.milestones.filter(x=>x.evidence==='OFFLINE_BALANCE_V1')){
  const k=m.keys[0],full=sourceSetEffects([{sourceName:s.name,count:m.pieces}]),off={...full,[k]:0},tag=s.name+' '+m.pieces;
  if(k==='siegeAttack'){
   const wall={hp:100000000,armor:20},a=battle(combatSide(0,'1003',full),combatSide(1,'1001'),17,wall),b=battle(combatSide(0,'1003',off),combatSide(1,'1001'),17,wall);
   assert.ok(event(a,'wallHit',0,1).amount>event(b,'wallHit',0,1).amount,tag);
   const field=battle(combatSide(0,'1003',full),combatSide(1,'1001')),fieldOff=battle(combatSide(0,'1003',off),combatSide(1,'1001'));
   assert.equal(event(field,'hpDamage',0,1).amount,event(fieldOff,'hpDamage',0,1).amount,tag);
  }else if(k==='cityDefense'){
   const wall={hp:1,armor:0},a=battle(combatSide(0,'1003'),combatSide(1,'1001',full),17,wall),b=battle(combatSide(0,'1003'),combatSide(1,'1001',off),17,wall);
   assert.ok(event(a,'hpDamage',0,2).amount<event(b,'hpDamage',0,2).amount,tag);
   const field=battle(combatSide(0,'1003'),combatSide(1,'1001',full)),fieldOff=battle(combatSide(0,'1003'),combatSide(1,'1001',off));
   assert.equal(event(field,'hpDamage',0,1).amount,event(fieldOff,'hpDamage',0,1).amount,tag);
  }else if(k==='shieldPetrify'){
   let found=false;
   for(let seed=1;seed<=128&&!found;seed++){
    const a=battle(combatSide(0,'1003'),combatSide(1,'1001',full),seed);
    if(!event(a,'equipmentPetrify',1,1))continue;
    const b=battle(combatSide(0,'1003'),combatSide(1,'1001',off),seed);
    assert.ok(event(a,'hpDamage',0,1).amount<event(b,'hpDamage',0,1).amount,tag);
    const noShield=battle(combatSide(0,'1003'),combatSide(1,'1000',full),seed);
    assert.ok(!noShield.events.some(e=>e.type==='equipmentPetrify'),tag);
    found=true;
   }
   assert.ok(found,tag);
  }else assert.fail('Unexpected effect '+k);
  count++;
 }
 assert.equal(count,18);
 const set=sourceSetEffects([{sourceName:'Bộ Câu Mang',count:2}]);
 const old=battle(combatSide(0,'1003'),combatSide(1,'1001',set),17,null,{offlineBalanceV1:false});
 assert.ok(!old.events.some(e=>e.type==='equipmentPetrify'));
});
test('8906: actual cast costs 250 MP, applies same-round damage penalty and UI follows policy',()=>{
 const a=combatSide(0,'1003',{},['8906']),b=combatSide(1,'1001');
 const active=battle(a,b),control=battle(combatSide(0,'1003'),b);
 const cast=event(active,'artifactCast',0,1);assert.equal(cast.artifactId,'8906');assert.equal(cast.manaCost,250);
 assert.ok(event(active,'sealPassive',0,1));
 assert.ok(event(active,'hpDamage',1,1).amount<event(control,'hpDamage',1,1).amount);
 assert.equal(active.rounds[0].sides[0].mana,2750);
 assert.ok(!event(active,'sealPassive',0,2));
 const low=battle(combatSide(0,'1003',{},['8906'],249),b);assert.ok(!event(low,'artifactCast',0,1));assert.ok(!event(low,'sealPassive',0,1));
 const legacy=battle(a,b,17,null,{offlineBalanceV1:false});assert.ok(!event(legacy,'artifactCast',0,1));
 const item=ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)==='8906');assert.ok(item);
 const hero={equipment:{[ARTIFACT_SLOTS[0]]:item.id}},q=quoteBattleArtifacts(hero,a).find(x=>x.id==='8906');
 assert.ok(q.eligible);assert.equal(q.cost,250);assert.match(q.effect,/25%/);
 const old=quoteBattleArtifacts(hero,a,[],{...PRODUCT_POLICY,offlineBalanceV1:false}).find(x=>x.id==='8906');assert.ok(!old.eligible);assert.equal(old.cost,1000);
});
