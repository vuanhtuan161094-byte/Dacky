import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,migrateSave,advance,doAction,previewPracticeDuel,towerPendingTotals,unlockedChapter} from '../src/engine.js';
import {HEROES,WORLD_NODES} from '../src/catalog.js';
import {MIL_R7,militaryEnergy,marchEnergyCost,towerTarget,freeTowerEntry} from '../src/mil-r7.js';
import {towerRow} from '../src/d08-content-runtime.js';
import {TERRITORY_HOME,territoryFind,validateTerritoryOrder} from '../src/territory-r5.js';
import {militaryPreview} from '../src/world-command.js';
const now=1810000000000;
function towerFixture(){
 const s=createNewGame('MIL R7',now),h=s.heroes[0],def=HEROES.find(x=>x.id!==h.id&&x.mobileSourceId);
 s.levels.citadel=5;h.level=300;h.highestLevel=300;
 s.heroes.push({id:def.id,level:300,highestLevel:300,xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0});
 s.resources.gold=0;s.resources.food=0;s.d08Runtime.tower={day:Math.floor(now/86400000),used:8};
 return migrateSave(s,now);
}
test('MIL-R7 migration and recovery; max 240 and exact 1/min',()=>{
 const s=createNewGame('Energy',now),id=s.heroes[0].id;
 assert.equal(militaryEnergy(s.heroes[0]),240);assert.equal(MIL_R7.max,240);
 delete s.heroes[0].militaryEnergy;delete s.heroes[0].militaryEnergyAt;
 let x=migrateSave(s,now);assert.equal(x.version,4);assert.equal(militaryEnergy(x.heroes[0]),240);
 x.heroes[0].militaryEnergy=0;x.heroes[0].militaryEnergyAt=now;
 x=advance(x,now+60000).state;assert.equal(militaryEnergy(x.heroes[0]),1);assert.equal(x.heroes[0].id,id);
 x=advance(x,now+14400000).state;assert.equal(militaryEnergy(x.heroes[0]),240);
 const city=WORLD_NODES.find(n=>n.kind==='Danh thành');assert.equal(marchEnergyCost(x,{nodeId:city.id}),8);assert.equal(marchEnergyCost(x,{nodeId:city.id,territoryOrder:'raid'}),4);assert.equal(marchEnergyCost(x,{nodeId:city.id,sourceEvent:{kind:'war'}}),0);
});
test('MIL-R7 actual G03 raid charges only accepted order, no HL recovery in flight',()=>{
 let s=createNewGame('Energy march',now),h=s.heroes[0],unit=Object.keys(s.army).find(id=>s.army[id]>0);
 s=doAction(s,{type:'setSourceTroops',heroId:h.id,troopId:unit,count:s.army[unit]},now);
 const draft={type:'march',territoryOrder:'raid',originCityId:'capital',commanderIds:[h.id],sourceOwned:true,combatMode:'squad-auto'};
 const n=territoryFind('flat',1,TERRITORY_HOME.x,TERRITORY_HOME.y,null,s,site=>{try{validateTerritoryOrder(s,site.id,'raid',now,unlockedChapter(s));militaryPreview(s,{...draft,nodeId:site.id});return true}catch{return false}});
 assert.ok(n);const a={...draft,nodeId:n.id},before=JSON.stringify(s),quote=militaryPreview(s,a);assert.equal(quote.energyCost,4);assert.equal(JSON.stringify(s),before);
 const poor=structuredClone(s);poor.heroes[0].militaryEnergy=3;assert.throws(()=>doAction(poor,a,now),/Hành lực/);assert.equal(poor.heroes[0].militaryEnergy,3);
 let next=doAction(s,a,now);assert.equal(militaryEnergy(next.heroes[0]),236);const due=next.queues.march.finishAt;
 next=advance(next,Math.min(now+60000,due-1)).state;assert.equal(militaryEnergy(next.heroes[0]),236);
});
test('MIL-R7 actual tower finite admission, first clear and replay; replay preserves high-water, fame, assignments and overflow ledger',()=>{
 let s=towerFixture(),id=s.heroes[0].id,other=s.heroes[1].id,row=towerRow(1);
 assert.equal(freeTowerEntry(s,now).remaining,2);
 s=doAction(s,{type:'duel',mode:'tower',commanderIds:[other],commandId:'mil-r7-first'},now);
 assert.equal(s.reports[0].victory,true);assert.equal(s.world.towerFloor,1);assert.equal(s.d08Runtime.tower.used,9);assert.equal(s.reports[0].towerFirstClear,true);
 assert.equal(s.heroes.find(h=>h.id===id).assigned,true);assert.equal(s.heroes.find(h=>h.id===other).assigned,false);
 const fame=s.fame,pending=towerPendingTotals(s),before=JSON.stringify(s);
 assert.throws(()=>doAction(s,{type:'duel',mode:'tower',towerFloor:3,commanderIds:[id]},now));
 assert.equal(JSON.stringify(s),before);
 s=doAction(s,{type:'duel',mode:'tower',towerFloor:1,commanderIds:[id],commandId:'mil-r7-repeat'},now);
 const report=s.reports[0];assert.equal(report.victory,true);assert.equal(s.world.towerFloor,1);assert.equal(s.d08Runtime.tower.used,10);assert.equal(s.fame,fame);assert.deepEqual(towerPendingTotals(s),pending);
 assert.deepEqual(report.towerFarm.expected,{gold:Math.floor(row[8]/2),food:Math.floor(row[9]/2)});assert.deepEqual(report.towerFarm.commanderIds,[id]);assert.equal(militaryEnergy(s.heroes[0]),240);
 const again=doAction(s,{type:'duel',mode:'tower',towerFloor:1,commanderIds:[id],commandId:'mil-r7-repeat'},now);
 assert.equal(again.d08Runtime.tower.used,10);assert.equal(again.combatSequence,s.combatSequence);assert.equal(again.world.towerFloor,1);
 assert.throws(()=>doAction(s,{type:'duel',mode:'tower',towerFloor:1,commanderIds:[id]},now),/Hết 10 lượt/);assert.equal(freeTowerEntry(s,now+86400000).remaining,10);
});
test('MIL-R7 PK practice uses real resolver without state/reward mutation',()=>{
 const s=towerFixture(),ids=s.heroes.map(h=>h.id),before=JSON.stringify(s);
 const r=previewPracticeDuel(s,ids,7);assert.equal(r.fighters.length,2);assert.ok(r.rounds.length>0);assert.equal(JSON.stringify(s),before);assert.throws(()=>previewPracticeDuel(s,[ids[0],ids[0]],7));
});
