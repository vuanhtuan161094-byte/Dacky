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
const sourceSets=[
 ['Hậu Nghệ',['7248','7249','7250','7251','95238','95338'],'1050'],
 ['Bàn Cổ',['8783','8784','8785','8786','95242','95342'],'1050'],
 ['Bá Vương',['9001','9002','9003','9004','95248','95348'],'1050'],
 ['Hoan Hỉ',['95802','95803','95804','95805','95806','95807'],'1050'],
 ['Đầu Rồng',['7156','7157','7158','7159','95215','95315'],'1052'],
 ['Thái Thanh',['8779','8780','8781','8782','95241','95341'],'1051']
];
let seq=0;const action=(s,type,data={})=>E.doAction(s,{type,...data,commandId:'e04-'+type+'-'+(++seq)},s.lastTickAt);
function prepared(at=start,level=120){
 let s=E.createNewGame('E04 isolated prepared build',at);s.levels.citadel=30;s.levels.manor=20;s.levels.granary=30;s.levels.storehouse=30;s.levels.foundry=30;
 s.world.storyStage=24;s.world.campaignComplete=true;
 s.heroes[0].level=level;s.heroes[0].highestLevel=level;s.heroes[0].equipment={};s.heroes[0].combatDurability={};s.heroes[0].gearEnhancements={};s.heroes[0].assigned=true;
 s.technologies['tech-13']=50;
 s.resources.food=1000000;s.resources.gold=1000000;
 return E.migrateSave(s,at);
}
function equipSet(s,ids,rank=0){
 const heroId=s.heroes[0].id;
 for(const id of ids){
  const item=bySource(id);assert.ok(item&&d04Gear(id)&&!d08Item(id)?.hold,id);
  if(!s.items.includes(item.id))s.items.push(item.id);
  s=action(s,'equip',{heroId,itemId:item.id,slot:equipmentSlot(item)});
  assert.equal(s.heroes[0].equipment[equipmentSlot(item)],item.id);
  if(rank){const h=s.heroes[0],r=d04Gear(id);h.gearEnhancements[item.id]={rank,stars:r.local.starCap,gems:[],pity:{}};}
 }
 return s;
}
const round=n=>Math.round(n*1000)/1000;
const balance=[];
function combatPair(s,unitId,seed){
 const h=s.heroes[0],c=service.commander(h,s),t=troop(unitId),id=t.id,enemy={...c,instanceId:'e04-enemy',equipmentSet:null,equippedArtifactIds:[],ownedArtifactIds:[],artifactCopyIds:{},artifactEvolution:{},mana:0,maxMana:0,vitality:100000,maxVitality:100000,commandAttack:0,commandDefense:0,profession:{},gemEffects:[],specialty:null};
 const own={...c,equippedArtifactIds:[],ownedArtifactIds:[],artifactCopyIds:{},artifactEvolution:{},mana:0,maxMana:0};
 const input={battleId:'e04-pair',seed,policy:{...PRODUCT_POLICY,maxRounds:5},sides:[{...own,stacks:[{id,count:10000}]},{...enemy,stacks:[{id,count:10000}]}]};
 const result=rt.army(input),settle=result.settlement[0];
 for(const q of result.settlement)assert.equal((q.remaining[id]||0)+(q.wounded[id]||0)+(q.dead[id]||0),10000);
 return {first:round(result.events.find(e=>e.type==='hpDamage'&&e.side===0)?.amount||0),dealt:result.losses[1],lost:result.losses[0],rounds:result.rounds.length,win:result.victory,commandAttack:round(c.commandAttack),commandDefense:round(c.commandDefense),effects:c.equipmentSet};
}
for(const [name,ids,unit] of sourceSets){
 const clean=prepared(),baseline=combatPair(clean,unit,17);
 let s=equipSet(clean,ids),zero=combatPair(s,unit,17);
 const max=equipSet(prepared(),ids,20),maxed=combatPair(max,unit,17);
 // Removal uses real equipment replacement (not direct delete).
 const old=bySource(ids[5]),sub=ITEMS.find(i=>i.id!==old.id&&equipmentSlot(i)==='weapon'&&d04Gear(i.mobileSourceId)&&!d08Item(i.mobileSourceId)?.hold&&i.mobileRequiredLevel<=s.heroes[0].level&&(!i.mobileOccupation||['Mọi nghề','Đạo sĩ'].includes(i.mobileOccupation))&&!ids.includes(String(i.mobileSourceId)));
 assert.ok(sub);s.items.push(sub.id);s=action(s,'equip',{heroId:s.heroes[0].id,itemId:sub.id,slot:'weapon'});
 assert.equal(s.heroes[0].equipment.weapon,sub.id);assert.ok(s.items.includes(old.id));
 const changed=combatPair(s,unit,17);assert.equal(sourceEquipmentSets(s.heroes[0]).find(x=>x.name.includes(name))?.count,5);
 balance.push({name,unit,baseline,zero,maxed,changed,firstRatio:baseline.first?round(zero.first/baseline.first):null,maxRatio:baseline.first?round(maxed.first/baseline.first):null});
}
// Scoped cargo: 10 spear for wearer + 10 spear for other, then losses.
// The 25% only affects the surviving spear of the wearer.
const spear=troop('1000').id,shield=troop('1001').id;
const cargo={troops:{[spear]:20,[shield]:10},commanderIds:['a','b','c'],squadAllocation:[[{id:spear,count:10}],[{id:spear,count:10}],[{id:shield,count:10}]],spearCargoByHero:{a:.25,c:.25}};
const baseCarry=armyCarry({...cargo,spearCargoByHero:null});assert.equal(armyCarry(cargo)-baseCarry,300);
const returned={...cargo,returnPayload:{remaining:{[spear]:12,[shield]:10},squads:[{id:'a',stacks:[{id:spear,count:2}]},{id:'b',stacks:[{id:spear,count:10}]},{id:'c',stacks:[{id:shield,count:10}]}]}};
assert.equal(armyCarry(returned)-armyCarry({...returned,spearCargoByHero:null}),60);
assert.equal(spearCargoMultiplier({spearCargo:.25},'Đao thuẫn'),1);
// Prepared chapter VIII + six level-300 commanders: real dispatch, clock,
// settlement, ownership and loot. The old clear ledger is explicitly seeded
// for testing repeats; no victory or loot receipt is fabricated for new fights.
function rollPair(createdAt){
 let x=2166136261;for(const c of 'G01_LOCAL_V1|march:'+createdAt+':1'){x^=c.charCodeAt(0);x=Math.imul(x,16777619)>>>0;}x=x||1;
 const rng=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};return [rng(),rng()];
}
let at=start;const bosses=[];
for(const n of [16,20,25]){
 // A seed selected before the fight to exercise the gear category, not a
 // reroll after settlement. All three chosen rolls are Cam.
 const qualityFloor=n===25?.35:.80;
 while(true){const [cat,q]=rollPair(at);if(cat<.20&&q>=qualityFloor)break;at++;}
 const node=getPveEncounter('advanced:'+n);let s=prepared(at++,300);
 s.technologies['tech-10']=50;s.technologies['tech-11']=50;s.technologies['tech-12']=50;
 const heroes=[s.heroes[0].id,...['hero-02','hero-04','hero-05','hero-14','hero-16'].filter(id=>id!==s.heroes[0].id)].slice(0,6);
 for(const id of heroes.slice(1))if(HEROES.some(x=>x.id===id))s.heroes.push({id,level:300,highestLevel:300,xp:0,skillLevel:10,affinity:100,assigned:true,equipment:{}});
 for(const h of s.heroes){h.level=300;h.highestLevel=300;h.assigned=true;h.ascended=true;h.ascensionCount=5;h.rebirths=5;h.deified=true;h.divineLevel=20;seedPreparedPotential(h,{strategy:1000});h.combatMana=null;h.combatVitality=null;}
 s.world.pveWins=Object.fromEntries(Array.from({length:25},(_,i)=>['advanced:'+(i+1),true]));s.world.pveLastClearDay={};
 s.d08Runtime.g01Loot={version:'G01_LOCAL_V1',daily:{day:-1,mountain:0,boss:0,nodes:{}},first:{[node.id]:'prepared-prior-clear'},receipts:{},boundBag:{},boundEquipped:{}};
 const t=troop('1050');s.army[t.id]=1800000;s.resources.food=1000000;s=E.migrateSave(s,s.lastTickAt);
 const cap=E.marchTroopCapacity(s,t.id),count=Math.min(cap,s.army[t.id]),row={boss:n,node:node.name,enemy:node.enemy.formation.reduce((a,x)=>a+x.count,0),cap,count,prepared:true};
 try{
  s=action(s,'march',{nodeId:node.id,troopId:t.id,count,combatMode:'squad-auto'});
  const q=s.queues.march,id=q.battleId;s=E.advance(s,Math.ceil(q.finishAt)).state;
  const report=s.reports.find(x=>x.combatBattleId===id);assert.ok(report,'Missing real report');row.victory=report.victory;row.reward=report.localLoot??null;row.rounds=report.combatRounds??null;
  if(report.victory&&report.localLoot?.endgameBand&&report.localLoot.status==='DELIVERED'){
   const item=report.localLoot.items[0],def=ITEMS.find(x=>x.id===item.itemId);assert.ok(item.bound);assert.equal(g01BoundBagCount(s,item.itemId),1);
   if(s.queues.march?.phase==='RETURNING')s=E.advance(s,Math.ceil(s.queues.march.finishAt)).state;
   const h=s.heroes.find(h=>!def.mobileOccupation||def.mobileOccupation==='Mọi nghề'||HEROES.find(x=>x.id===h.id)?.mobileOccupation===def.mobileOccupation);
   if(h&&!s.queues.march){s=action(s,'equip',{heroId:h.id,itemId:item.itemId,slot:equipmentSlot(def)});assert.equal(g01BoundEquipment(s,h.id,equipmentSlot(def),item.itemId),true);row.equipped=true;}
   s=E.migrateSave(JSON.parse(JSON.stringify(s)),s.lastTickAt);assert.equal(s.version,4);assert.ok(s.d08Runtime.g01Loot.receipts[id]);row.save=4;
  }
 }catch(e){row.blocker=String(e?.message||e);}
 bosses.push(row);
}
const out={kind:'prepared legal equip/dispatch, actual product combat; no earned campaign claim',balance,cargo:{before:baseCarry,after:armyCarry(cargo),surviving:armyCarry(returned)},bosses};
console.log('E04 PLAYTEST '+JSON.stringify(out));
await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/e04-playtest.json',JSON.stringify(out,null,2));
