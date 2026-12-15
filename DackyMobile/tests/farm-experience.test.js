import {farmGrantReset} from '../src/auto-farm-policy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame} from '../src/engine.js';
import {towerRow} from '../src/d08-content-runtime.js';
import {getMountainBattles,pveLock,pveSameDayCleared} from '../src/pve-campaign.js';
import {farmTowerQuote,newFarmSession,recordFarmSession,suggestFarmMountain,farmMountainRows,filterFarmMountains,farmLootLabel} from '../src/farm-experience.js';

test('PFE212 tower quote preserves frozen source and replay resource rate',()=>{
 const s=createNewGame('farm view',1810000000000);s.world.towerFloor=5;
 const row=towerRow(1),before=JSON.stringify(s),q=farmTowerQuote(s,1,true);
 assert.equal(q.gold,Math.floor(row[8]/2));assert.equal(q.food,Math.floor(row[9]/2));assert.equal(q.baseXp,row[10]);assert.equal(q.fame,0);
 assert.equal(farmTowerQuote(s,6,true),null);assert.equal(farmTowerQuote(s,1.5,true),null);assert.equal(farmTowerQuote(s,0,true),null);
 const next=farmTowerQuote(s,6,false);assert.equal(next.gold,towerRow(6)[8]);assert.equal(next.food,towerRow(6)[9]);assert.equal(JSON.stringify(s),before);
});
test('PFE212 session counters count actual delivered loot, not quoted or escrowed rewards',()=>{
 const session=newFarmSession(),r={type:'duel',mode:'tower',combatBattleId:'one',victory:true,loot:{gold:9,food:5},towerReward:{expected:{gold:90,food:50},pending:{gold:81,food:45}}};
 recordFarmSession(session,r);recordFarmSession(session,r);recordFarmSession(session,{type:'army',mode:'tower',combatBattleId:'wrong',victory:true,loot:{gold:999}});
 recordFarmSession(session,{type:'duel',mode:'tower',combatBattleId:'two',victory:false,loot:{}});
 assert.deepEqual(session,{battles:2,wins:1,losses:1,gold:9,food:5,lastId:'two'});
});
test('PFE212 mountain filters retain unlock, same-day repeat and G01 state',()=>{
 const s=createNewGame('mountain view',1810000000000);
 const suggestion=suggestFarmMountain(s,8);assert.ok(suggestion);assert.equal(pveLock(s,suggestion.node,8),'');
 const id=suggestion.location.ElflandID,n=suggestion.node;
 // Fresh accounts omit pveWins until first clear/normalization. Fixture only.
 s.world.pveWins??={};
 s.world.pveWins[n.id]=true;
 if(n.previousId)s.world.pveWins[n.previousId]=true;
 s.world.pveLastClearDay[n.id]=Math.floor(s.lastTickAt/86400000);
 assert.equal(pveSameDayCleared(s,n),true);
 assert.match(pveLock(s,n,8),/Khóa Thời Gian/);
 farmGrantReset(s,[n.id],s.lastTickAt);assert.equal(pveLock(s,n,8),'');
 const before=JSON.stringify(s),rows=farmMountainRows(s,id,8,[s.heroes[0].id]),row=rows.find(r=>r.node.id===n.id);
 assert.ok(row.ready&&row.cleared);
 assert.ok(filterFarmMountains(rows,'repeat').some(r=>r.node.id===n.id));
 assert.ok(filterFarmMountains(rows,'next').every(r=>r.ready&&!r.cleared));
 assert.ok(filterFarmMountains(rows,'loot').every(r=>r.ready&&r.eligible));
 assert.ok(filterFarmMountains(rows,'ready').every(r=>r.ready));
 assert.equal(farmLootLabel({...row,loot:{...row.loot,alreadyToday:true}}),'Đã xét G01 hôm nay');
 assert.equal(farmLootLabel({...row,loot:{...row.loot,alreadyToday:false,remaining:0}}),'Hết lượt G01');
 assert.equal(JSON.stringify(s),before);
});
