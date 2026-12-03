import test from 'node:test';import assert from 'node:assert/strict';
import {territoryAt,territorySite,territoryView,territoryCapacity,territoryCount,TERRITORY_HOME,settleTerritory,territoryProduction,validateTerritoryOrder,TERRITORY_REFRESH_MS,territoryShrines} from '../src/territory-r5.js';
import {createNewGame,doAction,advance,migrateSave,productionPerHour} from '../src/engine.js';
import {landReach,landReachable} from '../src/d06-geography.js';
import {D06_LAND_ROWS} from '../src/d06-world.js';
import {TROOPS} from '../src/catalog.js';
const T=1700000000000;
test('all 2592 cells resolve uniquely; old IDs preserved',()=>{
 const ids=new Set();for(let y=0;y<72;y++)for(let x=0;x<36;x++){const n=territoryAt(x,y);assert(n);assert(!ids.has(n.id));ids.add(n.id);assert.equal(territorySite(n.id).id,n.id);}
 assert.equal(ids.size,2592);assert.equal(territoryAt(-1,0),null);assert.equal(territorySite('land-999-999'),null);assert.equal(territorySite('capital').capital,true);
});
const troopId=TROOPS.find(t=>String(t.mobileSourceId)==='1000').id;
const sites=(s)=>{const reach=landReach(s,TERRITORY_HOME,territorySite),out=[];for(const id of reach.keys()){const n=territoryAt(id%512,id>>9,s);if(n?.territoryGenerated&&!n.specialMountain&&!n.landmarkReserved&&n.level>0&&n.mapTerrain!=='water'&&(D06_LAND_ROWS[n.level-1]?.minCitadel||1)<=s.levels.citadel)out.push(n);}return out;};
const owned=(s,n,garrison={})=>{s.world.territory[n.id]={owned:true,scouted:true,ownerVersion:1,garrison,terrain:n.mapTerrain,level:n.level,guardCount:n.enemy.formation[0].count,supplyFood:1000};};
test('scout, real native capture and raid migrate through occupation and return',()=>{
 let s=createNewGame('D06',T);s.levels.citadel=8;s.army[troopId]=30000;for(const key of Object.keys(s.resources))s.resources[key]=100000;const n=sites(s)[0];assert.ok(n);
 s=doAction(s,{type:'territoryScout',nodeId:n.id},T+10);assert.ok(territoryView(s,n).scouted);
 s=doAction(s,{type:'march',territoryOrder:'capture',nodeId:n.id,troopId,count:10000,combatMode:'auto'},T+20);
 assert.equal(migrateSave(s,T+21).queues.march.territoryOrder,'capture');s=advance(s,s.queues.march.finishAt+1).state;assert.equal(s.reports[0].victory,true);assert.equal(s.queues.march.phase,'OCCUPYING');assert.equal(territoryView(s,n).owned,false);
 s=doAction(s,{type:'confirmOccupation',troopId,count:10},s.lastTickAt+1);const finish=s.queues.march.finishAt;s=advance(migrateSave(s,s.lastTickAt),finish).state;assert.ok(territoryView(s,n).owned);assert.equal(territoryView(s,n).garrison[troopId],10);assert.equal(s.world.storyStage,0);
 s=advance(s,s.queues.march.finishAt).state;assert.ok(territoryProduction(s)[territoryView(s,n).resource]>0);
 s=doAction(s,{type:'territoryAbandon',nodeId:n.id},s.lastTickAt+1);const move=Object.values(s.d08Runtime.landMoves)[0];assert.equal(territoryView(s,n).withdrawing,true);assert.equal(territoryView(s,n).production,0);s=advance(s,move.finishAt).state;assert.equal(territoryView(s,n).owned,false);
 s=doAction(s,{type:'march',territoryOrder:'raid',nodeId:n.id,troopId,count:10000,combatMode:'auto'},s.lastTickAt+1);s=advance(s,s.queues.march.finishAt+1).state;
 assert.equal(s.reports[0].territoryOrder,'raid');assert.equal(s.reports[0].victory,true);assert.equal(territoryView(s,n).owned,false);assert.throws(()=>validateTerritoryOrder(s,n.id,'raid',s.lastTickAt,1),/Trữ lượng/);
});
test('capacity, ownership and abandon invariant',()=>{
 const s=createNewGame('Cap',T),ns=sites(s);assert.ok(ns.length>territoryCapacity(s));
 for(const n of ns.slice(0,territoryCapacity(s)))owned(s,n);
 assert.equal(territoryCount(s),territoryCapacity(s));assert.throws(()=>validateTerritoryOrder(s,ns[territoryCapacity(s)].id,'capture',T,1),/hạn mức/);assert.throws(()=>validateTerritoryOrder(s,ns[0].id,'raid',T,1),/lãnh thổ của bạn/);
});
test('daily renewal changes unowned terrain but preserves occupied and marching sites across save migration',()=>{
 let s=createNewGame('Renewal',T);s.levels.citadel=8;s.army[troopId]=30000;const ns=sites(s);assert.ok(ns.length>=25);
 const land=ns[0],target=ns[1],before=ns.slice(2,25).map(n=>[n.id,n.mapTerrain,n.level]);owned(s,land);
 const refresh=s.world.territoryRefreshAt;s=doAction(s,{type:'march',territoryOrder:'capture',nodeId:target.id,troopId,count:10000,combatMode:'manual'},refresh-1);
 const saved=migrateSave(s,refresh+1);assert.equal(saved.queues.march.nodeId,target.id);assert.equal(saved.world.territoryEpoch,s.world.territoryEpoch+1);
 for(const n of [land,target]){const after=territorySite(n.id,saved);assert.equal(after.mapTerrain,n.mapTerrain);assert.equal(after.level,n.level);assert.deepEqual(after.enemy.formation,n.enemy.formation);}
 assert(before.some(([id,kind,level])=>{const n=territorySite(id,saved);return n.mapTerrain!==kind||n.level!==level;}));
 assert.equal(territorySite('node-014',saved).mapCol,territorySite('node-014',s).mapCol);assert.equal(saved.world.territoryRefreshAt,refresh+TERRITORY_REFRESH_MS);
 assert.deepEqual(migrateSave(saved,refresh+2).world.territory,saved.world.territory);
});

test('source-backed shrine anchors persist across renewal and cannot be captured as ordinary land',()=>{const s=createNewGame('Shrines',T),sites=territoryShrines(s);assert(sites.length>=24);assert.equal(new Set(sites.map(n=>n.legacySourceId)).size,sites.length);const next=migrateSave(s,s.world.territoryRefreshAt+1);assert.deepEqual(territoryShrines(next).map(n=>[n.id,n.legacySourceId,n.level]),sites.map(n=>[n.id,n.legacySourceId,n.level]));assert.throws(()=>validateTerritoryOrder(next,sites[0].id,'capture',next.lastTickAt,8));});

test('NPC issues warning after protection, resolves native garrison once',()=>{let s=createNewGame('Defense',T);s.levels.citadel=8;const n=sites(s)[0];assert.ok(n);owned(s,n,{[troopId]:1000});s=advance(s,T+6*86400000).state;assert.equal(s.world.territoryThreat,null);s=advance(s,T+7*86400000+6*3600000).state;assert.equal(s.world.territoryThreat.nodeId,n.id);const finish=s.world.territoryThreat.finishAt;s=advance(s,finish+1).state;assert.equal(s.world.territoryThreat,null);assert.equal(s.reports[0].type,'territoryDefense');assert.ok(s.reports[0].rounds.length>0);const id=s.reports[0].id;s=advance(s,finish+2).state;assert.equal(s.reports[0].id,id);});

test('landmark campuses reserve cells without duplicating anchors and persist across renewal',()=>{const s=createNewGame('Campus',T);const cells=s.world.landmarkCells;assert(Object.keys(cells).length>20);assert(Object.values(cells).filter(x=>x==='capital').length>=1);for(const [id,owner] of Object.entries(cells)){assert(territorySite(id,s).landmarkReserved);assert(territorySite(owner,s));assert.throws(()=>validateTerritoryOrder(s,id,'capture',T,8));}assert.deepEqual(migrateSave(s,s.world.territoryRefreshAt+1).world.landmarkCells,cells);});
