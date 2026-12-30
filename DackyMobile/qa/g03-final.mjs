import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createNewGame,advance,doAction,migrateSave,inspectManualBattle} from '../src/engine.js';
import {g03Ledger,g03Orders,g03Busy,g03Station} from '../src/g03-ledger.js';
import {g03Consume,g03Cell} from '../src/g03-armies.js';
import {g02Conservation,g02Owner} from '../src/g02-factions.js';
import {revokeCity} from '../src/d06-city-services.js';
import {territorySite,territoryAt,territoryView,validateTerritoryOrder,TERRITORY_HOME} from '../src/territory-r5.js';
import {landReach} from '../src/d06-geography.js';
import {D07_CHAPTERS,d07TaskQuote} from '../src/d07-runtime.js';
import {WORLD_NODES,HEROES,TROOPS} from '../src/catalog.js';
import {storageCapacity} from '../src/engine.js';
import {PRODUCT_POLICY,createProductCombat} from '../src/combat/product-v13.js';
import {d08Level} from '../src/d08-runtime.js';
const t=Date.UTC(2026,11,7),H=3600000,DAY=24*H,unit=TROOPS.find(x=>x.mobileSourceId==='1000').id,sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const fields=WORLD_NODES.filter(n=>n.chapter===1&&n.kind!=='Danh thành'&&!n.isBoss&&n.enemy?.formation?.length);
const cities=WORLD_NODES.filter(n=>n.chapter===1&&n.mobileCityId&&Number(n.mobileWallLevel)>0);
assert.ok(fields.length>=3&&cities.length>=2);
const make=(name='G03 final fixture')=>{let s=createNewGame(name,t);s.levels.citadel=30;s.levels.granary=30;s.resources.food=1000000;s.resources.gold=1000000;s.army[unit]=15000;s.heroes[0].level=40;for(const h of HEROES.slice(1,6))s.heroes.push({id:h.id,level:40,xp:0,assigned:false,equipment:{},skillLevel:1,affinity:0});s.world.g02.nextAt=t+7*DAY;return migrateSave(s,t);};
const reload=s=>migrateSave(JSON.parse(JSON.stringify(s)),s.lastTickAt);
const command=(s,q,type,more={})=>doAction(s,{type,armyId:q.armyId,armyVersion:q.version,...more},s.lastTickAt);
const legacy=(s,q)=>{const raw=JSON.parse(JSON.stringify(s)),order=structuredClone(q);for(const k of ['armyId','version','originCityId','returnCityId','originOwnerVersion','returnOwnerVersion','targetOwnerVersion','targetNpcVersion','foodCarried','foodClock','foodSpent','shortageHours','legDuration','legRemaining','legClock','routeClock','boundBattleBuffs','carriedFood'])delete order[k];delete raw.d08Runtime.g03;raw.queues.march=order;const x=migrateSave(raw,s.lastTickAt);assert.equal(g03Orders(x).length,1);const y=g03Orders(x)[0];assert.equal(y.battleId,q.battleId);assert.equal(y.finishAt,q.finishAt);assert.deepEqual(y.battleCommands,q.battleCommands);assert.deepEqual(y.returnPayload,q.returnPayload);assert.deepEqual(y.battleInput,q.battleInput);assert.equal(y.legacyPrepaid,true);assert.deepEqual(x.army,s.army);assert.deepEqual(x.resources,s.resources);assert.equal(g03Orders(reload(x)).length,1);return x;};
if(process.env.DACKY_WILDERNESS_FLOW==='1'){
 const out='qa/g03-evidence';await mkdir(out,{recursive:true});const receipts=[];
 for(const mode of ['raid','capture']){
  let s=make('G03 generated wilderness '+mode);
  const reach=landReach(s,TERRITORY_HOME,territorySite);
  const candidates=[...reach.keys()].map(id=>territoryAt(id%512,id>>9,s)).filter(n=>n?.territoryGenerated&&n.kind==='Dã địa'&&n.level>=1&&!n.landmarkReserved&&n.mapTerrain!=='water').sort((a,b)=>a.level-b.level||a.id.localeCompare(b.id));
  const valid=n=>{try{return !!validateTerritoryOrder(s,n.id,mode,t,1);}catch{return false;}};
  const site=mode==='raid'&&valid(territorySite('land-59-280',s))?territorySite('land-59-280',s):candidates.find(valid);assert.ok(site?.territoryGenerated);
  // Existing fixture overfills capital food/gold; leave capacity for a real raid receipt.
  for(const k of Object.keys(s.resources))if(k!=='jade')s.resources[k]=Math.min(s.resources[k],Math.floor(Math.min(storageCapacity(s,k),storageCapacity(s))/10));
  const resource=territoryView(s,site).resource;console.log('G03_WILDERNESS_CAPACITY '+JSON.stringify({mode,node:site.id,resource,stock:s.resources[resource],cap:storageCapacity(s),siteStock:territoryView(s,site).stock}));
  s=doAction(s,{type:'territoryScout',nodeId:site.id},t);
  s=doAction(s,{type:'march',nodeId:site.id,territoryOrder:mode,commanderIds:[HEROES[0].id],troops:{[unit]:1000},combatMode:'squad-auto'},t);
  const first=s.queues.march,id=first.armyId,bid=first.battleId,arrival=first.finishAt,stock=territoryView(s,site).stock;
  const reports=x=>x.reports.filter(r=>r.combatBattleId===bid),owned=x=>territoryView(x,territorySite(site.id,x)).owned;
  await writeFile(out+'/wilderness-'+mode+'-save.json',JSON.stringify(s));
  s=advance(s,arrival).state;let prep=s.queues.march;
  assert.equal(prep.phase,'PREPARING');assert.equal(prep.finishAt-prep.arrivedAt,10000);assert.equal(reports(s).length,0);assert.equal(owned(s),false);
  assert.deepEqual(g03Cell(prep,s.lastTickAt),{col:site.mapCol,row:site.mapRow});
  assert.equal(territoryView(s,territorySite(site.id,s)).stock,stock);
  const prepEnd=prep.finishAt,durations=[...prep.autoBattle.durations],end=prepEnd+sum(durations);
  s=advance(reload(s),prepEnd).state;assert.equal(s.queues.march.phase,'FIGHTING');assert.equal(inspectManualBattle(s).result.rounds.length,1);assert.equal(reports(s).length,0);
  s=advance(s,end-1).state;assert.equal(reports(s).length,0);assert.equal(owned(s),false);
  s=advance(reload(s),end).state;const report=reports(s)[0];assert.equal(reports(s).length,1);assert.equal(report.territoryId,site.id);assert.equal(report.territoryOrder,mode);assert.equal(report.victory,true);assert.equal(report.rounds.length,durations.length);
  assert.equal(s.combatReceipts.filter(x=>x===bid).length,1);
  const settled=s.queues.march;assert.equal(owned(s),false);
  const record={mode,nodeId:site.id,terrain:site.mapTerrain,level:site.level,armyId:id,battleId:bid,arrivedAt:arrival,prepEnd,durations,end,reportId:report.id,loot:report.loot,unit,initialStock:stock,afterStock:territoryView(s,territorySite(site.id,s)).stock,settledPhase:settled.phase};
  if(mode==='raid'){
   assert.equal(settled.phase,'RETURNING');assert.ok(sum(report.loot)>0,JSON.stringify({loot:report.loot,resources:s.resources,capacity:storageCapacity(s),stock,site:site.id,terrain:site.mapTerrain,remaining:settled.returnPayload}));assert.deepEqual(settled.returnPayload.cargo,report.loot);assert.equal(report.lootDelivery,'IN_TRANSIT');record.returnAt=settled.finishAt;
  }else{
   assert.equal(settled.phase,'OCCUPYING');assert.equal(settled.occupation.status,'SELECT_GARRISON');assert.equal(sum(report.loot),0);
   s=command(s,settled,'confirmOccupation',{troopId:unit,count:1});record.occupationEnd=s.queues.march.finishAt;assert.equal(owned(s),false);
   s=advance(reload(s),record.occupationEnd-1).state;assert.equal(owned(s),false);
   s=advance(s,record.occupationEnd).state;assert.equal(owned(s),true);assert.equal(territoryView(s,territorySite(site.id,s)).garrison[unit],1);assert.equal(s.queues.march.phase,'RETURNING');record.returnAt=s.queues.march.finishAt;
  }
  s=advance(reload(s),record.returnAt).state;assert.equal(g03Orders(s).length,0);assert.equal(reports(s).length,1);assert.equal(s.combatReceipts.filter(x=>x===bid).length,1);assert.equal(reports(s)[0].returnStatus,'ARRIVED');assert.equal(s.version,4);record.returnStatus=reports(s)[0].returnStatus;record.lootDelivery=reports(s)[0].lootDelivery;record.occupationStatus=reports(s)[0].occupationStatus;record.owned=owned(s);record.exactlyOnce=true;receipts.push(record);
  await writeFile(out+'/wilderness-'+mode+'.json',JSON.stringify(record,null,2));console.log('G03_WILDERNESS '+JSON.stringify(record));
 }
 await writeFile(out+'/wilderness-receipt.json',JSON.stringify({status:'PASS',cases:receipts},null,2));process.exit(0);
}
let s=make();const empty=cities[0],c=s.world.g02.cities[empty.id];s.world.g02.dead+=sum(c.army);c.army={};
const targets=[...fields.slice(0,3),empty,cities[1]],initial=s.army[unit],orders=[];
for(const [i,node] of targets.entries()){s=doAction(s,{type:'march',nodeId:node.id,commanderIds:[HEROES[i].id],troops:{[unit]:i===2?1:1000},combatMode:'squad'},t);orders.push(s.queues.march.armyId);}
assert.equal(g03Orders(s).length,5);assert.equal(s.army[unit],initial-4001);assert.equal(new Set(g03Orders(s).flatMap(q=>q.commanderIds)).size,5);
const same=JSON.stringify(s);assert.throws(()=>doAction(s,{type:'march',nodeId:fields[3]?.id||cities[2]?.id||empty.id,commanderIds:[HEROES[5].id],troops:{[unit]:1}},t));assert.equal(JSON.stringify(s),same);
assert.throws(()=>doAction(s,{type:'trainHero',heroId:HEROES[0].id},t));
s=doAction(s,{type:'setSquadWeight',heroId:HEROES[5].id,weight:60},t);assert.equal(s.heroes.find(h=>h.id===HEROES[5].id).squadWeight,60);
assert.throws(()=>doAction(s,{type:'battleAuto'},t));
s=reload(s);assert.equal(g03Orders(s).length,5);assert.equal(s.version,4);
await mkdir('qa/g03-evidence',{recursive:true});await writeFile('qa/g03-evidence/five-armies.json',JSON.stringify(s));
const arrivals=g03Orders(s).map(q=>q.finishAt);s=advance(s,Math.max(...arrivals)).state;
assert.equal(g03Orders(s).length,5);
let accepted=0;
for(const id of orders){let q=g03Ledger(s).active[id];if(q.phase==='OCCUPYING'){s=command(s,q,'confirmOccupation',{troopId:unit,count:1});accepted++;continue;}
 if(q.arrivedAt){s=command(s,q,'battleAuto');q=g03Ledger(s).active[id];if(q?.phase==='OCCUPYING')s=command(s,q,'cancelOccupation');}}
assert.equal(accepted,1);s=reload(s);
const native=s.reports.filter(r=>r.rounds?.length&&r.combatBattleId?.startsWith('march:'));assert.equal(native.length,4);
for(let i=0;i<24&&g03Orders(s).length;i++){const end=Math.max(...g03Orders(s).map(q=>q.finishAt));s=advance(s,Math.max(end,s.lastTickAt)).state;}
assert.equal(g03Orders(s).length,0);assert.equal(g02Owner(s,empty.id),'self');assert.equal(s.world.territory[empty.id].garrison[unit],1);
const dead=native.reduce((n,r)=>n+(r.dead?.[unit]||0),0),wounded=native.reduce((n,r)=>n+(r.wounded?.[unit]||0),0);
const healed=s.d08Runtime.treatment?.recovered||0,treatmentDead=s.d08Runtime.treatment?.dead||0;
assert.equal(s.army[unit]+(s.wounded[unit]||0)+dead+treatmentDead+1,initial);
assert.equal(Object.keys(g03Ledger(s).receipts).length,5);assert.ok(g02Conservation(s).balanced);
console.log('G03_FIVE '+JSON.stringify({orders,native:native.length,occupied:empty.id,dead,wounded,healed,treatmentDead,stationed:s.army[unit],garrison:1,receipts:Object.keys(g03Ledger(s).receipts).length}));
let a=make('G03 legacy and food');const h=HEROES[0].id;
a=doAction(a,{type:'march',nodeId:fields[0].id,commanderIds:[h],troops:{[unit]:100},combatMode:'squad'},t);legacy(a,a.queues.march);
a=advance(a,a.queues.march.finishAt).state;legacy(a,a.queues.march);assert.ok(inspectManualBattle(a));
const initialFood=a.queues.march.foodCarried;a=advance(a,a.lastTickAt+48*H).state;assert.equal(a.queues.march.foodCarried,0);assert.equal(a.queues.march.shortageHours,12);assert.ok(a.queues.march.foodSpent>=initialFood);
const wait=a.queues.march,at=a.lastTickAt;
a=doAction(a,{type:'dispatchConvoy',supplyArmyId:wait.armyId,armyVersion:wait.version,fromCity:'capital',kind:'resource',troopId:unit,count:10,amount:10},at);const convoy=Object.values(a.d08Runtime.convoys).find(q=>q.supplyArmyId===wait.armyId);
a=advance(a,convoy.arriveAt).state;assert.equal(a.queues.march.shortageHours,0);assert.equal(a.queues.march.foodCarried,10);
a=command(a,a.queues.march,'battleAuto');legacy(a,a.queues.march);console.log('G03_SHORTAGE '+JSON.stringify({shortageHours:12,food:0,supply:10,reset:a.queues.march.shortageHours}));
let occ=make('G03 legacy occupation');const d=occ.world.g02.cities[empty.id];occ.world.g02.dead+=sum(d.army);d.army={};occ=doAction(occ,{type:'march',nodeId:empty.id,commanderIds:[h],troops:{[unit]:100},combatMode:'auto'},t);occ=advance(occ,occ.queues.march.finishAt).state;legacy(occ,occ.queues.march);assert.equal(occ.queues.march.phase,'OCCUPYING');occ=command(occ,occ.queues.march,'confirmOccupation',{troopId:unit,count:1});legacy(occ,occ.queues.march);occ.world.territory[empty.id].ownerVersion=(occ.world.territory[empty.id].ownerVersion||0)+1;occ=advance(occ,occ.queues.march.finishAt).state;assert.notEqual(g02Owner(occ,empty.id),'self');assert.equal(occ.queues.march.phase,'RETURNING');assert.equal(occ.queues.march.returnPayload.remaining[unit],100);console.log('G03_MIGRATION '+JSON.stringify({phases:['MOVING','MANUAL','OCCUPYING_SELECT','OCCUPYING_TIMER','RETURNING'],staleOccupation:'REJECTED',remaining:100}));
let lost=make('G03 lost origin fixture');lost.world.captures.push(empty.id);lost.world.territory[empty.id]={owned:true,scouted:true,garrison:{},ownerVersion:1};lost.cities.push({id:empty.id,nodeId:empty.id,name:empty.name,level:8,population:2000,resources:{food:100000,timber:0,stone:0,iron:0,gold:10000,jade:0},army:{},morale:82,taxRate:20,clinicLevel:1,buildings:{granary:8}});lost=reload(lost);
lost=doAction(lost,{type:'redeployArmy',originCityId:'capital',destinationCityId:empty.id,commanderIds:[h],troops:{[unit]:1000}},t);lost=advance(lost,lost.queues.march.finishAt).state;assert.equal(g03Station(lost,h),empty.id);lost=doAction(lost,{type:'march',originCityId:empty.id,nodeId:fields[0].id,commanderIds:[h],troops:{[unit]:100}},lost.lastTickAt);
const prior=lost.queues.march;lost=advance(lost,Math.floor((prior.startAt+prior.finishAt)/2)).state;
const cell=g03Cell(lost.queues.march,lost.lastTickAt),locked=lost.cities.find(c=>c.id===empty.id).army[unit],capital=lost.army[unit];
assert.equal(revokeCity(lost,empty.id,lost.lastTickAt),true);lost.world.territory[empty.id].owned=false;lost.world.territory[empty.id].ownerVersion++;
lost=advance(lost,lost.lastTickAt).state;assert.equal(lost.queues.march.phase,'RETURNING');assert.equal(lost.queues.march.returnCityId,'capital');assert.deepEqual(lost.queues.march.route.cells[0],[cell.col,cell.row]);lost=reload(lost);lost=advance(lost,lost.queues.march.finishAt).state;assert.equal(lost.army[unit],capital+100);assert.equal(lost.cities.find(c=>c.id===empty.id).army[unit],locked);assert.equal(g03Station(lost,h),'capital');assert.equal(g03Orders(lost).length,0);console.log('G03_LOST_ORIGIN '+JSON.stringify({fixture:'native revokeCity ownership transition; not fake battle victory',origin:empty.id,cell,locked,returned:100,dest:'capital'}));

// D06 freeze-on-active-march lock: two generated targets across one 6h refresh.
// Reuse the existing isolated G03 fixture; never use it as an earned campaign.
let refreshSave=make('G03 active land refresh fixture');
const refresh=refreshSave.world.territoryRefreshAt,landIds=['land-59-280','land-71-280'];
refreshSave=advance(refreshSave,refresh-60000).state;
const landInfo=(state,id)=>{const site=territorySite(id,state);return {terrain:site.mapTerrain,level:site.level,guards:site.enemy.formation[0].count};};
const original=landIds.map(id=>landInfo(refreshSave,id));assert.ok(original.every(x=>x.level===15));
refreshSave=doAction(refreshSave,{type:'territoryScout',nodeId:landIds[0]},refreshSave.lastTickAt);
for(const [i,id] of landIds.entries())refreshSave=doAction(refreshSave,{type:'march',nodeId:id,territoryOrder:'raid',commanderIds:[HEROES[i].id],troops:{[unit]:1000},combatMode:'auto'},refreshSave.lastTickAt);
assert.equal(g03Orders(refreshSave).length,2);assert.ok(g03Orders(refreshSave).every(q=>q.finishAt>refresh+1000));
const landBattles=g03Orders(refreshSave).map(q=>q.battleId);
refreshSave=reload(advance(refreshSave,refresh+1000).state);
assert.deepEqual(landIds.map(id=>landInfo(refreshSave,id)),original);
for(let i=0;i<64;i++){const moving=g03Orders(refreshSave).filter(q=>landIds.includes(q.nodeId)&&['MOVING','PREPARING','FIGHTING'].includes(q.phase));if(!moving.length)break;refreshSave=advance(refreshSave,Math.ceil(Math.min(...moving.map(q=>q.finishAt)))+10).state;}
const landReports=landBattles.map(id=>refreshSave.reports.find(r=>r.combatBattleId===id));
assert.ok(landReports.every((r,i)=>r?.victory&&r.enemyFormation[0].count===original[i].guards));
const landEvents=refreshSave.d08Runtime.events.filter(x=>x.event==='landRaidWon'&&landIds.includes(x.target));
assert.equal(landEvents.length,2);assert.ok(landEvents.every(x=>x.level===15));
const landTask=D07_CHAPTERS[6].tasks.find(t=>t.objectives.some(o=>o.event==='landRaidWon'&&o.minTargetLevel===15));
assert.ok(d07TaskQuote(refreshSave,landTask).done);assert.equal(refreshSave.version,4);
const refreshProof={status:'PASS',head:process.env.GITHUB_SHA||'local',fixture:'Existing G03 isolated dispatch fixture; not earned campaign',refresh,targets:landIds,original,events:landEvents,save:refreshSave.version};
await writeFile('qa/g03-evidence/active-land-refresh.json',JSON.stringify(refreshProof,null,2));console.log('G03_ACTIVE_LAND_REFRESH '+JSON.stringify(refreshProof));

// Owner-selected combat balance A: actual native HP siege, not an earned save.
const balanceCombat=createProductCombat({storageCapacity}),balanceSave=make('G03 siege HP calibration');
const baseCommander=balanceCombat.commander(balanceSave.heroes[0],balanceSave);
const oldPolicy={...PRODUCT_POLICY};delete oldPolicy.siegeDamageModel;
const siegeResults=[];
for(const [wallLevel,count,guards] of [[1,100,20],[10,2500,250],[25,10000,1000]]){
 const sides=[count,guards].map((n,i)=>({...baseCommander,instanceId:i?'calibration-npc':'calibration-player',reserves:[],equippedArtifactIds:[],ownedArtifactIds:[],commandAttack:0,commandDefense:0,armyAttack:0,armyDefense:0,armyLife:0,morale:80,specialty:{families:[],ratio:0},stance:'auto',stacks:[{id:unit,count:n}],squadStacks:[[{id:unit,count:n}]]}));
 const siege={hp:d08Level('building','wall',wallLevel).effects.wallHP,armor:10+2*wallLevel},input={battleId:'calibration-'+wallLevel,seed:3,sides,siege};
 const prior=balanceCombat.runtime.army({...input,policy:oldPolicy}),next=balanceCombat.runtime.army({...input,policy:PRODUCT_POLICY});
 const expected=Math.floor(count*10*.65*1.35*100/(100+siege.armor)*PRODUCT_POLICY.damageScale);
 const priorHit=prior.events.find(e=>e.type==='wallHit'),nextHit=next.events.find(e=>e.type==='wallHit');
 assert.ok(priorHit&&nextHit&&nextHit.amount>priorHit.amount);
 // Defender may act first; compute from that actual first-round attacker stack.
 assert.ok(nextHit.amount<=expected&&nextHit.amount>0);
 assert.equal(next.wall.maxHp,siege.hp);assert.equal(next.wall.armor,siege.armor);
 assert.ok(next.rounds.length<=50);
 for(const o of [prior,next])for(let i=0;i<2;i++)assert.equal(o.settlement[i].remaining[unit]+o.settlement[i].dead[unit]+o.settlement[i].wounded[unit],sides[i].stacks[0].count);
 assert.deepEqual(balanceCombat.runtime.army({...input,policy:oldPolicy}),prior);
 assert.deepEqual(balanceCombat.runtime.army({...input,siege:null,policy:oldPolicy}),balanceCombat.runtime.army({...input,siege:null,policy:PRODUCT_POLICY}));
 siegeResults.push({wallLevel,count,guards,priorHit:priorHit.amount,nextHit:nextHit.amount,priorWin:prior.victory,nextWin:next.victory,priorRounds:prior.rounds.length,nextRounds:next.rounds.length});
}
await writeFile('qa/g03-evidence/siege-hp-balance.json',JSON.stringify({status:'PASS',head:process.env.GITHUB_SHA||'local',model:PRODUCT_POLICY.siegeDamageModel,results:siegeResults,oldSnapshots:'DETERMINISTIC',nonSiege:'IDENTICAL',save:4},null,2));
console.log('G03_SIEGE_HP_BALANCE '+JSON.stringify(siegeResults));


// Owner-selected strong-v2: same troop and seed, actual commander stats, legacy snapshot preserved.
const growthSave=createNewGame('G03 command growth fixture',t),growthBase=growthSave.heroes[0];
const growthTroop=TROOPS.find(x=>String(x.mobileSourceId)==='1001').id;
const growthHero=(id,level,late=false)=>({...structuredClone(growthBase),id,level,highestLevel:level,ascensionCount:late?5:0,ascended:late,rebirths:late?5:0,deified:late,divineLevel:late?20:0,specialtyXp:late?7500:0,potential:late?{...growthBase.potential,physical:750,arcane:750}:growthBase.potential});
const growthCombat=balanceCombat,growthLegacy={...PRODUCT_POLICY};delete growthLegacy.commandGrowthModel;
const growthSide=(cmd,id)=>({...cmd,instanceId:id,stacks:[{id:growthTroop,count:100000}],stance:'balanced',morale:80});
const growthEnemy=growthSide(growthCombat.commander(growthHero('hero-04',100),growthSave),'growth-npc');
const growthRows=[];
for(const level of [100,300])for(const id of ['hero-01','hero-02','hero-03','hero-04']){
 const c=growthCombat.commander(growthHero(id,level,level===300),growthSave),input={battleId:'growth-'+id+'-'+level,seed:99,sides:[growthSide(c,id),growthEnemy]};
 const base=growthCombat.runtime.army({...input,policy:growthLegacy}),next=growthCombat.runtime.army({...input,policy:PRODUCT_POLICY});
 const hp=o=>o.rounds[0].events.filter(e=>e.type==='hpDamage'&&e.side===0).reduce((sum,e)=>sum+e.amount,0);
 if(level===100){assert.deepEqual(base,next);assert.ok(c.commandAttack<=1&&c.commandDefense<=.3);}
 else {assert.ok(c.commandAttack>1&&c.commandDefense>.3);assert.ok(hp(next)>hp(base));}
 // Replaying an unchanged old snapshot, without opt-in, still uses old caps.
 const frozen=JSON.parse(JSON.stringify({...input,policy:growthLegacy,sides:[{...input.sides[0],commandAttack:Math.min(1,c.commandAttack),commandDefense:Math.min(.3,c.commandDefense)},growthEnemy]}));
 const replay=growthCombat.runtime.army(frozen);
 assert.equal(hp(replay),hp(base));assert.deepEqual(replay.losses,base.losses);
 assert.deepEqual(growthCombat.runtime.army(JSON.parse(JSON.stringify(frozen))),replay);
 for(let i=0;i<2;i++)assert.equal(next.settlement[i].remaining[growthTroop]+next.settlement[i].dead[growthTroop]+next.settlement[i].wounded[growthTroop],100000);
 growthRows.push({id,level,attack:c.commandAttack,defense:c.commandDefense,oldHp:hp(base),newHp:hp(next),oldLosses:base.losses,newLosses:next.losses});
}
// Actual applied HP may saturate at living enemy HP; distinguish command coefficients, not artificial overkill.
assert.equal(new Set(growthRows.filter(r=>r.level===300).map(r=>r.attack)).size,4);
assert.equal(growthSave.version,4);
await writeFile('qa/g03-evidence/command-growth.json',JSON.stringify({status:'PASS',head:process.env.GITHUB_SHA||'local',fixture:'Isolated prepared stats, not earned campaign',model:PRODUCT_POLICY.commandGrowthModel,rows:growthRows,legacy:'DETERMINISTIC',save:4},null,2));
console.log('G03_COMMAND_GROWTH '+JSON.stringify(growthRows));


// Same late hero, same troops, change only the entire earned potential budget allocation.
// Prepared fixture, not earned account; no gear grant or NPC source change.
const strongHero=growthHero('hero-01',300,true);
strongHero.rootBonus=5;strongHero.talentRank=5;strongHero.potential={physical:0,arcane:0,strategy:0,vitality:0,spirit:0,attack:0,magic:0,defense:0};
const strongBase=growthCombat.commander(strongHero,growthSave);
const invested=growthCombat.commander({...strongHero,potential:{...strongHero.potential,physical:1550}},growthSave);
const rawAttack=c=>(c.finalStats.attack+.3*c.finalStats.magic)*PRODUCT_POLICY.heroCommandScale;
const rawDefense=c=>c.finalStats.defense*.0005;
const curve=(r,k,s)=>r<=k?Math.max(0,r):k+s*(r-k);
const oldCurve=(r,k)=>r<=k?Math.max(0,r):k+k*Math.log(r/k);
for(const c of [strongBase,invested]){
 assert.equal(c.commandAttack,curve(rawAttack(c),1,10));
 assert.equal(c.commandDefense,curve(rawDefense(c),.3,4));
}
const multiplierGain=(1+invested.commandAttack)/(1+strongBase.commandAttack);
assert.ok(multiplierGain>=3,'1550 physical must materially increase late army attack');
const strongInput={battleId:'strong-v2-physical',seed:99,sides:[growthSide(strongBase,'growth-player'),growthEnemy]};
const strongOneRound={...PRODUCT_POLICY,maxRounds:1};
const investedInput={...strongInput,sides:[growthSide(invested,'growth-player'),growthEnemy]};
const noPoints=growthCombat.runtime.army({...strongInput,policy:strongOneRound});
const allPoints=growthCombat.runtime.army({...investedInput,policy:strongOneRound});
const firstHp=r=>r.rounds[0].events.filter(e=>e.type==='hpDamage'&&e.side===0).reduce((n,e)=>n+e.amount,0);
assert.ok(firstHp(allPoints)>firstHp(noPoints));
for(const battle of [noPoints,allPoints])for(let i=0;i<2;i++)assert.equal(battle.settlement[i].remaining[growthTroop]+battle.settlement[i].dead[growthTroop]+battle.settlement[i].wounded[growthTroop],100000);
// Frozen soft-v1 input already contains computed ratios: keep its values and opt-in resolver.
const softCommander=c=>({...c,commandAttack:oldCurve(rawAttack(c),1),commandDefense:oldCurve(rawDefense(c),.3)});
const softInput=JSON.parse(JSON.stringify({...investedInput,sides:[growthSide(softCommander(invested),'growth-player'),growthEnemy],policy:{...strongOneRound,commandGrowthModel:'soft-v1'}}));
const softReplay=growthCombat.runtime.army(softInput);
assert.deepEqual(growthCombat.runtime.army(JSON.parse(JSON.stringify(softInput))),softReplay);
assert.deepEqual(growthCombat.runtime.army({...softInput,policy:{...softInput.policy,commandGrowthModel:'strong-v2'}}),softReplay);
const attrRows=['physical','arcane','strategy','vitality','spirit'].map(key=>{
 const c=growthCombat.commander({...strongHero,potential:{...strongHero.potential,[key]:1550}},growthSave);
 return {attribute:key,attack:c.commandAttack,defense:c.commandDefense,stats:c.finalStats};
});
assert.ok(attrRows.find(x=>x.attribute==='arcane').stats.magic>strongBase.finalStats.magic);
assert.ok(attrRows.find(x=>x.attribute==='strategy').defense>strongBase.commandDefense);
assert.ok(attrRows.find(x=>x.attribute==='vitality').stats.maxHp>strongBase.finalStats.maxHp);
assert.ok(attrRows.find(x=>x.attribute==='spirit').stats.maxMana>strongBase.finalStats.maxMana);
const strongProof={status:'PASS',head:process.env.GITHUB_SHA||'local',model:PRODUCT_POLICY.commandGrowthModel,fixture:'prepared isolated actual runtime; not earned',sameHero:{before:strongBase.commandAttack,after:invested.commandAttack,multiplierGain,beforeHp:firstHp(noPoints),afterHp:firstHp(allPoints)},attributeRows:attrRows,softSnapshot:'RATIOS_PRESERVED',save:4};
await writeFile('qa/g03-evidence/strong-command-growth.json',JSON.stringify(strongProof,null,2));
console.log('G03_STRONG_COMMAND_GROWTH '+JSON.stringify(strongProof));


// Owner: D02 command capacity and source-based profession restoration. Prepared fixtures only.
const restoreSource=await import('../src/source-v4.js'),restoreArtifacts=await import('../src/combat/army-artifacts.js'),restoreCatalog=await import('../src/catalog.js');
const restoreSave=createNewGame('D02 restore fixture',t),restoreBase=restoreSave.heroes[0];
const restoreHero=(id,level,asc,reb,div,points={})=>({...structuredClone(restoreBase),id,level,highestLevel:level,ascensionCount:asc,ascended:!!asc,rebirths:reb,rootBonus:reb,deified:!!div,divineLevel:div,talentRank:div?5:1,specialtyXp:div?7500:0,potential:{physical:0,arcane:0,strategy:0,vitality:0,spirit:0,...points}});
const capRows=[];
for(const [level,asc,reb,div,tech] of [[20,0,0,0,0],[150,2,2,10,15],[300,5,5,20,30]]){
 restoreSave.technologies['tech-13']=tech;const pts=level*5+reb*10;
 for(const [key,allocation] of [['base',{}],['physical',{physical:pts}],['arcane',{arcane:pts}],['strategy',{strategy:pts}]]){
  const h=restoreHero('hero-01',level,asc,reb,div,allocation),c=growthCombat.commander(h,restoreSave),cap=restoreSource.leadership(h,HEROES,restoreSave,c.finalStats);
  assert.ok(cap.value<=300000);assert.equal(cap.value,Math.min(300000,Math.floor((1000+300*level+30*c.finalStats.commandStrategy)*(1+.02*tech)*(1+.1*asc+.05*reb)*(1+c.finalStats.commandLeadBonus)*(1+c.finalStats.commandCapacityBonus))));
  capRows.push({level,key,cap:cap.value,uncapped:cap.uncapped,attack:c.commandAttack,defense:c.commandDefense,life:c.profession.armyLife,mana:c.maxMana});
 }
}
for(const level of [20,150])assert.ok(capRows.find(x=>x.level===level&&x.key==='strategy').cap>capRows.find(x=>x.level===level&&x.key==='base').cap);
assert.equal(capRows.find(x=>x.level===300&&x.key==='strategy').cap,300000);
assert.ok(capRows.find(x=>x.level===300&&x.key==='arcane').life>capRows.find(x=>x.level===300&&x.key==='base').life);
const restoreShield=TROOPS.find(x=>String(x.mobileSourceId)==='1001'),restoreSpear=TROOPS.find(x=>String(x.mobileSourceId)==='1000');
assert.equal(restoreSource.populationCost(restoreShield).value,2);
assert.deepEqual(restoreSource.allocateCommandSquads({[restoreSpear.id]:100,[restoreShield.id]:120},[150,300],TROOPS),[[{id:restoreSpear.id,count:100}],[{id:restoreShield.id,count:120}]]);
assert.throws(()=>restoreSource.allocateCommandSquads({[restoreShield.id]:151},[300],TROOPS),/thống suất/i);
let restoredFresh=createNewGame('D02 lossless type switch',t);restoredFresh.army[restoreSpear.id]=100000;restoredFresh.army[restoreShield.id]=100000;
restoredFresh=doAction(restoredFresh,{type:'setSourceTroops',heroId:restoredFresh.heroes[0].id,troopId:restoreSpear.id,count:100},t);
restoredFresh=doAction(restoredFresh,{type:'setSourceTroops',heroId:restoredFresh.heroes[0].id,troopId:restoreShield.id,count:100},t);
assert.equal(restoredFresh.army[restoreSpear.id],100000);assert.equal(restoredFresh.heroes[0].sourceSquad[restoreShield.id],100);
const promoted=restoreHero('hero-01',300,5,5,20,{arcane:1550});
for(const [i,id] of ['8959','5043'].entries())promoted.equipment[restoreSource.ARTIFACT_SLOTS[i]]=restoreCatalog.ITEMS.find(x=>String(x.mobileSourceId)===id&&x.type==='pháp bảo').id;
const promotedCmd=growthCombat.commander(promoted,restoreSave),restoreEnemy=growthCombat.commander(restoreHero('hero-04',300,5,5,20),restoreSave);
assert.equal(promotedCmd.profession.artifactManaFactor,.5);
assert.equal(restoreArtifacts.artifactManaCost(growthCombat.runtime.index.artifacts['8959'],PRODUCT_POLICY,promotedCmd),500);
assert.equal(restoreArtifacts.artifactManaCost(growthCombat.runtime.index.artifacts['8959'],{...PRODUCT_POLICY,professionModel:undefined},promotedCmd),1000);
const restoreInput={battleId:'restore-mp',seed:99,sides:[{...growthSide(promotedCmd,'restore-player'),mana:575,roundCommands:{1:{artifactId:'8959',artifactId2:'5043'}}},growthSide(restoreEnemy,'restore-npc')],policy:{...PRODUCT_POLICY,maxRounds:1}};
const restoreBattle=growthCombat.runtime.army(restoreInput),restoreCasts=restoreBattle.events.filter(x=>x.type==='artifactCast'&&x.side===0);
assert.deepEqual(restoreCasts.map(x=>x.manaCost),[500,75]);assert.deepEqual(restoreCasts.map(x=>x.baseManaCost),[1000,150]);
const oldRestore=growthCombat.runtime.army({...restoreInput,policy:{...restoreInput.policy,professionModel:undefined}});
assert.deepEqual(oldRestore.events.filter(x=>x.type==='artifactCast'&&x.side===0).map(x=>x.manaCost),[150]);
assert.equal(restoredFresh.version,4);
await writeFile('qa/g03-evidence/three-attribute-restoration.json',JSON.stringify({status:'PASS',head:process.env.GITHUB_SHA||'local',model:PRODUCT_POLICY.professionModel,capRows,casts:restoreCasts,save:4},null,2));
console.log('G03_THREE_ATTRIBUTE_RESTORATION '+JSON.stringify({capRows,casts:restoreCasts}));

{

 // Release C: one real defended named-city victory -> garrison -> ownership -> return.
 // Prepared legal force, no invented siege outcome, no changes to Engine or policy.
 const siegeAttempts=[];
 let siegeReceipt=null;
 for(const n of [...cities].sort((a,b)=>Number(a.mobileWallLevel)-Number(b.mobileWallLevel))){
  let s=make('Release contested siege fixture');
  const defenders=sum(s.world.g02.cities[n.id]?.army);
  if(!defenders)continue;
  try{
   const {quoteDispatchTroops}=await import('../src/engine.js');
   const count=quoteDispatchTroops(s,'capital',[HEROES[0].id],unit);
   assert.ok(count>0);
   const initial=s.army[unit];
   s=doAction(s,{type:'march',nodeId:n.id,commanderIds:[HEROES[0].id],troops:{[unit]:count},combatMode:'squad'},t);
   const q=s.queues.march,bid=q.battleId;
   s=advance(s,Math.ceil(q.finishAt)).state;
   if(s.queues.march?.arrivedAt)s=command(s,s.queues.march,'battleAuto');
   const report=s.reports.find(x=>x.combatBattleId===bid);
   if(!report?.victory||s.queues.march?.phase!=='OCCUPYING'||!report.rounds?.some(x=>x.events?.some(e=>e.type==='wallHit'))){
    siegeAttempts.push({node:n.id,defenders,victory:report?.victory??null,phase:s.queues.march?.phase,reason:'No contested winning siege and occupation'});continue;
   }
   const reserve=s.queues.march.returnPayload.remaining[unit]||0;
   assert.ok(reserve>0);
   assert.notEqual(g02Owner(s,n.id),'self');
   s=command(s,s.queues.march,'confirmOccupation',{troopId:unit,count:1});
   const due=s.queues.march.finishAt;
   s=reload(s);s=advance(s,due).state;
   assert.equal(g02Owner(s,n.id),'self');assert.ok(s.world.captures.includes(n.id));
   assert.equal(s.world.territory[n.id].garrison[unit],1);
   assert.equal(s.cities.filter(c=>c.nodeId===n.id).length,1);
   assert.equal(s.reports.find(r=>r.combatBattleId===bid).occupationStatus,'OWNED');
   assert.equal(s.queues.march.phase,'RETURNING');
   s=reload(s);s=advance(s,s.queues.march.finishAt).state;
   assert.ok(!s.queues.march);assert.ok(g02Conservation(s).balanced);
   assert.equal(s.reports.filter(r=>r.combatBattleId===bid).length,1);
   assert.equal(s.army[unit]+(s.wounded[unit]||0)+(report.dead?.[unit]||0)+(s.d08Runtime.treatment?.dead||0)+1,initial);
   const events=s.d08Runtime.events||[];
   assert.ok(events.some(e=>e.event==='namedCitySiegeWon'&&String(e.target)===String(n.mobileCityId)));
   assert.ok(events.some(e=>e.event==='secondaryCityFounded'&&e.target===n.id));
   const snapshot=JSON.stringify({captures:s.world.captures,army:s.army,city:s.cities.find(c=>c.nodeId===n.id),receipts:g03Ledger(s).receipts});
   s=advance(reload(s),s.lastTickAt).state;
   assert.equal(JSON.stringify({captures:s.world.captures,army:s.army,city:s.cities.find(c=>c.nodeId===n.id),receipts:g03Ledger(s).receipts}),snapshot);
   siegeReceipt={status:'PASS',node:n.id,defenders,count,battleId:bid,rounds:report.rounds.length,wallHits:report.rounds.flatMap(x=>x.events).filter(e=>e.type==='wallHit').length,garrison:1,returnReceipt:true,save:s.version,fixture:'Prepared level40 stock; actual defended encounter and legal dispatch, not earned campaign'};
   break;
  }catch(e){siegeAttempts.push({node:n.id,defenders,error:String(e.message||e)});}
 }
 const proof={head:process.env.GITHUB_SHA||'local',status:siegeReceipt?'PASS':'INCOMPLETE',receipt:siegeReceipt,attempts:siegeAttempts};
 await writeFile('qa/g03-evidence/release-contested-siege.json',JSON.stringify(proof,null,2));
 console.log('RELEASE_CONTESTED_SIEGE '+JSON.stringify(proof));
 assert.ok(siegeReceipt,'No fully conserved contested siege settlement; release gate remains open');

}
