import test from 'node:test';import assert from 'node:assert/strict';
import {territoryAt,territorySite,territoryView,territoryCapacity,territoryCount,TERRITORY_HOME,settleTerritory,territoryProduction,validateTerritoryOrder,TERRITORY_REFRESH_MS,territoryShrines} from '../src/territory-r5.js';
import {createNewGame,doAction,advance,migrateSave,productionPerHour} from '../src/engine.js';
const T=1700000000000;
test('all 2592 cells resolve uniquely; old IDs preserved',()=>{
 const ids=new Set();for(let y=0;y<72;y++)for(let x=0;x<36;x++){const n=territoryAt(x,y);assert(n);assert(!ids.has(n.id));ids.add(n.id);assert.equal(territorySite(n.id).id,n.id);}
 assert.equal(ids.size,2592);assert.equal(territoryAt(-1,0),null);assert.equal(territorySite('land-999-999'),null);assert.equal(territorySite('capital').capital,true);
});
const nearby=(state)=>{for(let d=1;d<8;d++)for(const [x,y] of [[TERRITORY_HOME.col+d,TERRITORY_HOME.row],[TERRITORY_HOME.col,TERRITORY_HOME.row+d]]){const n=territoryAt(x,y,state);if(n?.territoryGenerated&&!n.specialMountain)return n;}throw Error('no site');};
test('scout, real V13 capture and raid march migrate without changing campaign IDs',()=>{
 let s=createNewGame('R5',T);const n=nearby(s),troopId=Object.keys(s.army)[0];s.army[troopId]=30000;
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
 const s=createNewGame('cap',T);let sites=[];for(let y=0;y<72&&sites.length<territoryCapacity(s)+1;y++)for(let x=0;x<36&&sites.length<territoryCapacity(s)+1;x++){const n=territoryAt(x,y,s);if(n.territoryGenerated&&!n.specialMountain)sites.push(n);}
 for(const n of sites.slice(0,-1))settleTerritory(s,{territoryOrder:'capture'},n,true,T);
 assert.equal(territoryCount(s),territoryCapacity(s));assert.throws(()=>validateTerritoryOrder(s,sites.at(-1).id,'capture',T,1));assert.throws(()=>validateTerritoryOrder(s,sites[0].id,'raid',T,1));
});

test('daily renewal changes unowned terrain but preserves occupied and marching sites across save migration',()=>{
 let s=createNewGame('Renewal',T),sites=[];
 for(let y=0;y<72&&sites.length<25;y++)for(let x=0;x<36&&sites.length<25;x++){const n=territoryAt(x,y,s);if(n.territoryGenerated&&!n.specialMountain)sites.push(n);}
 const owned=sites[0],target=sites[1],before=sites.slice(2).map(n=>[n.id,n.mapTerrain,n.level]);
 settleTerritory(s,{territoryOrder:'capture'},owned,true,T);
 const troopId=Object.keys(s.army)[0];s.army[troopId]=30000;
 const refresh=s.world.territoryRefreshAt;
 s=doAction(s,{type:'march',territoryOrder:'capture',nodeId:target.id,troopId,count:10000,combatMode:'manual'},refresh-1);
 assert.equal(s.queues.march.nodeId,target.id);
 const saved=migrateSave(s,refresh+1);
 assert.equal(saved.world.territoryEpoch,s.world.territoryEpoch+1);
 for(const n of [owned,target]){const after=territorySite(n.id,saved);assert.equal(after.mapTerrain,n.mapTerrain);assert.equal(after.level,n.level);assert.deepEqual(after.enemy.formation,n.enemy.formation);}
 assert(before.some(([id,kind,level])=>{const n=territorySite(id,saved);return n.mapTerrain!==kind||n.level!==level;}));
 assert.equal(territorySite('node-014',saved).mapCol,territorySite('node-014',s).mapCol);
 assert.equal(saved.world.territoryRefreshAt,refresh+TERRITORY_REFRESH_MS);
 assert.deepEqual(migrateSave(saved,refresh+2).world.territory,saved.world.territory);
});

test('source-backed shrine anchors persist across renewal and cannot be captured as ordinary land',()=>{const s=createNewGame('Shrines',T),sites=territoryShrines(s);assert(sites.length>=24);assert.equal(new Set(sites.map(n=>n.legacySourceId)).size,sites.length);const next=migrateSave(s,s.world.territoryRefreshAt+1);assert.deepEqual(territoryShrines(next).map(n=>[n.id,n.legacySourceId,n.level]),sites.map(n=>[n.id,n.legacySourceId,n.level]));assert.throws(()=>validateTerritoryOrder(next,sites[0].id,'capture',next.lastTickAt,8));});

test('NPC issues warning, resolves garrison through engine, and settles once',()=>{let s=createNewGame('Defense',T);let n;for(let y=0;y<72&&!n;y++)for(let x=0;x<36&&!n;x++){const a=territoryAt(x,y,s);if(a.territoryGenerated&&!a.specialMountain&&a.mapTerrain!=='water')n=a;}settleTerritory(s,{territoryOrder:'capture'},n,true,T);const id=Object.keys(s.army)[0];s.army[id]=2000;s=doAction(s,{type:'territoryGarrison',nodeId:n.id,troopId:id,count:1000},T+1);s=advance(s,s.world.territoryNextThreatAt+1).state;assert.equal(s.world.territoryThreat.nodeId,n.id);const finish=s.world.territoryThreat.finishAt;s=advance(s,finish+1).state;assert.equal(s.world.territoryThreat,null);assert.equal(s.reports[0].type,'territoryDefense');assert(s.reports[0].rounds.length>0);const reportId=s.reports[0].id;s=advance(s,finish+2).state;assert.equal(s.reports[0].id,reportId);});

test('landmark campuses reserve cells without duplicating anchors and persist across renewal',()=>{const s=createNewGame('Campus',T);const cells=s.world.landmarkCells;assert(Object.keys(cells).length>20);assert(Object.values(cells).filter(x=>x==='capital').length>=1);for(const [id,owner] of Object.entries(cells)){assert(territorySite(id,s).landmarkReserved);assert(territorySite(owner,s));assert.throws(()=>validateTerritoryOrder(s,id,'capture',T,8));}assert.deepEqual(migrateSave(s,s.world.territoryRefreshAt+1).world.landmarkCells,cells);});
