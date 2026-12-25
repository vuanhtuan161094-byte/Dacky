import {heroV2Active,heroV2Row} from '../src/hero-v2-runtime.js';
import {migratedPotential} from '../src/hero-mechanics-v2.js';
// Prepared test-only roster: use approved V2 buckets for directly configured fixtures.
function seedPreparedPotential(h,points){
 h.potential=points;h.rootBonus=Math.max(h.rootBonus||0,2*(h.rebirths||0));
 if(heroV2Active(h)){const {credit,ledger}=migratedPotential(heroV2Row(h),h);h.v2MigrationCredit=credit;h.v2AllocationLedger=ledger;}
}
// E04 targeted endgame playtest. All fights use the current product core.
// Prepared advancement and inventory are fixtures, not earned progression.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import * as E from '../src/engine.js';
import {ITEMS,HEROES,TROOPS,MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {createProductCombat,PRODUCT_POLICY} from '../src/combat/product-v13.js';
import {equipmentSlot} from '../src/gameplay-p15.js';
import {sourceEquipmentSets,sourceSetEffects,spearCargoMultiplier} from '../src/e02-equipment-plan.js';
import {armyCarry} from '../src/g03-armies.js';
import {getPveEncounter} from '../src/pve-campaign.js';
import {d04Gear} from '../src/d04-runtime.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {g01BoundEquipment,g01BoundBagCount,g01RewardBudget} from '../src/g01-pve-reward.js';
const start=1796832000000,service=createProductCombat({storageCapacity:E.storageCapacity}),rt=service.runtime;
const bySource=id=>ITEMS.find(x=>String(x.mobileSourceId)===String(id)&&x.mobileEquipmentSlot);
const troop=id=>TROOPS.find(t=>String(t.mobileSourceId)===String(id));

const sets=[
 ['7248','7249','7250','7251','95238','95338'],
 ['9001','9002','9003','9004','95248','95348'],
 ['8775','8776','8777','8778','95240','95340'],
 ['7232','7233','7234','7235','95234','95334'],
 ['95802','95803','95804','95805','95806','95807'],
 ['7156','7157','7158','7159','95215','95315']
];
const heroIds=['hero-01','hero-02','hero-04','hero-05','hero-14','hero-16'];
const order=['hero-02','hero-04','hero-01','hero-14','hero-05','hero-16'];
let seq=0;
const action=(s,type,data={})=>E.doAction(s,{type,...data,commandId:'e05-'+type+'-'+(++seq)},s.lastTickAt);
const fixtureAt=start+95; // initialize the actual internal clock, not just lastTickAt
let s=E.createNewGame('E05 prepared endgame',fixtureAt);
Object.assign(s.levels,{citadel:30,manor:20,granary:30,storehouse:30,foundry:30});
Object.assign(s.technologies,{'tech-10':50,'tech-11':50,'tech-12':50,'tech-13':50});
s.world.storyStage=24;s.world.campaignComplete=true;
s.heroes[0].equipment={};s.heroes[0].combatDurability={};s.heroes[0].gearEnhancements={};
for(const id of heroIds.slice(1))s.heroes.push({id,level:300,highestLevel:300,xp:0,skillLevel:10,affinity:100,assigned:true,equipment:{}});
for(const h of s.heroes){Object.assign(h,{level:300,highestLevel:300,assigned:true,ascended:true,ascensionCount:5,rebirths:5,deified:true,divineLevel:20,combatMana:null,combatVitality:null});seedPreparedPotential(h,{strategy:1000});}
s.world.pveWins=Object.fromEntries(Array.from({length:25},(_,i)=>['advanced:'+(i+1),true]));s.world.pveLastClearDay={};s.resources.food=1000000;s.resources.gold=1000000;
s=E.migrateSave(s,fixtureAt);
for(let k=0;k<heroIds.length;k++)for(const id of sets[k]){
 const item=bySource(id),g=d04Gear(id);assert.ok(item&&g&&g.sourceLevel<=80);s.items.push(item.id);
 s=action(s,'equip',{heroId:heroIds[k],itemId:item.id,slot:equipmentSlot(item)});
 const h=s.heroes.find(x=>x.id===heroIds[k]);assert.equal(h.equipment[equipmentSlot(item)],item.id);
 h.gearEnhancements[item.id]={rank:20,stars:g.local.starCap,gems:[],pity:{}};
}
const t=troop('1050');s.army[t.id]=1800000;s.resources.food=1000000;s=E.migrateSave(s,fixtureAt);
const base=structuredClone(s),rows=[],inputs={};
function dispatch(n){
 let state=structuredClone(base);const node=getPveEncounter('advanced:'+n);
 state.d08Runtime.g01Loot={version:'G01_LOCAL_V1',daily:{day:-1,mountain:0,boss:0,nodes:{}},first:{[node.id]:'prepared-prior-clear'},receipts:{},boundBag:{},boundEquipped:{}};
 state=action(state,'march',{nodeId:node.id,troopId:t.id,count:Math.min(E.marchTroopCapacity(state,t.id),state.army[t.id]),combatMode:'squad-auto',commanderIds:order});
 return {state,node,input:service.marchInput(state,state.queues.march).input};
}
for(const n of [20,25]){
 const {input,node}=dispatch(n);inputs[n]=input;
 for(const seed of [17,27,177]){
  const r=rt.army({...input,seed});assert.equal(r.victory,true,'Boss '+n+' seed '+seed+' with level <=80 gear');
  rows.push({boss:n,seed,win:r.victory,rounds:r.rounds.length,loss:r.losses,enemyLevel:input.sides[1].level,enemyAttack:input.sides[1].commandAttack,enemyDefense:input.sides[1].commandDefense,localGrowth:node.bossLoadout.localGrowthLevels});
 }
}
assert.equal(inputs[20].sides[1].level,72);assert.equal(inputs[25].sides[1].level,80);
assert.equal(inputs[20].sides[1].bossGrowthLevels,0);assert.equal(inputs[25].sides[1].bossGrowthLevels,8);
assert.deepEqual(inputs[20].sides[1].stacks,inputs[25].sides[1].stacks);
assert.deepEqual(inputs[20].sides[1].equipmentSourceIds,inputs[25].sides[1].equipmentSourceIds);
assert.deepEqual(inputs[20].sides[1].equippedArtifactIds,inputs[25].sides[1].equippedArtifactIds);
assert.ok(inputs[25].sides[1].commandAttack>inputs[20].sides[1].commandAttack);
assert.ok(inputs[25].sides[1].commandDefense>inputs[20].sides[1].commandDefense);
assert.equal(inputs[25].policy.damageScale,.24);
for(let i=0;i<3;i++)assert.ok(rows[i+3].loss[0]>rows[i].loss[0]);
assert.equal(getPveEncounter('advanced:24').bossLoadout.localGrowthLevels,0,'unresolved Tiễn/Tiền alias remains unmodified');
const actual=dispatch(25),q=actual.state.queues.march,id=q.battleId;
let state=E.advance(actual.state,Math.ceil(q.finishAt)).state;
assert.equal(id,'march:'+fixtureAt+':1','fixture must use actual deterministic loot seed');
const report=state.reports.find(x=>x.combatBattleId===id);assert.ok(report?.victory,'actual Boss25 return');
assert.equal(report.bossLoadout.localGrowthLevels,8);
assert.equal(report.localLoot?.status,'DELIVERED');
assert.deepEqual(report.localLoot.endgameBand,{min:101,max:108});
const item=report.localLoot.items[0],def=ITEMS.find(x=>x.id===item.itemId);
assert.ok(item.bound&&item.level>=101&&item.level<=108);assert.equal(g01BoundBagCount(state,item.itemId),1);
if(state.queues.march?.phase==='RETURNING')state=E.advance(state,Math.ceil(state.queues.march.finishAt)).state;
const h=state.heroes.find(h=>!def.mobileOccupation||def.mobileOccupation==='Mọi nghề'||HEROES.find(x=>x.id===h.id)?.mobileOccupation===def.mobileOccupation);
assert.ok(h&&!state.queues.march);state=action(state,'equip',{heroId:h.id,itemId:item.itemId,slot:equipmentSlot(def)});
assert.equal(g01BoundEquipment(state,h.id,equipmentSlot(def),item.itemId),true);
state=E.migrateSave(JSON.parse(JSON.stringify(state)),state.lastTickAt);assert.equal(state.version,4);assert.ok(state.d08Runtime.g01Loot.receipts[id]);
const result={status:'PASS',fixture:'prepared, not earned',rows,actual:{boss:25,rounds:report.rounds.length,item,save:state.version,equipped:true}};
console.log('E05 PRODUCT CLOSURE '+JSON.stringify(result));await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/e05-product-closure.json',JSON.stringify(result,null,2));

/* Release D: actual successive Buzhou waves on one existing E05 prepared account.
 * No generated victories, no new grants or replenishment between sorties.
 * Only advance scheduled jobs, and wait until the next actual daily boundary
 * if the established six-entry policy is exhausted.
 */
{
 const {pveAssaultProgress,pveLock}=await import('../src/pve-campaign.js');
 const {g03Ledger,g03Orders}=await import('../src/g03-ledger.js');
 const {r2BattleReward}=await import('../src/hero-progression-r2.js');
 const {itemBuff}=await import('../src/gameplay-p15.js');
 const waveRows=[],attempts=[];
 let run=structuredClone(base),stopped=null;
 const DAY=86400000;
 const initial={stock:run.army[t.id],food:run.resources.food,fame:run.fame};
 for(let gate=1;gate<=5&&!stopped;gate++){
  const node=getPveEncounter('buzhou:'+gate);
  assert.ok(node);
  const total=pveAssaultProgress(run,node).waveCount;
  for(let j=0;j<total&&!stopped;j++){
   const p=pveAssaultProgress(run,node);
   assert.equal(p.waveIndex,j);
   if((run.gameplay.v4?.buzhou?.entries||0)>=6)run=E.advance(run,(Math.floor(run.lastTickAt/DAY)+1)*DAY+1).state;
   const lock=pveLock(run,node,E.unlockedChapter(run));
   if(lock){stopped={gate,wave:j+1,reason:lock};break;}
   const count=Math.min(E.marchTroopCapacity(run,t.id),run.army[t.id]||0);
   if(count<=0){stopped={gate,wave:j+1,reason:'No ready troops in existing reserve'};break;}
   const before={fame:run.fame,resources:{...run.resources},items:run.items.length,heroes:run.heroes.map(h=>({id:h.id,level:h.level,xp:h.xp||0,skill:h.combatSkillPoints||0}))};
   let dispatched;
   try{
    dispatched=action(run,'march',{nodeId:node.id,troopId:t.id,count,combatMode:'squad-auto',commanderIds:order});
   }catch(err){stopped={gate,wave:j+1,reason:String(err.message||err),count};break;}
   const q=dispatched.queues.march,bid=q.battleId;
   assert.equal(q.pveAssault.waveIndex,j);
   assert.equal(q.pveAssault.waveCount,total);
   assert.equal(q.pveAssault.formation.reduce((n,x)=>n+x.count,0),p.sortieSize);
   run=E.advance(dispatched,Math.ceil(q.finishAt)).state;
   const report=run.reports.find(x=>x.combatBattleId===bid);
   if(!report){stopped={gate,wave:j+1,reason:'No settled battle report',battleId:bid,phase:run.queues.march?.phase};break;}
   assert.equal(report.assault.wave,j+1);
   assert.equal(report.assault.totalWaves,total);
   assert.equal(report.assault.sortieVictory,report.victory);
   const final=report.victory&&j+1===total;
   const dead=report.dead?.[t.id]||0,wounded=report.wounded?.[t.id]||0,remaining=run.queues.march?.returnPayload?.remaining?.[t.id]||0;
   assert.equal(dead+wounded+remaining,count,'Buzhou wave soldier conservation');
   assert.equal(pveAssaultProgress(run,node).waveIndex,j+Number(report.victory));
   assert.equal(!!run.world.pveWins[node.id],final);
   if(!final){assert.deepEqual(report.loot,{});assert.equal(report.localLoot,undefined);}
   const fame=run.fame-before.fame;
   assert.equal(fame,report.victory?10+node.chapter*3:0,'Exact fame settlement');
   const reward=r2BattleReward(node,report.victory,itemBuff(dispatched,'heroXp',Math.ceil(q.finishAt)));
   const heroDeltas=before.heroes.map(h=>{const a=run.heroes.find(x=>x.id===h.id);return {id:h.id,beforeLevel:h.level,afterLevel:a.level,beforeXP:h.xp,afterXP:a.xp||0,skillDelta:(a.combatSkillPoints||0)-h.skill};});
   assert.ok(heroDeltas.some(h=>h.skillDelta===reward.skill),'An engaged commander earns actual skill reward');
   assert.ok(heroDeltas.every(h=>h.skillDelta===0||h.skillDelta===reward.skill));
   const floorReceipts=run.d08Runtime.events.filter(e=>e.event==='buzhouFloorWon'&&e.floor===gate);
   assert.equal(floorReceipts.length,final?1:0);
   if(run.queues.march?.phase==='RETURNING')run=E.advance(run,Math.ceil(run.queues.march.finishAt)).state;
   assert.ok(!g03Orders(run).length,'Return before next sortie');
   run=E.migrateSave(JSON.parse(JSON.stringify(run)),run.lastTickAt);
   assert.equal(run.version,4);
   assert.equal(run.combatReceipts.filter(x=>x===bid).length,1);
   assert.ok(Object.values(g03Ledger(run).receipts).some(x=>x.battleId===bid));
   const row={gate,wave:j+1,total,count,enemy:p.sortieSize,battleId:bid,win:report.victory,rounds:report.rounds.length,dead,wounded,remaining,fame,heroDeltas,gateReward:final?report.localLoot??null:null,returned:true};
   waveRows.push(row);
   if(!report.victory){stopped={gate,wave:j+1,reason:'Real defeat; no troop/HP reset',battleId:bid};break;}
  }
 }
 const clears=waveRows.filter(x=>x.win&&x.wave===x.total).length,wins=waveRows.filter(x=>x.win).length;
 const proof={head:process.env.GITHUB_SHA||'local',status:!stopped&&clears===5&&wins===19?'PASS':'INCOMPLETE',fixture:'Existing E05 prepared legal equipment, full reserve and six commanders at initial setup only; no earned campaign claim',initial,remaining:{stock:run.army[t.id]||0,food:run.resources.food,fame:run.fame},clears,wins,attempted:waveRows.length,stopped,waves:waveRows};
 await writeFile('qa/g01-evidence/e05-buzhou-closure.json',JSON.stringify(proof,null,2));
 console.log('E05 BUZHOU CLOSURE '+JSON.stringify({status:proof.status,clears,wins,attempted:waveRows.length,stopped,remaining:proof.remaining,waves:waveRows.map(({gate,wave,count,win,dead,wounded,fame})=>({gate,wave,count,win,dead,wounded,fame}))}));
 // Genuine inability to clear a prepared gate is evidence, not a fabricated pass.
 // Invariant assertions above still fail the CI when a real conservation or reward bug occurs.
}
