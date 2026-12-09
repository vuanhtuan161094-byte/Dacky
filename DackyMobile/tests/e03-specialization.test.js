import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,HEROES,MOBILE_SOURCE_DATABASE,TROOPS} from '../src/catalog.js';
import {createNewGame,storageCapacity} from '../src/engine.js';
import {createProductCombat,PRODUCT_POLICY} from '../src/combat/product-v13.js';
import {commanderSnapshot} from '../src/combat/command-v8.js';
import {createCombatRuntime} from '../src/combat/runtime-v7.js';
import {gemMixedHitProfile} from '../src/combat/gem-d04.js';
import {shieldSetReflection,sourceSetEffects} from '../src/e02-equipment-plan.js';
import {bossEndgameRoute,endgameGearBand,g01RewardContext,settleLocalPveLoot,g01BoundBagCount} from '../src/g01-pve-reward.js';
import {getPveEncounter} from '../src/pve-campaign.js';
import {G01_POLICY} from '../src/g01-pve-reward-data.js';
import {d04Gear} from '../src/d04-runtime.js';
const row=(sourceName,count)=>({sourceName,count});
test('E03 actual hero equipped source set changes its personal and own army snapshot, not other heroes',()=>{
 const service=createProductCombat({storageCapacity}),s=createNewGame('E03',1000),h=s.heroes[0];
 h.level=120;h.equipment={};h.combatDurability={};
 const ids=['9001','9002','9003','9004','95248','95348'],slots=['helmet','armor','belt','boots','gloves','weapon'];
 for(let i=0;i<ids.length;i++){const item=ITEMS.find(x=>String(x.mobileSourceId)===ids[i]&&x.mobileEquipmentSlot);assert.ok(item);h.equipment[slots[i]]=item.id;}
 const c=service.commander(h,s);
 assert.equal(c.equipmentSet.armyAttack,1.5);assert.equal(c.equipmentSet.armyDefense,1);
 assert.deepEqual(commanderSnapshot(c).equipmentSet,c.equipmentSet);
 const naked={...h,equipment:{}};assert.equal(service.commander(naked,s).equipmentSet.armyAttack,0);
 h.combatDurability[h.equipment.weapon]=0;assert.equal(service.commander(h,s).equipmentSet.armyAttack,1);
 assert.equal(PRODUCT_POLICY.commandGrowthModel,'strong-v2');assert.equal(PRODUCT_POLICY.professionModel,'restore-v1');
});
test('E03 combat actual source-v1 army set increases own strike, old snapshot remains unchanged',()=>{
 const rt=createCombatRuntime({database:MOBILE_SOURCE_DATABASE,troopRows:TROOPS,allowSimulatedLife:true});
 const id=Object.keys(rt.troops).find(k=>rt.troops[k].mobileSourceId==='1000'||Number(rt.troops[k].mobileSourceId)===1000)||Object.keys(rt.troops)[0];
 const hero=(heroId,instanceId)=>({heroId,instanceId,level:100,vitality:100000,maxVitality:100000,mana:0,maxMana:0,equippedArtifactIds:[],commandAttack:0,commandDefense:0,stacks:[{id,count:1000}]});
 const input={battleId:'E03-actual',seed:17,policy:{...PRODUCT_POLICY,maxRounds:1},sides:[hero('na-tra','a'),hero('ba-trung','b')]};
 const baseline=rt.army(input);
 const full=structuredClone(input);full.sides[0].equipmentSet=sourceSetEffects([row('Bộ Trang Bị Bá Vương',6)]);
 const changed=rt.army(full),strike=b=>b.events.find(e=>e.type==='hpDamage'&&e.side===0)?.amount||0;
 assert.ok(strike(baseline)>0);assert.ok(strike(changed)>strike(baseline));
 delete full.policy.equipmentSetModel;const old=rt.army(full);assert.equal(strike(old),strike(baseline));
 for(const r of changed.settlement)assert.equal(Object.values(r.remaining).reduce((a,b)=>a+b,0)+Object.values(r.wounded).reduce((a,b)=>a+b,0)+Object.values(r.dead).reduce((a,b)=>a+b,0),1000);
});
test('E03 counter gem weights actual attacker family, actual defender, no unrelated buff',()=>{
 const e=[{target:'counter_damage',attacker:'spear',defender:'cavalry',value:10}];
 const m=gemMixedHitProfile(e,[{family:'Trường kích',weight:50},{family:'Cung tiễn',weight:50}],1,()=>.99);
 assert.ok(Math.abs(m('Kỵ binh')-1.05)<1e-10);assert.equal(m('Đao thuẫn'),1);
 const proc=gemMixedHitProfile([{target:'army_damage_proc',chance:10,bonusPct:100}],[{family:'Trường kích',weight:50},{family:'Cung tiễn',weight:50}],1,()=>.05);
 assert.equal(proc('Kỵ binh'),2);assert.equal(proc('Đao thuẫn'),2);
 assert.equal(shieldSetReflection({reflect25:1,reflect75:1},100,()=>0),75);
 assert.equal(shieldSetReflection({reflect75:1},0,()=>0),0);
});
test('E03 late Boss route requires first clear, distinct wins and actual participant level',()=>{
 const s=createNewGame('E03',1000);s.world.pveWins=Object.fromEntries(Array.from({length:25},(_,i)=>['advanced:'+(i+1),true]));
 for(const [n,min,max] of [[16,81,90],[20,91,100],[25,101,108]]){
  const node=getPveEncounter('advanced:'+n),r=bossEndgameRoute(s,node);
  assert.equal(r.min,min);assert.equal(r.max,max);
  const ctx={kind:'boss',endgameRoute:r,party:[{level:108}]};
  assert.equal(endgameGearBand(ctx,true),null);assert.deepEqual(endgameGearBand(ctx,false),{min,max});
  assert.equal(endgameGearBand({...ctx,party:[{level:min-1}]},false),null);
  assert.equal(endgameGearBand({...ctx,endgameRoute:{...r,wins:r.requiredWins-1}},false),null);
 }
 assert.equal(bossEndgameRoute(s,getPveEncounter('advanced:15')),null);
 assert.equal(G01_POLICY.gearIds.filter(id=>d04Gear(id).sourceLevel>=81).length,162);
});
test('E03 prepared receipt fixture exercises real settlement, bound high gear and no duplicate claim',()=>{
 let seen=0;
 for(let i=0;i<120&&seen<1;i++){
  const now=86400000,s=createNewGame('E03 receipt',now),h=s.heroes[0];h.level=108;h.combatVitality=1000;
  const node=getPveEncounter('advanced:25'),battleId='e03-high-'+i;
  s.world.pveWins=Object.fromEntries(Array.from({length:25},(_,k)=>['advanced:'+(k+1),true]));
  s.d08Runtime.g01Loot={version:G01_POLICY.version,daily:{day:-1,mountain:0,boss:0,nodes:{}},first:{[node.id]:'old-receipt'},receipts:{},boundBag:{},boundEquipped:{}};
  const ctx=g01RewardContext(s,node,[h.id]);s.combatReceipts=[battleId];s.reports=[{combatBattleId:battleId,victory:true}];
  const battle={victory:true,commanders:[[{instanceId:h.id}],[]],rounds:[{sides:[{instanceId:h.id}]}]};
  const q={battleId,g01RewardContext:ctx},rec=settleLocalPveLoot(s,node,q,battle,now);
  assert.ok(rec);assert.equal(s.d08Runtime.g01Loot.daily.boss,1);
  if(rec.endgameBand){const gear=rec.items[0];assert.ok(gear.level>=101&&gear.level<=108);assert.ok(gear.bound);assert.equal(g01BoundBagCount(s,gear.itemId),1);seen++;}
  assert.equal(settleLocalPveLoot(s,node,q,battle,now),rec);
 }
 assert.equal(seen,1);
});
