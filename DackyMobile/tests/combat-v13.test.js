import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame,storageCapacity,migrateSave,doAction,advance,quoteDispatchTroops } from '../src/engine.js';
import { createProductCombat, PRODUCT_POLICY } from '../src/combat/product-v13.js';
import { artifactManaCost } from '../src/combat/army-artifacts.js';
import { experienceForLevel } from '../src/simulated-world.js';
import { WORLD_NODES,IMMORTAL_MOUNTAINS,TOWER_FLOORS,BUZHOU_FLOORS,TROOPS } from '../src/catalog.js';
import {g03Orders,g03Ledger} from '../src/g03-ledger.js';
const service=createProductCombat({storageCapacity});
test('march adapter uses already debited troops, atomic settlement and save reload',()=>{
 const t=Date.UTC(2026,11,7),s=createNewGame('test',t),id=TROOPS.find(x=>x.mobileSourceId==='1000').id,node=WORLD_NODES.find(n=>n.chapter===1&&n.kind!=='Danh thành'&&!n.isBoss&&n.enemy?.formation?.length),hero=s.heroes[0].id;
 // Prepared level40 stock, same legal G03 dispatch as the existing G03 final runner.
 s.levels.citadel=30;s.levels.granary=30;s.resources.food=1000000;s.resources.gold=1000000;s.army[id]=1000;s.heroes[0].level=40;s.heroes[0].xp=0;s.world.g02.nextAt=t+7*86400000;
 const base=migrateSave(s,t),before=JSON.stringify(base),count=quoteDispatchTroops(base,'capital',[hero],id);
 assert.equal(count,1000);
 let run=doAction(base,{type:'march',nodeId:node.id,commanderIds:[hero],troops:{[id]:count},combatMode:'squad'},t);
 assert.equal(JSON.stringify(base),before);assert.equal(run.army[id]??0,0); // G03 sparse reserve omits zero-count keys.
 const order=run.queues.march,bid=order.battleId;
 assert.throws(()=>service.finishMarch(run,{now:order.finishAt-1}),/NOT_ARRIVED/);
 run=advance(run,Math.ceil(order.finishAt)).state;
 const q=run.queues.march;assert.ok(q.arrivedAt);
 const pre=JSON.stringify(run),prior=run;
 run=doAction(run,{type:'battleAuto',armyId:q.armyId,armyVersion:q.version},run.lastTickAt);
 assert.equal(JSON.stringify(prior),pre);
 const receipt=run.reports.find(r=>r.combatBattleId===bid);assert.ok(receipt);
 assert.equal(run.stats.battles,prior.stats.battles+1);assert.equal(run.combatReceipts.filter(x=>x===bid).length,1);
 assert.equal(receipt.fame,run.fame-prior.fame);
 assert.ok(receipt.heroGrowth.length>0,'engaged commander must have a growth receipt');
 assert.ok(receipt.heroXp>0,'below-cap commander must receive EXP');
 assert.equal(receipt.heroXp,receipt.heroGrowth.reduce((n,row)=>n+row.xp,0));
 for(const row of receipt.heroGrowth){const before=prior.heroes.find(h=>h.id===row.heroId),after=run.heroes.find(h=>h.id===row.heroId);let earned=(after.xp||0)-(before.xp||0);for(let lv=before.level;lv<after.level;lv++)earned+=experienceForLevel(lv);assert.equal(row.xp,earned);assert.equal(row.skillPoints,(after.combatSkillPoints||0)-(before.combatSkillPoints||0));}
 const settled=run.queues.march,dead=receipt.dead?.[id]||0,wounded=receipt.wounded?.[id]||0;
 assert.equal((settled.returnPayload.remaining[id]||0)+dead+wounded,count);
 assert.throws(()=>doAction(run,{type:'battleAuto',armyId:q.armyId,armyVersion:q.version},run.lastTickAt));
 if(settled.phase==='OCCUPYING')run=doAction(run,{type:'cancelOccupation',armyId:settled.armyId,armyVersion:settled.version},run.lastTickAt);
 for(let i=0;i<24&&g03Orders(run).length;i++)run=advance(run,Math.max(run.lastTickAt,...g03Orders(run).map(x=>x.finishAt))).state;
 assert.equal(g03Orders(run).length,0);
 const loaded=migrateSave(JSON.parse(JSON.stringify(run)),run.lastTickAt);
 assert.equal(loaded.version,4);assert.equal(loaded.combatReceipts.filter(x=>x===bid).length,1);
 assert.equal(loaded.reports.filter(x=>x.combatBattleId===bid).length,1);
 assert.deepEqual(loaded.reports.find(x=>x.combatBattleId===bid).heroGrowth,receipt.heroGrowth);
 assert.ok(Object.values(g03Ledger(loaded).receipts).some(x=>x.battleId===bid));
 console.log('RELEASE_GROWTH_RECEIPT '+JSON.stringify({battleId:bid,victory:receipt.victory,xp:receipt.heroXp,fame:receipt.fame,heroGrowth:receipt.heroGrowth,dead,wounded,returned:true,save:loaded.version}));
});
test('army report records opponent casualties from the settled battle state',()=>{
 const s=createNewGame('test',1000),id=Object.keys(s.army)[0];
 s.queues.march={nodeId:'node-001',troops:{[id]:18},startAt:1000,finishAt:2000,seed:17,battleId:'m-city-report'};
 const r=service.finishMarch(s,{now:2000});
 const opponent=r.battle.settlement[1],expected=Object.fromEntries(Object.keys(opponent.dead).map(troop=>[troop,opponent.dead[troop]+opponent.wounded[troop]]).filter(([,count])=>count>0));
 // Native HP siege may damage the wall without killing a soldier. Zero casualties is a valid result.
 assert.deepEqual(r.state.reports[0].enemyCasualties,expected);
 assert.ok(r.battle.events.some(e=>e.type==='wallHit'||e.type==='hpDamage'));
});
test('all map formations resolve and every mountain and tower boundary quotes',()=>{
 const s=createNewGame('test',1000),id=Object.keys(s.army)[0];
 for(const n of WORLD_NODES){const q={nodeId:n.id,troops:{[id]:18},startAt:0,seed:17};assert.ok(service.marchInput(s,q).input.sides[1].stacks.length);}
 for(const m of IMMORTAL_MOUNTAINS)assert.equal(service.quoteDuel(s,'mountain',m.id).mountainId,m.id);
 s.world.towerFloor=TOWER_FLOORS-1;assert.equal(service.quoteDuel(s,'tower').floor,TOWER_FLOORS);s.world.towerFloor++;assert.throws(()=>service.quoteDuel(s,'tower'),/CAP/);
 s.world.buzhouFloor=BUZHOU_FLOORS;assert.throws(()=>service.quoteDuel(s,'buzhou'),/CAP/);
});
test('duel receipts persist, no duplicate reward, no troop deduction',()=>{
 for(const mode of ['tower','buzhou','mountain']){const s=createNewGame('test',1000),args={battleId:'d:'+mode,mode,mountainId:IMMORTAL_MOUNTAINS[0].id,seed:17,now:1000};const r=service.runDuel(s,args);assert.equal(r.state.stats.duels,1);assert.deepEqual(r.state.army,s.army);assert.throws(()=>service.runDuel(r.state,args),/ALREADY_SETTLED/);assert.deepEqual(s.combatReceipts,undefined);}
});

test('explicit recovery progresses only on elapsed minute ticks',()=>{const s=createNewGame('test',1000),h=s.heroes[0];h.combatMana=0;h.combatVitality=0;h.combatUpdatedAt=1000;const a=service.recover(s,61000);assert.ok(a.heroes[0].combatVitality>0);assert.equal(s.heroes[0].combatVitality,0);assert.deepEqual(service.recover(a,61000),a);});

test('source 41/42 consume cumulative D08 percentages without changing army command ratios or base costs',()=>{const s=createNewGame('research',1000),h=s.heroes[0],base=service.commander(h,s),a=service.runtime.index.artifacts['8906'];for(const lv of [0,1,10,30]){const next={...s,technologies:{...s.technologies,'tech-18':lv,'tech-19':lv}},c=service.commander(h,next);assert.equal(c.finalStats.defense,Math.round(base.finalStats.defense*(100+2*lv)/100));assert.equal(c.commandDefense,base.commandDefense);assert.equal(c.finalStats.resistance,base.finalStats.resistance);assert.equal(c.maxMana,base.maxMana);assert.equal(artifactManaCost(a,PRODUCT_POLICY,c),Math.ceil(artifactManaCost(a,PRODUCT_POLICY,base)*(100-2*lv)/100));}assert.equal(artifactManaCost(a,PRODUCT_POLICY),250);});

import {quoteBattleArtifacts} from '../src/battle-command-ui.js';
import {ITEMS} from '../src/catalog.js';
test('Live artifact quote follows paid absorbed casts and commander scoped persistent seal',()=>{
 const s=createNewGame('artifact quote',1000),h=s.heroes[0],item=ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)==='5040');
 assert.ok(item);h.level=50;h.equipment={...h.equipment,artifact1:item.id};
 // Use actual commander snapshot and quote, with a prepared evolution receipt.
 const base=service.commander(h,s),a=service.runtime.index.artifacts['5040'];
 const c={...base,mana:1000,maxMana:1000,vitality:1000,maxVitality:1000,level:50,equippedArtifactIds:['5040'],ownedArtifactIds:['5040'],artifactEvolution:{'5040':{kind:'first_cast_mana_discount',localMana:90}}};
 const get=(rounds=[],policy=PRODUCT_POLICY,commander=c)=>quoteBattleArtifacts(h,commander,rounds,policy).find(q=>q.id==='5040');
 assert.ok(get()?.eligible,'fixture artifact must be eligible');const discount=get().cost,full=artifactManaCost(a,PRODUCT_POLICY,c);assert.ok(discount<full);
 const paid={type:'artifactCast',side:0,artifactId:'5040',castSlot:1,sideSquadId:c.instanceId,manaCost:discount},cancel={type:'artifactCanceled',side:0,artifactId:'5040',castSlot:1,by:'8909',sideSquadId:c.instanceId};
 const absorbed=[{events:[paid,cancel],sides:[c,{}]}];assert.equal(get(absorbed).cost,full);assert.equal(get(absorbed,{...PRODUCT_POLICY,artifactPaidFirstCastV1:false}).cost,discount);
 assert.equal(get([{events:[{...paid,sideSquadId:'other'}],sides:[c,{}]}]).cost,discount);
 const seal={type:'battleSeal',side:1,targetSide:0,opposingSquadId:c.instanceId};
 const r={events:[seal],sides:[c,{}]};assert.equal(get([r]).eligible,false);assert.match(get([r]).reason,/phong ấn/);
 assert.ok(get([{events:[{...seal,opposingSquadId:'other'}],sides:[c,{}]}]).eligible);
 assert.ok(get([{events:[{type:'cancelArtifactIntent',side:1,targetSide:0,opposingSquadId:c.instanceId}],sides:[c,{}]}]).eligible);
 assert.ok(get([r,{events:[{type:'dispelSpells',side:0,sideSquadId:c.instanceId}],sides:[c,{}]}]).eligible);
 // Native battle receipt: faster opponent consumes its 8909, our paid artifact
 // is absorbed, and the following round uses normal MP. No settlement or grants.
 const slow=TROOPS.find(t=>String(t.mobileSourceId)==='1000').id,fast=TROOPS.find(t=>String(t.mobileSourceId)==='1003').id;
 const enemy={...c,instanceId:'npc:absorb',equippedArtifactIds:['8909'],ownedArtifactIds:['8909'],artifactEvolution:{},stacks:[{id:fast,count:10000}],roundCommands:{1:{artifactId:'8909',artifactId2:null},2:{artifactId:null,artifactId2:null}}};
 const own={...c,stacks:[{id:slow,count:10000}],roundCommands:{1:{artifactId:'5040',artifactId2:null},2:{artifactId:'5040',artifactId2:null}}};
 const battle=service.runtime.army({battleId:'ui-paid-absorption',seed:17,sides:[own,enemy],policy:{...PRODUCT_POLICY,maxRounds:2,damageScale:.001}});
 assert.ok(battle.rounds[0].events.some(e=>e.type==='artifactCanceled'&&e.side===0&&String(e.artifactId)==='5040'&&String(e.by)==='8909'),'actual native absorption required');
 const second=battle.rounds[1].events.find(e=>e.type==='artifactCast'&&e.side===0&&String(e.artifactId)==='5040');
 assert.ok(second);assert.equal(second.manaCost,full);assert.equal(get([battle.rounds[0]]).cost,second.manaCost);
 console.log('ARTIFACT_UI_RECEIPT',JSON.stringify({discount,full,absorbed:true,sealScoped:true,legacyDiscount:discount}));
});
