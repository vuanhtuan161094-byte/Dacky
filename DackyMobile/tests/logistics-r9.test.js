import test from 'node:test';import assert from 'node:assert/strict';
import {settleConvoys,settleSatelliteWounds,convoyWounds,convoyCell,interceptConvoy} from '../src/d06-logistics.js';
import {registerWounds,takeWaitingWounds,receiveWaitingWounds} from '../src/d06-treatment.js';
import {territoryAt,TERRITORY_HOME} from '../src/territory-r5.js';
import {TROOPS} from '../src/catalog.js';
import {createNewGame,advance,migrateSave} from '../src/engine.js';
const troop=[{id:'a',mobileSourceId:'1000'}],s0=()=>({cities:[{id:'capital',isCapital:true},{id:'c',nodeId:'c',level:1,resources:{food:100}}],world:{captures:['c']},army:{a:0},resources:{food:100},wounded:{},d08Runtime:{convoys:{}},lastTickAt:0});
const order=(x={})=>({id:'x',version:2,from:'c',to:'capital',kind:'resource',resource:'food',unitId:'a',count:2,amount:20,cargo:0,carryPerUnit:120,arriveAt:100,returnAt:200,status:'MOVING',pickupPending:true,wounds:[],escortWounds:[],...x});
test('inbound cargo stays at origin until physical pickup and returns once',()=>{let s=s0();s.d08Runtime.convoys.x=order();settleConvoys(s,99,()=>1000,troop);assert.equal(s.cities[1].resources.food,100);assert.equal(s.d08Runtime.convoys.x.cargo,0);settleConvoys(s,100,()=>1000,troop);assert.equal(s.cities[1].resources.food,80);assert.equal(s.d08Runtime.convoys.x.cargo,20);s=JSON.parse(JSON.stringify(s));settleConvoys(s,200,()=>1000,troop);assert.equal(s.resources.food,120);assert.equal(s.army.a,2);settleConvoys(s,300,()=>1000,troop);assert.equal(s.army.a,2);});
test('wounded transfer preserves cohort deadline and never duplicates capital count',()=>{let s=s0();s.wounded.a=5;registerWounds(s,troop,0);s.d08Runtime.treatment.batches[0].deadline=1000;const cargo=takeWaitingWounds(s,troop,'a',3,1);assert.equal(s.wounded.a,2);s.d08Runtime.convoys.x=order({from:'capital',to:'c',kind:'wounded',woundUnit:'a',pickupPending:false,wounds:cargo});settleConvoys(s,100,()=>1000,troop);assert.equal(convoyWounds(s,'c')[0].deadline,1000);assert.equal(s.wounded.a,2);settleConvoys(s,200,()=>1000,troop);s.d08Runtime.convoys.y=order({id:'y',kind:'wounded',woundUnit:'a',amount:3,arriveAt:300,returnAt:400});settleConvoys(s,400,()=>1000,troop);assert.equal(s.wounded.a,5);assert.equal(convoyWounds(s,'c').length,0);assert.equal(convoyWounds(s,'capital').reduce((n,b)=>n+b.count,0),5);assert.ok(convoyWounds(s,'capital').every(b=>b.deadline===1000));});
test('satellite overflow expires without resetting timer or teleporting',()=>{const s=s0();s.d08Runtime.satelliteWounds={c:[{unitId:'a',count:4,arrivedAt:1,deadline:100}]};settleSatelliteWounds(s,100);assert.equal(convoyWounds(s,'c').length,0);assert.equal(s.d08Runtime.transportWoundDeaths,4);settleSatelliteWounds(s,200);assert.equal(s.d08Runtime.transportWoundDeaths,4);});

test('weighted convoy clock matches traversed cell only at actual time',()=>{const q={version:2,createdAt:0,arriveAt:100,returnAt:200,route:{cells:[[1,1],[2,2],[3,3]]},routeClock:[0,.25,1]};assert.deepEqual(convoyCell(q,24).cell,[1,1]);assert.deepEqual(convoyCell(q,25).cell,[2,2]);assert.deepEqual(convoyCell(q,100).cell,[3,3]);assert.deepEqual(convoyCell(q,175).cell,[2,2]);assert.equal(convoyCell(q,200),null);});

test('offline convoy arrivals are chronological even when dispatched in reverse order',()=>{const s=s0();s.cities[1].resources.food=30;s.d08Runtime.convoys.late=order({id:'late',arriveAt:200,returnAt:400,amount:30});s.d08Runtime.convoys.early=order({id:'early',arriveAt:100,returnAt:300,amount:20});settleConvoys(s,250,()=>1000,troop);assert.equal(s.d08Runtime.convoys.early.cargo,20);assert.equal(s.d08Runtime.convoys.late.cargo,10);assert.equal(s.cities[1].resources.food,0);});
test('actual engine NPC convoy interception settles casualties and cargo once across reload',()=>{
 const D=86400000,now=1800000000000,at=now+10000;let s=createNewGame('Convoy native',now);
 s.profile.createdAt=now-8*D;
 const sites=[];for(let dy=1;dy<8;dy++)for(let dx=0;dx<8;dx++){const n=territoryAt(TERRITORY_HOME.col+dx,TERRITORY_HOME.row+dy,s);if(n?.territoryGenerated&&!n.specialMountain&&!n.landmarkReserved&&n.mapTerrain!=='water')sites.push(n);}
 const n=sites[0];assert.ok(n);const id=TROOPS.find(t=>String(t.mobileSourceId)==='1000').id;
 s.world.territory[n.id]={owned:true,scouted:true,garrison:{},terrain:n.mapTerrain,level:n.level,guardCount:n.enemy.formation[0].count};s.world.territoryNextThreatAt=at+6*3600000;
 s.world.territoryThreat={nodeId:n.id,startAt:at-1800000,finishAt:at,seed:1};s.world.territoryDefenseLog=[];
 const sent=100,base=s.army[id]||0;s.army[id]=base;
 s.d08Runtime.convoys={x:{id:'x',version:2,from:'capital',to:'node-014',kind:'resource',resource:'gold',amount:100,cargo:100,unitId:id,count:sent,carryPerUnit:120,foodRate:1,rations:1,createdAt:now,arriveAt:now+40000,returnAt:now+80000,status:'MOVING',route:{cells:[[n.mapCol-1,n.mapRow-1],[n.mapCol,n.mapRow],[n.mapCol+1,n.mapRow+1]],weightedEdges:2},routeClock:[0,.2,1],wounds:[],escortWounds:[]}};
 s=advance(s,at).state;const report=s.reports.find(r=>r.type==='convoyDefense');assert.ok(report);assert.ok(report.rounds.length);const q=s.d08Runtime.convoys.x;
 assert.equal(q.count+(report.wounded[id]||0)+(report.dead[id]||0),sent);assert.equal(q.cargo+report.stolen+report.fieldCargo,100);assert.equal(s.world.territoryThreat,null);
 s=migrateSave(JSON.parse(JSON.stringify(s)),at+1);const finish=s.d08Runtime.convoys.x.returnAt;s=advance(s,finish).state;assert.equal(s.army[id],base+q.count);assert.equal(s.reports.filter(r=>r.type==='convoyDefense').length,1);s=advance(s,finish+1).state;assert.equal(s.reports.filter(r=>r.type==='convoyDefense').length,1);
});

import {dispatchConvoy,redirectConvoy} from '../src/d06-logistics.js';
import {tickCityTreatment} from '../src/d06-city-services.js';
import {WORLD_NODES} from '../src/catalog.js';
// Prepared ownership only; actual direct convoy debit, route and return consumers.
test('release B: direct convoy recall preserves cargo and escort; rejects invalid ownership',()=>{
 const at=1800000000000,s=createNewGame('release convoy',at);
 const unit=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),n=WORLD_NODES.find(x=>x.mobileCityId&&x.chapter===1&&x.mobileWallLevel>0);
 assert.ok(unit&&n);s.world.captures.push(n.id);s.world.territory[n.id]={owned:true,ownerVersion:1};
 s.cities.push({id:n.id,nodeId:n.id,name:n.name,level:8,resources:{food:1000,timber:0,stone:0,iron:0,gold:0,jade:0},army:{},clinicLevel:1});
 s.resources.food=4000;s.resources.gold=1000;s.army[unit.id]=30;
 const id=dispatchConvoy(s,{fromCity:'capital',toCity:n.id,kind:'resource',resource:'gold',amount:10,troopId:unit.id,count:5,extraRations:1000},at,TROOPS);
 const q=s.d08Runtime.convoys[id],mid=at+Math.floor((q.arriveAt-at)/2);
 assert.equal(s.army[unit.id],25);assert.equal(s.resources.gold,990);assert.equal(q.cargo,10);
 const rejected=structuredClone(s);rejected.d08Runtime.convoys[id].homeOwnerVersion=1;
 const before=JSON.stringify(rejected);assert.throws(()=>redirectConvoy(rejected,{convoyId:id,cityId:'capital'},mid,TROOPS));assert.equal(JSON.stringify(rejected),before);
 assert.throws(()=>redirectConvoy(s,{convoyId:id,cityId:'missing'},mid,TROOPS));
 redirectConvoy(s,{convoyId:id,cityId:'capital'},mid,TROOPS);
 assert.equal(q.status,'RETURNING');assert.equal(q.cargo,10);assert.equal(q.count,5);
 const due=q.returnAt;settleConvoys(s,due,()=>1000000,TROOPS);
 assert.equal(s.army[unit.id],30);assert.equal(s.resources.gold,1000);assert.equal(s.cities.find(c=>c.id===n.id).resources.gold,0);
 const result=JSON.stringify({army:s.army,gold:s.resources.gold});
 settleConvoys(s,due+1000,()=>1000000,TROOPS);assert.equal(JSON.stringify({army:s.army,gold:s.resources.gold}),result);
});
test('release B: nonzero satellite treatment pays locally and returns locally once',()=>{
 const at=1800000000000,unit=TROOPS.find(t=>String(t.mobileSourceId)==='1001'),s=createNewGame('release clinic',at);
 assert.ok(unit);const id='release-test-city',resources={food:100000,timber:100000,stone:100000,iron:100000,gold:100000,jade:0};
 const c={id,nodeId:id,level:8,clinicLevel:1,army:{[unit.id]:7},resources};
 s.cities.push(c);s.world.captures.push(id);s.d08Runtime.satelliteWounds={[id]:[{unitId:unit.id,count:20,status:'WAITING',arrivedAt:at,deadline:null}]};
 const cap=JSON.stringify({army:s.army,resources:s.resources,wounded:s.wounded});
 tickCityTreatment(s,TROOPS,at);const b=s.d08Runtime.satelliteWounds[id][0];assert.equal(b.status,'ADMITTED');assert.equal(b.count,20);assert.equal(c.resources.food,99730);assert.equal(c.army[unit.id],7);
 const due=b.finishAt;tickCityTreatment(s,TROOPS,due);assert.equal(c.army[unit.id],27);assert.equal(s.d08Runtime.satelliteWounds[id].length,0);
 tickCityTreatment(s,TROOPS,due+1000);assert.equal(c.army[unit.id],27);assert.equal(JSON.stringify({army:s.army,resources:s.resources,wounded:s.wounded}),cap);
});
