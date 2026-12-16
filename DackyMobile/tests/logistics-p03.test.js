import test from 'node:test';
import assert from 'node:assert/strict';
import {TROOPS} from '../src/catalog.js';
import {D08_TROOPS} from '../src/d08-runtime-data.js';
import {troopDailyFood,allocatedReturnQuote,routedLegDuration,P03_ROUTE_POLICY,laborAllocation,convoyPlanAmount} from '../src/p03-logistics.js';
import {residentSupplyQuote,cityUpkeep} from '../src/d06-city-services.js';
import {registerWounds,tickTreatment,takeWaitingWounds,receiveWaitingWounds} from '../src/d06-treatment.js';
import {settleConvoys} from '../src/d06-logistics.js';
import {createNewGame,foodUpkeepPerHour,quoteCityLabor,productionPerHour,quoteInternalConvoyPlan,doAction,migrateSave} from '../src/engine.js';
const now=1800000000000,day=86400000,unit=id=>TROOPS.find(t=>String(t.mobileSourceId)===id),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' vs '+b);
test('P03 D08 all 25 exact food rates and physical resident ledgers',()=>{
 const s=createNewGame('P03-food',now);s.heroes.forEach(h=>h.sourceSquad={});s.army={};s.wounded={};s.gameplay.r4.garrisons={};
 for(const row of D08_TROOPS){const t=unit(String(row.id));assert.ok(t,row.id);const q=troopDailyFood(t);assert.ok(q.exact,row.id);near(q.daily,row.stats['Lương']*.25);s.army[t.id]=10000;}
 near(foodUpkeepPerHour(s),D08_TROOPS.reduce((n,t)=>n+t.stats['Lương']*10000*.25/24,0));
 for(const [id,expected] of [['1040',1.5],['1050',1.5],['1043',4.5],['1053',4.5],['1063',4.5]])near(troopDailyFood(unit(id)).daily,expected*.25);
 const t=unit('1000').id;s.army={[t]:10000};s.wounded={[t]:10000};s.d08Runtime.treatment={serial:0,batches:[],dead:0,recovered:0};
 s.cities.push({id:'c',nodeId:'c',army:{[t]:10000},level:1});s.world.captures.push('c');s.gameplay.r4.garrisons.c={[t]:1000};s.d08Runtime.satelliteWounds={c:[{unitId:t,count:10000,status:'WAITING',deadline:null}]};
 const h=s.heroes[0];h.sourceSquad={[t]:500};s.d08Runtime.g03.heroStation[h.id]='c';
 s.world.territory.c={owned:true,garrison:{[t]:999},supplyFood:100};(s.d08Runtime.convoys??={}).x={count:123,unitId:t,cargo:0,wounds:[{unitId:t,count:99}]};
 const a=residentSupplyQuote(s,TROOPS,'capital'),b=residentSupplyQuote(s,TROOPS,'c');near(a.readyFood*24,2500);near(a.woundedFood*24,625);near(b.readyFood*24,2875);near(b.woundedFood*24,625);
 s.d08Runtime.treatment.batches=[{unitId:t,count:10000,status:'WAITING',deadline:now}];near(foodUpkeepPerHour(s)*24,2500);
});
test('P03 waiting transfer skips expired/future cohorts and preserves deadline',()=>{
 const t=unit('1000').id,s={levels:{clinic:1},cityPlots:{},wounded:{[t]:7},army:{},resources:{food:0},d08Runtime:{treatment:{serial:3,dead:0,recovered:0,batches:[{id:'a',unitId:t,count:2,status:'WAITING',arrivedAt:0,deadline:now},{id:'b',unitId:t,count:3,status:'WAITING',arrivedAt:now-1,deadline:now+day},{id:'c',unitId:t,count:2,status:'WAITING',arrivedAt:now-1,availableAt:now+1,deadline:null}]}}};
 const cargo=takeWaitingWounds(s,TROOPS,t,3,now);assert.equal(cargo[0].deadline,now+day);assert.equal(s.wounded[t],4);assert.throws(()=>takeWaitingWounds(s,TROOPS,t,1,now));
 const dest={wounded:{},army:{},d08Runtime:{}};receiveWaitingWounds(dest,TROOPS,cargo,now+1);assert.equal(dest.wounded[t],3);assert.equal(dest.d08Runtime.treatment.batches[0].deadline,now+day);
});
test('P03 source-owned new return uses surviving squads, no remote city buff, x20 once',()=>{
 const slow=unit('1001'),fast=unit('1002'),s={technologies:{},heroes:[{id:'a'},{id:'b'}]},q={routePolicy:P03_ROUTE_POLICY,sourceOwned:true,commanderIds:['a','b'],troops:{[slow.id]:100,[fast.id]:200},returnPayload:{remaining:{[fast.id]:100},wounded:{[slow.id]:10},squads:[{id:'a',stacks:[]},{id:'b',stacks:[{id:fast.id,count:100}]}]}};
 const row=D08_TROOPS.find(t=>String(t.id)==='1002'),commander=h=>({vitality:100,profession:{marchSpeed:.1},specialty:{families:[row.family],ratio:.15}}),mount=()=>.2;
 const result=allocatedReturnQuote(s,q,{weightedEdges:150},TROOPS,commander,mount);near(result.speed,row.stats['Tốc']*1.15*1.2);near(result.factor,1.1);assert.equal(result.duration,routedLegDuration(150,result.speed,1.1));
 assert.equal(routedLegDuration(150,100,1.4),321450);assert.equal(routedLegDuration(150,115,1.4),279550);
 assert.equal(allocatedReturnQuote(s,{...q,routePolicy:undefined},{weightedEdges:150},TROOPS,commander,mount),null);
 assert.equal(allocatedReturnQuote(s,{...q,returnPayload:{...q.returnPayload,remaining:{[fast.id]:101}}},{weightedEdges:150},TROOPS,commander,mount),null);
});
test('P03 labor previews conserve workers, AUTO actual and zero/priority/manual',()=>{
 const q=laborAllocation(100,{a:80,b:80},'AUTO');near(q.rows[0].factor,.71875);near(q.rows[1].factor,.71875);
 const m=laborAllocation(100,{a:80,b:80},'MANUAL',{a:80,b:20});assert.deepEqual(m.rows.map(r=>r.allocated),[80,20]);near(m.rows[1].factor,.4375);
 const p=laborAllocation(100,{a:80,b:80},'PRIORITY',{a:'high',b:'normal'});assert.deepEqual(p.rows.map(r=>r.allocated),[67,33]);near(p.rows[0].factor,.878125);near(p.rows[1].factor,.559375);
 assert.throws(()=>laborAllocation(100,{a:80,b:80},'MANUAL',{a:80,b:21}));
 const zero=laborAllocation(0,{a:0,b:10},'PRIORITY');assert.deepEqual(zero.rows.map(r=>r.factor),[1,.25]);
 const capped=laborAllocation(100,{a:10,b:100},'PRIORITY',{a:'high',b:'low'});assert.deepEqual(capped.rows.map(r=>r.allocated),[10,90]);
 const s=createNewGame('P03-labor',now),before=JSON.stringify(s);assert.deepEqual(quoteCityLabor(s,'capital','AUTO').preview,productionPerHour(s));quoteCityLabor(s,'capital','PRIORITY',{farm:'high'});assert.equal(JSON.stringify(s),before);
});
test('P03 convoy planning bound and new owner-version loss prevents delivery/refund to new owner',()=>{
 assert.equal(convoyPlanAmount(60000,15000,40000,10000,80000,20000),15000);
 assert.equal(convoyPlanAmount(5000,0,10000,0,10000,10000,600),4400);
 const s={cities:[{id:'capital',isCapital:true},{id:'c',nodeId:'c',level:1,army:{},resources:{food:0}}],world:{captures:['c'],territory:{c:{ownerVersion:2}}},army:{a:0},resources:{food:0},wounded:{},d08Runtime:{convoys:{x:{id:'x',version:3,home:'capital',homeOwnerVersion:0,toOwnerVersion:1,from:'capital',to:'c',kind:'resource',resource:'food',cargo:20,amount:20,count:2,unitId:'a',status:'MOVING',arriveAt:100,returnAt:200,wounds:[],escortWounds:[]}}},lastTickAt:0};
 settleConvoys(s,100,()=>1000,[]);assert.equal(s.cities[1].resources.food,0);assert.equal(s.d08Runtime.convoys.x.cargo,20);assert.ok(s.d08Runtime.convoys.x.aborted);
 settleConvoys(s,200,()=>1000,[]);assert.equal(s.resources.food,20);assert.equal(s.army.a,2);settleConvoys(s,300,()=>1000,[]);assert.equal(s.army.a,2);
 const state=createNewGame('P03-route',now),before=JSON.stringify(state);assert.equal(quoteInternalConvoyPlan(state,{kind:'resource',fromCity:'capital',toCity:'missing',resource:'food'},{}).ready,false);assert.equal(JSON.stringify(state),before);
});

test('P03 physical clinic beds never pool unusable remainder across sites',()=>{
 const shield=unit('1001').id,horse=unit('1003').id;
 const s={levels:{clinic:1},cityPlots:{p1:{buildingId:'clinic',level:1}},wounded:{[shield]:9996,[horse]:1},army:{},resources:{food:0,timber:0,stone:0,iron:0,gold:0},d08Runtime:{treatment:{serial:3,dead:0,recovered:0,batches:[{id:'wound:1',unitId:shield,count:4998,status:'ADMITTED',siteId:'primary',arrivedAt:now,startAt:now,finishAt:now+day*2,cost:{}},{id:'wound:2',unitId:shield,count:4998,status:'ADMITTED',siteId:'p1',arrivedAt:now,startAt:now,finishAt:now+day*2,cost:{}},{id:'wound:3',unitId:horse,count:1,status:'WAITING',arrivedAt:now,deadline:null}]}}};
 const q=tickTreatment(s,TROOPS,now);assert.equal(q.admitted,9996);assert.equal(q.waiting,1);assert.equal(s.d08Runtime.treatment.batches.find(b=>b.unitId===horse).deadline,now+day);
 tickTreatment(s,TROOPS,now+day);assert.equal(s.d08Runtime.treatment.dead,1);assert.equal(s.wounded[horse],undefined);assert.equal(s.d08Runtime.treatment.batches.filter(b=>b.status==='ADMITTED').length,2);
});

test('P03 explicit labor policy changes actual production, survives Save v4 and resets to AUTO',()=>{
 const s=createNewGame('P03-policy',now);
 s.levels.farm=1;s.population=10000;
 const base=productionPerHour(s),preview=quoteCityLabor(s,'capital','MANUAL',{}).preview;
 assert.ok(preview.food<base.food);
 const action={type:'setLaborAllocation',cityId:'capital',mode:'MANUAL',choices:{farm:0},commandId:'labor-manual'};
 const next=doAction(s,action,now);
 assert.equal(next.version,4);near(productionPerHour(next).food,preview.food);
 const loaded=migrateSave(JSON.parse(JSON.stringify(next)),now);
 assert.equal(loaded.d08Runtime.laborAllocations.capital.mode,'MANUAL');near(productionPerHour(loaded).food,preview.food);
 assert.throws(()=>doAction(loaded,{type:'setLaborAllocation',cityId:'capital',mode:'MANUAL',choices:{farm:80,grove:21}},now));
 assert.throws(()=>doAction(loaded,{type:'setLaborAllocation',cityId:'missing',mode:'AUTO'},now));
 const reset=doAction(loaded,{type:'setLaborAllocation',cityId:'capital',mode:'AUTO'},now);
 near(productionPerHour(reset).food,base.food);assert.equal(reset.d08Runtime.laborAllocations.capital,undefined);
});
