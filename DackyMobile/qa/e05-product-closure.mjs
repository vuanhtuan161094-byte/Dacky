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
import {ITEMS,HEROES,TROOPS,MOBILE_SOURCE_DATABASE,TECHNOLOGIES} from '../src/catalog.js';
import {createProductCombat,PRODUCT_POLICY} from '../src/combat/product-v13.js';
import {equipmentSlot,mountEligibilityReason,sourceGearGemRule} from '../src/gameplay-p15.js';
import {potentialAvailable} from '../src/hero-rules-d01.js';
import {ARTIFACT_SLOTS,allocateCommandSquads,leadership} from '../src/source-v4.js';
import {canEquip,artifactManaCost} from '../src/combat/army-artifacts.js';
import {d08Troop} from '../src/d08-runtime.js';
import {quoteBattleArtifacts} from '../src/battle-command-ui.js';
import {battlePlaybackMs} from '../src/battle-presentation.js';
import {pveAssaultProgress,pveLock} from '../src/pve-campaign.js';
import {sourceEquipmentSets,sourceSetEffects,spearCargoMultiplier} from '../src/e02-equipment-plan.js';
import {armyCarry} from '../src/g03-armies.js';
import {getPveEncounter} from '../src/pve-campaign.js';
import {d04Gear} from '../src/d04-runtime.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {inventorySlots} from '../src/inventory-d04.js';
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
if(process.argv.includes('--npc-parity')){
 const {readFile}=await import('node:fs/promises'),{createNpcParityService}=await import('../src/combat/npc-build-parity.js');
 const design=JSON.parse(await readFile('docs/BOSS_BUZHOU_STAT_LOADOUT_R3_20261225.json','utf8')),registry=JSON.parse(await readFile('docs/BOSS_BUZHOU_NPC_BUILD_PARITY_R4_20261225.json','utf8'));
 const parity=createNpcParityService(registry,{storageCapacity:E.storageCapacity});
 const all=[...design.bosses.map(x=>({key:x.id,...x})),...design.waves.map(x=>({key:'buzhou:'+x.gate+':'+x.wave,...x}))];
 const compiled=[],errors=[];
 for(const enc of all){const map=registry.encounters.find(x=>x.key===enc.key),band=design.bands.find(x=>x.key===enc.band),builds=[];
  for(const s of enc.squads){try{const b=parity.compile(s,map.squads.find(x=>x.slot===s.slot),design.gearProfiles[s.gearProfile],band);builds.push(b);}catch(e){errors.push({encounter:enc.key,slot:s.slot,name:s.name,error:String(e.message||e)});}}
  compiled.push({key:enc.key,builds});
 }
 const bs=compiled.flatMap(x=>x.builds),summary={expected:173,compiled:bs.length,errors:errors.length,gear:bs.reduce((n,b)=>n+b.gear.length,0),gems:bs.reduce((n,b)=>n+b.gear.reduce((v,g)=>v+g.gems.length,0),0),artifacts:bs.reduce((n,b)=>n+b.artifacts.length,0),underFour:bs.filter(b=>b.artifacts.length!==4).length,overCapR3:bs.filter(b=>b.overage>0).length,requestedWeight:bs.reduce((n,b)=>n+b.requestedWeight,0),legalTrialWeight:bs.reduce((n,b)=>n+b.legalWeight,0),gearReplacements:bs.flatMap(b=>b.notes).filter(n=>n.kind==='gearReplacement').length,gemRejections:bs.flatMap(b=>b.notes).filter(n=>n.kind==='gemRejected').length};
 const battles=[];
 // Native E05 preview, not earned player account and not production settlement.
 // Use Boss25 projected builds as fixed reference, with actual trainable D08 troops and legal weighted cap.
 const ref=compiled.find(x=>x.key==='advanced:25')?.builds;
 if(ref?.length===6){
  const ids=['1041','1040','1043','1041','1042','1042'];
  const groups=ref.map((b,i)=>{const u=TROOPS.find(t=>String(t.mobileSourceId)===ids[i]);assert.ok(u,'Reference troop '+ids[i]);const pop=d08Troop(ids[i]).population;return [{id:u.id,count:Math.max(1,Math.floor(b.legalWeight/pop))}];});
  for(const key of ['advanced:25','buzhou:5:9']){try{const enc=compiled.find(x=>x.key===key);assert.equal(enc.builds.length,all.find(x=>x.key===key).squads.length);
   const input={battleId:'npc-parity-preview:'+key,seed:20261225,sides:[parity.side(ref,groups,'preview-player'),parity.side(enc.builds)],policy:PRODUCT_POLICY};
   const result=parity.runtime.army(input);battles.push({key,input,result});console.log('NPC PARITY BATTLE '+JSON.stringify({key,winner:result.winner,rounds:result.rounds.length,settlement:result.settlement}));
  }catch(e){errors.push({encounter:key,error:String(e.message||e),phase:'native-preview'});}}
 }
 await mkdir('qa/g01-evidence',{recursive:true});
 const receipt={status:errors.length||bs.length!==173?'INCOMPLETE':'COMPILED',scope:'Isolated R3/R4 native preview; no production deployment, no reward/Save mutation; trial capped count not balance approval',summary,errors,compiled,battles};
 await writeFile('qa/g01-evidence/e05-npc-parity.json',JSON.stringify(receipt));
 console.log('NPC PARITY SUMMARY '+JSON.stringify({status:receipt.status,summary,errors:errors.slice(0,15),battles:battles.length}));
 process.exit(errors.length||bs.length!==173?1:0);
}

const fixtureAt=process.argv.includes('--combat-studio')?Date.now():start+95; // initialize the actual internal clock, not just lastTickAt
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
if(process.argv.includes('--max-endgame')){
 // Owner-requested ceiling benchmark; separate prepared account, never earned progression.
 // Keep existing E05 force and rules; equip by current source and actual admission.
 let max=structuredClone(base);
 const gearSlots=['helmet','armor','belt','boots','gloves','weapon','relic','relic2','mount'];
 const prep=[];
 for(const id of heroIds){
  const h=max.heroes.find(x=>x.id===id);
  h.talentRank=5;h.specialtyXp=7500;h.skillLevel=10;h.affinity=100;
  const avail=potentialAvailable(h);
  if(avail>0)seedPreparedPotential(h,{strategy:(h.potential?.strategy||0)+avail});
 }
 max=E.migrateSave(max,fixtureAt);
 const statScore=x=>(d04Gear(x.mobileSourceId)?.sourceStats||[]).reduce((n,z)=>n+Math.max(0,Number(z.value)||0),0);
 for(const id of heroIds){
  const def=HEROES.find(x=>x.id===id);const chosen=[];
  for(const slot of gearSlots){
   const h=max.heroes.find(x=>x.id===id);
   const choices=ITEMS.filter(x=>x.mobileEquipmentSlot&&equipmentSlot(x)===slot&&d04Gear(x.mobileSourceId)&&!d08Item(x.mobileSourceId)?.hold&&(!x.mobileRequiredLevel||x.mobileRequiredLevel<=h.level)&&(!x.mobileOccupation||x.mobileOccupation==='Mọi nghề'||x.mobileOccupation===def.mobileOccupation)&&!mountEligibilityReason(x,h))
    .sort((x,y)=>d04Gear(y.mobileSourceId).sourceLevel-d04Gear(x.mobileSourceId).sourceLevel||statScore(y)-statScore(x)||x.id.localeCompare(y.id));
   const item=choices[0];if(!item){chosen.push({slot,unavailable:true});continue;}
   if(h.equipment[slot]!==item.id){max.items.push(item.id);max=action(max,'equip',{heroId:id,itemId:item.id,slot});}
   const g=d04Gear(item.mobileSourceId),hero=max.heroes.find(x=>x.id===id);
   assert.equal(hero.equipment[slot],item.id);
   hero.gearEnhancements[item.id]={rank:g.local.enhancementCap,stars:g.local.starCap,gems:[],pity:{}};
   chosen.push({slot,id:item.id,sourceId:item.mobileSourceId,name:item.name,level:g.sourceLevel,rank:g.local.enhancementCap,stars:g.local.starCap,gems:[]});
  }
  prep.push({id,name:def.name,gear:chosen});
 }
 // Fill available gem sockets using existing quote and transaction, never fabricate gem effects.
 const gems=ITEMS.map(item=>({item,rule:sourceGearGemRule(item)})).filter(x=>x.rule&&!d08Item(x.item.mobileSourceId)?.hold)
  .sort((a,b)=>(Number(b.rule.ratio??b.rule.value??b.rule.amount??0)||0)-(Number(a.rule.ratio??a.rule.value??a.rule.amount??0)||0)||String(b.item.mobileSourceId).localeCompare(String(a.item.mobileSourceId),undefined,{numeric:true}));
 // The stock is an explicit QA-only grant. No changes to real economy.
 max.resources.gold=1000000;
 for(const row of prep)for(const gear of row.gear.filter(x=>x.id)){
  const old=max.heroes.find(h=>h.id===row.id).gearEnhancements[gear.id];
  for(let k=0;k<3;k++){
   let selected=null;
   for(const x of gems){
    if((max.heroes.find(h=>h.id===row.id).gearEnhancements[gear.id].gems||[]).includes(x.item.id))continue;
    max.items.push(x.item.id);
    const q=E.quoteGearGemSocket(max,row.id,gear.id,x.item.id);
    if(q?.available){selected=x.item;break;}
    max.items.splice(max.items.lastIndexOf(x.item.id),1);
   }
   if(!selected)break;
   max=action(max,'socketGearGem',{heroId:row.id,itemId:gear.id,gemId:selected.id});
  }
  gear.gems=[...(max.heroes.find(h=>h.id===row.id).gearEnhancements[gear.id].gems||[])];
 }
 max=E.migrateSave(max,fixtureAt);
 for(const row of prep){
  const h=max.heroes.find(x=>x.id===row.id);
  assert.equal(h.level,300);
  for(const g of row.gear.filter(x=>x.id)){const up=h.gearEnhancements[g.id];assert.equal(up.rank,g.rank);assert.equal(up.stars,g.stars);assert.deepEqual(up.gems,g.gems);}
  row.commander=service.commander(h,max);row.level=h.level;row.potential=h.potential;
 }
 if(process.argv.includes('--max-vs-npc')||process.argv.includes('--infinite-settlement')||process.argv.includes('--r5-information')){
  for(const tech of TECHNOLOGIES)max.technologies[tech.id]=tech.maxLevel;
  max=E.migrateSave(max,fixtureAt);
 }
 if(process.argv.includes('--combat-studio')||process.argv.includes('--max-vs-npc')||process.argv.includes('--infinite-settlement')||process.argv.includes('--r5-information')){
  // Owner audition: same CI483 prepared gear, legal spell equipment and homogeneous squads.
  max.profile.name='Endgame · cấp 300';
  max.settings.effects=true;max.settings.reducedMotion=false;max.settings.autosave=true;
  max.world.g02.nextAt=fixtureAt+7*86400000;
  for(const row of prep){
   const h=max.heroes.find(x=>x.id===row.id),c=service.commander(h,max),profile=rt.index.heroes[c.heroId];
   const options=ITEMS.filter(item=>{
    const a=rt.index.artifacts[String(item.mobileSourceId)],cost=artifactManaCost(a,PRODUCT_POLICY,c);
    return item.type==='pháp bảo'&&a?.status==='MAPPED'&&!d08Item(item.mobileSourceId)?.hold&&canEquip(a,profile,{level:h.level}).ok&&cost>0&&cost<=c.maxMana/2;
   }).sort((a,b)=>{
    const x=rt.index.artifacts[String(a.mobileSourceId)],y=rt.index.artifacts[String(b.mobileSourceId)];
    const score=z=>(z.ops||[]).filter(o=>['modifier','damage','heal','seal','shield'].includes(o.kind)).length*1000+Number(z.requiredLevel||0);
    return score(y)-score(x)||String(a.mobileSourceId).localeCompare(String(b.mobileSourceId),undefined,{numeric:true});
   });
   const seen=new Set();row.artifacts=[];
   for(const item of options){if(seen.has(String(item.mobileSourceId)))continue;seen.add(String(item.mobileSourceId));
    const slot=ARTIFACT_SLOTS[row.artifacts.length];if(!slot)break;
    max.items.push(item.id);max=action(max,'equip',{heroId:row.id,itemId:item.id,slot});
    row.artifacts.push({slot,id:String(item.mobileSourceId),name:item.name});
   }
   assert.equal(row.artifacts.length,4,'Four compatible artifacts '+row.id);
  }
  if(process.argv.includes('--r5-information')){
   // Same existing ceiling builder, no combat replay or settlement. Additional
   // bag entries are explicitly QA-only source-catalog fixtures, not earned rewards.
   const stock=ITEMS.filter(x=>x.mobileSourceId&&x.name&&x.mobileImage&&!d08Item(x.mobileSourceId)?.hold);
   const groups=new Map();
   for(const x of stock){const key=x.type;const a=groups.get(key)||[];if(a.length<12)a.push(x);groups.set(key,a);}
   for(const x of [...groups.values()].flat())if(inventorySlots(max)<480)max.items.push(x.id);
   for(const x of stock.slice(0,80))if(inventorySlots(max)<480&&!max.items.includes(x.id))max.items.push(x.id);
   max=E.migrateSave(max,fixtureAt);
   const audit={heroes:heroIds.map(id=>{const h=max.heroes.find(x=>x.id===id);return {id,level:h.level,gear:gearSlots.filter(k=>h.equipment?.[k]).length,artifacts:ARTIFACT_SLOTS.filter(k=>h.equipment?.[k]).length,gems:gearSlots.reduce((n,k)=>n+(h.gearEnhancements?.[h.equipment?.[k]]?.gems?.length||0),0)}}),bagSlots:inventorySlots(max),bagDistinct:new Set(max.items).size,resources:max.resources,army:max.army,technology:Object.keys(max.technologies).length};
   assert.ok(audit.heroes.every(h=>h.level===300&&h.gear===9&&h.artifacts===4),'R5 full-data fixture incomplete');
   assert.ok(audit.bagDistinct>=60&&audit.bagSlots<=500,'R5 bag fixture bounds');
   await mkdir('qa/release-source',{recursive:true});
   await writeFile('qa/release-source/r5-max.json',JSON.stringify({case:'max',now:max.lastTickAt,state:max,audit,provenance:'Existing E05 CI483 prepared ceiling builder; catalog bag stock QA-only; not earned progression'}));
   console.log('R5 MAX DATA '+JSON.stringify(audit));
   process.exit(0);
  }
  if(process.argv.includes('--infinite-settlement')){
   const {R5_REVISION}=await import('../src/combat/endgame-r6.js');
   const rows=[];
   for(const key of ['advanced:25','buzhou:5','endless:boss:1','endless:buzhou:1']){
    let run=structuredClone(max);run.morale=100;
    for(let gate=1;gate<=5;gate++)run.world.pveWins['buzhou:'+gate]=true;
    run.world.buzhouFloor=5;
    if(key==='buzhou:5'){delete run.world.pveWins[key];run.world.buzhouFloor=4;run.d08Runtime.buzhouWaves={...run.d08Runtime.buzhouWaves,[key]:4};}
    if(key==='advanced:25')delete run.world.pveWins[key];
    run.world.pveLastClearDay={};run.gameplay.v4.buzhou.entries=0;
    for(const h of run.heroes){h.combatMana=null;h.combatVitality=null;}
    const count=E.quoteDispatchTroops(run,'capital',order,t.id);
    assert.ok(count>0);
    run=action(run,'march',{nodeId:key,originCityId:'capital',commanderIds:order,troops:{[t.id]:count},combatMode:'squad-auto'});
    const q=run.queues.march;assert.equal(q.endgameRevision,R5_REVISION);
    const input=service.marchInput(run,q).input,enemy=input.sides[1];
    assert.ok(enemy.stacks.every(t=>t.id.startsWith('legacy-npc-r5-')));
    assert.ok([enemy,...enemy.reserves].every(c=>c.equippedArtifactIds.length===4));
    if(key==='buzhou:5')assert.equal(q.pveAssault.waveIndex,4);
    // Actual queued battle, no fabricated settlement or grants.
    run=E.advance(run,Math.ceil(q.finishAt)).state;
    const report=run.reports.find(x=>x.combatBattleId===q.battleId);
    assert.ok(report,'Actual settlement '+key);
    const row={key,win:report.victory,rounds:report.rounds.length,enemySquads:enemy.squadStacks.length,enemy:report.enemyPower,dead:Object.values(report.dead).reduce((a,b)=>a+b,0),wounded:Object.values(report.wounded).reduce((a,b)=>a+b,0),reward:report.localLoot??null,endless:report.endless??null};
    if(key.startsWith('endless:')){
     const kind=key.split(':')[1];assert.ok(report.victory,'Prepared max should win tier1 '+key);
     assert.equal(run.world.endlessProgress[kind],1);assert.equal(report.endless.record,1);
     assert.equal(report.localLoot?.endlessTotal,3,'Actual G01 tier bonus');
     assert.equal(report.localLoot.endlessRemaining,0);assert.equal(report.localLoot.status,'DELIVERED');
    }
    if(run.queues.march?.phase==='RETURNING')run=E.advance(run,Math.ceil(run.queues.march.finishAt)).state;
    run=E.migrateSave(JSON.parse(JSON.stringify(run)),run.lastTickAt);assert.equal(run.version,4);
    if(key.startsWith('endless:'))assert.equal(run.world.endlessProgress[key.split(':')[1]],1);
    rows.push(row);console.log('R6 ACTUAL '+JSON.stringify(row));
   }
   await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/e05-infinite-settlement.json',JSON.stringify({status:'PASS',rows,scope:'4 actual march settlements, prepared max, not earned progression'}));
   process.exit(0);
  }
  if(process.argv.includes('--max-vs-npc')){
   const {readFile}=await import('node:fs/promises'),{createNpcParityService}=await import('../src/combat/npc-build-parity.js');
   const design=JSON.parse(await readFile('docs/BOSS_BUZHOU_STAT_LOADOUT_R3_20261225.json','utf8')),registry=JSON.parse(await readFile('docs/BOSS_BUZHOU_NPC_BUILD_PARITY_R4_20261225.json','utf8'));
   const parity=createNpcParityService(registry,{storageCapacity:E.storageCapacity});
   // CI483 reference: six original commanders, max legal gear, fixed full spear force.
   // Read account-side modifiers directly from the existing marchInput adapter.
   max.morale=100;
   const party=order.map(id=>max.heroes.find(h=>h.id===id)),caps=party.map(h=>leadership(h,HEROES,max,service.heroStats(h,max)).value);
   const pop=d08Troop('1050').population,groups=caps.map(cap=>[{id:t.id,count:Math.floor(cap/pop)}]),sent=groups.flat().reduce((n,g)=>n+g.count,0);
   max.army[t.id]=sent;
   for(const h of party){h.combatMana=null;h.combatVitality=null;}
   const baseInput=service.marchInput(max,{nodeId:'advanced:25',commanderIds:order,troops:{[t.id]:sent},squadMode:true,squadAllocation:groups,sourceOwned:true,seed:20261225,battleId:'max-vs-npc-reference'}).input;
   const own=baseInput.sides[0],roster=[own,...own.reserves];
   for(let i=0;i<party.length;i++){const h=party[i],c=roster[i];assert.equal(h.level,300);assert.equal(h.ascensionCount,5);assert.equal(h.rebirths,5);assert.equal(h.divineLevel,20);assert.equal(h.talentRank,5);assert.equal(h.specialtyXp,7500);assert.equal(c.equippedArtifactIds.length,4);assert.equal(h.heroMechanicsRevision,2);
    c.artifactCopyIds=Object.fromEntries(c.equippedArtifactIds.map(id=>[id,c.artifactCopyIds?.[id]??'prepared-max:'+c.instanceId+':'+id]));
   }
   assert.ok(TECHNOLOGIES.every(x=>max.technologies[x.id]===x.maxLevel),'Technology cap mismatch');
   const account={caps,sent,pop,technologies:max.technologies,morale:max.morale,roster:party.map((h,i)=>({id:h.id,name:HEROES.find(x=>x.id===h.id).name,level:h.level,ascension:h.ascensionCount,rebirths:h.rebirths,divine:h.divineLevel,talent:h.talentRank,specialty:h.specialtyXp,gear:prep.find(x=>x.id===h.id).gear,artifacts:roster[i].equippedArtifactIds,potential:h.potential,stats:roster[i].finalStats})),armyAttack:own.armyAttack,armyDefense:own.armyDefense,armyLife:own.armyLife};
   const all=[...design.bosses.map(x=>({key:x.id,...x})),...design.waves.map(x=>({key:'buzhou:'+x.gate+':'+x.wave,...x}))],results=[],errors=[];
   const sum=x=>Object.values(x??{}).reduce((n,v)=>n+v,0);
   for(const enc of all){try{
    const map=registry.encounters.find(x=>x.key===enc.key),band=design.bands.find(x=>x.key===enc.band),builds=enc.squads.map(s=>parity.compile(s,map.squads.find(x=>x.slot===s.slot),design.gearProfiles[s.gearProfile],band));
    // Independent equal-force trials, deliberately no new campaign progression or reward mutation.
    const input={battleId:'max-vs-npc:'+enc.key,seed:20261225,sides:[structuredClone(own),parity.side(builds)],policy:baseInput.policy};
    const result=parity.runtime.army(input),p=result.settlement[0],npc=result.settlement[1],events=result.events??[],enemy=builds.reduce((n,b)=>n+b.legalCount,0);
    const row={key:enc.key,win:result.winner===0,rounds:result.rounds.length,sent,enemy,enemyWeight:builds.reduce((n,b)=>n+b.legalWeight,0),dead:sum(p.dead),wounded:sum(p.wounded),remaining:sum(p.remaining),enemyDead:sum(npc.dead),enemyWounded:sum(npc.wounded),enemyRemaining:sum(npc.remaining),casts:[0,1].map(i=>events.filter(e=>e.type==='artifactCast'&&e.side===i).length),termination:result.termination};
    assert.equal(row.dead+row.wounded+row.remaining,sent);assert.equal(row.enemyDead+row.enemyWounded+row.enemyRemaining,enemy);
    results.push(row);if(['advanced:5','advanced:10','advanced:15','advanced:20','advanced:25','buzhou:5:8','buzhou:5:9'].includes(enc.key))row.native={input,result};
   }catch(e){errors.push({key:enc.key,error:String(e.message||e)});}}
   const summary=results.map(({native,...row})=>row);
   await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/e05-max-vs-npc.json',JSON.stringify({status:errors.length||results.length!==44?'INCOMPLETE':'COMPLETE',scope:'44 independent native equal-force trials; prepared CI483 build, R4-P1 capped NPC, no gameplay cutover, no rewards or campaign settlement',account,summary,results,errors}));
   console.log('MAX VS NPC '+JSON.stringify({account:{caps,sent,technologies:account.technologies,gear:account.roster.reduce((n,h)=>n+h.gear.length,0),gems:account.roster.reduce((n,h)=>n+h.gear.reduce((v,g)=>v+g.gems.length,0),0),artifacts:account.roster.reduce((n,h)=>n+h.artifacts.length,0)},summary,errors}));
   process.exit(errors.length||results.length!==44?1:0);
  }
  // Strongest available distinct families, including prior benchmark's spear.
  const candidates=TROOPS.filter(u=>u.mobileSourceId&&d08Troop(u.mobileSourceId)).sort((a,b)=>(b.attack+b.defense)-(a.attack+a.defense));
  const types=[t];for(const u of candidates){if(types.length===3)break;if(!types.some(v=>d08Troop(v.mobileSourceId).family===d08Troop(u.mobileSourceId).family))types.push(u);}
  assert.equal(types.length,3);
  max.army=Object.fromEntries(types.map(u=>[u.id,600000]));
  max.resources.food=1000000;
  for(const h of max.heroes){h.sourceSquad={};h.assigned=order.includes(h.id);h.combatVitality=null;h.combatMana=null;h.combatUpdatedAt=fixtureAt;}
  max=E.migrateSave(max,fixtureAt);
  for(const row of prep){const h=max.heroes.find(x=>x.id===row.id);row.commander=service.commander(h,max);assert.equal(row.commander.equippedArtifactIds.length,4);}
  const caps=order.map(id=>{const h=max.heroes.find(x=>x.id===id);return leadership(h,HEROES,max,service.heroStats(h,max)).value;});
  let troops=null;
  for(const factor of [1,.95,.9,.8,.7,.6,.5]){
   const candidate=Object.fromEntries(types.map((u,i)=>{
    const pop=d08Troop(u.mobileSourceId).population;
    return [u.id,Math.max(2,Math.min(max.army[u.id],Math.floor((Math.floor(caps[i*2]/pop)+Math.floor(caps[i*2+1]/pop))*factor)))];
   }));
   try{const allocation=allocateCommandSquads(candidate,caps,TROOPS);if(allocation.length===6&&allocation.every(g=>g.length===1)){troops=candidate;break;}}catch(err){console.log('MIX QUOTE '+JSON.stringify({caps,candidate,error:String(err.message||err)}));}
  }
  assert.ok(troops,'No legal homogeneous mixed army');
  const cases=[];
  await mkdir('qa/playtest',{recursive:true});
  for(const [kind,id] of [['boss','advanced:25'],['buzhou','buzhou:5']]){
   let run=structuredClone(max);
   // Prepared admission only: prior doors are preconditions, no target victory/receipt.
   delete run.world.pveWins[id];run.world.pveLastClearDay={};
   if(kind==='buzhou'){for(let gate=1;gate<5;gate++)run.world.pveWins['buzhou:'+gate]=true;run.world.buzhouFloor=4;}
   run=action(run,'march',{nodeId:id,originCityId:'capital',commanderIds:order,troops,combatMode:'squad'});
   run=E.advance(run,Math.ceil(run.queues.march.finishAt)).state;
   const q=run.queues.march,snapshot=E.inspectManualBattle(run),initial=snapshot.initialSides;
   assert.ok(q?.arrivedAt);assert.equal(initial[0].squadStacks.length,6);assert.ok(initial[0].squadStacks.every(g=>g.length===1));
   const active=initial[0],h=run.heroes.find(h=>h.id===active.instanceId);
   const choices=quoteBattleArtifacts(h,active).filter(x=>x.eligible&&x.affordable);
   const first=choices[0],second=choices.find(x=>x.id!==first?.id&&x.cost+first.cost<=active.mana);
   assert.ok(first&&second,'Two affordable real artifacts');
   const trial=action(run,'battleCommand',{round:1,stance:'balanced',artifactId:first.id,artifactId2:second.id,armyId:q.armyId,armyVersion:q.version});
   const settled=trial.reports.find(x=>x.combatBattleId===q.battleId),events=(settled?.rounds||E.inspectManualBattle(trial).result.rounds)[0].events;
   const meta={kind,node:id,name:getPveEncounter(id).name,armyId:q.armyId,battleId:q.battleId,party:order,troops,ownSquads:initial[0].squadStacks,enemySquads:initial[1].squadStacks,initialSides:initial,firstRoundEvents:events,firstFinished:!!settled,artifacts:[first.id,second.id],playbackMs:battlePlaybackMs(events),fixture:'Prepared maximum gear, legal artifacts, 3 families, actual native march'};
   cases.push(meta);await writeFile('qa/playtest/combat-runtime-'+kind+'.json',JSON.stringify(run));
   console.log('MAX STUDIO '+JSON.stringify({kind,id,troops,ownSquads:meta.ownSquads,enemySquads:meta.enemySquads,artifacts:meta.artifacts,firstFinished:meta.firstFinished}));
  }
  await writeFile('qa/playtest/combat-runtime-meta.json',JSON.stringify({cases,layoutCases:[],roster:prep,troopTypes:types.map(u=>({id:u.id,name:u.name,sourceId:u.mobileSourceId,family:d08Troop(u.mobileSourceId).family})),caps,fixture:'Prepared not earned; separate identical mixed army copies; only gate5 first wave'}));
  process.exit(0);
 }
 const battles=[],errors=[];
 const sum=o=>Object.values(o||{}).reduce((n,x)=>n+x,0);
 function fight(state,node){
  const before=state.army[t.id]||0,count=E.quoteDispatchTroops(state,'capital',order,t.id);
  if(!count)throw Error('No legal force');
  state=action(state,'march',{nodeId:node.id,commanderIds:order,troops:{[t.id]:count},combatMode:'squad-auto'});
  const q=state.queues.march,id=q.battleId;
  state=E.advance(state,Math.ceil(q.finishAt)).state;
  const report=state.reports.find(x=>x.combatBattleId===id);
  if(!report)throw Error('No settled report: '+node.id);
  const dead=sum(report.dead),wounded=sum(report.wounded),remaining=state.queues.march?.returnPayload?.remaining?.[t.id]||0;
  assert.equal(dead+wounded+remaining,count);
  const row={node:node.id,target:node.name,battleId:id,win:report.victory,rounds:report.rounds.length,sent:count,enemy:report.enemyPower,dead,wounded,remaining,enemyCasualties:report.enemyCasualties,fame:report.fame,assault:report.assault,loot:report.localLoot??null};
  if(state.queues.march?.phase==='RETURNING')state=E.advance(state,Math.ceil(state.queues.march.finishAt)).state;
  assert.ok(!state.queues.march);
  row.reserveBefore=before;row.reserveAfter=state.army[t.id]||0;
  battles.push(row);
  console.log('MAX BATTLE '+JSON.stringify(row));
  return {state,row};
 }
 // Fresh copies for each Boss to compare at identical force; no fabricated victory.
 for(const n of [1,5,10,15,20,25]){
  try{fight(structuredClone(max),getPveEncounter('advanced:'+n));}catch(err){errors.push({target:'advanced:'+n,error:String(err.message||err)});}
 }
 // Real successive 19 Buzhou sorties, no restoration or injected troops between fights.
 let run=structuredClone(max),stopped=null;
 for(let gate=1;gate<=5&&!stopped;gate++){
  const node=getPveEncounter('buzhou:'+gate),total=pveAssaultProgress(run,node).waveCount;
  for(let wave=0;wave<total;wave++){
   try{
    if((run.gameplay.v4?.buzhou?.entries||0)>=6)run=E.advance(run,(Math.floor(run.lastTickAt/86400000)+1)*86400000+1).state;
    const lock=pveLock(run,node,E.unlockedChapter(run));if(lock)throw Error(lock);
    const result=fight(run,node);run=result.state;
    if(!result.row.win){stopped={gate,wave:wave+1,reason:'Actual defeat'};break;}
   }catch(err){stopped={gate,wave:wave+1,reason:String(err.message||err)};break;}
  }
 }
 const proof={head:process.env.GITHUB_SHA||'local',fixture:'Prepared max level, highest compatible item level per slot, max rank/stars by item, compatible gems selected by quote; not an optimized build or earned progression; E05 reserve and troop type retained',troop:{id:t.id,name:t.name,source:t.mobileSourceId},initialReserve:max.army[t.id],roster:prep,initialStock:{...max.resources},battles,errors,buzhou:{stopped,wins:battles.filter(x=>x.node.startsWith('buzhou:')&&x.win).length,clears:run.world.buzhouFloor,remainingReserve:run.army[t.id]||0}};
 await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/e05-max-endgame.json',JSON.stringify(proof,null,2));
 console.log('MAX ENDGAME '+JSON.stringify({battles:battles.length,wins:battles.filter(x=>x.win).length,errors,buzhou:proof.buzhou}));
 process.exit(0);
}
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
