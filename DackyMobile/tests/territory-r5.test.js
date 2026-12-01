import test from 'node:test';import assert from 'node:assert/strict';
import {territoryAt,territorySite,territoryView,territoryCapacity,territoryCount,TERRITORY_HOME,settleTerritory,territoryProduction,validateTerritoryOrder} from '../src/territory-r5.js';
import {createNewGame,doAction,advance,migrateSave,productionPerHour} from '../src/engine.js';
const T=1700000000000;
test('all 2592 cells resolve uniquely; old IDs preserved',()=>{
 const ids=new Set();for(let y=0;y<72;y++)for(let x=0;x<36;x++){const n=territoryAt(x,y);assert(n);assert(!ids.has(n.id));ids.add(n.id);assert.equal(territorySite(n.id).id,n.id);}
 assert.equal(ids.size,2592);assert.equal(territoryAt(-1,0),null);assert.equal(territorySite('land-999-999'),null);assert.equal(territorySite('capital').capital,true);
});
const nearby=()=>{for(let d=1;d<8;d++)for(const [x,y] of [[TERRITORY_HOME.col+d,TERRITORY_HOME.row],[TERRITORY_HOME.col,TERRITORY_HOME.row+d]]){const n=territoryAt(x,y);if(n?.territoryGenerated)return n;}throw Error('no site');};
test('scout, real V13 capture and raid march migrate without changing campaign IDs',()=>{
 let s=createNewGame('R5',T);const n=nearby(),troopId=Object.keys(s.army)[0];s.army[troopId]=30000;
 s=doAction(s,{type:'territoryScout',nodeId:n.id},T+10);assert(territoryView(s,n).scouted);
 s=doAction(s,{type:'march',territoryOrder:'capture',nodeId:n.id,troopId,count:10000,combatMode:'auto'},T+20);
 assert.equal(s.queues.march.nodeId,n.id);assert.equal(migrateSave(s,T+21).queues.march.territoryOrder,'capture');const done=s.queues.march.finishAt;
 s=advance(s,done+10).state;assert.equal(s.queues.march,null);assert.equal(s.reports[0].territoryOrder,'capture');assert.equal(s.reports[0].victory,true);assert(territoryView(s,n).owned);assert.equal(s.world.storyStage,0);
 assert(territoryProduction(s)[territoryView(s,n).resource]>0);
 const before=s.army[troopId];s=doAction(s,{type:'territoryGarrison',nodeId:n.id,troopId,count:10},done+20);assert.equal(s.army[troopId],before-10);assert.equal(territoryView(s,n).garrison[troopId],10);
 s=doAction(s,{type:'territoryRecall',nodeId:n.id,troopId,count:5},done+30);assert.equal(s.army[troopId],before-5);
 s=doAction(s,{type:'territoryAbandon',nodeId:n.id},done+40);assert.equal(s.army[troopId],before);assert(!territoryView(s,n).owned);
 s=doAction(s,{type:'march',territoryOrder:'raid',nodeId:n.id,troopId,count:10000,combatMode:'auto'},done+50);s=advance(s,s.queues.march.finishAt+1).state;
 assert.equal(s.reports[0].territoryOrder,'raid');assert.equal(s.reports[0].victory,true);assert(!territoryView(s,n).owned);assert.equal(territoryView(s,n).stock,0);assert.throws(()=>validateTerritoryOrder(s,n.id,'raid',s.lastTickAt,1));
});
test('capacity, ownership and abandon invariant',()=>{
 const s=createNewGame('cap',T);let sites=[];for(let y=0;y<72&&sites.length<territoryCapacity(s)+1;y++)for(let x=0;x<36&&sites.length<territoryCapacity(s)+1;x++){const n=territoryAt(x,y);if(n.territoryGenerated)sites.push(n);}
 for(const n of sites.slice(0,-1))settleTerritory(s,{territoryOrder:'capture'},n,true,T);
 assert.equal(territoryCount(s),territoryCapacity(s));assert.throws(()=>validateTerritoryOrder(s,sites.at(-1).id,'capture',T,1));assert.throws(()=>validateTerritoryOrder(s,sites[0].id,'raid',T,1));
});
